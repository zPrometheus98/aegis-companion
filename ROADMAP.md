# Aegis Companion — Roadmap

Structured plan for further improvements, grouped by priority and practical DevOps value.

## Phase 1: Desktop Presence & Reactivity
- [ ] **Global system-wide hotkey** (`tauri-plugin-global-shortcut`) to summon/hide the floating companion or open Command Palette from any workspace on Wayland/X11.
- [ ] **PipeWire / PulseAudio audio reactivity**: read live audio levels via `pactl` / PipeWire monitor so Core shaders and Mascots pulse subtly with music or voice calls, plus quick mute/volume control.
- [ ] **Custom mascot pack loader**: load user-provided PNG/WebP spritesheets or custom quote JSON files from `~/.config/aegis-companion/packs/`.

## Phase 2: Deeper DevOps & Infrastructure Integration
- [ ] **SSH quick-connect & remote host telemetry**: read `~/.ssh/config` hosts, show latency/reachability, and open a configured terminal (`konsole` / `alacritty` / `kitty`) in one click.
- [ ] **Kubernetes (`kubectl`) & Docker Compose view**: quick pod status, CrashLoopBackOff alerts, and `kubectl logs --tail` inside the log modal.
- [ ] **Zabbix / Prometheus webhook & API alerts**: optional polling of active Zabbix problems so the companion shifts to `critical` and speaks a character alert when a production server fires a trigger.
- [ ] **Wayland clipboard history**: persistent ring buffer of recent `wl-paste` items with one-click JSON pretty-print, Base64/JWT decode, and pin.

## Phase 3: Polish, Packaging & Performance
- [ ] **Arch / AUR `PKGBUILD` + `.desktop` autostart toggle** so Aegis launches cleanly with KDE Plasma login.
- [ ] **Multi-theme accent presets** (Obsidian Cyan, Mechanicus Crimson, Orokin Gold, Emerald Matrix) synchronized across `tokens.css` and WebGL2 shaders.
- [ ] **Optional local LLM bridge (Ollama / OpenAI-compatible)** behind an explicit opt-in toggle for natural-language command generation and log summarization.
