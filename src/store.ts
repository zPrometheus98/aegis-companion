import type {
  AppConfig,
  AudioStatus,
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
  WatchdogResult,
} from "./types";

export type ActiveTab = "telemetry" | "devops" | "palette" | "settings";
export type DevOpsSubTab = "docker" | "systemd" | "watchdog" | "ssh" | "k8s" | "ci" | "alerts";

export interface AppStore {
  config: AppConfig;
  autostart: boolean;
  telemetry: TelemetrySnapshot | null;
  audio: AudioStatus | null;
  docker: DockerListResult | null;
  systemd: SystemdUnitStatus[];
  watchdog: WatchdogResult[];
  sshHosts: SshHostEntry[];
  k8s: K8sPodListResult | null;
  k8sContexts: K8sContextsResult | null;
  githubCi: GitHubCiResult | null;
  monitoring: MonitoringResult | null;
  clipboardHistory: string[];
  customVisuals: CustomVisual[];
  activeTab: ActiveTab;
  devopsSub: DevOpsSubTab;
  paletteOut: PaletteOutput | null;
  paletteBusy: boolean;
  logModal: { title: string; content: string; live?: boolean; refresher?: () => Promise<string> } | null;
  toast: string | null;
  lastWatchdogState: Map<string, boolean>;
  lastCiState: Map<string, string>;
  updateInfo: UpdateCheckResult | null;
  updateDismissed: boolean;
  updateChecking: boolean;
  updateInstalling: boolean;
}

export const DEFAULT_CONFIG: AppConfig = {
  schema_version: 1,
  visual_mode: "core",
  core_variant: "aegis",
  mascot_variant: "owl",
  theme: "cyan",
  compact_mode: false,
  floating_mode: false,
  quotes_enabled: true,
  always_on_top: true,
  watched_units: ["docker.service", "NetworkManager.service", "sshd.service", "pipewire.service"],
  watchdog_targets: [
    { id: "cf-dns", name: "Cloudflare 1.1.1.1", kind: "tcp", target: "1.1.1.1:443", enabled: true },
    { id: "gh-api", name: "GitHub API", kind: "http", target: "https://api.github.com", enabled: true },
  ],
  quick_snippets: [
    { id: "disk", name: "Disk usage", command: "df -hT -x tmpfs -x devtmpfs" },
    { id: "ports", name: "Listening ports", command: "ss -tulnp" },
    { id: "mem", name: "Memory summary", command: "free -h" },
  ],
  alert_cpu_temp_c: 85,
  alert_cpu_pct: 90,
  monitoring_kind: "prometheus",
  monitoring_url: "",
  monitoring_token: "",
  monitoring_min_severity: "warning",
  sfx_enabled: true,
  night_mode: false,
  llm_enabled: false,
  llm_endpoint: "http://127.0.0.1:11434/v1/chat/completions",
  llm_model: "llama3.2",
  llm_api_key: "",
  auto_check_updates: true,
  window_opacity: 1.0,
  mascot_hd_skins: true,
  language: "en",
  global_hotkey: "Alt+Shift+A",
  window_x: null,
  window_y: null,
  window_w: null,
  window_h: null,
  github_repos: ["zPrometheus98/aegis-companion"],
  voice_enabled: true,
  voice_volume: 0.75,
  voice_on_idle: false,
  voice_alerts_enabled: true,
  read_only_mode: false,
};

export const store: AppStore = {
  config: structuredClone(DEFAULT_CONFIG),
  autostart: false,
  telemetry: null,
  audio: null,
  docker: null,
  systemd: [],
  watchdog: [],
  sshHosts: [],
  k8s: null,
  k8sContexts: null,
  githubCi: null,
  monitoring: null,
  clipboardHistory: [],
  customVisuals: [],
  activeTab: "telemetry",
  devopsSub: "docker",
  paletteOut: null,
  paletteBusy: false,
  logModal: null,
  toast: null,
  lastWatchdogState: new Map(),
  lastCiState: new Map(),
  updateInfo: null,
  updateDismissed: false,
  updateChecking: false,
  updateInstalling: false,
};
