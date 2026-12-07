use crate::cmd_util::hidden_command;
use serde::Serialize;
use std::time::Duration;
use tokio::time::timeout;

#[derive(Debug, Clone, Serialize)]
pub struct AudioStatus {
    pub available: bool,
    pub volume_pct: u32,
    pub muted: bool,
}

#[cfg(not(target_os = "windows"))]
pub async fn get_audio_status() -> AudioStatus {
    let vol_out = timeout(
        Duration::from_secs(2),
        hidden_command("pactl")
            .args(["get-sink-volume", "@DEFAULT_SINK@"])
            .output(),
    )
    .await;

    let mute_out = timeout(
        Duration::from_secs(2),
        hidden_command("pactl")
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

#[cfg(not(target_os = "windows"))]
pub async fn set_audio_volume(pct: u32) -> Result<AudioStatus, String> {
    let clamped = pct.min(150);
    let arg = format!("{clamped}%");
    let out = timeout(
        Duration::from_secs(2),
        hidden_command("pactl")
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

#[cfg(not(target_os = "windows"))]
pub async fn toggle_audio_mute() -> Result<AudioStatus, String> {
    let out = timeout(
        Duration::from_secs(2),
        hidden_command("pactl")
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

// Native Windows CoreAudio (IAudioEndpointVolume via embedded C# in PowerShell)
#[cfg(target_os = "windows")]
const WIN_AUDIO_CS: &str = r#"
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
[Guid("5CDF2C82-841E-4546-9722-0CF74078229A"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IAudioEndpointVolume {
    int f(); int g(); int h(); int i();
    int SetMasterVolumeLevelScalar(float fLevel, Guid pguidEventContext);
    int j();
    int GetMasterVolumeLevelScalar(out float pfLevel);
    int k(); int l(); int m(); int n();
    int SetMute([MarshalAs(UnmanagedType.Bool)] bool bMute, Guid pguidEventContext);
    int GetMute(out bool pbMute);
}
[Guid("D666063F-1587-4E43-81F1-B948E807363F"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IMMDevice { int Activate(ref Guid id, int clsCtx, int activationParams, out IAudioEndpointVolume aev); }
[Guid("A95664D2-9614-4F35-A746-DE8DB63617E6"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
interface IMMDeviceEnumerator { int f(); int GetDefaultAudioEndpoint(int dataFlow, int role, out IMMDevice endpoint); }
[ComImport, Guid("BCDE0395-E52F-467C-8E3D-C4579291692E")] class MMDeviceEnumeratorComObject { }
public class AegisAudio {
    static IAudioEndpointVolume Vol() {
        var enumerator = (IMMDeviceEnumerator)(new MMDeviceEnumeratorComObject());
        IMMDevice dev; enumerator.GetDefaultAudioEndpoint(0, 1, out dev);
        var iid = typeof(IAudioEndpointVolume).GUID;
        IAudioEndpointVolume vol; dev.Activate(ref iid, 23, 0, out vol);
        return vol;
    }
    public static string Get() {
        var v = Vol(); float lvl; bool m; v.GetMasterVolumeLevelScalar(out lvl); v.GetMute(out m);
        return ((int)Math.Round(lvl * 100)) + "|" + (m ? "1" : "0");
    }
    public static string SetVol(int pct) {
        var v = Vol(); float f = Math.Max(0f, Math.Min(1f, pct / 100f));
        v.SetMasterVolumeLevelScalar(f, Guid.Empty); return Get();
    }
    public static string ToggleMute() {
        var v = Vol(); bool m; v.GetMute(out m); v.SetMute(!m, Guid.Empty); return Get();
    }
}
"@
"#;

#[cfg(target_os = "windows")]
async fn run_win_audio(call: &str) -> Option<AudioStatus> {
    let script = format!("{WIN_AUDIO_CS}\n{call}");
    let out = timeout(
        Duration::from_secs(4),
        hidden_command("powershell")
            .args(["-NoProfile", "-NonInteractive", "-Command", &script])
            .output(),
    )
    .await
    .ok()?
    .ok()?;
    if !out.status.success() {
        return None;
    }
    let text = String::from_utf8_lossy(&out.stdout).trim().to_string();
    let (v_str, m_str) = text.split_once('|')?;
    Some(AudioStatus {
        available: true,
        volume_pct: v_str.parse::<u32>().ok()?,
        muted: m_str == "1",
    })
}

#[cfg(target_os = "windows")]
pub async fn get_audio_status() -> AudioStatus {
    run_win_audio("[AegisAudio]::Get()").await.unwrap_or(AudioStatus {
        available: false,
        volume_pct: 0,
        muted: false,
    })
}

#[cfg(target_os = "windows")]
pub async fn set_audio_volume(pct: u32) -> Result<AudioStatus, String> {
    let clamped = pct.min(100);
    run_win_audio(&format!("[AegisAudio]::SetVol({clamped})"))
        .await
        .ok_or_else(|| "Windows CoreAudio control failed".to_string())
}

#[cfg(target_os = "windows")]
pub async fn toggle_audio_mute() -> Result<AudioStatus, String> {
    run_win_audio("[AegisAudio]::ToggleMute()")
        .await
        .ok_or_else(|| "Windows CoreAudio mute failed".to_string())
}

#[cfg(any(not(target_os = "windows"), test))]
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
