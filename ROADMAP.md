# Aegis Companion — Roadmap

All planned milestones across Phases 1–3, v0.2, and v0.3 have been implemented.

## Completed (v0.1 – v0.2)
- [x] **Multi-OS CI & GitHub Releases** (`.github/workflows/build-windows.yml` — Windows `.exe`/`.msi` + Linux `.deb`/`.AppImage` + automatic tagged releases) + 1-click self-updater.
- [x] **OS Keyring / DPAPI Secret Storage** (`secret-tool` on Linux, Windows DPAPI on Windows — tokens never stored in plaintext `config.json`).
- [x] **DevOps Deck 2.0**: telemetry SVG sparklines, 1-click Docker `exec` shell launcher, `/timer` Pomodoro with live stage progress ring, alert severity filter, SSH quick-connect, Kubernetes pods/logs, Wayland/Windows clipboard history.
- [x] **Desktop Pet 2.0**: frameless transparent floating mode, monitor corner edge-snap, KDE Wayland `Always on Top` (KWin D-Bus), ghost click-through mode, night dim mode, responsive narrow/wide split-HUD layout.
- [x] **Audio & Visuals**: 8 WebGL2 GLSL cores, 12 animated HD 3D mascots (with Canvas2D toggle & canon quotes), PipeWire/CoreAudio volume control, live WebAudio FFT audio-reactivity, synthesized zero-asset SFX.

## Completed (v0.3.0)
- [x] **Live GPU Telemetry**: native Linux AMD `sysfs` (utilization, VRAM, temp, fan) + NVIDIA `nvidia-smi` support on Linux & Windows.
- [x] **DevOps 3.0**: Kubernetes context switcher (`kubectl config use-context`), live auto-refreshing log viewer (`Live: On/Off`), and GitHub Actions CI workflow tracker with failure alerts.
- [x] **UX & Localization**: RU / EN interface switcher, configurable global summon hotkey, persistent window position/size across restarts, and in-app Quick Snippets editor.
- [x] **Release Integrity**: `SHA256SUMS.txt` generated in GitHub Releases CI and verified in-app before applying updates.
