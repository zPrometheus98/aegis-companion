# Aegis Companion — Roadmap

All planned milestones across Phases 1–3 have been implemented.

## Phase 1: Desktop Presence & Reactivity
- [x] **Global system-wide hotkey** (`Alt+Shift+A` via `tauri-plugin-global-shortcut`) to summon/hide Aegis from any workspace.
- [x] **PipeWire / PulseAudio audio control**: live volume & mute reading/control via `pactl` directly inside the System tab.
- [x] **Custom quote pack loader**: automatically loads user JSON packs from `~/.config/aegis-companion/packs/`.

## Phase 2: Deeper DevOps & Infrastructure Integration
- [x] **SSH quick-connect**: parses host aliases from `~/.ssh/config` (never reads private keys) and opens your local terminal (`konsole` / `alacritty` / `kitty` / `wezterm` / `xterm`).
- [x] **Kubernetes (`kubectl`) view**: live pod status, readiness, restarts, and `kubectl logs` modal viewer.
- [x] **Zabbix / Prometheus alerts**: optional polling of firing alerts (URL & token stored locally in `~/.config/aegis-companion/config.json`) driving companion alert state.
- [x] **Wayland clipboard history**: in-memory ring buffer via `wl-paste` with one-click JSON pretty-print, Base64 decode, and JWT decode.

## Phase 3: Polish, Packaging & Performance
- [x] **Arch / Garuda `PKGBUILD` + `.desktop` + KDE autostart toggle** (`packaging/arch/PKGBUILD`, `packaging/aegis-companion.desktop`, `~/.config/autostart/`).
- [x] **Multi-theme accent presets** (`Obsidian Cyan`, `Mechanicus Crimson`, `Orokin Gold`, `Emerald Matrix`) via UI and `/theme <id>`.
- [x] **Optional local LLM bridge (Ollama / OpenAI-compatible)** opt-in via Settings tab and `/ai <prompt>` command.
