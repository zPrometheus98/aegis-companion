// Pure WebAudio synthesizer for subtle UI/companion SFX + live FFT audio reactivity

let audioCtx: AudioContext | null = null;

export function getSharedAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function ensureCtx(): AudioContext | null {
  return getSharedAudioContext();
}

export function playSfx(kind: "click" | "switch" | "alert", enabled: boolean): void {
  if (!enabled) return;
  const ctx = ensureCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);

  if (kind === "click") {
    osc.type = "sine";
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.08);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.start(now);
    osc.stop(now + 0.12);
  } else if (kind === "switch") {
    osc.type = "triangle";
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.12);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.start(now);
    osc.stop(now + 0.15);
  } else {
    osc.type = "sine";
    osc.frequency.setValueAtTime(780, now);
    osc.frequency.setValueAtTime(580, now + 0.12);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.start(now);
    osc.stop(now + 0.3);
  }
}

export class LiveAudioReactor {
  private stream: MediaStream | null = null;
  private analyser: AnalyserNode | null = null;
  private bins: Uint8Array<ArrayBuffer> | null = null;
  private rafId = 0;
  private active = false;
  private onEnergy: (level: number) => void;

  constructor(onEnergy: (level: number) => void) {
    this.onEnergy = onEnergy;
  }

  public isActive(): boolean {
    return this.active;
  }

  public async start(): Promise<void> {
    if (this.active) return;
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error("WebAudio capture unavailable in this WebView");
    }
    const ctx = ensureCtx();
    if (!ctx) throw new Error("AudioContext unavailable");

    this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const src = ctx.createMediaStreamSource(this.stream);
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.78;
    src.connect(this.analyser);
    this.bins = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));
    this.active = true;

    const tick = () => {
      if (!this.active || !this.analyser || !this.bins) return;
      this.rafId = requestAnimationFrame(tick);
      if (document.hidden) return;
      this.analyser.getByteFrequencyData(this.bins);
      let sum = 0;
      const count = Math.min(32, this.bins.length);
      for (let i = 0; i < count; i++) sum += this.bins[i];
      const norm = Math.min(1, sum / (count * 170));
      if (norm > 0.14) {
        this.onEnergy(norm);
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public stop(): void {
    this.active = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
    this.analyser = null;
    this.bins = null;
  }
}
