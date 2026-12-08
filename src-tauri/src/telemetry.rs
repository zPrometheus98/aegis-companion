use serde::Serialize;
#[cfg(target_os = "linux")]
use std::fs;
use std::time::Instant;
use sysinfo::{Components, Disks, Networks, System};

#[derive(Debug, Clone, Serialize)]
pub struct TempReading {
    pub label: String,
    pub temp_c: f32,
}

#[derive(Debug, Clone, Serialize)]
pub struct ProcessInfo {
    pub pid: u32,
    pub name: String,
    pub cpu_pct: f32,
    pub mem_mb: f64,
}

#[derive(Debug, Clone, Serialize)]
pub struct TelemetrySnapshot {
    pub cpu_total: f32,
    pub cpu_cores: Vec<f32>,
    pub mem_used_mb: u64,
    pub mem_total_mb: u64,
    pub mem_pct: f32,
    pub swap_used_mb: u64,
    pub swap_total_mb: u64,
    pub net_rx_kbps: f64,
    pub net_tx_kbps: f64,
    pub disk_used_gb: f64,
    pub disk_total_gb: f64,
    pub disk_pct: f32,
    pub max_temp_c: Option<f32>,
    pub temps: Vec<TempReading>,
    pub load_avg: [f64; 3],
    pub uptime_secs: u64,
    pub hostname: String,
    pub top_processes: Vec<ProcessInfo>,
    pub status_level: String, // "nominal" | "elevated" | "critical"
}

pub struct TelemetryCollector {
    sys: System,
    networks: Networks,
    disks: Disks,
    components: Components,
    initialized: bool,
    last_sample: Instant,
}

impl TelemetryCollector {
    /// Lightweight constructor: MUST NOT touch WMI/COM on the main GUI thread
    /// (Windows WebView2 requires STA COM on the main thread; sysinfo Components uses MTA).
    pub fn new() -> Self {
        Self {
            sys: System::new(),
            networks: Networks::new(),
            disks: Disks::new(),
            components: Components::new(),
            initialized: false,
            last_sample: Instant::now(),
        }
    }

    pub fn sample(&mut self, alert_cpu_pct: f32, alert_temp_c: f32) -> TelemetrySnapshot {
        if !self.initialized {
            self.sys.refresh_all();
            self.networks.refresh(true);
            self.disks.refresh(true);
            self.components.refresh(true);
            self.initialized = true;
        }
        let elapsed = self.last_sample.elapsed().as_secs_f64().max(0.1);
        self.last_sample = Instant::now();

        self.sys.refresh_cpu_usage();
        self.sys.refresh_memory();
        self.sys.refresh_processes(sysinfo::ProcessesToUpdate::All, true);
        self.networks.refresh(true);
        self.disks.refresh(true);
        self.components.refresh(true);

        let cpu_total = self.sys.global_cpu_usage();
        let cpu_cores: Vec<f32> = self.sys.cpus().iter().map(|c| c.cpu_usage()).collect();

        let mem_total_mb = self.sys.total_memory() / (1024 * 1024);
        let mem_used_mb = self.sys.used_memory() / (1024 * 1024);
        let mem_pct = if mem_total_mb > 0 {
            (mem_used_mb as f32 / mem_total_mb as f32) * 100.0
        } else {
            0.0
        };
        let swap_total_mb = self.sys.total_swap() / (1024 * 1024);
        let swap_used_mb = self.sys.used_swap() / (1024 * 1024);

        let mut rx_bytes: u64 = 0;
        let mut tx_bytes: u64 = 0;
        for (iface, data) in &self.networks {
            if iface == "lo" {
                continue;
            }
            rx_bytes = rx_bytes.saturating_add(data.received());
            tx_bytes = tx_bytes.saturating_add(data.transmitted());
        }
        let net_rx_kbps = (rx_bytes as f64 / 1024.0) / elapsed;
        let net_tx_kbps = (tx_bytes as f64 / 1024.0) / elapsed;

        // Primary system disk ("/" on Linux, "C:\\" on Windows) or largest mounted disk
        let mut disk_total_b: u64 = 0;
        let mut disk_avail_b: u64 = 0;
        for disk in &self.disks {
            let mp = disk.mount_point().to_string_lossy();
            if mp == "/" || mp.eq_ignore_ascii_case("C:\\") {
                disk_total_b = disk.total_space();
                disk_avail_b = disk.available_space();
                break;
            }
        }
        if disk_total_b == 0 {
            if let Some(d) = self.disks.iter().max_by_key(|d| d.total_space()) {
                disk_total_b = d.total_space();
                disk_avail_b = d.available_space();
            }
        }
        let disk_used_b = disk_total_b.saturating_sub(disk_avail_b);
        let disk_total_gb = disk_total_b as f64 / 1_073_741_824.0;
        let disk_used_gb = disk_used_b as f64 / 1_073_741_824.0;
        let disk_pct = if disk_total_b > 0 {
            (disk_used_b as f32 / disk_total_b as f32) * 100.0
        } else {
            0.0
        };

        let mut temps: Vec<TempReading> = self
            .components
            .iter()
            .filter_map(|c| {
                let t = c.temperature()?;
                if t > 0.0 && t < 150.0 {
                    Some(TempReading {
                        label: c.label().to_string(),
                        temp_c: t,
                    })
                } else {
                    None
                }
            })
            .collect();

        if temps.is_empty() {
            temps = read_sysfs_temps();
        }
        temps.sort_by(|a, b| b.temp_c.partial_cmp(&a.temp_c).unwrap_or(std::cmp::Ordering::Equal));
        let max_temp_c = temps.first().map(|t| t.temp_c);
        temps.truncate(5);

        let load = System::load_average();
        let load_avg = [load.one, load.five, load.fifteen];
        let uptime_secs = System::uptime();
        let hostname = System::host_name().unwrap_or_else(|| {
            if cfg!(target_os = "windows") {
                "windows".to_string()
            } else {
                "linux".to_string()
            }
        });

        let mut procs: Vec<ProcessInfo> = self
            .sys
            .processes()
            .values()
            .map(|p| ProcessInfo {
                pid: p.pid().as_u32(),
                name: p.name().to_string_lossy().to_string(),
                cpu_pct: p.cpu_usage(),
                mem_mb: p.memory() as f64 / (1024.0 * 1024.0),
            })
            .collect();
        procs.sort_by(|a, b| {
            b.cpu_pct
                .partial_cmp(&a.cpu_pct)
                .unwrap_or(std::cmp::Ordering::Equal)
        });
        procs.truncate(6);

        let status_level = if cpu_total >= alert_cpu_pct
            || mem_pct >= 92.0
            || max_temp_c.map(|t| t >= alert_temp_c).unwrap_or(false)
        {
            "critical"
        } else if cpu_total >= (alert_cpu_pct * 0.72)
            || mem_pct >= 80.0
            || max_temp_c.map(|t| t >= (alert_temp_c - 10.0)).unwrap_or(false)
        {
            "elevated"
        } else {
            "nominal"
        }
        .to_string();

        TelemetrySnapshot {
            cpu_total,
            cpu_cores,
            mem_used_mb,
            mem_total_mb,
            mem_pct,
            swap_used_mb,
            swap_total_mb,
            net_rx_kbps,
            net_tx_kbps,
            disk_used_gb,
            disk_total_gb,
            disk_pct,
            max_temp_c,
            temps,
            load_avg,
            uptime_secs,
            hostname,
            top_processes: procs,
            status_level,
        }
    }
}

#[cfg(target_os = "linux")]
fn read_sysfs_temps() -> Vec<TempReading> {
    let mut out = Vec::new();
    let Ok(entries) = fs::read_dir("/sys/class/thermal") else {
        return out;
    };
    for entry in entries.flatten() {
        let name = entry.file_name().to_string_lossy().to_string();
        if !name.starts_with("thermal_zone") {
            continue;
        }
        let path = entry.path();
        let Ok(raw_temp) = fs::read_to_string(path.join("temp")) else {
            continue;
        };
        let Ok(millideg) = raw_temp.trim().parse::<f32>() else {
            continue;
        };
        let temp_c = millideg / 1000.0;
        if temp_c <= 0.0 || temp_c >= 150.0 {
            continue;
        }
        let label = fs::read_to_string(path.join("type"))
            .map(|s| s.trim().to_string())
            .unwrap_or(name);
        out.push(TempReading { label, temp_c });
    }
    out
}

#[cfg(not(target_os = "linux"))]
fn read_sysfs_temps() -> Vec<TempReading> {
    Vec::new()
}
