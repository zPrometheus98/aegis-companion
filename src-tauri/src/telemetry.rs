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
pub struct GpuReading {
    pub name: String,
    pub vendor: String,
    pub util_pct: Option<f32>,
    pub vram_used_mb: Option<u64>,
    pub vram_total_mb: Option<u64>,
    pub temp_c: Option<f32>,
    pub fan_pct: Option<u32>,
}

#[derive(Debug, Clone, Serialize)]
pub struct DiskInfo {
    pub mount: String,
    pub used_gb: f64,
    pub total_gb: f64,
    pub pct: f32,
}

#[derive(Debug, Clone, Serialize)]
pub struct BatteryInfo {
    pub pct: u8,
    pub status: String,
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
    pub disks: Vec<DiskInfo>,
    pub battery: Option<BatteryInfo>,
    pub max_temp_c: Option<f32>,
    pub temps: Vec<TempReading>,
    pub load_avg: [f64; 3],
    pub uptime_secs: u64,
    pub hostname: String,
    pub top_processes: Vec<ProcessInfo>,
    pub gpus: Vec<GpuReading>,
    pub status_level: String, // "nominal" | "elevated" | "critical"
}

pub struct TelemetryCollector {
    sys: System,
    networks: Networks,
    disks: Disks,
    components: Components,
    initialized: bool,
    last_sample: Instant,
    tick_count: u64,
    cached_gpus: Vec<GpuReading>,
    last_gpu_sample: Instant,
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
            tick_count: 0,
            cached_gpus: Vec::new(),
            last_gpu_sample: Instant::now() - std::time::Duration::from_secs(30),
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
        self.tick_count = self.tick_count.wrapping_add(1);

        self.sys.refresh_cpu_usage();
        self.sys.refresh_memory();
        self.sys.refresh_processes(sysinfo::ProcessesToUpdate::All, true);
        self.networks.refresh(false);
        self.disks.refresh(self.tick_count.is_multiple_of(10));
        self.components.refresh(self.tick_count.is_multiple_of(10));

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

        let mut all_disks: Vec<DiskInfo> = Vec::new();
        let mut seen_mounts = std::collections::HashSet::new();
        for disk in &self.disks {
            let total_b = disk.total_space();
            if total_b < 1_073_741_824 {
                continue;
            }
            let mount = disk.mount_point().to_string_lossy().to_string();
            if !seen_mounts.insert(mount.clone()) {
                continue;
            }
            let used_b = total_b.saturating_sub(disk.available_space());
            all_disks.push(DiskInfo {
                mount,
                used_gb: used_b as f64 / 1_073_741_824.0,
                total_gb: total_b as f64 / 1_073_741_824.0,
                pct: (used_b as f32 / total_b as f32) * 100.0,
            });
        }
        all_disks.truncate(6);

        let battery = read_battery_info();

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
        procs.truncate(12);

        if self.last_gpu_sample.elapsed().as_secs() >= 4 {
            self.cached_gpus = read_gpu_metrics();
            self.last_gpu_sample = Instant::now();
        }
        let gpus = self.cached_gpus.clone();
        let max_gpu_temp = gpus.iter().filter_map(|g| g.temp_c).fold(None, |acc: Option<f32>, t| {
            Some(acc.map_or(t, |cur| cur.max(t)))
        });
        let max_temp_c = match (max_temp_c, max_gpu_temp) {
            (Some(a), Some(b)) => Some(a.max(b)),
            (a, b) => a.or(b),
        };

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
            disks: all_disks,
            battery,
            max_temp_c,
            temps,
            load_avg,
            uptime_secs,
            hostname,
            top_processes: procs,
            gpus,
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

fn read_nvidia_smi() -> Vec<GpuReading> {
    #[cfg(target_os = "windows")]
    let output = crate::cmd_util::hidden_std_command("nvidia-smi")
        .args([
            "--query-gpu=name,utilization.gpu,memory.used,memory.total,temperature.gpu,fan.speed",
            "--format=csv,noheader,nounits",
        ])
        .output();
    #[cfg(not(target_os = "windows"))]
    let output = std::process::Command::new("nvidia-smi")
        .args([
            "--query-gpu=name,utilization.gpu,memory.used,memory.total,temperature.gpu,fan.speed",
            "--format=csv,noheader,nounits",
        ])
        .output();

    let Ok(out) = output else {
        return Vec::new();
    };
    if !out.status.success() {
        return Vec::new();
    }
    let text = String::from_utf8_lossy(&out.stdout);
    let mut gpus = Vec::new();
    for line in text.lines() {
        let cols: Vec<&str> = line.split(',').map(|s| s.trim()).collect();
        if cols.len() < 6 {
            continue;
        }
        gpus.push(GpuReading {
            name: cols[0].to_string(),
            vendor: "NVIDIA".to_string(),
            util_pct: cols[1].parse::<f32>().ok(),
            vram_used_mb: cols[2].parse::<u64>().ok(),
            vram_total_mb: cols[3].parse::<u64>().ok(),
            temp_c: cols[4].parse::<f32>().ok(),
            fan_pct: cols[5].parse::<u32>().ok(),
        });
    }
    gpus
}

#[cfg(target_os = "linux")]
fn read_amd_sysfs_gpus() -> Vec<GpuReading> {
    let mut out = Vec::new();
    let Ok(entries) = fs::read_dir("/sys/class/drm") else {
        return out;
    };
    for entry in entries.flatten() {
        let cname = entry.file_name().to_string_lossy().to_string();
        if !cname.starts_with("card") || cname.contains('-') {
            continue;
        }
        let dev = entry.path().join("device");
        let busy_path = dev.join("gpu_busy_percent");
        if !busy_path.exists() {
            continue;
        }
        let util_pct = fs::read_to_string(&busy_path)
            .ok()
            .and_then(|s| s.trim().parse::<f32>().ok());
        let vram_used_mb = fs::read_to_string(dev.join("mem_info_vram_used"))
            .ok()
            .and_then(|s| s.trim().parse::<u64>().ok())
            .map(|b| b / (1024 * 1024));
        let vram_total_mb = fs::read_to_string(dev.join("mem_info_vram_total"))
            .ok()
            .and_then(|s| s.trim().parse::<u64>().ok())
            .map(|b| b / (1024 * 1024));

        let mut temp_c = None;
        let mut fan_pct = None;
        if let Ok(hwmons) = fs::read_dir(dev.join("hwmon")) {
            for hw in hwmons.flatten() {
                let hp = hw.path();
                if temp_c.is_none() {
                    temp_c = fs::read_to_string(hp.join("temp1_input"))
                        .ok()
                        .and_then(|s| s.trim().parse::<f32>().ok())
                        .map(|m| m / 1000.0)
                        .filter(|&t| t > 0.0 && t < 150.0);
                }
                if fan_pct.is_none() {
                    if let Ok(pwm) = fs::read_to_string(hp.join("pwm1"))
                        .and_then(|s| s.trim().parse::<u32>().map_err(std::io::Error::other))
                    {
                        let max_pwm = fs::read_to_string(hp.join("pwm1_max"))
                            .ok()
                            .and_then(|s| s.trim().parse::<u32>().ok())
                            .filter(|&m| m > 0)
                            .unwrap_or(255);
                        fan_pct = Some(((pwm as f32 / max_pwm as f32) * 100.0).round() as u32);
                    }
                }
            }
        }

        let name = fs::read_to_string(dev.join("product_name"))
            .ok()
            .map(|s| s.trim().to_string())
            .filter(|s| !s.is_empty())
            .or_else(|| {
                fs::read_to_string(dev.join("uevent")).ok().and_then(|u| {
                    u.lines()
                        .find(|l| l.starts_with("DRIVER="))
                        .map(|l| format!("AMD Radeon ({})", l.trim_start_matches("DRIVER=")))
                })
            })
            .unwrap_or_else(|| format!("AMD GPU ({cname})"));

        out.push(GpuReading {
            name,
            vendor: "AMD".to_string(),
            util_pct,
            vram_used_mb,
            vram_total_mb,
            temp_c,
            fan_pct,
        });
    }
    out
}

fn read_gpu_metrics() -> Vec<GpuReading> {
    #[cfg(target_os = "linux")]
    {
        let mut gpus = read_amd_sysfs_gpus();
        if gpus.is_empty() {
            gpus = read_nvidia_smi();
        }
        gpus
    }
    #[cfg(not(target_os = "linux"))]
    {
        read_nvidia_smi()
    }
}

fn read_battery_info() -> Option<BatteryInfo> {
    #[cfg(target_os = "linux")]
    {
        let dir = std::path::Path::new("/sys/class/power_supply");
        let entries = fs::read_dir(dir).ok()?;
        for entry in entries.flatten() {
            let name = entry.file_name().to_string_lossy().to_string();
            if !name.starts_with("BAT") {
                continue;
            }
            let p = entry.path();
            let pct = fs::read_to_string(p.join("capacity"))
                .ok()?
                .trim()
                .parse::<u8>()
                .ok()?;
            let status = fs::read_to_string(p.join("status"))
                .ok()
                .map(|s| s.trim().to_string())
                .unwrap_or_else(|| "Unknown".to_string());
            return Some(BatteryInfo { pct: pct.min(100), status });
        }
        None
    }
    #[cfg(not(target_os = "linux"))]
    {
        None
    }
}

pub fn kill_process_by_pid(pid: u32) -> Result<String, String> {
    if pid <= 1 || pid == std::process::id() {
        return Err(format!("Refusing to terminate protected PID {pid}"));
    }
    let mut sys = System::new();
    let spid = sysinfo::Pid::from_u32(pid);
    sys.refresh_processes(sysinfo::ProcessesToUpdate::Some(&[spid]), true);
    let proc = sys
        .process(spid)
        .ok_or_else(|| format!("Process PID {pid} not found"))?;
    let name = proc.name().to_string_lossy().to_string();
    let ok = proc
        .kill_with(sysinfo::Signal::Term)
        .unwrap_or_else(|| proc.kill());
    if ok {
        Ok(format!("Terminated {name} (PID {pid})"))
    } else {
        Err(format!("Failed to terminate {name} (PID {pid})"))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_kill_process_blocks_protected_pids() {
        assert!(kill_process_by_pid(0).is_err());
        assert!(kill_process_by_pid(1).is_err());
        assert!(kill_process_by_pid(std::process::id()).is_err());
    }
}
