use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CustomQuotePack {
    pub name: String,
    pub mascot: String,
    #[serde(default)]
    pub idle: Vec<String>,
    #[serde(default)]
    pub click: Vec<String>,
    #[serde(default)]
    pub alert: Vec<String>,
}

pub fn packs_dir() -> PathBuf {
    let base = dirs::config_dir().unwrap_or_else(|| PathBuf::from("."));
    base.join("aegis-companion").join("packs")
}

pub fn load_custom_packs() -> Vec<CustomQuotePack> {
    let dir = packs_dir();
    let _ = fs::create_dir_all(&dir);
    let Ok(entries) = fs::read_dir(&dir) else {
        return vec![];
    };
    let mut packs = Vec::new();
    for entry in entries.flatten() {
        let path = entry.path();
        if path.extension().and_then(|e| e.to_str()) != Some("json") {
            continue;
        }
        if let Ok(raw) = fs::read_to_string(&path) {
            if let Ok(pack) = serde_json::from_str::<CustomQuotePack>(&raw) {
                packs.push(pack);
            }
        }
    }
    packs
}
