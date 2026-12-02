//! A staged pack may live on any user-selected drive. A small launcher-owned
//! journal records its canonical parent and a random marker before downloads start.
use crate::{instance_actions::linked, InstanceConfig};
use serde::{Deserialize, Serialize};
use std::{
    fs::{self, File},
    io::{self, Read, Write},
    path::{Path, PathBuf},
};
use uuid::Uuid;

#[derive(Serialize, Deserialize)]
struct Claim {
    parent: PathBuf,
    nonce: Uuid,
}

pub(super) struct Stage {
    root: PathBuf,
    id: String,
    claim: Claim,
    journal: PathBuf,
    _lease: File,
}

fn valid_id(id: &str) -> bool {
    let uuid = id
        .strip_prefix("-featured-delightfully-optimized-")
        .or_else(|| id.strip_prefix("-featured-nvidia-"))
        .or_else(|| id.strip_prefix("-featured-amd-intel-"));
    uuid.is_some_and(|s| {
        Uuid::parse_str(s).is_ok_and(|u| u.get_version_num() == 4 && u.to_string() == s)
    })
}

fn metadata(path: &Path) -> io::Result<Option<fs::Metadata>> {
    match fs::symlink_metadata(path) {
        Ok(m) => Ok(Some(m)),
        Err(e) if e.kind() == io::ErrorKind::NotFound => Ok(None),
        Err(e) => Err(e),
    }
}

fn ordinary_directory(path: &Path) -> io::Result<()> {
    let m = fs::symlink_metadata(path)?;
    if !m.is_dir() || linked(&m) {
        return Err(io::Error::other("The pack directory moved or is linked."));
    }
    Ok(())
}

fn write_new(path: &Path, bytes: &[u8]) -> io::Result<()> {
    let mut out = File::create_new(path)?;
    out.write_all(bytes)?;
    out.sync_all()
}

fn marker(dir: &Path, claim: &Claim) -> PathBuf {
    dir.join(format!(".delight-install-{}", claim.nonce))
}

fn owned(dir: &Path, claim: &Claim) -> io::Result<bool> {
    let Some(m) = metadata(dir)? else {
        return Ok(false);
    };
    if !m.is_dir() || linked(&m) {
        return Ok(false);
    }
    let marker = marker(dir, claim);
    let expected = claim.nonce.to_string();
    let Some(m) = metadata(&marker)? else {
        return Ok(false);
    };
    if !m.is_file() || linked(&m) || m.len() != expected.len() as u64 {
        return Ok(false);
    }
    Ok(fs::read(&marker)? == expected.as_bytes())
}

impl Stage {
    pub(super) fn begin(root: &Path, games: &Path, id: &str) -> Result<Self, String> {
        if !valid_id(id) {
            return Err("Invalid curated instance identifier.".into());
        }
        fs::create_dir_all(games).map_err(|e| e.to_string())?;
        let parent = games.canonicalize().map_err(|e| e.to_string())?;
        let dir = root.join("featured-installs");
        fs::create_dir_all(&dir)
            .and_then(|_| ordinary_directory(&dir))
            .map_err(|e| e.to_string())?;
        let claim = Claim {
            parent,
            nonce: Uuid::new_v4(),
        };
        let journal = dir.join(format!("{id}.json"));
        let mut lease = fs::OpenOptions::new()
            .create_new(true)
            .read(true)
            .write(true)
            .open(&journal)
            .map_err(|e| e.to_string())?;
        // Recovery only tries the lock. It leaves an empty, unpublished claim alone.
        lease.lock().map_err(|e| e.to_string())?;
        serde_json::to_writer(&mut lease, &claim).map_err(|e| e.to_string())?;
        lease.sync_all().map_err(|e| e.to_string())?;
        let stage = Self {
            root: root.into(),
            id: id.into(),
            claim,
            journal,
            _lease: lease,
        };
        let path = stage.path();
        fs::create_dir(&path).map_err(|e| format!("Could not stage pack files: {e}"))?;
        write_new(
            &marker(&path, &stage.claim),
            stage.claim.nonce.to_string().as_bytes(),
        )
        .map_err(|e| format!("Could not mark this new pack directory: {e}"))?;
        Ok(stage)
    }

    fn path(&self) -> PathBuf {
        self.claim.parent.join(format!(".pending-{}", self.id))
    }

    pub(super) fn commit(&self, config: &InstanceConfig) -> Result<(), String> {
        let target = self.claim.parent.join(&self.id);
        let recorded = Path::new(&config.directory);
        if config.id != self.id
            || recorded.file_name() != target.file_name()
            || recorded
                .parent()
                .and_then(|p| p.canonicalize().ok())
                .as_ref()
                != Some(&self.claim.parent)
            || metadata(&target).map_err(|e| e.to_string())?.is_some()
        {
            return Err("The destination changed before the pack could be activated.".into());
        }
        let stage = self.path();
        if !owned(&stage, &self.claim).map_err(|e| e.to_string())? {
            return Err("The pending pack folder changed before activation.".into());
        }
        // If the launcher exits after the directory rename but before library
        // registration, this is the exact verified record we can finish writing.
        write_new(
            &self.journal.with_extension("ready"),
            &serde_json::to_vec(config).map_err(|e| e.to_string())?,
        )
        .map_err(|e| e.to_string())?;
        crate::workspace_install::commit_record(&self.root, Some(&stage), config)
    }
}

fn settle(root: &Path, journal: &Path, id: &str, claim: &Claim) -> Result<(), String> {
    if !claim.parent.is_absolute()
        || claim.parent.canonicalize().map_err(|e| e.to_string())? != claim.parent
    {
        return Err("Preserved pending files because the instance library moved.".into());
    }
    ordinary_directory(&claim.parent).map_err(|e| e.to_string())?;
    let stage = claim.parent.join(format!(".pending-{id}"));
    let destination = claim.parent.join(id);
    let ready = journal.with_extension("ready");
    if owned(&destination, claim).map_err(|e| e.to_string())? {
        let record = root.join("instances").join(format!("{id}.json"));
        // A namesake library record must never silently consume our recovery receipt.
        let registered = metadata(&record).map_err(|e| e.to_string())?.is_some();
        let saved = if registered { &record } else { &ready };
        let m = fs::symlink_metadata(saved).map_err(|e| e.to_string())?;
        if linked(&m) || !m.is_file() || m.len() > 8 * 1024 * 1024 {
            return Err("Preserved an activated pack with an invalid receipt.".into());
        }
        let config: InstanceConfig =
            serde_json::from_slice(&fs::read(saved).map_err(|e| e.to_string())?)
                .map_err(|e| e.to_string())?;
        if config.id != id
            || !config
                .featured_pack
                .as_ref()
                .is_some_and(|p| id.starts_with(&format!("-featured-{}-", p.edition.slug())))
            || Path::new(&config.directory)
                .canonicalize()
                .map_err(|e| e.to_string())?
                != destination
        {
            return Err("Preserved an activated pack whose receipt does not match.".into());
        }
        if !registered {
            crate::workspace_install::commit_record(root, None, &config)?;
        }
        fs::remove_file(marker(&destination, claim)).map_err(|e| e.to_string())?;
    }
    if owned(&stage, claim).map_err(|e| e.to_string())? {
        fs::remove_dir_all(&stage).map_err(|e| e.to_string())?;
    }
    if metadata(&ready).map_err(|e| e.to_string())?.is_some() {
        fs::remove_file(&ready).map_err(|e| e.to_string())?;
    }
    match fs::remove_file(journal) {
        Err(e) if e.kind() == io::ErrorKind::NotFound => Ok(()),
        result => result.map_err(|e| e.to_string()),
    }
}

impl Drop for Stage {
    fn drop(&mut self) {
        if let Err(e) = settle(&self.root, &self.journal, &self.id, &self.claim) {
            eprintln!("Delight kept a pending curated install for recovery: {e}");
        }
    }
}

pub(super) fn recover(root: &Path) {
    let dir = root.join("featured-installs");
    if ordinary_directory(&dir).is_err() {
        return;
    }
    let Ok(entries) = fs::read_dir(dir) else {
        return;
    };
    for entry in entries.flatten() {
        let path = entry.path();
        let Some(id) = path.file_stem().and_then(|s| s.to_str()) else {
            continue;
        };
        if path.extension().is_none_or(|ext| ext != "json") || !valid_id(id) {
            continue;
        }
        if !fs::symlink_metadata(&path)
            .is_ok_and(|m| m.is_file() && !linked(&m) && m.len() <= 65536)
        {
            continue;
        }
        let Ok(mut lease) = fs::OpenOptions::new().read(true).write(true).open(&path) else {
            continue;
        };
        if lease.try_lock().is_err() {
            continue;
        }
        let mut bytes = Vec::new();
        if lease.read_to_end(&mut bytes).is_err() {
            continue;
        }
        let Ok(claim) = serde_json::from_slice::<Claim>(&bytes) else {
            continue;
        };
        if let Err(e) = settle(root, &path, id, &claim) {
            eprintln!("Delight preserved pending curated install {id}: {e}");
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    struct Fixture {
        root: PathBuf,
        games: PathBuf,
        id: String,
    }
    impl Fixture {
        fn new() -> Self {
            let root = std::env::temp_dir().join(format!("delight-stage-test-{}", Uuid::new_v4()));
            fs::create_dir_all(root.join("instances")).unwrap();
            Self {
                games: root.join("games"),
                root,
                id: format!("-featured-delightfully-optimized-{}", Uuid::new_v4()),
            }
        }
        fn begin(&self) -> Stage {
            Stage::begin(&self.root, &self.games, &self.id).unwrap()
        }
        fn config(&self) -> InstanceConfig {
            serde_json::from_value(serde_json::json!({
                "id":self.id,"name":"My updated pack","directory":self.games.join(&self.id),
                "version":"26.3","loader":"Fabric","loaderVersion":"0.20.1","java":"Automatic","memory":3072,
                "jvmArguments":"","mods":true,"resourcePacks":true,"shaderPacks":true,"config":true,
                "customResolution":false,"visible":true,"shortcut":false,
                "featuredPack":{"edition":"delightfully-optimized","version":"1.0.0","mods":[],"defaults":{}}
            })).unwrap()
        }
    }
    impl Drop for Fixture {
        fn drop(&mut self) {
            let _ = fs::remove_dir_all(&self.root);
        }
    }

    #[test]
    fn retry_skips_live_install_and_removes_only_journaled_owned_stage() {
        let f = Fixture::new();
        let stage = f.begin();
        let ours = stage.path();
        let other = f
            .games
            .join(format!(".pending--featured-nvidia-{}", Uuid::new_v4()));
        fs::create_dir(&other).unwrap();
        fs::write(other.join("level.dat"), b"untouched").unwrap();
        fs::write(ours.join("partial"), b"incomplete").unwrap();
        recover(&f.root);
        assert!(ours.join("partial").exists());
        // The OS releases the lease on process exit. The same surviving files
        // and lock state can be exercised here without killing the test runner.
        stage._lease.unlock().unwrap();
        recover(&f.root);
        assert!(!ours.exists());
        assert!(!stage.journal.exists());
        assert_eq!(fs::read(other.join("level.dat")).unwrap(), b"untouched");
    }

    #[test]
    fn retry_preserves_replacement_at_the_journaled_path_and_its_world() {
        let f = Fixture::new();
        let stage = f.begin();
        fs::rename(stage.path(), f.games.join("original-stage")).unwrap();
        fs::create_dir_all(stage.path().join("saves/World")).unwrap();
        let world = stage.path().join("saves/World/level.dat");
        fs::write(&world, b"foreign").unwrap();
        stage._lease.unlock().unwrap();
        recover(&f.root);
        assert_eq!(fs::read(world).unwrap(), b"foreign");
        assert!(!stage.journal.exists());
    }

    #[test]
    fn recovery_registers_an_activated_verified_copy_once_and_preserves_the_world() {
        let f = Fixture::new();
        let stage = f.begin();
        let config = f.config();
        let final_dir = Path::new(&config.directory);
        fs::create_dir_all(stage.path().join("saves/World")).unwrap();
        fs::write(stage.path().join("saves/World/level.dat"), b"new world").unwrap();
        write_new(
            &stage.journal.with_extension("ready"),
            &serde_json::to_vec(&config).unwrap(),
        )
        .unwrap();
        fs::rename(stage.path(), final_dir).unwrap();
        stage._lease.unlock().unwrap();
        recover(&f.root);
        let record = f.root.join("instances").join(format!("{}.json", f.id));
        let actual: InstanceConfig = serde_json::from_slice(&fs::read(&record).unwrap()).unwrap();
        assert_eq!(actual.id, f.id);
        assert_eq!(actual.name, "My updated pack");
        assert_eq!(
            fs::read(final_dir.join("saves/World/level.dat")).unwrap(),
            b"new world"
        );
        assert!(!marker(final_dir, &stage.claim).exists());
        assert!(!stage.journal.exists());
        fs::write(&record, b"changed by player").unwrap();
        recover(&f.root);
        assert_eq!(fs::read(record).unwrap(), b"changed by player");
    }

    #[test]
    fn normal_commit_clears_markers_and_existing_destination_is_preserved() {
        let f = Fixture::new();
        let config = f.config();
        let stage = f.begin();
        stage.commit(&config).unwrap();
        let tag = marker(Path::new(&config.directory), &stage.claim);
        drop(stage);
        assert!(!tag.exists());
        assert!(Path::new(&config.directory).is_dir());
        let stage = f.begin();
        assert!(stage.commit(&config).is_err());
        drop(stage);
        assert!(Path::new(&config.directory).is_dir());
    }

    #[test]
    fn conflicting_library_record_preserves_activated_copy_for_later_recovery() {
        let f = Fixture::new();
        let stage = f.begin();
        let config = f.config();
        write_new(
            &stage.journal.with_extension("ready"),
            &serde_json::to_vec(&config).unwrap(),
        )
        .unwrap();
        fs::rename(stage.path(), &config.directory).unwrap();
        let record = f.root.join("instances").join(format!("{}.json", f.id));
        fs::write(&record, b"foreign record").unwrap();
        stage._lease.unlock().unwrap();
        recover(&f.root);
        assert!(stage.journal.exists());
        assert!(Path::new(&config.directory).is_dir());
        assert_eq!(fs::read(&record).unwrap(), b"foreign record");
        fs::remove_file(record).unwrap();
        recover(&f.root);
        assert!(!stage.journal.exists());
    }
}
