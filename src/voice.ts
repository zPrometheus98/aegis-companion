// Mascot voice playback engine (original character MP3 clips + synthesized cyber voices for original Aegis mascots)

let activeAudio: HTMLAudioElement | null = null;
let speakingCb: ((speaking: boolean) => void) | null = null;
let synthCtx: AudioContext | null = null;

function notifySpeaking(state: boolean): void {
  if (speakingCb) speakingCb(state);
}

export function stopMascotVoice(): void {
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeAudio.onended = null;
    activeAudio.onerror = null;
    activeAudio = null;
  }
  notifySpeaking(false);
}

export function playMascotVoice(
  audioUrl: string,
  volume: number,
  onSpeakingChange?: (speaking: boolean) => void
): void {
  stopMascotVoice();
  speakingCb = onSpeakingChange ?? null;

  const clampedVol = Math.max(0, Math.min(1, Number.isFinite(volume) ? volume : 0.75));
  if (clampedVol <= 0.001) return;

  const audio = new Audio(audioUrl);
  audio.volume = clampedVol;
  activeAudio = audio;

  audio.onended = () => {
    if (activeAudio === audio) {
      activeAudio = null;
      notifySpeaking(false);
    }
  };
  audio.onerror = () => {
    if (activeAudio === audio) {
      activeAudio = null;
      notifySpeaking(false);
    }
  };

  notifySpeaking(true);
  void audio.play().catch(() => {
    // Autoplay blocked before first user gesture or missing audio device
    if (activeAudio === audio) {
      activeAudio = null;
      notifySpeaking(false);
    }
  });
}

function ensureSynthCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!synthCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    synthCtx = new Ctor();
  }
  if (synthCtx.state === "suspended") {
    void synthCtx.resume();
  }
  return synthCtx;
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
  stopMascotVoice();
  const ctx = ensureSynthCtx();
  if (!ctx) return;

  const vol = Math.max(0, Math.min(1, Number.isFinite(volume) ? volume : 0.75)) * 0.14;
  if (vol <= 0.001) return;

  speakingCb = onSpeakingChange ?? null;
  notifySpeaking(true);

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
    // Cyber-owl double hoot + optic lock beep
    if (trigger === "alert") {
      tone("triangle", 520, 390, 0, 0.18, 1.1);
      tone("triangle", 580, 410, 0.2, 0.22, 1.1);
    } else {
      tone("sine", 430, 355, 0, 0.16, 0.9);
      tone("sine", 390, 310, 0.2, 0.28, 1.0);
      tone("sine", 1180, 1320, 0.42, 0.06, 0.35);
    }
  } else if (variant === "fox") {
    // Cyber-fox quick radar yip-chirp
    if (trigger === "alert") {
      tone("sawtooth", 760, 1180, 0, 0.1, 0.55);
      tone("sawtooth", 840, 1280, 0.13, 0.12, 0.55);
    } else {
      tone("triangle", 640, 1080, 0, 0.09, 0.85);
      tone("sine", 980, 740, 0.11, 0.11, 0.75);
      tone("triangle", 720, 1150, 0.24, 0.08, 0.7);
    }
  } else if (variant === "cat") {
    // Cyber-cat melodic meow / alert hiss
    if (trigger === "alert") {
      tone("sawtooth", 920, 420, 0, 0.26, 0.55);
      tone("sawtooth", 780, 340, 0.12, 0.24, 0.45);
    } else {
      tone("triangle", 540, 820, 0, 0.16, 0.85);
      tone("sine", 820, 590, 0.16, 0.22, 0.85);
    }
  } else {
    // Ghost / custom cyber sentinel: harmonic orbital AI chord
    if (trigger === "alert") {
      tone("sine", 660, 440, 0, 0.22, 0.9);
      tone("triangle", 495, 330, 0.06, 0.26, 0.7);
    } else {
      tone("sine", 523.25, 659.25, 0, 0.22, 0.75);
      tone("sine", 783.99, 1046.5, 0.08, 0.26, 0.55);
    }
  }

  window.setTimeout(() => {
    notifySpeaking(false);
  }, Math.round(totalDur * 1000));
}
