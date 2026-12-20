//! Ownership checks, bounded copies, local undo and diagnostic summaries.
use crate::{instance_actions, instance_ownership, InstanceConfig};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use std::{
    fs,
    io::{Read, Seek, SeekFrom},
    path::Path,
    sync::Mutex,
};

static CHANGES: Mutex<()> = Mutex::new(());
pub(super) fn ordinary(path: &Path, dir: bool) -> Result<fs::Metadata, ()> {
    let meta = fs::symlink_metadata(path).map_err(|_| ())?;
    if instance_actions::linked(&meta) || (if dir { !meta.is_dir() } else { !meta.is_file() }) {
        return Err(());
    }
    Ok(meta)
}

struct Budget {
    entries: u32,
    bytes: u64,
}
impl Budget {
    fn copy(&mut self, from: &Path, to: &Path, depth: u8) -> Result<(), ()> {
        if depth > 48 {
            return Err(());
        }
        ordinary(from, true)?;
        ordinary(to, true)?;
        for entry in fs::read_dir(from).map_err(|_| ())? {
            self.entries = self.entries.checked_sub(1).ok_or(())?;
            let entry = entry.map_err(|_| ())?;
            if depth == 0 && entry.file_name() == instance_ownership::MARKER_FILE {
                continue;
            }
            let path = entry.path();
            let dest = to.join(entry.file_name());
            let meta = fs::symlink_metadata(&path).map_err(|_| ())?;
            if instance_actions::linked(&meta) {
                return Err(());
            }
            if meta.is_dir() {
                fs::create_dir(&dest).map_err(|_| ())?;
                self.copy(&path, &dest, depth + 1)?;
            } else {
                if !meta.is_file() {
                    return Err(());
                }
                self.bytes = self.bytes.checked_sub(meta.len()).ok_or(())?;
                let mut options = fs::OpenOptions::new();
                options.read(true);
                #[cfg(windows)]
                {
                    use std::os::windows::fs::OpenOptionsExt;
                    options.custom_flags(0x00200000); // FILE_FLAG_OPEN_REPARSE_POINT
                }
                let mut src = options.open(&path).map_err(|_| ())?;
                let opened = src.metadata().map_err(|_| ())?;
                if !opened.is_file()
                    || instance_actions::linked(&opened)
                    || opened.len() != meta.len()
                {
                    return Err(());
                }
                let mut dst = fs::File::create_new(dest).map_err(|_| ())?;
                let bytes =
                    std::io::copy(&mut (&mut src).take(meta.len()), &mut dst).map_err(|_| ())?;
                if bytes != meta.len() || src.read(&mut [0]).map_err(|_| ())? != 0 {
                    return Err(());
                }
            }
        }
        Ok(())
    }
}
pub(crate) fn copy_snapshot(from: &Path, to: &Path) -> Result<(), String> {
    Budget { entries: 150_000, bytes: 20 * 1024 * 1024 * 1024 }
        .copy(from, to, 0)
        .map_err(|_| "Copy failed. Check free space, links, file changes and the 20 GiB / 150,000 entry limit.".into())
}

pub(crate) fn copy_managed(from: &Path, to: &Path) -> Result<(), String> {
    Budget {
        entries: 20_000,
        bytes: 2_147_483_648,
    }
    .copy(from, to, 0)
    .map_err(|_| {
        "The instance contains links, changed during copying or exceeded the copy limits.".into()
    })
}

pub(super) fn managed(root: &Path, id: &str) -> Result<InstanceConfig, ()> {
    instance_actions::validate_id(id).map_err(|_| ())?;
    ordinary(&root.join("instances"), true)?;
    let path = root.join("instances").join(format!("{id}.json"));
    if ordinary(&path, false)?.len() > 4 * 1024 * 1024 {
        return Err(());
    }
    let config = crate::load_instance_from(root, id).map_err(|_| ())?;
    if config.id != id || config.featured_pack.is_some() {
        return Err(());
    }
    instance_ownership::verify(root, id, Path::new(&config.directory)).map_err(|_| ())?;
    Ok(config)
}

// Remember only IDs and fingerprints. The original directory and files stay in place.
#[derive(Serialize, Deserialize)]
struct Receipt {
    id: String,
    fingerprint: String,
}
pub(super) fn fingerprint(config: &InstanceConfig) -> Result<String, ()> {
    let mut normal = config.clone();
    normal.visible = true;
    let mut digest = Sha256::new();
    digest.update(serde_json::to_vec(&normal).map_err(|_| ())?);
    digest.update(
        fs::read(Path::new(&config.directory).join(instance_ownership::MARKER_FILE))
            .map_err(|_| ())?,
    );
    Ok(format!("{:x}", digest.finalize()))
}
fn receipts(root: &Path, player: &str) -> Result<(std::path::PathBuf, Vec<Receipt>), ()> {
    let path = root.join(format!(
        "assistant-changes-{}.json",
        uuid::Uuid::parse_str(player).map_err(|_| ())?
    ));
    let data = match fs::symlink_metadata(&path) {
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => vec![],
        Ok(m) if m.is_file() && !instance_actions::linked(&m) && m.len() < 1024 * 1024 => {
            serde_json::from_slice(&fs::read(&path).map_err(|_| ())?).map_err(|_| ())?
        }
        _ => return Err(()),
    };
    Ok((path, data))
}
pub(super) fn remember(root: &Path, player: &str, config: &InstanceConfig) -> Result<(), ()> {
    let _lock = CHANGES.lock().map_err(|_| ())?;
    let (file, mut records) = receipts(root, player)?;
    let mut visible = 0;
    records.retain(|r| {
        if instance_actions::validate_id(&r.id).is_err() || r.id == config.id {
            return false;
        }
        match crate::load_instance_from(root, &r.id) {
            Ok(c) if !c.visible => true,
            Ok(_) => {
                visible += 1;
                visible < 10
            }
            Err(_) => true,
        }
    });
    records.insert(
        0,
        Receipt {
            id: config.id.clone(),
            fingerprint: fingerprint(config)?,
        },
    );
    if serde_json::to_vec_pretty(&records).map_err(|_| ())?.len() >= 1024 * 1024 {
        return Err(());
    }
    instance_ownership::replace_json(&file, &records).map_err(|_| ())
}
pub(super) fn changes(
    root: &Path,
    player: &str,
    update: Option<(&str, bool)>,
) -> Result<Value, ()> {
    let _lock = CHANGES.lock().map_err(|_| ())?;
    let (_, records) = receipts(root, player)?;
    let mut list = Vec::new();
    let mut updated = false;
    for record in records {
        let Ok(mut config) = managed(root, &record.id) else {
            continue;
        };
        if fingerprint(&config)? != record.fingerprint {
            continue;
        }
        if let Some((id, visible)) = update.filter(|(id, _)| *id == record.id) {
            if config.visible == visible {
                return Err(());
            }
            let path = root.join("instances").join(format!("{id}.json"));
            let mut value: Value =
                serde_json::from_slice(&fs::read(&path).map_err(|_| ())?).map_err(|_| ())?;
            if value != serde_json::to_value(&config).map_err(|_| ())? {
                return Err(());
            }
            config.visible = visible;
            value["visible"] = json!(visible);
            instance_ownership::replace_json(&path, &value).map_err(|_| ())?;
            updated = true;
        }
        list.push(json!({"id":config.id,"name":config.name,"hidden":!config.visible}));
    }
    if update.is_some() && !updated {
        return Err(());
    }
    Ok(json!(list))
}

// Only bounded counters and known issue codes leave native code.
#[derive(Deserialize, Serialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub(crate) struct Summary {
    mods: u32,
    disabled: u32,
    log_checked: bool,
    issues: Vec<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    inventory: Option<Vec<Value>>,
}
fn log_tail(dir: &Path) -> Result<String, ()> {
    ordinary(&dir.join("logs"), true)?;
    let path = dir.join("logs/latest.log");
    ordinary(&path, false)?;
    let mut file = fs::File::open(&path).map_err(|_| ())?;
    let size = file.metadata().map_err(|_| ())?.len();
    file.seek(SeekFrom::Start(size.saturating_sub(262144)))
        .map_err(|_| ())?;
    let mut tail = Vec::new();
    file.take(262144).read_to_end(&mut tail).map_err(|_| ())?;
    Ok(String::from_utf8_lossy(&tail).to_ascii_lowercase())
}
pub(super) fn inspect(root: &Path, id: &str) -> Result<Value, ()> {
    let config = managed(root, id)?;
    summarize(&config, true)
}

pub(super) fn summarize(config: &InstanceConfig, include_inventory: bool) -> Result<Value, ()> {
    if !config.visible {
        return Err(());
    }
    let dir = Path::new(&config.directory);
    let mods = dir.join("mods");
    let mut summary = Summary {
        mods: 0,
        disabled: 0,
        log_checked: false,
        issues: vec![],
        inventory: if include_inventory { super::mods::inventory(config).ok() } else { None },
    };
    if mods.try_exists().map_err(|_| ())? {
        ordinary(&mods, true)?;
        for (index, entry) in fs::read_dir(mods).map_err(|_| ())?.enumerate() {
            if index >= 10000 {
                return Err(());
            }
            let entry = entry.map_err(|_| ())?;
            if !entry.file_type().map_err(|_| ())?.is_file() {
                continue;
            }
            let name = entry.file_name().to_string_lossy().to_ascii_lowercase();
            if name.ends_with(".jar") {
                summary.mods += 1
            }
            if name.ends_with(".jar.disabled") {
                summary.disabled += 1
            }
        }
    }
    if let Ok(log) = log_tail(dir) {
        summary.log_checked = true;
        for (flag, patterns) in [
            (
                "memory",
                &["outofmemoryerror", "could not reserve enough space"][..],
            ),
            (
                "java",
                &[
                    "unsupportedclassversionerror",
                    "unsupported class file major version",
                ],
            ),
            (
                "dependencies",
                &[
                    "incompatible mods found",
                    "missing mandatory dependencies",
                    "mod resolution encountered an incompatible mod set",
                ],
            ),
            (
                "graphics",
                &["glfw error", "failed to create window", "opengl driver"],
            ),
            (
                "mixin",
                &[
                    "mixinapplyerror",
                    "mixin transformation of",
                    "invalidmixinexception",
                ],
            ),
            (
                "disk",
                &["no space left on device", "not enough space on the disk"],
            ),
        ] {
            if patterns.iter().any(|s| log.contains(s)) {
                summary.issues.push(flag.to_string())
            }
        }
    }
    Ok(
        json!({"summary":summary,"minecraft":config.version,"loader":config.loader,"memoryMiB":config.memory}),
    )
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn managed_library_roundtrip() {
        let root = std::path::Path::new(env!("CARGO_MANIFEST_DIR"))
            .join("target")
            .join(format!("assistant-fixture-{}", uuid::Uuid::new_v4()));
        let data = root.join("data");
        let library = root.join("library");
        fs::create_dir_all(data.join("instances")).unwrap();
        fs::create_dir(&library).unwrap();
        instance_ownership::approve_selected_root_at(&data, &library).unwrap();
        let player = uuid::Uuid::new_v4().to_string();
        let mut draft =
            super::super::new_instance("Test World".into(), "1.21.1".into(), "Fabric".into(), 4096);
        draft.directory = library.to_string_lossy().into_owned();
        let original = crate::save_instance_in(&data, draft.clone(), None).unwrap();
        assert!(crate::save_instance_in(&data, draft, None).is_err());
        let from = Path::new(&original.directory);
        fs::create_dir_all(from.join("saves/world")).unwrap();
        fs::write(from.join("saves/world/level.dat"), b"original world").unwrap();
        let copy = crate::duplicate_instance_in(&data, &original.id, Some(&original)).unwrap();
        assert_eq!(copy.name, "Test World Copy");
        let path = Path::new(&copy.directory);
        assert_eq!(
            fs::read(path.join("saves/world/level.dat")).unwrap(),
            b"original world"
        );
        assert_ne!(
            fs::read(path.join(instance_ownership::MARKER_FILE)).unwrap(),
            fs::read(from.join(instance_ownership::MARKER_FILE)).unwrap()
        );
        remember(&data, &player, &copy).unwrap();
        assert!(changes(
            &data,
            &uuid::Uuid::new_v4().to_string(),
            Some((&copy.id, false))
        )
        .is_err());
        assert!(changes(&data, &player, Some((&original.id, false))).is_err());
        assert_eq!(
            changes(&data, &player, Some((&copy.id, false))).unwrap()[0]["hidden"],
            true
        );
        assert!(!crate::load_instance_from(&data, &copy.id).unwrap().visible);
        assert!(inspect(&data, &copy.id).is_err());
        assert_eq!(
            changes(&data, &player, Some((&copy.id, true))).unwrap()[0]["hidden"],
            false
        );
        assert_eq!(
            fs::read(path.join("saves/world/level.dat")).unwrap(),
            b"original world"
        );
        fs::create_dir(path.join("logs")).unwrap();
        fs::write(
            path.join("logs/latest.log"),
            b"private-name example.com my-secret OutOfMemoryError\n GLFW error",
        )
        .unwrap();
        fs::write(path.join("mods/private.jar"), b"test").unwrap();
        fs::write(path.join("mods/other.jar.disabled"), b"test").unwrap();
        let report = inspect(&data, &copy.id).unwrap();
        assert_eq!(
            report["summary"],
            json!({"logChecked":true,"issues":["memory","graphics"],"mods":1,"disabled":1})
        );
        assert!(!report.to_string().contains("private"));
        let mut stale = original.clone();
        stale.memory = 8192;
        assert!(crate::duplicate_instance_in(&data, &original.id, Some(&stale)).is_err());
        let mut changed = copy.clone();
        changed.name = "Changed".into();
        instance_ownership::replace_json(
            &data.join("instances").join(format!("{}.json", copy.id)),
            &changed,
        )
        .unwrap();
        assert!(changes(&data, &player, Some((&copy.id, false))).is_err());
        let dest = root.join("limited");
        fs::create_dir(&dest).unwrap();
        assert!(Budget {
            bytes: 3,
            entries: 8
        }
        .copy(&from.join("saves/world"), &dest, 0)
        .is_err());
        assert!(!dest.join("level.dat").exists());
        assert!(Budget {
            bytes: 200,
            entries: 0
        }
        .copy(&from.join("saves/world"), &dest, 0)
        .is_err());
        fs::remove_dir_all(root).unwrap();
    }
}
