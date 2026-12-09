import { invoke } from "@tauri-apps/api/core";
import { getCurrentWindow, LogicalSize } from "@tauri-apps/api/window";
import type {
  AppConfig,
  AudioStatus,
  CustomQuotePack,
  CustomVisual,
  DockerListResult,
  GitHubCiResult,
  K8sContextsResult,
  K8sPodListResult,
  MonitoringResult,
  PaletteOutput,
  SshHostEntry,
  SystemdUnitStatus,
  TelemetrySnapshot,
  UpdateCheckResult,
  UpdateInstallResult,
  WatchdogResult,
  WatchdogTarget,
} from "./types";

export function isTauriRuntime(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

export const api = {
  getTelemetry: () => invoke<TelemetrySnapshot>("get_telemetry"),
  getConfig: () => invoke<AppConfig>("get_config"),
  updateConfig: (newConfig: AppConfig) =>
    invoke<AppConfig>("update_config", { newConfig }),
  getDockerContainers: () => invoke<DockerListResult>("get_docker_containers"),
  runDockerAction: (containerId: string, action: "start" | "stop" | "restart") =>
    invoke<string>("run_docker_action", { containerId, action }),
  getDockerLogs: (containerId: string, tail = 60) =>
    invoke<string>("get_docker_logs", { containerId, tail }),
  openDockerExec: (containerId: string) =>
    invoke<string>("open_docker_exec", { containerId }),
  getSystemdUnits: (units: string[]) =>
    invoke<SystemdUnitStatus[]>("get_systemd_units", { units }),
  runSystemdAction: (unit: string, action: "start" | "stop" | "restart", isUser: boolean) =>
    invoke<string>("run_systemd_action", { unit, action, isUser }),
  getSystemdLogs: (unit: string, isUser: boolean, lines = 50) =>
    invoke<string>("get_systemd_logs", { unit, isUser, lines }),
  checkWatchdog: (targets: WatchdogTarget[]) =>
    invoke<WatchdogResult[]>("check_watchdog", { targets }),
  runPaletteCommand: (input: string) =>
    invoke<PaletteOutput>("run_palette_command", { input }),
  notifyDesktop: (title: string, body: string, urgency: "low" | "normal" | "critical" = "normal") =>
    invoke<void>("notify_desktop", { title, body, urgency }),
  getAudioStatus: () => invoke<AudioStatus>("get_audio_status"),
  setAudioVolume: (pct: number) => invoke<AudioStatus>("set_audio_volume", { pct }),
  toggleAudioMute: () => invoke<AudioStatus>("toggle_audio_mute"),
  playMascotVoice: (path: string, volume: number) =>
    invoke<number>("play_mascot_voice", { path, volume }),
  stopMascotVoice: () => invoke<void>("stop_mascot_voice"),
  getCustomPacks: () => invoke<CustomQuotePack[]>("get_custom_packs"),
  saveCustomQuotePack: (pack: CustomQuotePack) =>
    invoke<CustomQuotePack>("save_custom_quote_pack", { pack }),
  listCustomVisuals: () => invoke<CustomVisual[]>("list_custom_visuals"),
  addCustomVisual: (kind: "mascot" | "core", label: string, animation: string, dataBase64: string) =>
    invoke<CustomVisual>("add_custom_visual", { kind, label, animation, dataBase64 }),
  deleteCustomVisual: (id: string) => invoke<void>("delete_custom_visual", { id }),
  getSshHosts: () => invoke<SshHostEntry[]>("get_ssh_hosts"),
  openSshHost: (alias: string) => invoke<string>("open_ssh_host", { alias }),
  getK8sPods: (namespace?: string) => invoke<K8sPodListResult>("get_k8s_pods", { namespace }),
  getK8sLogs: (namespace: string, pod: string, tail = 60) =>
    invoke<string>("get_k8s_logs", { namespace, pod, tail }),
  getK8sContexts: () => invoke<K8sContextsResult>("get_k8s_contexts"),
  switchK8sContext: (context: string) => invoke<string>("switch_k8s_context", { context }),
  getGitHubCiRuns: () => invoke<GitHubCiResult>("get_github_ci_runs"),
  getMonitoringAlerts: () => invoke<MonitoringResult>("get_monitoring_alerts"),
  getClipboardText: () => invoke<string | null>("get_clipboard_text"),
  getAutostartEnabled: () => invoke<boolean>("get_autostart_enabled"),
  setAutostartEnabled: (enabled: boolean) => invoke<boolean>("set_autostart_enabled", { enabled }),
  snapWindowCorner: (corner: "top-left" | "top-right" | "bottom-left" | "bottom-right") =>
    invoke<void>("snap_window_corner", { corner }),
  setClickThrough: (enabled: boolean) => invoke<boolean>("set_click_through", { enabled }),
  updateGlobalHotkey: (hotkey: string) => invoke<string>("update_global_hotkey", { hotkey }),
  saveWindowBounds: () => invoke<void>("save_window_bounds"),
  askLocalLlm: (prompt: string) => invoke<string>("ask_local_llm", { prompt }),
  checkForUpdates: () => invoke<UpdateCheckResult>("check_for_updates"),
  installUpdate: (downloadUrl: string, assetName: string, checksumsUrl?: string | null) =>
    invoke<UpdateInstallResult>("install_update", {
      downloadUrl,
      assetName,
      checksumsUrl: checksumsUrl ?? null,
    }),
  openExternalUrl: (url: string) => invoke<void>("open_external_url", { url }),
  openConfigDir: () => invoke<string>("open_config_dir"),
  resetConfig: () => invoke<AppConfig>("reset_config"),
  getDiagnostics: () => invoke<import("./types").DiagnosticsReport>("get_diagnostics"),
  killProcess: (pid: number) => invoke<string>("kill_process", { pid }),
  exportConfigJson: () => invoke<string>("export_config_json"),
  importConfigJson: (raw: string) => invoke<AppConfig>("import_config_json", { raw }),
};

export const winApi = {
  async startDrag(): Promise<void> {
    if (!isTauriRuntime()) return;
    await getCurrentWindow().startDragging();
  },
  async setAlwaysOnTop(value: boolean): Promise<void> {
    if (!isTauriRuntime()) return;
    await invoke<boolean>("set_always_on_top", { enabled: value });
  },
  async setWindowLayout(mode: "full" | "compact" | "floating"): Promise<void> {
    if (!isTauriRuntime()) return;
    const win = getCurrentWindow();
    if (mode === "floating") {
      await win.setSize(new LogicalSize(240, 260));
    } else if (mode === "compact") {
      await win.setSize(new LogicalSize(240, 256));
    } else {
      await win.setSize(new LogicalSize(440, 680));
    }
  },
  async hideToTray(): Promise<void> {
    if (!isTauriRuntime()) return;
    await getCurrentWindow().hide();
  },
  async close(): Promise<void> {
    if (!isTauriRuntime()) return;
    await getCurrentWindow().close();
  },
};
