// Mascot voice playback engine:
// - Inside Tauri desktop app: native Rust rodio + symphonia-mp3 playback (ALSA/PipeWire on Linux, WASAPI on Windows).
//   Zero dependence on WebKitGTK GStreamer or WebView2 autoplay policies, never blocks UI.
// - In browser preview: non-blocking WebAudio fetch + decodeAudioData fallback.

import { api, isTauriRuntime } from "./api";
import { getSharedAudioContext } from "./sfx";

const bufferCache = new Map<string, AudioBuffer>();
let activeSource: AudioBufferSourceNode | null = null;
let speakingCb: ((speaking: boolean) => void) | null = null;
let endTimer = 0;
let playToken = 0;

function clearSpeaking(notify: boolean, stopNative: boolean): void {
  window.clearTimeout(endTimer);
  endTimer = 0;
  if (stopNative && isTauriRuntime()) {
    void api.stopMascotVoice().catch(() => {});
  }
  if (activeSource) {
    try {
      activeSource.onended = null;
      activeSource.stop();
      activeSource.disconnect();
    } catch {
      // already stopped
    }
    activeSource = null;
  }
  if (notify && speakingCb) {
    const cb = speakingCb;
    speakingCb = null;
    cb(false);
  } else {
    speakingCb = null;
  }
}

export function stopMascotVoice(): void {
  playToken += 1;
  clearSpeaking(true, true);
}

async function loadAudioBuffer(ctx: AudioContext, url: string): Promise<AudioBuffer | null> {
  const cached = bufferCache.get(url);
  if (cached) return cached;

  const resp = await fetch(url);
  if (!resp.ok) return null;
  const raw = await resp.arrayBuffer();
  const decoded = await ctx.decodeAudioData(raw.slice(0));
  if (bufferCache.size > 64) {
    const firstKey = bufferCache.keys().next().value;
    if (firstKey) bufferCache.delete(firstKey);
  }
  bufferCache.set(url, decoded);
  return decoded;
}

export function playMascotVoice(
  audioUrl: string,
  volume: number,
  onSpeakingChange?: (speaking: boolean) => void
): void {
  const token = ++playToken;
  clearSpeaking(false, false);

  const clampedVol = Math.max(0, Math.min(1, Number.isFinite(volume) ? volume : 0.75));
  if (clampedVol <= 0.001) {
    onSpeakingChange?.(false);
    return;
  }

  speakingCb = onSpeakingChange ?? null;

  // Primary path: native Rust rodio playback (guaranteed audio on Linux & Windows)
  if (isTauriRuntime()) {
    speakingCb?.(true);
    void api
      .playMascotVoice(audioUrl, clampedVol)
      .then((durMs) => {
        if (token !== playToken) return;
        const ms = Math.max(900, Math.min(15_000, Number(durMs) || 3500));
        endTimer = window.setTimeout(() => {
          if (token === playToken) {
            clearSpeaking(true, false);
          }
        }, ms);
      })
      .catch(() => {
        if (token === playToken) {
          clearSpeaking(true, false);
        }
      });
    return;
  }

  // Browser preview fallback: WebAudio API
  const ctx = getSharedAudioContext();
  if (!ctx) {
    clearSpeaking(true, false);
    return;
  }

  void (async () => {
    try {
      const buffer = await loadAudioBuffer(ctx, audioUrl);
      if (token !== playToken || !buffer) {
        if (token === playToken) clearSpeaking(true, false);
        return;
      }

      if (ctx.state === "suspended") {
        await ctx.resume().catch(() => {});
      }
      if (token !== playToken) return;

      const src = ctx.createBufferSource();
      const gain = ctx.createGain();
      src.buffer = buffer;
      gain.gain.setValueAtTime(clampedVol, ctx.currentTime);
      src.connect(gain);
      gain.connect(ctx.destination);

      activeSource = src;
      src.onended = () => {
        if (token === playToken && activeSource === src) {
          activeSource = null;
          clearSpeaking(true, false);
        }
      };

      speakingCb?.(true);
      src.start(0);
    } catch {
      if (token === playToken) {
        clearSpeaking(true, false);
      }
    }
  })();
}

/**
 * Distinct synthesized cyber-vocalizations for the 4 original Aegis mascots
 * (owl, fox, cat, ghost) that do not originate from an external game.
 */
export function playMascotSynthVoice(
  variant: string,
  trigger: "click" | "idle" | "alert",
  volume: number,
  onSpeakingChange?: (speaking: boolean) => void
): void {
  const token = ++playToken;
  clearSpeaking(false, true);

  const ctx = getSharedAudioContext();
  if (!ctx) {
    onSpeakingChange?.(false);
    return;
  }

  const vol = Math.max(0, Math.min(1, Number.isFinite(volume) ? volume : 0.75)) * 0.14;
  if (vol <= 0.001) {
    onSpeakingChange?.(false);
    return;
  }

  speakingCb = onSpeakingChange ?? null;
  speakingCb?.(true);

  const now = ctx.currentTime;
  let totalDur = 0.45;

  const tone = (
    type: OscillatorType,
    f0: number,
    f1: number,
    start: number,
    dur: number,
    gainScale = 1
  ) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, now + start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, f1), now + start + dur);
    g.gain.setValueAtTime(0.0001, now + start);
    g.gain.linearRampToValueAtTime(vol * gainScale, now + start + Math.min(0.03, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, now + start + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now + start);
    osc.stop(now + start + dur + 0.02);
    totalDur = Math.max(totalDur, start + dur + 0.05);
  };

  if (variant === "owl") {
    if (trigger === "alert") {
      tone("triangle", 520, 390, 0, 0.18, 1.1);
      tone("triangle", 580, 410, 0.2, 0.22, 1.1);
    } else {
      tone("sine", 430, 355, 0, 0.16, 0.9);
      tone("sine", 390, 310, 0.2, 0.28, 1.0);
      tone("sine", 1180, 1320, 0.42, 0.06, 0.35);
    }
  } else if (variant === "fox") {
    if (trigger === "alert") {
      tone("sawtooth", 760, 1180, 0, 0.1, 0.55);
      tone("sawtooth", 840, 1280, 0.13, 0.12, 0.55);
    } else {
      tone("triangle", 640, 1080, 0, 0.09, 0.85);
      tone("sine", 980, 740, 0.11, 0.11, 0.75);
      tone("triangle", 720, 1150, 0.24, 0.08, 0.7);
    }
  } else if (variant === "cat") {
    if (trigger === "alert") {
      tone("sawtooth", 920, 420, 0, 0.26, 0.55);
      tone("sawtooth", 780, 340, 0.12, 0.24, 0.45);
    } else {
      tone("triangle", 540, 820, 0, 0.16, 0.85);
      tone("sine", 820, 590, 0.16, 0.22, 0.85);
    }
  } else if (variant === "pipboy" || variant === "samus") {
    // Retro CRT / Scan Visor telemetry lock
    tone("square", 880, 1320, 0, 0.06, 0.4);
    tone("square", 1320, 1760, 0.07, 0.08, 0.35);
    if (trigger === "alert") tone("square", 440, 220, 0.17, 0.2, 0.5);
  } else if (variant === "bt7274" || variant === "eva01" || variant === "gundam" || variant === "tachikoma") {
    // Mecha Titan / Evangelion / Gundam HUD chime
    tone("sawtooth", 220, 330, 0, 0.12, 0.45);
    tone("triangle", 660, 880, 0.1, 0.14, 0.7);
    if (trigger === "alert") tone("sawtooth", 520, 260, 0.25, 0.24, 0.55);
  } else if (variant === "totoro" || variant === "chopper" || variant === "grogu" || variant === "companioncube") {
    // Warm melodic chime / cozy coo
    tone("sine", 392, 523.25, 0, 0.14, 0.85);
    tone("sine", 523.25, 659.25, 0.14, 0.2, 0.8);
  } else if (["volt", "mag", "mesa", "wisp", "gauss", "arthur", "aoi", "amir", "eleanor", "lettie", "quincy", "flare", "kaya", "velimir", "minerva", "marie", "lyon", "roathe"].includes(variant)) {
    // Warframe / 1999 Transference & Kinesis pulse
    tone("sine", 330, 660, 0, 0.14, 0.8);
    tone("triangle", 990, 1320, 0.1, 0.18, 0.55);
    if (trigger === "alert") tone("sawtooth", 440, 220, 0.22, 0.2, 0.45);
  } else {
    // Ghost / Anime / custom cyber sentinel: harmonic orbital AI chord
    if (trigger === "alert") {
      tone("sine", 660, 440, 0, 0.22, 0.9);
      tone("triangle", 495, 330, 0.06, 0.26, 0.7);
    } else {
      tone("sine", 523.25, 659.25, 0, 0.22, 0.75);
      tone("sine", 783.99, 1046.5, 0.08, 0.26, 0.55);
    }
  }

  endTimer = window.setTimeout(() => {
    if (token === playToken) {
      clearSpeaking(true, false);
    }
  }, Math.round(totalDur * 1000));
}
