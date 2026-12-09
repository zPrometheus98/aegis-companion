# Aegis Companion

Lightweight, native cross-platform (**Linux & Windows**) desktop HUD & DevOps companion built with **Tauri v2 (Rust)**, **WebGL2 / GLSL**, and **TypeScript**.

Designed for daily DevOps & engineering workflows: live system & GPU telemetry, Docker / `systemd` / Kubernetes / SSH / GitHub CI / Prometheus & Zabbix control, an offline local command palette (`Ctrl+K`), AI Copilot (`/ai`, `/ai-health`), and **64 articulated HD 3D desktop mascots** (with native Rust voice playback) + **18 WebGL2 holographic cores**.

---

## Highlights

- **Tiny footprint & zero idle waste**: Rust backend + native WebView (~61 KB gzipped JS, zero Electron overhead). Automatic WebGL2 FPS throttling when unfocused and full pause of rendering + polling when hidden to tray (`~0% CPU/GPU`).
- **No stubs or fake data**: every metric, container action, `systemd`/Windows Service query, Kubernetes pod, Watchdog probe, and command runs directly against your host.
- **Hybrid visual engine**: switch on the fly between **8 WebGL2 GLSL holographic cores** and **19 HD 3D mascots** (with Canvas2D fallback + manual custom Mascot/Core image upload with alpha/magic-byte validation).
- **Native Rust Voice Engine (`rodio` + `symphonia-mp3`)**: 51 original character voice clips synced 1:1 with EN/RU speech bubbles (ALSA/PipeWire on Linux, WASAPI on Windows — zero WebView GStreamer/autoplay issues).
- **Security-first**: tokens & API keys stored in OS Keyring (`secret-tool`) / Windows DPAPI (never in `config.json`), CLI flag-injection guards, `SHA256SUMS.txt` update verification, and a backend-enforced **Read-Only Safety Mode**.
- **Full EN / RU localization**: complete interface and mascot quote localization.

---

## Visual Modes

### Holographic Core (18 WebGL2 GLSL Shaders)
`aegis` · `singularity` · `prism` · `pulse` · `hextech` (LoL) · `mechanicus` (WH40k) · `ender` (Minecraft) · `void` (Warframe) · `arc_reactor` (Iron Man) · `portal_ring` (Portal) · `tardis` (Doctor Who) · `triforce` (Zelda) · `sharingan` (Naruto) · `at_field` (Evangelion) · `pokeball` (Pokémon) · `stargate` (Stargate) · `cyberpunk` (CP2077) · `matrix` (The Matrix)

### Mascot Mode (64 Companions)
- **Original Aegis (4)**: `owl`, `fox`, `cat`, `ghost`
- **League of Legends (7)**: `poro`, `blitz` (EN + RU voice), `jinx`, `thresh`, `jhin`, `teemo`, `ahri`
- **Warframe & Warframe: 1999 Protoframes (18)**: `ordis`, `excalibur`, `umbra`, `volt`, `mag`, `mesa`, `wisp`, `gauss` + all 10 Protoframes (`arthur`, `aoi`, `amir`, `eleanor`, `lettie`, `quincy`, `flare`, `kaya`, `velimir`, `minerva`)
- **Games (17)**: `servoskull`, `spacemarine`, `allay`, `creeper`, `bt7274`, `claptrap`, `v1`, `hk47`, `glados`, `wheatley`, `companioncube`, `doomslayer`, `masterchief`, `samus`, `pipboy`, `hollowknight`, `sans`
- **Anime (13)**: `tachikoma`, `eva01`, `pikachu`, `totoro`, `pochita`, `chopper`, `gundam`, `alphonse`, `gojo`, `luffy`, `naruto`, `zero_two`, `levi`
- **Series & Sci-Fi (5)**: `grogu`, `r2d2`, `bmo`, `bender`, `dalek`

---

## Functional Modules

1. **Live Telemetry 2.0** (`src-tauri/src/telemetry.rs`): CPU total + per-thread bars + 3m sparklines, RAM/Swap, multi-disk usage, live network RX/TX, battery status, thermal sensors, **live GPU telemetry** (Linux AMD `sysfs` + NVIDIA `nvidia-smi`), JSON snapshot export, and an **interactive Process Manager** (filter, CPU/RAM sort, protected `SIGTERM`).
2. **DevOps Deck 4.0** (`src-tauri/src/devops.rs`, `infra.rs`): Docker (`start/stop/restart/exec/logs`), `systemd` / Windows Services, Watchdog TCP/HTTP probes, SSH quick-connect, Kubernetes context switcher & pod logs (`Live: On/Off`), GitHub Actions CI tracker, Prometheus/Zabbix alerts, **log grep + ERROR/WARN highlight + Copy/Save .log**, and **Incident Reactions**.
3. **Command Palette & AI Copilot** (`Ctrl+K`, `src-tauri/src/palette.rs`): `/ports`, `/ip`, `/docker`, `/ping`, `/http`, `/b64e`, `/b64d`, `/jwt`, `/json`, `/calc`, `/clip`, `/timer`, `/runbook <cmd1> ;; <cmd2>`, `/ai <prompt>`, `/ai-health`, **Ask /ai** directly from log modals, Quick Snippets, and **Drag & Drop** file SHA-256 / JSON inspector onto the companion stage.
4. **Config, Diagnostics & Auto-Updater** (`src-tauri/src/config.rs`, `system.rs`): schema-versioned config, secret-free JSON export/import, built-in Diagnostics report, Read-Only safety mode, and rate-limit-proof 1-click updates verified against `SHA256SUMS.txt`.

---

## Build, Test & Run

```bash
# Install frontend dependencies
npm install

# Run frontend unit tests (Vitest)
npm test

# Run Rust unit tests
cargo test --manifest-path src-tauri/Cargo.toml

# Run in development mode
npm run tauri dev

# Build release installers (AppImage/deb/rpm on Linux, NSIS/MSI on Windows)
npm run tauri build
```

See [ROADMAP.md](ROADMAP.md) for the full release history and v1.0.0 plan.
