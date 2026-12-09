use base64::Engine;
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;

const MAX_IMAGE_BYTES: usize = 4 * 1024 * 1024; // 4 MB
const MIN_DIM: u32 = 128;
const MAX_DIM: u32 = 2048;
const MIN_ASPECT: f32 = 0.75;
const MAX_ASPECT: f32 = 1.35;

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

#[derive(Debug, Clone, Serialize, Deserialize)]
struct CustomVisualMeta {
    id: String,
    kind: String, // "mascot" | "core"
    label: String,
    animation: String,
    filename: String,
    mime: String,
    width: u32,
    height: u32,
    size_bytes: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CustomVisual {
    pub id: String,
    pub kind: String,
    pub label: String,
    pub animation: String,
    pub data_url: String,
    pub width: u32,
    pub height: u32,
    pub size_bytes: u64,
}

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ImageMeta {
    pub mime: &'static str,
    pub ext: &'static str,
    pub width: u32,
    pub height: u32,
    pub has_alpha: bool,
}

pub fn packs_dir() -> PathBuf {
    let base = dirs::config_dir().unwrap_or_else(|| PathBuf::from("."));
    base.join("aegis-companion").join("packs")
}

pub fn custom_visuals_dir() -> PathBuf {
    let base = dirs::config_dir().unwrap_or_else(|| PathBuf::from("."));
    base.join("aegis-companion").join("custom_visuals")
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

pub fn save_custom_quote_pack(pack: CustomQuotePack) -> Result<CustomQuotePack, String> {
    let id = pack.mascot.trim();
    if id.is_empty()
        || id.len() > 64
        || !id.chars().all(|c| c.is_ascii_alphanumeric() || c == '_' || c == '-')
    {
        return Err("Invalid mascot id for quote pack".to_string());
    }
    let dir = packs_dir();
    fs::create_dir_all(&dir).map_err(|e| format!("Failed to create packs dir: {e}"))?;
    let json = serde_json::to_string_pretty(&pack)
        .map_err(|e| format!("Failed to serialize quote pack: {e}"))?;
    if json.len() > 128 * 1024 {
        return Err("Quote pack exceeds 128 KB limit".to_string());
    }
    fs::write(dir.join(format!("{id}.json")), json)
        .map_err(|e| format!("Failed to write quote pack: {e}"))?;
    Ok(pack)
}

fn parse_png(bytes: &[u8]) -> Option<ImageMeta> {
    if bytes.len() < 26 || &bytes[0..8] != b"\x89PNG\r\n\x1a\n" || &bytes[12..16] != b"IHDR" {
        return None;
    }
    let width = u32::from_be_bytes([bytes[16], bytes[17], bytes[18], bytes[19]]);
    let height = u32::from_be_bytes([bytes[20], bytes[21], bytes[22], bytes[23]]);
    let color_type = bytes[25];
    // Color types 4 (gray+alpha) and 6 (RGBA) have alpha; indexed PNGs may have tRNS chunk
    let has_trns = bytes.windows(4).any(|w| w == b"tRNS");
    let has_alpha = color_type == 4 || color_type == 6 || has_trns;
    Some(ImageMeta {
        mime: "image/png",
        ext: "png",
        width,
        height,
        has_alpha,
    })
}

fn parse_webp(bytes: &[u8]) -> Option<ImageMeta> {
    if bytes.len() < 30 || &bytes[0..4] != b"RIFF" || &bytes[8..12] != b"WEBP" {
        return None;
    }
    match &bytes[12..16] {
        b"VP8X" if bytes.len() >= 30 => {
            let flags = bytes[20];
            let has_alpha = (flags & 0x10) != 0;
            let width = 1 + (bytes[24] as u32 | ((bytes[25] as u32) << 8) | ((bytes[26] as u32) << 16));
            let height = 1 + (bytes[27] as u32 | ((bytes[28] as u32) << 8) | ((bytes[29] as u32) << 16));
            Some(ImageMeta {
                mime: "image/webp",
                ext: "webp",
                width,
                height,
                has_alpha,
            })
        }
        b"VP8L" if bytes.len() >= 25 && bytes[20] == 0x2f => {
            let b0 = bytes[21] as u32;
            let b1 = bytes[22] as u32;
            let b2 = bytes[23] as u32;
            let b3 = bytes[24] as u32;
            let width = 1 + (b0 | ((b1 & 0x3f) << 8));
            let height = 1 + ((b1 >> 6) | (b2 << 2) | ((b3 & 0x0f) << 10));
            let has_alpha = (b3 & 0x10) != 0;
            Some(ImageMeta {
                mime: "image/webp",
                ext: "webp",
                width,
                height,
                has_alpha,
            })
        }
        b"VP8 " if bytes.len() >= 30 && bytes[23] == 0x9d && bytes[24] == 0x01 && bytes[25] == 0x2a => {
            let width = u16::from_le_bytes([bytes[26], bytes[27]]) as u32 & 0x3fff;
            let height = u16::from_le_bytes([bytes[28], bytes[29]]) as u32 & 0x3fff;
            Some(ImageMeta {
                mime: "image/webp",
                ext: "webp",
                width,
                height,
                has_alpha: false,
            })
        }
        _ => None,
    }
}

fn parse_jpeg(bytes: &[u8]) -> Option<ImageMeta> {
    if bytes.len() < 4 || bytes[0] != 0xff || bytes[1] != 0xd8 {
        return None;
    }
    let mut i = 2usize;
    while i + 9 < bytes.len() {
        if bytes[i] != 0xff {
            i += 1;
            continue;
        }
        while i < bytes.len() && bytes[i] == 0xff {
            i += 1;
        }
        if i >= bytes.len() {
            break;
        }
        let marker = bytes[i];
        i += 1;
        if marker == 0xd9 || marker == 0xda {
            break;
        }
        if i + 2 > bytes.len() {
            break;
        }
        let seg_len = u16::from_be_bytes([bytes[i], bytes[i + 1]]) as usize;
        if seg_len < 2 || i + seg_len > bytes.len() {
            break;
        }
        if matches!(marker, 0xc0..=0xc2) && i + 7 < bytes.len() {
            let height = u16::from_be_bytes([bytes[i + 3], bytes[i + 4]]) as u32;
            let width = u16::from_be_bytes([bytes[i + 5], bytes[i + 6]]) as u32;
            return Some(ImageMeta {
                mime: "image/jpeg",
                ext: "jpg",
                width,
                height,
                has_alpha: false,
            });
        }
        i += seg_len;
    }
    None
}

pub fn validate_visual_image(kind: &str, bytes: &[u8]) -> Result<ImageMeta, String> {
    if kind != "mascot" && kind != "core" {
        return Err("Kind must be 'mascot' or 'core'".to_string());
    }
    if bytes.is_empty() {
        return Err("Image file is empty".to_string());
    }
    if bytes.len() > MAX_IMAGE_BYTES {
        return Err(format!(
            "Image exceeds max size of 4 MB ({:.1} MB)",
            bytes.len() as f64 / (1024.0 * 1024.0)
        ));
    }

    let meta = parse_png(bytes)
        .or_else(|| parse_webp(bytes))
        .or_else(|| parse_jpeg(bytes))
        .ok_or_else(|| "Unsupported or corrupted image format (use PNG, WebP, or JPEG)".to_string())?;

    if kind == "mascot" && meta.mime == "image/jpeg" {
        return Err("Mascot requires PNG or WebP (JPEG does not support transparent background)".to_string());
    }
    if kind == "mascot" && !meta.has_alpha {
        return Err("Mascot image must include an alpha channel (RGBA PNG or transparent WebP)".to_string());
    }
    if meta.width < MIN_DIM || meta.height < MIN_DIM {
        return Err(format!(
            "Image too small: {}x{} (minimum {}x{})",
            meta.width, meta.height, MIN_DIM, MIN_DIM
        ));
    }
    if meta.width > MAX_DIM || meta.height > MAX_DIM {
        return Err(format!(
            "Image too large: {}x{} (maximum {}x{})",
            meta.width, meta.height, MAX_DIM, MAX_DIM
        ));
    }
    let aspect = meta.width as f32 / meta.height as f32;
    if !(MIN_ASPECT..=MAX_ASPECT).contains(&aspect) {
        return Err(format!(
            "Image aspect ratio {:.2} is outside 1:1 range ({:.2}..{:.2})",
            aspect, MIN_ASPECT, MAX_ASPECT
        ));
    }
    Ok(meta)
}

fn manifest_path() -> PathBuf {
    custom_visuals_dir().join("manifest.json")
}

fn read_manifest() -> Vec<CustomVisualMeta> {
    let path = manifest_path();
    fs::read_to_string(path)
        .ok()
        .and_then(|raw| serde_json::from_str::<Vec<CustomVisualMeta>>(&raw).ok())
        .unwrap_or_default()
}

fn write_manifest(items: &[CustomVisualMeta]) -> Result<(), String> {
    let dir = custom_visuals_dir();
    fs::create_dir_all(&dir).map_err(|e| format!("Failed creating custom_visuals dir: {e}"))?;
    let json = serde_json::to_string_pretty(items)
        .map_err(|e| format!("Failed serializing manifest: {e}"))?;
    fs::write(manifest_path(), json).map_err(|e| format!("Failed writing manifest: {e}"))
}

pub fn list_custom_visuals() -> Vec<CustomVisual> {
    let dir = custom_visuals_dir();
    let metas = read_manifest();
    let mut out = Vec::new();
    for m in metas {
        let p = dir.join(&m.filename);
        if let Ok(bytes) = fs::read(&p) {
            let b64 = base64::engine::general_purpose::STANDARD.encode(&bytes);
            out.push(CustomVisual {
                id: m.id,
                kind: m.kind,
                label: m.label,
                animation: m.animation,
                data_url: format!("data:{};base64,{b64}", m.mime),
                width: m.width,
                height: m.height,
                size_bytes: m.size_bytes,
            });
        }
    }
    out
}

pub fn add_custom_visual(
    kind: &str,
    label: &str,
    animation: &str,
    data_base64: &str,
) -> Result<CustomVisual, String> {
    let clean_label = label.trim();
    if clean_label.is_empty() || clean_label.chars().count() > 32 {
        return Err("Label must be 1..32 characters".to_string());
    }
    let clean_b64 = data_base64
        .split_once(",")
        .map(|(_, rhs)| rhs)
        .unwrap_or(data_base64)
        .trim();
    let bytes = base64::engine::general_purpose::STANDARD
        .decode(clean_b64)
        .map_err(|e| format!("Invalid base64 image payload: {e}"))?;

    let meta = validate_visual_image(kind, &bytes)?;

    let slug: String = clean_label
        .to_lowercase()
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() { c } else { '-' })
        .collect::<String>()
        .trim_matches('-')
        .chars()
        .take(16)
        .collect();
    let ts = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .map(|d| d.as_millis())
        .unwrap_or(0);
    let id = format!("custom-{}-{}-{:x}", kind, if slug.is_empty() { "item" } else { &slug }, ts & 0xfffff);
    let filename = format!("{id}.{}", meta.ext);

    let dir = custom_visuals_dir();
    fs::create_dir_all(&dir).map_err(|e| format!("Failed creating custom_visuals dir: {e}"))?;
    fs::write(dir.join(&filename), &bytes)
        .map_err(|e| format!("Failed writing custom visual image: {e}"))?;

    let allowed_anims = ["float", "hop", "alert", "heroic", "flutter", "pendulum", "heavy", "creep", "glitch"];
    let anim = if allowed_anims.contains(&animation) {
        animation.to_string()
    } else {
        "float".to_string()
    };

    let entry = CustomVisualMeta {
        id: id.clone(),
        kind: kind.to_string(),
        label: clean_label.to_string(),
        animation: anim.clone(),
        filename,
        mime: meta.mime.to_string(),
        width: meta.width,
        height: meta.height,
        size_bytes: bytes.len() as u64,
    };

    let mut items = read_manifest();
    items.push(entry);
    write_manifest(&items)?;

    Ok(CustomVisual {
        id,
        kind: kind.to_string(),
        label: clean_label.to_string(),
        animation: anim,
        data_url: format!("data:{};base64,{clean_b64}", meta.mime),
        width: meta.width,
        height: meta.height,
        size_bytes: bytes.len() as u64,
    })
}

pub fn delete_custom_visual(id: &str) -> Result<(), String> {
    let dir = custom_visuals_dir();
    let mut items = read_manifest();
    if let Some(pos) = items.iter().position(|m| m.id == id) {
        let removed = items.remove(pos);
        let _ = fs::remove_file(dir.join(&removed.filename));
        write_manifest(&items)?;
        Ok(())
    } else {
        Err(format!("Custom visual '{id}' not found"))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn fake_png(w: u32, h: u32, color_type: u8) -> Vec<u8> {
        let mut out = Vec::new();
        out.extend_from_slice(b"\x89PNG\r\n\x1a\n");
        out.extend_from_slice(&13u32.to_be_bytes());
        out.extend_from_slice(b"IHDR");
        out.extend_from_slice(&w.to_be_bytes());
        out.extend_from_slice(&h.to_be_bytes());
        out.push(8); // bit depth
        out.push(color_type);
        out.extend_from_slice(&[0, 0, 0]);
        out
    }

    #[test]
    fn test_validate_mascot_png_rgba_ok() {
        let png = fake_png(512, 512, 6);
        let meta = validate_visual_image("mascot", &png).expect("valid RGBA PNG");
        assert_eq!(meta.width, 512);
        assert_eq!(meta.height, 512);
        assert!(meta.has_alpha);
    }

    #[test]
    fn test_validate_mascot_rejects_opaque_rgb_png() {
        let png = fake_png(512, 512, 2); // RGB without alpha
        assert!(validate_visual_image("mascot", &png).is_err());
        // Same opaque PNG is allowed for Core texture
        assert!(validate_visual_image("core", &png).is_ok());
    }

    #[test]
    fn test_validate_rejects_bad_dims_and_aspect() {
        assert!(validate_visual_image("core", &fake_png(64, 64, 6)).is_err());
        assert!(validate_visual_image("core", &fake_png(4096, 4096, 6)).is_err());
        assert!(validate_visual_image("core", &fake_png(1000, 300, 6)).is_err());
    }
}
