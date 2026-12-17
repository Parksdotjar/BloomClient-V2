//! Derive coarse recommendations locally. Never transmit device names or identifiers.
use serde::{Deserialize, Serialize};
use std::{
    sync::Mutex,
    time::{Duration, Instant},
};

#[derive(Clone, Debug, Serialize, Deserialize, PartialEq)]
#[serde(deny_unknown_fields, rename_all = "camelCase")]
pub(crate) struct Plan {
    pub tier: String,
    pub graphics: String,
    #[serde(rename = "memoryMiB")]
    pub memory: u32,
    pub render: u32,
    pub simulation: u32,
    pub fps: u32,
    pub workers: u32,
}

impl Plan {
    // A background app closing must not invalidate a smaller approved heap.
    pub(super) fn still_safe(&self, current: &Self) -> bool {
        self.memory >= 2048
            && self.memory % 512 == 0
            && self.memory <= current.memory
            && *self
                == Self {
                    memory: self.memory,
                    ..current.clone()
                }
    }
}

// Device observations never cross the MCP boundary. Only Plan is serialized.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
enum Gpu {
    Unknown,
    Integrated,
    Dedicated(u64), // dedicated video memory in MiB, excluding shared RAM
}

fn adapter(name: &str, vram: u64) -> Gpu {
    let name = name.to_ascii_lowercase();
    let discrete = [
        "geforce",
        "quadro",
        "radeon rx",
        "arc(tm) a",
        "arc(tm) b",
        "arc a",
        "arc b",
    ]
    .iter()
    .any(|key| name.contains(key));
    if discrete || (name.contains("nvidia") && vram >= 1024) {
        Gpu::Dedicated(vram)
    } else if ["intel", "vega", "radeon(tm) graphics", "radeon graphics"]
        .iter()
        .any(|key| name.contains(key))
        || (name.contains("radeon") && name.contains("graphics") && !name.contains("pro"))
    {
        Gpu::Integrated
    } else if vram >= 2048 {
        Gpu::Dedicated(vram)
    } else {
        Gpu::Unknown
    }
}

#[derive(Debug)]
struct Hardware {
    installed: u64,
    usable: u64,
    cores: usize,
    threads: usize,
    efficiency_cpu: bool,
    gpu: Gpu,
    hz: u32,
}

#[cfg(windows)]
fn display(usable: u64) -> (u64, Gpu, u32) {
    use windows::Win32::{
        Graphics::{
            Dxgi::{CreateDXGIFactory1, IDXGIFactory1, DXGI_ADAPTER_FLAG_SOFTWARE},
            Gdi::{EnumDisplaySettingsW, DEVMODEW, ENUM_CURRENT_SETTINGS},
        },
        System::SystemInformation::GetPhysicallyInstalledSystemMemory,
    };
    // SAFETY: Win32 fills initialized output buffers of the required size. Null
    // display selects the current primary screen, independent of the render GPU.
    let mut kib = 0;
    let installed = if unsafe { GetPhysicallyInstalledSystemMemory(&mut kib) }.is_ok() {
        (kib / 1024).max(usable)
    } else {
        usable
    };
    let mut mode = DEVMODEW::default();
    mode.dmSize = std::mem::size_of::<DEVMODEW>() as u16;
    let hz = if unsafe { EnumDisplaySettingsW(None, ENUM_CURRENT_SETTINGS, &mut mode) }.as_bool() {
        mode.dmDisplayFrequency
    } else {
        0
    };
    // DXGI also lists render-only adapters on hybrid laptops. Skip software
    // adapters. This measures capability, not which GPU Java will actually use.
    let mut gpu = Gpu::Unknown;
    // SAFETY: DXGI owns the returned interfaces, released by windows-rs on drop.
    unsafe {
        if let Ok(factory) = CreateDXGIFactory1::<IDXGIFactory1>() {
            for index in 0..32 {
                let Ok(device) = factory.EnumAdapters1(index) else {
                    break;
                };
                let Ok(desc) = device.GetDesc1() else {
                    continue;
                };
                if desc.Flags & DXGI_ADAPTER_FLAG_SOFTWARE.0 as u32 != 0 {
                    continue;
                }
                gpu = gpu.max(adapter(
                    &String::from_utf16_lossy(&desc.Description),
                    desc.DedicatedVideoMemory as u64 / 1048576,
                ));
            }
        }
    }
    (installed, gpu, hz)
}

#[cfg(not(windows))]
fn display(usable: u64) -> (u64, Gpu, u32) {
    (usable, Gpu::Unknown, 0)
}

fn detect(sys: &mut sysinfo::System) -> Hardware {
    let usable = sys.total_memory() / 1048576;
    let (installed, gpu, hz) = display(usable);
    sys.refresh_cpu_list(sysinfo::CpuRefreshKind::nothing());
    let threads = std::thread::available_parallelism().map_or(2, |n| n.get());
    let cores = sysinfo::System::physical_core_count()
        .unwrap_or(threads.div_ceil(2))
        .min(threads);
    let brand = sys
        .cpus()
        .first()
        .map(|cpu| cpu.brand())
        .unwrap_or_default()
        .to_ascii_lowercase();
    let efficiency_cpu = [
        "celeron",
        "pentium",
        "atom(tm)",
        "processor n",
        "intel(r) n",
    ]
    .iter()
    .any(|key| brand.contains(key));
    Hardware {
        installed,
        usable,
        cores,
        threads,
        efficiency_cpu,
        gpu,
        hz,
    }
}

// Windows often truncates fractional modes (e.g. 179.95 Hz). Never select
// Minecraft's 260 "unlimited" sentinel. Unknown/driver-default refresh uses 60.
fn refresh_target(hz: u32) -> u32 {
    if !(30..=1000).contains(&hz) {
        return 60;
    }
    [60, 75, 90, 100, 120, 144, 165, 180, 200, 240]
        .into_iter()
        .find(|rate| *rate == hz + 1)
        .unwrap_or(hz)
        .min(MAX_FPS)
}

fn derive(h: &Hardware, free: u64) -> Plan {
    let (graphics, reserve, gpu_render, gpu_fps) = match h.gpu {
        Gpu::Unknown => ("unknown", 2048, 10, 90),
        Gpu::Integrated => ("integrated", 2048, 9, 90),
        Gpu::Dedicated(0..=3071) => ("dedicated", 1536, 10, 90),
        Gpu::Dedicated(3072..=6143) => ("dedicated", 1536, 14, 144),
        Gpu::Dedicated(6144..=10239) => ("dedicated", 1536, 16, 180),
        Gpu::Dedicated(_) => ("dedicated", 1536, 20, 240),
    };
    // World simulation is CPU-bound. Keep physical and schedulable limits
    // distinct so extra logical threads do not count as independent cores.
    let (cpu_render, cpu_sim, cpu_fps) = if h.efficiency_cpu || h.cores < 4 || h.threads <= 4 {
        (8, 4, 60)
    } else if h.cores < 6 || h.threads < 10 {
        (12, 6, 120)
    } else if h.cores < 8 || h.threads < 16 {
        (16, 8, 180)
    } else {
        (20, 10, 240)
    };
    let (ram_render, ram_sim, target) = match h.installed {
        0..=10239 => (8, 4, 3072),
        10240..=14335 => (12, 6, 3584),
        14336..=24575 => (16, 8, 4096),
        _ => (20, 10, 6144),
    };
    let render = gpu_render.min(cpu_render).min(ram_render);
    let simulation = cpu_sim.min(ram_sim).min(render / 2);
    let fps = refresh_target(h.hz).min(cpu_fps).min(gpu_fps);
    let (tier, workers) = match render {
        0..=8 => ("lean", 1),
        16.. => ("performance", 5),
        _ => ("balanced", 3),
    };
    // Transient memory pressure can only reduce the heap or block creation.
    let limit = (h.usable / 3).min(free.saturating_sub(reserve)).min(target);
    let memory = if limit < 2048 {
        0
    } else {
        (limit / 512 * 512) as u32
    };
    Plan {
        tier: tier.into(),
        graphics: graphics.into(),
        memory,
        render,
        simulation,
        fps,
        workers,
    }
}

pub(super) const MAX_FPS: u32 = 240;

pub(super) fn recommendation(fresh: bool, max_fps: u32) -> Plan {
    static CACHE: Mutex<Option<(Instant, Hardware)>> = Mutex::new(None);
    let mut cache = CACHE.lock().unwrap_or_else(|err| err.into_inner());
    let mut sys = sysinfo::System::new();
    sys.refresh_memory();
    if fresh
        || cache
            .as_ref()
            .is_none_or(|(stamp, _)| stamp.elapsed() >= Duration::from_secs(20))
    {
        *cache = Some((Instant::now(), detect(&mut sys)));
    }
    let mut plan = derive(&cache.as_ref().unwrap().1, sys.available_memory() / 1048576);
    plan.fps = plan.fps.min(max_fps);
    plan
}

#[cfg(test)]
mod tests {
    use super::*;
    fn laptop() -> Hardware {
        Hardware {
            installed: 16384,
            usable: 16091,
            cores: 10,
            threads: 16,
            efficiency_cpu: false,
            gpu: adapter("NVIDIA GeForce RTX 5050 Laptop GPU", 8151),
            hz: 179,
        }
    }
    #[test]
    fn pressure_only_limits_heap() {
        let h = laptop();
        let mut plan = derive(&h, 4900);
        assert_eq!(
            (
                plan.tier.as_str(),
                plan.render,
                plan.simulation,
                plan.fps,
                plan.memory
            ),
            ("performance", 16, 8, 180, 3072)
        );
        let more = derive(&h, 9000);
        assert!(plan.still_safe(&more));
        assert!(!more.still_safe(&plan));
        assert!(!plan.still_safe(&Plan {
            fps: 60,
            ..more.clone()
        }));
        plan.memory = 4096;
        assert_eq!(plan, derive(&h, 9000));
        plan.memory = 0;
        assert_eq!(plan, derive(&h, 3500));
        assert_eq!(plan, derive(&h, 0));
    }
    #[test]
    fn hybrid_and_shared_graphics() {
        let mut h = laptop();
        let intel = adapter("Intel(R) UHD Graphics", 128);
        assert_eq!(intel.max(h.gpu), h.gpu);
        assert_eq!(h.gpu.max(intel), h.gpu);
        h.gpu = adapter("AMD Radeon(TM) Graphics", 4096);
        assert_eq!(h.gpu, Gpu::Integrated);
        let plan = derive(&h, 4900);
        assert_eq!((plan.render, plan.memory, plan.fps), (9, 2560, 90));
        h.gpu = Gpu::Unknown;
        assert_eq!(derive(&h, 8000).tier, "balanced");
        h.gpu = adapter("GeForce GTX 1650", 4096);
        assert_eq!(derive(&h, 8000).render, 14);
    }
    #[test]
    fn cpu_and_installed_ram_bound_workload() {
        let mut h = laptop();
        h.gpu = Gpu::Dedicated(16384);
        h.hz = 360;
        h.installed = 32768;
        h.usable = 32000;
        let p = derive(&h, 20000);
        assert_eq!(
            (p.render, p.simulation, p.fps, p.memory),
            (20, 10, 240, 6144)
        );
        h.cores = 4;
        assert_eq!(derive(&h, 20000).simulation, 6);
        h.efficiency_cpu = true;
        assert_eq!(derive(&h, 20000).fps, 60);
        h.efficiency_cpu = false;
        h.cores = 8;
        h.threads = 4;
        assert_eq!(derive(&h, 20000).tier, "lean");
        h.threads = 16;
        h.installed = 8192;
        h.usable = 7800;
        let p = derive(&h, 6000);
        assert_eq!((p.render, p.simulation, p.memory), (8, 4, 2560));
    }
    #[test]
    fn primary_refresh_and_safe_fallbacks() {
        for (hz, expected) in [
            (0, 60),
            (1, 60),
            (59, 60),
            (75, 75),
            (119, 120),
            (144, 144),
            (164, 165),
            (179, 180),
            (240, 180),
        ] {
            let mut h = laptop();
            h.hz = hz;
            let p = derive(&h, 9000);
            assert_eq!(p.fps, expected);
            assert_eq!(p.render, 16);
        }
    }
    #[test]
    fn local_probe() {
        let mut sys = sysinfo::System::new();
        sys.refresh_memory();
        let h = detect(&mut sys);
        println!(
            "Local probe {h:?} available {} MiB",
            sys.available_memory() / 1048576
        );
        let p = recommendation(true, MAX_FPS);
        println!("Recommendation {p:?}");
        assert!(recommendation(false, 165).fps <= 165);
        assert_eq!(
            serde_json::to_value(&p).unwrap().as_object().unwrap().len(),
            7
        );
    }
}
