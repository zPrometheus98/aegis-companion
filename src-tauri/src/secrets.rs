// Cross-platform OS-backed secret storage:
// - Linux: freedesktop Secret Service (`secret-tool`, works with KWallet & GNOME Keyring)
// - Windows: Windows DPAPI (`ProtectedData::Protect`, CurrentUser scope)

#[cfg(not(target_os = "windows"))]
pub fn store_secret(key: &str, value: &str) {
    use std::io::Write;
    use std::process::{Command, Stdio};

    if value.trim().is_empty() {
        let _ = Command::new("secret-tool")
            .args(["clear", "service", "aegis-companion", "account", key])
            .output();
        return;
    }

    if let Ok(mut child) = Command::new("secret-tool")
        .args([
            "store",
            "--label",
            &format!("Aegis Companion ({key})"),
            "service",
            "aegis-companion",
            "account",
            key,
        ])
        .stdin(Stdio::piped())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .spawn()
    {
        if let Some(mut stdin) = child.stdin.take() {
            let _ = stdin.write_all(value.as_bytes());
        }
        let _ = child.wait();
    }
}

#[cfg(not(target_os = "windows"))]
pub fn load_secret(key: &str) -> String {
    std::process::Command::new("secret-tool")
        .args(["lookup", "service", "aegis-companion", "account", key])
        .output()
        .ok()
        .filter(|o| o.status.success())
        .map(|o| String::from_utf8_lossy(&o.stdout).trim().to_string())
        .unwrap_or_default()
}

#[cfg(target_os = "windows")]
fn win_secret_path(key: &str) -> std::path::PathBuf {
    let base = dirs::config_dir().unwrap_or_else(|| std::path::PathBuf::from("."));
    base.join("aegis-companion")
        .join("secrets")
        .join(format!("{key}.dpapi"))
}

#[cfg(target_os = "windows")]
pub fn store_secret(key: &str, value: &str) {
    let path = win_secret_path(key);
    if value.trim().is_empty() {
        let _ = std::fs::remove_file(&path);
        return;
    }
    if let Some(parent) = path.parent() {
        let _ = std::fs::create_dir_all(parent);
    }
    let b64 = base64::Engine::encode(&base64::engine::general_purpose::STANDARD, value.as_bytes());
    let script = format!(
        "Add-Type -AssemblyName System.Security; $bytes = [Convert]::FromBase64String('{b64}'); $enc = [System.Security.Cryptography.ProtectedData]::Protect($bytes, $null, [System.Security.Cryptography.DataProtectionScope]::CurrentUser); [IO.File]::WriteAllBytes('{}', $enc)",
        path.display().to_string().replace('\'', "''")
    );
    let _ = crate::cmd_util::hidden_std_command("powershell")
        .args(["-NoProfile", "-NonInteractive", "-Command", &script])
        .output();
}

#[cfg(target_os = "windows")]
pub fn load_secret(key: &str) -> String {
    let path = win_secret_path(key);
    if !path.exists() {
        return String::new();
    }
    let script = format!(
        "Add-Type -AssemblyName System.Security; $enc = [IO.File]::ReadAllBytes('{}'); $dec = [System.Security.Cryptography.ProtectedData]::Unprotect($enc, $null, [System.Security.Cryptography.DataProtectionScope]::CurrentUser); [Text.Encoding]::UTF8.GetString($dec)",
        path.display().to_string().replace('\'', "''")
    );
    crate::cmd_util::hidden_std_command("powershell")
        .args(["-NoProfile", "-NonInteractive", "-Command", &script])
        .output()
        .ok()
        .filter(|o| o.status.success())
        .map(|o| String::from_utf8_lossy(&o.stdout).trim().to_string())
        .unwrap_or_default()
}
