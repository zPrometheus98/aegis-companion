# Aegis Companion — Roadmap

All planned milestones across Phases 1–3 and v0.2/v0.3 upgrades have been implemented.

## Completed
- [x] **Multi-OS CI & GitHub Releases** (`.github/workflows/build-windows.yml` — Windows `.exe`/`.msi` + Linux `.deb`/`.AppImage` + automatic tagged releases) + in-app update checker.
- [x] **OS Keyring / DPAPI Secret Storage** (`secret-tool` on Linux, Windows DPAPI on Windows — tokens never stored in plaintext `config.json`).
- [x] **DevOps Deck 2.0**: telemetry SVG sparklines, 1-click Docker `exec` shell launcher, `/timer` Pomodoro with live stage progress ring, alert severity filter, SSH quick-connect, Kubernetes pods/logs, Wayland/Windows clipboard history.
- [x] **Desktop Pet 2.0**: frameless transparent floating mode, monitor corner edge-snap, ghost click-through mode (safe restore via Tray / `Alt+Shift+A`), night dim mode.
- [x] **Audio & Visuals**: 8 WebGL2 GLSL cores, 12 mascots with canon quotes, PipeWire/CoreAudio volume control, live WebAudio FFT audio-reactivity, synthesized zero-asset SFX.
