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

// ---------------------------------------------------------------------------
// Native Rust mascot voice playback (rodio + symphonia pure-Rust MP3 decoder)
// Completely independent of WebKitGTK GStreamer / WebView2 autoplay policies.
// ---------------------------------------------------------------------------

enum VoiceCmd {
    Play { bytes: Vec<u8>, volume: f32 },
    Stop,
}

static VOICE_TX: std::sync::OnceLock<std::sync::mpsc::Sender<VoiceCmd>> = std::sync::OnceLock::new();

fn voice_sender() -> &'static std::sync::mpsc::Sender<VoiceCmd> {
    VOICE_TX.get_or_init(|| {
        let (tx, rx) = std::sync::mpsc::channel::<VoiceCmd>();
        std::thread::Builder::new()
            .name("aegis-voice".to_string())
            .spawn(move || {
                let mut stream_state: Option<(rodio::OutputStream, rodio::OutputStreamHandle)> = None;
                let mut active_sink: Option<rodio::Sink> = None;

                while let Ok(cmd) = rx.recv() {
                    match cmd {
                        VoiceCmd::Stop => {
                            if let Some(sink) = active_sink.take() {
                                sink.stop();
                            }
                        }
                        VoiceCmd::Play { bytes, volume } => {
                            if let Some(sink) = active_sink.take() {
                                sink.stop();
                            }
                            if stream_state.is_none() {
                                if let Ok(pair) = rodio::OutputStream::try_default() {
                                    stream_state = Some(pair);
                                }
                            }
                            let Some((_, ref handle)) = stream_state else {
                                continue;
                            };
                            let Ok(sink) = rodio::Sink::try_new(handle) else {
                                // Audio device may have changed; retry once with a fresh OutputStream
                                stream_state = rodio::OutputStream::try_default().ok();
                                continue;
                            };
                            let cursor = std::io::Cursor::new(bytes);
                            if let Ok(source) = rodio::Decoder::new_mp3(cursor) {
                                sink.set_volume(volume.clamp(0.0, 1.0));
                                sink.append(source);
                                active_sink = Some(sink);
                            }
                        }
                    }
                }
            })
            .expect("spawn voice playback thread");
        tx
    })
}

pub fn play_voice_bytes(bytes: Vec<u8>, volume: f32) -> Result<u64, String> {
    use rodio::Source;
    let est_ms = rodio::Decoder::new_mp3(std::io::Cursor::new(bytes.clone()))
        .ok()
        .and_then(|src| src.total_duration())
        .map(|d| d.as_millis() as u64)
        .unwrap_or_else(|| {
            // 64 kbps CBR mono MP3 = 8 bytes/ms
            (bytes.len() as u64 / 8).clamp(800, 15_000)
        });
    voice_sender()
        .send(VoiceCmd::Play { bytes, volume })
        .map_err(|e| format!("Voice thread unavailable: {e}"))?;
    Ok(est_ms)
}

pub fn stop_voice() {
    if let Some(tx) = VOICE_TX.get() {
        let _ = tx.send(VoiceCmd::Stop);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_parse_pactl_volume() {
        let sample = "Volume: front-left: 42598 /  65% / -11.22 dB,   front-right: 42598 /  65% / -11.22 dB";
        assert_eq!(parse_pactl_volume(sample), Some(65));
    }

    #[test]
    fn test_decode_bundled_mp3_voice() {
        use rodio::Source;
        let path = std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR"))
            .join("../public/assets/voices/ordis/systems_nominal.mp3");
        let bytes = std::fs::read(&path).expect("voice mp3 must exist");
        let dec = rodio::Decoder::new_mp3(std::io::Cursor::new(bytes))
            .expect("rodio symphonia-mp3 must decode voice clip");
        assert!(dec.sample_rate() >= 22050);
        assert!(dec.channels() >= 1);
    }
}
