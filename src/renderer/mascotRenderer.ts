import type { MascotVariant, StatusLevel } from "../types";
import {
  drawCanonAllay,
  drawCanonBlitzcrank,
  drawCanonCreeper,
  drawCanonExcalibur,
  drawCanonOrdis,
  drawCanonPoro,
  drawCanonServoSkull,
  drawCanonSpaceMarine,
  type MascotRenderCtx,
} from "./gameMascots";

export class MascotCanvasRenderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D | null;
  private carbonPattern: CanvasPattern | null = null;
  private rafId = 0;
  private startTime = performance.now();
  private lastFrame = 0;
  private reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  private focused = true;

  private active = false;
  private variant: MascotVariant = "owl";
  private status: StatusLevel = "nominal";
  private cpu = 0.1;
  private pulse = 0;
  private pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  private nextBlink = performance.now() + 2600;
  private blinkAmount = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.initPatterns();
    window.addEventListener("blur", () => {
      this.focused = false;
    });
    window.addEventListener("focus", () => {
      this.focused = true;
    });
  }

  private initPatterns(): void {
    if (!this.ctx) return;
    // Pre-bake a crisp 8x8 brushed carbon-fiber weave pattern
    const pCanvas = document.createElement("canvas");
    pCanvas.width = 8;
    pCanvas.height = 8;
    const pctx = pCanvas.getContext("2d");
    if (!pctx) return;
    pctx.fillStyle = "#111826";
    pctx.fillRect(0, 0, 8, 8);
    pctx.fillStyle = "#1e293b";
    pctx.fillRect(0, 0, 4, 4);
    pctx.fillRect(4, 4, 4, 4);
    pctx.fillStyle = "rgba(148, 163, 184, 0.12)";
    pctx.fillRect(0, 0, 4, 1);
    pctx.fillRect(4, 4, 4, 1);
    this.carbonPattern = this.ctx.createPattern(pCanvas, "repeat");
  }

  public setActive(active: boolean): void {
    this.active = active;
    if (!active && this.ctx) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  }

  public setVariant(v: MascotVariant): void {
    this.variant = v;
    this.pulse = 0.9;
  }

  public setMetrics(cpuPct: number, status: StatusLevel): void {
    this.cpu = Math.max(0, Math.min(1, cpuPct / 100));
    this.status = status;
  }

  public setPointer(nx: number, ny: number): void {
    this.pointer.tx = Math.max(-1, Math.min(1, nx));
    this.pointer.ty = Math.max(-1, Math.min(1, ny));
  }

  public triggerPulse(strength = 0.85): void {
    this.pulse = Math.max(this.pulse, strength);
  }

  public start(): void {
    if (this.rafId) return;
    const loop = (now: number) => {
      this.rafId = requestAnimationFrame(loop);
      if (document.hidden || !this.active || this.variant === "owl") return;
      const minInterval = this.reducedMotion ? 100 : this.focused ? 16 : 66;
      if (now - this.lastFrame < minInterval) return;
      const dt = Math.min(0.1, (now - this.lastFrame) / 1000 || 0.016);
      this.lastFrame = now;
      this.render(now, dt);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  private accentColor(): { main: string; bright: string; glow: string; secondary: string } {
    if (this.status === "critical") {
      return {
        main: "#f43f5e",
        bright: "#fda4af",
        glow: "rgba(244, 63, 94, 0.78)",
        secondary: "#fbbf24",
      };
    }
    if (this.status === "elevated") {
      return {
        main: "#f59e0b",
        bright: "#fde68a",
        glow: "rgba(245, 158, 11, 0.72)",
        secondary: "#38bdf8",
      };
    }
    return {
      main: "#38bdf8",
      bright: "#e0f2fe",
      glow: "rgba(56, 189, 248, 0.72)",
      secondary: "#f59e0b",
    };
  }

  private resize(): { w: number; h: number } {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.floor(rect.width * dpr));
    const h = Math.max(1, Math.floor(rect.height * dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }
    return { w, h };
  }

  private render(now: number, dt: number): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const { w, h } = this.resize();
    ctx.clearRect(0, 0, w, h);

    const lerp = 1 - Math.exp(-dt * 7);
    this.pointer.x += (this.pointer.tx - this.pointer.x) * lerp;
    this.pointer.y += (this.pointer.ty - this.pointer.y) * lerp;
    this.pulse = Math.max(0, this.pulse - dt * 1.7);

    if (now > this.nextBlink) {
      this.blinkAmount = 1;
      this.nextBlink = now + 2400 + Math.random() * 3400;
    }
    this.blinkAmount = Math.max(0, this.blinkAmount - dt * 6.5);
    const eyeOpen = 1 - Math.sin(this.blinkAmount * Math.PI) * 0.92;

    const t = this.reducedMotion ? 0 : (now - this.startTime) / 1000;
    const speed = 1 + this.cpu * 1.35;
    const bob = Math.sin(t * 2.1 * speed) * 4.2;
    const scale = Math.min(w, h) / 172;

    ctx.save();
    ctx.translate(
      w / 2 + this.pointer.x * 5 * scale,
      h / 2 + bob * scale - this.pointer.y * 4 * scale
    );
    ctx.scale(scale, scale);

    const rctx: MascotRenderCtx = {
      ctx,
      t,
      speed,
      eyeOpen,
      cpu: this.cpu,
      pulse: this.pulse,
      status: this.status,
      pointer: this.pointer,
      accent: this.accentColor(),
    };

    if (this.variant === "ghost") {
      this.drawGhost(ctx, t, speed, eyeOpen);
    } else if (this.variant === "fox") {
      this.drawFox(ctx, t, speed, eyeOpen);
    } else if (this.variant === "cat") {
      this.drawCat(ctx, t, speed, eyeOpen);
    } else if (this.variant === "poro") {
      drawCanonPoro(rctx);
    } else if (this.variant === "blitz") {
      drawCanonBlitzcrank(rctx);
    } else if (this.variant === "servoskull") {
      drawCanonServoSkull(rctx);
    } else if (this.variant === "spacemarine") {
      drawCanonSpaceMarine(rctx);
    } else if (this.variant === "allay") {
      drawCanonAllay(rctx);
    } else if (this.variant === "creeper") {
      drawCanonCreeper(rctx);
    } else if (this.variant === "ordis") {
      drawCanonOrdis(rctx);
    } else if (this.variant === "excalibur" || this.variant === "umbra") {
      drawCanonExcalibur(rctx);
    }

    ctx.restore();
  }

  private titaniumGrad(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number): CanvasGradient {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, "#52627a");
    g.addColorStop(0.24, "#273347");
    g.addColorStop(0.62, "#121a28");
    g.addColorStop(1, "#080c14");
    return g;
  }

  private drawRivet(ctx: CanvasRenderingContext2D, x: number, y: number, r = 1.4): void {
    ctx.fillStyle = "#090d16";
    ctx.beginPath();
    ctx.arc(x, y, r + 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#94a3b8";
    ctx.beginPath();
    ctx.arc(x - 0.3, y - 0.3, r * 0.75, 0, Math.PI * 2);
    ctx.fill();
  }

  // ---------------------------------------------------------------------------
  // 1. GHOST — Precision Orbital Sentinel (beveled dual-facet titanium petals + aperture lens)
  // ---------------------------------------------------------------------------
  private drawGhost(ctx: CanvasRenderingContext2D, t: number, speed: number, eyeOpen: number): void {
    const col = this.accentColor();
    const spread = 1 + this.cpu * 0.14 + this.pulse * 0.16 + Math.sin(t * 2.4) * 0.035;

    // Inner gyroscopic telemetry ring with ticks
    ctx.save();
    ctx.rotate(-t * 0.55 * speed);
    ctx.strokeStyle = col.main;
    ctx.globalAlpha = 0.42 + this.pulse * 0.35;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(0, 0, 34 * spread, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 8 dual-faceted sculpted titanium shell segments
    const baseRot = t * 0.28 * speed + this.pointer.x * 0.25;
    for (let i = 0; i < 8; i++) {
      const a = baseRot + (i * Math.PI) / 4;
      const isMajor = i % 2 === 0;
      const dist = (isMajor ? 41 : 35) * spread;
      ctx.save();
      ctx.rotate(a);
      ctx.translate(0, -dist);

      if (isMajor) {
        // Left illuminated facet
        ctx.fillStyle = this.titaniumGrad(ctx, -14, -26, 2, 12);
        ctx.beginPath();
        ctx.moveTo(0, -27);
        ctx.lineTo(-14, -5);
        ctx.lineTo(-9, 12);
        ctx.lineTo(0, 14);
        ctx.closePath();
        ctx.fill();

        // Right shadowed facet
        ctx.fillStyle = this.titaniumGrad(ctx, 0, -24, 14, 14);
        ctx.beginPath();
        ctx.moveTo(0, -27);
        ctx.lineTo(14, -5);
        ctx.lineTo(9, 12);
        ctx.lineTo(0, 14);
        ctx.closePath();
        ctx.fill();

        // Carbon insert center plate
        if (this.carbonPattern) {
          ctx.fillStyle = this.carbonPattern;
          ctx.beginPath();
          ctx.moveTo(0, -19);
          ctx.lineTo(7, -3);
          ctx.lineTo(4, 8);
          ctx.lineTo(-4, 8);
          ctx.lineTo(-7, -3);
          ctx.closePath();
          ctx.fill();
        }

        // Specular bevel rim
        ctx.strokeStyle = "rgba(186, 206, 232, 0.45)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, -27);
        ctx.lineTo(14, -5);
        ctx.lineTo(9, 12);
        ctx.lineTo(0, 14);
        ctx.lineTo(-9, 12);
        ctx.lineTo(-14, -5);
        ctx.closePath();
        ctx.stroke();

        // Glowing power conduit slit + micro rivets
        ctx.strokeStyle = col.main;
        ctx.shadowColor = col.glow;
        ctx.shadowBlur = 8;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -15);
        ctx.lineTo(0, 1);
        ctx.stroke();
        ctx.shadowBlur = 0;
        this.drawRivet(ctx, -5.5, 6, 1.1);
        this.drawRivet(ctx, 5.5, 6, 1.1);
      } else {
        // Minor stabilizer fin
        ctx.fillStyle = this.titaniumGrad(ctx, -10, -16, 10, 12);
        ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.lineTo(10, 1);
        ctx.lineTo(0, 11);
        ctx.lineTo(-10, 1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = col.secondary;
        ctx.beginPath();
        ctx.arc(0, 1, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Spherical armored core housing with recessed bezel
    ctx.save();
    const coreG = ctx.createRadialGradient(-8, -10, 2, 0, 0, 26);
    coreG.addColorStop(0, "#475569");
    coreG.addColorStop(0.5, "#172030");
    coreG.addColorStop(1, "#070b12");
    ctx.fillStyle = coreG;
    ctx.strokeStyle = "rgba(148, 163, 184, 0.5)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Recessed dark optical chamber
    ctx.fillStyle = "#03060c";
    ctx.strokeStyle = "rgba(56, 189, 248, 0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Multi-element optical eye tracking pointer
    const ex = this.pointer.x * 5.2;
    const ey = -this.pointer.y * 5.2;
    ctx.translate(ex, ey);
    ctx.scale(1, Math.max(0.08, eyeOpen));
    ctx.shadowColor = col.glow;
    ctx.shadowBlur = 18 + this.pulse * 12;

    const iris = ctx.createRadialGradient(0, 0, 1.5, 0, 0, 13.5);
    iris.addColorStop(0, "#ffffff");
    iris.addColorStop(0.32, col.bright);
    iris.addColorStop(0.62, col.main);
    iris.addColorStop(1, "rgba(14, 165, 233, 0)");
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.arc(0, 0, 13.5, 0, Math.PI * 2);
    ctx.fill();

    // Segmented camera aperture blades
    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 8.2, 0, Math.PI * 2);
    ctx.stroke();
    for (let k = 0; k < 6; k++) {
      const ka = (k * Math.PI) / 3 + t * 0.4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ka) * 8.2, Math.sin(ka) * 8.2);
      ctx.lineTo(Math.cos(ka + 0.35) * 12.2, Math.sin(ka + 0.35) * 12.2);
      ctx.stroke();
    }

    // Specular glass highlight
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.beginPath();
    ctx.ellipse(-3.5, -4, 3.2, 1.6, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // 2. FOX — Vulpis Cyber-Fox (segmented carbon armor, articulated ears, curved visor)
  // ---------------------------------------------------------------------------
  private drawFox(ctx: CanvasRenderingContext2D, t: number, speed: number, eyeOpen: number): void {
    const col = this.accentColor();
    const earTwitch = Math.sin(t * 3.1 * speed) * 0.045 + this.pulse * 0.09;

    // Dual plasma hover thrusters underneath
    for (const dir of [-1, 1]) {
      ctx.save();
      const th = ctx.createRadialGradient(dir * 16, 48, 1, dir * 16, 48, 18);
      th.addColorStop(0, col.bright);
      th.addColorStop(0.4, col.main);
      th.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.globalAlpha = 0.65 + Math.sin(t * 11 + dir) * 0.15;
      ctx.fillStyle = th;
      ctx.beginPath();
      ctx.ellipse(dir * 16, 48, 13, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Articulated armored fox ears with hinge joints & antenna tips
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.translate(dir * 27, -23);
      ctx.rotate(dir * (0.2 + earTwitch));

      // Back carbon ear plate
      ctx.fillStyle = this.carbonPattern ?? "#151f30";
      ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(0, -42);
      ctx.lineTo(dir * 18, 4);
      ctx.lineTo(-dir * 11, 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Front titanium outer fin
      ctx.fillStyle = this.titaniumGrad(ctx, -10, -40, 16, 10);
      ctx.beginPath();
      ctx.moveTo(0, -42);
      ctx.lineTo(dir * 18, 4);
      ctx.lineTo(dir * 6, 6);
      ctx.lineTo(-dir * 2, -26);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Illuminated inner acoustic vane
      ctx.strokeStyle = col.main;
      ctx.shadowColor = col.glow;
      ctx.shadowBlur = 10;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(dir * 1, -28);
      ctx.lineTo(dir * 5, 0);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Ear servo hinge
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#64748b";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 6, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      this.drawRivet(ctx, 0, 6, 1.5);
      ctx.restore();
    }

    // Main sculpted fox cranium chassis
    ctx.save();
    ctx.fillStyle = this.titaniumGrad(ctx, -40, -34, 40, 42);
    ctx.strokeStyle = "rgba(186, 206, 232, 0.44)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -35);
    ctx.lineTo(39, -15);
    ctx.lineTo(46, 9);
    ctx.lineTo(24, 32);
    ctx.lineTo(0, 44);
    ctx.lineTo(-24, 32);
    ctx.lineTo(-46, 9);
    ctx.lineTo(-39, -15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Carbon forehead crown panel
    if (this.carbonPattern) {
      ctx.fillStyle = this.carbonPattern;
      ctx.beginPath();
      ctx.moveTo(0, -35);
      ctx.lineTo(22, -23);
      ctx.lineTo(13, -7);
      ctx.lineTo(0, -2);
      ctx.lineTo(-13, -7);
      ctx.lineTo(-22, -23);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
      ctx.stroke();
    }

    // Side cheek armor deflectors with 3 amber micro-vents each
    for (const dir of [-1, 1]) {
      ctx.fillStyle = this.titaniumGrad(ctx, dir * 20, 10, dir * 46, 30);
      ctx.beginPath();
      ctx.moveTo(dir * 46, 9);
      ctx.lineTo(dir * 34, 24);
      ctx.lineTo(dir * 18, 32);
      ctx.lineTo(dir * 28, 14);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(148, 163, 184, 0.3)";
      ctx.stroke();

      ctx.strokeStyle = col.secondary;
      ctx.shadowColor = "rgba(245, 158, 11, 0.65)";
      ctx.shadowBlur = 6;
      ctx.lineWidth = 1.5;
      for (let v = 0; v < 3; v++) {
        ctx.beginPath();
        ctx.moveTo(dir * (38 - v * 4), 14 + v * 3.5);
        ctx.lineTo(dir * (31 - v * 4), 18 + v * 3.5);
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
    }

    // Recessed glossy obsidian visor
    const visG = ctx.createLinearGradient(0, -6, 0, 28);
    visG.addColorStop(0, "#0b1424");
    visG.addColorStop(0.4, "#03060d");
    visG.addColorStop(1, "#070e1c");
    ctx.fillStyle = visG;
    ctx.strokeStyle = "rgba(56, 189, 248, 0.38)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-34, -5);
    ctx.lineTo(-10, 3);
    ctx.lineTo(0, 13);
    ctx.lineTo(10, 3);
    ctx.lineTo(34, -5);
    ctx.lineTo(25, 20);
    ctx.lineTo(0, 29);
    ctx.lineTo(-25, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sharp glowing holographic fox eyes + inner bright pupil slit
    const gx = this.pointer.x * 3.8;
    const gy = -this.pointer.y * 2.5;
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.translate(dir * 17 + gx, 8 + gy);
      ctx.scale(1, Math.max(0.08, eyeOpen));
      ctx.shadowColor = col.glow;
      ctx.shadowBlur = 15 + this.pulse * 10;
      ctx.fillStyle = col.main;
      ctx.beginPath();
      ctx.moveTo(-dir * 10, -4);
      ctx.lineTo(dir * 10, -9);
      ctx.lineTo(dir * 7, 4.5);
      ctx.lineTo(-dir * 8, 3.5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = col.bright;
      ctx.beginPath();
      ctx.moveTo(-dir * 5, -2);
      ctx.lineTo(dir * 5, -4.5);
      ctx.lineTo(dir * 3.5, 1.5);
      ctx.lineTo(-dir * 4, 1);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Specular visor reflection + nose sensor
    ctx.fillStyle = "rgba(255, 255, 255, 0.08)";
    ctx.beginPath();
    ctx.moveTo(-29, -2);
    ctx.lineTo(-6, 5);
    ctx.lineTo(-12, 10);
    ctx.lineTo(-31, 3);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = col.main;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 28);
    ctx.lineTo(5, 34);
    ctx.lineTo(0, 38);
    ctx.lineTo(-5, 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // 3. CAT — Neko-Unit Cyber-Cat (articulated tail segments, ceramic shell, OLED scanlines)
  // ---------------------------------------------------------------------------
  private drawCat(ctx: CanvasRenderingContext2D, t: number, speed: number, eyeOpen: number): void {
    const col = this.accentColor();

    // Articulated multi-segment cybernetic tail behind chassis
    ctx.save();
    let tx = 26;
    let ty = 26;
    for (let s = 0; s < 6; s++) {
      const ang = -0.55 - s * 0.16 + Math.sin(t * 2.8 * speed - s * 0.45) * 0.24;
      const nx = tx + Math.cos(ang) * 9.5;
      const ny = ty + Math.sin(ang) * 9.5;
      ctx.strokeStyle = s === 5 ? col.main : "#334155";
      ctx.lineWidth = 5.2 - s * 0.45;
      ctx.lineCap = "round";
      if (s === 5) {
        ctx.shadowColor = col.glow;
        ctx.shadowBlur = 12;
      }
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(nx, ny);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = col.main;
      ctx.beginPath();
      ctx.arc(nx, ny, 1.5, 0, Math.PI * 2);
      ctx.fill();
      tx = nx;
      ty = ny;
    }
    ctx.restore();

    // Detailed acoustic cat ears with inner speaker grilles
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.translate(dir * 28, -25);
      ctx.rotate(dir * (0.2 + Math.sin(t * 2.2 + dir) * 0.035));
      ctx.fillStyle = this.titaniumGrad(ctx, -14, -26, 16, 12);
      ctx.strokeStyle = "rgba(186, 206, 232, 0.48)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(0, -27);
      ctx.lineTo(dir * 18, 13);
      ctx.lineTo(-dir * 15, 11);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing inner ear triangle + grille slits
      ctx.fillStyle = "#081220";
      ctx.beginPath();
      ctx.moveTo(0, -17);
      ctx.lineTo(dir * 9, 6);
      ctx.lineTo(-dir * 8, 5);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = col.main;
      ctx.shadowColor = col.glow;
      ctx.shadowBlur = 8;
      ctx.lineWidth = 1.4;
      for (let g = 0; g < 3; g++) {
        const y = -9 + g * 5;
        ctx.beginPath();
        ctx.moveTo(-dir * (2 + g * 1.6), y);
        ctx.lineTo(dir * (2.5 + g * 1.8), y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Smooth dark ceramic sphere chassis + carbon crown
    ctx.save();
    const headG = ctx.createRadialGradient(-14, -18, 6, 0, 4, 46);
    headG.addColorStop(0, "#4b5a72");
    headG.addColorStop(0.42, "#1c2536");
    headG.addColorStop(0.82, "#0d131f");
    headG.addColorStop(1, "#060910");
    ctx.fillStyle = headG;
    ctx.strokeStyle = "rgba(186, 206, 232, 0.45)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(0, 4, 43, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Side headphone/stabilizer ear-pods
    for (const dir of [-1, 1]) {
      ctx.fillStyle = this.titaniumGrad(ctx, dir * 36, -6, dir * 48, 16);
      ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
      ctx.beginPath();
      ctx.roundRect(dir > 0 ? 38 : -46, -4, 8, 18, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = col.main;
      ctx.fillRect(dir > 0 ? 41 : -43, 1, 2, 8);
    }

    // Curved recessed OLED glass visor
    ctx.fillStyle = "#040812";
    ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(-33, -13, 66, 35, 17);
    ctx.fill();
    ctx.stroke();

    // Subtle OLED scanlines inside visor
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-32, -12, 64, 33, 16);
    ctx.clip();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.06)";
    ctx.lineWidth = 1;
    for (let y = -10; y <= 20; y += 3) {
      ctx.beginPath();
      ctx.moveTo(-32, y);
      ctx.lineTo(32, y);
      ctx.stroke();
    }

    // Expressive glowing feline eyes
    const gx = this.pointer.x * 4.2;
    const gy = -this.pointer.y * 3;
    ctx.shadowColor = col.glow;
    ctx.shadowBlur = 15 + this.pulse * 10;

    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.translate(dir * 15 + gx, 3 + gy);
      ctx.scale(1, Math.max(0.08, eyeOpen));
      if (this.status === "critical") {
        ctx.strokeStyle = col.main;
        ctx.lineWidth = 3.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-dir * 7, -5);
        ctx.lineTo(dir * 7, 3);
        ctx.moveTo(-dir * 7, 5);
        ctx.lineTo(dir * 7, -2);
        ctx.stroke();
      } else {
        const eg = ctx.createRadialGradient(0, -1, 1, 0, 0, 8.5);
        eg.addColorStop(0, col.bright);
        eg.addColorStop(0.55, col.main);
        eg.addColorStop(1, "#0284c7");
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.ellipse(0, 0, 7.2, 8.4, 0, 0, Math.PI * 2);
        ctx.fill();

        // Slit pupil
        ctx.shadowBlur = 0;
        ctx.fillStyle = "#040812";
        ctx.beginPath();
        ctx.ellipse(gx * 0.28, 0, 2.2, 6.4, 0, 0, Math.PI * 2);
        ctx.fill();

        // Twin specular catchlights
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(-2.4, -3.0, 1.8, 0, Math.PI * 2);
        ctx.arc(2.2, 2.8, 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Digital whisker/blush ticks + cat mouth
    ctx.strokeStyle = col.secondary;
    ctx.shadowColor = "rgba(245, 158, 11, 0.5)";
    ctx.shadowBlur = 6;
    ctx.lineWidth = 1.4;
    ctx.lineCap = "round";
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 23, 11);
      ctx.lineTo(dir * 27, 10);
      ctx.moveTo(dir * 22, 14);
      ctx.lineTo(dir * 26, 14);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(-5, 13);
    ctx.quadraticCurveTo(-2.5, 16.5, 0, 13.5);
    ctx.quadraticCurveTo(2.5, 16.5, 5, 13);
    ctx.stroke();

    // Glossy glass curvature reflection
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(255, 255, 255, 0.09)";
    ctx.beginPath();
    ctx.ellipse(-6, -9, 24, 5, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();
  }
}
