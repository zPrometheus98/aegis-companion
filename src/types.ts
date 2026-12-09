export type VisualMode = "core" | "mascot";
export type CoreVariant =
  | "aegis"
  | "singularity"
  | "prism"
  | "pulse"
  | "hextech"
  | "mechanicus"
  | "ender"
  | "void"
  | "arc_reactor"
  | "portal_ring"
  | "tardis"
  | "triforce"
  | "sharingan"
  | "at_field"
  | "pokeball"
  | "stargate"
  | "cyberpunk"
  | "matrix"
  | (string & {});
export type MascotVariant =
  | "owl"
  | "fox"
  | "cat"
  | "ghost"
  | "poro"
  | "blitz"
  | "servoskull"
  | "spacemarine"
  | "allay"
  | "creeper"
  | "ordis"
  | "excalibur"
  | "umbra"
  | "bt7274"
  | "claptrap"
  | "v1"
  | "hk47"
  | "glados"
  | "tachikoma"
  | "doomslayer"
  | "masterchief"
  | "samus"
  | "pipboy"
  | "wheatley"
  | "companioncube"
  | "hollowknight"
  | "sans"
  | "eva01"
  | "pikachu"
  | "totoro"
  | "pochita"
  | "chopper"
  | "gundam"
  | "alphonse"
  | "grogu"
  | "r2d2"
  | "bmo"
  | "bender"
  | "dalek"
  | "jinx"
  | "thresh"
  | "jhin"
  | "teemo"
  | "ahri"
  | "gojo"
  | "luffy"
  | "naruto"
  | "zero_two"
  | "levi"
  | "volt"
  | "mag"
  | "mesa"
  | "wisp"
  | "gauss"
  | "arthur"
  | "aoi"
  | "amir"
  | "eleanor"
  | "lettie"
  | "quincy"
  | "flare"
  | "kaya"
  | "velimir"
  | "minerva"
  | "marie"
  | "lyon"
  | "roathe"
  | (string & {});
export type ThemeId = "cyan" | "crimson" | "gold" | "emerald";
export type StatusLevel = "nominal" | "elevated" | "critical";

export interface TempReading {
  label: string;
  temp_c: number;
}

export interface ProcessInfo {
  pid: number;
  name: string;
  cpu_pct: number;
  mem_mb: number;
}

export interface GpuReading {
  name: string;
  vendor: string;
  util_pct: number | null;
  vram_used_mb: number | null;
  vram_total_mb: number | null;
  temp_c: number | null;
  fan_pct: number | null;
}

export interface DiskInfo {
  mount: string;
  used_gb: number;
  total_gb: number;
  pct: number;
}

export interface BatteryInfo {
  pct: number;
  status: string;
}

export interface TelemetrySnapshot {
  cpu_total: number;
  cpu_cores: number[];
  mem_used_mb: number;
  mem_total_mb: number;
  mem_pct: number;
  swap_used_mb: number;
  swap_total_mb: number;
  net_rx_kbps: number;
  net_tx_kbps: number;
  disk_used_gb: number;
  disk_total_gb: number;
  disk_pct: number;
  disks?: DiskInfo[];
  battery?: BatteryInfo | null;
  max_temp_c: number | null;
  temps: TempReading[];
  load_avg: [number, number, number];
  uptime_secs: number;
  hostname: string;
  top_processes: ProcessInfo[];
  gpus: GpuReading[];
  status_level: StatusLevel;
}

export interface WatchdogTarget {
  id: string;
  name: string;
  kind: "tcp" | "http";
  target: string;
  enabled: boolean;
}

export interface QuickSnippet {
  id: string;
  name: string;
  command: string;
}

export interface AppConfig {
  schema_version: number;
  visual_mode: VisualMode;
  core_variant: CoreVariant;
  mascot_variant: MascotVariant;
  theme: ThemeId;
  compact_mode: boolean;
  floating_mode: boolean;
  quotes_enabled: boolean;
  always_on_top: boolean;
  watched_units: string[];
  watchdog_targets: WatchdogTarget[];
  quick_snippets: QuickSnippet[];
  alert_cpu_temp_c: number;
  alert_cpu_pct: number;
  monitoring_kind: "prometheus" | "zabbix";
  monitoring_url: string;
  monitoring_token: string;
  monitoring_min_severity: "info" | "warning" | "critical";
  sfx_enabled: boolean;
  night_mode: boolean;
  llm_enabled: boolean;
  llm_endpoint: string;
  llm_model: string;
  llm_api_key: string;
  auto_check_updates: boolean;
  window_opacity: number;
  mascot_hd_skins: boolean;
  language: "en" | "ru";
  global_hotkey: string;
  window_x: number | null;
  window_y: number | null;
  window_w: number | null;
  window_h: number | null;
  github_repos: string[];
  voice_enabled: boolean;
  voice_volume: number;
  voice_on_idle: boolean;
  voice_alerts_enabled: boolean;
  read_only_mode: boolean;
}

export interface DockerContainer {
  id: string;
  name: string;
  image: string;
  status: string;
  state: string;
  ports: string;
}

export interface DockerListResult {
  available: boolean;
  error: string | null;
  containers: DockerContainer[];
}

export interface SystemdUnitStatus {
  unit: string;
  active_state: string;
  sub_state: string;
  load_state: string;
  description: string;
  is_user: boolean;
}

export interface WatchdogResult {
  id: string;
  name: string;
  kind: string;
  target: string;
  up: boolean;
  latency_ms: number | null;
  detail: string;
}

export interface PaletteOutput {
  ok: boolean;
  title: string;
  body: string;
  elapsed_ms: number;
}

export interface AudioStatus {
  available: boolean;
  volume_pct: number;
  muted: boolean;
}

export interface CustomQuotePack {
  name: string;
  mascot: string;
  idle: string[];
  click: string[];
  alert: string[];
}

export interface DiagnosticsReport {
  app_version: string;
  schema_version: number;
  os: string;
  arch: string;
  config_path: string;
  custom_visuals_count: number;
  tools: { name: string; available: boolean }[];
}

export interface CustomVisual {
  id: string;
  kind: "mascot" | "core";
  label: string;
  animation: string;
  data_url: string;
  width: number;
  height: number;
  size_bytes: number;
}

export interface SshHostEntry {
  alias: string;
  user: string | null;
  port: string | null;
}

export interface K8sPodInfo {
  name: string;
  namespace: string;
  phase: string;
  ready: string;
  restarts: number;
}

export interface K8sPodListResult {
  available: boolean;
  error: string | null;
  pods: K8sPodInfo[];
}

export interface K8sContextsResult {
  current: string | null;
  contexts: string[];
  error: string | null;
}

export interface GitHubCiRun {
  repo: string;
  workflow: string;
  branch: string;
  sha: string;
  status: string;
  conclusion: string;
  html_url: string;
}

export interface GitHubCiResult {
  runs: GitHubCiRun[];
  error: string | null;
}

export interface MonitoringAlert {
  source: string;
  title: string;
  severity: string;
}

export interface MonitoringResult {
  configured: boolean;
  error: string | null;
  alerts: MonitoringAlert[];
}

export interface UpdateCheckResult {
  current_version: string;
  latest_version: string | null;
  update_available: boolean;
  release_url: string;
  asset_name: string | null;
  asset_url: string | null;
  asset_size_bytes: number | null;
  checksums_url: string | null;
  can_self_update: boolean;
  release_notes: string | null;
  message: string;
}

export interface UpdateInstallResult {
  ok: boolean;
  restarting: boolean;
  saved_path: string | null;
  message: string;
}
