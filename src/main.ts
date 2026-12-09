import "./styles/main.css";
import { api, isTauriRuntime, winApi } from "./api";
import { CORE_VARIANTS, HD_MASCOT_ASSETS, MASCOT_VARIANTS, THEMES } from "./catalog";
import { icons } from "./icons";
import { tr } from "./i18n";
import { pickMascotAlertQuote, pickMascotQuote, registerCustomPacks, type AlertQuoteKind } from "./quotes";
import { CompanionRenderer } from "./renderer/coreRenderer";
import { MascotCanvasRenderer } from "./renderer/mascotRenderer";
import { LiveAudioReactor, playSfx } from "./sfx";
import { DEFAULT_CONFIG, store, type ActiveTab, type DevOpsSubTab } from "./store";
import {
  esc,
  fmtBytesMb,
  fmtCountdown,
  fmtSpeed,
  fmtUptime,
  parseDurationSecs,
  renderSparkline,
} from "./utils";
import { playMascotSynthVoice, playMascotVoice, stopMascotVoice } from "./voice";
import type { CoreVariant, MascotVariant, ThemeId, VisualMode } from "./types";

let renderer: CompanionRenderer | null = null;
let mascotRenderer: MascotCanvasRenderer | null = null;
const audioReactor = new LiveAudioReactor((level) => {
  renderer?.triggerPulse(level * 0.85);
  mascotRenderer?.triggerPulse(level * 0.85);
});
let toastTimer = 0;
let quoteTimer = 0;
let quoteAutoTimer = 0;
let lastStatusLevel: string = "nominal";

const cpuHistory: number[] = [];
const memHistory: number[] = [];
const netHistory: number[] = [];

interface FocusTimerState {
  label: string;
  totalSecs: number;
  endAt: number;
}
let focusTimer: FocusTimerState | null = null;
let focusTickInterval = 0;

function updateTimerVisual(): void {
  const ring = document.getElementById("timer-ring") as HTMLElement | null;
  const arc = document.getElementById("timer-arc") as SVGCircleElement | null;
  const pill = document.getElementById("timer-pill") as HTMLElement | null;
  if (!ring || !arc || !pill) return;

  if (!focusTimer) {
    ring.style.display = "none";
    pill.classList.remove("active");
    return;
  }

  const remaining = (focusTimer.endAt - Date.now()) / 1000;
  if (remaining <= 0) {
    const doneLabel = focusTimer.label;
    focusTimer = null;
    window.clearInterval(focusTickInterval);
    ring.style.display = "none";
    pill.classList.remove("active");
    renderer?.triggerPulse(1.0);
    mascotRenderer?.triggerPulse(1.0);
    playSfx("alert", store.config.sfx_enabled);
    triggerMascotAlert("timer_done");
    showToast(`Timer complete: ${doneLabel}`);
    void api.notifyDesktop("Aegis Focus Timer", `${doneLabel} finished!`, "normal");
    return;
  }

  const ratio = Math.max(0, Math.min(1, remaining / focusTimer.totalSecs));
  const circ = 2 * Math.PI * 92;
  arc.style.strokeDasharray = `${circ}`;
  arc.style.strokeDashoffset = `${circ * (1 - ratio)}`;
  ring.style.display = "block";
  pill.classList.add("active");
  pill.textContent = `${focusTimer.label} ${fmtCountdown(remaining)}`;
}

function startFocusTimer(secs: number, label: string): void {
  focusTimer = {
    label: label || "Focus",
    totalSecs: secs,
    endAt: Date.now() + secs * 1000,
  };
  window.clearInterval(focusTickInterval);
  updateTimerVisual();
  focusTickInterval = window.setInterval(updateTimerVisual, 500);
}

function stopFocusTimer(): void {
  focusTimer = null;
  window.clearInterval(focusTickInterval);
  updateTimerVisual();
}

function showToast(msg: string): void {
  store.toast = msg;
  renderOverlayParts();
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    store.toast = null;
    renderOverlayParts();
  }, 3200);
}

function setMascotSpeaking(speaking: boolean): void {
  const layer = document.getElementById("mascot-layer");
  if (layer) layer.classList.toggle("speaking", speaking);
}

function hideQuote(): void {
  const el = document.getElementById("speech-bubble");
  if (el) el.classList.remove("visible");
  window.clearTimeout(quoteTimer);
  stopMascotVoice();
  setMascotSpeaking(false);
}

function triggerMascotQuote(trigger: "idle" | "click", force = false): void {
  if (!store.config.quotes_enabled && !force) return;
  if (store.config.visual_mode !== "mascot" && !force) return;
  const el = document.getElementById("speech-bubble");
  if (!el) return;

  const status = store.telemetry?.status_level ?? "nominal";
  const quote = pickMascotQuote(
    store.config.mascot_variant,
    trigger,
    status,
    store.config.language ?? "en"
  );
  if (!quote?.text) return;

  el.textContent = quote.text;
  el.classList.add("visible");
  window.clearTimeout(quoteTimer);
  const baseDuration = Math.min(11000, Math.max(4600, quote.text.length * 70));

  const shouldSpeak =
    (store.config.voice_enabled ?? true) &&
    (trigger === "click" || status === "critical" || Boolean(store.config.voice_on_idle));

  if (shouldSpeak && !document.hidden) {
    const vol = store.config.voice_volume ?? 0.75;
    const onSpeak = (speaking: boolean) => {
      setMascotSpeaking(speaking);
      if (!speaking) {
        window.clearTimeout(quoteTimer);
        quoteTimer = window.setTimeout(() => {
          el.classList.remove("visible");
        }, 1600);
      }
    };
    if (quote.audio) {
      playMascotVoice(quote.audio, vol, onSpeak);
      // Safety fallback timeout in case audio doesn't fire onended
      quoteTimer = window.setTimeout(() => {
        el.classList.remove("visible");
        setMascotSpeaking(false);
      }, 14000);
      return;
    } else {
      playMascotSynthVoice(
        store.config.mascot_variant,
        status === "critical" ? "alert" : trigger,
        vol,
        onSpeak
      );
    }
  }

  quoteTimer = window.setTimeout(() => {
    el.classList.remove("visible");
  }, baseDuration);
}

const lastAlertSpokenAt = new Map<AlertQuoteKind, number>();
const lastCriticalMonitoringKeys = new Set<string>();

function triggerMascotAlert(kind: AlertQuoteKind): void {
  const now = Date.now();
  const cooldownMs = kind === "timer_done" ? 2000 : 20_000;
  const prevAt = lastAlertSpokenAt.get(kind) ?? 0;
  if (now - prevAt < cooldownMs) return;
  lastAlertSpokenAt.set(kind, now);

  const variant = store.config.mascot_variant;
  const lang = store.config.language ?? "en";
  const quote = pickMascotAlertQuote(variant, kind, lang);
  if (!quote?.text) return;

  const el = document.getElementById("speech-bubble");
  const showBubble = Boolean(el) && store.config.quotes_enabled && store.config.visual_mode === "mascot";
  const baseDuration = Math.min(11000, Math.max(4600, quote.text.length * 70));
  if (showBubble && el) {
    el.textContent = quote.text;
    el.classList.add("visible");
    window.clearTimeout(quoteTimer);
  }

  const shouldSpeak =
    (store.config.voice_enabled ?? true) && (store.config.voice_alerts_enabled ?? true);

  if (shouldSpeak) {
    const vol = store.config.voice_volume ?? 0.75;
    const onSpeak = (speaking: boolean) => {
      setMascotSpeaking(speaking);
      if (!speaking && showBubble && el) {
        window.clearTimeout(quoteTimer);
        quoteTimer = window.setTimeout(() => {
          el.classList.remove("visible");
        }, 1600);
      }
    };
    if (quote.audio) {
      playMascotVoice(quote.audio, vol, onSpeak);
      if (showBubble && el) {
        quoteTimer = window.setTimeout(() => {
          el.classList.remove("visible");
          setMascotSpeaking(false);
        }, 14000);
      }
      return;
    } else {
      playMascotSynthVoice(variant, "alert", vol, onSpeak);
    }
  }

  if (showBubble && el) {
    quoteTimer = window.setTimeout(() => {
      el.classList.remove("visible");
    }, baseDuration);
  }
}

function scheduleAmbientQuote(): void {
  window.clearTimeout(quoteAutoTimer);
  const delay = 30000 + Math.floor(Math.random() * 25000);
  quoteAutoTimer = window.setTimeout(() => {
    if (!document.hidden && store.config.quotes_enabled && store.config.visual_mode === "mascot") {
      triggerMascotQuote("idle");
    }
    scheduleAmbientQuote();
  }, delay);
}

async function toggleQuotes(): Promise<void> {
  store.config.quotes_enabled = !store.config.quotes_enabled;
  const btn = document.getElementById("btn-quotes");
  if (btn) btn.setAttribute("aria-pressed", String(store.config.quotes_enabled));
  if (!store.config.quotes_enabled) {
    hideQuote();
  } else if (store.config.visual_mode === "mascot") {
    triggerMascotQuote("click", true);
  }
  await persistConfig();
}

async function persistConfig(): Promise<void> {
  if (!isTauriRuntime()) return;
  try {
    const saved = await api.updateConfig(store.config);
    store.config = { ...DEFAULT_CONFIG, ...saved };
  } catch (err) {
    showToast(`Config save failed: ${String(err)}`);
  }
}

function allCoreVariants(): { id: CoreVariant; label: string }[] {
  const custom = store.customVisuals
    .filter((v) => v.kind === "core")
    .map((v) => ({ id: v.id as CoreVariant, label: v.label }));
  return [...CORE_VARIANTS, ...custom];
}

function allMascotVariants(): { id: MascotVariant; label: string }[] {
  const custom = store.customVisuals
    .filter((v) => v.kind === "mascot")
    .map((v) => ({ id: v.id as MascotVariant, label: v.label }));
  return [...MASCOT_VARIANTS, ...custom];
}

function currentVariantLabel(): string {
  if (store.config.visual_mode === "core") {
    return allCoreVariants().find((v) => v.id === store.config.core_variant)?.label ?? "Aegis";
  }
  return allMascotVariants().find((v) => v.id === store.config.mascot_variant)?.label ?? "Owl";
}

function resolveHdMascotAsset(variant: MascotVariant): string | null {
  const custom = store.customVisuals.find((v) => v.kind === "mascot" && v.id === variant);
  if (custom) return custom.data_url;
  const asset = HD_MASCOT_ASSETS[variant];
  if (!asset) return null;
  if (variant === "owl") return asset;
  return store.config.mascot_hd_skins !== false ? asset : null;
}

function resolveCustomCoreTexture(variant: CoreVariant): string | null {
  const custom = store.customVisuals.find((v) => v.kind === "core" && v.id === variant);
  return custom ? custom.data_url : null;
}

function syncVisualUI(): void {
  const stage = document.getElementById("stage");
  if (stage) stage.dataset.mode = store.config.visual_mode;
  const hdAsset = resolveHdMascotAsset(store.config.mascot_variant);
  const customMascot = store.customVisuals.find(
    (v) => v.kind === "mascot" && v.id === store.config.mascot_variant
  );
  const mascotLayer = document.getElementById("mascot-layer");
  if (mascotLayer) {
    mascotLayer.dataset.mascot = store.config.mascot_variant;
    mascotLayer.dataset.render = hdAsset ? "hd" : "canvas";
    if (customMascot) {
      mascotLayer.dataset.anim = customMascot.animation || "float";
    } else {
      delete mascotLayer.dataset.anim;
    }
  }
  const mascotImg = document.getElementById("mascot-img") as HTMLImageElement | null;
  if (mascotImg && hdAsset && mascotImg.getAttribute("src") !== hdAsset) {
    mascotImg.setAttribute("src", hdAsset);
  }
  const vLabel = document.getElementById("variant-label");
  if (vLabel) vLabel.textContent = currentVariantLabel();

  document.querySelectorAll<HTMLButtonElement>("[data-mode-btn]").forEach((b) => {
    b.setAttribute("aria-pressed", String(b.dataset.modeBtn === store.config.visual_mode));
  });

  renderer?.setMode(store.config.visual_mode);
  renderer?.setVariant(store.config.core_variant);
  renderer?.setCoreTexture(resolveCustomCoreTexture(store.config.core_variant));
  mascotRenderer?.setVariant(store.config.mascot_variant);
  mascotRenderer?.setActive(store.config.visual_mode === "mascot" && !hdAsset);
}

async function setVisualMode(mode: VisualMode): Promise<void> {
  if (mode === "core") stopMascotVoice();
  store.config.visual_mode = mode;
  syncVisualUI();
  playSfx("switch", store.config.sfx_enabled);
  await persistConfig();
}

async function setCoreVariant(variant: CoreVariant): Promise<void> {
  store.config.core_variant = variant;
  store.config.visual_mode = "core";
  syncVisualUI();
  playSfx("switch", store.config.sfx_enabled);
  await persistConfig();
}

let hdPulseTimer = 0;

function triggerHdMascotPulse(): void {
  const img = document.getElementById("mascot-img");
  if (!img) return;
  img.classList.remove("is-pulsing");
  void img.offsetWidth;
  img.classList.add("is-pulsing");
  window.clearTimeout(hdPulseTimer);
  hdPulseTimer = window.setTimeout(() => img.classList.remove("is-pulsing"), 220);
}

async function setMascotVariant(variant: MascotVariant): Promise<void> {
  store.config.mascot_variant = variant;
  store.config.visual_mode = "mascot";
  syncVisualUI();
  triggerHdMascotPulse();
  playSfx("switch", store.config.sfx_enabled);
  triggerMascotQuote("click");
  await persistConfig();
}

async function cycleVariant(delta: number): Promise<void> {
  if (store.config.visual_mode === "core") {
    const list = allCoreVariants();
    const idx = list.findIndex((v) => v.id === store.config.core_variant);
    const next = list[(idx + delta + list.length) % list.length];
    await setCoreVariant(next.id);
  } else {
    const list = allMascotVariants();
    const idx = list.findIndex((v) => v.id === store.config.mascot_variant);
    const next = list[(idx + delta + list.length) % list.length];
    await setMascotVariant(next.id);
  }
}

function applyWindowClasses(): void {
  const shell = document.getElementById("shell");
  if (!shell) return;
  shell.classList.toggle("floating", store.config.floating_mode);
  shell.classList.toggle("compact", !store.config.floating_mode && store.config.compact_mode);
  shell.classList.toggle("night", store.config.night_mode);
  const opacity = Math.max(0.55, Math.min(1, store.config.window_opacity ?? 1));
  shell.style.opacity = String(opacity);

  const btnCompact = document.getElementById("btn-compact");
  if (btnCompact) {
    btnCompact.innerHTML = store.config.compact_mode ? icons.expand : icons.minimize;
    const label = store.config.compact_mode ? "Expand HUD" : "Compact mode";
    btnCompact.setAttribute("aria-label", label);
    btnCompact.setAttribute("title", label);
  }
  const btnFloat = document.getElementById("btn-float");
  if (btnFloat) {
    btnFloat.setAttribute("aria-pressed", String(store.config.floating_mode));
  }
}

async function toggleCompact(): Promise<void> {
  store.config.floating_mode = false;
  store.config.compact_mode = !store.config.compact_mode;
  applyWindowClasses();
  await winApi.setWindowLayout(store.config.compact_mode ? "compact" : "full");
  await persistConfig();
}

async function toggleFloating(): Promise<void> {
  store.config.floating_mode = !store.config.floating_mode;
  if (store.config.floating_mode) {
    store.config.compact_mode = false;
  }
  applyWindowClasses();
  await winApi.setWindowLayout(store.config.floating_mode ? "floating" : "full");
  await persistConfig();
}

async function togglePin(): Promise<void> {
  store.config.always_on_top = !store.config.always_on_top;
  const btn = document.getElementById("btn-pin");
  if (btn) btn.setAttribute("aria-pressed", String(store.config.always_on_top));
  await winApi.setAlwaysOnTop(store.config.always_on_top);
  await persistConfig();
}

function applyTheme(theme: ThemeId): void {
  document.documentElement.dataset.theme = theme;
}

async function setTheme(theme: ThemeId): Promise<void> {
  store.config.theme = theme;
  applyTheme(theme);
  renderer?.triggerPulse(0.75);
  await persistConfig();
}

function mountShell(): void {
  const root = document.getElementById("app");
  if (!root) return;

  root.innerHTML = `
    <div id="shell" class="shell ${store.config.floating_mode ? "floating" : store.config.compact_mode ? "compact" : ""}" data-status="nominal">
      <header class="titlebar" id="titlebar">
        <div class="brand">
          <span class="status-dot" aria-hidden="true"></span>
          <span class="brand-name">Aegis</span>
          <span class="brand-host" id="brand-host">linux</span>
        </div>
        <div class="win-controls">
          <button id="btn-quotes" class="icon-btn" type="button" data-i18n-title="tip.quotes" title="${tr(store.config.language, "tip.quotes")}" aria-label="${tr(store.config.language, "tip.quotes")}" aria-pressed="${store.config.quotes_enabled}">${icons.chat}</button>
          <button id="btn-float" class="icon-btn" type="button" data-i18n-title="tip.float" title="${tr(store.config.language, "tip.float")}" aria-label="${tr(store.config.language, "tip.float")}" aria-pressed="${store.config.floating_mode}">${icons.float}</button>
          <button id="btn-pin" class="icon-btn" type="button" data-i18n-title="tip.pin" title="${tr(store.config.language, "tip.pin")}" aria-label="${tr(store.config.language, "tip.pin")}" aria-pressed="${store.config.always_on_top}">${icons.pin}</button>
          <button id="btn-compact" class="icon-btn" type="button" data-i18n-title="tip.compact" title="${tr(store.config.language, "tip.compact")}" aria-label="${tr(store.config.language, "tip.compact")}">${store.config.compact_mode ? icons.expand : icons.minimize}</button>
          <button id="btn-hide" class="icon-btn" type="button" data-i18n-title="tip.hide" title="${tr(store.config.language, "tip.hide")}" aria-label="${tr(store.config.language, "tip.hide")}">${icons.hide}</button>
          <button id="btn-close" class="icon-btn danger" type="button" data-i18n-title="tip.close" title="${tr(store.config.language, "tip.close")}" aria-label="${tr(store.config.language, "tip.close")}">${icons.close}</button>
        </div>
      </header>

      <section id="stage" class="stage" data-mode="${store.config.visual_mode}">
        <canvas id="core-canvas" class="stage-canvas"></canvas>
        <svg id="timer-ring" class="timer-ring" viewBox="0 0 196 196" style="display:none" aria-hidden="true">
          <circle class="track" cx="98" cy="98" r="92"></circle>
          <circle id="timer-arc" class="progress" cx="98" cy="98" r="92"></circle>
        </svg>
        <div id="timer-pill" class="timer-pill" role="status"></div>
        <div id="mascot-layer" class="mascot-layer" data-mascot="${store.config.mascot_variant}" data-render="${resolveHdMascotAsset(store.config.mascot_variant) ? "hd" : "canvas"}">
          <img id="mascot-img" class="mascot-img" src="${resolveHdMascotAsset(store.config.mascot_variant) ?? "/assets/aegis-mascot.png"}" alt="Aegis Sentinel Mascot" draggable="false" />
          <canvas id="mascot-canvas" class="mascot-canvas"></canvas>
        </div>
        <div id="speech-bubble" class="speech-bubble" role="status" aria-live="polite" title="Click to dismiss"></div>
        <div class="stage-hud-overlay">
          <div class="stage-top-row">
            <span class="hud-pill" id="pill-status">${tr(store.config.language, "stage.state")} <strong>${tr(store.config.language, "status.nominal")}</strong></span>
            <button id="btn-float-exit" class="icon-btn float-exit-btn" type="button" data-i18n-title="tip.expand" title="${tr(store.config.language, "tip.expand")}" aria-label="${tr(store.config.language, "tip.expand")}">${icons.expand}</button>
            <div class="stage-controls-right">
              <div class="variant-switcher" role="group" aria-label="Visual variant">
                <button id="btn-var-prev" class="variant-btn" type="button" title="Previous variant" aria-label="Previous variant">${icons.chevronLeft}</button>
                <button id="variant-label" class="variant-label" type="button" title="Cycle variant">${currentVariantLabel()}</button>
                <button id="btn-var-next" class="variant-btn" type="button" title="Next variant" aria-label="Next variant">${icons.chevronRight}</button>
              </div>
              <div class="mode-switch" role="group" aria-label="Visual mode">
                <button class="mode-btn" type="button" data-mode-btn="core" aria-pressed="${store.config.visual_mode === "core"}">${icons.orbit}<span>Core</span></button>
                <button class="mode-btn" type="button" data-mode-btn="mascot" aria-pressed="${store.config.visual_mode === "mascot"}">${icons.mascot}<span>Mascot</span></button>
              </div>
            </div>
          </div>
          <div class="stage-bottom-row">
            <span class="hud-pill" id="pill-cpu">CPU <strong>--%</strong></span>
            <span class="hud-pill" id="pill-mem">RAM <strong>--%</strong></span>
            <span class="hud-pill" id="pill-temp">TEMP <strong>--</strong></span>
          </div>
        </div>
      </section>

      <main class="deck">
        <div id="update-banner-slot"></div>
        <nav class="tabs" role="tablist" aria-label="Companion sections">
          <button class="tab-btn" role="tab" type="button" data-tab="telemetry" aria-selected="true">${icons.cpu}<span data-i18n="tab.system">${tr(store.config.language, "tab.system")}</span></button>
          <button class="tab-btn" role="tab" type="button" data-tab="devops" aria-selected="false">${icons.server}<span data-i18n="tab.devops">${tr(store.config.language, "tab.devops")}</span></button>
          <button class="tab-btn" role="tab" type="button" data-tab="palette" aria-selected="false">${icons.terminal}<span data-i18n="tab.palette">${tr(store.config.language, "tab.palette")}</span></button>
          <button class="tab-btn" role="tab" type="button" data-tab="settings" aria-selected="false">${icons.settings}<span data-i18n="tab.config">${tr(store.config.language, "tab.config")}</span></button>
        </nav>
        <div id="panel-body" class="panel-body"></div>
      </main>

      <div id="overlay-root"></div>
    </div>
  `;

  // Window drag on titlebar (ignoring buttons)
  const titlebar = document.getElementById("titlebar");
  titlebar?.addEventListener("mousedown", (e) => {
    if ((e.target as HTMLElement).closest("button")) return;
    if (e.button === 0) void winApi.startDrag();
  });

  document.getElementById("btn-quotes")?.addEventListener("click", () => void toggleQuotes());
  document.getElementById("speech-bubble")?.addEventListener("click", () => hideQuote());
  document.getElementById("btn-float")?.addEventListener("click", () => void toggleFloating());
  document.getElementById("btn-float-exit")?.addEventListener("click", () => void toggleFloating());
  document.getElementById("btn-pin")?.addEventListener("click", () => void togglePin());
  document.getElementById("btn-compact")?.addEventListener("click", () => void toggleCompact());
  document.getElementById("btn-hide")?.addEventListener("click", () => void winApi.hideToTray());
  document.getElementById("btn-close")?.addEventListener("click", () => void winApi.close());

  document.querySelectorAll<HTMLButtonElement>("[data-mode-btn]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.modeBtn as VisualMode;
      void setVisualMode(mode);
    });
  });

  document.getElementById("btn-var-prev")?.addEventListener("click", () => void cycleVariant(-1));
  document.getElementById("btn-var-next")?.addEventListener("click", () => void cycleVariant(1));
  document.getElementById("variant-label")?.addEventListener("click", () => void cycleVariant(1));

  document.querySelectorAll<HTMLButtonElement>("[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      store.activeTab = btn.dataset.tab as ActiveTab;
      document.querySelectorAll<HTMLButtonElement>("[data-tab]").forEach((t) => {
        t.setAttribute("aria-selected", String(t.dataset.tab === store.activeTab));
      });
      renderPanel();
      if (store.activeTab === "devops") void refreshDevOps();
      if (store.activeTab === "palette") {
        window.setTimeout(() => document.getElementById("palette-input")?.focus(), 20);
      }
    });
  });

  // Pointer parallax on stage (drives both WebGL core and mascot tilt)
  const stage = document.getElementById("stage");
  const mascotImg = document.getElementById("mascot-img");
  stage?.addEventListener("pointermove", (e) => {
    const rect = stage.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    renderer?.setPointer(nx, ny);
    mascotRenderer?.setPointer(nx, ny);
    if (mascotImg) {
      mascotImg.style.transform = `perspective(520px) rotateY(${(nx * 11).toFixed(1)}deg) rotateX(${(ny * 9).toFixed(1)}deg)`;
    }
  });
  stage?.addEventListener("pointerleave", () => {
    renderer?.setPointer(0, 0);
    mascotRenderer?.setPointer(0, 0);
    if (mascotImg) mascotImg.style.transform = "";
  });
  // Drag directly by the companion in floating/compact mode (threshold > 5px so short clicks still interact)
  let dragStart: { x: number; y: number } | null = null;
  let dragged = false;
  stage?.addEventListener("mousedown", (e) => {
    if ((e.target as HTMLElement).closest("button")) return;
    if (e.button !== 0) return;
    if (!store.config.floating_mode && !store.config.compact_mode) return;
    dragStart = { x: e.clientX, y: e.clientY };
    dragged = false;
  });
  window.addEventListener("mousemove", (e) => {
    if (!dragStart) return;
    if (Math.hypot(e.clientX - dragStart.x, e.clientY - dragStart.y) > 5) {
      dragStart = null;
      dragged = true;
      void winApi.startDrag();
    }
  });
  window.addEventListener("mouseup", () => {
    dragStart = null;
  });
  stage?.addEventListener("dblclick", (e) => {
    if ((e.target as HTMLElement).closest("button")) return;
    if (store.config.floating_mode) {
      void toggleFloating();
    } else if (store.config.compact_mode) {
      void toggleCompact();
    }
  });
  stage?.addEventListener("click", (e) => {
    if ((e.target as HTMLElement).closest("button")) return;
    if ((e.target as HTMLElement).closest("#speech-bubble")) return;
    if (dragged) {
      dragged = false;
      return;
    }
    renderer?.triggerPulse(0.9);
    mascotRenderer?.triggerPulse(0.9);
    triggerHdMascotPulse();
    if (store.config.visual_mode === "mascot") {
      if (!store.config.voice_enabled) {
        playSfx("click", store.config.sfx_enabled);
      }
      triggerMascotQuote("click");
    } else {
      playSfx("click", store.config.sfx_enabled);
    }
  });

  // Drag & Drop file onto companion stage: instant SHA-256 hash & JSON syntax check
  stage?.addEventListener("dragover", (e) => {
    e.preventDefault();
  });
  stage?.addEventListener("drop", async (e) => {
    e.preventDefault();
    const file = e.dataTransfer?.files?.[0];
    if (!file) return;
    if (file.size > 32 * 1024 * 1024) {
      showToast("File too large for instant hash (> 32 MB)");
      return;
    }
    renderer?.triggerPulse(1.0);
    triggerHdMascotPulse();
    try {
      const buf = await file.arrayBuffer();
      const digest = await crypto.subtle.digest("SHA-256", buf);
      const hex = Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");
      const lines = [
        `File: ${file.name}`,
        `Size: ${file.size.toLocaleString()} bytes (${(file.size / 1024).toFixed(1)} KB)`,
        `SHA-256: ${hex}`,
      ];
      if (file.name.toLowerCase().endsWith(".json") && file.size <= 2 * 1024 * 1024) {
        try {
          JSON.parse(new TextDecoder().decode(buf));
          lines.push("JSON: valid");
        } catch (je) {
          lines.push(`JSON: INVALID (${String(je)})`);
        }
      }
      store.logModal = { title: `File Inspector: ${file.name}`, content: lines.join("\n") };
      renderOverlayParts();
    } catch (err) {
      showToast(`File inspect error: ${String(err)}`);
    }
  });

  // Keyboard shortcuts: Ctrl+K -> Palette, Ctrl+Shift+F -> Floating mode, Escape -> close modal
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && store.logModal) {
      store.logModal = null;
      renderOverlayParts();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "f") {
      e.preventDefault();
      void toggleFloating();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === "m") {
      e.preventDefault();
      void setVisualMode(store.config.visual_mode === "core" ? "mascot" : "core");
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (store.config.floating_mode) void toggleFloating();
      else if (store.config.compact_mode) void toggleCompact();
      store.activeTab = "palette";
      document.querySelectorAll<HTMLButtonElement>("[data-tab]").forEach((t) => {
        t.setAttribute("aria-selected", String(t.dataset.tab === "palette"));
      });
      renderPanel();
      window.setTimeout(() => document.getElementById("palette-input")?.focus(), 20);
    }
  });

  const canvas = document.getElementById("core-canvas") as HTMLCanvasElement | null;
  if (canvas) {
    renderer = new CompanionRenderer(canvas);
    renderer.setMode(store.config.visual_mode);
    renderer.setVariant(store.config.core_variant);
    renderer.start();
  }

  const mCanvas = document.getElementById("mascot-canvas") as HTMLCanvasElement | null;
  if (mCanvas) {
    mascotRenderer = new MascotCanvasRenderer(mCanvas);
    mascotRenderer.setVariant(store.config.mascot_variant);
    mascotRenderer.setActive(
      store.config.visual_mode === "mascot" && !resolveHdMascotAsset(store.config.mascot_variant)
    );
    mascotRenderer.start();
  }
}

function updateStageHud(): void {
  const t = store.telemetry;
  if (!t) return;
  const shell = document.getElementById("shell");
  if (shell) shell.dataset.status = t.status_level;
  const hostEl = document.getElementById("brand-host");
  if (hostEl) hostEl.textContent = t.hostname;

  const statusPill = document.getElementById("pill-status");
  if (statusPill) {
    const lang = store.config.language;
    const stText = tr(lang, `status.${t.status_level}`);
    statusPill.innerHTML = `${tr(lang, "stage.state")} <strong>${esc(stText)}</strong>`;
  }
  const cpuPill = document.getElementById("pill-cpu");
  if (cpuPill) cpuPill.innerHTML = `CPU <strong>${t.cpu_total.toFixed(0)}%</strong>`;
  const memPill = document.getElementById("pill-mem");
  if (memPill) memPill.innerHTML = `RAM <strong>${t.mem_pct.toFixed(0)}%</strong>`;
  const tempPill = document.getElementById("pill-temp");
  if (tempPill) {
    tempPill.innerHTML = `TEMP <strong>${t.max_temp_c !== null ? `${t.max_temp_c.toFixed(0)}C` : "N/A"}</strong>`;
  }

  renderer?.setMetrics({
    cpuPct: t.cpu_total,
    memPct: t.mem_pct,
    netKbps: t.net_rx_kbps + t.net_tx_kbps,
    status: t.status_level,
  });
  mascotRenderer?.setMetrics(t.cpu_total, t.status_level);
  const mascotLayer = document.getElementById("mascot-layer");
  if (mascotLayer) {
    const tempo = Math.max(0.55, 1 - (t.cpu_total / 100) * 0.45);
    mascotLayer.style.setProperty("--mascot-tempo", tempo.toFixed(2));
  }

  if (t.status_level !== lastStatusLevel) {
    if (t.status_level === "critical") {
      triggerMascotAlert("cpu_critical");
    }
    lastStatusLevel = t.status_level;
  }
}

function renderPanel(): void {
  const body = document.getElementById("panel-body");
  if (!body) return;

  if (!isTauriRuntime()) {
    body.innerHTML = `
      <div class="notice">
        Native Rust backend is active only inside the Tauri desktop window. Run <code>npm run tauri dev</code> to connect live Linux telemetry, Docker, systemd, and command execution.
      </div>
    `;
    return;
  }

  const prevScroll = body.scrollTop;
  if (store.activeTab === "telemetry") {
    renderTelemetryPanel(body);
  } else if (store.activeTab === "devops") {
    renderDevOpsPanel(body);
  } else if (store.activeTab === "palette") {
    renderPalettePanel(body);
  } else {
    renderSettingsPanel(body);
  }
  body.scrollTop = prevScroll;
}

function renderUpdateBanner(): void {
  const slot = document.getElementById("update-banner-slot");
  if (!slot) return;
  const u = store.updateInfo;
  if (!u || !u.update_available || store.updateDismissed) {
    slot.innerHTML = "";
    return;
  }
  const T = (k: string) => tr(store.config.language, k);
  const ver = esc(u.latest_version ?? "new");
  const installLabel = store.updateInstalling
    ? T("btn.updating")
    : u.can_self_update
      ? `${T("upd.install")} v${ver}`
      : `${T("upd.download")} v${ver}`;
  const suffix = T("upd.availableSuffix");
  slot.innerHTML = `
    <div class="update-banner" role="status">
      <span>${esc(T("upd.available"))} <strong>v${ver}</strong>${suffix ? ` ${esc(suffix)}` : ""}</span>
      <div class="update-banner-actions">
        ${u.asset_url && u.asset_name ? `<button id="btn-banner-install" class="btn primary" type="button" ${store.updateInstalling ? "disabled" : ""}>${installLabel}</button>` : ""}
        <button id="btn-banner-release" class="btn" type="button">${esc(T("btn.notes"))}</button>
        <button id="btn-banner-dismiss" class="icon-btn" type="button" aria-label="Dismiss update banner">${icons.close}</button>
      </div>
    </div>
  `;
  document.getElementById("btn-banner-install")?.addEventListener("click", () => {
    void runUpdateInstall();
  });
  document.getElementById("btn-banner-release")?.addEventListener("click", () => {
    void api.openExternalUrl(u.release_url).catch((e) => showToast(String(e)));
  });
  document.getElementById("btn-banner-dismiss")?.addEventListener("click", () => {
    store.updateDismissed = true;
    renderUpdateBanner();
  });
}

async function runUpdateCheck(silent = false): Promise<void> {
  if (store.updateChecking) return;
  store.updateChecking = true;
  if (!silent) showToast("Checking GitHub releases...");
  if (store.activeTab === "settings") renderPanel();
  try {
    const res = await api.checkForUpdates();
    store.updateInfo = res;
    if (res.update_available) {
      store.updateDismissed = false;
      renderUpdateBanner();
      showToast(res.message);
    } else if (!silent) {
      showToast(res.message);
    }
  } catch (e) {
    if (!silent) showToast(String(e));
  } finally {
    store.updateChecking = false;
    if (store.activeTab === "settings") renderPanel();
  }
}

async function runUpdateInstall(): Promise<void> {
  const u = store.updateInfo;
  if (!u || !u.asset_url || !u.asset_name || store.updateInstalling) return;
  store.updateInstalling = true;
  renderUpdateBanner();
  if (store.activeTab === "settings") renderPanel();
  showToast(`Downloading ${u.asset_name}...`);
  try {
    const res = await api.installUpdate(u.asset_url, u.asset_name, u.checksums_url);
    showToast(res.message);
  } catch (e) {
    showToast(`Update failed: ${String(e)}`);
  } finally {
    store.updateInstalling = false;
    renderUpdateBanner();
    if (store.activeTab === "settings") renderPanel();
  }
}

let variantFilter = "";

function renderSettingsPanel(container: HTMLElement): void {
  const themeBtns = THEMES.map(
    (t) =>
      `<button class="btn ${store.config.theme === t.id ? "active" : ""}" type="button" data-theme-id="${t.id}">${esc(t.label)}</button>`
  ).join("");

  const isCore = store.config.visual_mode === "core";
  const vListAll = isCore ? allCoreVariants() : allMascotVariants();
  const vQuery = variantFilter.trim().toLowerCase();
  const vListFiltered = vQuery
    ? vListAll.filter((v) => v.label.toLowerCase().includes(vQuery) || v.id.toLowerCase().includes(vQuery))
    : vListAll;
  const activeId = isCore ? store.config.core_variant : store.config.mascot_variant;
  const variantOpts = (vListFiltered.length > 0 ? vListFiltered : vListAll)
    .map((v) => `<option value="${v.id}" ${activeId === v.id ? "selected" : ""}>${esc(v.label)}</option>`)
    .join("");

  const opacityPct = Math.round(Math.max(0.55, Math.min(1, store.config.window_opacity ?? 1)) * 100);
  const u = store.updateInfo;
  const lang = store.config.language ?? "en";
  const T = (k: string) => tr(lang, k);
  const verDisplay = u?.current_version ? `v${esc(u.current_version)}` : "v1.0.2";
  const updateStatusText = store.updateChecking
    ? T("btn.checking")
    : u
      ? `${u.message}${u.asset_size_bytes ? fmtBytesMb(u.asset_size_bytes) : ""}`
      : T("upd.autoReady");

  const snippetsHtml = (store.config.quick_snippets ?? [])
    .map(
      (s) => `
      <div class="list-item">
        <div class="item-main">
          <span class="item-title">${esc(s.name)}</span>
          <span class="item-sub">${esc(s.command)}</span>
        </div>
        <button class="icon-btn danger" type="button" data-del-snippet="${esc(s.id)}" aria-label="Delete snippet">${icons.close}</button>
      </div>`
    )
    .join("");

  container.innerHTML = `
    <div class="settings-card">
      <div class="section-title">${T("sec.general")}</div>
      <div class="settings-row">
        <div>
          <div class="item-title">${T("lbl.language")}</div>
          <div class="item-sub">English / Русский</div>
        </div>
        <div class="btn-row">
          <button id="btn-lang-en" class="btn ${lang === "en" ? "active" : ""}" type="button">EN</button>
          <button id="btn-lang-ru" class="btn ${lang === "ru" ? "active" : ""}" type="button">RU</button>
        </div>
      </div>
      <div class="settings-row">
        <div>
          <div class="item-title">${T("lbl.visualMode")}</div>
          <div class="item-sub">${T("sub.visualMode")}</div>
        </div>
        <div class="btn-row">
          <button id="btn-set-core" class="btn ${isCore ? "active" : ""}" type="button">${T("mode.core")}</button>
          <button id="btn-set-mascot" class="btn ${!isCore ? "active" : ""}" type="button">${T("mode.mascot")}</button>
        </div>
      </div>
      <div class="settings-row">
        <div>
          <div class="item-title">${isCore ? T("lbl.coreVariant") : T("lbl.mascotVariant")} (${vListFiltered.length}/${vListAll.length})</div>
          <div class="item-sub">${T("sub.variant")}</div>
        </div>
        <select id="sel-variant" class="settings-select" aria-label="Companion variant">${variantOpts}</select>
      </div>
      <input id="inp-variant-filter" class="input" type="text" value="${esc(variantFilter)}" placeholder="${T("ph.searchVariant")}" aria-label="${T("ph.searchVariant")}" />
      <div class="settings-row">
        <div>
          <div class="item-title">${T("lbl.alwaysOnTop")}</div>
          <div class="item-sub">${T("sub.alwaysOnTop")}</div>
        </div>
        <button id="btn-set-pin" class="btn ${store.config.always_on_top ? "active" : ""}" type="button">${store.config.always_on_top ? T("btn.on") : T("btn.off")}</button>
      </div>
      <div class="settings-row">
        <div>
          <div class="item-title">${T("lbl.windowLayout")}</div>
          <div class="item-sub">${T("sub.windowLayout")}</div>
        </div>
        <div class="btn-row">
          <button id="btn-set-compact" class="btn ${!store.config.floating_mode && store.config.compact_mode ? "active" : ""}" type="button">${T("btn.compact")}</button>
          <button id="btn-set-float" class="btn ${store.config.floating_mode ? "active" : ""}" type="button">${T("btn.float")}</button>
        </div>
      </div>
      <div class="settings-row">
        <div>
          <div class="item-title">${T("lbl.windowOpacity")}</div>
          <div class="item-sub">${T("sub.windowOpacity")} (<span id="lbl-opacity">${opacityPct}%</span>)</div>
        </div>
        <div class="range-row">
          <input id="rng-opacity" class="audio-slider" type="range" min="55" max="100" step="5" value="${opacityPct}" aria-label="${T("lbl.windowOpacity")}" />
        </div>
      </div>
      <div class="settings-row">
        <div>
          <div class="item-title">${T("lbl.hdSkins")}</div>
          <div class="item-sub">${T("sub.hdSkins")}</div>
        </div>
        <button id="btn-set-hd-skins" class="btn ${store.config.mascot_hd_skins !== false ? "active" : ""}" type="button">${store.config.mascot_hd_skins !== false ? "HD" : "Canvas2D"}</button>
      </div>
      <div class="settings-row">
        <div>
          <div class="item-title">${T("lbl.quotes")}</div>
          <div class="item-sub">${T("sub.quotes")}</div>
        </div>
        <button id="btn-set-quotes" class="btn ${store.config.quotes_enabled ? "active" : ""}" type="button">${store.config.quotes_enabled ? T("btn.on") : T("btn.off")}</button>
      </div>
      <div class="settings-row">
        <div>
          <div class="item-title">${T("lbl.autostart")}</div>
          <div class="item-sub">${T("sub.autostart")}</div>
        </div>
        <button id="btn-autostart" class="btn ${store.autostart ? "active" : ""}" type="button">${store.autostart ? T("btn.enabled") : T("btn.disabled")}</button>
      </div>
      <form id="form-hotkey" class="inline-form">
        <input id="inp-hotkey" class="input" type="text" value="${esc(store.config.global_hotkey || "Alt+Shift+A")}" placeholder="Alt+Shift+A" aria-label="${T("lbl.hotkey")}" />
        <button class="btn" type="submit">${T("btn.apply")}</button>
      </form>
    </div>

    <div class="settings-card">
      <div class="section-title">${T("sec.theme")}</div>
      <div class="theme-grid">${themeBtns}</div>
    </div>

    <form id="form-thresholds" class="settings-card">
      <div class="section-title">${T("sec.thresholds")}</div>
      <div class="threshold-grid">
        <label class="threshold-field">
          <span>${T("lbl.cpuPct")}</span>
          <input id="inp-alert-cpu" class="input" type="number" min="40" max="100" step="1" value="${Math.round(store.config.alert_cpu_pct)}" />
        </label>
        <label class="threshold-field">
          <span>${T("lbl.cpuTemp")}</span>
          <input id="inp-alert-temp" class="input" type="number" min="45" max="110" step="1" value="${Math.round(store.config.alert_cpu_temp_c)}" />
        </label>
      </div>
      <button class="btn primary" type="submit">${T("btn.saveThresholds")}</button>
    </form>

    <div class="settings-card">
      <div class="settings-row">
        <div>
          <div class="item-title">${T("sec.updates")} (${verDisplay})</div>
          <div class="item-sub">${esc(updateStatusText)}</div>
        </div>
        <button id="btn-auto-upd" class="btn ${store.config.auto_check_updates ? "active" : ""}" type="button">${store.config.auto_check_updates ? T("btn.autoOn") : T("btn.autoOff")}</button>
      </div>
      ${u?.update_available && u.release_notes ? `<div class="update-notes">${esc(u.release_notes)}</div>` : ""}
      <div class="btn-row">
        <button id="btn-check-updates" class="btn" type="button" ${store.updateChecking ? "disabled" : ""}>${store.updateChecking ? T("btn.checking") : T("btn.checkNow")}</button>
        ${u?.update_available && u.asset_url && u.asset_name ? `<button id="btn-install-update" class="btn primary" type="button" ${store.updateInstalling ? "disabled" : ""}>${store.updateInstalling ? T("btn.updating") : u.can_self_update ? `${T("upd.install")} v${esc(u.latest_version ?? "")}` : `${T("upd.download")} v${esc(u.latest_version ?? "")}`}</button>` : ""}
        <button id="btn-open-release" class="btn" type="button">${T("btn.releases")}</button>
      </div>
    </div>

    <div class="settings-card">
      <div class="section-title">${T("sec.pet")}</div>
      <div class="theme-grid">
        <button class="btn" type="button" data-snap="top-left">${T("btn.snapTL")}</button>
        <button class="btn" type="button" data-snap="top-right">${T("btn.snapTR")}</button>
        <button class="btn" type="button" data-snap="bottom-left">${T("btn.snapBL")}</button>
        <button class="btn" type="button" data-snap="bottom-right">${T("btn.snapBR")}</button>
      </div>
      <div class="settings-row">
        <div>
          <div class="item-title">${T("lbl.nightDim")}</div>
          <div class="item-sub">${T("sub.nightDim")}</div>
        </div>
        <button id="btn-night" class="btn ${store.config.night_mode ? "active" : ""}" type="button">${store.config.night_mode ? T("btn.on") : T("btn.off")}</button>
      </div>
      <div class="settings-row">
        <div>
          <div class="item-title">${T("lbl.sfx")}</div>
          <div class="item-sub">${T("sub.sfx")}</div>
        </div>
        <button id="btn-sfx" class="btn ${store.config.sfx_enabled ? "active" : ""}" type="button">${store.config.sfx_enabled ? T("btn.on") : T("btn.off")}</button>
      </div>
      <div class="settings-row">
        <div>
          <div class="item-title">${T("lbl.voice")}</div>
          <div class="item-sub">${T("sub.voice")}</div>
        </div>
        <button id="btn-voice" class="btn ${store.config.voice_enabled !== false ? "active" : ""}" type="button">${store.config.voice_enabled !== false ? T("btn.on") : T("btn.off")}</button>
      </div>
      <div class="settings-row">
        <div>
          <div class="item-title">${T("lbl.voiceVolume")}</div>
          <div class="item-sub">${T("sub.voiceVolume")} (<span id="lbl-voice-vol">${Math.round((store.config.voice_volume ?? 0.75) * 100)}%</span>)</div>
        </div>
        <input id="rng-voice-vol" class="settings-range" type="range" min="0" max="100" step="5" value="${Math.round((store.config.voice_volume ?? 0.75) * 100)}" aria-label="${T("lbl.voiceVolume")}" />
      </div>
      <div class="settings-row">
        <div>
          <div class="item-title">${T("lbl.voiceIdle")}</div>
          <div class="item-sub">${T("sub.voiceIdle")}</div>
        </div>
        <button id="btn-voice-idle" class="btn ${store.config.voice_on_idle ? "active" : ""}" type="button">${store.config.voice_on_idle ? T("btn.on") : T("btn.off")}</button>
      </div>
      <div class="settings-row">
        <div>
          <div class="item-title">${T("lbl.voiceAlerts")}</div>
          <div class="item-sub">${T("sub.voiceAlerts")}</div>
        </div>
        <button id="btn-voice-alerts" class="btn ${store.config.voice_alerts_enabled !== false ? "active" : ""}" type="button">${store.config.voice_alerts_enabled !== false ? T("btn.on") : T("btn.off")}</button>
      </div>
      <div class="settings-row">
        <div>
          <div class="item-title">${T("lbl.ghostMode")}</div>
          <div class="item-sub">${T("sub.ghostMode")}</div>
        </div>
        <button id="btn-ghost-mode" class="btn" type="button">${T("btn.enable")}</button>
      </div>
    </div>

    <form id="form-llm-cfg" class="settings-card">
      <div class="settings-row">
        <div class="section-title">${T("sec.llm")}</div>
        <label class="item-sub"><input id="llm-enabled" type="checkbox" ${store.config.llm_enabled ? "checked" : ""} /> ${T("lbl.enableAi")}</label>
      </div>
      <input id="llm-endpoint" class="input" type="text" value="${esc(store.config.llm_endpoint)}" placeholder="http://127.0.0.1:11434/v1/chat/completions" aria-label="LLM endpoint URL" />
      <input id="llm-model" class="input" type="text" value="${esc(store.config.llm_model)}" placeholder="llama3.2" aria-label="LLM model name" />
      <input id="llm-key" class="input" type="password" value="${esc(store.config.llm_api_key)}" placeholder="${T("ph.llmKey")}" aria-label="Optional LLM API key" />
      <button class="btn primary" type="submit">${T("btn.saveLlm")}</button>
    </form>

    <div class="settings-card">
      <div class="section-title">${T("sec.customVisuals")}</div>
      <div class="item-sub">${T("sub.customVisuals")}</div>
      <form id="form-add-visual" class="settings-card" style="padding:8px;gap:6px">
        <div class="btn-row">
          <select id="cv-kind" class="settings-select" aria-label="Visual kind">
            <option value="mascot">Mascot (PNG/WebP RGBA)</option>
            <option value="core">Core (PNG/WebP/JPEG)</option>
          </select>
          <select id="cv-anim" class="settings-select" aria-label="Mascot animation">
            <option value="float">Anim: Float</option>
            <option value="hop">Anim: Hop</option>
            <option value="alert">Anim: Alert</option>
            <option value="heroic">Anim: Heroic</option>
            <option value="flutter">Anim: Flutter</option>
            <option value="pendulum">Anim: Pendulum</option>
            <option value="heavy">Anim: Heavy</option>
            <option value="creep">Anim: Creep</option>
            <option value="glitch">Anim: Glitch</option>
          </select>
        </div>
        <input id="cv-label" class="input" type="text" maxlength="32" placeholder="${T("ph.cvName")}" aria-label="Custom visual name" />
        <input id="cv-file" class="input" type="file" accept="image/png,image/webp,image/jpeg" aria-label="Select image file" />
        <div id="cv-preview-slot"></div>
        <button id="btn-cv-submit" class="btn primary" type="submit" disabled>${T("btn.add")}</button>
      </form>
      <div class="list">
        ${
          store.customVisuals.length > 0
            ? store.customVisuals
                .map(
                  (cv) => `
              <div class="list-item">
                <img class="upload-thumb" src="${cv.data_url}" alt="${esc(cv.label)}" style="width:32px;height:32px" />
                <div class="item-main">
                  <span class="item-title">${esc(cv.label)} <span class="badge up">${esc(cv.kind)}</span></span>
                  <span class="item-sub">${cv.width}×${cv.height} · ${Math.round(cv.size_bytes / 1024)} KB${cv.kind === "mascot" ? ` · ${esc(cv.animation)}` : ""}</span>
                </div>
                <div class="item-actions">
                  <button class="btn" type="button" data-use-cv="${esc(cv.id)}" data-use-kind="${esc(cv.kind)}">${T("btn.use")}</button>
                  <button class="icon-btn danger" type="button" data-del-cv="${esc(cv.id)}" aria-label="Delete custom visual">${icons.close}</button>
                </div>
              </div>`
                )
                .join("")
            : `<div class="item-sub">${T("sub.customVisualsEmpty")}</div>`
        }
      </div>
    </div>

    <div class="settings-card">
      <div class="section-title">${T("sec.snippets")}</div>
      <div class="list">${snippetsHtml || `<div class="item-sub">${T("sub.snippetsEmpty")}</div>`}</div>
      <form id="form-add-snippet" class="inline-form">
        <input id="inp-snip-name" class="input" type="text" placeholder="${T("ph.snipName")}" aria-label="Snippet name" />
        <input id="inp-snip-cmd" class="input" type="text" placeholder="${T("ph.snipCmd")}" aria-label="Snippet command" />
        <button class="btn primary" type="submit">${T("btn.add")}</button>
      </form>
    </div>

    <div class="settings-card">
      <div class="section-title">${T("sec.maintenance")}</div>
      <div class="settings-row">
        <div>
          <div class="item-title">${T("lbl.readOnly")}</div>
          <div class="item-sub">${T("sub.readOnly")}</div>
        </div>
        <button id="btn-read-only" class="btn ${store.config.read_only_mode ? "active" : ""}" type="button">${store.config.read_only_mode ? T("btn.on") : T("btn.off")}</button>
      </div>
      <div class="item-sub">${T("sub.maintenance")}</div>
      <div class="btn-row">
        <button id="btn-diagnostics" class="btn" type="button">${T("btn.diagnostics")}</button>
        <button id="btn-export-cfg" class="btn" type="button">${T("btn.exportCfg")}</button>
        <button id="btn-import-cfg" class="btn" type="button">${T("btn.importCfg")}</button>
        <button id="btn-open-cfg-dir" class="btn" type="button">${T("btn.openConfig")}</button>
        <button id="btn-reset-cfg" class="btn" type="button">${T("btn.resetDefaults")}</button>
      </div>
      <input id="inp-import-cfg" type="file" accept=".json,application/json" style="display:none" />
    </div>
  `;

  const applyLanguage = async (next: "en" | "ru") => {
    store.config.language = next;
    document.querySelectorAll<HTMLElement>("[data-i18n]").forEach((el) => {
      const key = el.dataset.i18n;
      if (key) el.textContent = tr(next, key);
    });
    document.querySelectorAll<HTMLElement>("[data-i18n-title]").forEach((el) => {
      const key = el.dataset.i18nTitle;
      if (key) {
        const val = tr(next, key);
        el.setAttribute("title", val);
        el.setAttribute("aria-label", val);
      }
    });
    updateStageHud();
    renderUpdateBanner();
    await persistConfig();
    renderPanel();
  };
  document.getElementById("btn-lang-en")?.addEventListener("click", () => void applyLanguage("en"));
  document.getElementById("btn-lang-ru")?.addEventListener("click", () => void applyLanguage("ru"));

  document.getElementById("form-hotkey")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const hk = (document.getElementById("inp-hotkey") as HTMLInputElement).value.trim();
    if (!hk) return;
    try {
      const reg = await api.updateGlobalHotkey(hk);
      store.config.global_hotkey = reg;
      showToast(`Hotkey updated: ${reg}`);
    } catch (err) {
      showToast(String(err));
    }
  });

  let pendingVisual: { dataUrl: string; valid: boolean } | null = null;
  const cvKindEl = document.getElementById("cv-kind") as HTMLSelectElement | null;
  const cvAnimEl = document.getElementById("cv-anim") as HTMLSelectElement | null;
  const cvLabelEl = document.getElementById("cv-label") as HTMLInputElement | null;
  const cvFileEl = document.getElementById("cv-file") as HTMLInputElement | null;
  const cvPreviewSlot = document.getElementById("cv-preview-slot");
  const cvSubmitBtn = document.getElementById("btn-cv-submit") as HTMLButtonElement | null;

  const inspectSelectedImage = async () => {
    const file = cvFileEl?.files?.[0];
    if (!file || !cvPreviewSlot || !cvSubmitBtn || !cvKindEl) return;
    const kind = cvKindEl.value as "mascot" | "core";
    if (cvAnimEl) cvAnimEl.style.display = kind === "mascot" ? "" : "none";

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("File read failed"));
      reader.readAsDataURL(file);
    });

    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Invalid image file"));
      el.src = dataUrl;
    });

    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const aspect = h > 0 ? w / h : 0;
    const sizeOk = file.size > 0 && file.size <= 4 * 1024 * 1024;
    const dimsOk = w >= 128 && h >= 128 && w <= 2048 && h <= 2048;
    const aspectOk = aspect >= 0.75 && aspect <= 1.35;
    const mimeOk =
      kind === "mascot"
        ? file.type === "image/png" || file.type === "image/webp"
        : file.type === "image/png" || file.type === "image/webp" || file.type === "image/jpeg";

    // Sample pixels on offscreen canvas to check real transparency for Mascot
    let hasTransparency = true;
    if (kind === "mascot") {
      const oc = document.createElement("canvas");
      const sw = Math.min(w, 128);
      const sh = Math.min(h, 128);
      oc.width = sw;
      oc.height = sh;
      const octx = oc.getContext("2d");
      if (octx) {
        octx.drawImage(img, 0, 0, sw, sh);
        const px = octx.getImageData(0, 0, sw, sh).data;
        hasTransparency = false;
        for (let i = 3; i < px.length; i += 4) {
          if (px[i] < 245) {
            hasTransparency = true;
            break;
          }
        }
      }
    }

    const checks: { ok: boolean; text: string }[] = [
      { ok: mimeOk, text: `${T("chk.format")}: ${file.type || "unknown"} (${kind === "mascot" ? "PNG/WebP" : "PNG/WebP/JPEG"})` },
      { ok: sizeOk, text: `${T("chk.size")}: ${(file.size / 1024).toFixed(0)} KB (≤ 4096 KB)` },
      { ok: dimsOk, text: `${T("chk.resolution")}: ${w}×${h} (128–2048 px)` },
      { ok: aspectOk, text: `${T("chk.aspect")}: ${aspect.toFixed(2)} (0.75–1.35)` },
    ];
    if (kind === "mascot") {
      checks.push({
        ok: hasTransparency,
        text: hasTransparency ? T("chk.alphaOk") : T("chk.alphaErr"),
      });
    }

    const allOk = checks.every((c) => c.ok);
    pendingVisual = { dataUrl, valid: allOk };
    if (cvLabelEl && !cvLabelEl.value.trim()) {
      cvLabelEl.value = file.name.replace(/\.[^.]+$/, "").slice(0, 24);
    }
    cvPreviewSlot.innerHTML = `
      <div class="upload-preview-row">
        <img class="upload-thumb" src="${dataUrl}" alt="Preview" />
        <div class="check-list">
          ${checks.map((c) => `<span class="${c.ok ? "check-ok" : "check-err"}">${c.ok ? "✓" : "✕"} ${esc(c.text)}</span>`).join("")}
        </div>
      </div>
    `;
    cvSubmitBtn.disabled = !allOk;
  };

  cvKindEl?.addEventListener("change", () => {
    if (cvAnimEl) cvAnimEl.style.display = cvKindEl.value === "mascot" ? "" : "none";
    if (cvFileEl?.files?.length) void inspectSelectedImage();
  });
  cvFileEl?.addEventListener("change", () => {
    void inspectSelectedImage().catch((e) => showToast(String(e)));
  });

  document.getElementById("form-add-visual")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!pendingVisual?.valid || !cvKindEl || !cvLabelEl) return;
    const kind = cvKindEl.value as "mascot" | "core";
    const label = cvLabelEl.value.trim();
    const anim = cvAnimEl?.value || "float";
    if (!label) {
      showToast("Enter a display name");
      return;
    }
    try {
      const created = await api.addCustomVisual(kind, label, anim, pendingVisual.dataUrl);
      store.customVisuals.push(created);
      if (kind === "core") {
        await setCoreVariant(created.id);
      } else {
        await setMascotVariant(created.id);
      }
      renderPanel();
      showToast(`Added custom ${kind}: ${created.label}`);
    } catch (err) {
      showToast(String(err));
    }
  });

  container.querySelectorAll<HTMLButtonElement>("[data-use-cv]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.useCv!;
      const kind = btn.dataset.useKind as "mascot" | "core";
      if (kind === "core") {
        await setCoreVariant(id);
      } else {
        await setMascotVariant(id);
      }
      renderPanel();
    });
  });

  container.querySelectorAll<HTMLButtonElement>("[data-del-cv]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.delCv!;
      try {
        await api.deleteCustomVisual(id);
        store.customVisuals = store.customVisuals.filter((v) => v.id !== id);
        if (store.config.core_variant === id) {
          store.config.core_variant = "aegis";
        }
        if (store.config.mascot_variant === id) {
          store.config.mascot_variant = "owl";
        }
        syncVisualUI();
        await persistConfig();
        renderPanel();
        showToast("Custom visual deleted");
      } catch (err) {
        showToast(String(err));
      }
    });
  });

  document.getElementById("form-add-snippet")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nameEl = document.getElementById("inp-snip-name") as HTMLInputElement;
    const cmdEl = document.getElementById("inp-snip-cmd") as HTMLInputElement;
    const name = nameEl.value.trim();
    const command = cmdEl.value.trim();
    if (!name || !command) return;
    store.config.quick_snippets.push({
      id: `snip-${Date.now().toString(36)}`,
      name,
      command,
    });
    await persistConfig();
    renderPanel();
    showToast(`Snippet "${name}" added`);
  });

  container.querySelectorAll<HTMLButtonElement>("[data-del-snippet]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.delSnippet!;
      store.config.quick_snippets = store.config.quick_snippets.filter((s) => s.id !== id);
      await persistConfig();
      renderPanel();
    });
  });

  document.getElementById("btn-set-core")?.addEventListener("click", async () => {
    await setVisualMode("core");
    renderPanel();
  });

  document.getElementById("btn-set-mascot")?.addEventListener("click", async () => {
    await setVisualMode("mascot");
    renderPanel();
  });

  document.getElementById("inp-variant-filter")?.addEventListener("input", (e) => {
    variantFilter = (e.target as HTMLInputElement).value;
    renderPanel();
    const el = document.getElementById("inp-variant-filter") as HTMLInputElement | null;
    if (el) {
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }
  });

  document.getElementById("sel-variant")?.addEventListener("change", async (e) => {
    const val = (e.target as HTMLSelectElement).value;
    if (store.config.visual_mode === "core") {
      await setCoreVariant(val as CoreVariant);
    } else {
      await setMascotVariant(val as MascotVariant);
    }
    renderPanel();
  });

  document.getElementById("btn-set-pin")?.addEventListener("click", async () => {
    await togglePin();
    renderPanel();
  });

  document.getElementById("btn-set-compact")?.addEventListener("click", async () => {
    await toggleCompact();
    renderPanel();
  });

  document.getElementById("btn-set-float")?.addEventListener("click", async () => {
    await toggleFloating();
    renderPanel();
  });

  const rngOpacity = document.getElementById("rng-opacity") as HTMLInputElement | null;
  rngOpacity?.addEventListener("input", () => {
    const pct = Number(rngOpacity.value);
    store.config.window_opacity = Math.max(0.55, Math.min(1, pct / 100));
    const lbl = document.getElementById("lbl-opacity");
    if (lbl) lbl.textContent = `${pct}%`;
    applyWindowClasses();
  });
  rngOpacity?.addEventListener("change", () => {
    void persistConfig();
  });

  document.getElementById("btn-set-hd-skins")?.addEventListener("click", async () => {
    store.config.mascot_hd_skins = store.config.mascot_hd_skins === false;
    syncVisualUI();
    await persistConfig();
    renderPanel();
  });

  document.getElementById("btn-set-quotes")?.addEventListener("click", async () => {
    store.config.quotes_enabled = !store.config.quotes_enabled;
    const btn = document.getElementById("btn-quotes");
    if (btn) btn.setAttribute("aria-pressed", String(store.config.quotes_enabled));
    if (!store.config.quotes_enabled) hideQuote();
    await persistConfig();
    renderPanel();
  });

  document.getElementById("form-thresholds")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const cpuVal = Number((document.getElementById("inp-alert-cpu") as HTMLInputElement).value);
    const tempVal = Number((document.getElementById("inp-alert-temp") as HTMLInputElement).value);
    store.config.alert_cpu_pct = Math.max(40, Math.min(100, Number.isFinite(cpuVal) ? cpuVal : 90));
    store.config.alert_cpu_temp_c = Math.max(45, Math.min(110, Number.isFinite(tempVal) ? tempVal : 85));
    await persistConfig();
    showToast(`Thresholds saved (CPU ${store.config.alert_cpu_pct}%, Temp ${store.config.alert_cpu_temp_c}°C)`);
  });

  document.getElementById("btn-auto-upd")?.addEventListener("click", async () => {
    store.config.auto_check_updates = !store.config.auto_check_updates;
    await persistConfig();
    showToast(store.config.auto_check_updates ? "Auto-check on startup enabled" : "Auto-check on startup disabled");
    renderPanel();
  });

  document.getElementById("btn-check-updates")?.addEventListener("click", () => {
    void runUpdateCheck(false);
  });

  document.getElementById("btn-install-update")?.addEventListener("click", () => {
    void runUpdateInstall();
  });

  document.getElementById("btn-open-release")?.addEventListener("click", () => {
    const url = store.updateInfo?.release_url ?? "https://github.com/zPrometheus98/aegis-companion/releases";
    void api.openExternalUrl(url).catch((e) => showToast(String(e)));
  });

  container.querySelectorAll<HTMLButtonElement>("[data-theme-id]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await setTheme(btn.dataset.themeId as ThemeId);
      renderPanel();
    });
  });

  container.querySelectorAll<HTMLButtonElement>("[data-snap]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const corner = btn.dataset.snap as "top-left" | "top-right" | "bottom-left" | "bottom-right";
      try {
        await api.snapWindowCorner(corner);
        showToast(`Snapped to ${corner}`);
      } catch (e) {
        showToast(String(e));
      }
    });
  });

  document.getElementById("btn-night")?.addEventListener("click", async () => {
    store.config.night_mode = !store.config.night_mode;
    applyWindowClasses();
    await persistConfig();
    renderPanel();
  });

  document.getElementById("btn-sfx")?.addEventListener("click", async () => {
    store.config.sfx_enabled = !store.config.sfx_enabled;
    if (store.config.sfx_enabled) playSfx("click", true);
    await persistConfig();
    renderPanel();
  });

  document.getElementById("btn-voice")?.addEventListener("click", async () => {
    store.config.voice_enabled = store.config.voice_enabled === false;
    if (!store.config.voice_enabled) {
      stopMascotVoice();
    } else if (store.config.visual_mode === "mascot") {
      triggerMascotQuote("click", true);
    }
    await persistConfig();
    renderPanel();
  });

  const rngVoiceVol = document.getElementById("rng-voice-vol") as HTMLInputElement | null;
  rngVoiceVol?.addEventListener("input", () => {
    const pct = Number(rngVoiceVol.value);
    store.config.voice_volume = Math.max(0, Math.min(1, pct / 100));
    const lbl = document.getElementById("lbl-voice-vol");
    if (lbl) lbl.textContent = `${pct}%`;
  });
  rngVoiceVol?.addEventListener("change", () => {
    void persistConfig();
  });

  document.getElementById("btn-voice-idle")?.addEventListener("click", async () => {
    store.config.voice_on_idle = !store.config.voice_on_idle;
    await persistConfig();
    renderPanel();
  });

  document.getElementById("btn-voice-alerts")?.addEventListener("click", async () => {
    store.config.voice_alerts_enabled = store.config.voice_alerts_enabled === false;
    await persistConfig();
    renderPanel();
  });

  document.getElementById("btn-ghost-mode")?.addEventListener("click", async () => {
    try {
      await api.setClickThrough(true);
      showToast("Click-through active (use Tray or Alt+Shift+A to restore)");
    } catch (e) {
      showToast(String(e));
    }
  });

  document.getElementById("btn-autostart")?.addEventListener("click", async () => {
    try {
      store.autostart = await api.setAutostartEnabled(!store.autostart);
      showToast(store.autostart ? "Autostart enabled" : "Autostart disabled");
      renderPanel();
    } catch (e) {
      showToast(String(e));
    }
  });

  document.getElementById("form-llm-cfg")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    store.config.llm_enabled = (document.getElementById("llm-enabled") as HTMLInputElement).checked;
    store.config.llm_endpoint = (document.getElementById("llm-endpoint") as HTMLInputElement).value.trim();
    store.config.llm_model = (document.getElementById("llm-model") as HTMLInputElement).value.trim();
    store.config.llm_api_key = (document.getElementById("llm-key") as HTMLInputElement).value.trim();
    await persistConfig();
    showToast("LLM settings saved locally");
  });

  document.getElementById("btn-read-only")?.addEventListener("click", async () => {
    store.config.read_only_mode = !store.config.read_only_mode;
    await persistConfig();
    showToast(store.config.read_only_mode ? "Read-Only safety mode ON" : "Read-Only safety mode OFF");
    renderPanel();
  });

  document.getElementById("btn-diagnostics")?.addEventListener("click", async () => {
    try {
      const diag = await api.getDiagnostics();
      const lines = [
        `Aegis Companion v${diag.app_version} (schema v${diag.schema_version})`,
        `OS: ${diag.os} (${diag.arch})`,
        `Config: ${diag.config_path}`,
        `Custom visuals: ${diag.custom_visuals_count}`,
        `WebGL2: ${renderer ? "active" : "unavailable"}`,
        `CLI tools:`,
        ...diag.tools.map((t) => `  - ${t.name}: ${t.available ? "OK" : "not found"}`),
      ].join("\n");
      store.logModal = { title: T("btn.diagnostics"), content: lines };
      renderOverlayParts();
    } catch (e) {
      showToast(String(e));
    }
  });

  document.getElementById("btn-export-cfg")?.addEventListener("click", async () => {
    try {
      const json = isTauriRuntime()
        ? await api.exportConfigJson()
        : JSON.stringify(store.config, null, 2);
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "aegis-companion-config.json";
      a.click();
      URL.revokeObjectURL(url);
      showToast("Config exported (secrets excluded)");
    } catch (e) {
      showToast(String(e));
    }
  });

  const inpImport = document.getElementById("inp-import-cfg") as HTMLInputElement | null;
  document.getElementById("btn-import-cfg")?.addEventListener("click", () => inpImport?.click());
  inpImport?.addEventListener("change", async () => {
    const file = inpImport.files?.[0];
    if (!file) return;
    try {
      const raw = await file.text();
      const imported = await api.importConfigJson(raw);
      store.config = { ...DEFAULT_CONFIG, ...imported };
      applyTheme(store.config.theme);
      syncVisualUI();
      applyWindowClasses();
      renderPanel();
      showToast("Config imported successfully");
    } catch (e) {
      showToast(String(e));
    } finally {
      inpImport.value = "";
    }
  });

  document.getElementById("btn-open-cfg-dir")?.addEventListener("click", async () => {
    try {
      const dir = await api.openConfigDir();
      showToast(`Opened ${dir}`);
    } catch (e) {
      showToast(String(e));
    }
  });

  document.getElementById("btn-reset-cfg")?.addEventListener("click", async () => {
    try {
      const reset = isTauriRuntime() ? await api.resetConfig() : structuredClone(DEFAULT_CONFIG);
      store.config = { ...DEFAULT_CONFIG, ...reset };
      applyTheme(store.config.theme);
      syncVisualUI();
      applyWindowClasses();
      await winApi.setAlwaysOnTop(store.config.always_on_top);
      await winApi.setWindowLayout("full");
      renderPanel();
      showToast("Settings reset to defaults");
    } catch (e) {
      showToast(String(e));
    }
  });
}

let procFilter = "";
let procSort: "cpu" | "mem" = "cpu";

function renderTelemetryPanel(container: HTMLElement): void {
  const T = (k: string) => tr(store.config.language, k);
  const t = store.telemetry;
  if (!t) {
    container.innerHTML = `<div class="item-sub">${T("tel.loading")}</div>`;
    return;
  }

  const barsHtml = t.cpu_cores
    .slice(0, 24)
    .map((pct) => {
      const h = Math.max(8, Math.min(100, Math.round(pct)));
      return `<div class="core-bar" style="height:${h}%" title="${pct.toFixed(0)}%"></div>`;
    })
    .join("");

  const q = procFilter.trim().toLowerCase();
  const sortedProcs = [...t.top_processes]
    .filter((p) => !q || p.name.toLowerCase().includes(q) || String(p.pid).includes(q))
    .sort((a, b) => (procSort === "mem" ? b.mem_mb - a.mem_mb : b.cpu_pct - a.cpu_pct));

  const procsHtml = sortedProcs
    .map(
      (p) => `
      <div class="list-item">
        <div class="item-main">
          <span class="item-title">${esc(p.name)}</span>
          <span class="item-sub">PID ${p.pid}</span>
        </div>
        <div class="item-actions">
          <span class="badge ${p.cpu_pct > 50 ? "warn" : "up"}">${p.cpu_pct.toFixed(1)}%</span>
          <span class="item-sub">${p.mem_mb.toFixed(0)} MB</span>
          <button class="icon-btn danger" type="button" data-kill-pid="${p.pid}" data-kill-name="${esc(p.name)}" title="SIGTERM PID ${p.pid}" aria-label="Kill ${esc(p.name)}">${icons.close}</button>
        </div>
      </div>`
    )
    .join("");

  const extraDisksHtml =
    t.disks && t.disks.length > 1
      ? `<div class="metric-box">
          <div class="metric-head"><span>${T("tel.disks")}</span><span>${t.disks.length}</span></div>
          <div class="list">
            ${t.disks
              .map(
                (d) => `
              <div class="list-item">
                <span class="item-title">${esc(d.mount)}</span>
                <span class="badge ${d.pct > 90 ? "down" : d.pct > 75 ? "warn" : "up"}">${d.used_gb.toFixed(0)}/${d.total_gb.toFixed(0)} GB (${d.pct.toFixed(0)}%)</span>
              </div>`
              )
              .join("")}
          </div>
        </div>`
      : "";

  const batteryHtml = t.battery
    ? `<div class="metric-box">
        <div class="metric-head"><span>${T("tel.battery")}</span><span>${esc(t.battery.status)} · ${t.battery.pct}%</span></div>
        <div class="progress-track"><div class="progress-fill" style="width:${t.battery.pct}%"></div></div>
      </div>`
    : "";

  container.innerHTML = `
    <div class="lead-metric">
      <div>
        <div class="lead-label">${T("tel.cpuLoad")} (${t.cpu_cores.length} ${T("tel.threads")})</div>
        <div class="lead-value">${t.cpu_total.toFixed(1)}%</div>
      </div>
      <div class="lead-meta">
        <div>LOAD ${t.load_avg.map((v) => v.toFixed(2)).join(" ")}</div>
        <div>UP ${fmtUptime(t.uptime_secs)}</div>
      </div>
    </div>

    <div class="metric-box">
      <div class="metric-head"><span>${T("tel.cpuTrend")}</span><span>${t.max_temp_c !== null ? `${t.max_temp_c.toFixed(1)} C max` : T("tel.noThermal")}</span></div>
      <div class="core-bars">${barsHtml}</div>
      ${renderSparkline(cpuHistory, 100)}
    </div>

    <div class="metric-row">
      <div class="metric-box">
        <div class="metric-head"><span>${T("tel.memory")}</span><span>${t.mem_pct.toFixed(0)}%</span></div>
        <div class="metric-val">${(t.mem_used_mb / 1024).toFixed(1)} / ${(t.mem_total_mb / 1024).toFixed(1)} GB</div>
        <div class="progress-track"><div class="progress-fill" style="width:${Math.min(100, t.mem_pct)}%"></div></div>
        ${renderSparkline(memHistory, 100)}
      </div>
      <div class="metric-box">
        <div class="metric-head"><span>${T("tel.disk")}</span><span>${t.disk_pct.toFixed(0)}%</span></div>
        <div class="metric-val">${t.disk_used_gb.toFixed(0)} / ${t.disk_total_gb.toFixed(0)} GB</div>
        <div class="progress-track"><div class="progress-fill" style="width:${Math.min(100, t.disk_pct)}%"></div></div>
        ${renderSparkline(netHistory, 100, "var(--status-nominal)")}
      </div>
    </div>

    <div class="metric-row">
      <div class="metric-box">
        <div class="metric-head"><span>${T("tel.netRx")}</span><span>${T("tel.live")}</span></div>
        <div class="metric-val">${fmtSpeed(t.net_rx_kbps)}</div>
      </div>
      <div class="metric-box">
        <div class="metric-head"><span>${T("tel.netTx")}</span><span>${T("tel.live")}</span></div>
        <div class="metric-val">${fmtSpeed(t.net_tx_kbps)}</div>
      </div>
    </div>

    ${
      t.gpus && t.gpus.length > 0
        ? t.gpus
            .map((g) => {
              const vramPct =
                g.vram_used_mb != null && g.vram_total_mb
                  ? Math.min(100, (g.vram_used_mb / g.vram_total_mb) * 100)
                  : 0;
              const vramTxt =
                g.vram_used_mb != null && g.vram_total_mb
                  ? `${(g.vram_used_mb / 1024).toFixed(1)} / ${(g.vram_total_mb / 1024).toFixed(1)} GB`
                  : "N/A";
              return `
      <div class="metric-box">
        <div class="metric-head">
          <span>${esc(g.name)}</span>
          <span>${g.util_pct != null ? `${g.util_pct.toFixed(0)}%` : "--"}${g.temp_c != null ? ` · ${g.temp_c.toFixed(0)}°C` : ""}${g.fan_pct != null ? ` · ${T("tel.fan")} ${g.fan_pct}%` : ""}</span>
        </div>
        <div class="metric-val">VRAM ${vramTxt}</div>
        <div class="progress-track"><div class="progress-fill" style="width:${vramPct.toFixed(1)}%"></div></div>
      </div>`;
            })
            .join("")
        : ""
    }

    ${
      store.audio?.available
        ? `
      <div class="audio-bar">
        <button id="btn-audio-mute" class="icon-btn" type="button" aria-label="Toggle mute" title="Mute / Unmute">${store.audio.muted ? icons.volumeOff : icons.volume}</button>
        <input id="audio-slider" class="audio-slider" type="range" min="0" max="150" value="${store.audio.volume_pct}" aria-label="System audio volume" />
        <span class="item-sub">${store.audio.muted ? "MUTE" : `${store.audio.volume_pct}%`}</span>
        <button id="btn-fft-react" class="btn ${audioReactor.isActive() ? "active" : ""}" type="button" title="Live FFT audio reactivity">FFT</button>
      </div>`
        : ""
    }

    ${extraDisksHtml}
    ${batteryHtml}

    <div>
      <div class="section-head">
        <span class="section-title">${T("tel.topProcs")}</span>
        <div class="btn-row">
          <button id="btn-proc-sort-cpu" class="btn ${procSort === "cpu" ? "active" : ""}" type="button">CPU</button>
          <button id="btn-proc-sort-mem" class="btn ${procSort === "mem" ? "active" : ""}" type="button">RAM</button>
          <button id="btn-tel-export" class="btn" type="button">${T("tel.export")} JSON</button>
        </div>
      </div>
      <input id="inp-proc-filter" class="input" type="text" value="${esc(procFilter)}" placeholder="${T("tel.procFilter")}" aria-label="${T("tel.procFilter")}" style="margin-bottom:6px" />
      <div class="list">${procsHtml}</div>
    </div>
  `;

  document.getElementById("btn-proc-sort-cpu")?.addEventListener("click", () => {
    procSort = "cpu";
    renderPanel();
  });
  document.getElementById("btn-proc-sort-mem")?.addEventListener("click", () => {
    procSort = "mem";
    renderPanel();
  });
  document.getElementById("inp-proc-filter")?.addEventListener("input", (e) => {
    procFilter = (e.target as HTMLInputElement).value;
    renderPanel();
    const el = document.getElementById("inp-proc-filter") as HTMLInputElement | null;
    if (el) {
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }
  });
  document.getElementById("btn-tel-export")?.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(t, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aegis-telemetry-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Telemetry snapshot exported");
  });
  container.querySelectorAll<HTMLButtonElement>("[data-kill-pid]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const pid = Number(btn.dataset.killPid);
      const name = btn.dataset.killName ?? String(pid);
      if (!window.confirm(`Terminate ${name} (PID ${pid})?`)) return;
      try {
        const res = await api.killProcess(pid);
        showToast(res);
        await pollTelemetry();
      } catch (err) {
        showToast(String(err));
      }
    });
  });

  document.getElementById("btn-audio-mute")?.addEventListener("click", async () => {
    try {
      store.audio = await api.toggleAudioMute();
      renderer?.triggerPulse(0.6);
      renderPanel();
    } catch (e) {
      showToast(String(e));
    }
  });
  document.getElementById("audio-slider")?.addEventListener("change", async (e) => {
    const val = Number((e.target as HTMLInputElement).value);
    try {
      store.audio = await api.setAudioVolume(val);
      renderer?.triggerPulse(0.5);
      renderPanel();
    } catch (err) {
      showToast(String(err));
    }
  });

  document.getElementById("btn-fft-react")?.addEventListener("click", async () => {
    if (audioReactor.isActive()) {
      audioReactor.stop();
      showToast("Live FFT audio reactivity stopped");
    } else {
      try {
        await audioReactor.start();
        showToast("Live FFT audio reactivity active");
      } catch (e) {
        showToast(`Audio capture unavailable: ${String(e)}`);
      }
    }
    renderPanel();
  });
}

function renderDevOpsPanel(container: HTMLElement): void {
  const T = (k: string) => tr(store.config.language, k);
  const alertCount = store.monitoring?.alerts.length ?? 0;
  const subtabsHtml = `
    <div class="section-head">
      <div class="subtabs">
        <button class="btn ${store.devopsSub === "docker" ? "active" : ""}" type="button" data-sub="docker">Docker</button>
        <button class="btn ${store.devopsSub === "systemd" ? "active" : ""}" type="button" data-sub="systemd">${T("devops.services")}</button>
        <button class="btn ${store.devopsSub === "watchdog" ? "active" : ""}" type="button" data-sub="watchdog">Watchdog</button>
        <button class="btn ${store.devopsSub === "ssh" ? "active" : ""}" type="button" data-sub="ssh">SSH</button>
        <button class="btn ${store.devopsSub === "k8s" ? "active" : ""}" type="button" data-sub="k8s">K8s</button>
        <button class="btn ${store.devopsSub === "ci" ? "active" : ""}" type="button" data-sub="ci">CI</button>
        <button class="btn ${store.devopsSub === "alerts" ? "active" : ""}" type="button" data-sub="alerts">${T("devops.alerts")}${alertCount > 0 ? ` (${alertCount})` : ""}</button>
      </div>
      <button class="icon-btn" id="btn-devops-refresh" type="button" title="${T("devops.refresh")}" aria-label="${T("devops.refresh")}">${icons.refresh}</button>
    </div>
  `;

  let contentHtml = "";

  if (store.devopsSub === "docker") {
    const d = store.docker;
    if (!d) {
      contentHtml = `<div class="item-sub">${T("devops.dockerLoading")}</div>`;
    } else if (!d.available) {
      contentHtml = `<div class="notice">${esc(d.error ?? "Docker unavailable")}</div>`;
    } else if (d.containers.length === 0) {
      contentHtml = `<div class="item-sub">${T("devops.dockerEmpty")}</div>`;
    } else {
      contentHtml = `<div class="list">${d.containers
        .map((c) => {
          const running = c.state.toLowerCase() === "running";
          return `
            <div class="list-item">
              <div class="item-main">
                <span class="item-title">${esc(c.name)}</span>
                <span class="item-sub">${esc(c.image)} — ${esc(c.status)}</span>
              </div>
              <div class="item-actions">
                <span class="badge ${running ? "up" : "down"}">${esc(c.state)}</span>
                <button class="icon-btn" type="button" data-docker-act="${running ? "stop" : "start"}" data-cid="${esc(c.id)}" title="${running ? "Stop" : "Start"}" aria-label="${running ? "Stop" : "Start"} ${esc(c.name)}">${running ? icons.stop : icons.play}</button>
                <button class="icon-btn" type="button" data-docker-act="restart" data-cid="${esc(c.id)}" title="Restart" aria-label="Restart ${esc(c.name)}">${icons.refresh}</button>
                ${running ? `<button class="icon-btn" type="button" data-docker-exec="${esc(c.id)}" title="Shell exec" aria-label="Exec shell in ${esc(c.name)}">${icons.terminal}</button>` : ""}
                <button class="icon-btn" type="button" data-docker-logs="${esc(c.id)}" data-cname="${esc(c.name)}" title="Logs" aria-label="Logs for ${esc(c.name)}">${icons.logs}</button>
              </div>
            </div>
          `;
        })
        .join("")}</div>`;
    }
  } else if (store.devopsSub === "systemd") {
    const itemsHtml = store.systemd
      .map((u) => {
        const active = u.active_state === "active";
        return `
          <div class="list-item">
            <div class="item-main">
              <span class="item-title">${esc(u.unit)}</span>
              <span class="item-sub">${u.is_user ? "user" : "system"} · ${esc(u.sub_state)}</span>
            </div>
            <div class="item-actions">
              <span class="badge ${active ? "up" : "down"}">${esc(u.active_state)}</span>
              <button class="icon-btn" type="button" data-unit-act="${active ? "restart" : "start"}" data-unit="${esc(u.unit)}" data-is-user="${u.is_user}" title="${active ? "Restart" : "Start"}" aria-label="${active ? "Restart" : "Start"} ${esc(u.unit)}">${active ? icons.refresh : icons.play}</button>
              <button class="icon-btn" type="button" data-unit-logs="${esc(u.unit)}" data-is-user="${u.is_user}" title="Journal logs" aria-label="Logs for ${esc(u.unit)}">${icons.logs}</button>
              <button class="icon-btn danger" type="button" data-unit-del="${esc(u.unit)}" title="Remove from watch" aria-label="Remove ${esc(u.unit)}">${icons.trash}</button>
            </div>
          </div>
        `;
      })
      .join("");

    contentHtml = `
      <form id="form-add-unit" class="inline-form">
        <input id="input-unit" class="input" type="text" placeholder="${T("devops.unitPlaceholder")}" aria-label="Systemd unit name" />
        <button class="btn primary" type="submit" aria-label="${T("devops.add")}">${icons.plus}<span>${T("devops.add")}</span></button>
      </form>
      <div class="list">${itemsHtml || `<div class="item-sub">${T("devops.servicesEmpty")}</div>`}</div>
    `;
  } else if (store.devopsSub === "watchdog") {
    const itemsHtml = store.watchdog
      .map(
        (w) => `
        <div class="list-item">
          <div class="item-main">
            <span class="item-title">${esc(w.name)}</span>
            <span class="item-sub">${esc(w.kind.toUpperCase())} · ${esc(w.target)} · ${esc(w.detail)}</span>
          </div>
          <div class="item-actions">
            <span class="badge ${w.up ? "up" : "down"}">${w.up ? `${w.latency_ms ?? 0}ms` : "DOWN"}</span>
            <button class="icon-btn danger" type="button" data-wd-del="${esc(w.id)}" title="Remove target" aria-label="Remove ${esc(w.name)}">${icons.trash}</button>
          </div>
        </div>
      `
      )
      .join("");

    contentHtml = `
      <form id="form-add-wd" class="inline-form">
        <select id="wd-kind" class="select" aria-label="Check protocol">
          <option value="tcp">TCP</option>
          <option value="http">HTTP</option>
        </select>
        <input id="wd-target" class="input" type="text" placeholder="${T("devops.wdTarget")}" aria-label="Watchdog target" />
        <button class="btn primary" type="submit" aria-label="${T("devops.add")}">${icons.plus}</button>
      </form>
      <div class="list">${itemsHtml || `<div class="item-sub">${T("devops.watchdogEmpty")}</div>`}</div>
    `;
  } else if (store.devopsSub === "ssh") {
    const itemsHtml = store.sshHosts
      .map(
        (h) => `
        <div class="list-item">
          <div class="item-main">
            <span class="item-title">${esc(h.alias)}</span>
            <span class="item-sub">${h.user ? esc(h.user) : T("devops.defaultUser")}${h.port ? ` :${esc(h.port)}` : ""}</span>
          </div>
          <div class="item-actions">
            <button class="btn primary" type="button" data-ssh-open="${esc(h.alias)}">${T("devops.connect")}</button>
          </div>
        </div>
      `
      )
      .join("");
    contentHtml = `<div class="list">${itemsHtml || `<div class="item-sub">${T("devops.sshEmpty")}</div>`}</div>`;
  } else if (store.devopsSub === "k8s") {
    const k = store.k8s;
    const ctxInfo = store.k8sContexts;
    const ctxBar =
      ctxInfo && ctxInfo.contexts.length > 0
        ? `
      <div class="settings-row">
        <span class="item-sub">${T("devops.context")}</span>
        <select id="sel-k8s-ctx" class="settings-select" aria-label="Kubernetes context">
          ${ctxInfo.contexts
            .map(
              (c) => `<option value="${esc(c)}" ${ctxInfo.current === c ? "selected" : ""}>${esc(c)}</option>`
            )
            .join("")}
        </select>
      </div>`
        : "";
    if (!k) {
      contentHtml = `${ctxBar}<div class="item-sub">${T("devops.k8sLoading")}</div>`;
    } else if (!k.available) {
      contentHtml = `${ctxBar}<div class="notice">${esc(k.error ?? "kubectl unavailable")}</div>`;
    } else if (k.pods.length === 0) {
      contentHtml = `${ctxBar}<div class="item-sub">${T("devops.k8sEmpty")}</div>`;
    } else {
      contentHtml = `${ctxBar}<div class="list">${k.pods
        .map((p) => {
          const ok = p.phase === "Running" || p.phase === "Succeeded";
          return `
            <div class="list-item">
              <div class="item-main">
                <span class="item-title">${esc(p.name)}</span>
                <span class="item-sub">${esc(p.namespace)} · ${T("devops.ready")} ${esc(p.ready)} · ${T("devops.restarts")} ${p.restarts}</span>
              </div>
              <div class="item-actions">
                <span class="badge ${ok ? "up" : "down"}">${esc(p.phase)}</span>
                <button class="icon-btn" type="button" data-k8s-logs="${esc(p.name)}" data-k8s-ns="${esc(p.namespace)}" title="Pod logs" aria-label="Logs for ${esc(p.name)}">${icons.logs}</button>
              </div>
            </div>
          `;
        })
        .join("")}</div>`;
    }
  } else if (store.devopsSub === "ci") {
    const ci = store.githubCi;
    const runsHtml = (ci?.runs ?? [])
      .map((r) => {
        const cls = r.conclusion === "success" ? "up" : r.conclusion === "failure" ? "down" : "warn";
        return `
          <div class="list-item">
            <div class="item-main">
              <span class="item-title">${esc(r.workflow)}</span>
              <span class="item-sub">${esc(r.repo)} · ${esc(r.branch)} · ${esc(r.sha)}</span>
            </div>
            <div class="item-actions">
              <span class="badge ${cls}">${esc(r.conclusion || r.status)}</span>
              ${r.html_url ? `<button class="btn" type="button" data-ci-url="${esc(r.html_url)}">${T("devops.open")}</button>` : ""}
            </div>
          </div>`;
      })
      .join("");
    contentHtml = `
      <form id="form-ci-repos" class="inline-form">
        <input id="inp-ci-repos" class="input" type="text" value="${esc((store.config.github_repos ?? []).join(", "))}" placeholder="${T("devops.ciPlaceholder")}" aria-label="Tracked GitHub repositories" />
        <button class="btn primary" type="submit">${T("devops.save")}</button>
      </form>
      ${ci?.error ? `<div class="notice">${esc(ci.error)}</div>` : ""}
      <div class="list">${runsHtml || `<div class="item-sub">${T("devops.ciEmpty")}</div>`}</div>
    `;
  } else {
    const m = store.monitoring;
    const sevRank = (s: string) => (s === "critical" ? 3 : s === "warning" ? 2 : 1);
    const minRank = sevRank(store.config.monitoring_min_severity ?? "warning");
    const filtered = (m?.alerts ?? []).filter((a) => sevRank(a.severity) >= minRank);
    const itemsHtml = filtered
      .map(
        (a) => `
        <div class="list-item">
          <div class="item-main">
            <span class="item-title">${esc(a.title)}</span>
            <span class="item-sub">${esc(a.source.toUpperCase())}</span>
          </div>
          <span class="badge ${a.severity === "critical" ? "down" : "warn"}">${esc(a.severity)}</span>
        </div>
      `
      )
      .join("");

    contentHtml = `
      <form id="form-mon-cfg" class="inline-form">
        <select id="mon-kind" class="select" aria-label="Monitoring backend">
          <option value="prometheus" ${store.config.monitoring_kind === "prometheus" ? "selected" : ""}>Prom</option>
          <option value="zabbix" ${store.config.monitoring_kind === "zabbix" ? "selected" : ""}>Zabbix</option>
        </select>
        <select id="mon-sev" class="select" aria-label="Minimum alert severity">
          <option value="info" ${store.config.monitoring_min_severity === "info" ? "selected" : ""}>Info+</option>
          <option value="warning" ${store.config.monitoring_min_severity === "warning" ? "selected" : ""}>Warn+</option>
          <option value="critical" ${store.config.monitoring_min_severity === "critical" ? "selected" : ""}>Crit</option>
        </select>
        <input id="mon-url" class="input" type="text" value="${esc(store.config.monitoring_url)}" placeholder="${T("devops.monPlaceholder")}" aria-label="Monitoring endpoint URL" />
        <button class="btn primary" type="submit">${T("devops.save")}</button>
      </form>
      ${m?.error ? `<div class="notice">${esc(m.error)}</div>` : ""}
      <div class="list">${itemsHtml || `<div class="item-sub">${m?.configured ? T("devops.alertsNone") : T("devops.alertsSetup")}</div>`}</div>
    `;
  }

  container.innerHTML = `${subtabsHtml}${contentHtml}`;

  // Bind DevOps handlers
  container.querySelectorAll<HTMLButtonElement>("[data-sub]").forEach((btn) => {
    btn.addEventListener("click", () => {
      store.devopsSub = btn.dataset.sub as DevOpsSubTab;
      renderPanel();
      void refreshDevOps();
    });
  });

  document.getElementById("btn-devops-refresh")?.addEventListener("click", () => void refreshDevOps(store.devopsSub === "ci"));

  container.querySelectorAll<HTMLButtonElement>("[data-docker-act]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const cid = btn.dataset.cid!;
      const act = btn.dataset.dockerAct as "start" | "stop" | "restart";
      showToast(`Docker ${act} ${cid.slice(0, 12)}...`);
      try {
        const res = await api.runDockerAction(cid, act);
        renderer?.triggerPulse(0.75);
        showToast(res);
        await refreshDevOps();
      } catch (e) {
        showToast(String(e));
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>("[data-docker-exec]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const cid = btn.dataset.dockerExec!;
      try {
        const msg = await api.openDockerExec(cid);
        renderer?.triggerPulse(0.75);
        showToast(msg);
      } catch (e) {
        showToast(String(e));
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>("[data-docker-logs]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const cid = btn.dataset.dockerLogs!;
      const name = btn.dataset.cname || cid;
      try {
        const refresher = () => api.getDockerLogs(cid, 80);
        const logs = await refresher();
        store.logModal = { title: `docker logs ${name}`, content: logs, live: false, refresher };
        renderOverlayParts();
      } catch (e) {
        showToast(String(e));
      }
    });
  });

  document.getElementById("sel-k8s-ctx")?.addEventListener("change", async (e) => {
    const ctx = (e.target as HTMLSelectElement).value;
    showToast(`Switching context to ${ctx}...`);
    try {
      const msg = await api.switchK8sContext(ctx);
      showToast(msg || `Context: ${ctx}`);
      await refreshDevOps();
    } catch (err) {
      showToast(String(err));
    }
  });

  document.getElementById("form-ci-repos")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const raw = (document.getElementById("inp-ci-repos") as HTMLInputElement).value;
    store.config.github_repos = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    await persistConfig();
    showToast("GitHub CI repos saved");
    await refreshDevOps(true);
  });

  container.querySelectorAll<HTMLButtonElement>("[data-ci-url]").forEach((btn) => {
    btn.addEventListener("click", () => {
      void api.openExternalUrl(btn.dataset.ciUrl!).catch((e) => showToast(String(e)));
    });
  });

  document.getElementById("form-add-unit")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const inp = document.getElementById("input-unit") as HTMLInputElement;
    const val = inp.value.trim();
    if (!val) return;
    if (!store.config.watched_units.includes(val)) {
      store.config.watched_units.push(val);
      await persistConfig();
      await refreshDevOps();
    }
    inp.value = "";
  });

  container.querySelectorAll<HTMLButtonElement>("[data-unit-act]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const unit = btn.dataset.unit!;
      const act = btn.dataset.unitAct as "start" | "stop" | "restart";
      const isUser = btn.dataset.isUser === "true";
      showToast(`systemd ${act} ${unit}...`);
      try {
        const res = await api.runSystemdAction(unit, act, isUser);
        renderer?.triggerPulse(0.75);
        showToast(res);
        await refreshDevOps();
      } catch (e) {
        showToast(String(e));
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>("[data-unit-logs]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const unit = btn.dataset.unitLogs!;
      const isUser = btn.dataset.isUser === "true";
      try {
        const logs = await api.getSystemdLogs(unit, isUser, 60);
        store.logModal = { title: `journalctl -u ${unit}`, content: logs };
        renderOverlayParts();
      } catch (e) {
        showToast(String(e));
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>("[data-unit-del]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const unit = btn.dataset.unitDel!;
      store.config.watched_units = store.config.watched_units.filter((u) => u !== unit);
      await persistConfig();
      await refreshDevOps();
    });
  });

  document.getElementById("form-add-wd")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const kind = (document.getElementById("wd-kind") as HTMLSelectElement).value as "tcp" | "http";
    const targetInp = document.getElementById("wd-target") as HTMLInputElement;
    const target = targetInp.value.trim();
    if (!target) return;
    store.config.watchdog_targets.push({
      id: `wd-${Date.now()}`,
      name: target.replace(/^https?:\/\//, "").slice(0, 28),
      kind,
      target,
      enabled: true,
    });
    await persistConfig();
    targetInp.value = "";
    await refreshDevOps();
  });

  container.querySelectorAll<HTMLButtonElement>("[data-wd-del]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const id = btn.dataset.wdDel!;
      store.config.watchdog_targets = store.config.watchdog_targets.filter((t) => t.id !== id);
      await persistConfig();
      await refreshDevOps();
    });
  });

  container.querySelectorAll<HTMLButtonElement>("[data-ssh-open]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const alias = btn.dataset.sshOpen!;
      try {
        const msg = await api.openSshHost(alias);
        renderer?.triggerPulse(0.75);
        showToast(msg);
      } catch (e) {
        showToast(String(e));
      }
    });
  });

  container.querySelectorAll<HTMLButtonElement>("[data-k8s-logs]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const pod = btn.dataset.k8sLogs!;
      const ns = btn.dataset.k8sNs!;
      try {
        const logs = await api.getK8sLogs(ns, pod, 80);
        store.logModal = { title: `kubectl logs -n ${ns} ${pod}`, content: logs };
        renderOverlayParts();
      } catch (e) {
        showToast(String(e));
      }
    });
  });

  document.getElementById("form-mon-cfg")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    store.config.monitoring_kind = (document.getElementById("mon-kind") as HTMLSelectElement)
      .value as "prometheus" | "zabbix";
    store.config.monitoring_min_severity = (document.getElementById("mon-sev") as HTMLSelectElement)
      .value as "info" | "warning" | "critical";
    store.config.monitoring_url = (document.getElementById("mon-url") as HTMLInputElement).value.trim();
    await persistConfig();
    showToast("Monitoring settings saved");
    await refreshDevOps();
  });
}

function renderPalettePanel(container: HTMLElement): void {
  const quickCmds = ["/help", "/ports", "/ip", "/docker", "/clip", "/calc (2^16)/1024"];
  const chipsHtml = quickCmds
    .map((c) => `<button class="chip" type="button" data-quick-cmd="${esc(c)}">${esc(c)}</button>`)
    .join("");

  const snippetHtml = store.config.quick_snippets
    .map(
      (s) =>
        `<button class="chip" type="button" data-quick-cmd="/run ${esc(s.command)}">${esc(s.name)}</button>`
    )
    .join("");

  const out = store.paletteOut;
  const outputBlock = out
    ? `
      <div class="terminal-out">
        <div class="terminal-meta">
          <span class="${out.ok ? "ok" : "err"}">${esc(out.title)}</span>
          <span>${out.elapsed_ms} ms</span>
        </div>
        <div>${esc(out.body)}</div>
      </div>
    `
    : `
      <div class="terminal-out">
        <div class="terminal-meta"><span>${tr(store.config.language, "pal.ready")}</span><span>${tr(store.config.language, "pal.offline")}</span></div>
        <div>${tr(store.config.language, "pal.help")}</div>
      </div>
    `;

  const clipHtml =
    store.clipboardHistory.length > 0
      ? `
      <div>
        <div class="section-head"><span class="section-title">${tr(store.config.language, "pal.clipboard")}</span></div>
        <div class="list">
          ${store.clipboardHistory
            .slice(0, 5)
            .map(
              (item, idx) => `
            <div class="list-item">
              <div class="item-main">
                <span class="item-sub">${esc(item.slice(0, 68))}${item.length > 68 ? "..." : ""}</span>
              </div>
              <div class="item-actions">
                <button class="chip" type="button" data-clip-act="json" data-clip-idx="${idx}">JSON</button>
                <button class="chip" type="button" data-clip-act="b64d" data-clip-idx="${idx}">B64</button>
                <button class="chip" type="button" data-clip-act="jwt" data-clip-idx="${idx}">JWT</button>
              </div>
            </div>
          `
            )
            .join("")}
        </div>
      </div>`
      : "";

  container.innerHTML = `
    <form id="palette-form" class="inline-form">
      <input id="palette-input" class="input" type="text" placeholder="/ports, /ping 1.1.1.1, /calc 42*8..." aria-label="Command palette input" autocomplete="off" />
      <button class="btn primary" type="submit" ${store.paletteBusy ? "disabled" : ""} aria-label="Execute command">${icons.send}</button>
    </form>
    <div class="palette-chips">${chipsHtml}${snippetHtml}</div>
    ${outputBlock}
    ${clipHtml}
  `;

  const runCmd = async (cmd: string) => {
    const trimmed = cmd.trim();
    if (!trimmed) return;
    if (trimmed === "/sfx on" || trimmed === "/sfx off") {
      store.config.sfx_enabled = trimmed.endsWith("on");
      await persistConfig();
      store.paletteOut = {
        ok: true,
        title: "SFX",
        body: store.config.sfx_enabled ? "WebAudio SFX enabled" : "WebAudio SFX disabled",
        elapsed_ms: 1,
      };
      renderPanel();
      return;
    }
    if (trimmed.startsWith("/timer")) {
      const rest = trimmed.slice(6).trim();
      if (!rest || rest === "stop" || rest === "cancel") {
        stopFocusTimer();
        store.paletteOut = { ok: true, title: "Focus timer", body: "Timer stopped.", elapsed_ms: 1 };
      } else {
        const [durRaw, ...labelParts] = rest.split(/\s+/);
        const secs = parseDurationSecs(durRaw);
        if (!secs) {
          store.paletteOut = {
            ok: false,
            title: "Invalid duration",
            body: "Usage: /timer 25m [label], /timer 90s, or /timer stop",
            elapsed_ms: 0,
          };
        } else {
          const lbl = labelParts.join(" ") || "Focus";
          startFocusTimer(secs, lbl);
          store.paletteOut = {
            ok: true,
            title: "Focus timer started",
            body: `${lbl} — ${fmtCountdown(secs)}`,
            elapsed_ms: 1,
          };
        }
      }
      renderPanel();
      return;
    }
    if (trimmed.startsWith("/theme ")) {
      const th = trimmed.slice(7).trim().toLowerCase() as ThemeId;
      if (THEMES.some((t) => t.id === th)) {
        await setTheme(th);
        store.paletteOut = { ok: true, title: "Theme updated", body: `Active theme: ${th}`, elapsed_ms: 1 };
      } else {
        store.paletteOut = {
          ok: false,
          title: "Unknown theme",
          body: `Available: ${THEMES.map((t) => t.id).join(", ")}`,
          elapsed_ms: 0,
        };
      }
      renderPanel();
      return;
    }
    if (trimmed === "/ai-health") {
      const t = store.telemetry;
      const summary = t
        ? `Host: ${t.hostname}, CPU: ${t.cpu_total.toFixed(1)}%, RAM: ${t.mem_pct.toFixed(0)}% (${(t.mem_used_mb / 1024).toFixed(1)}/${(t.mem_total_mb / 1024).toFixed(1)} GB), Temp: ${t.max_temp_c ?? "N/A"}C, Top procs: ${t.top_processes.slice(0, 4).map((p) => `${p.name}(${p.cpu_pct.toFixed(0)}%)`).join(", ")}`
        : "No telemetry collected yet.";
      store.paletteBusy = true;
      renderer?.triggerPulse(0.85);
      const t0 = performance.now();
      try {
        const reply = await api.askLocalLlm(
          `Analyze this host telemetry concisely and suggest any action if needed:\n${summary}`
        );
        store.paletteOut = {
          ok: true,
          title: `AI Health (${store.config.llm_model})`,
          body: reply,
          elapsed_ms: Math.round(performance.now() - t0),
        };
      } catch (e) {
        store.paletteOut = { ok: false, title: "AI Health error", body: String(e), elapsed_ms: Math.round(performance.now() - t0) };
      } finally {
        store.paletteBusy = false;
        renderPanel();
      }
      return;
    }
    if (trimmed.startsWith("/runbook ")) {
      const steps = trimmed
        .slice(9)
        .split(";;")
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 6);
      if (steps.length === 0) return;
      store.paletteBusy = true;
      renderPanel();
      const t0 = performance.now();
      const report: string[] = [];
      let allOk = true;
      for (let i = 0; i < steps.length; i++) {
        const stepCmd = steps[i];
        try {
          const out = await api.runPaletteCommand(stepCmd);
          report.push(`[${i + 1}/${steps.length}] ${out.ok ? "OK" : "FAIL"} (${out.elapsed_ms}ms) ${stepCmd}\n${out.body}`);
          if (!out.ok) {
            allOk = false;
            break;
          }
        } catch (err) {
          report.push(`[${i + 1}/${steps.length}] ERR ${stepCmd}\n${String(err)}`);
          allOk = false;
          break;
        }
      }
      store.paletteBusy = false;
      store.paletteOut = {
        ok: allOk,
        title: `Runbook (${steps.length} steps)`,
        body: report.join("\n---\n"),
        elapsed_ms: Math.round(performance.now() - t0),
      };
      renderPanel();
      return;
    }
    if (trimmed.startsWith("/ai ")) {
      const prompt = trimmed.slice(4).trim();
      store.paletteBusy = true;
      renderer?.triggerPulse(0.85);
      const t0 = performance.now();
      try {
        const reply = await api.askLocalLlm(prompt);
        store.paletteOut = {
          ok: true,
          title: `LLM (${store.config.llm_model})`,
          body: reply,
          elapsed_ms: Math.round(performance.now() - t0),
        };
      } catch (e) {
        store.paletteOut = {
          ok: false,
          title: "LLM error",
          body: String(e),
          elapsed_ms: Math.round(performance.now() - t0),
        };
      } finally {
        store.paletteBusy = false;
        renderPanel();
      }
      return;
    }
    if (trimmed === "/quotes on" || trimmed === "/quotes off") {
      store.config.quotes_enabled = trimmed.endsWith("on");
      const btn = document.getElementById("btn-quotes");
      if (btn) btn.setAttribute("aria-pressed", String(store.config.quotes_enabled));
      if (!store.config.quotes_enabled) hideQuote();
      await persistConfig();
      store.paletteOut = {
        ok: true,
        title: "Mascot quotes",
        body: store.config.quotes_enabled ? "Enabled random character quotes" : "Disabled character quotes",
        elapsed_ms: 1,
      };
      renderPanel();
      return;
    }
    if (trimmed === "/float") {
      await toggleFloating();
      store.paletteOut = {
        ok: true,
        title: "Floating mode",
        body: store.config.floating_mode ? "Enabled frameless floating companion" : "Restored full HUD",
        elapsed_ms: 1,
      };
      renderPanel();
      return;
    }
    if (trimmed === "/mode core") {
      await setVisualMode("core");
      store.paletteOut = { ok: true, title: "Visual mode", body: "Switched to Holographic Core", elapsed_ms: 1 };
      renderPanel();
      return;
    }
    if (trimmed === "/mode mascot") {
      await setVisualMode("mascot");
      store.paletteOut = { ok: true, title: "Visual mode", body: "Switched to Sentinel Mascot", elapsed_ms: 1 };
      renderPanel();
      return;
    }
    if (trimmed.startsWith("/core ")) {
      const v = trimmed.slice(6).trim().toLowerCase() as CoreVariant;
      if (CORE_VARIANTS.some((c) => c.id === v)) {
        await setCoreVariant(v);
        store.paletteOut = { ok: true, title: "Core variant", body: `Active core: ${v}`, elapsed_ms: 1 };
      } else {
        store.paletteOut = {
          ok: false,
          title: "Unknown core variant",
          body: `Available: ${CORE_VARIANTS.map((c) => c.id).join(", ")}`,
          elapsed_ms: 0,
        };
      }
      renderPanel();
      return;
    }
    if (trimmed.startsWith("/mascot ")) {
      const v = trimmed.slice(8).trim().toLowerCase() as MascotVariant;
      if (MASCOT_VARIANTS.some((m) => m.id === v)) {
        await setMascotVariant(v);
        store.paletteOut = { ok: true, title: "Mascot variant", body: `Active mascot: ${v}`, elapsed_ms: 1 };
      } else {
        store.paletteOut = {
          ok: false,
          title: "Unknown mascot variant",
          body: `Available: ${MASCOT_VARIANTS.map((m) => m.id).join(", ")}`,
          elapsed_ms: 0,
        };
      }
      renderPanel();
      return;
    }
    store.paletteBusy = true;
    renderer?.triggerPulse(0.8);
    try {
      store.paletteOut = await api.runPaletteCommand(trimmed);
    } catch (e) {
      store.paletteOut = { ok: false, title: "Execution error", body: String(e), elapsed_ms: 0 };
    } finally {
      store.paletteBusy = false;
      renderPanel();
    }
  };

  document.getElementById("palette-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const inp = document.getElementById("palette-input") as HTMLInputElement;
    void runCmd(inp.value);
  });

  container.querySelectorAll<HTMLButtonElement>("[data-quick-cmd]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cmd = btn.dataset.quickCmd!;
      const inp = document.getElementById("palette-input") as HTMLInputElement | null;
      if (inp) inp.value = cmd;
      void runCmd(cmd);
    });
  });

  container.querySelectorAll<HTMLButtonElement>("[data-clip-act]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const act = btn.dataset.clipAct!;
      const idx = Number(btn.dataset.clipIdx);
      const raw = store.clipboardHistory[idx];
      if (!raw) return;
      void runCmd(`/${act} ${raw}`);
    });
  });
}

let liveLogTimer = 0;
let logFilterText = "";

function formatLogLines(raw: string, filter: string): string {
  const q = filter.trim().toLowerCase();
  const lines = raw.split(/\r?\n/);
  const matched = q ? lines.filter((l) => l.toLowerCase().includes(q)) : lines;
  return matched
    .map((line) => {
      const safe = esc(line);
      if (/\b(ERROR|FATAL|CRIT|CRITICAL|PANIC|EXCEPTION)\b/i.test(line)) {
        return `<span style="color:var(--status-critical)">${safe}</span>`;
      }
      if (/\b(WARN|WARNING)\b/i.test(line)) {
        return `<span style="color:var(--status-elevated)">${safe}</span>`;
      }
      return safe;
    })
    .join("\n");
}

function stopLiveLogs(): void {
  if (liveLogTimer) {
    window.clearInterval(liveLogTimer);
    liveLogTimer = 0;
  }
}

function renderOverlayParts(): void {
  const root = document.getElementById("overlay-root");
  if (!root) return;

  let html = "";
  if (store.logModal) {
    const T = (k: string) => tr(store.config.language, k);
    const liveLabel = T(store.logModal.live ? "btn.liveOn" : "btn.liveOff");
    html += `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-label="${esc(store.logModal.title)}">
        <div class="modal-head">
          <span class="modal-title">${esc(store.logModal.title)}</span>
          <div class="btn-row">
            ${store.logModal.refresher ? `<button id="btn-live-logs" class="btn ${store.logModal.live ? "active" : ""}" type="button">${liveLabel}</button>` : ""}
            ${store.config.llm_enabled ? `<button id="btn-ai-logs" class="btn" type="button">Ask /ai</button>` : ""}
            <button id="btn-copy-logs" class="btn" type="button">${T("log.copy")}</button>
            <button id="btn-save-logs" class="btn" type="button">${T("log.save")}</button>
            <button id="btn-close-modal" class="icon-btn" type="button" aria-label="Close logs">${icons.close}</button>
          </div>
        </div>
        <input id="inp-log-filter" class="input" type="text" value="${esc(logFilterText)}" placeholder="${T("log.filter")}" aria-label="${T("log.filter")}" style="margin-bottom:6px" />
        <div id="modal-term-out" class="terminal-out">${formatLogLines(store.logModal.content, logFilterText)}</div>
      </div>
    `;
  }
  if (store.toast) {
    html += `<div class="toast" role="status" aria-live="polite">${esc(store.toast)}</div>`;
  }
  root.innerHTML = html;

  const term = document.getElementById("modal-term-out");
  if (term && store.logModal?.live) {
    term.scrollTop = term.scrollHeight;
  }

  document.getElementById("inp-log-filter")?.addEventListener("input", (e) => {
    logFilterText = (e.target as HTMLInputElement).value;
    const out = document.getElementById("modal-term-out");
    if (out && store.logModal) {
      out.innerHTML = formatLogLines(store.logModal.content, logFilterText);
    }
  });

  document.getElementById("btn-ai-logs")?.addEventListener("click", async () => {
    if (!store.logModal) return;
    const tail = store.logModal.content.split(/\r?\n/).slice(-50).join("\n");
    const title = store.logModal.title;
    stopLiveLogs();
    store.logModal = null;
    store.activeTab = "palette";
    store.paletteBusy = true;
    renderOverlayParts();
    renderPanel();
    const t0 = performance.now();
    try {
      const reply = await api.askLocalLlm(`Explain errors or anomalies in these logs (${title}) concisely:\n\n${tail}`);
      store.paletteOut = { ok: true, title: `AI Log Analysis (${title})`, body: reply, elapsed_ms: Math.round(performance.now() - t0) };
    } catch (err) {
      store.paletteOut = { ok: false, title: "AI Log Analysis error", body: String(err), elapsed_ms: Math.round(performance.now() - t0) };
    } finally {
      store.paletteBusy = false;
      renderPanel();
    }
  });

  document.getElementById("btn-copy-logs")?.addEventListener("click", async () => {
    if (!store.logModal) return;
    try {
      await navigator.clipboard.writeText(store.logModal.content);
      showToast("Logs copied to clipboard");
    } catch {
      showToast("Clipboard copy unavailable");
    }
  });

  document.getElementById("btn-save-logs")?.addEventListener("click", () => {
    if (!store.logModal) return;
    const blob = new Blob([store.logModal.content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${store.logModal.title.replace(/[^a-zA-Z0-9._-]+/g, "_")}.log`;
    a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById("btn-live-logs")?.addEventListener("click", () => {
    if (!store.logModal || !store.logModal.refresher) return;
    store.logModal.live = !store.logModal.live;
    stopLiveLogs();
    if (store.logModal.live) {
      liveLogTimer = window.setInterval(async () => {
        if (!store.logModal?.live || !store.logModal.refresher) {
          stopLiveLogs();
          return;
        }
        try {
          store.logModal.content = await store.logModal.refresher();
          const el = document.getElementById("modal-term-out");
          if (el) {
            el.innerHTML = formatLogLines(store.logModal.content, logFilterText);
            el.scrollTop = el.scrollHeight;
          }
        } catch {
          // ignore transient poll error
        }
      }, 2000);
    }
    renderOverlayParts();
  });

  document.getElementById("btn-close-modal")?.addEventListener("click", () => {
    stopLiveLogs();
    store.logModal = null;
    renderOverlayParts();
  });
}

async function pollTelemetry(): Promise<void> {
  if (!isTauriRuntime() || document.hidden) return;
  try {
    store.telemetry = await api.getTelemetry();
    cpuHistory.push(store.telemetry.cpu_total);
    memHistory.push(store.telemetry.mem_pct);
    netHistory.push(store.telemetry.net_rx_kbps + store.telemetry.net_tx_kbps);
    if (cpuHistory.length > 90) cpuHistory.shift();
    if (memHistory.length > 90) memHistory.shift();
    if (netHistory.length > 90) netHistory.shift();
    updateStageHud();
    const activeEl = document.activeElement as HTMLElement | null;
    const isTypingInFilter = activeEl?.id === "inp-proc-filter";
    if (
      store.activeTab === "telemetry" &&
      !store.config.compact_mode &&
      !store.config.floating_mode &&
      !store.logModal &&
      !isTypingInFilter
    ) {
      renderPanel();
    }
  } catch (err) {
    console.error("Telemetry error:", err);
  }
}

let lastCiFetchAt = 0;

async function refreshDevOps(forceCi = false): Promise<void> {
  if (!isTauriRuntime() || (document.hidden && !forceCi)) return;
  try {
    const now = Date.now();
    const shouldFetchCi = forceCi || now - lastCiFetchAt > 180_000;
    const [docker, systemd, watchdog, sshHosts, k8s, k8sContexts, githubCi, monitoring] = await Promise.all([
      api.getDockerContainers(),
      api.getSystemdUnits(store.config.watched_units),
      api.checkWatchdog(store.config.watchdog_targets),
      api.getSshHosts(),
      api.getK8sPods(),
      api.getK8sContexts(),
      shouldFetchCi ? api.getGitHubCiRuns() : Promise.resolve(store.githubCi),
      api.getMonitoringAlerts(),
    ]);
    if (shouldFetchCi) lastCiFetchAt = now;
    store.docker = docker;
    store.systemd = systemd;
    store.sshHosts = sshHosts;
    store.k8s = k8s;
    store.k8sContexts = k8sContexts;
    store.githubCi = githubCi;
    store.monitoring = monitoring;

    for (const run of githubCi?.runs ?? []) {
      const key = `${run.repo}:${run.workflow}`;
      const prev = store.lastCiState.get(key);
      if (prev && prev !== run.conclusion && run.conclusion === "failure") {
        renderer?.triggerPulse(1.0);
        triggerHdMascotPulse();
        playSfx("alert", store.config.sfx_enabled);
        triggerMascotAlert("ci_failed");
        void api.notifyDesktop(`CI Failed: ${run.repo}`, `${run.workflow} (${run.branch} ${run.sha})`, "critical");
      }
      if (run.conclusion) store.lastCiState.set(key, run.conclusion);
    }

    const currentCriticalMonKeys = new Set(
      monitoring.alerts
        .filter((a) => a.severity === "critical")
        .map((a) => `${a.source}:${a.title}`)
    );
    let hasNewCriticalMon = false;
    for (const k of currentCriticalMonKeys) {
      if (!lastCriticalMonitoringKeys.has(k)) {
        hasNewCriticalMon = true;
        break;
      }
    }
    lastCriticalMonitoringKeys.clear();
    for (const k of currentCriticalMonKeys) lastCriticalMonitoringKeys.add(k);

    if (monitoring.alerts.some((a) => a.severity === "critical") && store.telemetry) {
      store.telemetry.status_level = "critical";
      updateStageHud();
      if (hasNewCriticalMon) {
        triggerMascotAlert("monitoring_alert");
      }
    }

    // Fire desktop notification on watchdog state transition
    for (const w of watchdog) {
      const prev = store.lastWatchdogState.get(w.id);
      if (prev !== undefined && prev !== w.up) {
        renderer?.triggerPulse(1.0);
        triggerHdMascotPulse();
        if (!w.up) {
          playSfx("alert", store.config.sfx_enabled);
          triggerMascotAlert("watchdog_down");
        } else {
          triggerMascotAlert("watchdog_up");
        }
        void api.notifyDesktop(
          w.up ? `Watchdog recovered: ${w.name}` : `Watchdog ALERT: ${w.name} DOWN`,
          `${w.target} (${w.detail})`,
          w.up ? "normal" : "critical"
        );
      }
      store.lastWatchdogState.set(w.id, w.up);
    }
    store.watchdog = watchdog;

    if (store.activeTab === "devops") {
      renderPanel();
    }
  } catch (err) {
    console.error("DevOps refresh error:", err);
  }
}

async function bootstrap(): Promise<void> {
  if (isTauriRuntime()) {
    try {
      const loaded = await api.getConfig();
      store.config = { ...DEFAULT_CONFIG, ...loaded };
      store.autostart = await api.getAutostartEnabled();
      applyTheme(store.config.theme ?? "cyan");
      await winApi.setAlwaysOnTop(store.config.always_on_top);
      await winApi.setWindowLayout(
        store.config.floating_mode ? "floating" : store.config.compact_mode ? "compact" : "full"
      );
    } catch (e) {
      console.error("Config load failed:", e);
    }
  }

  mountShell();
  applyWindowClasses();
  renderPanel();
  scheduleAmbientQuote();

  if (isTauriRuntime()) {
    try {
      const packs = await api.getCustomPacks();
      if (packs.length > 0) registerCustomPacks(packs);
    } catch (e) {
      console.error("Custom packs load failed:", e);
    }
    try {
      store.customVisuals = await api.listCustomVisuals();
      if (store.customVisuals.length > 0) syncVisualUI();
    } catch (e) {
      console.error("Custom visuals load failed:", e);
    }
    try {
      store.audio = await api.getAudioStatus();
    } catch (e) {
      console.error("Audio status failed:", e);
    }
    await pollTelemetry();
    void refreshDevOps();
    window.setInterval(() => void pollTelemetry(), 1500);
    window.setInterval(async () => {
      try {
        store.audio = await api.getAudioStatus();
        const clip = await api.getClipboardText();
        if (clip && store.clipboardHistory[0] !== clip) {
          store.clipboardHistory = [
            clip,
            ...store.clipboardHistory.filter((c) => c !== clip),
          ].slice(0, 20);
          if (store.activeTab === "palette") renderPanel();
        }
      } catch {
        // ignore transient clipboard/pactl errors
      }
    }, 5000);
    window.setInterval(() => void refreshDevOps(), 15000);
    if (store.config.auto_check_updates !== false) {
      window.setTimeout(() => void runUpdateCheck(true), 3500);
    }
    let boundsTimer = 0;
    window.addEventListener("resize", () => {
      window.clearTimeout(boundsTimer);
      boundsTimer = window.setTimeout(() => {
        if (!store.config.compact_mode && !store.config.floating_mode) {
          void api.saveWindowBounds().catch(() => {});
        }
      }, 600);
    });
  }
}

void bootstrap();
