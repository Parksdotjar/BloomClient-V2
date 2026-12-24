//! Offline runtime checks. Never execute an instance's selected Java or fetch a URL
//! supplied by local metadata. Its hashes detect damage, not authenticity.
use super::{Context, Finding, Fix};
use mc_launcher_core::{
    core::version::VersionJson, install::libraries::plan_library_downloads, net::download::Checksum,
};
use sha1::{Digest, Sha1};
use std::{
    fs::{self, File, OpenOptions},
    io::{self, Read},
    path::{Component, Path},
};

const MIB: u64 = 1024 * 1024;

pub(super) fn scan(ctx: &Context<'_>, out: &mut Vec<Finding>) -> Option<u32> {
    let c = ctx.config;
    let required = game(ctx.data, &c.version, out);
    let major = java(&c.java, required, c.featured_pack.is_some(), out);
    let mut sys = sysinfo::System::new();
    sys.refresh_memory();
    memory(
        c.memory,
        &c.jvm_arguments,
        sys.total_memory() / MIB,
        required,
        out,
    );
    major
}

fn open(root: &Path, path: &Path) -> io::Result<File> {
    // Never open an untrusted path to decide whether it is safe to check.
    if !super::safe_file(root, path) {
        return Err(io::ErrorKind::PermissionDenied.into());
    }
    let mut opts = OpenOptions::new();
    opts.read(true);
    #[cfg(windows)]
    {
        use std::os::windows::fs::OpenOptionsExt;
        opts.custom_flags(0x00200000); // FILE_FLAG_OPEN_REPARSE_POINT
    }
    #[cfg(unix)]
    {
        use std::os::unix::fs::OpenOptionsExt;
        opts.custom_flags(rustix::fs::OFlags::NOFOLLOW.bits() as i32);
    }
    let file = opts.open(path)?;
    if !file.metadata()?.is_file() {
        return Err(io::ErrorKind::PermissionDenied.into());
    }
    Ok(file)
}

pub(super) fn small_file(root: &Path, path: &Path, limit: u64) -> Option<Vec<u8>> {
    let mut buf = Vec::new();
    open(root, path)
        .ok()?
        .take(limit + 1)
        .read_to_end(&mut buf)
        .ok()?;
    (buf.len() as u64 <= limit).then_some(buf)
}

fn missing(root: &Path, path: &Path) -> bool {
    path.parent().is_some_and(|p| super::safe_dir(root, p))
        && fs::symlink_metadata(path).is_err_and(|e| e.kind() == io::ErrorKind::NotFound)
}

#[derive(PartialEq, Eq, Debug)]
enum Integrity {
    Good,
    Missing,
    Damaged,
    Unknown,
}

fn check(root: &Path, path: &Path, sha1: &str, size: Option<u64>, budget: &mut u64) -> Integrity {
    if sha1.len() != 40 || !sha1.bytes().all(|b| b.is_ascii_hexdigit()) {
        return Integrity::Unknown;
    }
    if missing(root, path) {
        return Integrity::Missing;
    }
    let Ok(mut f) = open(root, path) else {
        return Integrity::Unknown;
    };
    let Ok(meta) = f.metadata() else {
        return Integrity::Unknown;
    };
    if size.is_some_and(|s| s != meta.len()) {
        return Integrity::Damaged;
    }
    if meta.len() > *budget {
        return Integrity::Unknown;
    }
    *budget -= meta.len();
    let mut digest = Sha1::new();
    let mut buf = [0; 32768];
    let mut remaining = meta.len();
    while remaining > 0 {
        let n = remaining.min(buf.len() as u64) as usize;
        if f.read_exact(&mut buf[..n]).is_err() {
            return Integrity::Unknown;
        }
        digest.update(&buf[..n]);
        remaining -= n as u64;
    }
    if f.metadata().map(|m| m.len()).ok() != Some(meta.len()) {
        return Integrity::Unknown;
    }
    if format!("{:x}", digest.finalize()).eq_ignore_ascii_case(sha1) {
        Integrity::Good
    } else {
        Integrity::Damaged
    }
}

pub(super) fn id(s: &str) -> bool {
    let stem = s.split('.').next().unwrap_or_default().to_ascii_lowercase();
    if matches!(stem.as_str(), "con" | "nul" | "aux" | "prn")
        || ((stem.starts_with("com") || stem.starts_with("lpt"))
            && stem.len() == 4
            && stem.as_bytes()[3].is_ascii_digit())
    {
        return false;
    }
    !s.is_empty()
        && s.len() <= 96
        && !s.ends_with('.')
        && !s.starts_with('.')
        && s.bytes()
            .all(|b| b.is_ascii_alphanumeric() || b"._-".contains(&b))
}

fn game(data: &Path, version: &str, out: &mut Vec<Finding>) -> Option<u32> {
    let incomplete = || {
        Finding::new("game.unchecked","partial","Game file check incomplete",
        "Some local files or checksums were unavailable, unsafe to read or over the scan limit.",
        "Allow the launcher to finish installing before checking again.")
    };
    let mc = data.join("minecraft");
    if !id(version) {
        out.push(incomplete());
        return None;
    }
    let base = mc.join("versions").join(version);
    let path = base.join(format!("{version}.json"));
    let Some(bytes) = small_file(data, &path, 4 * MIB) else {
        if missing(data, &path) && super::safe_file(data, &base.join(format!("{version}.jar"))) {
            out.push(Finding::new(
                "game.manifest",
                "warning",
                "Version metadata is missing",
                "The game client exists without its version description.",
                "Reconnect and start the instance to refresh its installation.",
            ));
        } else {
            out.push(incomplete());
        }
        return None;
    };
    let Some(meta) = serde_json::from_slice::<VersionJson>(&bytes)
        .ok()
        .filter(|m| m.id.as_deref() == Some(version))
    else {
        out.push(Finding::new(
            "game.manifest",
            "error",
            "Invalid Minecraft metadata",
            "The saved version description is damaged or belongs to another version.",
            "Reconnect and refresh this Minecraft installation.",
        ));
        return None;
    };
    let mut budget = 240 * MIB;
    let mut partial = false;
    let mut inspect = |name: &str, path: &Path, hash: &str, size: i64, fix: Fix| {
        if size <= 0 {
            partial = true;
            return;
        }
        let status = check(data, path, hash, Some(size as u64), &mut budget);
        let (code, problem, evidence) = match status {
            Integrity::Good => return,
            Integrity::Unknown => {
                partial = true;
                return;
            }
            Integrity::Missing => (
                "game.missing",
                "missing",
                "The local version metadata lists this file, but it is absent.",
            ),
            Integrity::Damaged => (
                "game.corrupt",
                "damaged",
                "The size or checksum differs from the local version metadata.",
            ),
        };
        out.push(Finding::new(code,if matches!(fix,Fix::Index)||code=="game.missing"{"warning"}else{"error"},format!("Minecraft {name} is {problem}"),evidence,
            "Restore the verified file for this Minecraft version. Other instances using it share the change.").fix(fix));
    };
    let client = meta
        .downloads
        .get("client")
        .filter(|_| meta.jar.as_deref().unwrap_or(version) == version);
    let index = meta.asset_index.as_ref().filter(|a| id(&a.id));
    if let Some(d) = client {
        inspect(
            "client",
            &base.join(format!("{version}.jar")),
            &d.sha1,
            d.size,
            Fix::Client,
        );
    }
    if let Some(a) = index {
        inspect(
            "asset index",
            &mc.join("assets/indexes").join(format!("{}.json", a.id)),
            &a.sha1,
            a.size,
            Fix::Index,
        );
    }
    partial |= client.is_none() || index.is_none();
    // Check only installed platform artifacts. A different loader may replace
    // a vanilla dependency entirely, so an absent library is not proof of failure.
    let tasks = plan_library_downloads(&meta.libraries, &mc).unwrap_or_default();
    let lib = mc.join("libraries");
    let mut damaged = 0;
    partial |= tasks.len() > 384;
    for task in tasks.into_iter().take(384) {
        let Some(Checksum::Sha1(hash)) = task.checksum else {
            continue;
        };
        if !task.destination.strip_prefix(&lib).is_ok_and(|p| {
            p.components()
                .all(|c| matches!(c, Component::Normal(s) if s.to_str().is_some_and(id)))
        }) {
            partial = true;
            continue;
        }
        if !super::safe_file(data, &task.destination) {
            continue;
        }
        match check(data, &task.destination, &hash, None, &mut budget) {
            Integrity::Damaged => damaged += 1,
            Integrity::Unknown => partial = true,
            _ => {}
        }
    }
    if damaged > 0 {
        out.push(Finding::new(
            "game.libraries",
            "warning",
            "Game library checksum mismatch",
            format!(
                "{damaged} installed library file(s) differ from the local Minecraft metadata."
            ),
            "Refresh the shared Minecraft installation before playing.",
        ));
    }
    if partial {
        out.push(incomplete())
    }
    meta.java_version.map(|j| j.major_version.max(8) as u32)
}

fn release_major(text: &str) -> Option<u32> {
    let v = text
        .lines()
        .find_map(|line| line.strip_prefix("JAVA_VERSION="))?
        .trim_matches('"');
    let major = v
        .strip_prefix("1.")
        .unwrap_or(v)
        .split(['.', '-', '+', '_'])
        .next()?;
    major.parse::<u32>().ok().filter(|n| *n > 0)
}

// The selected Java may have been uninstalled with its entire bin directory.
// Walk only normal, previously inspected directories. Access errors, links,
// and unexpected file types are inconclusive, never evidence of absence.
fn java_path_missing(root: &Path, path: &Path) -> bool {
    let Ok(relative) = path.strip_prefix(root) else { return false };
    let mut cursor = root.to_owned();
    for component in relative.components() {
        let Component::Normal(name) = component else { return false };
        cursor.push(name);
        match fs::symlink_metadata(&cursor) {
            Ok(meta) if crate::instance_actions::linked(&meta) || !meta.is_dir() => return false,
            Err(e) => return e.kind() == io::ErrorKind::NotFound,
            _ => {}
        }
    }
    false
}

fn java(setting: &str, required: Option<u32>, exact: bool, out: &mut Vec<Finding>) -> Option<u32> {
    if setting.trim().is_empty() || setting.to_ascii_lowercase().starts_with("automatic") {
        // Automatic selection can install a matching runtime later. Never infer
        // what Java will actually run from Minecraft's minimum alone.
        return None;
    }
    let path = Path::new(setting.rsplit_once(" — ").map_or(setting, |(_, p)| p));
    let unknown = || {
        Finding::new(
            "runtime.unchecked",
            "partial",
            "Couldn’t verify the selected Java",
            "The selected runtime did not expose readable local release information.",
            "Check the Java installation or choose Automatic. No executable was run.",
        )
    };
    let Some(home) = path.parent().and_then(Path::parent) else {
        out.push(unknown());
        return None;
    };
    let Some(root) = path.ancestors().last().filter(|root| root.is_absolute()) else {
        out.push(unknown());
        return None;
    };
    #[cfg(windows)]
    if !matches!(path.components().next(),Some(Component::Prefix(p)) if matches!(p.kind(),std::path::Prefix::Disk(_)))
    {
        out.push(unknown());
        return None;
    }
    if !path.strip_prefix(root).is_ok_and(|rel| {
        rel.components()
            .all(|c| matches!(c, Component::Normal(s) if !s.to_string_lossy().contains(':')))
    }) {
        out.push(unknown());
        return None;
    }
    if java_path_missing(root, path) {
        out.push(
            Finding::new(
                "runtime.java",
                "error",
                "Selected Java is missing",
                "The saved Java executable is no longer present.",
                "Switch this instance to Automatic.",
            )
            .fix(Fix::AutoJava),
        );
        return None;
    }
    if !super::safe_file(root, path) {
        out.push(unknown());
        return None;
    }
    let Some(release) =
        small_file(root, &home.join("release"), 64 * 1024).and_then(|b| String::from_utf8(b).ok())
    else {
        out.push(unknown());
        return None;
    };
    let Some(found) = release_major(&release) else {
        out.push(unknown());
        return None;
    };
    if let Some(needed) = required {
        if found < needed || (exact && found != needed) {
            let suffix = if exact { "" } else { " or newer" };
            out.push(
                Finding::new(
                    "runtime.java",
                    "error",
                    format!("Java {found} is incompatible"),
                    format!("This instance requires Java {needed}{suffix}."),
                    "Switch this instance to Automatic.",
                )
                .fix(Fix::AutoJava),
            );
        }
    }
    Some(found)
}

fn heap_bytes(s: &str) -> Option<u64> {
    let (n, mul) = match s.as_bytes().last()?.to_ascii_lowercase() {
        b'k' => (&s[..s.len() - 1], 1024),
        b'm' => (&s[..s.len() - 1], MIB),
        b'g' => (&s[..s.len() - 1], 1024 * MIB),
        _ => (s, 1),
    };
    n.parse::<u64>().ok()?.checked_mul(mul)
}

fn memory(mib: u32, args: &str, total: u64, required: Option<u32>, out: &mut Vec<Finding>) {
    let maximum = u64::from(mib) * MIB;
    let mut min = 0;
    let mut initial = 0;
    let mut conflict = false;
    let args = crate::parse_jvm_arguments(args);
    for arg in &args {
        if let Some(n) = arg.strip_prefix("-Xms") {
            min = heap_bytes(n).unwrap_or(u64::MAX);
            initial = min;
        } else if let Some(n) = arg.strip_prefix("-XX:InitialHeapSize=") {
            initial = heap_bytes(n).unwrap_or(u64::MAX)
        } else if let Some(n) = arg
            .strip_prefix("-Xmx")
            .or_else(|| arg.strip_prefix("-XX:MaxHeapSize="))
        {
            conflict |= heap_bytes(n) != Some(maximum);
        }
    }
    let floor = min.max(initial);
    if floor == u64::MAX || floor > maximum || conflict {
        let detail = if floor == u64::MAX {
            "The custom starting heap uses an unsupported size.".to_string()
        } else if floor > maximum {
            format!("The starting heap exceeds the {mib} MB memory limit.")
        } else {
            format!("The custom maximum conflicts with the launcher’s {mib} MB limit.")
        };
        out.push(Finding::new("runtime.heap",if floor>maximum && floor!=u64::MAX{"error"}else{"warning"},
            "Conflicting Java memory options",detail,
            "Review -Xms, -Xmx and custom heap sizes in the instance’s JVM arguments. Keep one maximum in Memory."));
    }
    let excessive = total > 0 && u64::from(mib) * 4 > total * 3;
    let invalid = !(1024..=16384).contains(&mib);
    let low = required.is_some_and(|v| v >= 17) && mib < 2048;
    if !excessive && !invalid && !low {
        return;
    }
    let (title, detail) = if invalid {
        (
            "Invalid memory allocation",
            format!("{mib} MB is outside Delight’s 1024–16384 MB range."),
        )
    } else if excessive {
        ("Little memory left for the system",format!("Minecraft can use {mib} MB of {total} MB, leaving little room for the system and native game code."))
    } else {
        (
            "Low Minecraft memory",
            format!(
                "{mib} MB may be too little for this Minecraft version. This is a recommendation."
            ),
        )
    };
    let target = if low || mib < 1024 {
        2048
    } else {
        ((total / 1024).min(32) * 512) as u32
    };
    let comfortable = target >= 1024
        && u64::from(target) * 2 <= total
        && !(required.is_some_and(|v| v >= 17) && target < 2048);
    let can_fix = comfortable
        && floor <= u64::from(target) * MIB
        && !conflict
        && !args
            .iter()
            .any(|a| a.starts_with("-Xmx") || a.starts_with("-XX:MaxHeapSize="));
    let advice = if can_fix {
        format!("Set this instance’s memory to {target} MB.")
    } else {
        "Review Memory in instance settings and leave room for other apps.".into()
    };
    let finding = Finding::new(
        "runtime.memory",
        if invalid { "error" } else { "warning" },
        title,
        detail,
        advice,
    );
    out.push(if can_fix {
        finding.fix(Fix::Memory(target))
    } else {
        finding
    });
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn release_and_heap_units() {
        assert_eq!(release_major("JAVA_VERSION=\"1.8.0_412\""), Some(8));
        assert_eq!(
            release_major("JAVA_VERSION_DATE=\"2026-01-01\"\nJAVA_VERSION=\"25-ea\""),
            Some(25)
        );
        assert_eq!(release_major("JAVA_VERSION=\"not a version\""), None);
        assert_eq!(heap_bytes("512m"), Some(MIB * 512));
        assert_eq!(heap_bytes("1G"), Some(MIB * 1024));
        assert_eq!(heap_bytes("18446744073709551615g"), None);
    }

    #[test]
    fn distinguish_heap_contradictions_and_advisory_thresholds() {
        let mut out = Vec::new();
        memory(4096, "-Xms2G -Xmx4096M", 8192, Some(21), &mut out);
        memory(1024, "", 8192, Some(8), &mut out);
        assert_eq!(out.len(), 0);
        memory(4096, "-Xms6G", 8192, Some(21), &mut out);
        memory(1024, "", 8192, Some(21), &mut out);
        memory(8192, "", 8192, Some(21), &mut out);
        assert_eq!(out.len(), 3);
    }

    #[test]
    fn checksum_detects_same_size_damage_and_respects_limit() {
        let root = Path::new(env!("CARGO_MANIFEST_DIR"));
        let path = root.join("Cargo.toml");
        let bytes = fs::read(&path).unwrap();
        let sha = format!("{:x}", Sha1::digest(&bytes));
        let size = Some(bytes.len() as u64);
        let mut budget = bytes.len() as u64;
        assert_eq!(check(root, &path, &sha, size, &mut budget), Integrity::Good);
        assert_eq!(
            check(root, &path, &sha, size, &mut budget),
            Integrity::Unknown
        );
        let mut budget = bytes.len() as u64;
        assert_eq!(
            check(root, &path, &"0".repeat(40), size, &mut budget),
            Integrity::Damaged
        );
        assert_eq!(
            check(root, &path, "", size, &mut budget),
            Integrity::Unknown
        );
    }
}

#[cfg(test)]
#[test]
fn audit_147_removed_runtime_tree() {
    let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("target").join(uuid::Uuid::new_v4().to_string());
    std::fs::create_dir_all(&root).unwrap();
    let path = root.join("gone/bin/java.exe");
    let mut findings = vec![];
    java(path.to_str().unwrap(), Some(21), false, &mut findings);
    std::fs::create_dir_all(path.parent().unwrap()).unwrap();
    let mut control = vec![];
    java(path.to_str().unwrap(), Some(21), false, &mut control);
    std::fs::write(&path, b"placeholder").unwrap();
    assert!(!java_path_missing(&root, &path));
    assert!(!java_path_missing(&root, &path.join("invalid-child")));
    std::fs::remove_dir_all(root).unwrap();
    assert!(matches!(control[0].fix, Some(Fix::AutoJava)), "fixture control failed: {control:?}");
    assert!(matches!(findings[0].fix, Some(Fix::AutoJava)), "missing runtime folder: {findings:?}");
}
