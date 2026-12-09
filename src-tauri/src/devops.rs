use crate::cmd_util::hidden_command;
use crate::config::WatchdogTarget;
use serde::{Deserialize, Serialize};
use std::time::{Duration, Instant};
use tokio::net::TcpStream;
use tokio::time::timeout;

#[derive(Debug, Clone, Serialize)]
pub struct DockerContainer {
    pub id: String,
    pub name: String,
    pub image: String,
    pub status: String,
    pub state: String,
    pub ports: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct DockerListResult {
    pub available: bool,
    pub error: Option<String>,
    pub containers: Vec<DockerContainer>,
}

#[derive(Debug, Deserialize)]
struct RawDockerLine {
    #[serde(rename = "ID", default)]
    id: String,
    #[serde(rename = "Names", default)]
    names: String,
    #[serde(rename = "Image", default)]
    image: String,
    #[serde(rename = "Status", default)]
    status: String,
    #[serde(rename = "State", default)]
    state: String,
    #[serde(rename = "Ports", default)]
    ports: String,
}

fn is_safe_identifier(s: &str) -> bool {
    !s.is_empty()
        && !s.starts_with('-')
        && s.len() <= 128
        && s.chars()
            .all(|c| c.is_ascii_alphanumeric() || matches!(c, '_' | '-' | '.' | '@'))
}

pub async fn list_docker_containers() -> DockerListResult {
    let output = timeout(
        Duration::from_secs(4),
        hidden_command("docker")
            .args(["ps", "-a", "--format", "{{json .}}"])
            .output(),
    )
    .await;

    match output {
        Ok(Ok(out)) if out.status.success() => {
            let stdout = String::from_utf8_lossy(&out.stdout);
            let mut containers = Vec::new();
            for line in stdout.lines() {
                let trimmed = line.trim();
                if trimmed.is_empty() {
                    continue;
                }
                if let Ok(raw) = serde_json::from_str::<RawDockerLine>(trimmed) {
                    containers.push(DockerContainer {
                        id: raw.id,
                        name: raw.names,
                        image: raw.image,
                        status: raw.status,
                        state: raw.state,
                        ports: raw.ports,
                    });
                }
            }
            DockerListResult {
                available: true,
                error: None,
                containers,
            }
        }
        Ok(Ok(out)) => {
            let stderr = String::from_utf8_lossy(&out.stderr).trim().to_string();
            DockerListResult {
                available: false,
                error: Some(if stderr.is_empty() {
                    "Docker daemon unreachable".to_string()
                } else {
                    stderr
                }),
                containers: vec![],
            }
        }
        Ok(Err(e)) => DockerListResult {
            available: false,
            error: Some(format!("Docker CLI error: {e}")),
            containers: vec![],
        },
        Err(_) => DockerListResult {
            available: false,
            error: Some("Docker command timed out".to_string()),
            containers: vec![],
        },
    }
}

pub async fn docker_action(container_id: &str, action: &str) -> Result<String, String> {
    if !is_safe_identifier(container_id) {
        return Err("Invalid container identifier".to_string());
    }
    if !matches!(action, "start" | "stop" | "restart") {
        return Err("Unsupported docker action".to_string());
    }
    let out = timeout(
        Duration::from_secs(15),
        hidden_command("docker").args([action, container_id]).output(),
    )
    .await
    .map_err(|_| "Docker action timed out".to_string())?
    .map_err(|e| format!("Failed to invoke docker: {e}"))?;

    if out.status.success() {
        Ok(format!("Container {container_id}: {action} completed"))
    } else {
        Err(String::from_utf8_lossy(&out.stderr).trim().to_string())
    }
}

pub async fn docker_logs(container_id: &str, tail: u32) -> Result<String, String> {
    if !is_safe_identifier(container_id) {
        return Err("Invalid container identifier".to_string());
    }
    let tail_str = tail.clamp(10, 200).to_string();
    let out = timeout(
        Duration::from_secs(6),
        hidden_command("docker")
            .args(["logs", "--tail", &tail_str, "--timestamps", container_id])
            .output(),
    )
    .await
    .map_err(|_| "Docker logs timed out".to_string())?
    .map_err(|e| format!("Failed to fetch logs: {e}"))?;

    let mut combined = String::new();
    let stdout = String::from_utf8_lossy(&out.stdout);
    let stderr = String::from_utf8_lossy(&out.stderr);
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
            "(no log output)".to_string()
        } else {
            combined
        })
    } else {
        Err(combined)
    }
}

#[cfg(not(target_os = "windows"))]
pub async fn open_docker_exec(container_id: &str) -> Result<String, String> {
    if !is_safe_identifier(container_id) {
        return Err("Invalid container identifier".to_string());
    }
    let terminals: [(&str, Vec<&str>); 5] = [
        ("konsole", vec!["-e", "docker", "exec", "-it", container_id, "sh"]),
        ("alacritty", vec!["-e", "docker", "exec", "-it", container_id, "sh"]),
        ("kitty", vec!["docker", "exec", "-it", container_id, "sh"]),
        ("wezterm", vec!["start", "--", "docker", "exec", "-it", container_id, "sh"]),
        ("xterm", vec!["-e", "docker", "exec", "-it", container_id, "sh"]),
    ];
    for (bin, args) in terminals {
        if hidden_command("which")
            .arg(bin)
            .output()
            .await
            .map(|o| o.status.success())
            .unwrap_or(false)
        {
            tokio::process::Command::new(bin)
                .args(&args)
                .spawn()
                .map_err(|e| format!("Failed to launch {bin}: {e}"))?;
            return Ok(format!("Opened {bin} -> docker exec {container_id}"));
        }
    }
    Err("No supported terminal emulator found".to_string())
}

#[cfg(target_os = "windows")]
pub async fn open_docker_exec(container_id: &str) -> Result<String, String> {
    if !is_safe_identifier(container_id) {
        return Err("Invalid container identifier".to_string());
    }
    let cmd_str = format!("docker exec -it {container_id} sh");
    let terminals: [(&str, Vec<&str>); 4] = [
        ("wt.exe", vec!["docker", "exec", "-it", container_id, "sh"]),
        ("pwsh.exe", vec!["-NoExit", "-Command", &cmd_str]),
        ("powershell.exe", vec!["-NoExit", "-Command", &cmd_str]),
        ("cmd.exe", vec!["/K", "docker", "exec", "-it", container_id, "sh"]),
    ];
    for (bin, args) in terminals {
        if hidden_command("where")
            .arg(bin)
            .output()
            .await
            .map(|o| o.status.success())
            .unwrap_or(false)
        {
            tokio::process::Command::new(bin)
                .args(&args)
                .spawn()
                .map_err(|e| format!("Failed to launch {bin}: {e}"))?;
            return Ok(format!("Opened {bin} -> docker exec {container_id}"));
        }
    }
    Err("No Windows terminal found".to_string())
}

#[derive(Debug, Clone, Serialize)]
pub struct SystemdUnitStatus {
    pub unit: String,
    pub active_state: String,
    pub sub_state: String,
    pub load_state: String,
    pub description: String,
    pub is_user: bool,
}

#[cfg(not(target_os = "windows"))]
async fn query_unit(unit: &str, is_user: bool) -> Option<SystemdUnitStatus> {
    let mut cmd = hidden_command("systemctl");
    if is_user {
        cmd.arg("--user");
    }
    cmd.args([
        "show",
        unit,
        "--property=ActiveState,SubState,LoadState,Description",
        "--no-pager",
    ]);
    let out = timeout(Duration::from_secs(3), cmd.output()).await.ok()?.ok()?;
    let text = String::from_utf8_lossy(&out.stdout);
    let mut active_state = String::new();
    let mut sub_state = String::new();
    let mut load_state = String::new();
    let mut description = String::new();
    for line in text.lines() {
        if let Some((k, v)) = line.split_once('=') {
            match k {
                "ActiveState" => active_state = v.to_string(),
                "SubState" => sub_state = v.to_string(),
                "LoadState" => load_state = v.to_string(),
                "Description" => description = v.to_string(),
                _ => {}
            }
        }
    }
    if load_state.is_empty() {
        return None;
    }
    Some(SystemdUnitStatus {
        unit: unit.to_string(),
        active_state,
        sub_state,
        load_state,
        description,
        is_user,
    })
}

#[cfg(not(target_os = "windows"))]
pub async fn list_systemd_units(units: &[String]) -> Vec<SystemdUnitStatus> {
    let mut results = Vec::new();
    for unit in units {
        if !is_safe_identifier(unit) {
            continue;
        }
        if let Some(sys_u) = query_unit(unit, false).await {
            if sys_u.load_state != "not-found" {
                results.push(sys_u);
                continue;
            }
        }
        if let Some(usr_u) = query_unit(unit, true).await {
            if usr_u.load_state != "not-found" {
                results.push(usr_u);
                continue;
            }
        }
        results.push(SystemdUnitStatus {
            unit: unit.clone(),
            active_state: "inactive".to_string(),
            sub_state: "not-found".to_string(),
            load_state: "not-found".to_string(),
            description: "Unit not found on system or user bus".to_string(),
            is_user: false,
        });
    }
    results
}

#[cfg(target_os = "windows")]
pub async fn list_systemd_units(units: &[String]) -> Vec<SystemdUnitStatus> {
    let mut results = Vec::new();
    for unit in units {
        if !is_safe_identifier(unit) {
            continue;
        }
        let script = format!(
            "$s = Get-Service -Name '{unit}' -ErrorAction SilentlyContinue; if ($s) {{ \"$($s.Status)|$($s.DisplayName)\" }} else {{ 'NotFound|Service not found' }}"
        );
        let out = timeout(
            Duration::from_secs(4),
            hidden_command("powershell")
                .args(["-NoProfile", "-NonInteractive", "-Command", &script])
                .output(),
        )
        .await;
        if let Ok(Ok(res)) = out {
            let line = String::from_utf8_lossy(&res.stdout).trim().to_string();
            let (raw_status, desc) = line.split_once('|').unwrap_or(("Unknown", ""));
            let active_state = if raw_status.eq_ignore_ascii_case("Running") {
                "active"
            } else {
                "inactive"
            }
            .to_string();
            results.push(SystemdUnitStatus {
                unit: unit.clone(),
                active_state,
                sub_state: raw_status.to_lowercase(),
                load_state: if raw_status == "NotFound" { "not-found" } else { "loaded" }.to_string(),
                description: desc.to_string(),
                is_user: false,
            });
        }
    }
    results
}

#[cfg(not(target_os = "windows"))]
pub async fn systemd_action(unit: &str, action: &str, is_user: bool) -> Result<String, String> {
    if !is_safe_identifier(unit) {
        return Err("Invalid systemd unit name".to_string());
    }
    if !matches!(action, "start" | "stop" | "restart") {
        return Err("Unsupported systemd action".to_string());
    }
    let out = if is_user {
        timeout(
            Duration::from_secs(15),
            hidden_command("systemctl")
                .args(["--user", action, unit])
                .output(),
        )
        .await
    } else {
        timeout(
            Duration::from_secs(25),
            hidden_command("pkexec")
                .args(["systemctl", action, unit])
                .output(),
        )
        .await
    }
    .map_err(|_| "systemctl action timed out".to_string())?
    .map_err(|e| format!("Failed to run systemctl: {e}"))?;

    if out.status.success() {
        Ok(format!("Unit {unit}: {action} completed"))
    } else {
        let err = String::from_utf8_lossy(&out.stderr).trim().to_string();
        Err(if err.is_empty() {
            "Permission denied or systemctl failed".to_string()
        } else {
            err
        })
    }
}

#[cfg(target_os = "windows")]
pub async fn systemd_action(unit: &str, action: &str, _is_user: bool) -> Result<String, String> {
    if !is_safe_identifier(unit) {
        return Err("Invalid Windows service name".to_string());
    }
    let ps_cmd = match action {
        "start" => format!("Start-Service -Name '{unit}' -ErrorAction Stop"),
        "stop" => format!("Stop-Service -Name '{unit}' -Force -ErrorAction Stop"),
        "restart" => format!("Restart-Service -Name '{unit}' -Force -ErrorAction Stop"),
        _ => return Err("Unsupported service action".to_string()),
    };
    let out = timeout(
        Duration::from_secs(20),
        hidden_command("powershell")
            .args(["-NoProfile", "-NonInteractive", "-Command", &ps_cmd])
            .output(),
    )
    .await
    .map_err(|_| "Service action timed out".to_string())?
    .map_err(|e| format!("PowerShell failed: {e}"))?;

    if out.status.success() {
        Ok(format!("Windows service {unit}: {action} completed"))
    } else {
        Err(String::from_utf8_lossy(&out.stderr).trim().to_string())
    }
}

#[cfg(not(target_os = "windows"))]
pub async fn systemd_logs(unit: &str, is_user: bool, lines: u32) -> Result<String, String> {
    if !is_safe_identifier(unit) {
        return Err("Invalid systemd unit name".to_string());
    }
    let lines_str = lines.clamp(10, 150).to_string();
    let mut cmd = hidden_command("journalctl");
    if is_user {
        cmd.arg("--user");
    }
    cmd.args(["-u", unit, "-n", &lines_str, "--no-pager", "-o", "short-iso"]);
    let out = timeout(Duration::from_secs(5), cmd.output())
        .await
        .map_err(|_| "journalctl timed out".to_string())?
        .map_err(|e| format!("Failed to run journalctl: {e}"))?;

    if out.status.success() {
        let text = String::from_utf8_lossy(&out.stdout).to_string();
        Ok(if text.trim().is_empty() {
            "(no journal entries)".to_string()
        } else {
            text
        })
    } else {
        Err(String::from_utf8_lossy(&out.stderr).trim().to_string())
    }
}

#[cfg(target_os = "windows")]
pub async fn systemd_logs(unit: &str, _is_user: bool, lines: u32) -> Result<String, String> {
    if !is_safe_identifier(unit) {
        return Err("Invalid Windows service name".to_string());
    }
    let n = lines.clamp(10, 100);
    let script = format!(
        "Get-WinEvent -LogName System -MaxEvents 250 -ErrorAction SilentlyContinue | Where-Object {{ $_.Message -like '*{unit}*' -or $_.ProviderName -like '*{unit}*' }} | Select-Object -First {n} TimeCreated, LevelDisplayName, Message | Format-List | Out-String"
    );
    let out = timeout(
        Duration::from_secs(8),
        hidden_command("powershell")
            .args(["-NoProfile", "-NonInteractive", "-Command", &script])
            .output(),
    )
    .await
    .map_err(|_| "Event Log query timed out".to_string())?
    .map_err(|e| format!("PowerShell failed: {e}"))?;

    let text = String::from_utf8_lossy(&out.stdout).trim().to_string();
    Ok(if text.is_empty() {
        format!("(no recent System Event Log entries matching {unit})")
    } else {
        text
    })
}

#[derive(Debug, Clone, Serialize)]
pub struct WatchdogResult {
    pub id: String,
    pub name: String,
    pub kind: String,
    pub target: String,
    pub up: bool,
    pub latency_ms: Option<u64>,
    pub detail: String,
}

pub async fn run_watchdog_checks(targets: Vec<WatchdogTarget>) -> Vec<WatchdogResult> {
    let client = reqwest::Client::builder()
        .timeout(Duration::from_secs(4))
        .user_agent("AegisCompanion/0.1")
        .build()
        .ok();

    let mut handles = Vec::new();
    for t in targets.into_iter().filter(|t| t.enabled) {
        let client_clone = client.clone();
        handles.push(tokio::spawn(async move {
            let start = Instant::now();
            if t.kind == "http" {
                let Some(cli) = client_clone else {
                    return WatchdogResult {
                        id: t.id,
                        name: t.name,
                        kind: t.kind,
                        target: t.target,
                        up: false,
                        latency_ms: None,
                        detail: "HTTP client init failed".to_string(),
                    };
                };
                match cli.get(&t.target).send().await {
                    Ok(resp) => {
                        let code = resp.status().as_u16();
                        let ms = start.elapsed().as_millis() as u64;
                        WatchdogResult {
                            id: t.id,
                            name: t.name,
                            kind: t.kind,
                            target: t.target,
                            up: code < 500,
                            latency_ms: Some(ms),
                            detail: format!("HTTP {code}"),
                        }
                    }
                    Err(e) => WatchdogResult {
                        id: t.id,
                        name: t.name,
                        kind: t.kind,
                        target: t.target,
                        up: false,
                        latency_ms: None,
                        detail: e.to_string(),
                    },
                }
            } else {
                match timeout(Duration::from_secs(3), TcpStream::connect(&t.target)).await {
                    Ok(Ok(_)) => {
                        let ms = start.elapsed().as_millis() as u64;
                        WatchdogResult {
                            id: t.id,
                            name: t.name,
                            kind: t.kind,
                            target: t.target,
                            up: true,
                            latency_ms: Some(ms),
                            detail: "TCP open".to_string(),
                        }
                    }
                    Ok(Err(e)) => WatchdogResult {
                        id: t.id,
                        name: t.name,
                        kind: t.kind,
                        target: t.target,
                        up: false,
                        latency_ms: None,
                        detail: e.to_string(),
                    },
                    Err(_) => WatchdogResult {
                        id: t.id,
                        name: t.name,
                        kind: t.kind,
                        target: t.target,
                        up: false,
                        latency_ms: None,
                        detail: "TCP timeout".to_string(),
                    },
                }
            }
        }));
    }

    let mut results = Vec::new();
    for h in handles {
        if let Ok(r) = h.await {
            results.push(r);
        }
    }
    results
}

#[cfg(not(target_os = "windows"))]
pub async fn send_desktop_notification(title: &str, body: &str, urgency: &str) -> Result<(), String> {
    let urg = match urgency {
        "low" | "normal" | "critical" => urgency,
        _ => "normal",
    };
    hidden_command("notify-send")
        .args(["-a", "Aegis Companion", "-u", urg, title, body])
        .output()
        .await
        .map_err(|e| format!("notify-send failed: {e}"))?;
    Ok(())
}

#[cfg(target_os = "windows")]
pub async fn send_desktop_notification(title: &str, body: &str, _urgency: &str) -> Result<(), String> {
    let safe_title = title.replace('\'', "''");
    let safe_body = body.replace('\'', "''");
    let script = format!(
        "Add-Type -AssemblyName System.Windows.Forms; $n = New-Object System.Windows.Forms.NotifyIcon; $n.Icon = [System.Drawing.SystemIcons]::Information; $n.Visible = $true; $n.ShowBalloonTip(4000, '{safe_title}', '{safe_body}', [System.Windows.Forms.ToolTipIcon]::Info); Start-Sleep -Milliseconds 4200; $n.Dispose()"
    );
    let _ = hidden_command("powershell")
        .args(["-NoProfile", "-NonInteractive", "-Command", &script])
        .spawn()
        .map_err(|e| format!("Windows notification failed: {e}"))?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_is_safe_identifier_blocks_flags_and_injection() {
        assert!(is_safe_identifier("nginx.service"));
        assert!(is_safe_identifier("user@1000.service"));
        assert!(is_safe_identifier("abc123_def-456"));
        assert!(!is_safe_identifier(""));
        assert!(!is_safe_identifier("-rf"));
        assert!(!is_safe_identifier("--force"));
        assert!(!is_safe_identifier("nginx; rm -rf /"));
        assert!(!is_safe_identifier("foo$(whoami)"));
    }
}
