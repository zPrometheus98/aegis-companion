use crate::cmd_util::hidden_command;
use base64::engine::general_purpose::{STANDARD, URL_SAFE_NO_PAD};
use base64::Engine;
use serde::Serialize;
use std::time::{Duration, Instant};
use tokio::time::timeout;

#[derive(Debug, Clone, Serialize)]
pub struct PaletteOutput {
    pub ok: bool,
    pub title: String,
    pub body: String,
    pub elapsed_ms: u64,
}

async fn run_cmd(program: &str, args: &[&str], timeout_secs: u64) -> Result<String, String> {
    let out = timeout(
        Duration::from_secs(timeout_secs),
        hidden_command(program).args(args).output(),
    )
    .await
    .map_err(|_| format!("Command `{program}` timed out after {timeout_secs}s"))?
    .map_err(|e| format!("Failed to run `{program}`: {e}"))?;

    let stdout = String::from_utf8_lossy(&out.stdout);
    let stderr = String::from_utf8_lossy(&out.stderr);
    let mut combined = String::new();
    if !stdout.is_empty() {
        combined.push_str(&stdout);
    }
    if !stderr.is_empty() {
        if !combined.is_empty() {
            combined.push('\n');
        }
        combined.push_str(&stderr);
    }
    if out.status.success() {
        Ok(if combined.trim().is_empty() {
            "(empty output)".to_string()
        } else {
            combined.trim_end().to_string()
        })
    } else {
        Err(if combined.trim().is_empty() {
            format!("Exited with status {}", out.status)
        } else {
            combined.trim_end().to_string()
        })
    }
}

pub async fn execute_palette_command(raw_input: &str, read_only: bool) -> PaletteOutput {
    let start = Instant::now();
    let trimmed = raw_input.trim();
    if trimmed.is_empty() {
        return PaletteOutput {
            ok: false,
            title: "Empty command".to_string(),
            body: "Type /help to list available commands.".to_string(),
            elapsed_ms: 0,
        };
    }

    let (cmd, arg) = match trimmed.split_once(char::is_whitespace) {
        Some((c, rest)) => (c.to_lowercase(), rest.trim()),
        None => (trimmed.to_lowercase(), ""),
    };

    let result: Result<(String, String), String> = match cmd.as_str() {
        "/help" => Ok((
            "Available commands".to_string(),
            [
                "/ports           Listening TCP/UDP sockets (ss -tulnp)",
                "/ip              Network interfaces & IP addresses",
                "/docker          Running Docker containers summary",
                "/ping <host>     3-packet ICMP ping",
                "/http <url>      HTTP probe with status and latency",
                "/b64e <text>     Base64 encode",
                "/b64d <text>     Base64 decode",
                "/jwt <token>     Decode JWT header and payload",
                "/json <raw>      Validate and format JSON",
                "/calc <expr>     Evaluate math expression",
                "/clip            Read Wayland clipboard (wl-paste)",
                "/mode <m>        Switch mode: core | mascot",
                "/float           Toggle frameless floating companion mode",
                "/quotes on|off   Toggle mascot speech bubbles",
                "/theme <t>       Theme: cyan | crimson | gold | emerald",
                "/timer <dur>     Focus timer (e.g. /timer 25m Deploy, /timer stop)",
                "/sfx on|off      Toggle subtle WebAudio SFX",
                "/ai <prompt>     Ask optional local LLM (enable in Settings)",
                "/ai-health       Analyze live telemetry via local LLM",
                "/runbook a ;; b  Run sequential commands (stops on failure)",
                "/core <v>        Switch WebGL2 core (18 built-in + custom)",
                "/mascot <v>      Switch HD mascot (64 built-in + custom)",
                "/run <shell>     Execute local shell command (10s limit, disabled in Read-Only)",
            ]
            .join("\n"),
        )),
        "/ports" => {
            if cfg!(target_os = "windows") {
                run_cmd("netstat", &["-ano"], 5)
                    .await
                    .map(|b| ("Listening ports".to_string(), b))
            } else {
                run_cmd("ss", &["-tulnp"], 4)
                    .await
                    .map(|b| ("Listening ports".to_string(), b))
            }
        }
        "/ip" => {
            if cfg!(target_os = "windows") {
                run_cmd("ipconfig", &[], 4)
                    .await
                    .map(|b| ("Network interfaces".to_string(), b))
            } else {
                run_cmd("ip", &["-br", "a"], 4)
                    .await
                    .map(|b| ("Network interfaces".to_string(), b))
            }
        }
        "/docker" => run_cmd(
            "docker",
            &["ps", "--format", "table {{.Names}}\t{{.Status}}\t{{.Ports}}"],
            5,
        )
        .await
        .map(|b| ("Docker containers".to_string(), b)),
        "/ping" => {
            if arg.is_empty()
                || !arg
                    .chars()
                    .all(|c| c.is_ascii_alphanumeric() || matches!(c, '.' | '-' | ':'))
            {
                Err("Usage: /ping <hostname-or-ip>".to_string())
            } else if cfg!(target_os = "windows") {
                run_cmd("ping", &["-n", "3", "-w", "2000", arg], 8)
                    .await
                    .map(|b| (format!("Ping {arg}"), b))
            } else {
                run_cmd("ping", &["-c", "3", "-W", "2", arg], 8)
                    .await
                    .map(|b| (format!("Ping {arg}"), b))
            }
        }
        "/http" => {
            if arg.is_empty() {
                Err("Usage: /http <https://example.com>".to_string())
            } else {
                let url = if arg.starts_with("http://") || arg.starts_with("https://") {
                    arg.to_string()
                } else {
                    format!("https://{arg}")
                };
                match reqwest::Client::builder()
                    .timeout(Duration::from_secs(6))
                    .user_agent("AegisCompanion/0.1")
                    .build()
                {
                    Ok(cli) => match cli.get(&url).send().await {
                        Ok(resp) => {
                            let status = resp.status();
                            let ctype = resp
                                .headers()
                                .get("content-type")
                                .and_then(|v| v.to_str().ok())
                                .unwrap_or("unknown");
                            let server = resp
                                .headers()
                                .get("server")
                                .and_then(|v| v.to_str().ok())
                                .unwrap_or("-");
                            let len = resp.content_length().map(|l| l.to_string()).unwrap_or_else(|| "-".to_string());
                            Ok((
                                format!("HTTP {url}"),
                                format!(
                                    "Status:       {status}\nContent-Type: {ctype}\nServer:       {server}\nLength:       {len} bytes"
                                ),
                            ))
                        }
                        Err(e) => Err(format!("Request failed: {e}")),
                    },
                    Err(e) => Err(format!("HTTP client error: {e}")),
                }
            }
        }
        "/b64e" => {
            if arg.is_empty() {
                Err("Usage: /b64e <text>".to_string())
            } else {
                Ok(("Base64 encoded".to_string(), STANDARD.encode(arg.as_bytes())))
            }
        }
        "/b64d" => {
            if arg.is_empty() {
                Err("Usage: /b64d <base64>".to_string())
            } else {
                STANDARD
                    .decode(arg.trim())
                    .or_else(|_| URL_SAFE_NO_PAD.decode(arg.trim()))
                    .map_err(|e| format!("Invalid Base64: {e}"))
                    .map(|bytes| {
                        (
                            "Base64 decoded".to_string(),
                            String::from_utf8_lossy(&bytes).to_string(),
                        )
                    })
            }
        }
        "/jwt" => decode_jwt(arg).map(|b| ("JWT decoded".to_string(), b)),
        "/json" => {
            if arg.is_empty() {
                Err("Usage: /json <raw-json>".to_string())
            } else {
                serde_json::from_str::<serde_json::Value>(arg)
                    .map_err(|e| format!("Invalid JSON: {e}"))
                    .and_then(|v| {
                        serde_json::to_string_pretty(&v).map_err(|e| format!("Format error: {e}"))
                    })
                    .map(|pretty| ("Formatted JSON".to_string(), pretty))
            }
        }
        "/calc" => {
            if arg.is_empty() {
                Err("Usage: /calc <expression>".to_string())
            } else {
                eval_math(arg).map(|v| (format!("Calc: {arg}"), format!("{v}")))
            }
        }
        "/clip" => {
            if cfg!(target_os = "windows") {
                run_cmd("powershell", &["-NoProfile", "-NonInteractive", "-Command", "Get-Clipboard -Raw"], 3)
                    .await
                    .map(|b| ("Windows clipboard".to_string(), b))
            } else {
                run_cmd("wl-paste", &["--no-newline"], 2)
                    .await
                    .map(|b| ("Wayland clipboard".to_string(), b))
            }
        }
        "/run" => {
            if read_only {
                Err("Read-Only mode is enabled: shell execution (/run) is blocked".to_string())
            } else if arg.is_empty() {
                Err("Usage: /run <shell command>".to_string())
            } else if cfg!(target_os = "windows") {
                run_cmd("powershell", &["-NoProfile", "-NonInteractive", "-Command", arg], 10)
                    .await
                    .map(|b| (format!("PowerShell: {arg}"), b))
            } else {
                run_cmd("sh", &["-c", arg], 10)
                    .await
                    .map(|b| (format!("Shell: {arg}"), b))
            }
        }
        _ => {
            if !trimmed.starts_with('/') {
                if read_only {
                    Err("Read-Only mode is enabled: arbitrary shell commands are blocked".to_string())
                } else if cfg!(target_os = "windows") {
                    run_cmd("powershell", &["-NoProfile", "-NonInteractive", "-Command", trimmed], 10)
                        .await
                        .map(|b| (format!("PowerShell: {trimmed}"), b))
                } else {
                    run_cmd("sh", &["-c", trimmed], 10)
                        .await
                        .map(|b| (format!("Shell: {trimmed}"), b))
                }
            } else {
                Err(format!("Unknown command `{cmd}`. Type /help for options."))
            }
        }
    };

    let elapsed_ms = start.elapsed().as_millis() as u64;
    match result {
        Ok((title, body)) => PaletteOutput {
            ok: true,
            title,
            body,
            elapsed_ms,
        },
        Err(err) => PaletteOutput {
            ok: false,
            title: "Command error".to_string(),
            body: err,
            elapsed_ms,
        },
    }
}

fn decode_jwt(token: &str) -> Result<String, String> {
    let parts: Vec<&str> = token.trim().split('.').collect();
    if parts.len() < 2 {
        return Err("Invalid JWT format (expected header.payload[.signature])".to_string());
    }
    let header_bytes = URL_SAFE_NO_PAD
        .decode(parts[0])
        .map_err(|e| format!("Invalid JWT header base64url: {e}"))?;
    let payload_bytes = URL_SAFE_NO_PAD
        .decode(parts[1])
        .map_err(|e| format!("Invalid JWT payload base64url: {e}"))?;
    let header_val: serde_json::Value =
        serde_json::from_slice(&header_bytes).map_err(|e| format!("Invalid header JSON: {e}"))?;
    let payload_val: serde_json::Value =
        serde_json::from_slice(&payload_bytes).map_err(|e| format!("Invalid payload JSON: {e}"))?;
    let header_str = serde_json::to_string_pretty(&header_val).unwrap_or_default();
    let payload_str = serde_json::to_string_pretty(&payload_val).unwrap_or_default();
    Ok(format!("HEADER:\n{header_str}\n\nPAYLOAD:\n{payload_str}"))
}

// Safe recursive descent arithmetic evaluator (+, -, *, /, %, ^, parentheses)
fn eval_math(expr: &str) -> Result<f64, String> {
    let chars: Vec<char> = expr.chars().filter(|c| !c.is_whitespace()).collect();
    let mut pos = 0;
    let val = parse_add_sub(&chars, &mut pos)?;
    if pos != chars.len() {
        return Err(format!("Unexpected token at position {pos}"));
    }
    Ok(val)
}

fn parse_add_sub(chars: &[char], pos: &mut usize) -> Result<f64, String> {
    let mut lhs = parse_mul_div(chars, pos)?;
    while *pos < chars.len() {
        match chars[*pos] {
            '+' => {
                *pos += 1;
                lhs += parse_mul_div(chars, pos)?;
            }
            '-' => {
                *pos += 1;
                lhs -= parse_mul_div(chars, pos)?;
            }
            _ => break,
        }
    }
    Ok(lhs)
}

fn parse_mul_div(chars: &[char], pos: &mut usize) -> Result<f64, String> {
    let mut lhs = parse_power(chars, pos)?;
    while *pos < chars.len() {
        match chars[*pos] {
            '*' => {
                *pos += 1;
                lhs *= parse_power(chars, pos)?;
            }
            '/' => {
                *pos += 1;
                let rhs = parse_power(chars, pos)?;
                if rhs == 0.0 {
                    return Err("Division by zero".to_string());
                }
                lhs /= rhs;
            }
            '%' => {
                *pos += 1;
                let rhs = parse_power(chars, pos)?;
                if rhs == 0.0 {
                    return Err("Modulo by zero".to_string());
                }
                lhs %= rhs;
            }
            _ => break,
        }
    }
    Ok(lhs)
}

fn parse_power(chars: &[char], pos: &mut usize) -> Result<f64, String> {
    let base = parse_unary(chars, pos)?;
    if *pos < chars.len() && chars[*pos] == '^' {
        *pos += 1;
        let exp = parse_power(chars, pos)?;
        Ok(base.powf(exp))
    } else {
        Ok(base)
    }
}

fn parse_unary(chars: &[char], pos: &mut usize) -> Result<f64, String> {
    if *pos < chars.len() && chars[*pos] == '-' {
        *pos += 1;
        return Ok(-parse_unary(chars, pos)?);
    }
    if *pos < chars.len() && chars[*pos] == '+' {
        *pos += 1;
        return parse_unary(chars, pos);
    }
    parse_primary(chars, pos)
}

fn parse_primary(chars: &[char], pos: &mut usize) -> Result<f64, String> {
    if *pos >= chars.len() {
        return Err("Unexpected end of expression".to_string());
    }
    if chars[*pos] == '(' {
        *pos += 1;
        let val = parse_add_sub(chars, pos)?;
        if *pos >= chars.len() || chars[*pos] != ')' {
            return Err("Missing closing parenthesis".to_string());
        }
        *pos += 1;
        return Ok(val);
    }
    let start = *pos;
    while *pos < chars.len() && (chars[*pos].is_ascii_digit() || chars[*pos] == '.') {
        *pos += 1;
    }
    if start == *pos {
        return Err(format!("Unexpected character '{}'", chars[*pos]));
    }
    let num_str: String = chars[start..*pos].iter().collect();
    num_str
        .parse::<f64>()
        .map_err(|_| format!("Invalid number '{num_str}'"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_eval_math() {
        assert!((eval_math("2 + 3 * 4").unwrap() - 14.0).abs() < 1e-9);
        assert!((eval_math("(2 + 3) * 4").unwrap() - 20.0).abs() < 1e-9);
        assert!((eval_math("2^10").unwrap() - 1024.0).abs() < 1e-9);
        assert!(eval_math("10 / 0").is_err());
    }

    #[test]
    fn test_decode_jwt() {
        // {"alg":"HS256","typ":"JWT"}.{"sub":"1234","name":"Aegis"}
        let tok = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0IiwibmFtZSI6IkFlZ2lzIn0.sig";
        let out = decode_jwt(tok).unwrap();
        assert!(out.contains("Aegis"));
        assert!(out.contains("HS256"));
    }

    #[tokio::test]
    async fn test_read_only_blocks_shell_execution() {
        let res_run = execute_palette_command("/run echo hi", true).await;
        assert!(!res_run.ok);
        assert!(res_run.body.contains("Read-Only"));

        let res_raw = execute_palette_command("echo hi", true).await;
        assert!(!res_raw.ok);
        assert!(res_raw.body.contains("Read-Only"));

        let res_calc = execute_palette_command("/calc 6*7", true).await;
        assert!(res_calc.ok);
        assert_eq!(res_calc.body, "42");
    }
}
