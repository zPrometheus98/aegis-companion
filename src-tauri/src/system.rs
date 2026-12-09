use std::time::Duration;

#[cfg(not(target_os = "windows"))]
fn autostart_desktop_path() -> std::path::PathBuf {
    let base = dirs::config_dir().unwrap_or_else(|| std::path::PathBuf::from("."));
    base.join("autostart").join("aegis-companion.desktop")
}

#[cfg(not(target_os = "windows"))]
pub fn is_autostart_enabled() -> bool {
    autostart_desktop_path().exists()
}

#[cfg(not(target_os = "windows"))]
pub fn set_autostart_enabled(enabled: bool) -> Result<bool, String> {
    let path = autostart_desktop_path();
    if enabled {
        if let Some(parent) = path.parent() {
            std::fs::create_dir_all(parent)
                .map_err(|e| format!("Failed to create autostart dir: {e}"))?;
        }
        let exe = std::env::var("APPIMAGE")
            .ok()
            .filter(|s| !s.is_empty())
            .or_else(|| {
                std::env::current_exe()
                    .ok()
                    .and_then(|p| p.to_str().map(|s| s.to_string()))
            })
            .unwrap_or_else(|| "aegis-companion".to_string());
        let content = format!(
            "[Desktop Entry]\nType=Application\nName=Aegis Companion\nComment=Lightweight desktop HUD & DevOps companion\nExec={exe}\nTerminal=false\nX-GNOME-Autostart-enabled=true\n"
        );
        std::fs::write(&path, content)
            .map_err(|e| format!("Failed to write autostart entry: {e}"))?;
        Ok(true)
    } else {
        if path.exists() {
            std::fs::remove_file(&path)
                .map_err(|e| format!("Failed to remove autostart entry: {e}"))?;
        }
        Ok(false)
    }
}

#[cfg(target_os = "windows")]
const WIN_RUN_KEY: &str = r"HKCU\Software\Microsoft\Windows\CurrentVersion\Run";

#[cfg(target_os = "windows")]
pub fn is_autostart_enabled() -> bool {
    crate::cmd_util::hidden_std_command("reg")
        .args(["query", WIN_RUN_KEY, "/v", "AegisCompanion"])
        .output()
        .map(|o| o.status.success())
        .unwrap_or(false)
}

#[cfg(target_os = "windows")]
pub fn set_autostart_enabled(enabled: bool) -> Result<bool, String> {
    if enabled {
        let exe = std::env::current_exe()
            .map_err(|e| format!("Failed to locate executable: {e}"))?;
        let quoted = format!("\"{}\"", exe.display());
        let out = crate::cmd_util::hidden_std_command("reg")
            .args([
                "add",
                WIN_RUN_KEY,
                "/v",
                "AegisCompanion",
                "/t",
                "REG_SZ",
                "/d",
                &quoted,
                "/f",
            ])
            .output()
            .map_err(|e| format!("reg add failed: {e}"))?;
        if out.status.success() {
            Ok(true)
        } else {
            Err(String::from_utf8_lossy(&out.stderr).trim().to_string())
        }
    } else {
        let _ = crate::cmd_util::hidden_std_command("reg")
            .args(["delete", WIN_RUN_KEY, "/v", "AegisCompanion", "/f"])
            .output();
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
                "content": "You are Aegis, a concise DevOps assistant. Give practical, direct answers."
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
        return Err(format!(
            "LLM HTTP {code}: {}",
            body.chars().take(240).collect::<String>()
        ));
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

#[derive(Debug, Clone, serde::Serialize)]
pub struct UpdateCheckResult {
    pub current_version: String,
    pub latest_version: Option<String>,
    pub update_available: bool,
    pub release_url: String,
    pub asset_name: Option<String>,
    pub asset_url: Option<String>,
    pub asset_size_bytes: Option<u64>,
    pub checksums_url: Option<String>,
    pub can_self_update: bool,
    pub release_notes: Option<String>,
    pub message: String,
}

#[derive(Debug, Clone, serde::Serialize)]
pub struct UpdateInstallResult {
    pub ok: bool,
    pub restarting: bool,
    pub saved_path: Option<String>,
    pub message: String,
}

fn parse_semver(v: &str) -> Option<(u64, u64, u64)> {
    let clean = v.trim().trim_start_matches('v');
    let base = clean.split('-').next()?;
    let mut parts = base.split('.');
    let major = parts.next()?.parse::<u64>().ok()?;
    let minor = parts.next().unwrap_or("0").parse::<u64>().ok()?;
    let patch = parts.next().unwrap_or("0").parse::<u64>().ok()?;
    Some((major, minor, patch))
}

pub fn is_newer_version(latest: &str, current: &str) -> bool {
    match (parse_semver(latest), parse_semver(current)) {
        (Some(l), Some(c)) => l > c,
        _ => !latest.is_empty() && latest != current,
    }
}

fn pick_platform_asset(
    assets: &[serde_json::Value],
    is_windows: bool,
    is_appimage: bool,
) -> Option<(String, String, Option<u64>, bool)> {
    let entries: Vec<(String, String, Option<u64>)> = assets
        .iter()
        .filter_map(|a| {
            let name = a.get("name")?.as_str()?.to_string();
            let url = a.get("browser_download_url")?.as_str()?.to_string();
            let size = a.get("size").and_then(|s| s.as_u64());
            Some((name, url, size))
        })
        .collect();

    if is_windows {
        if let Some((n, u, s)) = entries.iter().find(|(n, _, _)| {
            let l = n.to_lowercase();
            l.ends_with("-setup.exe") || l.ends_with(".msi")
        }) {
            return Some((n.clone(), u.clone(), *s, true));
        }
        if let Some((n, u, s)) = entries.iter().find(|(n, _, _)| n.to_lowercase().ends_with(".exe")) {
            return Some((n.clone(), u.clone(), *s, true));
        }
        return None;
    }

    if is_appimage {
        if let Some((n, u, s)) = entries.iter().find(|(n, _, _)| n.ends_with(".AppImage")) {
            return Some((n.clone(), u.clone(), *s, true));
        }
    }

    if let Some((n, u, s)) = entries.iter().find(|(n, _, _)| n.ends_with(".AppImage")) {
        return Some((n.clone(), u.clone(), *s, false));
    }
    if let Some((n, u, s)) = entries.iter().find(|(n, _, _)| n.ends_with(".deb")) {
        return Some((n.clone(), u.clone(), *s, false));
    }
    None
}

fn empty_update_result(current: String, repo_url: String, message: String) -> UpdateCheckResult {
    UpdateCheckResult {
        current_version: current,
        latest_version: None,
        update_available: false,
        release_url: repo_url,
        asset_name: None,
        asset_url: None,
        asset_size_bytes: None,
        checksums_url: None,
        can_self_update: false,
        release_notes: None,
        message,
    }
}

pub fn sha256_hex(bytes: &[u8]) -> String {
    use sha2::{Digest, Sha256};
    let mut hasher = Sha256::new();
    hasher.update(bytes);
    let digest = hasher.finalize();
    digest.iter().map(|b| format!("{b:02x}")).collect()
}

pub fn verify_sha256_manifest(bytes: &[u8], asset_name: &str, manifest: &str) -> Result<(), String> {
    let expected = manifest.lines().find_map(|line| {
        let mut parts = line.split_whitespace();
        let hash = parts.next()?.trim().to_lowercase();
        let fname = parts.next()?.trim().trim_start_matches('*');
        let base = std::path::Path::new(fname)
            .file_name()
            .and_then(|n| n.to_str())
            .unwrap_or(fname);
        if base == asset_name && hash.len() == 64 {
            Some(hash)
        } else {
            None
        }
    });
    let Some(exp) = expected else {
        return Ok(());
    };
    let actual = sha256_hex(bytes);
    if actual != exp {
        return Err(format!(
            "SHA-256 mismatch for {asset_name} (expected {exp}, got {actual})"
        ));
    }
    Ok(())
}

fn pick_asset_from_names(
    names: &[String],
    tag: &str,
    is_windows: bool,
    is_appimage: bool,
) -> Option<(String, String, bool)> {
    let base = format!("https://github.com/zPrometheus98/aegis-companion/releases/download/v{tag}");
    if is_windows {
        if let Some(n) = names.iter().find(|n| {
            let l = n.to_lowercase();
            l.ends_with("-setup.exe") || l.ends_with(".msi")
        }) {
            return Some((n.clone(), format!("{base}/{n}"), true));
        }
        if let Some(n) = names.iter().find(|n| n.to_lowercase().ends_with(".exe")) {
            return Some((n.clone(), format!("{base}/{n}"), true));
        }
        return None;
    }
    if is_appimage {
        if let Some(n) = names.iter().find(|n| n.ends_with(".AppImage")) {
            return Some((n.clone(), format!("{base}/{n}"), true));
        }
    }
    if let Some(n) = names.iter().find(|n| n.ends_with(".AppImage")) {
        return Some((n.clone(), format!("{base}/{n}"), false));
    }
    if let Some(n) = names.iter().find(|n| n.ends_with(".deb")) {
        return Some((n.clone(), format!("{base}/{n}"), false));
    }
    None
}

async fn check_github_updates_web_fallback(
    client: &reqwest::Client,
    current: &str,
    repo_url: &str,
) -> Option<UpdateCheckResult> {
    let resp = client
        .get("https://github.com/zPrometheus98/aegis-companion/releases/latest")
        .send()
        .await
        .ok()?;
    let final_url = resp.url().as_str().to_string();
    let tag = final_url
        .rsplit("/tag/")
        .next()
        .filter(|s| *s != final_url)
        .map(|s| s.trim_start_matches('v').trim().to_string())?;
    if tag.is_empty() {
        return None;
    }

    let sums_url = format!(
        "https://github.com/zPrometheus98/aegis-companion/releases/download/v{tag}/SHA256SUMS.txt"
    );
    let mut names: Vec<String> = Vec::new();
    let mut has_sums = false;
    if let Ok(sr) = client.get(&sums_url).send().await {
        if sr.status().is_success() {
            if let Ok(body) = sr.text().await {
                has_sums = true;
                for line in body.lines() {
                    let mut parts = line.split_whitespace();
                    let _hash = parts.next();
                    if let Some(fname) = parts.next() {
                        let clean = fname.trim().trim_start_matches('*').to_string();
                        if !clean.is_empty() {
                            names.push(clean);
                        }
                    }
                }
            }
        }
    }

    let is_windows = cfg!(target_os = "windows");
    let is_appimage = std::env::var("APPIMAGE").map(|s| !s.is_empty()).unwrap_or(false);
    let picked = pick_asset_from_names(&names, &tag, is_windows, is_appimage);
    let (asset_name, asset_url, can_self_update) = match picked {
        Some((n, u, su)) => (Some(n), Some(u), su),
        None => (None, None, false),
    };
    let update_available = is_newer_version(&tag, current);
    Some(UpdateCheckResult {
        current_version: current.to_string(),
        latest_version: Some(tag.clone()),
        update_available,
        release_url: if final_url.contains("/tag/") {
            final_url
        } else {
            repo_url.to_string()
        },
        asset_name,
        asset_url,
        asset_size_bytes: None,
        checksums_url: if has_sums { Some(sums_url) } else { None },
        can_self_update: update_available && can_self_update,
        release_notes: None,
        message: if update_available {
            format!("New release v{tag} available")
        } else {
            format!("Up to date (v{current})")
        },
    })
}

pub async fn check_github_updates() -> UpdateCheckResult {
    let current = env!("CARGO_PKG_VERSION").to_string();
    let repo_url = "https://github.com/zPrometheus98/aegis-companion/releases".to_string();
    let Ok(client) = reqwest::Client::builder()
        .timeout(Duration::from_secs(8))
        .user_agent("AegisCompanion")
        .build()
    else {
        return empty_update_result(current, repo_url, "HTTP client init failed".to_string());
    };

    match client
        .get("https://api.github.com/repos/zPrometheus98/aegis-companion/releases/latest")
        .header("Accept", "application/vnd.github+json")
        .send()
        .await
    {
        Ok(resp) if resp.status().is_success() => {
            if let Ok(raw) = resp.text().await {
                if let Ok(val) = serde_json::from_str::<serde_json::Value>(&raw) {
                    let tag = val
                        .get("tag_name")
                        .and_then(|v| v.as_str())
                        .unwrap_or("")
                        .trim_start_matches('v')
                        .to_string();
                    let html_url = val
                        .get("html_url")
                        .and_then(|v| v.as_str())
                        .map(|s| s.to_string())
                        .unwrap_or(repo_url);
                    let notes = val
                        .get("body")
                        .and_then(|v| v.as_str())
                        .map(|s| s.trim())
                        .filter(|s| !s.is_empty())
                        .map(|s| s.chars().take(320).collect::<String>());
                    let assets = val
                        .get("assets")
                        .and_then(|v| v.as_array())
                        .map(|v| v.as_slice())
                        .unwrap_or(&[]);
                    let is_windows = cfg!(target_os = "windows");
                    let is_appimage = std::env::var("APPIMAGE")
                        .map(|s| !s.is_empty())
                        .unwrap_or(false);
                    let picked = pick_platform_asset(assets, is_windows, is_appimage);
                    let checksums_url = assets.iter().find_map(|a| {
                        let name = a.get("name")?.as_str()?;
                        if name.eq_ignore_ascii_case("SHA256SUMS.txt") || name.eq_ignore_ascii_case("SHA256SUMS") {
                            a.get("browser_download_url")?.as_str().map(|s| s.to_string())
                        } else {
                            None
                        }
                    });
                    let (asset_name, asset_url, asset_size_bytes, can_self_update) = match picked {
                        Some((n, u, s, su)) => (Some(n), Some(u), s, su),
                        None => (None, None, None, false),
                    };
                    let update_available = is_newer_version(&tag, &current);
                    return UpdateCheckResult {
                        current_version: current.clone(),
                        latest_version: if tag.is_empty() { None } else { Some(tag.clone()) },
                        update_available,
                        release_url: html_url,
                        asset_name,
                        asset_url,
                        asset_size_bytes,
                        checksums_url,
                        can_self_update: update_available && can_self_update,
                        release_notes: notes,
                        message: if update_available {
                            format!("New release v{tag} available")
                        } else {
                            format!("Up to date (v{current})")
                        },
                    };
                }
            }
            empty_update_result(
                current,
                repo_url,
                "Could not parse GitHub release metadata".to_string(),
            )
        }
        Ok(resp) if resp.status().as_u16() == 404 => empty_update_result(
            current.clone(),
            repo_url,
            format!("Running v{current} (no tagged release published yet)"),
        ),
        Ok(resp) => {
            if let Some(fb) = check_github_updates_web_fallback(&client, &current, &repo_url).await {
                return fb;
            }
            empty_update_result(
                current,
                repo_url,
                format!("GitHub API HTTP {}", resp.status()),
            )
        }
        Err(e) => {
            if let Some(fb) = check_github_updates_web_fallback(&client, &current, &repo_url).await {
                return fb;
            }
            empty_update_result(current, repo_url, format!("Offline or unreachable: {e}"))
        }
    }
}

pub async fn install_github_update(
    download_url: &str,
    asset_name: &str,
    checksums_url: Option<&str>,
) -> Result<UpdateInstallResult, String> {
    const ALLOWED_PREFIX: &str =
        "https://github.com/zPrometheus98/aegis-companion/releases/download/";
    if !download_url.starts_with(ALLOWED_PREFIX) {
        return Err("Refusing to download update from untrusted URL".to_string());
    }
    let safe_name = std::path::Path::new(asset_name)
        .file_name()
        .and_then(|n| n.to_str())
        .filter(|n| !n.is_empty())
        .ok_or_else(|| "Invalid asset filename".to_string())?;

    let client = reqwest::Client::builder()
        .timeout(Duration::from_secs(180))
        .user_agent("AegisCompanion")
        .build()
        .map_err(|e| format!("HTTP client error: {e}"))?;

    let resp = client
        .get(download_url)
        .send()
        .await
        .map_err(|e| format!("Download failed: {e}"))?;
    if !resp.status().is_success() {
        return Err(format!("Download HTTP {}", resp.status()));
    }
    let bytes = resp
        .bytes()
        .await
        .map_err(|e| format!("Failed reading update payload: {e}"))?;
    if bytes.len() < 1024 * 256 {
        return Err("Downloaded update file is unexpectedly small".to_string());
    }

    if let Some(sums_url) = checksums_url.filter(|u| u.starts_with(ALLOWED_PREFIX)) {
        if let Ok(sr) = client.get(sums_url).send().await {
            if sr.status().is_success() {
                if let Ok(manifest) = sr.text().await {
                    verify_sha256_manifest(&bytes, safe_name, &manifest)?;
                }
            }
        }
    }

    #[cfg(not(target_os = "windows"))]
    {
        use std::os::unix::fs::PermissionsExt;

        if let Ok(appimage_path) = std::env::var("APPIMAGE") {
            if !appimage_path.is_empty() && safe_name.ends_with(".AppImage") {
                if bytes.len() < 4 || &bytes[0..4] != b"\x7fELF" {
                    return Err("Downloaded AppImage failed ELF header check".to_string());
                }
                let target = std::path::PathBuf::from(&appimage_path);
                let tmp = target.with_extension("AppImage.update.tmp");
                std::fs::write(&tmp, &bytes)
                    .map_err(|e| format!("Failed writing update file: {e}"))?;
                std::fs::set_permissions(&tmp, std::fs::Permissions::from_mode(0o755))
                    .map_err(|e| format!("Failed setting executable bit: {e}"))?;
                std::fs::rename(&tmp, &target)
                    .map_err(|e| format!("Failed replacing AppImage: {e}"))?;
                std::process::Command::new(&target)
                    .stdin(std::process::Stdio::null())
                    .stdout(std::process::Stdio::null())
                    .stderr(std::process::Stdio::null())
                    .spawn()
                    .map_err(|e| format!("Updated AppImage, but relaunch failed: {e}"))?;
                return Ok(UpdateInstallResult {
                    ok: true,
                    restarting: true,
                    saved_path: Some(appimage_path),
                    message: "AppImage updated! Relaunching...".to_string(),
                });
            }
        }

        let dl_dir = dirs::download_dir().unwrap_or_else(std::env::temp_dir);
        let dest = dl_dir.join(safe_name);
        std::fs::write(&dest, &bytes)
            .map_err(|e| format!("Failed saving update to {}: {e}", dest.display()))?;
        if safe_name.ends_with(".AppImage") {
            let _ = std::fs::set_permissions(&dest, std::fs::Permissions::from_mode(0o755));
        }
        let path_str = dest.to_string_lossy().to_string();
        Ok(UpdateInstallResult {
            ok: true,
            restarting: false,
            saved_path: Some(path_str.clone()),
            message: format!("Downloaded update to {path_str}"),
        })
    }

    #[cfg(target_os = "windows")]
    {
        let lower = safe_name.to_lowercase();
        let dest = std::env::temp_dir().join(safe_name);
        std::fs::write(&dest, &bytes)
            .map_err(|e| format!("Failed saving installer: {e}"))?;
        let path_str = dest.to_string_lossy().to_string();

        if lower.ends_with(".msi") {
            crate::cmd_util::hidden_std_command("msiexec")
                .args(["/i", &path_str])
                .spawn()
                .map_err(|e| format!("Failed launching MSI installer: {e}"))?;
        } else if lower.ends_with(".exe") {
            if bytes.len() < 2 || &bytes[0..2] != b"MZ" {
                return Err("Downloaded Windows installer failed PE header check".to_string());
            }
            std::process::Command::new(&dest)
                .spawn()
                .map_err(|e| format!("Failed launching installer: {e}"))?;
        } else {
            return Err("Unsupported Windows update artifact format".to_string());
        }

        return Ok(UpdateInstallResult {
            ok: true,
            restarting: true,
            saved_path: Some(path_str),
            message: "Installer launched — closing Aegis Companion to apply update...".to_string(),
        });
    }
}

pub fn open_external_url(url: &str) -> Result<(), String> {
    let trimmed = url.trim();
    if !(trimmed.starts_with("https://") || trimmed.starts_with("http://")) {
        return Err("Only http/https URLs are allowed".to_string());
    }
    if trimmed.len() > 2048
        || trimmed.chars().any(|c| {
            c.is_control() || matches!(c, '"' | '\'' | '`' | '$' | '|' | ';' | '<' | '>' | '\\')
        })
    {
        return Err("URL contains unsafe characters".to_string());
    }
    #[cfg(target_os = "windows")]
    {
        crate::cmd_util::hidden_std_command("rundll32.exe")
            .args(["url.dll,FileProtocolHandler", trimmed])
            .spawn()
            .map_err(|e| format!("Failed opening URL: {e}"))?;
        Ok(())
    }
    #[cfg(not(target_os = "windows"))]
    {
        std::process::Command::new("xdg-open")
            .arg(trimmed)
            .stdin(std::process::Stdio::null())
            .stdout(std::process::Stdio::null())
            .stderr(std::process::Stdio::null())
            .spawn()
            .map_err(|e| format!("Failed opening URL: {e}"))?;
        Ok(())
    }
}

#[cfg(not(target_os = "windows"))]
pub fn apply_wayland_keep_above(window_title: &str, enabled: bool) -> bool {
    if std::env::var("WAYLAND_DISPLAY").map(|s| s.is_empty()).unwrap_or(true) {
        return false;
    }
    let qdbus = ["qdbus6", "qdbus", "qdbus-qt6"]
        .iter()
        .find(|bin| {
            std::process::Command::new("which")
                .arg(bin)
                .output()
                .map(|o| o.status.success())
                .unwrap_or(false)
        })
        .copied();
    let Some(bin) = qdbus else {
        return false;
    };

    let escaped_title = window_title.replace('\\', "\\\\").replace('"', "\\\"");
    let flag = if enabled { "true" } else { "false" };
    let script = format!(
        "(function(){{var list=(typeof workspace.windowList==='function')?workspace.windowList():workspace.clientList();for(var i=0;i<list.length;i++){{var w=list[i];var cap=String(w.caption||'');var cls=String(w.resourceClass||'');if(cap.indexOf(\"{escaped_title}\")!==-1||cls.toLowerCase().indexOf('aegis')!==-1){{w.keepAbove={flag};}}}}}})();"
    );
    let script_path = std::env::temp_dir().join("aegis-companion-keepabove.js");
    if std::fs::write(&script_path, script).is_err() {
        return false;
    }
    let path_str = script_path.to_string_lossy().to_string();

    let _ = std::process::Command::new(bin)
        .args(["org.kde.KWin", "/Scripting", "org.kde.kwin.Scripting.unloadScript", "aegis_keepabove"])
        .output();
    let loaded = std::process::Command::new(bin)
        .args(["org.kde.KWin", "/Scripting", "org.kde.kwin.Scripting.loadScript", &path_str, "aegis_keepabove"])
        .output()
        .map(|o| o.status.success())
        .unwrap_or(false);
    if !loaded {
        let _ = std::fs::remove_file(&script_path);
        return false;
    }
    let started = std::process::Command::new(bin)
        .args(["org.kde.KWin", "/Scripting", "org.kde.kwin.Scripting.start"])
        .output()
        .map(|o| o.status.success())
        .unwrap_or(false);
    let _ = std::process::Command::new(bin)
        .args(["org.kde.KWin", "/Scripting", "org.kde.kwin.Scripting.unloadScript", "aegis_keepabove"])
        .output();
    let _ = std::fs::remove_file(&script_path);
    started
}

pub fn open_config_folder() -> Result<String, String> {
    let dir = crate::config::config_path()
        .parent()
        .map(|p| p.to_path_buf())
        .unwrap_or_else(|| std::path::PathBuf::from("."));
    std::fs::create_dir_all(&dir).map_err(|e| format!("Failed creating config dir: {e}"))?;
    let path_str = dir.to_string_lossy().to_string();
    #[cfg(target_os = "windows")]
    {
        crate::cmd_util::hidden_std_command("explorer")
            .arg(&path_str)
            .spawn()
            .map_err(|e| format!("Failed opening folder: {e}"))?;
    }
    #[cfg(not(target_os = "windows"))]
    {
        std::process::Command::new("xdg-open")
            .arg(&path_str)
            .stdin(std::process::Stdio::null())
            .stdout(std::process::Stdio::null())
            .stderr(std::process::Stdio::null())
            .spawn()
            .map_err(|e| format!("Failed opening folder: {e}"))?;
    }
    Ok(path_str)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_is_newer_version() {
        assert!(is_newer_version("0.2.1", "0.2.0"));
        assert!(is_newer_version("v1.0.0", "0.9.9"));
        assert!(!is_newer_version("0.2.0", "0.2.0"));
        assert!(!is_newer_version("0.1.9", "0.2.0"));
    }

    #[test]
    fn test_pick_platform_asset() {
        let assets = vec![
            serde_json::json!({
                "name": "Aegis Companion_0.2.1_amd64.AppImage",
                "browser_download_url": "https://example.com/a.AppImage",
                "size": 80_000_000u64
            }),
            serde_json::json!({
                "name": "Aegis Companion_0.2.1_x64-setup.exe",
                "browser_download_url": "https://example.com/a-setup.exe",
                "size": 12_000_000u64
            }),
        ];
        let win = pick_platform_asset(&assets, true, false).unwrap();
        assert!(win.0.ends_with("-setup.exe") && win.3);
        let lin_ai = pick_platform_asset(&assets, false, true).unwrap();
        assert!(lin_ai.0.ends_with(".AppImage") && lin_ai.3);
        let lin_bin = pick_platform_asset(&assets, false, false).unwrap();
        assert!(lin_bin.0.ends_with(".AppImage") && !lin_bin.3);
    }

    #[test]
    fn test_verify_sha256_manifest() {
        let payload = b"aegis-release-bytes";
        let digest = sha256_hex(payload);
        let ok_manifest = format!("{digest}  Aegis.AppImage\n");
        assert!(verify_sha256_manifest(payload, "Aegis.AppImage", &ok_manifest).is_ok());
        let bad_manifest = "0000000000000000000000000000000000000000000000000000000000000000  Aegis.AppImage\n";
        assert!(verify_sha256_manifest(payload, "Aegis.AppImage", bad_manifest).is_err());
    }

    #[test]
    fn test_open_external_url_rejects_unsafe_schemes_and_chars() {
        assert!(open_external_url("file:///etc/passwd").is_err());
        assert!(open_external_url("javascript:alert(1)").is_err());
        assert!(open_external_url("https://example.com/?a=1&calc.exe|whoami").is_err());
        assert!(open_external_url("https://example.com/\nrm").is_err());
    }
}
