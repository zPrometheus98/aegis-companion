import type { StatusLevel } from "../types";

export interface MascotRenderCtx {
  ctx: CanvasRenderingContext2D;
  t: number;
  speed: number;
  eyeOpen: number;
  cpu: number;
  pulse: number;
  status: StatusLevel;
  pointer: { x: number; y: number };
  accent: { main: string; bright: string; glow: string; secondary: string };
}

function drawRivet(ctx: CanvasRenderingContext2D, x: number, y: number, r = 1.4): void {
  ctx.fillStyle = "#090d16";
  ctx.beginPath();
  ctx.arc(x, y, r + 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#cbd5e1";
  ctx.beginPath();
  ctx.arc(x - 0.3, y - 0.3, r * 0.72, 0, Math.PI * 2);
  ctx.fill();
}

// Helper for crisp Minecraft pixel-grid faces
function drawPixelGrid(
  ctx: CanvasRenderingContext2D,
  grid: string[],
  palette: Record<string, string>,
  originX: number,
  originY: number,
  pxSize: number
): void {
  for (let row = 0; row < grid.length; row++) {
    const line = grid[row];
    for (let col = 0; col < line.length; col++) {
      const ch = line[col];
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(
        originX + col * pxSize,
        originY + row * pxSize,
        pxSize + 0.25,
        pxSize + 0.25
      );
    }
  }
}

// =============================================================================
// 1. LEAGUE OF LEGENDS — CANON FRELJORD PORO
// Wide pear-shaped fluffy fur, long ribbed ram horns, huge glossy eyes with
// fuzzy eyebrows, big drooping pink tongue, heart belly mark, 4 hooved paws.
// =============================================================================
export function drawCanonPoro(m: MascotRenderCtx): void {
  const { ctx, t, speed, eyeOpen, pulse, pointer, accent } = m;

  // 1. Thick curved caramel ram horns (behind ears/head, canon Freljord shape)
  for (const dir of [-1, 1]) {
    ctx.save();
    const hg = ctx.createLinearGradient(dir * 20, -14, dir * 48, -46);
    hg.addColorStop(0, "#7c4a20");
    hg.addColorStop(0.45, "#b87a42");
    hg.addColorStop(0.85, "#e0b384");
    hg.addColorStop(1, "#f2d6b3");
    ctx.strokeStyle = hg;
    ctx.lineWidth = 10.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(dir * 20, -22);
    ctx.bezierCurveTo(dir * 42, -24, dir * 52, -42, dir * 34, -52);
    ctx.stroke();

    // Horn spiral ridges
    ctx.strokeStyle = "rgba(66, 32, 6, 0.55)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 5; i++) {
      const f = i / 5;
      const rx = dir * (28 + Math.sin(f * Math.PI) * 16);
      const ry = -24 - f * 24;
      ctx.beginPath();
      ctx.moveTo(rx - dir * 3.8, ry - 1.5);
      ctx.lineTo(rx + dir * 3.8, ry + 2.2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2. Back paws with tiny dark hooves
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.fillStyle = "#cbd5e1";
    ctx.beginPath();
    ctx.ellipse(dir * 25, 36, 9, 6.5, dir * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#475569";
    ctx.beginPath();
    ctx.ellipse(dir * 28, 39, 4.2, 3, dir * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3. Canon pear-shaped multi-tuft white Poro fur body
  ctx.save();
  ctx.shadowColor = accent.glow;
  ctx.shadowBlur = 12 + pulse * 10;
  const furG = ctx.createRadialGradient(-10, -16, 4, 0, 8, 52);
  furG.addColorStop(0, "#ffffff");
  furG.addColorStop(0.55, "#f1f5f9");
  furG.addColorStop(0.84, "#cbd5e1");
  furG.addColorStop(1, "#94a3b8");
  ctx.fillStyle = furG;

  const steps = 72;
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    // Pear silhouette: slightly narrower at top, fuller cheeks & belly
    const yNorm = Math.sin(a);
    const widthFactor = 1.0 + yNorm * 0.14;
    const tuft = Math.abs(Math.sin(a * 11)) * 3.8 + Math.sin(a * 22) * 1.1;
    const rx = (37 * widthFactor + tuft) * Math.cos(a);
    const ry = (34 + tuft) * Math.sin(a) + 6;
    if (i === 0) ctx.moveTo(rx, ry);
    else ctx.lineTo(rx, ry);
  }
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;

  // Soft warm belly shading & subtle canon pink heart mark peeking behind tongue
  ctx.fillStyle = "rgba(244, 114, 182, 0.22)";
  ctx.beginPath();
  ctx.moveTo(0, 34);
  ctx.bezierCurveTo(-11, 26, -12, 18, 0, 23);
  ctx.bezierCurveTo(12, 18, 11, 26, 0, 34);
  ctx.fill();

  // Fluffy brow tufts & wide mustache tufts
  ctx.fillStyle = "#ffffff";
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(dir * 16, -15, 11, 6, dir * 0.22, 0, Math.PI * 2);
    ctx.ellipse(dir * 22, 12, 15, 10, dir * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 4. Front hooves
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.fillStyle = "#e2e8f0";
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(dir * 14, 39, 7.5, 5.5, dir * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.ellipse(dir * 15, 42, 3.8, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 5. Huge glossy black Poro eyes (canon large dark orbs with rich specular highlights)
  const gx = pointer.x * 3.5;
  const gy = -pointer.y * 2.5;
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.translate(dir * 15.5 + gx * 0.4, -3 + gy * 0.4);
    ctx.scale(1, Math.max(0.08, eyeOpen));

    // Soft eyelid shadow
    ctx.fillStyle = "rgba(100, 116, 139, 0.35)";
    ctx.beginPath();
    ctx.arc(0, 1, 9.6, 0, Math.PI * 2);
    ctx.fill();

    // Deep glossy iris
    const eg = ctx.createRadialGradient(-2, -3, 1, 0, 0, 9);
    eg.addColorStop(0, "#334155");
    eg.addColorStop(0.5, "#0f172a");
    eg.addColorStop(1, "#020617");
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(0, 0, 8.8, 0, Math.PI * 2);
    ctx.fill();

    // Bright dual catchlights
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(-2.8 + gx * 0.25, -3.0 + gy * 0.25, 3.0, 0, Math.PI * 2);
    ctx.arc(2.8 + gx * 0.2, 2.6 + gy * 0.2, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 6. Signature giant wagging pink Poro tongue + open happy mouth
  const wag = Math.sin(t * 5.4 * speed) * 4.2;
  ctx.save();
  // Dark mouth interior
  ctx.fillStyle = "#701a45";
  ctx.beginPath();
  ctx.ellipse(0, 10, 11, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const tg = ctx.createLinearGradient(0, 10, 0, 40);
  tg.addColorStop(0, "#fbcfe8");
  tg.addColorStop(0.35, "#f472b6");
  tg.addColorStop(0.85, "#db2777");
  tg.addColorStop(1, "#be185d");
  ctx.fillStyle = tg;
  ctx.strokeStyle = "#9d174d";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-9.5, 10);
  ctx.bezierCurveTo(-12 + wag * 0.35, 32, -5 + wag * 0.85, 42, wag, 42);
  ctx.bezierCurveTo(5 + wag * 0.85, 42, 12 + wag * 0.35, 32, 9.5, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Center tongue crease & wet specular highlight
  ctx.strokeStyle = "rgba(131, 24, 67, 0.5)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, 11);
  ctx.quadraticCurveTo(wag * 0.4, 24, wag * 0.65, 34);
  ctx.stroke();

  ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
  ctx.beginPath();
  ctx.ellipse(-3.5 + wag * 0.25, 23, 2.2, 5.5, 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// =============================================================================
// 2. LEAGUE OF LEGENDS — BLITZCRANK (The Great Steam Golem)
// Riveted golden-brass hull, recessed dark face cavity with piercing cyan eyes,
// steam shoulder exhausts venting vapor on CPU load, static-field lightning crest.
// =============================================================================
export function drawCanonBlitzcrank(m: MascotRenderCtx): void {
  const { ctx, t, speed, eyeOpen, cpu, pulse, pointer, accent } = m;

  // 1. Live steam puffs venting from shoulder pipes
  ctx.save();
  for (const dir of [-1, 1]) {
    for (let p = 0; p < 3; p++) {
      const phase = (t * (0.9 + cpu * 1.2) + p * 0.33 + (dir > 0 ? 0.5 : 0)) % 1;
      const sx = dir * (40 + phase * 14);
      const sy = -18 - phase * 26;
      const sr = 4 + phase * 9;
      ctx.fillStyle = `rgba(226, 232, 240, ${(1 - phase) * (0.28 + cpu * 0.25)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // 2. Massive riveted brass-gold shoulder pauldrons + dark exhaust stacks
  const brassG = ctx.createLinearGradient(-48, -36, 48, 44);
  brassG.addColorStop(0, "#fde047");
  brassG.addColorStop(0.28, "#eab308");
  brassG.addColorStop(0.68, "#b45309");
  brassG.addColorStop(1, "#713f12");

  for (const dir of [-1, 1]) {
    ctx.save();
    // Exhaust pipe behind shoulder
    ctx.fillStyle = "#334155";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(dir > 0 ? 31 : -43, -24, 12, 22, 3);
    ctx.fill();
    ctx.stroke();

    // Heavy domed pauldron
    ctx.fillStyle = brassG;
    ctx.strokeStyle = "#422006";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(dir * 34, 14, 18, 22, dir * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Dark iron shoulder trim + rivets
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(dir * 34, 14, 12, 0, Math.PI * 2);
    ctx.stroke();
    drawRivet(ctx, dir * 34, 2, 1.5);
    drawRivet(ctx, dir * 42, 14, 1.5);
    drawRivet(ctx, dir * 34, 26, 1.5);
    ctx.restore();
  }

  // 3. Central domed torso/head hull (Blitzcrank's iconic integrated barrel-head)
  ctx.save();
  ctx.fillStyle = brassG;
  ctx.strokeStyle = "#422006";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-30, -14);
  ctx.quadraticCurveTo(-32, -44, 0, -46);
  ctx.quadraticCurveTo(32, -44, 30, -14);
  ctx.lineTo(34, 24);
  ctx.quadraticCurveTo(0, 44, -34, 24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Top iron forehead crest & rivets
  ctx.fillStyle = "#334155";
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(-7, -50, 14, 18, 4);
  ctx.fill();
  ctx.stroke();
  drawRivet(ctx, -20, -30, 1.5);
  drawRivet(ctx, 20, -30, 1.5);
  drawRivet(ctx, -26, 20, 1.5);
  drawRivet(ctx, 26, 20, 1.5);

  // 4. Deep recessed dark steel face cavity (Blitzcrank's unmistakable silhouette)
  ctx.fillStyle = "#050912";
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-24, -22, 48, 28, [12, 12, 8, 8]);
  ctx.fill();
  ctx.stroke();

  // Piercing glowing cyan eyes inside the dark recess
  const gx = pointer.x * 4;
  const gy = -pointer.y * 2.5;
  ctx.shadowColor = accent.glow;
  ctx.shadowBlur = 18 + pulse * 14;
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.translate(dir * 11 + gx, -8 + gy);
    ctx.scale(1, Math.max(0.1, eyeOpen));
    const eg = ctx.createRadialGradient(0, 0, 1, 0, 0, 7.5);
    eg.addColorStop(0, "#ffffff");
    eg.addColorStop(0.45, accent.main);
    eg.addColorStop(1, "rgba(14, 165, 233, 0)");
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.shadowBlur = 0;

  // 5. Lower chest furnace/hextech grate glowing with steam-core energy
  ctx.fillStyle = "#0f172a";
  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-16, 12, 32, 18, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = accent.main;
  ctx.shadowColor = accent.glow;
  ctx.shadowBlur = 10 + cpu * 10;
  for (let i = -1; i <= 1; i++) {
    ctx.fillRect(i * 9 - 2.5, 15, 5, 12);
  }

  // Static Field (R) electric arcs on click/high CPU
  if (pulse > 0.2 || cpu > 0.7) {
    ctx.strokeStyle = "#bae6fd";
    ctx.lineWidth = 1.6;
    for (let a = 0; a < 3; a++) {
      const ang = t * 8 * speed + a * 2.1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * 28, Math.sin(ang) * 28);
      ctx.lineTo(Math.cos(ang + 0.3) * 44, Math.sin(ang + 0.3) * 44);
      ctx.lineTo(Math.cos(ang + 0.6) * 34, Math.sin(ang + 0.6) * 34);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// =============================================================================
// 3. WARHAMMER 40K — CANON ADEPTUS MECHANICUS SERVO-SKULL
// True jawless human cranium + lower anti-grav turbine housing, Cog Mechanicus
// forehead emblem, telescoping brass augmetic ocular lens, double purity seal.
// =============================================================================
export function drawCanonServoSkull(m: MascotRenderCtx): void {
  const { ctx, t, speed, eyeOpen, pulse, status, pointer, accent } = m;
  const eyeCol =
    status === "nominal"
      ? { main: "#ef4444", glow: "rgba(239, 68, 68, 0.85)" }
      : { main: accent.main, glow: accent.glow };

  // 1. Lower anti-grav thruster unit + corrugated mechadendrites (canon jawless underside)
  ctx.save();
  // Soft blue-white anti-grav hover glow under turbine
  const ag = ctx.createRadialGradient(0, 42, 2, 0, 42, 22);
  ag.addColorStop(0, "rgba(56, 189, 248, 0.75)");
  ag.addColorStop(1, "rgba(56, 189, 248, 0)");
  ctx.fillStyle = ag;
  ctx.beginPath();
  ctx.ellipse(0, 42, 18, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Swaying corrugated cables + micro-manipulator claw
  for (let i = -1; i <= 1; i++) {
    const sway = Math.sin(t * 2.2 * speed + i * 1.1) * 7.5;
    const ex = i * 15 + sway;
    const ey = i === 0 ? 64 : 56;
    ctx.strokeStyle = i === 0 ? "#475569" : "#1e293b";
    ctx.lineWidth = i === 0 ? 4 : 2.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(i * 11, 28);
    ctx.quadraticCurveTo(i * 17 + sway * 0.5, 45, ex, ey);
    ctx.stroke();

    // Brass wire bands
    ctx.strokeStyle = "#ca8a04";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(i * 13 + sway * 0.35 - 2.5, 44);
    ctx.lineTo(i * 13 + sway * 0.35 + 2.5, 44);
    ctx.stroke();
  }

  // Steel anti-grav collar under maxilla
  ctx.fillStyle = "#1e293b";
  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(-14, 24, 28, 12, 4);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 2. Left vox-antenna + braided cable
  ctx.save();
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-31, -8);
  ctx.lineTo(-42, -50);
  ctx.stroke();
  ctx.strokeStyle = "#b45309";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-34, -20);
  ctx.lineTo(-36, -28);
  ctx.stroke();
  ctx.fillStyle = eyeCol.main;
  ctx.globalAlpha = Math.sin(t * 6.5) > 0 ? 1 : 0.25;
  ctx.shadowColor = eyeCol.glow;
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(-42, -51, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 3. Double Purity Seal parchment ribbons + crimson wax seal
  ctx.save();
  for (let r = 0; r < 2; r++) {
    const fl = Math.sin(t * 3.5 * speed + r * 0.9) * (4.5 + r * 2);
    ctx.fillStyle = r === 0 ? "#ebe2c8" : "#d4cab0";
    ctx.strokeStyle = "#8a7f68";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(28 + r * 3, -3);
    ctx.lineTo(39 + r * 4, 2);
    ctx.quadraticCurveTo(46 + fl, 22, 39 + fl, 42 - r * 6);
    ctx.lineTo(30 + fl * 0.85, 38 - r * 6);
    ctx.quadraticCurveTo(36 + fl * 0.5, 19, 28 + r * 3, -3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (r === 0) {
      ctx.strokeStyle = "rgba(68, 56, 40, 0.55)";
      ctx.lineWidth = 0.8;
      for (let l = 0; l < 6; l++) {
        const ly = 11 + l * 4.2;
        ctx.beginPath();
        ctx.moveTo(33 + fl * (l * 0.13), ly);
        ctx.lineTo(39 + fl * (l * 0.13), ly + 0.8);
        ctx.stroke();
      }
    }
  }
  ctx.fillStyle = "#991b1b";
  ctx.strokeStyle = "#ef4444";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(33, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 4. Anatomically accurate weathered cranium (domed parietal + cheekbones + maxilla)
  ctx.save();
  const boneG = ctx.createRadialGradient(-10, -22, 4, 0, -2, 42);
  boneG.addColorStop(0, "#f2ecdc");
  boneG.addColorStop(0.5, "#c2b9a3");
  boneG.addColorStop(0.84, "#736c5d");
  boneG.addColorStop(1, "#38352e");
  ctx.fillStyle = boneG;
  ctx.strokeStyle = "#292524";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-29, 2);
  ctx.bezierCurveTo(-36, -24, -22, -42, 0, -42);
  ctx.bezierCurveTo(22, -42, 36, -24, 29, 2);
  ctx.lineTo(25, 13);
  ctx.lineTo(17, 17);
  ctx.lineTo(15, 27);
  ctx.lineTo(-15, 27);
  ctx.lineTo(-17, 17);
  ctx.lineTo(-25, 13);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cranial suture cracks & weathering
  ctx.strokeStyle = "rgba(41, 37, 36, 0.45)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-14, -38);
  ctx.lineTo(-9, -26);
  ctx.lineTo(-13, -18);
  ctx.moveTo(-26, -12);
  ctx.lineTo(-18, -9);
  ctx.stroke();

  // Forehead Cog Mechanicus (iconic Warhammer 40k brass cogwheel emblem)
  ctx.save();
  ctx.translate(0, -25);
  ctx.fillStyle = "#b45309";
  ctx.strokeStyle = "#451a03";
  ctx.lineWidth = 0.9;
  for (let k = 0; k < 8; k++) {
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-1.8, -8.5, 3.6, 3.5);
  }
  ctx.beginPath();
  ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Left hollowed orbital socket + nasal cavity + upper maxilla teeth
  ctx.fillStyle = "#090b10";
  ctx.beginPath();
  ctx.ellipse(-13, 1, 9, 8.2, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.lineTo(4.5, 16);
  ctx.lineTo(0, 14);
  ctx.lineTo(-4.5, 16);
  ctx.closePath();
  ctx.fill();

  // Distinct carved upper teeth
  ctx.fillStyle = "#e7e1cf";
  ctx.strokeStyle = "#292524";
  ctx.lineWidth = 1.1;
  for (let x = -11; x <= 7; x += 4.5) {
    ctx.fillRect(x, 19.5, 3.8, 7.5);
    ctx.strokeRect(x, 19.5, 3.8, 7.5);
  }

  // Right riveted steel augmetic plate + telescoping brass ocular lens
  ctx.fillStyle = "#1e293b";
  ctx.strokeStyle = "#b45309";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(4, -22, 24, 34, [4, 12, 6, 4]);
  ctx.fill();
  ctx.stroke();
  drawRivet(ctx, 7, -18, 1.1);
  drawRivet(ctx, 24, -15, 1.1);
  drawRivet(ctx, 7, 8, 1.1);
  drawRivet(ctx, 24, 8, 1.1);

  const gx = pointer.x * 3.5;
  const gy = -pointer.y * 3.0;
  ctx.translate(15, 0);
  // Telescoping brass barrel
  ctx.fillStyle = "#0f172a";
  ctx.strokeStyle = "#eab308";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.scale(1, Math.max(0.14, eyeOpen));
  ctx.shadowColor = eyeCol.glow;
  ctx.shadowBlur = 18 + pulse * 14;
  const lg = ctx.createRadialGradient(gx * 0.5, gy * 0.5, 1, 0, 0, 8.2);
  lg.addColorStop(0, "#ffffff");
  lg.addColorStop(0.4, eyeCol.main);
  lg.addColorStop(1, "#3b0707");
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.arc(0, 0, 8.2, 0, Math.PI * 2);
  ctx.fill();

  // Rotating targeting reticle
  ctx.shadowBlur = 0;
  ctx.rotate(t * 0.9);
  ctx.strokeStyle = "rgba(255,255,255,0.7)";
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(0, 0, 5.2, 0, Math.PI * 2);
  ctx.moveTo(-7.2, 0);
  ctx.lineTo(-3.5, 0);
  ctx.moveTo(3.5, 0);
  ctx.lineTo(7.2, 0);
  ctx.stroke();
  ctx.restore();
}

// =============================================================================
// 4. WARHAMMER 40K — PRIMARIS SPACE MARINE Mk X HELMET (Ultramarine)
// Iconic cobalt ceramite dome, central crest, angry crimson lenses, triangular
// vox-grille faceplate with vertical vents, twin side breather tubes & skull stud.
// =============================================================================
export function drawCanonSpaceMarine(m: MascotRenderCtx): void {
  const { ctx, eyeOpen, pulse, pointer } = m;

  const cobaltG = ctx.createRadialGradient(-14, -22, 6, 0, 2, 52);
  cobaltG.addColorStop(0, "#3b82f6");
  cobaltG.addColorStop(0.42, "#1d4ed8");
  cobaltG.addColorStop(0.78, "#1e3a8a");
  cobaltG.addColorStop(1, "#0f172a");

  // 1. Side ear-comm pods & armored neck gorget
  ctx.save();
  ctx.fillStyle = "#1e293b";
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(-24, 28, 48, 16, 6);
  ctx.fill();
  ctx.stroke();

  for (const dir of [-1, 1]) {
    ctx.fillStyle = cobaltG;
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(dir > 0 ? 32 : -44, -14, 12, 26, 4);
    ctx.fill();
    ctx.stroke();
    // Brass circular ear sensor
    ctx.fillStyle = "#334155";
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(dir * 38, -2, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 2. Main Mk X Tacticus ceramite dome
  ctx.fillStyle = cobaltG;
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-36, -6);
  ctx.bezierCurveTo(-38, -36, -22, -48, 0, -48);
  ctx.bezierCurveTo(22, -48, 38, -36, 36, -6);
  ctx.lineTo(38, 16);
  ctx.lineTo(24, 34);
  ctx.lineTo(-24, 34);
  ctx.lineTo(-38, 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Central raised Mk X helmet crest
  ctx.fillStyle = "#1e40af";
  ctx.strokeStyle = "#60a5fa";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-7, -48);
  ctx.lineTo(7, -48);
  ctx.lineTo(5, -24);
  ctx.lineTo(-5, -24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden Imperial skull forehead badge (Ultramarines veteran/sergeant mark)
  ctx.fillStyle = "#facc15";
  ctx.beginPath();
  ctx.arc(0, -31, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-2.5, -28, 5, 3);
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(-2.2, -32, 1.5, 1.5);
  ctx.fillRect(0.8, -32, 1.5, 1.5);

  // 3. Heavy sculpted brow ridge overhanging angry crimson lenses
  ctx.fillStyle = "#1d4ed8";
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-36, -12);
  ctx.lineTo(0, -4);
  ctx.lineTo(36, -12);
  ctx.lineTo(34, -20);
  ctx.lineTo(0, -14);
  ctx.lineTo(-34, -20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Iconic aggressive slanted crimson eye lenses
  const gx = pointer.x * 2.5;
  const gy = -pointer.y * 1.8;
  for (const dir of [-1, 1]) {
    ctx.save();
    // Recessed black eye socket
    ctx.fillStyle = "#05070c";
    ctx.beginPath();
    ctx.moveTo(dir * 5, -4);
    ctx.lineTo(dir * 30, -10);
    ctx.lineTo(dir * 27, 2);
    ctx.lineTo(dir * 7, 3);
    ctx.closePath();
    ctx.fill();

    // Glowing red ocular lens
    ctx.shadowColor = "rgba(239, 68, 68, 0.9)";
    ctx.shadowBlur = 14 + pulse * 14;
    ctx.fillStyle = "#ef4444";
    ctx.translate(gx * 0.4, gy * 0.3);
    ctx.scale(1, Math.max(0.15, eyeOpen));
    ctx.beginPath();
    ctx.moveTo(dir * 7, -2.5);
    ctx.lineTo(dir * 27, -7.5);
    ctx.lineTo(dir * 24, 0.5);
    ctx.lineTo(dir * 8.5, 1.5);
    ctx.closePath();
    ctx.fill();

    // Specular lens glint
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#fecaca";
    ctx.beginPath();
    ctx.moveTo(dir * 11, -3);
    ctx.lineTo(dir * 21, -5.5);
    ctx.lineTo(dir * 19, -3);
    ctx.lineTo(dir * 11, -1.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 4. Iconic Mk X triangular vox-grille faceplate + side breather pipes
  // Side ribbed breather hoses
  for (const dir of [-1, 1]) {
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 6.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(dir * 34, 12);
    ctx.quadraticCurveTo(dir * 28, 28, dir * 14, 30);
    ctx.stroke();

    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.2;
    for (let k = 0; k < 4; k++) {
      const hx = dir * (31 - k * 4.5);
      const hy = 16 + k * 3.8;
      ctx.beginPath();
      ctx.moveTo(hx - dir * 2, hy - 2.5);
      ctx.lineTo(hx + dir * 2, hy + 2.5);
      ctx.stroke();
    }
  }

  // Central trapezoidal vox-grille snout
  ctx.fillStyle = "#1e3a8a";
  ctx.strokeStyle = "#60a5fa";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-11, 6);
  ctx.lineTo(11, 6);
  ctx.lineTo(22, 32);
  ctx.lineTo(-22, 32);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dark steel vox-grille recess + 5 vertical respirator slits
  ctx.fillStyle = "#090d16";
  ctx.beginPath();
  ctx.moveTo(-8, 12);
  ctx.lineTo(8, 12);
  ctx.lineTo(15, 29);
  ctx.lineTo(-15, 29);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 2;
  for (let s = -2; s <= 2; s++) {
    ctx.beginPath();
    ctx.moveTo(s * 4.5, 14);
    ctx.lineTo(s * 5.8, 27);
    ctx.stroke();
  }

  // Metallic battle scratches on left brow
  ctx.strokeStyle = "rgba(226, 232, 240, 0.55)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-22, -26);
  ctx.lineTo(-14, -18);
  ctx.moveTo(-18, -28);
  ctx.lineTo(-12, -22);
  ctx.stroke();
  ctx.restore();
}

// =============================================================================
// 5. MINECRAFT — CANON PIXEL-EXACT ALLAY (8x8 Voxel Texture + Isometric Depth)
// =============================================================================
const ALLAY_FACE_GRID = [
  "LLLLLLLL",
  "LBBBBBBL",
  "LBMMMMBL",
  "LMDDDDML",
  "LMWDWDML",
  "LMWDWDML",
  "LMCWWCML",
  "LDDDDDDL",
];

const ALLAY_PALETTE: Record<string, string> = {
  L: "#a5f3fc",
  B: "#67e8f9",
  M: "#22d3ee",
  D: "#0891b2",
  C: "#38bdf8",
  W: "#ffffff",
};

export function drawCanonAllay(m: MascotRenderCtx): void {
  const { ctx, t, speed, eyeOpen, cpu, pulse, pointer, accent } = m;
  const flap = Math.sin(t * (10 + cpu * 9)) * 0.52;

  // Floating pixel musical notes
  ctx.save();
  ctx.shadowColor = accent.glow;
  ctx.shadowBlur = 8;
  for (let i = 0; i < 4; i++) {
    const a = t * 1.4 + i * 1.57;
    const sx = Math.round(Math.cos(a) * 52);
    const sy = Math.round(Math.sin(a * 1.3) * 28 - 4);
    ctx.fillStyle = i % 2 === 0 ? "#4ade80" : "#67e8f9";
    ctx.fillRect(sx, sy, 4, 4);
    ctx.fillRect(sx + 3, sy - 6, 2, 7);
    ctx.fillRect(sx + 5, sy - 6, 3, 2);
  }
  ctx.restore();

  // Translucent pixel-stepped Allay wings
  for (const dir of [-1, 1]) {
    ctx.save();
    ctx.translate(dir * 14, 6);
    ctx.rotate(dir * (0.18 + flap));
    ctx.fillStyle = "rgba(103, 232, 249, 0.45)";
    ctx.strokeStyle = "#a5f3fc";
    ctx.lineWidth = 1.4;
    const wx = dir > 0 ? 0 : -34;
    ctx.fillRect(wx, -14, 34, 16);
    ctx.strokeRect(wx, -14, 34, 16);
    ctx.fillStyle = "rgba(224, 242, 254, 0.55)";
    ctx.fillRect(dir > 0 ? 4 : -24, -10, 20, 6);
    ctx.fillRect(dir > 0 ? 2 : -18, 2, 16, 8);
    ctx.restore();
  }

  // Pixelated tapered tunic body + arms
  ctx.save();
  ctx.shadowColor = "rgba(34, 211, 238, 0.72)";
  ctx.shadowBlur = 18 + pulse * 10;
  ctx.fillStyle = "#0e7490";
  ctx.fillRect(-12, 14, 24, 26);
  ctx.fillStyle = "#06b6d4";
  ctx.fillRect(-12, 14, 18, 22);
  ctx.fillStyle = "#67e8f9";
  ctx.fillRect(-8, 16, 10, 12);

  const armBob = Math.round(Math.sin(t * 4 * speed) * 2);
  ctx.fillStyle = "#67e8f9";
  ctx.fillRect(-20, 14 + armBob, 8, 16);
  ctx.fillStyle = "#0891b2";
  ctx.fillRect(12, 14 - armBob, 8, 16);

  // 3D Isometric Voxel Head (Top + Side + 8x8 Pixel Face)
  const px = 5.5;
  const x0 = -22;
  const y0 = -30;
  const size = px * 8;

  // Top isometric face
  ctx.fillStyle = "#cffafe";
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x0 + 8, y0 - 8);
  ctx.lineTo(x0 + size + 8, y0 - 8);
  ctx.lineTo(x0 + size, y0);
  ctx.closePath();
  ctx.fill();

  // Right isometric depth face
  ctx.fillStyle = "#0e7490";
  ctx.beginPath();
  ctx.moveTo(x0 + size, y0);
  ctx.lineTo(x0 + size + 8, y0 - 8);
  ctx.lineTo(x0 + size + 8, y0 + size - 8);
  ctx.lineTo(x0 + size, y0 + size);
  ctx.closePath();
  ctx.fill();

  // 8x8 Front pixel texture
  drawPixelGrid(ctx, ALLAY_FACE_GRID, ALLAY_PALETTE, x0, y0, px);

  // Dynamic cursor-tracking glowing white Minecraft eyes over the face
  const gx = Math.round(pointer.x * 2.5);
  const gy = Math.round(-pointer.y * 2);
  const eh = Math.max(2, Math.round(px * 2.4 * eyeOpen));
  ctx.shadowColor = "#ffffff";
  ctx.shadowBlur = 12;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x0 + px * 2 + gx, y0 + px * 4 + gy, px, eh);
  ctx.fillRect(x0 + px * 5 + gx, y0 + px * 4 + gy, px, eh);
  ctx.restore();
}

// =============================================================================
// 6. MINECRAFT — CANON CREEPER (Exact 8x8 Pixel Texture + Charged Creeper Aura!)
// =============================================================================
const CREEPER_GRID = [
  "GDMLGLDG",
  "MLGDDMLG",
  "GKKLGKKD",
  "DKKMGKKL",
  "LDMKKGDM",
  "GLKKKKMG",
  "DMKKKKLD",
  "LGKMDKGL",
];

const CREEPER_PALETTE: Record<string, string> = {
  G: "#43a047",
  L: "#66bb6a",
  M: "#81c784",
  D: "#2e7d32",
  K: "#090d0a",
};

export function drawCanonCreeper(m: MascotRenderCtx): void {
  const { ctx, t, cpu, pulse, status, pointer } = m;
  const charged = status === "critical" || cpu > 0.72 || pulse > 0.45;
  const fuseFlash = charged ? Math.sin(t * 26) > 0.25 : false;
  const swell = charged ? 1 + Math.abs(Math.sin(t * 14)) * 0.08 : 1;

  ctx.save();
  ctx.scale(swell, swell);

  // Charged Creeper crackling cyan aura (canon Minecraft lightning armor!)
  if (charged) {
    ctx.save();
    ctx.strokeStyle = "rgba(56, 189, 248, 0.85)";
    ctx.shadowColor = "rgba(56, 189, 248, 0.9)";
    ctx.shadowBlur = 16;
    ctx.lineWidth = 2.2;
    ctx.strokeRect(-33, -38, 66, 70);
    // Animated lightning crackles
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = t * 9 + i * 1.57;
      const lx = Math.cos(a) * 32;
      const ly = Math.sin(a) * 32;
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + Math.sin(t * 20 + i) * 8, ly - 10);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Pixelated upper torso under head
  ctx.fillStyle = "#2e7d32";
  ctx.fillRect(-15, 22, 30, 22);
  ctx.fillStyle = "#43a047";
  ctx.fillRect(-15, 22, 22, 18);
  ctx.fillStyle = "#1b5e20";
  ctx.fillRect(7, 22, 8, 22);

  // 3D Isometric 8x8 Creeper Head
  const px = 6.5;
  const size = px * 8;
  const x0 = -size / 2 - 3 + pointer.x * 2;
  const y0 = -size / 2 - 4 - pointer.y * 2;

  // Top isometric face (lighter green mottled)
  ctx.fillStyle = fuseFlash ? "#f8fafc" : "#81c784";
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x0 + 10, y0 - 10);
  ctx.lineTo(x0 + size + 10, y0 - 10);
  ctx.lineTo(x0 + size, y0);
  ctx.closePath();
  ctx.fill();

  // Right isometric depth face (darker green)
  ctx.fillStyle = fuseFlash ? "#cbd5e1" : "#1b5e20";
  ctx.beginPath();
  ctx.moveTo(x0 + size, y0);
  ctx.lineTo(x0 + size + 10, y0 - 10);
  ctx.lineTo(x0 + size + 10, y0 + size - 10);
  ctx.lineTo(x0 + size, y0 + size);
  ctx.closePath();
  ctx.fill();

  // Exact 8x8 Creeper face matrix
  if (fuseFlash) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x0, y0, size, size);
  } else {
    drawPixelGrid(ctx, CREEPER_GRID, CREEPER_PALETTE, x0, y0, px);
  }

  // Subtle voxel bevel outline
  ctx.strokeStyle = "rgba(15, 23, 42, 0.55)";
  ctx.lineWidth = 1.2;
  ctx.strokeRect(x0, y0, size, size);
  ctx.restore();
}

// =============================================================================
// 7. WARFRAME — CANON CEPHALON ORDIS
// Faceted blue diamond-crystal hologram with canon diagonal fracture crack,
// pulsing voice waveform core, and red "malfunction" horizontal glitch state!
// =============================================================================
export function drawCanonOrdis(m: MascotRenderCtx): void {
  const { ctx, t, speed, eyeOpen, cpu, pulse, status, pointer } = m;
  const glitching = status === "critical" || pulse > 0.35;
  const mainCol = glitching ? "#f43f5e" : "#38bdf8";
  const glowCol = glitching ? "rgba(244, 63, 94, 0.85)" : "rgba(56, 189, 248, 0.82)";
  const jitter = glitching ? Math.sin(t * 58) * 4.5 : Math.sin(t * 2.0) * 0.7;

  // 1. Subtle Orokin gold & ivory orbital brackets
  ctx.save();
  ctx.rotate(t * 0.38 * speed);
  ctx.strokeStyle = "#eab308";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, 52, -0.65, 0.65);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 52, Math.PI - 0.65, Math.PI + 0.65);
  ctx.stroke();
  ctx.strokeStyle = "rgba(248, 250, 252, 0.7)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, 46, 0.9, 2.2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 46, -2.2, -0.9);
  ctx.stroke();
  ctx.restore();

  // 2. Main faceted Cephalon crystal body (canon Warframe Ordis silhouette)
  ctx.save();
  ctx.rotate(Math.sin(t * 0.85) * 0.05 + pointer.x * 0.14);
  ctx.shadowColor = glowCol;
  ctx.shadowBlur = 20 + pulse * 14;

  const baseG = ctx.createLinearGradient(-34, -36, 34, 36);
  baseG.addColorStop(0, glitching ? "rgba(253, 164, 175, 0.9)" : "rgba(186, 230, 253, 0.9)");
  baseG.addColorStop(0.5, glitching ? "rgba(225, 29, 72, 0.72)" : "rgba(14, 165, 233, 0.72)");
  baseG.addColorStop(1, glitching ? "rgba(76, 5, 25, 0.9)" : "rgba(7, 46, 78, 0.92)");

  // Main notched crystalline hexagon-diamond
  ctx.fillStyle = baseG;
  ctx.strokeStyle = "#e0f2fe";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, -39);
  ctx.lineTo(13, -30);
  ctx.lineTo(5, -7);
  ctx.lineTo(31, -4);
  ctx.lineTo(34, 12);
  ctx.lineTo(0, 39);
  ctx.lineTo(-34, 12);
  ctx.lineTo(-30, -18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Internal triangular polygon facets (Ordis's signature low-poly crystal structure)
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(224, 242, 254, 0.38)";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(0, -39);
  ctx.lineTo(-14, 2);
  ctx.lineTo(0, 39);
  ctx.moveTo(-30, -18);
  ctx.lineTo(-14, 2);
  ctx.lineTo(-34, 12);
  ctx.moveTo(-14, 2);
  ctx.lineTo(5, -7);
  ctx.lineTo(14, 14);
  ctx.lineTo(0, 39);
  ctx.moveTo(14, 14);
  ctx.lineTo(34, 12);
  ctx.stroke();

  // Detached fractured upper-right shard (vibrates & splits with RGB glitch!)
  ctx.save();
  ctx.translate(5 + jitter, -5 - Math.abs(jitter) * 0.45);
  ctx.fillStyle = mainCol;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(15, -31);
  ctx.lineTo(33, -18);
  ctx.lineTo(33, -6);
  ctx.lineTo(8, -9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Horizontal holographic scanlines / glitch bars
  if (glitching) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
    ctx.fillRect(-38, -8 + Math.sin(t * 40) * 14, 76, 3);
    ctx.fillRect(-34, 12 - Math.cos(t * 35) * 12, 68, 2);
  }

  // Luminous pulsing Cephalon voice-iris in center
  const gx = pointer.x * 4;
  const gy = -pointer.y * 4;
  const vScale = 1 + Math.sin(t * (7 + cpu * 10)) * 0.16 + pulse * 0.25;
  ctx.translate(gx, gy);
  ctx.scale(vScale, vScale * Math.max(0.25, eyeOpen));
  ctx.shadowColor = "#ffffff";
  ctx.shadowBlur = 16;
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.stroke();

  // 5 reactive voice bars
  ctx.fillStyle = "#ffffff";
  for (let b = -2; b <= 2; b++) {
    const bh = 4 + Math.abs(Math.sin(t * (8 + cpu * 9) + b * 1.1)) * (10 - Math.abs(b) * 2.2);
    ctx.fillRect(b * 3.8 - 1.1, -bh / 2, 2.2, bh);
  }
  ctx.restore();
}

// =============================================================================
// 8. WARFRAME — CANON EXCALIBUR UMBRA HELMET
// Iconic eyeless biomechanical Warframe faceplate, sweeping central forehead horn,
// gold Orokin Umbra trim, dark obsidian carbon jaw, glowing cyan Void channels.
// =============================================================================
export function drawCanonExcalibur(m: MascotRenderCtx): void {
  const { ctx, t, speed, cpu, pulse, pointer, accent } = m;

  ctx.save();
  ctx.rotate(pointer.x * 0.08);

  // 1. Subtle Exalted Blade Void energy aura behind helmet
  const aura = ctx.createRadialGradient(0, 0, 8, 0, 0, 56);
  aura.addColorStop(0, accent.glow);
  aura.addColorStop(1, "rgba(56, 189, 248, 0)");
  ctx.globalAlpha = 0.45 + cpu * 0.3 + pulse * 0.3;
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  // 2. Sculpted Orokin gold side fins / neck scarf collar (Umbra signature)
  for (const dir of [-1, 1]) {
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#eab308";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(dir * 26, -10);
    ctx.quadraticCurveTo(dir * 42, -2, dir * 36, 20);
    ctx.lineTo(dir * 20, 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 3. Main organic biomechanical helmet shell (sleek tapered obsidian-ivory profile)
  const shellG = ctx.createLinearGradient(-30, -40, 30, 44);
  shellG.addColorStop(0, "#cbd5e1");
  shellG.addColorStop(0.28, "#64748b");
  shellG.addColorStop(0.62, "#1e293b");
  shellG.addColorStop(1, "#090d16");
  ctx.fillStyle = shellG;
  ctx.strokeStyle = "#475569";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, -42);
  ctx.bezierCurveTo(26, -38, 34, -14, 28, 12);
  ctx.bezierCurveTo(24, 30, 10, 44, 0, 46);
  ctx.bezierCurveTo(-10, 44, -24, 30, -28, 12);
  ctx.bezierCurveTo(-34, -14, -26, -38, 0, -42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dark obsidian face-plates & sculpted biomechanical cheek channels (eyeless Warframe aesthetic)
  ctx.fillStyle = "#0f172a";
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.bezierCurveTo(18, -16, 24, 2, 18, 22);
  ctx.lineTo(0, 38);
  ctx.lineTo(-18, 22);
  ctx.bezierCurveTo(-24, 2, -18, -16, 0, -22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing cyan Void energy channels running along the eyeless visor seams
  const energyPulse = 0.72 + Math.sin(t * 3.5 * speed) * 0.28;
  ctx.save();
  ctx.strokeStyle = accent.main;
  ctx.shadowColor = accent.glow;
  ctx.shadowBlur = 12 + pulse * 12;
  ctx.globalAlpha = energyPulse;
  ctx.lineWidth = 2.0;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dir * 5, -14);
    ctx.quadraticCurveTo(dir * 19, -4, dir * 15, 16);
    ctx.stroke();

    // Lower cheek glowing micro-nodes
    ctx.fillStyle = accent.bright;
    ctx.beginPath();
    ctx.arc(dir * 11, 23, 1.8, 0, Math.PI * 2);
    ctx.arc(dir * 7, 29, 1.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 4. Iconic Excalibur sweeping central horn-crest with Umbra gold filigree
  ctx.save();
  const hornG = ctx.createLinearGradient(0, -58, 0, 12);
  hornG.addColorStop(0, "#fef08a");
  hornG.addColorStop(0.32, "#eab308");
  hornG.addColorStop(0.65, "#e2e8f0");
  hornG.addColorStop(1, "#334155");
  ctx.fillStyle = hornG;
  ctx.strokeStyle = "#713f12";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(0, -56);
  ctx.bezierCurveTo(7, -40, 8, -16, 4.5, 12);
  ctx.lineTo(0, 22);
  ctx.lineTo(-4.5, 12);
  ctx.bezierCurveTo(-8, -16, -7, -40, 0, -56);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing Void energy seam down the center of the horn
  ctx.strokeStyle = accent.bright;
  ctx.shadowColor = accent.glow;
  ctx.shadowBlur = 10;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, -44);
  ctx.lineTo(0, 14);
  ctx.stroke();

  // Umbra golden brow crescent wings framing the horn
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#eab308";
  ctx.lineWidth = 2.4;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(dir * 5, -24);
    ctx.quadraticCurveTo(dir * 22, -30, dir * 29, -14);
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}
