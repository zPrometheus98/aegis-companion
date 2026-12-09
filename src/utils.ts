// Pure formatting, sanitization, timer parsing, and SVG sparkline utilities

export function esc(s: string | null | undefined): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function fmtSpeed(kbps: number): string {
  if (!Number.isFinite(kbps) || kbps < 0) return "0.0 KB/s";
  if (kbps >= 1024) return `${(kbps / 1024).toFixed(2)} MB/s`;
  return `${kbps.toFixed(1)} KB/s`;
}

export function fmtUptime(secs: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(secs) ? secs : 0));
  const d = Math.floor(safe / 86400);
  const h = Math.floor((safe % 86400) / 3600);
  const m = Math.floor((safe % 3600) / 60);
  if (d > 0) return `${d}d ${h}h`;
  return `${h}h ${m}m`;
}

export function fmtBytesMb(bytes: number | null): string {
  if (!bytes || !Number.isFinite(bytes)) return "";
  return ` (${(bytes / (1024 * 1024)).toFixed(1)} MB)`;
}

export function parseDurationSecs(raw: string): number | null {
  const m = raw.trim().toLowerCase().match(/^(\d+)\s*([smh]?)$/);
  if (!m) return null;
  const n = Number(m[1]);
  if (!Number.isFinite(n) || n <= 0) return null;
  if (m[2] === "h") return n * 3600;
  if (m[2] === "s") return n;
  return n * 60;
}

export function fmtCountdown(secs: number): string {
  const s = Math.max(0, Math.ceil(secs));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  return h > 0
    ? `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`
    : `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export function renderSparkline(
  data: number[],
  maxVal: number,
  strokeVar = "var(--action-primary)"
): string {
  if (data.length < 2) return "";
  const w = 120;
  const h = 24;
  const denom = Math.max(1, maxVal);
  const pts = data
    .map((v, i) => {
      const x = ((i / (data.length - 1)) * w).toFixed(1);
      const y = (h - Math.min(1, Math.max(0, v / denom)) * (h - 3) - 1.5).toFixed(1);
      return `${x},${y}`;
    })
    .join(" ");
  return `<svg class="sparkline-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><polyline fill="none" stroke="${strokeVar}" stroke-width="1.6" stroke-linejoin="round" points="${pts}"/></svg>`;
}
