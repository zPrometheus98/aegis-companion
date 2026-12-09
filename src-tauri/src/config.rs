use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct WatchdogTarget {
    pub id: String,
    pub name: String,
    pub kind: String, // "tcp" | "http"
    pub target: String,
    pub enabled: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct QuickSnippet {
    pub id: String,
    pub name: String,
    pub command: String,
}

fn default_schema_version() -> u32 {
    1
}

fn default_core_variant() -> String {
    "aegis".to_string()
}

fn default_mascot_variant() -> String {
    "owl".to_string()
}

fn default_quotes_enabled() -> bool {
    true
}

fn default_voice_enabled() -> bool {
    true
}

fn default_voice_volume() -> f32 {
    0.75
}

fn default_theme() -> String {
    "cyan".to_string()
}

fn default_monitoring_kind() -> String {
    "prometheus".to_string()
}

fn default_monitoring_min_severity() -> String {
    "warning".to_string()
}

fn default_llm_endpoint() -> String {
    "http://127.0.0.1:11434/v1/chat/completions".to_string()
}

fn default_llm_model() -> String {
    "llama3.2".to_string()
}

fn default_auto_check_updates() -> bool {
    true
}

fn default_window_opacity() -> f32 {
    1.0
}

fn default_mascot_hd_skins() -> bool {
    true
}

fn default_language() -> String {
    "en".to_string()
}

fn default_global_hotkey() -> String {
    "Alt+Shift+A".to_string()
}

fn default_github_repos() -> Vec<String> {
    vec!["zPrometheus98/aegis-companion".to_string()]
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AppConfig {
    #[serde(default = "default_schema_version")]
    pub schema_version: u32,
    pub visual_mode: String, // "core" | "mascot"
    #[serde(default = "default_core_variant")]
    pub core_variant: String,
    #[serde(default = "default_mascot_variant")]
    pub mascot_variant: String,
    #[serde(default = "default_theme")]
    pub theme: String, // "cyan" | "crimson" | "gold" | "emerald"
    pub compact_mode: bool,
    #[serde(default)]
    pub floating_mode: bool,
    #[serde(default = "default_quotes_enabled")]
    pub quotes_enabled: bool,
    pub always_on_top: bool,
    pub watched_units: Vec<String>,
    pub watchdog_targets: Vec<WatchdogTarget>,
    pub quick_snippets: Vec<QuickSnippet>,
    pub alert_cpu_temp_c: f32,
    pub alert_cpu_pct: f32,
    #[serde(default = "default_monitoring_kind")]
    pub monitoring_kind: String, // "prometheus" | "zabbix"
    #[serde(default)]
    pub monitoring_url: String,
    #[serde(default, skip_serializing)]
    pub monitoring_token: String,
    #[serde(default = "default_monitoring_min_severity")]
    pub monitoring_min_severity: String, // "info" | "warning" | "critical"
    #[serde(default)]
    pub sfx_enabled: bool,
    #[serde(default)]
    pub night_mode: bool,
    #[serde(default)]
    pub llm_enabled: bool,
    #[serde(default = "default_llm_endpoint")]
    pub llm_endpoint: String,
    #[serde(default = "default_llm_model")]
    pub llm_model: String,
    #[serde(default, skip_serializing)]
    pub llm_api_key: String,
    #[serde(default = "default_auto_check_updates")]
    pub auto_check_updates: bool,
    #[serde(default = "default_window_opacity")]
    pub window_opacity: f32,
    #[serde(default = "default_mascot_hd_skins")]
    pub mascot_hd_skins: bool,
    #[serde(default = "default_language")]
    pub language: String, // "en" | "ru"
    #[serde(default = "default_global_hotkey")]
    pub global_hotkey: String,
    #[serde(default)]
    pub window_x: Option<i32>,
    #[serde(default)]
    pub window_y: Option<i32>,
    #[serde(default)]
    pub window_w: Option<u32>,
    #[serde(default)]
    pub window_h: Option<u32>,
    #[serde(default = "default_github_repos")]
    pub github_repos: Vec<String>,
    #[serde(default = "default_voice_enabled")]
    pub voice_enabled: bool,
    #[serde(default = "default_voice_volume")]
    pub voice_volume: f32,
    #[serde(default)]
    pub voice_on_idle: bool,
    #[serde(default = "default_voice_enabled")]
    pub voice_alerts_enabled: bool,
    #[serde(default)]
    pub read_only_mode: bool,
}

impl Default for AppConfig {
    fn default() -> Self {
        Self {
            schema_version: default_schema_version(),
            visual_mode: "core".to_string(),
            core_variant: default_core_variant(),
            mascot_variant: default_mascot_variant(),
            theme: default_theme(),
            compact_mode: false,
            floating_mode: false,
            quotes_enabled: true,
            always_on_top: true,
            watched_units: {
                #[cfg(target_os = "windows")]
                {
                    vec![
                        "W32Time".to_string(),
                        "Spooler".to_string(),
                        "sshd".to_string(),
                        "com.docker.service".to_string(),
                    ]
                }
                #[cfg(not(target_os = "windows"))]
                {
                    vec![
                        "docker.service".to_string(),
                        "NetworkManager.service".to_string(),
                        "sshd.service".to_string(),
                        "pipewire.service".to_string(),
                    ]
                }
            },
            watchdog_targets: vec![
                WatchdogTarget {
                    id: "cf-dns".to_string(),
                    name: "Cloudflare 1.1.1.1".to_string(),
                    kind: "tcp".to_string(),
                    target: "1.1.1.1:443".to_string(),
                    enabled: true,
                },
                WatchdogTarget {
                    id: "gh-api".to_string(),
                    name: "GitHub API".to_string(),
                    kind: "http".to_string(),
                    target: "https://api.github.com".to_string(),
                    enabled: true,
                },
            ],
            quick_snippets: {
                #[cfg(target_os = "windows")]
                {
                    vec![
                        QuickSnippet {
                            id: "disk".to_string(),
                            name: "Disk usage".to_string(),
                            command: "Get-PSDrive -PSProvider FileSystem".to_string(),
                        },
                        QuickSnippet {
                            id: "ports".to_string(),
                            name: "Listening ports".to_string(),
                            command: "netstat -ano | findstr LISTENING".to_string(),
                        },
                        QuickSnippet {
                            id: "mem".to_string(),
                            name: "System uptime".to_string(),
                            command: "Get-CimInstance Win32_OperatingSystem | Select-Object LastBootUpTime, FreePhysicalMemory".to_string(),
                        },
                    ]
                }
                #[cfg(not(target_os = "windows"))]
                {
                    vec![
                        QuickSnippet {
                            id: "disk".to_string(),
                            name: "Disk usage".to_string(),
                            command: "df -hT -x tmpfs -x devtmpfs".to_string(),
                        },
                        QuickSnippet {
                            id: "ports".to_string(),
                            name: "Listening ports".to_string(),
                            command: "ss -tulnp".to_string(),
                        },
                        QuickSnippet {
                            id: "mem".to_string(),
                            name: "Memory summary".to_string(),
                            command: "free -h".to_string(),
                        },
                    ]
                }
            },
            alert_cpu_temp_c: 85.0,
            alert_cpu_pct: 90.0,
            monitoring_kind: default_monitoring_kind(),
            monitoring_url: String::new(),
            monitoring_token: String::new(),
            monitoring_min_severity: default_monitoring_min_severity(),
            sfx_enabled: true,
            night_mode: false,
            llm_enabled: false,
            llm_endpoint: default_llm_endpoint(),
            llm_model: default_llm_model(),
            llm_api_key: String::new(),
            auto_check_updates: default_auto_check_updates(),
            window_opacity: default_window_opacity(),
            mascot_hd_skins: default_mascot_hd_skins(),
            language: default_language(),
            global_hotkey: default_global_hotkey(),
            window_x: None,
            window_y: None,
            window_w: None,
            window_h: None,
            github_repos: default_github_repos(),
            voice_enabled: default_voice_enabled(),
            voice_volume: default_voice_volume(),
            voice_on_idle: false,
            voice_alerts_enabled: default_voice_enabled(),
            read_only_mode: false,
        }
    }
}

pub fn config_path() -> PathBuf {
    let base = dirs::config_dir().unwrap_or_else(|| PathBuf::from("."));
    base.join("aegis-companion").join("config.json")
}

pub fn load_config() -> AppConfig {
    let path = config_path();
    if let Ok(raw) = fs::read_to_string(&path) {
        if let Ok(mut cfg) = serde_json::from_str::<AppConfig>(&raw) {
            // Migrate any legacy plaintext tokens into OS secret store and load from keyring/DPAPI
            if !cfg.monitoring_token.is_empty() {
                crate::secrets::store_secret("monitoring_token", &cfg.monitoring_token);
            } else {
                cfg.monitoring_token = crate::secrets::load_secret("monitoring_token");
            }
            if !cfg.llm_api_key.is_empty() {
                crate::secrets::store_secret("llm_api_key", &cfg.llm_api_key);
            } else {
                cfg.llm_api_key = crate::secrets::load_secret("llm_api_key");
            }
            return cfg;
        }
    }
    let cfg = AppConfig::default();
    let _ = save_config(&cfg);
    cfg
}

pub fn save_config(cfg: &AppConfig) -> Result<(), String> {
    crate::secrets::store_secret("monitoring_token", &cfg.monitoring_token);
    crate::secrets::store_secret("llm_api_key", &cfg.llm_api_key);
    let path = config_path();
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("Failed to create config dir: {e}"))?;
    }
    let json = serde_json::to_string_pretty(cfg)
        .map_err(|e| format!("Failed to serialize config: {e}"))?;
    fs::write(&path, json).map_err(|e| format!("Failed to write config: {e}"))
}

pub fn export_config_json(cfg: &AppConfig) -> Result<String, String> {
    serde_json::to_string_pretty(cfg).map_err(|e| format!("Failed to export config: {e}"))
}

pub fn parse_import_config(raw: &str, existing: &AppConfig) -> Result<AppConfig, String> {
    if raw.len() > 256 * 1024 {
        return Err("Config JSON exceeds 256 KB limit".to_string());
    }
    let mut next: AppConfig =
        serde_json::from_str(raw).map_err(|e| format!("Invalid config JSON: {e}"))?;
    if next.schema_version == 0 {
        next.schema_version = 1;
    }
    // Never overwrite OS-stored secrets from imported JSON
    next.monitoring_token = existing.monitoring_token.clone();
    next.llm_api_key = existing.llm_api_key.clone();
    Ok(next)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_config_legacy_json_defaults() {
        let legacy = r#"{
            "visual_mode": "mascot",
            "compact_mode": false,
            "always_on_top": true,
            "watched_units": [],
            "watchdog_targets": [],
            "quick_snippets": [],
            "alert_cpu_temp_c": 85.0,
            "alert_cpu_pct": 90.0
        }"#;
        let cfg: AppConfig = serde_json::from_str(legacy).expect("legacy config should parse");
        assert_eq!(cfg.schema_version, 1);
        assert!(cfg.auto_check_updates);
        assert!(cfg.mascot_hd_skins);
        assert!(cfg.voice_enabled);
        assert!((cfg.window_opacity - 1.0).abs() < f32::EPSILON);
    }

    #[test]
    fn test_config_skips_secrets_on_serialize() {
        let cfg = AppConfig {
            llm_api_key: "sk-super-secret".to_string(),
            monitoring_token: "tok-super-secret".to_string(),
            ..Default::default()
        };
        let json = serde_json::to_string(&cfg).expect("serialize");
        assert!(!json.contains("sk-super-secret"));
        assert!(!json.contains("tok-super-secret"));
    }

    #[test]
    fn test_config_export_import_preserves_secrets() {
        let existing = AppConfig {
            llm_api_key: "sk-keep-me".to_string(),
            monitoring_token: "tok-keep-me".to_string(),
            theme: "cyan".to_string(),
            ..Default::default()
        };
        let mut exported_cfg = existing.clone();
        exported_cfg.theme = "gold".to_string();
        let raw = export_config_json(&exported_cfg).expect("export");
        assert!(!raw.contains("sk-keep-me"));
        let imported = parse_import_config(&raw, &existing).expect("import");
        assert_eq!(imported.theme, "gold");
        assert_eq!(imported.llm_api_key, "sk-keep-me");
        assert_eq!(imported.monitoring_token, "tok-keep-me");
    }
}
