//! First-party archives are embedded in the client. The UI can select an edition,
//! and its instance-library folder. Each file path, URL and hash comes from the archive.
use crate::{content_transfer, safe_pack_path, workspace_player::PlayerFile};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha512};
use std::{
    collections::BTreeMap,
    fs,
    io::{Cursor, Read, Seek},
    path::{Path, PathBuf},
    sync::atomic::{AtomicBool, Ordering},
};

#[derive(Clone, Copy, Debug, Deserialize, Serialize, PartialEq, Eq)]
#[serde(rename_all = "kebab-case")]
pub(crate) enum Edition {
    DelightfullyOptimized,
    Nvidia,
    AmdIntel,
}

impl Edition {
    pub(super) fn slug(self) -> &'static str {
        match self {
            Self::DelightfullyOptimized => "delightfully-optimized",
            Self::Nvidia => "nvidia",
            Self::AmdIntel => "amd-intel",
        }
    }
}

const BUNDLED_PACK: &[u8] =
    include_bytes!("../../modpacks/delight-optimized/archives/delightfully-optimized.mrpack");

const PACK_264: &[u8] = include_bytes!("../../modpacks/delight-optimized/26.4/archives/delightfully-optimized.mrpack");
const PACK_12111: &[u8] = include_bytes!("../../modpacks/delight-optimized/1.21.11/delightfully-optimized.mrpack");

pub(super) trait ArchiveReader: Read + Seek {}
impl<T: Read + Seek> ArchiveReader for T {}
pub(super) enum Archive {
    File(PathBuf),
    Bundled(Edition),
    Optimized264,
    Optimized12111,
}

impl Archive {
    pub(super) fn edition(&self) -> Option<Edition> {
        match self {
            Self::File(_) => None,
            Self::Bundled(id) => Some(*id),
            Self::Optimized264 | Self::Optimized12111 => Some(Edition::DelightfullyOptimized),
        }
    }

    fn for_release(edition: Edition, version: &str) -> Self {
        match (edition, version) {
            (Edition::DelightfullyOptimized, "2.1.0") => Self::Optimized264,
            (Edition::DelightfullyOptimized, "2.1.1") => Self::Optimized12111,
            _ => Self::Bundled(edition),
        }
    }

    pub(super) fn from_path(path: PathBuf) -> Self {
        // An identical downloaded copy gets the same launch policy as a catalog install.
        if let Ok(size) = fs::metadata(&path).map(|m| m.len()) {
            for (expected, pack) in [
                (BUNDLED_PACK, Self::Bundled(Edition::DelightfullyOptimized)),
                (PACK_264, Self::Optimized264),
                (PACK_12111, Self::Optimized12111),
            ] {
                if size != expected.len() as u64 { continue; }
                let mut bytes = Vec::with_capacity(expected.len());
                if fs::File::open(&path)
                    .and_then(|f| f.take(size + 1).read_to_end(&mut bytes))
                    .is_ok() && bytes == expected
                {
                    return pack;
                }
            }
        }
        Self::File(path)
    }
    pub(super) fn open(&self) -> Result<zip::ZipArchive<Box<dyn ArchiveReader>>, String> {
        let reader: Box<dyn ArchiveReader> = match self {
            Self::File(path) => Box::new(fs::File::open(path).map_err(|e| e.to_string())?),
            Self::Bundled(Edition::DelightfullyOptimized) => Box::new(Cursor::new(BUNDLED_PACK)),
            Self::Optimized264 => Box::new(Cursor::new(PACK_264)),
            Self::Optimized12111 => Box::new(Cursor::new(PACK_12111)),
            Self::Bundled(_) => {
                return Err("This older pack needs its original archive for repair.".into())
            }
        };
        crate::open_pack_zip(reader)
    }
}

// Store the tested release with the instance. Future client upgrades must not change
// the pins belonging to an older installation. User-created files are never in this list.
#[derive(Clone, Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct Release {
    pub(crate) edition: Edition,
    pub(crate) version: String,
    pub(crate) mods: Vec<PlayerFile>,
    pub(crate) defaults: BTreeMap<String, String>,
}

impl Release {
    fn managed_hashes(&self) -> BTreeMap<String, String> {
        let mut files = self.defaults.clone();
        for item in &self.mods {
            files.insert(format!("mods/{}", item.file_name), item.sha512.clone());
        }
        files
    }
    pub(super) fn from_archive(
        edition: Edition,
        index: &serde_json::Value,
    ) -> Result<Self, String> {
        let version = index["versionId"]
            .as_str()
            .ok_or("Featured pack has no release version.")?
            .to_string();
        let mut mods = Vec::new();
        let mut defaults = BTreeMap::new();
        for file in index["files"].as_array().ok_or("Missing pack files.")? {
            let relative = file["path"].as_str().ok_or("Missing mod path.")?;
            let name = relative
                .strip_prefix("mods/")
                .ok_or("Unexpected file in featured pack.")?;
            let url = file["downloads"][0]
                .as_str()
                .ok_or("Missing mod download.")?;
            if !crate::workspace_player::trusted_file_url(url) {
                return Err("Invalid featured mod source.".into());
            }
            let parsed = url::Url::parse(url).map_err(|e| e.to_string())?;
            let parts: Vec<_> = parsed.path_segments().into_iter().flatten().collect();
            let ["data", project, "versions", release, _filename] = parts.as_slice() else {
                return Err("Missing pinned Modrinth version.".into());
            };
            mods.push(PlayerFile {
                category: "mods".into(),
                file_name: name.into(),
                enabled: true,
                source: "modrinth".into(),
                project_id: Some((*project).into()),
                version_id: Some((*release).into()),
                download_url: Some(url.into()),
                size: file["fileSize"].as_u64().ok_or("Missing mod size.")?,
                sha512: file["hashes"]["sha512"]
                    .as_str()
                    .ok_or("Missing mod digest.")?
                    .into(),
            });
        }
        let mut archive = Archive::for_release(edition, &version).open()?;
        for i in 0..archive.len() {
            let member = archive.by_index(i).map_err(|e| e.to_string())?;
            let Some(path) = member
                .name()
                .strip_prefix("overrides/")
                .or_else(|| member.name().strip_prefix("client-overrides/"))
            else {
                continue;
            };
            if member.is_dir() {
                continue;
            }
            let _ = safe_pack_path(path)?;
            let path = path.to_owned();
            let size = member.size();
            let mut digest = Sha512::new();
            std::io::copy(&mut member.take(size), &mut digest).map_err(|e| e.to_string())?;
            let sha512 = format!("{:x}", digest.finalize());
            if let Some(name) = path.strip_prefix("mods/") {
                mods.push(PlayerFile {
                    category: "mods".into(),
                    file_name: name.into(),
                    enabled: true,
                    source: "delight".into(),
                    project_id: None,
                    version_id: None,
                    download_url: None,
                    size,
                    sha512,
                });
            } else {
                defaults.insert(path, sha512);
            }
        }
        Ok(Self {
            edition,
            version,
            mods,
            defaults,
        })
    }
    fn verify_mods(&self, game: &Path) -> Result<(), String> {
        let folder = game.join("mods");
        if let Ok(meta) = fs::symlink_metadata(&folder) {
            if !meta.is_dir() || crate::instance_actions::linked(&meta) {
                return Err("The curated mods folder must be a regular directory.".into());
            }
        }
        for file in &self.mods {
            if !crate::workspace_player::safe_content_name(&file.file_name, ".jar") {
                return Err("The curated mod receipt contains an invalid filename.".into());
            }
            let path = folder.join(&file.file_name);
            let meta = fs::symlink_metadata(&path).map_err(|_| {
                format!(
                    "{} is missing. Use Repair in the instance menu.",
                    file.file_name
                )
            })?;
            if crate::instance_actions::linked(&meta)
                || !meta.is_file()
                || meta.len() != file.size
                || content_transfer::hash(&path)? != file.sha512
            {
                return Err(format!(
                    "{} differs from the curated release. Move the changed file aside and choose Repair.",
                    file.file_name
                ));
            }
        }
        Ok(())
    }
    pub(super) fn verify_install(&self, game: &Path) -> Result<(), String> {
        self.verify_mods(game)?;
        for (name, hash) in &self.defaults {
            if content_transfer::hash(&game.join(safe_pack_path(name)?))? != *hash {
                return Err(format!("Pack setting {name} failed verification."));
            }
        }
        crate::mod_duplicates::verify_staged_mods(&game.join("mods"))
    }
}

pub(super) fn before_play(config: &crate::InstanceConfig) -> Result<(), String> {
    let Some(pack) = &config.featured_pack else {
        return Ok(());
    };
    pack.verify_mods(crate::readable_instance_root(config, true)?)
}

pub(super) fn repair(config: &crate::InstanceConfig, cancel: &AtomicBool) -> Result<(), String> {
    let Some(pack) = &config.featured_pack else {
        return Ok(());
    };
    let game = crate::readable_instance_root(config, true)?;
    if pack.verify_mods(game).is_ok() {
        return Ok(());
    }
    let source = Archive::for_release(pack.edition, &pack.version);
    let (index, _, _, _) = crate::read_fabric_pack_index(&source)?;
    let trusted = Release::from_archive(pack.edition, &index)?;
    if trusted.version != pack.version || trusted.managed_hashes() != pack.managed_hashes() {
        return Err("This build carries a different curated release. Restore the original archive or install an updated copy.".into());
    }
    let folder = game.join("mods");
    fs::create_dir_all(&folder).map_err(|e| e.to_string())?;
    if crate::instance_actions::linked(&fs::symlink_metadata(&folder).map_err(|e| e.to_string())?) {
        return Err("Cannot repair mods inside a linked directory.".into());
    }
    let mut missing = Vec::new();
    for file in &trusted.mods {
        let path = folder.join(&file.file_name);
        if fs::symlink_metadata(folder.join(format!("{}.disabled", file.file_name))).is_ok() {
            return Err(format!(
                "{} has a disabled copy. Move it aside before repairing.",
                file.file_name
            ));
        }
        match fs::symlink_metadata(&path) {
            Ok(meta)
                if meta.is_file()
                    && !crate::instance_actions::linked(&meta)
                    && content_transfer::hash(&path)? == file.sha512 =>
            {
                ()
            }
            Ok(_) => {
                return Err(format!(
                    "{} changed. Move it aside and choose Repair again.",
                    file.file_name
                ))
            }
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => missing.push(file),
            Err(e) => return Err(e.to_string()),
        }
    }
    let temp = game.join(format!(".delight-repair-{}", uuid::Uuid::new_v4()));
    let _cleanup = crate::workspace_install::Pending::create(temp.clone())?;
    let client = reqwest::blocking::Client::builder()
        .redirect(reqwest::redirect::Policy::none())
        .connect_timeout(std::time::Duration::from_secs(15))
        .timeout(std::time::Duration::from_secs(180))
        .user_agent("DelightClient/FeaturedPacks")
        .build()
        .map_err(|e| e.to_string())?;
    for file in &missing {
        if cancel.load(Ordering::SeqCst) {
            return Err("__cancelled__".into());
        }
        let dst = fs::File::create_new(temp.join(&file.file_name)).map_err(|e| e.to_string())?;
        if file.download_url.is_some() {
            crate::workspace_install::download_verified_modrinth(&client, dst, file, cancel)?;
        } else {
            let mut archive = source.open()?;
            let entry = archive
                .by_name(&format!("client-overrides/mods/{}", file.file_name))
                .map_err(|e| e.to_string())?;
            crate::workspace_install::verified_copy(entry, dst, file, cancel)?;
        }
    }
    if cancel.load(Ordering::SeqCst) {
        return Err("__cancelled__".into());
    }
    for file in missing {
        // Never replace something the user added while the repair was downloading.
        let staged = temp.join(&file.file_name);
        let destination = folder.join(&file.file_name);
        if fs::hard_link(&staged, &destination).is_err() {
            let input = fs::File::open(staged).map_err(|e| e.to_string())?;
            let dst = fs::File::create_new(&destination)
                .map_err(|e| format!("Could not restore {}: {e}", file.file_name))?;
            if let Err(error) = crate::workspace_install::verified_copy(input, dst, file, cancel) {
                let _ = fs::remove_file(destination);
                return Err(error);
            }
        }
    }
    trusted.verify_mods(game)
}

/// A curated update builds a separate instance. Carry local changes into the
/// verified destination, and keep the original as the user's recovery copy.
pub(super) fn carry_over(
    old: &crate::InstanceConfig,
    next: &Release,
    target: &Path,
    cancel: &AtomicBool,
) -> Result<(), String> {
    let previous = old
        .featured_pack
        .as_ref()
        .ok_or("Choose an installed Delightfully Optimized release.")?;
    let source = crate::readable_instance_root(old, true)?;
    let index = |release: &Release| {
        release
            .managed_hashes()
            .into_iter()
            .map(|(name, hash)| (managed_path_key(name), hash))
            .collect::<BTreeMap<_, _>>()
    };
    let old_files = index(previous);
    let new_files = index(next);
    previous.verify_mods(source)?;
    copy_personal(source, &old_files, &new_files, &previous.defaults, target, cancel)
}

pub(crate) fn copy_personal(
    source: &Path, old_files: &BTreeMap<String,String>, new_files: &BTreeMap<String,String>,
    defaults: &BTreeMap<String,String>, target: &Path, cancel: &AtomicBool,
) -> Result<(), String> {
    let normalize = |files: &BTreeMap<String,String>| files.iter().map(|(k,v)| (managed_path_key(k.clone()),v.clone())).collect::<BTreeMap<_,_>>();
    let old_files = normalize(old_files);
    let new_files = normalize(new_files);
    let mut held_world_locks = Vec::new();
    let mut absent_world_locks = Vec::new();
    let mut directories = vec![PathBuf::new()];
    while let Some(relative) = directories.pop() {
        for entry in fs::read_dir(source.join(&relative)).map_err(|e| e.to_string())? {
            if cancel.load(Ordering::SeqCst) {
                return Err("__cancelled__".into());
            }
            let entry = entry.map_err(|e| e.to_string())?;
            let path = relative.join(entry.file_name());
            let key = managed_path_key(
                path.to_str()
                    .ok_or("The previous instance contains a non-Unicode filename.")?
                    .replace('\\', "/"),
            );
            if key == crate::instance_ownership::MARKER_FILE { continue; }
            if path.components().count() == 1
                && ["logs", "crash-reports", ".fabric", ".mixin.out", "natives"]
                    .contains(&key.as_str())
            {
                continue;
            }
            if key.starts_with("saves/")
                && key.ends_with("/session.lock")
                && path.components().count() == 3
            {
                continue;
            }
            let metadata = fs::symlink_metadata(entry.path()).map_err(|e| e.to_string())?;
            if crate::instance_actions::linked(&metadata) {
                return Err(format!("The previous instance contains a linked path at {key}. Install a fresh copy or remove the link."));
            }
            let dest = target.join(&path);
            if metadata.is_dir() {
                if key.starts_with("saves/") && path.components().count() == 2 {
                    let lock = entry.path().join("session.lock");
                    match world_lock(&lock)? {
                        Some(file) => held_world_locks.push(file),
                        None => absent_world_locks.push(lock),
                    }
                }
                fs::create_dir_all(&dest).map_err(|e| e.to_string())?;
                directories.push(path);
                continue;
            }
            if !metadata.is_file() {
                return Err(format!("Unsupported file type at {key}."));
            }
            if let Some(old_hash) = old_files.get(&key) {
                if key.starts_with("mods/") || content_transfer::hash(&entry.path())? == *old_hash {
                    continue;
                }
                // A changed setting belongs to the player, including options and controls.
            } else if new_files.contains_key(&key) || dest.exists() {
                return Err(format!("A new pack file conflicts with your existing {key}. Your original instance was preserved."));
            }
            copy_cancellable(&entry.path(), &dest, cancel)?;
        }
    }
    // Keep explicit deletions of a previous default that the new release also supplies.
    for name in defaults
        .keys()
        .filter(|name| new_files.contains_key(&managed_path_key((*name).clone())))
    {
        let path = safe_pack_path(name)?;
        if !source.join(&path).try_exists().map_err(|e| e.to_string())? {
            fs::remove_file(target.join(path)).map_err(|e| e.to_string())?;
        }
    }
    for path in absent_world_locks {
        if path.try_exists().map_err(|e| e.to_string())? {
            return Err(
                "A Minecraft world opened while it was being copied. Close it and retry.".into(),
            );
        }
    }
    crate::mod_duplicates::verify_staged_mods(&target.join("mods"))
}

// Java FileChannel uses byte-range locks. On Unix, flock is a different lock family.
fn world_lock(path: &Path) -> Result<Option<fs::File>, String> {
    match fs::symlink_metadata(path) {
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Ok(None),
        Err(e) => return Err(e.to_string()),
        Ok(meta) if !meta.is_file() || crate::instance_actions::linked(&meta) => {
            return Err(format!(
                "Cannot verify the world lock at {}.",
                path.display()
            ));
        }
        _ => {}
    }
    let file = fs::File::open(path).map_err(|e| e.to_string())?;
    #[cfg(unix)]
    let acquired =
        rustix::fs::fcntl_lock(&file, rustix::fs::FlockOperation::NonBlockingLockShared).is_ok();
    #[cfg(not(unix))]
    let acquired = file.try_lock_shared().is_ok();
    if !acquired {
        return Err(format!(
            "Close the Minecraft world in {} before updating the pack.",
            path.parent().unwrap_or(path).display()
        ));
    }
    Ok(Some(file))
}

fn managed_path_key(name: String) -> String {
    if cfg!(windows) {
        name.to_ascii_lowercase()
    } else {
        name
    }
}

fn copy_cancellable(from: &Path, to: &Path, cancel: &AtomicBool) -> Result<(), String> {
    use std::io::Write;
    let mut input = fs::File::open(from).map_err(|e| e.to_string())?;
    let mut output = fs::File::create(to).map_err(|e| e.to_string())?;
    let mut buffer = [0u8; 65536];
    loop {
        if cancel.load(Ordering::SeqCst) {
            return Err("__cancelled__".into());
        }
        let n = input.read(&mut buffer).map_err(|e| e.to_string())?;
        if n == 0 {
            return Ok(());
        }
        output.write_all(&buffer[..n]).map_err(|e| e.to_string())?;
    }
}

#[derive(Serialize)]
pub(crate) struct RendererObservation {
    device: String,
    backend: String,
}

fn observed_renderer(log: &str) -> Option<RendererObservation> {
    let startup = log
        .lines()
        .filter_map(|line| {
            let (stamp, message) = line.split_once("] [Render thread/INFO]: ")?;
            (stamp.starts_with('[')
                && stamp.len() <= 24
                && stamp[1..].bytes().all(|b| b.is_ascii_digit() || b == b':'))
            .then_some(message)
        })
        .take_while(|msg| !msg.starts_with("[CHAT]"))
        .collect::<Vec<_>>();
    let backend = startup
        .iter()
        .find_map(|msg| msg.strip_prefix("Using graphics backend "))?
        .split(',')
        .next()?;
    if !matches!(backend, "OpenGL" | "Vulkan") {
        return None;
    }
    let device = startup
        .iter()
        .find_map(|msg| msg.strip_prefix("Using graphics device: "))?;
    if device.is_empty() || device.len() > 180 || device.chars().any(char::is_control) {
        return None;
    }
    Some(RendererObservation {
        device: device.into(),
        backend: backend.into(),
    })
}

#[tauri::command]
pub(crate) async fn featured_renderer_observation() -> Option<RendererObservation> {
    tauri::async_runtime::spawn_blocking(|| {
        let latest = crate::list_instances_blocking()
            .ok()?
            .into_iter()
            .filter(|instance| matches!(instance.version.as_str(), "26.3" | "26.4"))
            .filter_map(|instance| {
                let path = Path::new(&instance.directory).join("logs/latest.log");
                let meta = fs::symlink_metadata(&path).ok()?;
                if !meta.is_file() || crate::instance_actions::linked(&meta) {
                    return None;
                }
                let time = meta.modified().ok()?;
                (time.elapsed().ok()?.as_secs() < 7 * 86400).then_some((time, path))
            })
            .max_by_key(|(time, _)| *time)?;
        let mut bytes = Vec::new();
        fs::File::open(latest.1)
            .ok()?
            .take(512 * 1024)
            .read_to_end(&mut bytes)
            .ok()?;
        observed_renderer(&String::from_utf8_lossy(&bytes))
    })
    .await
    .ok()
    .flatten()
}

#[tauri::command]
pub(crate) async fn import_featured_modpack(
    app: tauri::AppHandle,
    state: tauri::State<'_, crate::LauncherState>,
    edition: Edition,
    minecraft_version: Option<String>,
    previous_instance_id: Option<String>,
    game_directory: Option<String>,
) -> Result<String, String> {
    if edition != Edition::DelightfullyOptimized {
        return Err("This edition is retired. Choose Delightfully Optimized.".into());
    }
    let previous = previous_instance_id
        .map(|id| {
            crate::instance_actions::validate_id(&id)?;
            crate::load_instance(&id)
        })
        .transpose()?;
    let game = minecraft_version.as_deref().unwrap_or("26.3");
    let archive = match game {
        "26.3" => Archive::Bundled(edition),
        "26.4" => Archive::Optimized264,
        "1.21.11" => Archive::Optimized12111,
        _ => return Err("Choose a supported Delight pack version.".into()),
    };
    let parent = if let Some(old) = &previous {
        if old.version != game {
            return Err("Install a different Minecraft version as a separate instance.".into());
        }
        Some(
            Path::new(&old.directory)
                .parent()
                .ok_or("Cannot locate the original instance folder.")?
                .to_path_buf(),
        )
    } else if let Some(value) = game_directory {
        let parent =
            crate::platform::default_game_alias(&value)?.unwrap_or_else(|| PathBuf::from(value));
        if !parent.is_absolute()
            || parent
                .components()
                .any(|part| matches!(part, std::path::Component::ParentDir))
        {
            return Err("Choose an absolute instance directory in Settings.".into());
        }
        Some(parent)
    } else {
        None
    };
    crate::import_fabric_pack(
        app,
        &state,
        archive,
        None,
        previous,
        parent,
        false,
    )
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::sync::atomic::AtomicBool;

    struct Fixture(PathBuf);
    impl Fixture {
        fn new() -> Self {
            let dir =
                std::env::temp_dir().join(format!("delight-featured-{}", uuid::Uuid::new_v4()));
            fs::create_dir(&dir).unwrap();
            Self(dir)
        }
    }
    impl Drop for Fixture {
        fn drop(&mut self) {
            let _ = fs::remove_dir_all(&self.0);
        }
    }

    #[test]
    fn archives_match_catalog_and_identical_disk_imports_use_curated_policy() {
        let catalog: serde_json::Value = serde_json::from_slice(include_bytes!(
            "../../modpacks/delight-optimized/catalog.json"
        ))
        .unwrap();
        let fixture = Fixture::new();
        let disk = fixture.0.join("renamed.mrpack");
        for edition in [Edition::DelightfullyOptimized] {
            fs::write(&disk, BUNDLED_PACK).unwrap();
            assert!(
                matches!(Archive::from_path(disk.clone()), Archive::Bundled(id) if id == edition)
            );
            let data = catalog["editions"]
                .as_array()
                .unwrap()
                .iter()
                .find(|e| e["id"] == edition.slug())
                .unwrap();
            assert_eq!(
                format!("{:x}", Sha512::digest(BUNDLED_PACK)),
                data["archive"]["sha512"].as_str().unwrap()
            );
            let pack = Archive::Bundled(edition);
            let (index, name, game, loader) = crate::read_fabric_pack_index(&pack).unwrap();
            assert_eq!(name, data["name"]);
            assert_eq!(game, "26.3");
            assert_eq!(loader, "0.20.1");
            let release = Release::from_archive(edition, &index).unwrap();
            assert_eq!(release.version, catalog["version"]);
            assert_eq!(release.mods.len(), data["mods"].as_array().unwrap().len());
            assert_eq!(
                release.managed_hashes().keys().collect::<Vec<_>>(),
                data["managedFiles"]
                    .as_array()
                    .unwrap()
                    .iter()
                    .map(|v| v.as_str().unwrap())
                    .collect::<Vec<_>>()
            );
            let mut altered = BUNDLED_PACK.to_vec();
            altered[0] ^= 1;
            fs::write(&disk, altered).unwrap();
            assert!(matches!(Archive::from_path(disk.clone()), Archive::File(_)));
        }
    }

    #[test]
    fn uses_the_graphics_device_minecraft_selected_on_a_hybrid_laptop() {
        let inventory = "[10:00:00] [main/INFO]: Found graphics adapter: NVIDIA RTX\n";
        assert!(observed_renderer(inventory).is_none());
        let log = format!("{inventory}[10:00:01] [Render thread/INFO]: Using graphics backend Vulkan, using drivers: test\n[10:00:01] [Render thread/INFO]: Using graphics device: Intel UHD Graphics (Intel)\n");
        let result = observed_renderer(&log).unwrap();
        assert_eq!(result.device, "Intel UHD Graphics (Intel)");
        assert_eq!(result.backend, "Vulkan");
    }

    fn example_config(dir: &Path, release: &Release) -> crate::InstanceConfig {
        serde_json::from_value(serde_json::json!({
            "id":"-featured-nvidia-example", "name":"My pack", "directory":dir, "version":"26.3",
            "loader":"Fabric","loaderVersion":"0.20.1","java":"Automatic","memory":3072,
            "jvmArguments":"","mods":true,"resourcePacks":true,"shaderPacks":true,"config":true,
            "customResolution":false,"visible":true,"shortcut":false,"featuredPack":release
        }))
        .unwrap()
    }

    #[test]
    fn personal_files_never_transfer_instance_authority() {
        let f = Fixture::new();
        let old = f.0.join("old");
        let new = f.0.join("new");
        for dir in [&old, &new] { fs::create_dir_all(dir.join("mods")).unwrap(); }
        fs::write(old.join(crate::instance_ownership::MARKER_FILE), "previous").unwrap();
        fs::write(old.join("options.txt"), "personal").unwrap();
        let empty = BTreeMap::new();
        copy_personal(&old,&empty,&empty,&empty,&new,&AtomicBool::new(false)).unwrap();
        assert!(!new.join(crate::instance_ownership::MARKER_FILE).exists());
        assert!(new.join("options.txt").is_file());
    }

    #[test]
    fn verified_install_and_updates_preserve_personal_files_and_detect_conflicts() {
        let fixture = Fixture::new();
        let old = fixture.0.join("old");
        let staged = fixture.0.join("new");
        let pack = Archive::Bundled(Edition::DelightfullyOptimized);
        crate::extract_pack_overrides(&pack, &old).unwrap();
        crate::extract_pack_overrides(&pack, &staged).unwrap();
        let (mut index, _, _, _) = crate::read_fabric_pack_index(&pack).unwrap();
        index["files"] = serde_json::json!([]);
        let release = Release::from_archive(Edition::DelightfullyOptimized, &index).unwrap();
        release.verify_install(&staged).unwrap();
        let config = example_config(&old, &release);
        assert!(!crate::cosmetics::supported(&config));
        assert!(crate::save_instance_with_id(config.clone(), None).is_err());
        assert_eq!(
            crate::workspace_install::updates::mod_maintenance_pins(&config)
                .unwrap()
                .len(),
            release.mods.len()
        );
        assert!(crate::fabric_loader::requested_change(&config, Some("0.20.0")).is_err());
        let cancel = AtomicBool::new(false);
        fs::create_dir_all(old.join("saves/My World")).unwrap();
        fs::write(old.join("saves/My World/level.dat"), b"world").unwrap();
        fs::write(old.join("saves/My World/session.lock"), b"active lock").unwrap();
        #[cfg(windows)]
        {
            let running = fs::File::options()
                .read(true)
                .write(true)
                .open(old.join("saves/My World/session.lock"))
                .unwrap();
            running.try_lock().unwrap();
            assert!(carry_over(&config, &release, &staged, &cancel)
                .unwrap_err()
                .contains("Close the Minecraft world"));
        }
        fs::write(old.join("config/session.lock"), b"user data").unwrap();
        fs::write(old.join("options.txt"), b"custom controls").unwrap();
        #[cfg(windows)]
        fs::rename(old.join("options.txt"), old.join("OPTIONS.txt")).unwrap();
        assert!(release.verify_install(&old).is_err());
        carry_over(&config, &release, &staged, &cancel).unwrap();
        assert!(!staged.join("saves/My World/session.lock").exists());
        assert_eq!(
            fs::read(staged.join("config/session.lock")).unwrap(),
            b"user data"
        );
        assert_eq!(
            fs::read(staged.join("options.txt")).unwrap(),
            b"custom controls"
        );
        assert_eq!(
            fs::read(staged.join("saves/My World/level.dat")).unwrap(),
            b"world"
        );
        fs::write(
            old.join("mods").join(&release.mods[0].file_name),
            b"modified",
        )
        .unwrap();
        assert!(carry_over(&config, &release, &staged, &cancel)
            .unwrap_err()
            .contains("differs from the curated release"));
        assert!(release.verify_install(&old).is_err());
        assert_eq!(
            fs::read(old.join("saves/My World/level.dat")).unwrap(),
            b"world"
        );
    }

    #[test]
    fn cancelled_stage_never_registers_an_instance_or_touches_an_existing_folder() {
        let fixture = Fixture::new();
        let stage = fixture.0.join(".pending-test");
        let existing = fixture.0.join("existing");
        fs::create_dir(&existing).unwrap();
        fs::write(existing.join("world.txt"), b"mine").unwrap();
        assert!(crate::workspace_install::Pending::create(existing.clone()).is_err());
        {
            let _pending = crate::workspace_install::Pending::create(stage.clone()).unwrap();
            fs::write(stage.join("partial"), b"incomplete").unwrap();
        }
        assert!(!stage.exists());
        assert_eq!(fs::read(existing.join("world.txt")).unwrap(), b"mine");
    }

    #[test]
    fn updates_keep_deleted_defaults_and_abort_on_new_file_collisions() {
        let fixture = Fixture::new();
        let source = fixture.0.join("previous");
        let staging = fixture.0.join("staging");
        let archive = Archive::Bundled(Edition::DelightfullyOptimized);
        crate::extract_pack_overrides(&archive, &source).unwrap();
        crate::extract_pack_overrides(&archive, &staging).unwrap();
        let (mut index, ..) = crate::read_fabric_pack_index(&archive).unwrap();
        index["files"] = serde_json::json!([]);
        let release = Release::from_archive(Edition::DelightfullyOptimized, &index).unwrap();
        let old = example_config(&source, &release);
        let cancel = AtomicBool::new(false);
        fs::remove_file(source.join("options.txt")).unwrap();
        carry_over(&old, &release, &staging, &cancel).unwrap();
        assert!(!staging.join("options.txt").exists());

        let relative = "config/new-default.properties";
        fs::write(source.join(relative), b"user").unwrap();
        let mut next = release.clone();
        next.defaults
            .insert(relative.into(), format!("{:x}", Sha512::digest(b"pack")));
        fs::write(staging.join(relative), b"pack").unwrap();
        assert!(carry_over(&old, &next, &staging, &cancel)
            .unwrap_err()
            .contains("conflicts"));
        assert_eq!(fs::read(source.join(relative)).unwrap(), b"user");
        assert_eq!(fs::read(staging.join(relative)).unwrap(), b"pack");
        cancel.store(true, Ordering::SeqCst);
        assert_eq!(
            carry_over(&old, &next, &staging, &cancel).unwrap_err(),
            "__cancelled__"
        );
    }
}
