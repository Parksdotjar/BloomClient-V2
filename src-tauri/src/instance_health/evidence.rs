//! Instance-scoped evidence. A past crash is a clue, never a reason to change files.
use super::{safe_dir, safe_file, Context, Finding, Fix};
use serde_json::Value;
use std::collections::{BTreeMap, HashSet};
use std::fs::{self, File};
use std::io::{self, BufReader, Read, Seek, SeekFrom};
use std::path::Path;
use std::time::{Duration, SystemTime};

const OPTIONS: u64 = 512 * 1024;
const PACK_META: u64 = 128 * 1024;
const MAX_PACKS: usize = 48;
const MAX_REPORTS: usize = 256;

pub(super) fn scan(ctx: &Context<'_>, out: &mut Vec<Finding>) {
    scan_options(ctx.root, out);
    recent_crash(ctx.root, out);
}

fn open_file(root: &Path, path: &Path) -> io::Result<File> {
    if !safe_file(root, path) {
        return Err(io::ErrorKind::PermissionDenied.into());
    }
    let mut options = File::options();
    options.read(true);
    #[cfg(windows)]
    {
        use std::os::windows::fs::OpenOptionsExt;
        options.custom_flags(0x00200000); // FILE_FLAG_OPEN_REPARSE_POINT
    }
    #[cfg(unix)]
    {
        use std::os::unix::fs::OpenOptionsExt;
        options.custom_flags(rustix::fs::OFlags::NOFOLLOW.bits() as i32);
    }
    let f = options.open(path)?;
    if !f.metadata()?.is_file() {
        return Err(io::ErrorKind::InvalidData.into());
    }
    Ok(f)
}

fn bounded(reader: impl Read, limit: u64) -> io::Result<Vec<u8>> {
    let mut bytes = Vec::new();
    reader.take(limit + 1).read_to_end(&mut bytes)?;
    if bytes.len() as u64 > limit {
        return Err(io::ErrorKind::InvalidData.into());
    }
    Ok(bytes)
}

fn partial(out: &mut Vec<Finding>, code: &str, what: &str) {
    out.push(Finding::new(
        code,
        "partial",
        what,
        "Some files were linked, inaccessible or outside the scan limits.",
        "Check the original files in this instance before making changes.",
    ));
}

fn local_pack(id: &str) -> Option<&str> {
    let name = id.strip_prefix("file/")?;
    let stem = name.split('.').next()?.trim_end().to_ascii_uppercase();
    if name.is_empty()
        || name.len() > 255
        || name.contains(['/', '\\', ':', '*', '?', '"', '<', '>', '|'])
        || name.ends_with(['.', ' '])
        || name.chars().any(|c| {
            c.is_control() || matches!(c, '\u{202a}'..='\u{202e}' | '\u{2066}'..='\u{2069}')
        })
        || matches!(
            stem.as_str(),
            "AUX" | "CON" | "NUL" | "PRN" | "CONIN$" | "CONOUT$"
        )
        || ((stem.starts_with("COM") || stem.starts_with("LPT"))
            && stem.chars().count() == 4
            && stem.ends_with(|c: char| c.is_ascii_digit() || matches!(c, '¹' | '²' | '³')))
    {
        return None;
    }
    Some(name)
}

fn option_list(value: &str) -> Option<Vec<String>> {
    let items: Vec<String> = serde_json::from_str(value).ok()?;
    (items.len() <= 512).then_some(items)
}

// Only operate on the reviewed selection. Keep line endings, unrelated options and
// the order of surviving entries byte-for-byte where a list did not change.
pub(super) fn clean_options(bytes: &[u8], remove: &str) -> Result<Vec<u8>, String> {
    const REFUSE: &str = "Resource pack selections changed or are ambiguous. Scan again.";
    if bytes.len() as u64 > OPTIONS || (!remove.is_empty() && local_pack(remove).is_none()) {
        return Err(REFUSE.into());
    }
    let text = std::str::from_utf8(bytes).map_err(|_| REFUSE)?;
    let mut seen = HashSet::new();
    let mut changed = false;
    let mut result = String::with_capacity(text.len());
    for raw in text.split_inclusive('\n') {
        let line = raw.trim_end_matches(['\r', '\n']);
        if let Some((key @ ("resourcePacks" | "incompatibleResourcePacks"), value)) =
            line.split_once(':')
        {
            if !seen.insert(key) {
                return Err(REFUSE.into());
            }
            let mut items = option_list(value).ok_or(REFUSE)?;
            let count = items.len();
            if remove.is_empty() {
                let mut ids = HashSet::new();
                items.retain(|id| local_pack(id).is_none() || ids.insert(id.clone()));
            } else {
                items.retain(|id| id != remove);
            }
            if items.len() != count {
                changed |= key == "resourcePacks";
                result.push_str(key);
                result.push(':');
                result.push_str(&serde_json::to_string(&items).map_err(|_| REFUSE)?);
                result.push_str(&raw[line.len()..]);
                continue;
            }
        }
        result.push_str(raw);
    }
    if !changed || result.len() as u64 > OPTIONS {
        return Err(REFUSE.into());
    }
    Ok(result.into_bytes())
}

fn scan_options(root: &Path, out: &mut Vec<Finding>) {
    let path = root.join("options.txt");
    if matches!(fs::symlink_metadata(&path),Err(e) if e.kind()==io::ErrorKind::NotFound) {
        return;
    }
    let Ok(bytes) = open_file(root, &path).and_then(|f| bounded(f, OPTIONS)) else {
        partial(out, "config.unreadable", "Couldn’t check game settings");
        return;
    };
    let Ok(text) = std::str::from_utf8(&bytes) else {
        partial(
            out,
            "config.encoding",
            "Couldn’t read game settings as UTF-8",
        );
        return;
    };

    let mut keys = BTreeMap::new();
    let mut conflicts = HashSet::new();
    let mut ambiguous = false;
    for (key, value) in text.lines().filter_map(|line| line.split_once(':')) {
        match key {
            "fullscreen"
            | "enableVsync"
            | "renderDistance"
            | "simulationDistance"
            | "guiScale"
            | "maxFps"
            | "graphicsMode"
            | "resourcePacks"
            | "incompatibleResourcePacks" => (),
            _ => continue,
        }
        if let Some(previous) = keys.insert(key, value) {
            ambiguous |= matches!(key, "resourcePacks" | "incompatibleResourcePacks");
            if previous != value && conflicts.insert(key) {
                out.push(Finding::new(
                    "config.conflict",
                    "warning",
                    format!("Conflicting {key} settings"),
                    "options.txt assigns different values to the same setting.",
                    "Review this setting in Minecraft’s Options and save your preferred value.",
                ));
            }
        }
    }
    if ambiguous {
        partial(
            out,
            "config.ambiguous",
            "Repeated pack lists prevent safe inspection",
        );
        return;
    }
    let Some(value) = keys.get("resourcePacks") else {
        return;
    };
    let Some(ids) = option_list(value) else {
        out.push(Finding::new(
            "config.packList",
            "warning",
            "Couldn’t parse the selected packs",
            "The resourcePacks entry in options.txt is invalid or unusually large.",
            "Reselect the packs in Minecraft’s Resource Packs menu.",
        ));
        return;
    };
    let mut seen = HashSet::new();
    let mut incomplete = false;
    let mut duplicated = false;
    let mut budget = 16 * 1024 * 1024;
    let can_edit = keys
        .get("incompatibleResourcePacks")
        .is_none_or(|value| option_list(value).is_some());
    for id in ids.iter().filter(|id| id.starts_with("file/")) {
        let Some(name) = local_pack(id) else {
            incomplete = true;
            continue;
        };
        if !seen.insert(name) {
            duplicated = true;
            continue;
        }
        if seen.len() > MAX_PACKS || budget == 0 {
            incomplete = true;
            break;
        }
        let reason = match inspect_pack(root, name, &mut budget) {
            Ok(()) => continue,
            Err(PackProblem::Skipped) => {
                incomplete = true;
                continue;
            }
            Err(PackProblem::Missing) => {
                let issue = Finding::new(
                    "pack.missing",
                    "warning",
                    format!("Selected pack is missing · {name}"),
                    "Minecraft still selects a pack that is absent from this instance.",
                    "Restore the pack or remove its selection. No pack files will be deleted.",
                );
                out.push(if can_edit {
                    issue.fix(Fix::Unselect(id.clone()))
                } else {
                    issue
                });
                continue;
            }
            Err(PackProblem::Invalid(reason)) => reason,
        };
        out.push(Finding::new(
            "pack.metadata",
            "warning",
            format!("Check resource pack · {name}"),
            reason,
            "Turn this pack off in Minecraft or replace it with a working copy from its author.",
        ));
    }
    if duplicated {
        let issue = Finding::new(
            "config.duplicatePack",
            "warning",
            "Repeated resource pack selections",
            "The same local pack appears more than once in the active list.",
            "Keep the first selection of each local pack and remove repeated entries.",
        );
        out.push(if can_edit {
            issue.fix(Fix::Unselect(String::new()))
        } else {
            issue
        });
    }
    if incomplete {
        partial(
            out,
            "pack.incomplete",
            "Some selected packs weren’t checked",
        );
    }
}

#[derive(Debug)]
enum PackProblem {
    Missing,
    Invalid(&'static str),
    Skipped,
}

fn inspect_pack(root: &Path, name: &str, budget: &mut usize) -> Result<(), PackProblem> {
    use PackProblem::*;
    let dir = root.join("resourcepacks");
    if matches!(fs::symlink_metadata(&dir), Err(e) if e.kind()==io::ErrorKind::NotFound) {
        return Err(Missing);
    }
    if !safe_dir(root, &dir) {
        return Err(Skipped);
    }
    let path = dir.join(name);
    let meta = fs::symlink_metadata(&path).map_err(|e| {
        if e.kind() == io::ErrorKind::NotFound {
            Missing
        } else {
            Skipped
        }
    })?;
    let bytes = if meta.is_dir() && safe_dir(root, &path) {
        let mcmeta = path.join("pack.mcmeta");
        if matches!(fs::symlink_metadata(&mcmeta),Err(e) if e.kind()==io::ErrorKind::NotFound) {
            return Err(Invalid(
                "The selected folder has no pack.mcmeta at its root.",
            ));
        }
        open_file(root, &mcmeta)
            .and_then(|f| bounded(f, PACK_META))
            .map_err(|_| Skipped)?
    } else if meta.is_file() && name.to_ascii_lowercase().ends_with(".zip") {
        zip_metadata(open_file(root, &path).map_err(|_| Skipped)?, budget)?
    } else {
        return Err(Skipped);
    };
    validate_pack(&bytes)
}

// Count every underlying ZIP read, even when the parser seeks backwards.
struct Budget<'a> {
    file: File,
    left: &'a mut usize,
}
impl Read for Budget<'_> {
    fn read(&mut self, buf: &mut [u8]) -> io::Result<usize> {
        if *self.left == 0 {
            return Err(io::ErrorKind::InvalidData.into());
        }
        let n = buf.len().min(*self.left);
        let got = self.file.read(&mut buf[..n])?;
        *self.left -= got;
        Ok(got)
    }
}
impl Seek for Budget<'_> {
    fn seek(&mut self, pos: SeekFrom) -> io::Result<u64> {
        self.file.seek(pos)
    }
}

fn zip_metadata(file: File, budget: &mut usize) -> Result<Vec<u8>, PackProblem> {
    use PackProblem::*;
    let len = file.metadata().map_err(|_| Skipped)?.len();
    let mut reader = BufReader::new(Budget { file, left: budget });
    // Cap entry count before ZipArchive allocates its index. Leave ZIP64 to Minecraft.
    let tail_len = len.min(65_535 + 22 + 20) as usize;
    let mut tail = vec![0; tail_len];
    reader
        .seek(SeekFrom::End(-(tail_len as i64)))
        .map_err(|_| Skipped)?;
    reader.read_exact(&mut tail).map_err(|_| Skipped)?;
    let Some(offset) = tail.windows(4).rposition(|sig| sig == b"PK\x05\x06") else {
        return Err(Invalid(
            "The selected ZIP has no readable directory. It may be incomplete.",
        ));
    };
    let end = &tail[offset..];
    if end.len() < 22
        || tail.windows(4).any(|sig| sig == b"PK\x06\x07")
        || u16::from_le_bytes([end[8], end[9]]) > 16_384
        || u16::from_le_bytes([end[10], end[11]]) > 16_384
        || u32::from_le_bytes([end[12], end[13], end[14], end[15]]) > 2 * 1024 * 1024
    {
        return Err(Skipped);
    }
    let mut archive = zip::ZipArchive::new(reader).map_err(|_| Skipped)?;
    let entry = archive.by_name("pack.mcmeta").map_err(|e| match e {
        zip::result::ZipError::FileNotFound => Invalid(
            "The ZIP has no pack.mcmeta at its root. Check for an extra folder inside the archive.",
        ),
        _ => Skipped,
    })?;
    if !matches!(
        entry.compression(),
        zip::CompressionMethod::Stored | zip::CompressionMethod::Deflated
    ) || entry.size() > PACK_META
        || entry.compressed_size() > PACK_META * 2
    {
        return Err(Skipped);
    }
    bounded(entry, PACK_META).map_err(|_| Skipped)
}

fn version(value: &Value, upper: bool) -> Option<(u64, u64)> {
    let fallback = if upper { i32::MAX as u64 } else { 0 };
    match value.as_array().map(Vec::as_slice) {
        Some([major, minor]) => Some((major.as_u64()?, minor.as_u64()?)),
        Some([major]) => Some((major.as_u64()?, fallback)),
        None => Some((value.as_u64()?, fallback)),
        _ => None,
    }
}

fn validate_pack(bytes: &[u8]) -> Result<(), PackProblem> {
    use PackProblem::Invalid;
    let data: Value = serde_json::from_slice(bytes.strip_prefix(b"\xef\xbb\xbf").unwrap_or(bytes))
        .map_err(|_| Invalid("The pack.mcmeta file is not valid JSON."))?;
    let meta = data
        .get("pack")
        .and_then(Value::as_object)
        .ok_or(Invalid("The pack section is missing from pack.mcmeta."))?;
    // Java 1.21.9+ uses min_format/max_format. A valid older pack may have pack_format alone.
    let legacy = meta.get("pack_format").and_then(Value::as_u64).is_some();
    let range = meta
        .get("min_format")
        .and_then(|v| version(v, false))
        .zip(meta.get("max_format").and_then(|v| version(v, true)));
    match range {
        Some((min, max)) if min > max => Err(Invalid(
            "The minimum pack format exceeds the maximum in pack.mcmeta.",
        )),
        None if !legacy => Err(Invalid(
            "The pack metadata has no readable pack format or supported range.",
        )),
        _ => Ok(()),
    }
}

fn recent_crash(root: &Path, out: &mut Vec<Finding>) {
    let dir = root.join("crash-reports");
    if matches!(fs::symlink_metadata(&dir), Err(e) if e.kind()==io::ErrorKind::NotFound) {
        return;
    }
    if !safe_dir(root, &dir) {
        partial(
            out,
            "crash.unreadable",
            "Couldn’t check recent crash reports",
        );
        return;
    }
    let Ok(entries) = fs::read_dir(&dir) else {
        partial(
            out,
            "crash.unreadable",
            "Couldn’t check recent crash reports",
        );
        return;
    };
    let mut latest = None;
    let mut incomplete = false;
    for (i, entry) in entries.enumerate() {
        if i >= MAX_REPORTS {
            partial(
                out,
                "crash.limit",
                "Too many crash reports to identify the latest",
            );
            return;
        }
        let Ok(entry) = entry else {
            incomplete = true;
            continue;
        };
        let name = entry.file_name();
        let name = name.to_string_lossy();
        if !name.starts_with("crash-")
            || !(name.ends_with("-client.txt") || name.ends_with("-server.txt"))
        {
            continue;
        }
        let path = entry.path();
        if !safe_file(root, &path) {
            incomplete = true;
            continue;
        }
        let Ok(time) = entry.metadata().and_then(|m| m.modified()) else {
            incomplete = true;
            continue;
        };
        if latest.as_ref().is_none_or(|(t, _)| *t < time) {
            latest = Some((time, path));
        }
    }
    if incomplete {
        partial(
            out,
            "crash.skipped",
            "Some crash reports couldn’t be checked",
        );
    }
    let Some((stamp, path)) = latest else { return };
    let logs = root.join("logs");
    let log = logs.join("latest.log");
    let newer_log = if safe_dir(root, &logs) && safe_file(root, &log) {
        fs::symlink_metadata(log).and_then(|m| m.modified()).ok()
    } else {
        None
    };
    if !recent(SystemTime::now(), stamp, newer_log) {
        return;
    }
    let mut prefix = Vec::new();
    if open_file(root, &path)
        .and_then(|f| f.take(192 * 1024).read_to_end(&mut prefix))
        .is_err()
    {
        partial(
            out,
            "crash.unreadable",
            "Couldn’t read a recent crash report",
        );
        return;
    }
    if let Some((detail, advice)) = crash_signature(&String::from_utf8_lossy(&prefix)) {
        out.push(Finding::new(
            "crash.recent",
            "info",
            "Recent Minecraft crash",
            detail,
            advice,
        ));
    }
}

fn recent(now: SystemTime, stamp: SystemTime, log: Option<SystemTime>) -> bool {
    now.duration_since(stamp)
        .is_ok_and(|d| d <= Duration::from_secs(7 * 86400))
        && !log.is_some_and(|t| {
            t.duration_since(stamp)
                .is_ok_and(|d| d > Duration::from_secs(120))
        })
}

// Use only the primary exception and its cause chain. Never surface excerpts, paths or names.
fn crash_signature(text: &str) -> Option<(&'static str, &'static str)> {
    if !text
        .trim_start_matches('\u{feff}')
        .starts_with("---- Minecraft Crash Report ----")
    {
        return None;
    }
    let summary = text.split_once("Description:")?.1;
    let mut lines = summary
        .lines()
        .skip(1)
        .take_while(|s| !s.starts_with("A detailed walkthrough") && !s.starts_with("-- "))
        .map(str::trim)
        .filter(|l| !l.is_empty());
    let mut hint = (
        "A recent report records a crash without a clear cause.",
        "If this keeps happening, check the first exception in the latest crash report.",
    );
    for error in lines
        .next()
        .into_iter()
        .chain(lines.filter_map(|line| line.strip_prefix("Caused by: ")))
    {
        if error.starts_with("java.lang.OutOfMemoryError: Java heap space")
            || error.starts_with("java.lang.OutOfMemoryError: GC overhead limit exceeded")
        {
            return Some((
                "Minecraft previously exhausted its Java heap.",
                "Review the instance memory limit and the size of active mods and packs.",
            ));
        }
        if error.starts_with("java.lang.UnsupportedClassVersionError") {
            return Some((
                "Java rejected a class version during a previous run.",
                "Check which Java version the game and installed mods require.",
            ));
        }
        if error.starts_with("java.lang.OutOfMemoryError") {
            return Some((
                "Java reported a memory allocation failure during a previous run.",
                "Check available system memory and the report before changing the heap limit.",
            ));
        }
        if error.starts_with("java.nio.file.AccessDeniedException") {
            return Some((
                "A previous run was denied access to a file or folder.",
                "Close other apps using this instance and check its folder permissions.",
            ));
        }
        if error.starts_with("org.spongepowered.asm.mixin.")
            || error.starts_with("org.spongepowered.asm.launch.MixinInitialisationError")
        {
            hint = (
                "The report records a failure while applying mod changes.",
                "Check versions of recently added mods and the loader before trying again.",
            );
        } else if error.starts_with("java.lang.NoSuchMethodError")
            || error.starts_with("java.lang.NoSuchFieldError")
            || error.starts_with("java.lang.NoClassDefFoundError")
        {
            hint = (
                "A class or member was unavailable when Minecraft tried to use it.",
                "Review dependencies and check whether installed mod versions work together.",
            );
        }
    }
    Some(hint)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Write;
    #[test]
    fn selections_are_minimal_and_preserve_unrelated_values() {
        let input=b"lang:en_us\r\nresourcePacks:[\"vanilla\",\"file/A.zip\",\"mod:example\",\"file/A.zip\",\"file/B.zip\"]\r\nfullscreen:true\r\nincompatibleResourcePacks:[\"file/B.zip\",\"mod:example\"]\r\n";
        let once = clean_options(input, "").unwrap();
        assert_eq!(once,b"lang:en_us\r\nresourcePacks:[\"vanilla\",\"file/A.zip\",\"mod:example\",\"file/B.zip\"]\r\nfullscreen:true\r\nincompatibleResourcePacks:[\"file/B.zip\",\"mod:example\"]\r\n");
        let changed = clean_options(&once, "file/B.zip").unwrap();
        assert_eq!(changed,b"lang:en_us\r\nresourcePacks:[\"vanilla\",\"file/A.zip\",\"mod:example\"]\r\nfullscreen:true\r\nincompatibleResourcePacks:[\"mod:example\"]\r\n");
        assert!(clean_options(&changed, "file/B.zip").is_err());
        assert!(clean_options(&changed, "").is_err());
        assert!(clean_options(input, "vanilla").is_err());
        assert!(clean_options(b"resourcePacks:[\"file/b\"]\nresourcePacks:[]", "file/b").is_err());
        assert!(clean_options(
            b"resourcePacks:[\"file/b\"]\nincompatibleResourcePacks:oops",
            "file/b"
        )
        .is_err());
    }
    #[test]
    fn selected_paths_are_siblings_only() {
        for id in [
            "file/..",
            "file/../B",
            "file/D:\\B.zip",
            "file/B.zip:ads",
            "file/NUL.zip",
            "file/con .zip",
            "file/C\u{202e}.zip",
            "file/B.zip.",
        ] {
            assert_eq!(local_pack(id), None);
        }
        assert_eq!(local_pack("file/Pack v3.zip"), Some("Pack v3.zip"));
    }
    #[test]
    fn legacy_and_versioned_pack_metadata() {
        for sample in [
            r#"{"pack":{"description":"Old","pack_format":9}}"#,
            r#"{"pack":{"description":"New","min_format":[69,1],"max_format":69}}"#,
            r#"{"pack":{"description":"New","min_format":69,"max_format":[70]}}"#,
        ] {
            validate_pack(sample.as_bytes()).unwrap();
        }
        for sample in [
            r#"{"pack":{"description":"Bad","min_format":[69,1],"max_format":[69,0]}}"#,
            r#"{"pack":{"description":"Bad","min_format":69}}"#,
            r#"[]"#,
            "{bad",
        ] {
            assert!(validate_pack(sample.as_bytes()).is_err());
        }
    }
    #[test]
    fn current_and_stale_reports_never_echo_private_log_text() {
        let now = SystemTime::now();
        assert!(!recent(now, now - Duration::from_secs(8 * 86400), None));
        assert!(!recent(now, now - Duration::from_secs(300), Some(now)));
        assert!(!recent(now, now + Duration::from_secs(31), None));
        assert!(recent(now, now - Duration::from_secs(4), Some(now)));
        let sample="---- Minecraft Crash Report ----\nDescription: secret\n\njava.lang.RuntimeException: sensitive\nCaused by: java.lang.OutOfMemoryError: Java heap space\n-- System Details --\nprivate";
        let (detail, advice) = crash_signature(sample).unwrap();
        assert!(detail.contains("heap"));
        for word in ["secret", "sensitive", "private"] {
            assert!(!detail.contains(word) && !advice.contains(word));
        }
        assert!(crash_signature("noise java.lang.OutOfMemoryError: Java heap space").is_none());
        let noise="---- Minecraft Crash Report ----\nDescription: private\njava.lang.RuntimeException\n-- System Details --\nCaused by: java.lang.OutOfMemoryError: Java heap space";
        assert!(!crash_signature(noise).unwrap().0.contains("heap"));
    }

    #[test]
    fn conflicting_options_need_review_and_only_missing_local_packs_get_a_fix() {
        let root = Path::new(env!("CARGO_MANIFEST_DIR"))
            .join("target")
            .join(uuid::Uuid::new_v4().to_string());
        fs::create_dir_all(&root).unwrap();
        let path = root.join("options.txt");
        fs::write(&path, "fullscreen:true\nfullscreen:false\nresourcePacks:[\"vanilla\",\"mod:builtin\",\"file/absent.zip\"]\n").unwrap();
        let mut findings = Vec::new();
        scan_options(&root, &mut findings);
        assert_eq!(findings.len(), 2);
        assert_eq!(findings[0].code, "config.conflict");
        assert!(findings[0].fix.is_none());
        assert_eq!(
            findings[1].fix,
            Some(Fix::Unselect("file/absent.zip".into()))
        );
        fs::write(&path, "resourcePacks:[\"file/../absent.zip\"]\n").unwrap();
        findings.clear();
        scan_options(&root, &mut findings);
        assert_eq!(findings.len(), 1);
        assert_eq!(findings[0].level, "partial");
        assert!(findings[0].fix.is_none());
        fs::remove_file(path).unwrap();
        fs::remove_dir(root).unwrap();
    }

    #[test]
    fn pack_inspection_distinguishes_absent_nested_and_skipped() {
        let root = Path::new(env!("CARGO_MANIFEST_DIR"))
            .join("target")
            .join(uuid::Uuid::new_v4().to_string());
        let dir = root.join("resourcepacks");
        fs::create_dir_all(&dir).unwrap();
        let mut budget = 1024 * 1024;
        assert!(matches!(
            inspect_pack(&root, "missing.zip", &mut budget),
            Err(PackProblem::Missing)
        ));
        for (name, entry) in [("a.zip", "pack.mcmeta"), ("b.zip", "nested/pack.mcmeta")] {
            let path = dir.join(name);
            let mut writer = zip::ZipWriter::new(File::create(&path).unwrap());
            writer
                .start_file(
                    entry,
                    zip::write::SimpleFileOptions::default()
                        .compression_method(zip::CompressionMethod::Stored),
                )
                .unwrap();
            writer
                .write_all(br#"{"pack":{"pack_format":15,"description":"Test"}}"#)
                .unwrap();
            drop(writer.finish().unwrap());
            let result = inspect_pack(&root, name, &mut budget);
            if name == "a.zip" {
                result.unwrap();
            } else {
                assert!(matches!(result, Err(PackProblem::Invalid(_))));
            }
            assert!(matches!(
                inspect_pack(&root, name, &mut 0),
                Err(PackProblem::Skipped)
            ));
            fs::remove_file(path).unwrap();
        }
        fs::remove_dir(dir).unwrap();
        fs::remove_dir(root).unwrap();
    }
}
