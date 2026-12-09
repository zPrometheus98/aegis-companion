<div align="center">

# Aegis Companion

**Lightweight Cross-Platform DevOps HUD & Desktop Companion**

Built with **Tauri v2 (Rust)** · **WebGL2 / GLSL** · **TypeScript** · **Native `rodio` Audio**

[![Version](https://img.shields.io/badge/version-v1.0.2-38bdf8?style=flat-square)](https://github.com/zPrometheus98/aegis-companion/releases)
[![Platforms](https://img.shields.io/badge/platform-Linux%20%7C%20Windows-0ea5e9?style=flat-square)](#requirements--build)
[![Mascots](https://img.shields.io/badge/HD%20Mascots-67-a855f7?style=flat-square)](#mascot-mode-67-hd-companions)
[![Cores](https://img.shields.io/badge/WebGL2%20Cores-18-f59e0b?style=flat-square)](#holographic-core-18-webgl2-glsl-shaders)
[![Tests](https://img.shields.io/badge/tests-18%20Rust%20%2B%209%20Vitest-10b981?style=flat-square)](#build-test--run)

*Real-time system & GPU telemetry, Docker / `systemd` / Kubernetes / SSH / GitHub CI / Prometheus & Zabbix control, offline command palette, and AI Copilot — paired with 18 holographic WebGL2 shaders and 67 voiced HD 3D companions.*

</div>

---

## Why Aegis Companion?

- **Tiny footprint & zero idle waste**: native Rust backend + WebKitGTK / WebView2 (`~75 KB` gzipped JS, zero Electron bloat). WebGL2 automatically throttles when unfocused and **fully pauses rendering + background polling when hidden to tray** (`~0% CPU / 0% GPU`).
- **Real host data only**: zero stubs or mocked metrics — every telemetry reading, container action, `systemd`/Windows service, Kubernetes pod, Watchdog probe, and command runs directly on your machine.
- **Native Rust Voice Engine (`rodio` + `symphonia-mp3`)**: 92 normalized original character voice & SFX clips synced 1:1 with EN/RU speech bubbles (including official EN + RU voices for LoL champions, plus unique WebAudio synth profiles for all remaining mascots).
- **Security-first architecture**: API keys and monitoring tokens live in **OS Keyring (`secret-tool`)** / **Windows DPAPI** (never in `config.json` or exports), CLI inputs are guarded against flag/shell injection, updates verify `SHA256SUMS.txt`, and **Read-Only Safety Mode** blocks all mutating operations on the Rust side.
- **Bilingual (EN / RU)**: instant live switching of the entire UI, tooltips, diagnostics, and all 67 mascot quote pools.

---

## Visual Engine

### Holographic Core (18 WebGL2 GLSL Shaders)
Pure procedural 60 FPS GLSL ES 3.00 shaders reacting live to CPU, network throughput, pointer parallax, and click pulses:

| Group | Shaders |
| --- | --- |
| **Aegis Originals (4)** | `aegis` *(Orbital Sphere)* · `singularity` *(Black Hole)* · `prism` *(Hex Crystal)* · `pulse` *(Plasma Ribbons)* |
| **Games (6)** | `hextech` *(LoL)* · `mechanicus` *(WH40k)* · `ender` *(Minecraft)* · `void` *(Warframe)* · `portal_ring` *(Portal)* · `triforce` *(Zelda)* · `cyberpunk` *(CP2077)* |
| **Anime & Sci-Fi (7)** | `arc_reactor` *(Iron Man)* · `tardis` *(Doctor Who)* · `sharingan` *(Naruto)* · `at_field` *(Evangelion)* · `pokeball` *(Pokémon)* · `stargate` *(Stargate)* · `matrix` *(The Matrix)* |

### Mascot Mode (67 HD Companions)
Supports **HD 3D PNG renders**, **Canvas2D procedural mode**, and **manual custom Mascot/Core uploads** (with magic-byte, RGBA alpha, resolution `128–2048px`, and aspect ratio validation), plus quick search filtering in Settings.

| Universe | Companions |
| --- | --- |
| **Original Aegis (4)** | `owl` · `fox` · `cat` · `ghost` *(with synthesized WebAudio cyber-vocalizations)* |
| **Warframe, 1999 & XX99 Protoframes (21)** | `ordis` *(voiced)* · `excalibur` *(voiced)* · `umbra` *(voiced)* · `volt` · `mag` · `mesa` · `wisp` · `gauss` · **The Hex & Encore:** `arthur` · `aoi` · `amir` · `eleanor` · `lettie` · `quincy` · `flare` · `kaya` · `velimir` · `minerva` · **La Cathédrale (XX99):** `marie` · `lyon` · `roathe` |
| **League of Legends (7)** | `poro` *(voiced)* · `blitz` *(EN + official RU voices)* · `jinx` · `thresh` · `jhin` · `teemo` · `ahri` |
| **Games (17)** | `servoskull` *(voiced)* · `spacemarine` *(voiced)* · `allay` *(voiced)* · `creeper` *(voiced)* · `bt7274` · `claptrap` · `v1` · `hk47` · `glados` · `wheatley` · `companioncube` · `doomslayer` · `masterchief` · `samus` · `pipboy` · `hollowknight` · `sans` |
| **Anime (13)** | `tachikoma` · `eva01` · `pikachu` · `totoro` · `pochita` · `chopper` · `gundam` · `alphonse` · `gojo` · `luffy` · `naruto` · `zero_two` · `levi` |
| **Series & Sci-Fi (5)** | `grogu` · `r2d2` · `bmo` · `bender` · `dalek` |

---

## Core Modules

### 1. Live Telemetry 2.0 (`src-tauri/src/telemetry.rs`)
- **CPU & Thermals**: total load, per-thread bar graph, 3-minute SVG sparkline, load average, uptime, and thermal sensors (`sysinfo` + `/sys/class/thermal`).
- **GPU Telemetry**: native Linux AMD `sysfs` (utilization, VRAM, temp, fan) + NVIDIA `nvidia-smi` (Linux & Windows) with smart 4s caching.
- **Memory, Disks & Battery**: RAM/Swap, multi-disk mount breakdown, live network RX/TX speed, and laptop battery status.
- **Interactive Process Manager**: real-time filter by name/PID (preserving focus & scroll), `CPU`/`RAM` sorting, protected `SIGTERM` (blocks PID `0`/`1`/self), and 1-click JSON snapshot export.
- **System Audio**: PipeWire/PulseAudio (`pactl`) on Linux and CoreAudio on Windows + live WebAudio FFT audio-reactivity.

### 2. DevOps Deck 4.0 (`src-tauri/src/devops.rs`, `src-tauri/src/infra.rs`)
- **Docker**: `docker ps -a`, 1-click `start`/`stop`/`restart`, shell `exec`, and live logs.
- **Services**: `systemd` (system & `--user`) on Linux and Windows Services (`Get-Service`) with journal/event logs.
- **Kubernetes**: context switcher (`kubectl config use-context`), pod status, and live-tailing pod logs (`Live: On/Off`).
- **Log Viewer 2.0**: instant `grep` filter, `ERROR`/`WARN` syntax highlighting, **Copy**, **Save `.log`**, and **Ask `/ai`** log analysis.
- **Watchdog & Monitoring**: concurrent TCP/HTTP latency probes, Prometheus & Zabbix alerts with severity filter, GitHub Actions CI tracker (3m rate-limit-safe polling), SSH `~/.ssh/config` quick-connect, and **Incident Reactions** (pulse + alert quote on failures).

### 3. Command Palette, Runbooks & AI Copilot (`src-tauri/src/palette.rs`)
Press **`Ctrl+K`** anywhere inside the HUD:
- **Network & System**: `/ports`, `/ip`, `/docker`, `/ping <host>`, `/http <url>`, `/clip`, `/timer <dur> [label]`
- **Dev Utilities**: `/b64e`, `/b64d`, `/jwt`, `/json`, `/calc <expr>`
- **Automation & AI**: `/runbook <cmd1> ;; <cmd2>`, `/ai <prompt>`, `/ai-health` *(Ollama / OpenAI-compatible)*, plus customizable **Quick Snippets**
- **Drag & Drop Inspector**: drop any file onto the companion stage for instant **SHA-256** checksum & JSON syntax validation
- **Shell Runner**: `/run <cmd>` *(10s timeout; automatically blocked when Read-Only Safety Mode is enabled)*

### 4. Windowing, Security & Auto-Updater
- **Layouts**: Full HUD (`440×680`), Compact (`240×256`), Frameless Floating Pet (`240×260`), 4-corner edge-snap, persistent window bounds, Night Dim, and Ghost Click-Through.
- **KDE Plasma Wayland**: native KWin D-Bus `Always on Top` support.
- **Shortcuts**: `Alt+Shift+A` (global summon, configurable) · `Ctrl+K` (palette) · `Ctrl+Shift+F` (floating mode) · `Ctrl+Shift+M` (Core ↔ Mascot) · `Esc` (close modal).
- **Config & Updates**: `schema_version` migrations, secret-free JSON export/import, built-in **Diagnostics**, and 1-click self-updater with **`SHA256SUMS.txt`** verification and GitHub API rate-limit fallback.

---

## Requirements & Build

- **Linux**: Rust 1.80+, Node.js 20+, `webkit2gtk-4.1`, `gtk+-3.0`, `libappindicator`, `libasound2-dev` (optional CLIs: `docker`, `kubectl`, `systemctl`, `ss`, `ip`, `wl-paste`, `notify-send`, `pactl`, `secret-tool`).
- **Windows 10 / 11**: Rust 1.80+ (MSVC), Node.js 20+, Microsoft Edge WebView2.

### Build, Test & Run

```bash
# Install frontend dependencies
npm install

# Run frontend unit tests (Vitest: utils, i18n EN/RU parity, 67 mascots & 92 voices)
npm test

# Run Rust linter & unit tests (18 tests)
cargo clippy --manifest-path src-tauri/Cargo.toml -- -D warnings
cargo test --manifest-path src-tauri/Cargo.toml

# Run in development mode
npm run tauri dev

# Build release installers (AppImage/deb/rpm on Linux, NSIS/MSI on Windows)
npm run tauri build
```

---

## Project Structure

```text
aegis-companion/
├── public/assets/
│   ├── mascots/          # 67 optimized HD PNG mascots (transparent RGBA)
│   └── voices/           # 92 normalized MP3 voice clips (EN/RU)
├── src/
│   ├── main.ts           # HUD shell, panels, shortcuts, updater UI
│   ├── store.ts          # AppStore & DEFAULT_CONFIG (schema v1)
│   ├── catalog.ts        # 18 Core & 67 Mascot registry
│   ├── quotes.ts         # Bilingual EN/RU quotes + voice mapping
│   ├── voice.ts          # Native Rust rodio bridge + WebAudio fallback
│   ├── i18n.ts           # Full EN/RU dictionary
│   ├── utils.ts          # Safe HTML escaping, formatters, sparklines
│   └── renderer/         # WebGL2 GLSL 18-core engine & Canvas2D fallback
└── src-tauri/src/
    ├── lib.rs            # Tauri v2 commands, tray, Read-Only guard
    ├── telemetry.rs      # CPU, GPU, disks, battery, processes, thermals
    ├── devops.rs         # Docker, systemd/Windows Services, Watchdog
    ├── infra.rs          # SSH, Kubernetes, GitHub CI, Prometheus/Zabbix
    ├── palette.rs        # Offline command palette + Read-Only enforcement
    ├── audio.rs          # PipeWire/CoreAudio + rodio MP3 voice thread
    ├── packs.rs          # Custom Mascot/Core validation & quote packs
    ├── secrets.rs        # OS Keyring / Windows DPAPI secret storage
    ├── config.rs         # Versioned config persistence & export/import
    └── system.rs         # Auto-updater (SHA-256), hotkey, LLM, URL guard
```

See [ROADMAP.md](ROADMAP.md) for the full version history and [TESTING_V1.md](TESTING_V1.md) for the release verification checklist.
