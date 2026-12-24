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

// Catalog installs select by game. Repairs and byte-identical disk imports
// must still resolve to the exact release originally installed.
pub(super) struct Bundle {
    game: &'static str,
    version: &'static str,
    bytes: &'static [u8],
    #[cfg(test)]
    catalog: &'static [u8],
}

const CURRENT: &[Bundle] = &[
    Bundle {
        game: "26.3",
        version: "2.6.1",
        bytes: include_bytes!("../../modpacks/delight-optimized/refresh/26.3/delightfully-optimized.mrpack"),
        #[cfg(test)]
        catalog: include_bytes!("../../modpacks/delight-optimized/refresh/26.3/catalog.json"),
    },
    Bundle {
        game: "26.4",
        version: "2.6.2",
        bytes: include_bytes!("../../modpacks/delight-optimized/refresh/26.4/delightfully-optimized.mrpack"),
        #[cfg(test)]
        catalog: include_bytes!("../../modpacks/delight-optimized/refresh/26.4/catalog.json"),
    },
    Bundle {
        game: "1.21.11",
        version: "2.6.0",
        bytes: include_bytes!("../../modpacks/delight-optimized/refresh/1.21.11/delightfully-optimized.mrpack"),
        #[cfg(test)]
        catalog: include_bytes!("../../modpacks/delight-optimized/refresh/1.21.11/catalog.json"),
    },
];

const ARCHIVED: &[Bundle] = &[
    Bundle {
        game: "26.3",
        version: "2.6.3-shaders.1",
        bytes: include_bytes!("../../modpacks/delight-optimized/refresh/26.3/shaders-preview/delightfully-optimized.mrpack"),
        #[cfg(test)]
        catalog: include_bytes!("../../modpacks/delight-optimized/refresh/26.3/shaders-preview/catalog.json"),
    },
    Bundle {
        game: "26.3",
        version: "2.5.1",
        bytes: include_bytes!("../../modpacks/delight-optimized/refresh/26.3/2.5.1/delightfully-optimized.mrpack"),
        #[cfg(test)]
        catalog: include_bytes!("../../modpacks/delight-optimized/refresh/26.3/2.5.1/catalog.json"),
    },
    Bundle {
        game: "26.4",
        version: "2.5.2",
        bytes: include_bytes!("../../modpacks/delight-optimized/refresh/26.4/2.5.2/delightfully-optimized.mrpack"),
        #[cfg(test)]
        catalog: include_bytes!("../../modpacks/delight-optimized/refresh/26.4/2.5.2/catalog.json"),
    },
    Bundle {
        game: "1.21.11",
        version: "2.5.0",
        bytes: include_bytes!("../../modpacks/delight-optimized/refresh/1.21.11/2.5.0/delightfully-optimized.mrpack"),
        #[cfg(test)]
        catalog: include_bytes!("../../modpacks/delight-optimized/refresh/1.21.11/2.5.0/catalog.json"),
    },
    Bundle {
        game: "26.3",
        version: "2.4.1",
        bytes: include_bytes!("../../modpacks/delight-optimized/refresh/26.3/2.4.1/delightfully-optimized.mrpack"),
        #[cfg(test)]
        catalog: include_bytes!("../../modpacks/delight-optimized/refresh/26.3/2.4.1/catalog.json"),
    },
    Bundle {
        game: "26.4",
        version: "2.4.2",
        bytes: include_bytes!("../../modpacks/delight-optimized/refresh/26.4/2.4.2/delightfully-optimized.mrpack"),
        #[cfg(test)]
        catalog: include_bytes!("../../modpacks/delight-optimized/refresh/26.4/2.4.2/catalog.json"),
    },
    Bundle {
        game: "1.21.11",
        version: "2.4.0",
        bytes: include_bytes!("../../modpacks/delight-optimized/refresh/1.21.11/2.4.0/delightfully-optimized.mrpack"),
        #[cfg(test)]
        catalog: include_bytes!("../../modpacks/delight-optimized/refresh/1.21.11/2.4.0/catalog.json"),
    },
    Bundle {
        game: "26.3",
        version: "2.3.1",
        bytes: include_bytes!("../../modpacks/delight-optimized/refresh/26.3/2.3.1/delightfully-optimized.mrpack"),
        #[cfg(test)]
        catalog: include_bytes!("../../modpacks/delight-optimized/refresh/26.3/2.3.1/catalog.json"),
    },
    Bundle {
        game: "26.4",
        version: "2.3.2",
        bytes: include_bytes!("../../modpacks/delight-optimized/refresh/26.4/2.3.2/delightfully-optimized.mrpack"),
        #[cfg(test)]
        catalog: include_bytes!("../../modpacks/delight-optimized/refresh/26.4/2.3.2/catalog.json"),
    },
    Bundle {
        game: "1.21.11",
        version: "2.3.0",
        bytes: include_bytes!("../../modpacks/delight-optimized/refresh/1.21.11/2.3.0/delightfully-optimized.mrpack"),
        #[cfg(test)]
        catalog: include_bytes!("../../modpacks/delight-optimized/refresh/1.21.11/2.3.0/catalog.json"),
    },
    Bundle {
        game: "26.3",
        version: "2.2.0",
        bytes: include_bytes!("../../modpacks/delight-optimized/refresh/26.3/2.2.0/delightfully-optimized.mrpack"),
        #[cfg(test)]
        catalog: include_bytes!("../../modpacks/delight-optimized/refresh/26.3/2.2.0/catalog.json"),
    },
    Bundle {
        game: "26.4",
        version: "2.2.1",
        bytes: include_bytes!("../../modpacks/delight-optimized/refresh/26.4/2.2.1/delightfully-optimized.mrpack"),
        #[cfg(test)]
        catalog: include_bytes!("../../modpacks/delight-optimized/refresh/26.4/2.2.1/catalog.json"),
    },
    Bundle {
        game: "1.21.11",
        version: "2.2.3",
        bytes: include_bytes!("../../modpacks/delight-optimized/refresh/1.21.11/2.2.3/delightfully-optimized.mrpack"),
        #[cfg(test)]
        catalog: include_bytes!("../../modpacks/delight-optimized/refresh/1.21.11/2.2.3/catalog.json"),
    },
    Bundle {
        game: "1.21.11",
        version: "2.2.2",
        bytes: include_bytes!("../../modpacks/delight-optimized/refresh/1.21.11/2.2.2/delightfully-optimized.mrpack"),
        #[cfg(test)]
        catalog: include_bytes!("../../modpacks/delight-optimized/refresh/1.21.11/2.2.2/catalog.json"),
    },
    Bundle {
        game: "26.3",
        version: "2.0.0",
        bytes: include_bytes!("../../modpacks/delight-optimized/archives/delightfully-optimized.mrpack"),
        #[cfg(test)]
        catalog: include_bytes!("../../modpacks/delight-optimized/catalog.json"),
    },
    Bundle {
        game: "26.4",
        version: "2.1.0",
        bytes: include_bytes!("../../modpacks/delight-optimized/26.4/archives/delightfully-optimized.mrpack"),
        #[cfg(test)]
        catalog: include_bytes!("../../modpacks/delight-optimized/26.4/catalog.json"),
    },
    Bundle {
        game: "1.21.11",
        version: "2.1.1",
        bytes: include_bytes!("../../modpacks/delight-optimized/1.21.11/delightfully-optimized.mrpack"),
        #[cfg(test)]
        catalog: include_bytes!("../../modpacks/delight-optimized/1.21.11/catalog.json"),
    },
];

pub(super) trait ArchiveReader: Read + Seek {}
impl<T: Read + Seek> ArchiveReader for T {}
pub(super) enum Archive {
    File(PathBuf),
    Modrinth(VerifiedPack),
    Bundled(&'static Bundle),
}

// Only the catalog downloader supplies the expected size and SHA-512.
// Keep the same immutable bytes for index parsing, preflight and extraction.
pub(super) struct VerifiedPack(Vec<u8>);

impl Archive {
    pub(super) fn from_modrinth(input: impl Read, size: u64, hash: &str) -> Result<Self, String> {
        if !(1..=crate::PACK_ARCHIVE_LIMIT).contains(&size) || !crate::valid_pack_digest(hash, 128) {
            return Err("Invalid Modrinth archive size or checksum.".into());
        }
        let mut bytes = Vec::new();
        bytes.try_reserve_exact(size as usize + 1).map_err(|_| "Insufficient memory for this modpack.")?;
        input.take(size + 1).read_to_end(&mut bytes).map_err(|e| e.to_string())?;
        if bytes.len() as u64 != size || !format!("{:x}", Sha512::digest(&bytes)).eq_ignore_ascii_case(hash) {
            return Err("The modpack differs from the selected Modrinth release. Please retry.".into());
        }
        Ok(Self::Modrinth(VerifiedPack(bytes)))
    }

    pub(super) fn edition(&self) -> Option<Edition> {
        match self {
            Self::File(_) | Self::Modrinth(_) => None,
            Self::Bundled(_) => Some(Edition::DelightfullyOptimized),
        }
    }

    fn current(game: &str) -> Result<Self, String> {
        CURRENT.iter()
            .find(|bundle| bundle.game == game)
            .map(Self::Bundled)
            .ok_or_else(|| "Choose a supported Delight pack version.".into())
    }

    fn for_release(edition: Edition, version: &str) -> Result<Self, String> {
        if edition != Edition::DelightfullyOptimized {
            return Err("This older pack needs its original archive for repair.".into());
        }
        CURRENT.iter()
            .chain(ARCHIVED)
            .find(|bundle| bundle.version == version)
            .map(Self::Bundled)
            .ok_or_else(|| "This release needs its original archive for repair.".into())
    }

    pub(super) fn from_path(path: PathBuf) -> Self {
        // An identical downloaded copy gets the same launch policy as a catalog install.
        if let Ok(size) = fs::metadata(&path).map(|m| m.len()) {
            for bundle in CURRENT.iter().chain(ARCHIVED) {
                if size != bundle.bytes.len() as u64 {
                    continue;
                }
                let mut bytes = Vec::with_capacity(bundle.bytes.len());
                if fs::File::open(&path)
                    .and_then(|f| f.take(size + 1).read_to_end(&mut bytes))
                    .is_ok()
                    && bytes == bundle.bytes
                {
                    return Self::Bundled(bundle);
                }
            }
        }
        Self::File(path)
    }

    pub(super) fn open(&self) -> Result<zip::ZipArchive<Box<dyn ArchiveReader + '_>>, String> {
        let reader: Box<dyn ArchiveReader + '_> = match self {
            Self::Modrinth(pack) => Box::new(Cursor::new(pack.0.as_slice())),
            Self::File(path) => Box::new(fs::File::open(path).map_err(|e| e.to_string())?),
            Self::Bundled(bundle) => Box::new(Cursor::new(bundle.bytes)),
        };
        crate::open_pack_zip(reader)
    }

    fn copy_embedded_mod(
        &self,
        file: &PlayerFile,
        output: impl std::io::Write,
        cancel: &AtomicBool,
    ) -> Result<(), String> {
        let mut archive = self.open()?;
        let mut path = format!("client-overrides/mods/{}", file.file_name);
        if !archive.file_names().any(|name| name == path) {
            path = format!("overrides/mods/{}", file.file_name);
        }
        let entry = archive.by_name(&path).map_err(|e| e.to_string())?;
        crate::workspace_install::verified_copy(entry, output, file, cancel)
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

enum ModChoice {
    Disabled,
    Removed,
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
        let source = Archive::for_release(edition, &version)?;
        let mut archive = source.open()?;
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
        self.mod_choices(game, true).map(|_| ())
    }

    // Only fresh installs require every original file. Keep validating the
    // contents of any managed files still present in an installed instance.
    fn mod_choices(&self, game: &Path, strict: bool) -> Result<Vec<(&PlayerFile, ModChoice)>, String> {
        let mut choices = Vec::new();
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
            let mut path = folder.join(&file.file_name);
            let disabled = folder.join(format!("{}.disabled", file.file_name));
            if !strict {
                let exists = |path: &Path| match fs::symlink_metadata(path) {
                    Ok(_) => Ok(true),
                    Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(false),
                    Err(e) => Err(e.to_string()),
                };
                match (exists(&path)?, exists(&disabled)?) {
                    (true, true) => return Err(format!("Keep only one copy of {} in Mods.", file.file_name)),
                    (true, false) => (),
                    (false, false) => {
                        choices.push((file, ModChoice::Removed));
                        continue;
                    }
                    (false, true) => {
                        choices.push((file, ModChoice::Disabled));
                        path = disabled;
                    }
                }
            }
            let meta = fs::symlink_metadata(&path).map_err(|e| format!("{}: {e}", file.file_name))?;
            if crate::instance_actions::linked(&meta)
                || !meta.is_file()
                || meta.len() != file.size
                || content_transfer::hash(&path)? != file.sha512
            {
                return Err(format!(
                    "{} differs from the curated release. Move the changed file out of Mods or restore the original.",
                    file.file_name
                ));
            }
        }
        Ok(choices)
    }
    pub(super) fn verify_install(&self, game: &Path) -> Result<(), String> {
        self.verify_mods(game)?;
        for (name, hash) in &self.defaults {
            if content_transfer::hash(&game.join(safe_pack_path(name)?))? != *hash {
                return Err(format!("Pack setting {name} failed verification."));
            }
        }
        crate::instance_health::verify_staged_mods(&game.join("mods"))
    }
}

// 1.21.11 relies on VulkanMod. Only these native Vulkan releases accept
// Minecraft's backend flag, even when a player carries over their old options.
pub(super) fn append_graphics_backend(config: &crate::InstanceConfig, args: &mut Vec<String>) {
    let Some(pack) = &config.featured_pack else {
        return;
    };
    if pack.edition == Edition::DelightfullyOptimized
        && matches!(
            (config.version.as_str(), pack.version.as_str()),
            ("26.3", "2.2.0" | "2.3.1" | "2.4.1" | "2.5.1" | "2.6.1" | "2.6.3-shaders.1") | ("26.4", "2.2.1" | "2.3.2" | "2.4.2" | "2.5.2" | "2.6.2")
        )
    {
        args.extend(["--graphicsBackend".to_string(), "VULKAN".to_string()]);
    }
}

pub(super) fn before_play(config: &crate::InstanceConfig) -> Result<(), String> {
    let Some(pack) = &config.featured_pack else {
        return Ok(());
    };
    pack.mod_choices(crate::readable_instance_root(config, true)?, false).map(|_| ())
}

// A removed file has no live manifest. Read its Fabric identity from the
// original bundled archive, after checking the receipt's size and digest.
fn embedded_id(release: &Release, file: &PlayerFile, cancel: &AtomicBool) -> Option<String> {
    let archive = Archive::for_release(release.edition, &release.version).ok()?;
    let mut bytes = Vec::new();
    archive.copy_embedded_mod(file, &mut bytes, cancel).ok()?;
    let mut jar = zip::ZipArchive::new(Cursor::new(bytes)).ok()?;
    let mut metadata = Vec::new();
    jar.by_name("fabric.mod.json").ok()?.take(256 * 1024).read_to_end(&mut metadata).ok()?;
    let manifest = content_transfer::parse_fabric_metadata(&metadata).ok()?;
    crate::pack_compatibility::fabric_primary_id(&manifest).map(str::to_owned)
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
    let mut old_files = index(previous);
    let new_files = index(next);
    for (file, choice) in previous.mod_choices(source, false)? {
        let disabled = matches!(choice, ModChoice::Disabled);
        if disabled {
            old_files.insert(managed_path_key(format!("mods/{}.disabled", file.file_name)), file.sha512.clone());
        }
        // Match versioned embedded JARs by Fabric ID even when their name
        // changes. Use only the two shipped archives, never a personal JAR.
        let updated = next.mods.iter().find(|candidate| {
            candidate.project_id == file.project_id
                && (file.project_id.is_some() || candidate.file_name == file.file_name)
        }).or_else(|| {
            if file.source != "delight" { return None; }
            let id = embedded_id(previous, file, cancel)?;
            next.mods.iter().find(|candidate| {
                candidate.source == "delight"
                    && embedded_id(next, candidate, cancel).as_ref() == Some(&id)
            })
        });
        if let Some(updated) = updated {
            let path = target.join("mods").join(&updated.file_name);
            if disabled {
                fs::rename(path, target.join("mods").join(format!("{}.disabled", updated.file_name)))
                    .map_err(|e| e.to_string())?;
            } else {
                fs::remove_file(path).map_err(|e| e.to_string())?;
            }
        }
    }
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
    crate::instance_health::verify_staged_mods(&target.join("mods"))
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
    shader_preview: Option<bool>,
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
    let archive = if shader_preview.unwrap_or(false) {
        if game != "26.3" || previous.is_some() {
            return Err("Install the shaders preview as a separate 26.3 instance.".into());
        }
        Archive::for_release(edition, "2.6.3-shaders.1")?
    } else {
        Archive::current(game)?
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
        let fixture = Fixture::new();
        let disk = fixture.0.join("renamed.mrpack");
        let edition = Edition::DelightfullyOptimized;
        for bundle in CURRENT.iter().chain(ARCHIVED) {
            let catalog: serde_json::Value = serde_json::from_slice(bundle.catalog).unwrap();
            let data = &catalog["editions"][0];
            assert_eq!(data["id"], edition.slug());
            assert_eq!(catalog["minecraft"], bundle.game);
            assert_eq!(catalog["version"], bundle.version);
            assert_eq!(
                format!("{:x}", Sha512::digest(bundle.bytes)),
                data["archive"]["sha512"].as_str().unwrap()
            );

            fs::write(&disk, bundle.bytes).unwrap();
            let imported = Archive::from_path(disk.clone());
            assert_eq!(imported.edition(), Some(edition));
            let (index, name, game, loader) = crate::read_fabric_pack_index(&imported).unwrap();
            assert_eq!(name, data["name"]);
            assert_eq!(game, bundle.game);
            assert_eq!(loader, catalog["loader"]);
            let release = Release::from_archive(edition, &index).unwrap();
            assert_eq!(release.version, bundle.version);
            assert_eq!(release.mods.len(), data["mods"].as_array().unwrap().len());
            let mut managed = data["managedFiles"]
                .as_array()
                .unwrap()
                .iter()
                .map(|v| v.as_str().unwrap())
                .collect::<Vec<_>>();
            managed.sort_unstable();
            assert_eq!(
                release.managed_hashes().keys().map(String::as_str).collect::<Vec<_>>(),
                managed
            );

            let mut altered = bundle.bytes.to_vec();
            altered[0] ^= 1;
            fs::write(&disk, altered).unwrap();
            assert!(matches!(Archive::from_path(disk.clone()), Archive::File(_)));
        }
    }

    #[test]
    fn current_packs_upgrade_archived_versions_without_reusing_release_ids() {
        let mut pins = std::collections::HashSet::new();
        for bundle in CURRENT.iter().chain(ARCHIVED) {
            // Repair looks up packs by release alone, across all game versions.
            assert!(pins.insert(bundle.version), "Duplicate pack {}", bundle.version);
            let version = semver::Version::parse(bundle.version).unwrap();
            if bundle.version == "2.6.3-shaders.1" {
                assert_eq!(bundle.game, "26.3");
                assert_eq!(version.pre.as_str(), "shaders.1");
            } else {
                assert!(version.pre.is_empty());
            }
            assert!(version.build.is_empty());
            let mut matches = CURRENT.iter().filter(|current| current.game == bundle.game);
            let current = matches.next().unwrap();
            assert!(matches.next().is_none());
            if bundle.version == "2.6.3-shaders.1" {
                assert_eq!(current.version, "2.6.1");
            } else if current.version != bundle.version {
                assert!(semver::Version::parse(current.version).unwrap() > version);
            }
        }
    }

    #[test]
    fn current_optimized_packs_receive_the_matching_renderer_and_keep_their_pins() {
        use crate::cosmetics;
        use std::io::Write;
        if !cosmetics::live() { return; }
        for bundle in CURRENT {
            let source = Archive::current(bundle.game).unwrap();
            let (mut index, _, game, _) = crate::read_fabric_pack_index(&source).unwrap();
            assert!(index["files"].as_array().unwrap().iter().any(|entry|
                entry["path"].as_str().is_some_and(|path| path.starts_with("mods/fabric-api-"))));
            // Use the embedded overrides and stand in for the downloaded Fabric API.
            index["files"] = serde_json::json!([]);
            let release = Release::from_archive(Edition::DelightfullyOptimized, &index).unwrap();
            let fixture = Fixture::new();
            crate::extract_pack_overrides(&source, &fixture.0).unwrap();
            let mut config = example_config(&fixture.0, &release);
            config.version = game.clone();
            let mods = fixture.0.join("mods");
            let name = format!("bloom-cosmetics-{game}.jar");
            let renderer = mods.join(&name);
            assert!(cosmetics::skip_install(&config));
            let mut api = zip::ZipWriter::new(fs::File::create(mods.join("fabric-api.jar")).unwrap());
            api.start_file("fabric.mod.json", zip::write::SimpleFileOptions::default()).unwrap();
            api.write_all(br#"{"id":"fabric-api"}"#).unwrap();
            drop(api.finish().unwrap());
            assert!(!cosmetics::skip_install(&config));
            cosmetics::reconcile_with_preference(&config, false).unwrap();
            assert!(!renderer.exists());
            let expected = cosmetics::published_bundle(&game, &name).unwrap();
            for _ in 0..2 {
                cosmetics::reconcile_with_preference(&config, true).unwrap();
                assert!(fs::read(&renderer).unwrap() == expected);
                release.verify_install(&fixture.0).unwrap();
            }
            assert_eq!(cosmetics::animation_bundle(&config, &renderer).unwrap().is_some(), game == "26.4");
            assert!(cosmetics::set_file_enabled(&config, &name, false).unwrap());
            cosmetics::reconcile_with_preference(&config, true).unwrap();
            assert!(!renderer.exists() && mods.join(format!("{name}.disabled")).exists());
        }
    }

    #[test]
    fn catalog_installs_use_current_releases_and_repairs_use_exact_pins() {
        let edition = Edition::DelightfullyOptimized;
        let cancel = AtomicBool::new(false);
        for bundle in CURRENT {
            let pack = Archive::current(bundle.game).unwrap();
            let (index, _, game, _) = crate::read_fabric_pack_index(&pack).unwrap();
            assert_eq!(game, bundle.game);
            assert_eq!(index["versionId"], bundle.version);
        }
        for bundle in CURRENT.iter().chain(ARCHIVED) {
            let source = Archive::for_release(edition, bundle.version).unwrap();
            let (mut index, _, game, _) = crate::read_fabric_pack_index(&source).unwrap();
            assert_eq!(game, bundle.game);
            assert_eq!(index["versionId"], bundle.version);

            // Exercise every first-party jar and config without network downloads.
            index["files"] = serde_json::json!([]);
            let release = Release::from_archive(edition, &index).unwrap();
            let fixture = Fixture::new();
            crate::extract_pack_overrides(&source, &fixture.0).unwrap();
            release.verify_install(&fixture.0).unwrap();
            assert!(release.defaults.keys().any(|path| path.starts_with("config/")));
            assert!(!release.mods.is_empty());
            for file in &release.mods {
                assert_eq!(file.source, "delight");
                fs::remove_file(fixture.0.join("mods").join(&file.file_name)).unwrap();
            }
            assert!(release.verify_mods(&fixture.0).is_err());
            for file in &release.mods {
                let output = fs::File::create_new(fixture.0.join("mods").join(&file.file_name)).unwrap();
                source.copy_embedded_mod(file, output, &cancel).unwrap();
            }
            release.verify_install(&fixture.0).unwrap();
        }
        assert!(Archive::current("unknown").is_err());
        assert!(Archive::for_release(edition, "2.9.9").is_err());
        assert!(Archive::for_release(Edition::Nvidia, "2.2.0").is_err());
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
    fn only_new_native_vulkan_releases_request_the_game_backend() {
        let fixture = Fixture::new();
        let mut release = Release {
            edition: Edition::DelightfullyOptimized,
            version: String::new(),
            mods: Vec::new(),
            defaults: BTreeMap::new(),
        };
        for bundle in CURRENT.iter().chain(ARCHIVED) {
            release.version = bundle.version.into();
            let mut config = example_config(&fixture.0, &release);
            config.version = bundle.game.into();
            let mut args = vec!["main".to_owned()];
            append_graphics_backend(&config, &mut args);
            if matches!(bundle.version, "2.2.0" | "2.2.1" | "2.3.1" | "2.3.2" | "2.4.1" | "2.4.2" | "2.5.1" | "2.5.2" | "2.6.1" | "2.6.3-shaders.1" | "2.6.2") {
                assert_eq!(args, ["main", "--graphicsBackend", "VULKAN"]);
            } else {
                assert_eq!(args, ["main"]);
            }
        }
        release.version = "2.2.1".into();
        let mut config = example_config(&fixture.0, &release);
        let mut args = Vec::new();
        append_graphics_backend(&config, &mut args);
        config.version = "26.4".into();
        config.featured_pack.as_mut().unwrap().edition = Edition::Nvidia;
        append_graphics_backend(&config, &mut args);
        config.featured_pack = None;
        append_graphics_backend(&config, &mut args);
        assert!(args.is_empty());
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
    fn vulkan_update_keeps_custom_options_and_only_the_new_optimization_jar() {
        let fixture = Fixture::new();
        let old = fixture.0.join("previous");
        let new = fixture.0.join("updated");
        let edition = Edition::DelightfullyOptimized;
        let extract = |source: Archive, dir: &Path| {
            let (mut index, _, game, _) = crate::read_fabric_pack_index(&source).unwrap();
            assert_eq!(game, "1.21.11");
            index["files"] = serde_json::json!([]);
            let release = Release::from_archive(edition, &index).unwrap();
            crate::extract_pack_overrides(&source, dir).unwrap();
            release.verify_install(dir).unwrap();
            release
        };
        let previous = extract(Archive::for_release(edition, "2.2.2").unwrap(), &old);
        let next = extract(Archive::current("1.21.11").unwrap(), &new);
        let mut config = example_config(&old, &previous);
        config.version = "1.21.11".into();
        let backup = "config/delight-quality-restore.json";
        fs::write(old.join(backup), b"original settings").unwrap();
        fs::write(old.join("options.txt"), b"custom controls").unwrap();
        carry_over(&config, &next, &new, &AtomicBool::new(false)).unwrap();
        for dir in [&old, &new] {
            assert_eq!(fs::read(dir.join(backup)).unwrap(), b"original settings");
            assert_eq!(fs::read(dir.join("options.txt")).unwrap(), b"custom controls");
        }
        previous.verify_mods(&old).unwrap();
        next.verify_mods(&new).unwrap();
        assert!(!new.join("mods").join(&previous.mods[0].file_name).exists());
        assert!(!old.join("mods").join(&next.mods[0].file_name).exists());
    }

    #[test]
    fn curated_mod_choices_survive_launch_and_updates() {
        let fixture = Fixture::new();
        let old = fixture.0.join("old");
        let pack = Archive::for_release(Edition::DelightfullyOptimized, "2.0.0").unwrap();
        crate::extract_pack_overrides(&pack, &old).unwrap();
        let (mut index, _, _, _) = crate::read_fabric_pack_index(&pack).unwrap();
        index["files"] = serde_json::json!([]);
        let release = Release::from_archive(Edition::DelightfullyOptimized, &index).unwrap();
        let config = example_config(&old, &release);
        let name = &release.mods[0].file_name;
        let enabled = old.join("mods").join(name);
        let disabled = old.join("mods").join(format!("{name}.disabled"));
        crate::toggle_local_file(&config, "mods", name, false).unwrap();
        before_play(&config).unwrap();
        assert!(release.verify_install(&old).is_err());
        let staged = fixture.0.join("off");
        crate::extract_pack_overrides(&pack, &staged).unwrap();
        carry_over(&config, &release, &staged, &AtomicBool::new(false)).unwrap();
        assert!(staged.join("mods").join(disabled.file_name().unwrap()).is_file());
        crate::toggle_local_file(&config, "mods", &format!("{name}.disabled"), true).unwrap();
        before_play(&config).unwrap();
        fs::copy(&enabled, &disabled).unwrap();
        assert!(before_play(&config).is_err());
        fs::remove_file(&disabled).unwrap();
        fs::remove_file(enabled).unwrap();
        before_play(&config).unwrap();
        assert!(release.verify_install(&old).is_err());
        let staged = fixture.0.join("removed");
        crate::extract_pack_overrides(&pack, &staged).unwrap();
        carry_over(&config, &release, &staged, &AtomicBool::new(false)).unwrap();
        assert!(!staged.join("mods").join(name).exists());
    }

    #[test]
    fn verified_install_and_updates_preserve_personal_files_and_detect_conflicts() {
        let fixture = Fixture::new();
        let old = fixture.0.join("old");
        let staged = fixture.0.join("new");
        let pack = Archive::for_release(Edition::DelightfullyOptimized, "2.0.0").unwrap();
        crate::extract_pack_overrides(&pack, &old).unwrap();
        crate::extract_pack_overrides(&pack, &staged).unwrap();
        let (mut index, _, _, _) = crate::read_fabric_pack_index(&pack).unwrap();
        index["files"] = serde_json::json!([]);
        let release = Release::from_archive(Edition::DelightfullyOptimized, &index).unwrap();
        release.verify_install(&staged).unwrap();
        let config = example_config(&old, &release);
        assert!(crate::cosmetics::supported(&config));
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
        let archive = Archive::for_release(Edition::DelightfullyOptimized, "2.0.0").unwrap();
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


#[cfg(test)]
mod audit_147_embedded_choices {
    use super::*;

    fn upgrade(disable: bool) {
        let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("target").join(uuid::Uuid::new_v4().to_string());
        fs::create_dir_all(&root).unwrap();
        let old = root.join("previous");
        let new = root.join("updated");
        let edition = Edition::DelightfullyOptimized;
        let extract = |source: Archive, dir: &Path| {
            let (mut index, _, game, _) = crate::read_fabric_pack_index(&source).unwrap();
            assert_eq!(game, "26.4");
            // Isolate embedded files. The external Modrinth downloads are not needed.
            index["files"] = serde_json::json!([]);
            let release = Release::from_archive(edition, &index).unwrap();
            crate::extract_pack_overrides(&source, dir).unwrap();
            release.verify_install(dir).unwrap();
            release
        };
        let previous = extract(Archive::for_release(edition, "2.5.2").unwrap(), &old);
        let next = extract(Archive::for_release(edition, "2.6.2").unwrap(), &new);
        let config: crate::InstanceConfig = serde_json::from_value(serde_json::json!({
            "id":"-featured-example","name":"My pack","directory":old,"version":"26.4",
            "loader":"Fabric","loaderVersion":"0.20.1","java":"Automatic","memory":3072,
            "jvmArguments":"","mods":true,"resourcePacks":true,"shaderPacks":true,"config":true,
            "customResolution":false,"visible":true,"shortcut":false,"featuredPack":previous
        })).unwrap();
        let old_name = "delight-optimizations-26.4-0.3.0-preview.6.jar";
        let new_name = "delight-optimizations-26.4-0.3.0-preview.7.jar";
        let old_file = old.join("mods").join(old_name);
        let new_file = new.join("mods").join(new_name);
        let old_id = crate::content_transfer::manifest(&old_file, "mods").unwrap().unwrap();
        let new_id = crate::content_transfer::manifest(&new_file, "mods").unwrap().unwrap();
        assert_eq!(old_id["id"], new_id["id"]);
        if disable {
            crate::toggle_local_file(&config, "mods", old_name, false).unwrap();
        } else {
            fs::remove_file(old_file).unwrap();
        }
        before_play(&config).unwrap();
        carry_over(&config, &next, &new, &AtomicBool::new(false)).unwrap();
        let enabled = new_file.exists();
        let disabled = new.join("mods").join(format!("{new_name}.disabled")).exists();
        fs::remove_dir_all(root).unwrap();
        assert_eq!((enabled, disabled), (false, disable), "2.5.2 -> 2.6.2, {new_name}: (enabled, disabled)");
    }

    #[test]
    fn upgrade_keeps_disabled_optimizations() { upgrade(true); }

    #[test]
    fn upgrade_keeps_removed_optimizations() { upgrade(false); }
}
