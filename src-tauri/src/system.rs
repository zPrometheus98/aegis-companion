use std::fs;
use std::path::PathBuf;
use std::time::Duration;

fn autostart_desktop_path() -> PathBuf {
    let base = dirs::config_dir().unwrap_or_else(|| PathBuf::from("."));
    base.join("autostart").join("aegis-companion.desktop")
}

pub fn is_autostart_enabled() -> bool {
    autostart_desktop_path().exists()
}

pub fn set_autostart_enabled(enabled: bool) -> Result<bool, String> {
    let path = autostart_desktop_path();
    if enabled {
        if let Some(parent) = path.parent() {
            fs::create_dir_all(parent)
                .map_err(|e| format!("Failed to create autostart dir: {e}"))?;
        }
        let exe = std::env::current_exe()
            .ok()
            .and_then(|p| p.to_str().map(|s| s.to_string()))
            .unwrap_or_else(|| "aegis-companion".to_string());
        let content = format!(
            "[Desktop Entry]\nType=Application\nName=Aegis Companion\nComment=Lightweight Linux desktop HUD & DevOps companion\nExec={exe}\nTerminal=false\nX-GNOME-Autostart-enabled=true\n"
        );
        fs::write(&path, content).map_err(|e| format!("Failed to write autostart entry: {e}"))?;
        Ok(true)
    } else {
        if path.exists() {
            fs::remove_file(&path).map_err(|e| format!("Failed to remove autostart entry: {e}"))?;
        }
        Ok(false)
    }
}

pub async fn query_local_llm(
    endpoint: &str,
    model: &str,
    api_key: &str,
    prompt: &str,
) -> Result<String, String> {
    let url = endpoint.trim();
    if url.is_empty() {
        return Err("LLM endpoint URL is empty. Configure it in Settings.".to_string());
    }
    let client = reqwest::Client::builder()
        .timeout(Duration::from_secs(30))
        .user_agent("AegisCompanion/0.2")
        .build()
        .map_err(|e| format!("HTTP client error: {e}"))?;

    let payload = serde_json::json!({
        "model": model.trim(),
        "messages": [
            {
                "role": "system",
                "content": "You are Aegis, a concise Linux DevOps assistant. Give practical, direct answers."
            },
            {
                "role": "user",
                "content": prompt
            }
        ],
        "temperature": 0.3
    });

    let mut req = client
        .post(url)
        .header("Content-Type", "application/json")
        .body(payload.to_string());
    if !api_key.trim().is_empty() {
        req = req.bearer_auth(api_key.trim());
    }

    let resp = req
        .send()
        .await
        .map_err(|e| format!("LLM request failed: {e}"))?;

    if !resp.status().is_success() {
        let code = resp.status();
        let body = resp.text().await.unwrap_or_default();
        return Err(format!("LLM HTTP {code}: {}", body.chars().take(240).collect::<String>()));
    }

    let raw = resp
        .text()
        .await
        .map_err(|e| format!("Failed to read LLM response: {e}"))?;
    let val: serde_json::Value =
        serde_json::from_str(&raw).map_err(|e| format!("Invalid LLM JSON: {e}"))?;

    if let Some(content) = val
        .pointer("/choices/0/message/content")
        .and_then(|v| v.as_str())
    {
        return Ok(content.trim().to_string());
    }
    if let Some(content) = val.pointer("/message/content").and_then(|v| v.as_str()) {
        return Ok(content.trim().to_string());
    }
    Err("Unexpected LLM response format".to_string())
}
