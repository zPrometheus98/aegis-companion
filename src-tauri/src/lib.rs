mod audio;
mod cmd_util;
mod config;
mod devops;
mod infra;
mod packs;
mod palette;
mod secrets;
mod system;
mod telemetry;

use audio::AudioStatus;
use config::{AppConfig, WatchdogTarget};
use devops::{DockerListResult, SystemdUnitStatus, WatchdogResult};
use infra::{GitHubCiResult, K8sContextsResult, K8sPodListResult, MonitoringResult, SshHostEntry};
use packs::{CustomQuotePack, CustomVisual};
use palette::PaletteOutput;
use std::sync::{Arc, Mutex};
use tauri::menu::{Menu, MenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{Manager, State};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, ShortcutState};
use telemetry::{TelemetryCollector, TelemetrySnapshot};

struct AppState {
    telemetry: Arc<Mutex<TelemetryCollector>>,
    config: Mutex<AppConfig>,
}

fn log_startup_error(msg: &str) {
    let path = config::config_path()
        .parent()
        .map(|p| p.join("startup.log"))
        .unwrap_or_else(|| std::path::PathBuf::from("aegis-startup.log"));
    if let Some(parent) = path.parent() {
        let _ = std::fs::create_dir_all(parent);
    }
    let _ = std::fs::write(&path, format!("{msg}\n"));
}

#[tauri::command]
async fn get_telemetry(state: State<'_, AppState>) -> Result<TelemetrySnapshot, String> {
    let (alert_cpu, alert_temp) = {
        let cfg = state.config.lock().unwrap();
        (cfg.alert_cpu_pct, cfg.alert_cpu_temp_c)
    };
    let collector = Arc::clone(&state.telemetry);
    tokio::task::spawn_blocking(move || {
        let mut guard = collector.lock().unwrap();
        guard.sample(alert_cpu, alert_temp)
    })
    .await
    .map_err(|e| format!("Telemetry worker error: {e}"))
}

#[tauri::command]
fn get_config(state: State<AppState>) -> AppConfig {
    state.config.lock().unwrap().clone()
}

#[tauri::command]
fn update_config(state: State<AppState>, mut new_config: AppConfig) -> Result<AppConfig, String> {
    {
        let existing = state.config.lock().unwrap();
        if new_config.monitoring_token.is_empty() && !existing.monitoring_token.is_empty() {
            new_config.monitoring_token = existing.monitoring_token.clone();
        }
        if new_config.llm_api_key.is_empty() && !existing.llm_api_key.is_empty() {
            new_config.llm_api_key = existing.llm_api_key.clone();
        }
    }
    config::save_config(&new_config)?;
    let mut cfg = state.config.lock().unwrap();
    *cfg = new_config.clone();
    Ok(new_config)
}

#[tauri::command]
async fn get_docker_containers() -> DockerListResult {
    devops::list_docker_containers().await
}

#[tauri::command]
async fn run_docker_action(
    state: State<'_, AppState>,
    container_id: String,
    action: String,
) -> Result<String, String> {
    ensure_writable(&state)?;
    devops::docker_action(&container_id, &action).await
}

#[tauri::command]
async fn get_docker_logs(container_id: String, tail: Option<u32>) -> Result<String, String> {
    devops::docker_logs(&container_id, tail.unwrap_or(60)).await
}

#[tauri::command]
async fn open_docker_exec(container_id: String) -> Result<String, String> {
    devops::open_docker_exec(&container_id).await
}

#[tauri::command]
async fn get_systemd_units(units: Vec<String>) -> Vec<SystemdUnitStatus> {
    devops::list_systemd_units(&units).await
}

#[tauri::command]
async fn run_systemd_action(
    state: State<'_, AppState>,
    unit: String,
    action: String,
    is_user: bool,
) -> Result<String, String> {
    ensure_writable(&state)?;
    devops::systemd_action(&unit, &action, is_user).await
}

#[tauri::command]
async fn get_systemd_logs(unit: String, is_user: bool, lines: Option<u32>) -> Result<String, String> {
    devops::systemd_logs(&unit, is_user, lines.unwrap_or(50)).await
}

#[tauri::command]
async fn check_watchdog(targets: Vec<WatchdogTarget>) -> Vec<WatchdogResult> {
    devops::run_watchdog_checks(targets).await
}

#[tauri::command]
async fn run_palette_command(state: State<'_, AppState>, input: String) -> Result<PaletteOutput, String> {
    let read_only = state.config.lock().map(|c| c.read_only_mode).unwrap_or(false);
    Ok(palette::execute_palette_command(&input, read_only).await)
}

#[tauri::command]
async fn notify_desktop(title: String, body: String, urgency: Option<String>) -> Result<(), String> {
    devops::send_desktop_notification(&title, &body, urgency.as_deref().unwrap_or("normal")).await
}

#[tauri::command]
async fn get_audio_status() -> AudioStatus {
    audio::get_audio_status().await
}

#[tauri::command]
async fn set_audio_volume(pct: u32) -> Result<AudioStatus, String> {
    audio::set_audio_volume(pct).await
}

#[tauri::command]
async fn toggle_audio_mute() -> Result<AudioStatus, String> {
    audio::toggle_audio_mute().await
}

#[tauri::command]
fn get_custom_packs() -> Vec<CustomQuotePack> {
    packs::load_custom_packs()
}

#[tauri::command]
fn list_custom_visuals() -> Vec<CustomVisual> {
    packs::list_custom_visuals()
}

#[tauri::command]
fn add_custom_visual(
    kind: String,
    label: String,
    animation: String,
    data_base64: String,
) -> Result<CustomVisual, String> {
    packs::add_custom_visual(&kind, &label, &animation, &data_base64)
}

#[tauri::command]
fn delete_custom_visual(id: String) -> Result<(), String> {
    packs::delete_custom_visual(&id)
}

#[tauri::command]
fn get_ssh_hosts() -> Vec<SshHostEntry> {
    infra::list_ssh_hosts()
}

#[tauri::command]
async fn open_ssh_host(alias: String) -> Result<String, String> {
    infra::launch_ssh_terminal(&alias).await
}

#[tauri::command]
async fn get_k8s_pods(namespace: Option<String>) -> K8sPodListResult {
    infra::list_k8s_pods(namespace.as_deref()).await
}

#[tauri::command]
async fn get_k8s_logs(namespace: String, pod: String, tail: Option<u32>) -> Result<String, String> {
    infra::get_k8s_pod_logs(&namespace, &pod, tail.unwrap_or(60)).await
}

#[tauri::command]
async fn get_monitoring_alerts(state: State<'_, AppState>) -> Result<MonitoringResult, String> {
    let (kind, url, token) = {
        let cfg = state.config.lock().unwrap();
        (
            cfg.monitoring_kind.clone(),
            cfg.monitoring_url.clone(),
            cfg.monitoring_token.clone(),
        )
    };
    Ok(infra::poll_monitoring_alerts(&kind, &url, &token).await)
}

#[tauri::command]
async fn get_clipboard_text() -> Option<String> {
    infra::read_clipboard_text().await
}

#[tauri::command]
fn get_autostart_enabled() -> bool {
    system::is_autostart_enabled()
}

#[tauri::command]
fn set_autostart_enabled(enabled: bool) -> Result<bool, String> {
    system::set_autostart_enabled(enabled)
}

#[tauri::command]
fn play_mascot_voice(app: tauri::AppHandle, path: String, volume: f32) -> Result<u64, String> {
    let clean = path.trim_start_matches('/');
    if !clean.starts_with("assets/voices/") || !clean.ends_with(".mp3") || clean.contains("..") {
        return Err("Invalid voice asset path".to_string());
    }

    // 1. In production builds, Tauri bundles frontendDist into asset_resolver
    let bytes = if let Some(asset) = app.asset_resolver().get(clean.to_string()) {
        asset.bytes.to_vec()
    } else {
        // 2. Dev mode fallback (public/ or ../public/)
        let candidates = [
            std::path::PathBuf::from("public").join(clean),
            std::path::PathBuf::from("../public").join(clean),
            std::path::PathBuf::from("dist").join(clean),
            std::path::PathBuf::from("../dist").join(clean),
        ];
        let mut found = None;
        for p in candidates {
            if let Ok(b) = std::fs::read(&p) {
                found = Some(b);
                break;
            }
        }
        found.ok_or_else(|| format!("Voice asset not found: {clean}"))?
    };

    audio::play_voice_bytes(bytes, volume)
}

#[derive(serde::Serialize)]
struct ToolProbe {
    name: String,
    available: bool,
}

#[derive(serde::Serialize)]
struct DiagnosticsReport {
    app_version: String,
    schema_version: u32,
    os: String,
    arch: String,
    config_path: String,
    custom_visuals_count: usize,
    tools: Vec<ToolProbe>,
}

fn probe_cli_available(bin: &str, arg: &str) -> bool {
    crate::cmd_util::hidden_std_command(bin)
        .arg(arg)
        .output()
        .map(|o| o.status.success())
        .unwrap_or(false)
}

#[tauri::command]
fn save_custom_quote_pack(pack: packs::CustomQuotePack) -> Result<packs::CustomQuotePack, String> {
    packs::save_custom_quote_pack(pack)
}

fn ensure_writable(state: &State<'_, AppState>) -> Result<(), String> {
    if state.config.lock().map(|c| c.read_only_mode).unwrap_or(false) {
        return Err("Read-Only mode is enabled: mutating action blocked".to_string());
    }
    Ok(())
}

#[tauri::command]
fn kill_process(state: State<'_, AppState>, pid: u32) -> Result<String, String> {
    ensure_writable(&state)?;
    telemetry::kill_process_by_pid(pid)
}

#[tauri::command]
fn get_diagnostics(state: State<'_, AppState>) -> DiagnosticsReport {
    let schema_version = state.config.lock().map(|c| c.schema_version).unwrap_or(1);
    let custom_visuals_count = packs::list_custom_visuals().len();
    let tools = vec![
        ToolProbe { name: "docker".to_string(), available: probe_cli_available("docker", "--version") },
        ToolProbe { name: "kubectl".to_string(), available: probe_cli_available("kubectl", "version") },
        ToolProbe { name: "ssh".to_string(), available: probe_cli_available("ssh", "-V") },
        #[cfg(not(target_os = "windows"))]
        ToolProbe { name: "systemctl".to_string(), available: probe_cli_available("systemctl", "--version") },
        #[cfg(target_os = "windows")]
        ToolProbe { name: "powershell".to_string(), available: probe_cli_available("powershell", "-Version") },
    ];
    DiagnosticsReport {
        app_version: env!("CARGO_PKG_VERSION").to_string(),
        schema_version,
        os: std::env::consts::OS.to_string(),
        arch: std::env::consts::ARCH.to_string(),
        config_path: config::config_path().to_string_lossy().to_string(),
        custom_visuals_count,
        tools,
    }
}

#[tauri::command]
fn export_config_json(state: State<'_, AppState>) -> Result<String, String> {
    let guard = state.config.lock().map_err(|_| "Config lock poisoned".to_string())?;
    config::export_config_json(&guard)
}

#[tauri::command]
fn import_config_json(state: State<'_, AppState>, raw: String) -> Result<AppConfig, String> {
    let mut guard = state.config.lock().map_err(|_| "Config lock poisoned".to_string())?;
    let next = config::parse_import_config(&raw, &guard)?;
    config::save_config(&next)?;
    *guard = next.clone();
    Ok(next)
}

#[tauri::command]
fn stop_mascot_voice() {
    audio::stop_voice();
}

#[tauri::command]
fn snap_window_corner(app: tauri::AppHandle, corner: String) -> Result<(), String> {
    let win = app
        .get_webview_window("main")
        .ok_or_else(|| "Main window not found".to_string())?;
    let monitor = win
        .current_monitor()
        .map_err(|e| e.to_string())?
        .ok_or_else(|| "No active monitor".to_string())?;
    let m_pos = monitor.position();
    let m_size = monitor.size();
    let w_size = win.outer_size().map_err(|e| e.to_string())?;
    let pad = 16i32;
    let taskbar_pad = 54i32;

    let (x, y) = match corner.as_str() {
        "top-left" => (m_pos.x + pad, m_pos.y + pad),
        "bottom-left" => (
            m_pos.x + pad,
            m_pos.y + (m_size.height as i32) - (w_size.height as i32) - taskbar_pad,
        ),
        "bottom-right" => (
            m_pos.x + (m_size.width as i32) - (w_size.width as i32) - pad,
            m_pos.y + (m_size.height as i32) - (w_size.height as i32) - taskbar_pad,
        ),
        _ => (
            m_pos.x + (m_size.width as i32) - (w_size.width as i32) - pad,
            m_pos.y + pad,
        ),
    };
    win.set_position(tauri::PhysicalPosition::new(x, y))
        .map_err(|e| format!("Failed to position window: {e}"))
}

#[tauri::command]
fn set_click_through(app: tauri::AppHandle, enabled: bool) -> Result<bool, String> {
    let win = app
        .get_webview_window("main")
        .ok_or_else(|| "Main window not found".to_string())?;
    win.set_ignore_cursor_events(enabled)
        .map_err(|e| format!("Failed to toggle click-through: {e}"))?;
    Ok(enabled)
}

#[tauri::command]
fn set_always_on_top(app: tauri::AppHandle, enabled: bool) -> Result<bool, String> {
    let win = app
        .get_webview_window("main")
        .ok_or_else(|| "Main window not found".to_string())?;
    let native_res = win.set_always_on_top(enabled);
    #[cfg(not(target_os = "windows"))]
    {
        let wayland_ok = system::apply_wayland_keep_above("Aegis Companion", enabled);
        if let Err(err) = native_res {
            if !wayland_ok {
                return Err(format!("Failed to toggle always-on-top: {err}"));
            }
        }
    }
    #[cfg(target_os = "windows")]
    {
        native_res.map_err(|e| format!("Failed to toggle always-on-top: {e}"))?;
    }
    Ok(enabled)
}

#[tauri::command]
async fn ask_local_llm(state: State<'_, AppState>, prompt: String) -> Result<String, String> {
    let (enabled, endpoint, model, api_key) = {
        let cfg = state.config.lock().unwrap();
        (
            cfg.llm_enabled,
            cfg.llm_endpoint.clone(),
            cfg.llm_model.clone(),
            cfg.llm_api_key.clone(),
        )
    };
    if !enabled {
        return Err("Local LLM bridge is disabled. Enable it in Settings tab.".to_string());
    }
    system::query_local_llm(&endpoint, &model, &api_key, &prompt).await
}

#[tauri::command]
async fn check_for_updates() -> system::UpdateCheckResult {
    system::check_github_updates().await
}

#[tauri::command]
async fn get_k8s_contexts() -> K8sContextsResult {
    infra::list_k8s_contexts().await
}

#[tauri::command]
async fn switch_k8s_context(
    state: State<'_, AppState>,
    context: String,
) -> Result<String, String> {
    ensure_writable(&state)?;
    infra::switch_k8s_context(&context).await
}

#[tauri::command]
async fn get_github_ci_runs(state: State<'_, AppState>) -> Result<GitHubCiResult, String> {
    let repos = {
        let cfg = state.config.lock().unwrap();
        cfg.github_repos.clone()
    };
    Ok(infra::fetch_github_ci_runs(&repos).await)
}

#[tauri::command]
fn update_global_hotkey(
    app: tauri::AppHandle,
    state: State<'_, AppState>,
    hotkey: String,
) -> Result<String, String> {
    let trimmed = hotkey.trim().to_string();
    if trimmed.is_empty() {
        return Err("Hotkey cannot be empty".to_string());
    }
    let old = {
        let cfg = state.config.lock().unwrap();
        cfg.global_hotkey.clone()
    };
    if !old.is_empty() {
        let _ = app.global_shortcut().unregister(old.as_str());
    }
    app.global_shortcut()
        .register(trimmed.as_str())
        .map_err(|e| format!("Failed to register hotkey '{trimmed}': {e}"))?;
    {
        let mut cfg = state.config.lock().unwrap();
        cfg.global_hotkey = trimmed.clone();
        config::save_config(&cfg)?;
    }
    Ok(trimmed)
}

#[tauri::command]
fn save_window_bounds(app: tauri::AppHandle, state: State<'_, AppState>) -> Result<(), String> {
    let Some(win) = app.get_webview_window("main") else {
        return Ok(());
    };
    let mut cfg = state.config.lock().unwrap();
    if cfg.compact_mode || cfg.floating_mode {
        return Ok(());
    }
    if let Ok(pos) = win.outer_position() {
        cfg.window_x = Some(pos.x);
        cfg.window_y = Some(pos.y);
    }
    if let Ok(size) = win.inner_size() {
        let scale = win.scale_factor().unwrap_or(1.0);
        let lw = (size.width as f64 / scale).round() as u32;
        let lh = (size.height as f64 / scale).round() as u32;
        if lw >= 220 && lh >= 220 {
            cfg.window_w = Some(lw);
            cfg.window_h = Some(lh);
        }
    }
    config::save_config(&cfg)
}

#[tauri::command]
async fn install_update(
    app: tauri::AppHandle,
    download_url: String,
    asset_name: String,
    checksums_url: Option<String>,
) -> Result<system::UpdateInstallResult, String> {
    let res = system::install_github_update(&download_url, &asset_name, checksums_url.as_deref()).await?;
    if res.restarting {
        let handle = app.clone();
        tauri::async_runtime::spawn(async move {
            tokio::time::sleep(std::time::Duration::from_millis(350)).await;
            handle.exit(0);
        });
    }
    Ok(res)
}

#[tauri::command]
fn open_external_url(url: String) -> Result<(), String> {
    system::open_external_url(&url)
}

#[tauri::command]
fn open_config_dir() -> Result<String, String> {
    system::open_config_folder()
}

#[tauri::command]
fn reset_config(state: State<AppState>) -> Result<AppConfig, String> {
    let mut def = AppConfig::default();
    // Preserve existing stored secrets unless user explicitly clears them
    let existing = state.config.lock().unwrap().clone();
    def.monitoring_token = existing.monitoring_token;
    def.llm_api_key = existing.llm_api_key;
    config::save_config(&def)?;
    let mut cfg = state.config.lock().unwrap();
    *cfg = def.clone();
    Ok(def)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    std::panic::set_hook(Box::new(|info| {
        log_startup_error(&format!("PANIC: {info}"));
    }));

    let initial_cfg = config::load_config();
    let app_state = AppState {
        telemetry: Arc::new(Mutex::new(TelemetryCollector::new())),
        config: Mutex::new(initial_cfg),
    };

    tauri::Builder::default()
        .plugin(
            tauri_plugin_global_shortcut::Builder::new()
                .with_handler(|app, _shortcut, event| {
                    if event.state() == ShortcutState::Pressed {
                        if let Some(win) = app.get_webview_window("main") {
                            let _ = win.set_ignore_cursor_events(false);
                            if win.is_visible().unwrap_or(false) {
                                let _ = win.hide();
                            } else {
                                let _ = win.show();
                                let _ = win.set_focus();
                            }
                        }
                    }
                })
                .build(),
        )
        .manage(app_state)
        .setup(|app| {
            // Register configured system-wide summon shortcut (best-effort on Wayland)
            let (hotkey, saved_bounds, want_full) = {
                let state = app.state::<AppState>();
                let cfg = state.config.lock().unwrap();
                (
                    cfg.global_hotkey.clone(),
                    (cfg.window_x, cfg.window_y, cfg.window_w, cfg.window_h),
                    !cfg.compact_mode && !cfg.floating_mode,
                )
            };
            let _ = app
                .global_shortcut()
                .register(if hotkey.is_empty() { "Alt+Shift+A" } else { hotkey.as_str() });
            if want_full {
                if let Some(win) = app.get_webview_window("main") {
                    if let (Some(w), Some(h)) = (saved_bounds.2, saved_bounds.3) {
                        if (220..=2400).contains(&w) && (220..=1600).contains(&h) {
                            let _ = win.set_size(tauri::LogicalSize::new(w as f64, h as f64));
                        }
                    }
                    if let (Some(x), Some(y)) = (saved_bounds.0, saved_bounds.1) {
                        if (-4000..=8000).contains(&x) && (-2000..=4000).contains(&y) {
                            let _ = win.set_position(tauri::PhysicalPosition::new(x, y));
                        }
                    }
                }
            }
            let show_item = MenuItem::with_id(app, "toggle", "Show / Hide Aegis", true, None::<&str>)?;
            let interactive_item =
                MenuItem::with_id(app, "interactive", "Restore Mouse Control", true, None::<&str>)?;
            let quit_item = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show_item, &interactive_item, &quit_item])?;

            let mut tray_builder = TrayIconBuilder::new()
                .menu(&menu)
                .tooltip("Aegis Companion")
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "toggle" => {
                        if let Some(win) = app.get_webview_window("main") {
                            let _ = win.set_ignore_cursor_events(false);
                            if win.is_visible().unwrap_or(false) {
                                let _ = win.hide();
                            } else {
                                let _ = win.show();
                                let _ = win.set_focus();
                            }
                        }
                    }
                    "interactive" => {
                        if let Some(win) = app.get_webview_window("main") {
                            let _ = win.set_ignore_cursor_events(false);
                            let _ = win.show();
                            let _ = win.set_focus();
                        }
                    }
                    "quit" => {
                        app.exit(0);
                    }
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        let app = tray.app_handle();
                        if let Some(win) = app.get_webview_window("main") {
                            if win.is_visible().unwrap_or(false) {
                                let _ = win.hide();
                            } else {
                                let _ = win.show();
                                let _ = win.set_focus();
                            }
                        }
                    }
                });

            if let Some(icon) = app.default_window_icon().cloned() {
                tray_builder = tray_builder.icon(icon);
            }
            if let Err(e) = tray_builder.build(app) {
                log_startup_error(&format!("Tray icon setup failed (non-fatal): {e}"));
            }

            #[cfg(not(target_os = "windows"))]
            {
                let want_top = app.state::<AppState>().config.lock().unwrap().always_on_top;
                if want_top {
                    tauri::async_runtime::spawn(async {
                        tokio::time::sleep(std::time::Duration::from_millis(550)).await;
                        let _ = system::apply_wayland_keep_above("Aegis Companion", true);
                    });
                }
            }
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_telemetry,
            get_config,
            update_config,
            get_docker_containers,
            run_docker_action,
            get_docker_logs,
            open_docker_exec,
            get_systemd_units,
            run_systemd_action,
            get_systemd_logs,
            check_watchdog,
            run_palette_command,
            notify_desktop,
            get_audio_status,
            set_audio_volume,
            toggle_audio_mute,
            play_mascot_voice,
            stop_mascot_voice,
            get_diagnostics,
            kill_process,
            export_config_json,
            import_config_json,
            get_custom_packs,
            save_custom_quote_pack,
            list_custom_visuals,
            add_custom_visual,
            delete_custom_visual,
            get_ssh_hosts,
            open_ssh_host,
            get_k8s_pods,
            get_k8s_logs,
            get_k8s_contexts,
            switch_k8s_context,
            get_github_ci_runs,
            get_monitoring_alerts,
            get_clipboard_text,
            get_autostart_enabled,
            set_autostart_enabled,
            snap_window_corner,
            set_click_through,
            set_always_on_top,
            update_global_hotkey,
            save_window_bounds,
            ask_local_llm,
            check_for_updates,
            install_update,
            open_external_url,
            open_config_dir,
            reset_config
        ])
        .run(tauri::generate_context!())
        .unwrap_or_else(|e| {
            log_startup_error(&format!("Fatal Tauri runtime error: {e}"));
            panic!("error while running Aegis Companion: {e}");
        });
}
