use serde::Serialize;
use std::time::Duration;
use tokio::process::Command;
use tokio::time::timeout;

#[derive(Debug, Clone, Serialize)]
pub struct AudioStatus {
    pub available: bool,
    pub volume_pct: u32,
    pub muted: bool,
}

pub async fn get_audio_status() -> AudioStatus {
    let vol_out = timeout(
        Duration::from_secs(2),
        Command::new("pactl")
            .args(["get-sink-volume", "@DEFAULT_SINK@"])
            .output(),
    )
    .await;

    let mute_out = timeout(
        Duration::from_secs(2),
        Command::new("pactl")
            .args(["get-sink-mute", "@DEFAULT_SINK@"])
            .output(),
    )
    .await;

    let mut volume_pct = 0u32;
    let mut available = false;

    if let Ok(Ok(out)) = vol_out {
        if out.status.success() {
            let text = String::from_utf8_lossy(&out.stdout);
            if let Some(pct) = parse_pactl_volume(&text) {
                volume_pct = pct;
                available = true;
            }
        }
    }

    let mut muted = false;
    if let Ok(Ok(out)) = mute_out {
        if out.status.success() {
            let text = String::from_utf8_lossy(&out.stdout).to_lowercase();
            muted = text.contains("yes");
        }
    }

    AudioStatus {
        available,
        volume_pct,
        muted,
    }
}

pub async fn set_audio_volume(pct: u32) -> Result<AudioStatus, String> {
    let clamped = pct.min(150);
    let arg = format!("{clamped}%");
    let out = timeout(
        Duration::from_secs(2),
        Command::new("pactl")
            .args(["set-sink-volume", "@DEFAULT_SINK@", &arg])
            .output(),
    )
    .await
    .map_err(|_| "pactl timed out".to_string())?
    .map_err(|e| format!("pactl failed: {e}"))?;

    if !out.status.success() {
        return Err(String::from_utf8_lossy(&out.stderr).trim().to_string());
    }
    Ok(get_audio_status().await)
}

pub async fn toggle_audio_mute() -> Result<AudioStatus, String> {
    let out = timeout(
        Duration::from_secs(2),
        Command::new("pactl")
            .args(["set-sink-mute", "@DEFAULT_SINK@", "toggle"])
            .output(),
    )
    .await
    .map_err(|_| "pactl timed out".to_string())?
    .map_err(|e| format!("pactl failed: {e}"))?;

    if !out.status.success() {
        return Err(String::from_utf8_lossy(&out.stderr).trim().to_string());
    }
    Ok(get_audio_status().await)
}

fn parse_pactl_volume(output: &str) -> Option<u32> {
    for token in output.split_whitespace() {
        if let Some(num) = token.strip_suffix('%') {
            if let Ok(v) = num.parse::<u32>() {
                return Some(v);
            }
        }
    }
    None
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_parse_pactl_volume() {
        let sample = "Volume: front-left: 42598 /  65% / -11.22 dB,   front-right: 42598 /  65% / -11.22 dB";
        assert_eq!(parse_pactl_volume(sample), Some(65));
    }
}
