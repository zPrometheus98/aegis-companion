# Aegis Companion

Lightweight, native Linux desktop HUD & DevOps companion built with **Tauri v2 (Rust)**, **WebGL2 / GLSL**, and **TypeScript**.

Designed for daily Linux / KDE Plasma (Wayland & X11) workflows: real-time system telemetry, Docker & `systemd` control, TCP/HTTP watchdog probes, and an offline local command palette — paired with a 60 FPS GPU-accelerated holographic core and 12 articulated desktop mascots that react live to system load and alerts.

---

## Highlights

- **Tiny footprint**: Rust backend + native WebKitGTK window (~29 KB gzipped JS, zero Electron overhead). Automatic FPS throttling when unfocused and full pause when hidden.
- **No stubs or fake data**: every metric, container action, `systemd` query, watchdog probe, and palette command runs directly against your local Linux host.
- **Hybrid visual engine**: switch on the fly between **8 WebGL2 GLSL holographic cores** and **12 articulated 60 FPS mascots** (including canon characters from League of Legends, Warhammer 40k, Minecraft, and Warframe).
- **Frameless transparent HUD + compact widget**: pin always-on-top, collapse into a `240x256` floating widget, or minimize to the KDE system tray.

---

## Visual Modes

### Holographic Core (8 WebGL2 GLSL Shaders)

| ID | Style | Description |
| --- | --- | --- |
| `aegis` | Aegis Sphere | Dual-layer micro-circuit holographic sphere with Fresnel rim and 3 tilted orbital rings |
| `singularity` | Black Hole | Event horizon with photon ring, gravitational lensing arcs, and swirling accretion disk |
| `prism` | Hex Crystal | Faceted rotating hexagonal crystal with internal honeycomb lattice and radar arcs |
| `pulse` | Astra Plasma | 5 intertwined harmonic plasma ribbons reacting to CPU and network throughput |
| `hextech` | League of Legends | Brass runic rings orbiting a volatile blue Hextech arcane crystal with lightning arcs |
| `mechanicus` | Warhammer 40k | Rotating 12-tooth steel Mechanicus cogwheel, binary ring, and crimson ocular cogitator |
| `ender` | Minecraft | Voxelized End Portal frame with an emerald Eye of Ender tracking the pointer |
| `void` | Warframe | Sculpted Orokin ivory-and-gold Ayatan petals with swirling Void energy tendrils |

### Mascot Mode (12 Companions)

| ID | Universe | Description |
| --- | --- | --- |
| `owl` | Original | Studio-rendered obsidian-titanium cyber-owl sentinel with 3D cursor tilt and status glow |
| `fox` | Original | Segmented carbon-titanium cyber-fox with articulated servo ears and plasma thrusters |
| `cat` | Original | Ceramic cyber-cat drone with 6-segment articulated tail, OLED scanlines, and tracking eyes |
| `ghost` | Original | 8 dual-faceted titanium petals orbiting a multi-element optical aperture lens |
| `poro` | League of Legends | Canon Freljord Poro with ribbed ram horns, fluffy fur, glossy eyes, and wagging tongue |
| `blitz` | League of Legends | Blitzcrank steam golem with venting shoulder pipes, glowing chest grate, and Static Field arcs |
| `servoskull` | Warhammer 40k | Jawless Servo-Skull with anti-grav turbine, Cog Mechanicus badge, Purity Seal, and augmetic reticle |
| `spacemarine` | Warhammer 40k | Primaris Mk X Ultramarine ceramite helmet with vox-grille respirator and crimson lenses |
| `allay` | Minecraft | Pixel-exact 8x8 isometric voxel Allay with flapping translucent wings and floating notes |
| `creeper` | Minecraft | Pixel-exact 8x8 isometric Creeper that swells, flashes, and charges into Charged Creeper on high load |
| `ordis` | Warframe | Faceted blue Cephalon crystal with diagonal fracture, voice equalizer, and crimson glitch bursts |
| `excalibur` | Warframe | Eyeless Excalibur Umbra biomechanical helmet with central gold horn-crest and Void channels |

---

## Functional Modules

### 1. Live System Telemetry (`src-tauri/src/telemetry.rs`)
- CPU total utilization + per-thread live bar graph.
- RAM / Swap usage, root disk `/` usage, live network RX/TX speed, load average, and uptime.
- Thermal sensors (`sysinfo` + `/sys/class/thermal` fallback) and top 6 processes by CPU.
- Visual state automatically shifts across `nominal` (cyan), `elevated` (amber), and `critical` (crimson).

### 2. DevOps Deck (`src-tauri/src/devops.rs`)
- **Docker**: live `docker ps -a`, one-click `start` / `stop` / `restart`, and live `docker logs` modal viewer.
- **systemd**: auto-detects system and `--user` units, add/remove watched units in UI, `start` / `restart` (via `pkexec` for system units), and `journalctl` log viewer.
- **Watchdog**: concurrent TCP/HTTP probes with latency in `ms` and native desktop alerts (`notify-send`) on UP/DOWN transitions.

### 3. Local Command Palette (`Ctrl+K`, `src-tauri/src/palette.rs`)
Offline-first quick runner with zero external API keys required:
- `/ports` — listening TCP/UDP sockets (`ss -tulnp`)
- `/ip` — network interfaces and addresses (`ip -br a`)
- `/docker` — running containers summary
- `/ping <host>` — 3-packet ICMP ping
- `/http <url>` — HTTP status, headers, and latency probe
- `/b64e <text>` / `/b64d <text>` — Base64 encode & decode
- `/jwt <token>` — decode JWT header and payload
- `/json <raw>` — validate and pretty-print JSON
- `/calc <expr>` — safe pure-Rust math evaluator
- `/clip` — read Wayland clipboard (`wl-paste`)
- `/mode core|mascot`, `/core <id>`, `/mascot <id>` — switch visuals
- `/run <cmd>` — execute a local shell command (10s timeout)

---

## Tech Stack & Architecture

```text
desktop_companion_v2/
├── src/
│   ├── main.ts                  # HUD layout, state, DevOps deck, palette UI
│   ├── api.ts                   # Typed Tauri invoke & window controls
│   ├── renderer/
│   │   ├── coreRenderer.ts      # WebGL2 / GLSL ES 3.00 8-variant core engine
│   │   ├── mascotRenderer.ts    # 60 FPS Canvas2D mascot engine + carbon textures
│   │   └── gameMascots.ts       # 8 canon game mascots (LoL, WH40k, MC, WF)
│   └── styles/
│       ├── tokens.css           # 3-tier design tokens
│       └── main.css             # Obsidian HUD layout & reduced-motion rules
├── public/assets/               # Custom mascot PNG & WebGL2 micro-circuit texture
└── src-tauri/src/
    ├── lib.rs                   # Tauri v2 commands & KDE system tray
    ├── telemetry.rs             # sysinfo + thermal collector
    ├── devops.rs                # Docker, systemd, Watchdog, notify-send
    ├── palette.rs               # Offline command runner + unit tests
    └── config.rs                # ~/.config/aegis-companion/config.json persistence
```

---

## Requirements (Linux & Windows)

- **Linux**: Rust 1.80+, Node.js 20+, `webkit2gtk-4.1`, `gtk+-3.0`, `libappindicator`. Optional CLIs: `docker`, `systemctl`, `kubectl`, `ss`, `ip`, `wl-paste`, `notify-send`, `pactl`.
- **Windows 10 / 11**: Rust 1.80+ (MSVC toolchain), Node.js 20+, Microsoft Edge WebView2 (preinstalled on Windows 11, auto-bootstrapped by installer). Native support for Windows Services (`Get-Service`), Event Log, CoreAudio volume/mute, Windows Terminal SSH, `Get-Clipboard`, `netstat`/`ipconfig`, and `HKCU\...\Run` autostart.

## Build & Run

```bash
# Install frontend dependencies
npm install

# Run in development mode (hot reload)
npm run tauri dev

# Run Rust unit tests
cargo test --manifest-path src-tauri/Cargo.toml

# Build optimized release binary & installers (Linux AppImage/deb/rpm or Windows .exe/.msi)
npm run tauri build
```

- **Windows CI builds**: every push to `main` automatically builds `aegis-companion.exe`, NSIS `.exe` setup, and `.msi` installer via GitHub Actions (`.github/workflows/build-windows.yml`).
- **Config location**: `~/.config/aegis-companion/config.json` on Linux, `%APPDATA%\aegis-companion\config.json` on Windows.

## Configuration & Wayland Notes

- User settings (active visual mode/variant, watched `systemd` units, watchdog targets, snippets, alert thresholds) are stored in `~/.config/aegis-companion/config.json`.
- **KDE Plasma / Wayland**: if KWin restricts client-side `always-on-top`, set a Window Rule (`Alt+F3` -> More Actions -> Keep Above Others) for `Aegis Companion`.
