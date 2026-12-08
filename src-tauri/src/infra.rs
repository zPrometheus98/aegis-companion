use crate::cmd_util::hidden_command;
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use std::time::Duration;
use tokio::time::timeout;

fn is_safe_token(s: &str) -> bool {
    !s.is_empty()
        && s.len() <= 128
        && s.chars()
            .all(|c| c.is_ascii_alphanumeric() || matches!(c, '_' | '-' | '.' | '@'))
}

#[derive(Debug, Clone, Serialize)]
pub struct SshHostEntry {
    pub alias: String,
    pub user: Option<String>,
    pub port: Option<String>,
}

pub fn list_ssh_hosts() -> Vec<SshHostEntry> {
    let path = dirs::home_dir()
        .unwrap_or_else(|| PathBuf::from("."))
        .join(".ssh")
        .join("config");
    let Ok(raw) = fs::read_to_string(path) else {
        return vec![];
    };
    parse_ssh_config(&raw)
}

fn parse_ssh_config(raw: &str) -> Vec<SshHostEntry> {
    let mut entries: Vec<SshHostEntry> = Vec::new();
    let mut current_indices: Vec<usize> = Vec::new();

    for line in raw.lines() {
        let trimmed = line.trim();
        if trimmed.is_empty() || trimmed.starts_with('#') {
            continue;
        }
        let mut parts = trimmed.split_whitespace();
        let Some(key) = parts.next() else { continue };
        let key_lc = key.to_lowercase();
        let rest: Vec<&str> = parts.collect();
        if rest.is_empty() {
            continue;
        }

        if key_lc == "host" {
            current_indices.clear();
            for alias in rest {
                if alias.contains('*') || alias.contains('?') || alias.starts_with('!') {
                    continue;
                }
                if !is_safe_token(alias) {
                    continue;
                }
                if !entries.iter().any(|e| e.alias == alias) {
                    entries.push(SshHostEntry {
                        alias: alias.to_string(),
                        user: None,
                        port: None,
                    });
                    current_indices.push(entries.len() - 1);
                }
            }
        } else if key_lc == "user" {
            for &idx in &current_indices {
                entries[idx].user = Some(rest[0].to_string());
            }
        } else if key_lc == "port" {
            for &idx in &current_indices {
                entries[idx].port = Some(rest[0].to_string());
            }
        }
    }
    entries
}

#[cfg(not(target_os = "windows"))]
pub async fn launch_ssh_terminal(alias: &str) -> Result<String, String> {
    if !is_safe_token(alias) {
        return Err("Invalid SSH host alias".to_string());
    }
    let terminals: [(&str, Vec<&str>); 5] = [
        ("konsole", vec!["-e", "ssh", alias]),
        ("alacritty", vec!["-e", "ssh", alias]),
        ("kitty", vec!["ssh", alias]),
        ("wezterm", vec!["start", "--", "ssh", alias]),
        ("xterm", vec!["-e", "ssh", alias]),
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
            return Ok(format!("Opened {bin} -> ssh {alias}"));
        }
    }
    Err("No supported terminal emulator found (konsole/alacritty/kitty/wezterm/xterm)".to_string())
}

#[cfg(target_os = "windows")]
pub async fn launch_ssh_terminal(alias: &str) -> Result<String, String> {
    if !is_safe_token(alias) {
        return Err("Invalid SSH host alias".to_string());
    }
    let ssh_cmd = format!("ssh {alias}");
    let terminals: [(&str, Vec<&str>); 4] = [
        ("wt.exe", vec!["ssh", alias]),
        ("pwsh.exe", vec!["-NoExit", "-Command", &ssh_cmd]),
        ("powershell.exe", vec!["-NoExit", "-Command", &ssh_cmd]),
        ("cmd.exe", vec!["/K", "ssh", alias]),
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
            return Ok(format!("Opened {bin} -> ssh {alias}"));
        }
    }
    Err("No Windows terminal found (wt.exe/pwsh.exe/powershell.exe/cmd.exe)".to_string())
}

#[derive(Debug, Clone, Serialize)]
pub struct K8sPodInfo {
    pub name: String,
    pub namespace: String,
    pub phase: String,
    pub ready: String,
    pub restarts: u64,
}

#[derive(Debug, Clone, Serialize)]
pub struct K8sPodListResult {
    pub available: bool,
    pub error: Option<String>,
    pub pods: Vec<K8sPodInfo>,
}

pub async fn list_k8s_pods(namespace: Option<&str>) -> K8sPodListResult {
    let mut cmd = hidden_command("kubectl");
    cmd.args(["get", "pods", "-o", "json"]);
    match namespace.map(str::trim).filter(|s| !s.is_empty()) {
        Some(ns) if is_safe_token(ns) => {
            cmd.args(["-n", ns]);
        }
        _ => {
            cmd.arg("-A");
        }
    }

    let out = timeout(Duration::from_secs(6), cmd.output()).await;
    match out {
        Ok(Ok(res)) if res.status.success() => {
            let Ok(val) = serde_json::from_slice::<serde_json::Value>(&res.stdout) else {
                return K8sPodListResult {
                    available: false,
                    error: Some("Failed to parse kubectl JSON output".to_string()),
                    pods: vec![],
                };
            };
            let mut pods = Vec::new();
            if let Some(items) = val.get("items").and_then(|v| v.as_array()) {
                for item in items.iter().take(40) {
                    let name = item
                        .pointer("/metadata/name")
                        .and_then(|v| v.as_str())
                        .unwrap_or("unknown")
                        .to_string();
                    let ns = item
                        .pointer("/metadata/namespace")
                        .and_then(|v| v.as_str())
                        .unwrap_or("default")
                        .to_string();
                    let phase = item
                        .pointer("/status/phase")
                        .and_then(|v| v.as_str())
                        .unwrap_or("Unknown")
                        .to_string();
                    let statuses = item
                        .pointer("/status/containerStatuses")
                        .and_then(|v| v.as_array());
                    let mut ready_cnt = 0usize;
                    let mut total_cnt = 0usize;
                    let mut restarts = 0u64;
                    if let Some(arr) = statuses {
                        total_cnt = arr.len();
                        for cs in arr {
                            if cs.get("ready").and_then(|v| v.as_bool()).unwrap_or(false) {
                                ready_cnt += 1;
                            }
                            restarts += cs
                                .get("restartCount")
                                .and_then(|v| v.as_u64())
                                .unwrap_or(0);
                        }
                    }
                    pods.push(K8sPodInfo {
                        name,
                        namespace: ns,
                        phase,
                        ready: format!("{ready_cnt}/{total_cnt}"),
                        restarts,
                    });
                }
            }
            K8sPodListResult {
                available: true,
                error: None,
                pods,
            }
        }
        Ok(Ok(res)) => K8sPodListResult {
            available: false,
            error: Some(String::from_utf8_lossy(&res.stderr).trim().to_string()),
            pods: vec![],
        },
        Ok(Err(e)) => K8sPodListResult {
            available: false,
            error: Some(format!("kubectl unavailable: {e}")),
            pods: vec![],
        },
        Err(_) => K8sPodListResult {
            available: false,
            error: Some("kubectl timed out".to_string()),
            pods: vec![],
        },
    }
}

pub async fn get_k8s_pod_logs(namespace: &str, pod: &str, tail: u32) -> Result<String, String> {
    if !is_safe_token(namespace) || !is_safe_token(pod) {
        return Err("Invalid Kubernetes namespace or pod name".to_string());
    }
    let tail_arg = format!("--tail={}", tail.clamp(10, 200));
    let out = timeout(
        Duration::from_secs(6),
        hidden_command("kubectl")
            .args(["logs", "-n", namespace, pod, &tail_arg])
            .output(),
    )
    .await
    .map_err(|_| "kubectl logs timed out".to_string())?
    .map_err(|e| format!("kubectl failed: {e}"))?;

    if out.status.success() {
        let text = String::from_utf8_lossy(&out.stdout).to_string();
        Ok(if text.trim().is_empty() {
            "(no pod logs)".to_string()
        } else {
            text
        })
    } else {
        Err(String::from_utf8_lossy(&out.stderr).trim().to_string())
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct MonitoringAlert {
    pub source: String,
    pub title: String,
    pub severity: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct MonitoringResult {
    pub configured: bool,
    pub error: Option<String>,
    pub alerts: Vec<MonitoringAlert>,
}

pub async fn poll_monitoring_alerts(kind: &str, url: &str, token: &str) -> MonitoringResult {
    let clean_url = url.trim().trim_end_matches('/');
    if clean_url.is_empty() {
        return MonitoringResult {
            configured: false,
            error: None,
            alerts: vec![],
        };
    }

    let Ok(client) = reqwest::Client::builder()
        .timeout(Duration::from_secs(5))
        .user_agent("AegisCompanion/0.2")
        .build()
    else {
        return MonitoringResult {
            configured: true,
            error: Some("HTTP client init failed".to_string()),
            alerts: vec![],
        };
    };

    if kind == "zabbix" {
        let endpoint = if clean_url.ends_with("api_jsonrpc.php") {
            clean_url.to_string()
        } else {
            format!("{clean_url}/api_jsonrpc.php")
        };
        let body = serde_json::json!({
            "jsonrpc": "2.0",
            "method": "problem.get",
            "params": {
                "output": ["name", "severity"],
                "recent": true,
                "limit": 15
            },
            "id": 1
        });
        let mut req = client
            .post(&endpoint)
            .header("Content-Type", "application/json")
            .body(body.to_string());
        if !token.trim().is_empty() {
            req = req.bearer_auth(token.trim());
        }
        match req.send().await {
            Ok(resp) if resp.status().is_success() => {
                let Ok(raw_text) = resp.text().await else {
                    return MonitoringResult {
                        configured: true,
                        error: Some("Failed to read Zabbix response".to_string()),
                        alerts: vec![],
                    };
                };
                let Ok(json) = serde_json::from_str::<serde_json::Value>(&raw_text) else {
                    return MonitoringResult {
                        configured: true,
                        error: Some("Invalid Zabbix JSON response".to_string()),
                        alerts: vec![],
                    };
                };
                if let Some(err) = json.get("error") {
                    return MonitoringResult {
                        configured: true,
                        error: Some(err.to_string()),
                        alerts: vec![],
                    };
                }
                let mut alerts = Vec::new();
                if let Some(arr) = json.get("result").and_then(|v| v.as_array()) {
                    for p in arr {
                        let title = p
                            .get("name")
                            .and_then(|v| v.as_str())
                            .unwrap_or("Zabbix problem")
                            .to_string();
                        let sev_num = p
                            .get("severity")
                            .and_then(|v| v.as_str())
                            .unwrap_or("2");
                        let severity = match sev_num {
                            "4" | "5" => "critical",
                            "3" => "warning",
                            _ => "info",
                        }
                        .to_string();
                        alerts.push(MonitoringAlert {
                            source: "zabbix".to_string(),
                            title,
                            severity,
                        });
                    }
                }
                MonitoringResult {
                    configured: true,
                    error: None,
                    alerts,
                }
            }
            Ok(resp) => MonitoringResult {
                configured: true,
                error: Some(format!("Zabbix HTTP {}", resp.status())),
                alerts: vec![],
            },
            Err(e) => MonitoringResult {
                configured: true,
                error: Some(format!("Zabbix unreachable: {e}")),
                alerts: vec![],
            },
        }
    } else {
        // Prometheus / Alertmanager endpoint
        let endpoint = if clean_url.contains("/api/") {
            clean_url.to_string()
        } else {
            format!("{clean_url}/api/v1/alerts")
        };
        let mut req = client.get(&endpoint);
        if !token.trim().is_empty() {
            req = req.bearer_auth(token.trim());
        }
        match req.send().await {
            Ok(resp) if resp.status().is_success() => {
                let Ok(raw_text) = resp.text().await else {
                    return MonitoringResult {
                        configured: true,
                        error: Some("Failed to read Prometheus response".to_string()),
                        alerts: vec![],
                    };
                };
                let Ok(json) = serde_json::from_str::<serde_json::Value>(&raw_text) else {
                    return MonitoringResult {
                        configured: true,
                        error: Some("Invalid Prometheus JSON response".to_string()),
                        alerts: vec![],
                    };
                };
                let mut alerts = Vec::new();
                if let Some(arr) = json.pointer("/data/alerts").and_then(|v| v.as_array()) {
                    for a in arr.iter().take(20) {
                        if a.get("state").and_then(|v| v.as_str()) != Some("firing") {
                            continue;
                        }
                        let title = a
                            .pointer("/labels/alertname")
                            .and_then(|v| v.as_str())
                            .unwrap_or("Prometheus alert")
                            .to_string();
                        let severity = a
                            .pointer("/labels/severity")
                            .and_then(|v| v.as_str())
                            .unwrap_or("warning")
                            .to_string();
                        alerts.push(MonitoringAlert {
                            source: "prometheus".to_string(),
                            title,
                            severity,
                        });
                    }
                }
                MonitoringResult {
                    configured: true,
                    error: None,
                    alerts,
                }
            }
            Ok(resp) => MonitoringResult {
                configured: true,
                error: Some(format!("Prometheus HTTP {}", resp.status())),
                alerts: vec![],
            },
            Err(e) => MonitoringResult {
                configured: true,
                error: Some(format!("Prometheus unreachable: {e}")),
                alerts: vec![],
            },
        }
    }
}

#[cfg(not(target_os = "windows"))]
pub async fn read_clipboard_text() -> Option<String> {
    let out = timeout(
        Duration::from_secs(2),
        hidden_command("wl-paste").args(["--no-newline"]).output(),
    )
    .await
    .ok()?
    .ok()?;
    if !out.status.success() {
        return None;
    }
    let text = String::from_utf8_lossy(&out.stdout).to_string();
    if text.trim().is_empty() || text.len() > 8192 {
        return None;
    }
    Some(text)
}

#[cfg(target_os = "windows")]
pub async fn read_clipboard_text() -> Option<String> {
    let out = timeout(
        Duration::from_secs(2),
        hidden_command("powershell")
            .args(["-NoProfile", "-NonInteractive", "-Command", "Get-Clipboard -Raw"])
            .output(),
    )
    .await
    .ok()?
    .ok()?;
    if !out.status.success() {
        return None;
    }
    let text = String::from_utf8_lossy(&out.stdout).trim_end().to_string();
    if text.trim().is_empty() || text.len() > 8192 {
        return None;
    }
    Some(text)
}

#[derive(Debug, Clone, Serialize)]
pub struct K8sContextsResult {
    pub current: Option<String>,
    pub contexts: Vec<String>,
    pub error: Option<String>,
}

pub async fn list_k8s_contexts() -> K8sContextsResult {
    let cur_out = timeout(
        Duration::from_secs(4),
        hidden_command("kubectl")
            .args(["config", "current-context"])
            .output(),
    )
    .await;
    let current = match cur_out {
        Ok(Ok(r)) if r.status.success() => {
            let s = String::from_utf8_lossy(&r.stdout).trim().to_string();
            if s.is_empty() { None } else { Some(s) }
        }
        _ => None,
    };

    let list_out = timeout(
        Duration::from_secs(4),
        hidden_command("kubectl")
            .args(["config", "get-contexts", "-o", "name"])
            .output(),
    )
    .await;
    match list_out {
        Ok(Ok(r)) if r.status.success() => {
            let contexts = String::from_utf8_lossy(&r.stdout)
                .lines()
                .map(|l| l.trim().to_string())
                .filter(|l| !l.is_empty())
                .collect();
            K8sContextsResult {
                current,
                contexts,
                error: None,
            }
        }
        Ok(Ok(r)) => K8sContextsResult {
            current,
            contexts: vec![],
            error: Some(String::from_utf8_lossy(&r.stderr).trim().to_string()),
        },
        _ => K8sContextsResult {
            current: None,
            contexts: vec![],
            error: Some("kubectl not available".to_string()),
        },
    }
}

pub async fn switch_k8s_context(context: &str) -> Result<String, String> {
    let ctx = context.trim();
    if ctx.is_empty()
        || !ctx
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || matches!(c, '-' | '_' | '.' | ':' | '/' | '@'))
    {
        return Err("Invalid Kubernetes context name".to_string());
    }
    let out = timeout(
        Duration::from_secs(5),
        hidden_command("kubectl")
            .args(["config", "use-context", ctx])
            .output(),
    )
    .await
    .map_err(|_| "kubectl timed out".to_string())?
    .map_err(|e| format!("Failed running kubectl: {e}"))?;
    if out.status.success() {
        Ok(String::from_utf8_lossy(&out.stdout).trim().to_string())
    } else {
        Err(String::from_utf8_lossy(&out.stderr).trim().to_string())
    }
}

#[derive(Debug, Clone, Serialize)]
pub struct GitHubCiRun {
    pub repo: String,
    pub workflow: String,
    pub branch: String,
    pub sha: String,
    pub status: String,
    pub conclusion: String,
    pub html_url: String,
}

#[derive(Debug, Clone, Serialize)]
pub struct GitHubCiResult {
    pub runs: Vec<GitHubCiRun>,
    pub error: Option<String>,
}

pub async fn fetch_github_ci_runs(repos: &[String]) -> GitHubCiResult {
    let Ok(client) = reqwest::Client::builder()
        .timeout(Duration::from_secs(6))
        .user_agent("AegisCompanion")
        .build()
    else {
        return GitHubCiResult {
            runs: vec![],
            error: Some("HTTP client init failed".to_string()),
        };
    };

    let mut runs = Vec::new();
    let mut last_err: Option<String> = None;

    for raw in repos.iter().take(6) {
        let repo = raw.trim().trim_matches('/');
        let parts: Vec<&str> = repo.split('/').collect();
        if parts.len() != 2 || !parts.iter().all(|p| is_safe_token(p)) {
            continue;
        }
        let url = format!("https://api.github.com/repos/{repo}/actions/runs?per_page=3");
        match client.get(&url).send().await {
            Ok(resp) if resp.status().is_success() => {
                if let Ok(raw) = resp.text().await {
                    if let Ok(val) = serde_json::from_str::<serde_json::Value>(&raw) {
                        if let Some(arr) = val.get("workflow_runs").and_then(|v| v.as_array()) {
                            for r in arr {
                                let workflow = r
                                    .get("name")
                                    .and_then(|v| v.as_str())
                                    .unwrap_or("Workflow")
                                    .to_string();
                                let branch = r
                                    .get("head_branch")
                                    .and_then(|v| v.as_str())
                                    .unwrap_or("main")
                                    .to_string();
                                let sha = r
                                    .get("head_sha")
                                    .and_then(|v| v.as_str())
                                    .unwrap_or("")
                                    .chars()
                                    .take(7)
                                    .collect();
                                let status = r
                                    .get("status")
                                    .and_then(|v| v.as_str())
                                    .unwrap_or("unknown")
                                    .to_string();
                                let conclusion = r
                                    .get("conclusion")
                                    .and_then(|v| v.as_str())
                                    .unwrap_or(&status)
                                    .to_string();
                                let html_url = r
                                    .get("html_url")
                                    .and_then(|v| v.as_str())
                                    .unwrap_or("")
                                    .to_string();
                                runs.push(GitHubCiRun {
                                    repo: repo.to_string(),
                                    workflow,
                                    branch,
                                    sha,
                                    status,
                                    conclusion,
                                    html_url,
                                });
                            }
                        }
                    }
                }
            }
            Ok(resp) => {
                last_err = Some(format!("{repo}: HTTP {}", resp.status()));
            }
            Err(e) => {
                last_err = Some(format!("{repo}: {e}"));
            }
        }
    }

    GitHubCiResult {
        runs,
        error: last_err,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_parse_ssh_config_ignores_wildcards() {
        let cfg = r#"
        # comment
        Host *
            ServerAliveInterval 60
        Host prod-web staging-db
            User deploy
            Port 2222
        "#;
        let hosts = parse_ssh_config(cfg);
        assert_eq!(hosts.len(), 2);
        assert_eq!(hosts[0].alias, "prod-web");
        assert_eq!(hosts[0].user.as_deref(), Some("deploy"));
        assert_eq!(hosts[1].port.as_deref(), Some("2222"));
    }
}
