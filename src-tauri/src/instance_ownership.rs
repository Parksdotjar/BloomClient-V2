use super::{instance_actions, platform, resolve_instance_target, InstanceConfig};
use serde::{de::DeserializeOwned, Deserialize, Serialize};
use std::{
    fs,
    io::Write,
    path::{Path, PathBuf},
    sync::Mutex,
};

pub(crate) const MARKER_FILE: &str = ".delight-instance-v1";
const APPROVED_ROOTS_FILE: &str = "approved-instance-roots-v1.json";
const OWNERSHIP_DIRECTORY: &str = "instance-ownership";
const MAX_FILE_SIZE: u64 = 1024 * 1024;
const MAX_APPROVED_ROOTS: usize = 128;
static APPROVED_ROOTS_LOCK: Mutex<()> = Mutex::new(());

#[derive(Default, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
struct ApprovedRoots {
    roots: Vec<PathBuf>,
}

#[derive(Clone, Debug, Deserialize, Eq, PartialEq, Serialize)]
#[serde(deny_unknown_fields, rename_all = "camelCase")]
struct Ownership {
    version: u8,
    instance_id: String,
    root: PathBuf,
    nonce: String,
}

fn ordinary_directory(path: &Path, message: &str) -> Result<(), String> {
    let metadata = fs::symlink_metadata(path).map_err(|error| error.to_string())?;
    if !metadata.is_dir() || instance_actions::linked(&metadata) {
        return Err(message.into());
    }
    Ok(())
}

fn canonical_directory(path: &Path, message: &str) -> Result<PathBuf, String> {
    ordinary_directory(path, message)?;
    let path = fs::canonicalize(path).map_err(|error| error.to_string())?;
    ordinary_directory(&path, message)?;
    Ok(path)
}

fn read_json<T: DeserializeOwned>(path: &Path, label: &str) -> Result<Option<T>, String> {
    let metadata = match fs::symlink_metadata(path) {
        Ok(metadata) => metadata,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(None),
        Err(error) => return Err(error.to_string()),
    };
    if !metadata.is_file() || instance_actions::linked(&metadata) || metadata.len() > MAX_FILE_SIZE {
        return Err(format!("The {label} is invalid."));
    }
    let bytes = fs::read(path).map_err(|error| error.to_string())?;
    serde_json::from_slice(&bytes)
        .map(Some)
        .map_err(|_| format!("The {label} is invalid."))
}

fn write_new(path: &Path, bytes: &[u8]) -> Result<(), String> {
    let mut file = fs::OpenOptions::new()
        .write(true)
        .create_new(true)
        .open(path)
        .map_err(|error| error.to_string())?;
    let result = file.write_all(bytes).and_then(|_| file.sync_all());
    drop(file);
    if result.is_err() {
        let _ = fs::remove_file(path);
    }
    result.map_err(|error| error.to_string())
}

pub(super) fn replace_json(path: &Path, value: &impl Serialize) -> Result<(), String> {
    let temporary = path.with_extension(format!("{}.tmp", uuid::Uuid::new_v4()));
    let bytes = serde_json::to_vec_pretty(value).map_err(|error| error.to_string())?;
    let result = write_new(&temporary, &bytes)
        .and_then(|_| fs::rename(&temporary, path).map_err(|error| error.to_string()));
    if result.is_err() {
        let _ = fs::remove_file(temporary);
    }
    result
}

fn approved_roots_path(data_root: &Path) -> PathBuf {
    data_root.join(APPROVED_ROOTS_FILE)
}

fn read_approved_roots(data_root: &Path) -> Result<ApprovedRoots, String> {
    let roots: ApprovedRoots = read_json(&approved_roots_path(data_root), "approved instance-root file")?
        .unwrap_or_default();
    if roots.roots.len() > MAX_APPROVED_ROOTS
        || roots.roots.iter().any(|root| !root.is_absolute())
    {
        return Err("The approved instance-root file is invalid.".into());
    }
    Ok(roots)
}

fn same_directory(left: &Path, right: &Path) -> bool {
    same_file::is_same_file(left, right).unwrap_or(false)
}

pub(super) fn approve_selected_root_at(data_root: &Path, selected: &Path) -> Result<PathBuf, String> {
    let selected = canonical_directory(selected, "Choose an ordinary folder for instances.")?;
    let _guard = APPROVED_ROOTS_LOCK
        .lock()
        .map_err(|_| "The instance-folder approval list is busy.")?;
    let mut approved = read_approved_roots(data_root)?;
    if approved
        .roots
        .iter()
        .any(|root| same_directory(root, &selected))
    {
        return Ok(selected);
    }
    if approved.roots.len() >= MAX_APPROVED_ROOTS {
        return Err("Too many instance folders have been approved. Reuse an existing folder.".into());
    }
    approved.roots.push(selected.clone());
    replace_json(&approved_roots_path(data_root), &approved)?;
    Ok(selected)
}

pub(crate) fn approve_selected_root(selected: &Path) -> Result<PathBuf, String> {
    approve_selected_root_at(&super::bloom_data_dir()?, selected)
}

fn approved_custom_root(data_root: &Path, selected: &Path) -> Result<PathBuf, String> {
    let selected = canonical_directory(selected, "Choose an ordinary folder for instances.")?;
    let approved = read_approved_roots(data_root)?;
    if approved
        .roots
        .iter()
        .any(|root| same_directory(root, &selected))
    {
        Ok(selected)
    } else {
        Err("Choose this game directory with Delight's folder picker before creating an instance.".into())
    }
}

pub(crate) fn native_target(root: &Path, instance_id: &str) -> Result<(PathBuf, PathBuf), String> {
    instance_actions::validate_id(instance_id)?;
    fs::create_dir_all(root).map_err(|error| error.to_string())?;
    let root = canonical_directory(root, "The instance library must be an ordinary directory.")?;
    let target = resolve_instance_target(&root.to_string_lossy(), instance_id)?;
    Ok((root, target))
}

fn approved_target_at(
    data_root: &Path,
    directory: &str,
    instance_id: &str,
) -> Result<(PathBuf, PathBuf), String> {
    instance_actions::validate_id(instance_id)?;
    let normalized = directory.replace('\\', "/");
    let root = if normalized.trim_end_matches('/') == ".minecraft/instances" {
        let root = platform::game_directory()?.join("instances");
        fs::create_dir_all(&root).map_err(|error| error.to_string())?;
        canonical_directory(
            &root,
            "The default instance library must be an ordinary directory.",
        )?
    } else if platform::default_game_alias(directory)?.is_some() {
        return Err("Use the standard .minecraft/instances folder or choose a custom folder with Delight's folder picker.".into());
    } else {
        approved_custom_root(data_root, Path::new(directory))?
    };
    let target = resolve_instance_target(&root.to_string_lossy(), instance_id)?;
    Ok((root, target))
}

pub(crate) fn approved_target(
    data_root: &Path,
    directory: &str,
    instance_id: &str,
) -> Result<(PathBuf, PathBuf), String> {
    approved_target_at(data_root, directory, instance_id)
}

fn ownership_path(data_root: &Path, instance_id: &str) -> PathBuf {
    data_root
        .join(OWNERSHIP_DIRECTORY)
        .join(format!("{instance_id}.json"))
}

fn require_ownership_directory(data_root: &Path) -> Result<PathBuf, String> {
    let directory = data_root.join(OWNERSHIP_DIRECTORY);
    ordinary_directory(&directory, "The instance-ownership directory is unsafe.")?;
    Ok(directory)
}

fn ensure_ownership_directory(data_root: &Path) -> Result<PathBuf, String> {
    let directory = data_root.join(OWNERSHIP_DIRECTORY);
    match fs::create_dir(&directory) {
        Ok(()) => {}
        Err(error) if error.kind() == std::io::ErrorKind::AlreadyExists => {}
        Err(error) => return Err(error.to_string()),
    }
    require_ownership_directory(data_root)
}

fn validate_target(
    root: &Path,
    target: &Path,
    instance_id: &str,
) -> Result<(PathBuf, PathBuf), String> {
    instance_actions::validate_id(instance_id)?;
    let root = canonical_directory(root, "The instance ownership root is unsafe.")?;
    let target = canonical_directory(target, "The instance folder is unsafe.")?;
    let parent = target
        .parent()
        .ok_or("The instance folder has no parent directory.")?;
    if !same_directory(&root, parent)
        || target.file_name().and_then(|name| name.to_str()) != Some(instance_id)
    {
        return Err("Delight refused an instance folder outside its launcher-approved parent.".into());
    }
    Ok((root, target))
}

fn read_ownership(path: &Path) -> Result<Option<Ownership>, String> {
    let ownership: Option<Ownership> = read_json(path, "instance ownership marker")?;
    if ownership.as_ref().is_some_and(|value| {
        value.version != 1
            || value.instance_id.is_empty()
            || uuid::Uuid::parse_str(&value.nonce).is_err()
            || !value.root.is_absolute()
    }) {
        return Err("The instance ownership marker is invalid.".into());
    }
    Ok(ownership)
}

fn establish(
    data_root: &Path,
    root: &Path,
    target: &Path,
    instance_id: &str,
) -> Result<bool, String> {
    let (root, target) = validate_target(root, target, instance_id)?;
    ensure_ownership_directory(data_root)?;
    let marker_path = target.join(MARKER_FILE);
    let owner_path = ownership_path(data_root, instance_id);
    let marker = read_ownership(&marker_path)?;
    let owner = read_ownership(&owner_path)?;
    match (marker, owner) {
        (Some(marker), Some(owner))
            if marker == owner
                && owner.instance_id == instance_id
                && same_directory(&owner.root, &root) =>
        {
            Ok(false)
        }
        (None, None) => {
            let ownership = Ownership {
                version: 1,
                instance_id: instance_id.to_owned(),
                root,
                nonce: uuid::Uuid::new_v4().to_string(),
            };
            let bytes =
                serde_json::to_vec_pretty(&ownership).map_err(|error| error.to_string())?;
            write_new(&marker_path, &bytes)?;
            if let Err(error) = write_new(&owner_path, &bytes) {
                let _ = fs::remove_file(marker_path);
                return Err(error);
            }
            Ok(true)
        }
        _ => Err("Delight refused an instance with incomplete or mismatched ownership markers.".into()),
    }
}

fn publish_record(data_root: &Path, config: &InstanceConfig) -> Result<(), String> {
    let records = data_root.join("instances");
    ordinary_directory(&records, "The instance-record directory is unsafe.")?;
    let record = records.join(format!("{}.json", config.id));
    if record.try_exists().map_err(|error| error.to_string())? {
        return Err("An instance record already uses this identifier; no files were replaced.".into());
    }
    let bytes = serde_json::to_vec_pretty(config).map_err(|error| error.to_string())?;
    write_new(&record, &bytes)
}

pub(crate) fn publish(
    data_root: &Path,
    root: &Path,
    config: &InstanceConfig,
) -> Result<(), String> {
    let target = Path::new(&config.directory);
    let created = establish(data_root, root, target, &config.id)?;
    if let Err(error) = publish_record(data_root, config) {
        if created {
            let _ = fs::remove_file(target.join(MARKER_FILE));
            let _ = fs::remove_file(ownership_path(data_root, &config.id));
        }
        return Err(error);
    }
    Ok(())
}

// Older libraries have neither marker. Allow only exact, approved instance children
// for local routines. Never adopt them or give deletion or remote callers this fallback.
pub(crate) fn verify_automation(
    data_root: &Path, default: &Path, id: &str, target: &Path,
) -> Result<(), String> {
    instance_actions::validate_id(id)?;
    let missing = |p: &Path| matches!(fs::symlink_metadata(p), Err(e) if e.kind() == std::io::ErrorKind::NotFound);
    if !missing(&data_root.join(OWNERSHIP_DIRECTORY)) {
        require_ownership_directory(data_root)?;
    }
    if !missing(&ownership_path(data_root, id)) || !missing(&target.join(MARKER_FILE)) {
        return verify(data_root, id, target).map_err(|_| "Instance verification failed. Check its original folder.".into());
    }
    let parent = target.parent().ok_or("Invalid instance directory.")?;
    if !target.is_absolute() || target.file_name().and_then(|v| v.to_str()) != Some(id) {
        return Err("The folder must match the instance ID.".into());
    }
    if parent == default {
        validate_target(default, target, id)?;
    } else {
        let approved = approved_custom_root(data_root, parent)?;
        validate_target(&approved, target, id)?;
    }
    Ok(())
}

pub(crate) fn verify(data_root: &Path, instance_id: &str, target: &Path) -> Result<(), String> {
    require_ownership_directory(data_root).map_err(|_| {
        "Delight cannot delete this unverified legacy instance folder. Its files were preserved."
            .to_string()
    })?;
    let owner = read_ownership(&ownership_path(data_root, instance_id))?
        .ok_or("Delight cannot delete this unverified legacy instance folder. Its files were preserved.")?;
    let marker = read_ownership(&target.join(MARKER_FILE))?
        .ok_or("Delight cannot delete this instance because its ownership marker is missing. Its files were preserved.")?;
    if owner != marker || owner.instance_id != instance_id {
        return Err("Delight refused to delete an instance with a mismatched ownership marker.".into());
    }
    let (root, _) = validate_target(&owner.root, target, instance_id)?;
    if !same_directory(&owner.root, &root) {
        return Err("Delight refused to delete an instance outside its recorded parent.".into());
    }
    Ok(())
}

pub(crate) fn forget(data_root: &Path, instance_id: &str) -> Result<(), String> {
    let directory = data_root.join(OWNERSHIP_DIRECTORY);
    match fs::symlink_metadata(&directory) {
        Ok(_) => {
            require_ownership_directory(data_root)?;
        }
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Ok(()),
        Err(error) => return Err(error.to_string()),
    }
    let path = ownership_path(data_root, instance_id);
    match fs::remove_file(path) {
        Ok(()) => Ok(()),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(()),
        Err(error) => Err(format!(
            "The instance was removed, but Delight could not remove its ownership record: {error}"
        )),
    }
}

#[cfg(windows)]
pub(crate) fn purge_candidates(data: &Path) -> Result<Vec<(String, PathBuf)>, String> {
    #[derive(Deserialize)]
    struct Record { id: String, directory: PathBuf }
    let mut candidates = Vec::new();
    // Include incomplete/hidden installs with a durable ownership record even
    // if publication of their library listing was interrupted.
    for (folder, owned) in [("instances", false), (OWNERSHIP_DIRECTORY, true)] {
        let directory = data.join(folder);
        if !directory.try_exists().map_err(|e| e.to_string())? { continue; }
        ordinary_directory(&directory, "The instance registry must be an ordinary folder.")?;
        for item in fs::read_dir(&directory).map_err(|e| e.to_string())? {
            let path = item.map_err(|e| e.to_string())?.path();
            if path.extension() != Some("json".as_ref()) { continue; }
            let (id, target) = if owned {
                let owner = read_ownership(&path)?.ok_or("The instance ownership record disappeared.")?;
                let target = owner.root.join(&owner.instance_id);
                (owner.instance_id, target)
            } else {
                let record: Record = read_json(&path, "instance registry record")?.ok_or("The instance record disappeared.")?;
                (record.id, record.directory)
            };
            instance_actions::validate_id(&id)?;
            if path.file_stem() != Some(id.as_ref()) || !target.is_absolute() {
                return Err(format!("Could not verify the location of instance {id}."));
            }
            candidates.push((id,target));
        }
    }
    candidates.sort();
    candidates.dedup();
    Ok(candidates)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn config(id: &str, directory: &Path) -> InstanceConfig {
        serde_json::from_value(serde_json::json!({
            "id": id, "name": "Test", "version": "1.21.1", "directory": directory,
            "java": "Automatic", "memory": 4096, "jvmArguments": "", "mods": true,
            "resourcePacks": true, "shaderPacks": true, "config": true,
            "customResolution": false, "visible": true, "shortcut": false
        }))
        .unwrap()
    }

    #[test]
    fn replacing_metadata_keeps_prior_readers_intact() {
        let scratch = std::env::temp_dir().join(format!("delight-write-{}", uuid::Uuid::new_v4()));
        fs::create_dir(&scratch).unwrap();
        let path = scratch.join("one.json");
        let previous = scratch.join("reader.json");
        fs::write(&path, b"{}").unwrap();
        fs::hard_link(&path, &previous).unwrap();
        let updated = config("one", &scratch);
        replace_json(&path, &updated).unwrap();
        assert_eq!(fs::read(&previous).unwrap(), b"{}");
        let saved: InstanceConfig = serde_json::from_slice(&fs::read(&path).unwrap()).unwrap();
        assert_eq!(saved.id, updated.id);
        #[cfg(windows)]
        {
            use std::os::windows::fs::OpenOptionsExt;
            let _locked = fs::OpenOptions::new().read(true).share_mode(1).open(&path).unwrap();
            assert!(replace_json(&path, &config("other", &scratch)).is_err());
            let saved: InstanceConfig = serde_json::from_slice(&fs::read(&path).unwrap()).unwrap();
            assert_eq!(saved.id, updated.id);
            assert_eq!(fs::read_dir(&scratch).unwrap().count(), 2);
        }
        fs::remove_dir_all(scratch).unwrap();
    }

    #[test]
    fn custom_roots_require_picker_approval_and_existing_targets_are_preserved() {
        let scratch = std::env::temp_dir().join(format!(
            "delight-ownership-{}",
            uuid::Uuid::new_v4()
        ));
        let data = scratch.join("data");
        let approved = scratch.join("approved");
        let unapproved = scratch.join("unapproved");
        fs::create_dir_all(data.join("instances")).unwrap();
        fs::create_dir(&approved).unwrap();
        fs::create_dir(&unapproved).unwrap();
        assert!(approved_target_at(&data, &unapproved.to_string_lossy(), "test").is_err());
        approve_selected_root_at(&data, &approved).unwrap();
        let (_, target) =
            approved_target_at(&data, &approved.to_string_lossy(), "test").unwrap();
        fs::create_dir(&target).unwrap();
        fs::write(target.join("unrelated.txt"), b"keep").unwrap();
        assert!(fs::create_dir(&target).is_err());
        assert_eq!(fs::read(target.join("unrelated.txt")).unwrap(), b"keep");
        fs::remove_dir_all(scratch).unwrap();
    }

    #[test]
    fn ownership_rejects_redirected_records_and_preserves_normal_deletion_proof() {
        let scratch = std::env::temp_dir().join(format!(
            "delight-ownership-{}",
            uuid::Uuid::new_v4()
        ));
        let data = scratch.join("data");
        let root = scratch.join("games");
        let external = scratch.join("external");
        fs::create_dir_all(data.join("instances")).unwrap();
        fs::create_dir(&root).unwrap();
        fs::create_dir(&external).unwrap();
        let target = root.join("test");
        fs::create_dir(&target).unwrap();
        let config = config("test", &target);
        publish(&data, &root, &config).unwrap();
        assert!(verify(&data, "test", &target).is_ok());
        let record = data.join("instances/test.json");
        let original_record = fs::read(&record).unwrap();
        assert!(publish(&data, &root, &config).is_err());
        assert_eq!(fs::read(&record).unwrap(), original_record);

        let redirected = external.join("test");
        fs::create_dir(&redirected).unwrap();
        fs::copy(target.join(MARKER_FILE), redirected.join(MARKER_FILE)).unwrap();
        fs::write(redirected.join("unrelated.txt"), b"keep").unwrap();
        assert!(verify(&data, "test", &redirected).is_err());
        assert_eq!(fs::read(redirected.join("unrelated.txt")).unwrap(), b"keep");
        fs::remove_dir_all(scratch).unwrap();
    }
}
