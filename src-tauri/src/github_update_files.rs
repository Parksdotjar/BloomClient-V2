//! Check the installed release and its staged delta without editing the live instance.
use super::{Pack, R};
use crate::{
    instance_actions::linked, modpack_sharing::ShareFile, workspace_player::safe_content_name,
    workspace_install::updates::{disabled_mods, DisabledMods},
};
use sha2::{Digest, Sha512};
use std::{
    collections::BTreeSet,
    fs,
    io::Read,
    path::Path,
    sync::atomic::{AtomicBool, Ordering},
};

fn check_cancel(cancel: &AtomicBool) -> R<()> {
    if cancel.load(Ordering::SeqCst) {
        return Err("__cancelled__".into());
    }
    Ok(())
}

fn directory(path: &Path) -> R<()> {
    if !fs::symlink_metadata(path).is_ok_and(|m| m.is_dir() && !linked(&m)) {
        return Err(
            "The pack update needs regular local folders. Check the instance and Mods folder."
                .into(),
        );
    }
    Ok(())
}

fn filename(path: &str) -> R<&str> {
    path.strip_prefix("mods/")
        .filter(|name| safe_content_name(name, ".jar") || safe_content_name(name, ".jar.disabled"))
        .ok_or_else(|| "Invalid managed mod filename.".into())
}

fn verify(folder: &Path, file: &ShareFile, cancel: &AtomicBool, staged: bool) -> R<()> {
    check_cancel(cancel)?;
    let name = filename(&file.path)?;
    let path = folder.join(name);
    let error = || {
        if staged {
            format!("The staged copy of {name} failed verification. Retry the update.")
        } else {
            format!(
                "{name} was moved or changed locally. Restore the installed mod before updating."
            )
        }
    };
    let size = file.file_size.ok_or_else(error)?;
    if !(1..=crate::PACK_FILE_LIMIT).contains(&size)
        || !fs::symlink_metadata(&path).is_ok_and(|m| m.is_file() && !linked(&m) && m.len() == size)
    {
        return Err(error());
    }
    // Bound the read even if the file grows after the metadata check.
    let mut input = fs::File::open(path).map_err(|_| error())?.take(size + 1);
    let mut hash = Sha512::new();
    let mut buffer = [0u8; 64 * 1024];
    loop {
        check_cancel(cancel)?;
        let count = input.read(&mut buffer).map_err(|_| error())?;
        if count == 0 {
            break;
        }
        hash.update(&buffer[..count]);
    }
    if input.limit() != 1 || file.hashes.sha512.as_ref() != Some(&format!("{:x}", hash.finalize()))
    {
        return Err(error());
    }
    Ok(())
}

fn pins(pack: &Pack) -> R<Vec<(&str, Option<&str>)>> {
    pack.manifest.files.iter().map(|file| {
        let project = file.downloads.first()
            .and_then(|url| url.strip_prefix("https://cdn.modrinth.com/data/"))
            .and_then(|path| path.split_once("/versions/"))
            .map(|(project, _)| project)
            .filter(|id| !id.is_empty() && id.bytes().all(|b| b.is_ascii_alphanumeric()));
        Ok((filename(&file.path)?, project))
    }).collect()
}

// Derive local file names only after validating the publisher's original
// manifest. The saved subscription and its fingerprint remain unmodified.
pub(super) fn local_pack(pack: &Pack, disabled: &BTreeSet<String>) -> Pack {
    let mut local = pack.clone();
    for file in &mut local.manifest.files {
        if file.path.strip_prefix("mods/").is_some_and(|name| disabled.contains(name)) {
            file.path.push_str(".disabled");
        }
    }
    local
}

pub(super) fn validate(game: &Path, previous: &Pack, next: &Pack, cancel: &AtomicBool) -> R<DisabledMods> {
    check_cancel(cancel)?;
    directory(game)?;
    let mods = game.join("mods");
    directory(&mods)?;
    let disabled = disabled_mods(&mods, &pins(previous)?, &pins(next)?)?;
    let previous = local_pack(previous, &disabled.previous);
    let mut owned = BTreeSet::new();
    let mut managed_keys = BTreeSet::new();
    for file in &previous.manifest.files {
        // Includes unchanged and removed files. The receipt never authorizes replacing local edits.
        verify(&mods, file, cancel, false)?;
        let name = filename(&file.path)?;
        owned.insert(name);
        managed_keys.insert(name.trim_end_matches(".disabled").to_lowercase());
    }
    let mut destinations = BTreeSet::new();
    for file in &next.manifest.files {
        let name = filename(&file.path)?.to_lowercase();
        if !destinations.insert(name) {
            return Err("The update contains conflicting mod filenames.".into());
        }
    }
    for entry in fs::read_dir(&mods).map_err(|e| e.to_string())? {
        check_cancel(cancel)?;
        let entry = entry.map_err(|e| e.to_string())?;
        let Ok(name) = entry.file_name().into_string() else {
            continue;
        };
        if owned.contains(name.as_str()) {
            continue;
        }
        let key = name.to_lowercase();
        // The duplicate scan folds retired names. Do not let a case alias of a retired
        // file hide a second, personal mod on a case-sensitive filesystem.
        if managed_keys.contains(&key)
            || destinations.contains(key.strip_suffix(".disabled").unwrap_or(&key))
        {
            return Err(format!(
                "A personal file uses {name}. Move or rename it before updating."
            ));
        }
    }
    Ok(disabled)
}

pub(super) fn validate_staged(
    game: &Path,
    stage: &Path,
    previous: &Pack,
    next: &Pack,
    cancel: &AtomicBool,
) -> R<DisabledMods> {
    // Downloads can take a while. Recheck the live files immediately before the journal commit.
    let disabled = validate(game, previous, next, cancel)?;
    let previous = local_pack(previous, &disabled.previous);
    let next = local_pack(next, &disabled.next);
    directory(stage)?;
    let before = previous.files();
    let after = next.files();
    let mut expected = BTreeSet::new();
    for file in &next.manifest.files {
        if before.get(&file.path) != file.hashes.sha512.as_ref() {
            verify(stage, file, cancel, true)?;
            expected.insert(filename(&file.path)?);
        }
    }
    for entry in fs::read_dir(stage).map_err(|e| e.to_string())? {
        check_cancel(cancel)?;
        let entry = entry.map_err(|e| e.to_string())?;
        if entry.file_name() == "saves" {
            directory(&entry.path())?;
        } else if !expected.contains(entry.file_name().to_string_lossy().as_ref()) {
            return Err("Unexpected files appeared in the staged pack. Retry the update.".into());
        }
    }
    let retired = before.iter().filter_map(|(path, hash)| {
        (after.get(path) != Some(hash)).then(|| path["mods/".len()..].to_ascii_lowercase())
    });
    crate::instance_health::verify_mod_changes(&game.join("mods"), stage, retired)?;
    check_cancel(cancel)?;
    Ok(disabled)
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;
    use std::{io::Write, path::PathBuf};

    struct Fixture(PathBuf);

    impl Fixture {
        fn new() -> Self {
            let root = std::env::temp_dir().join(format!("github-mods-{}", uuid::Uuid::new_v4()));
            fs::create_dir_all(root.join("mods")).unwrap();
            fs::create_dir(root.join("stage")).unwrap();
            fs::write(root.join("mods/old.jar"), b"old").unwrap();
            Self(root)
        }
    }

    impl Drop for Fixture {
        fn drop(&mut self) {
            let _ = fs::remove_dir_all(&self.0);
        }
    }

    fn pack(name: &str, bytes: &[u8]) -> Pack {
        let pack: Pack = serde_json::from_value(json!({
            "version": "1.0.0", "notes": "Fixture",
            "manifest": {
                "schemaVersion": 1, "name": "Fixture", "minecraftVersion": "26.4",
                "loader": "fabric", "loaderVersion": "0.18.1",
                "files": [{
                    "path": format!("mods/{name}"),
                    "hashes": {"sha1": "a".repeat(40), "sha512": format!("{:x}", Sha512::digest(bytes))},
                    "fileSize": bytes.len(),
                    "downloads": [format!("https://cdn.modrinth.com/data/test/versions/abc/{name}")]
                }]
            }
        })).unwrap();
        pack.validate().unwrap();
        pack
    }

    #[test]
    fn audit_147_github_accepts_verified_disabled_pin() {
        let game = Fixture::new();
        let old = pack("old.jar", b"old");
        let cancel = AtomicBool::new(false);
        let stage = game.0.join("stage");
        let disabled = game.0.join("mods/old.jar.disabled");
        fs::rename(game.0.join("mods/old.jar"), &disabled).unwrap();
        validate_staged(&game.0, &stage, &old, &old, &cancel).unwrap();
        let next = pack("new.jar", b"new");
        fs::write(stage.join("new.jar.disabled"), b"new").unwrap();
        let layout = validate_staged(&game.0, &stage, &old, &next, &cancel).unwrap();
        assert!(layout.previous.contains("old.jar") && layout.next.contains("new.jar"));
        for name in ["new.jar", "new.jar.disabled"] {
            let collision = game.0.join("mods").join(name);
            fs::write(&collision, b"personal").unwrap();
            assert!(validate_staged(&game.0, &stage, &old, &next, &cancel).is_err());
            assert_eq!(fs::read(&collision).unwrap(), b"personal");
            fs::remove_file(collision).unwrap();
        }
        fs::write(&disabled, b"bad").unwrap();
        assert!(validate(&game.0, &old, &next, &cancel).is_err());
        fs::write(&disabled, b"old").unwrap();
        fs::write(game.0.join("mods/old.jar"), b"old").unwrap();
        assert!(validate(&game.0, &old, &old, &cancel).is_err());
    }

    #[test]
    fn personal_enabled_and_disabled_names_block_an_update() {
        let game = Fixture::new();
        let old = pack("old.jar", b"old");
        let next = pack("new.jar", b"new");
        for name in ["new.jar", "NEW.jar.disabled"] {
            let path = game.0.join("mods").join(name);
            fs::write(&path, b"mine").unwrap();
            let result = validate(&game.0, &old, &next, &AtomicBool::new(false));
            assert!(result.unwrap_err().contains("personal file"));
            assert_eq!(fs::read(&path).unwrap(), b"mine");
            fs::remove_file(path).unwrap();
        }
    }

    #[test]
    fn unchanged_files_need_no_staging_but_must_still_match() {
        let game = Fixture::new();
        let stage = game.0.join("stage");
        let old = pack("old.jar", b"old");
        let cancel = AtomicBool::new(false);
        validate_staged(&game.0, &stage, &old, &old, &cancel).unwrap();
        assert_eq!(fs::read_dir(&stage).unwrap().count(), 0);
        fs::write(game.0.join("mods/old.jar"), b"mod").unwrap();
        assert!(validate_staged(&game.0, &stage, &old, &old, &cancel).is_err());
        assert!(validate(&game.0, &old, &pack("new.jar", b"new"), &cancel).is_err());
    }

    #[test]
    fn same_name_replacement_checks_the_staged_digest_and_cancellation() {
        let game = Fixture::new();
        let stage = game.0.join("stage");
        let old = pack("old.jar", b"old");
        let next = pack("old.jar", b"new");
        let cancel = AtomicBool::new(false);
        let inspect = || validate_staged(&game.0, &stage, &old, &next, &cancel);
        assert!(inspect().is_err());
        fs::write(stage.join("old.jar"), b"bad").unwrap();
        assert!(inspect().is_err());
        fs::write(stage.join("old.jar"), b"new").unwrap();
        inspect().unwrap();
        cancel.store(true, Ordering::SeqCst);
        assert_eq!(inspect().unwrap_err(), "__cancelled__");
        assert_eq!(fs::read(game.0.join("mods/old.jar")).unwrap(), b"old");
    }

    #[test]
    fn incoming_mod_must_not_duplicate_an_unmanaged_fabric_id() {
        let game = Fixture::new();
        let stage = game.0.join("stage");
        let mut writer = zip::ZipWriter::new(std::io::Cursor::new(Vec::new()));
        writer
            .start_file("fabric.mod.json", zip::write::SimpleFileOptions::default())
            .unwrap();
        writer
            .write_all(br#"{"id":"duplicate_test","version":"1.0.0"}"#)
            .unwrap();
        let bytes = writer.finish().unwrap().into_inner();
        fs::write(game.0.join("mods/local.jar"), &bytes).unwrap();
        fs::write(stage.join("incoming.jar"), &bytes).unwrap();
        let old = pack("old.jar", b"old");
        let next = pack("incoming.jar", &bytes);
        let error =
            validate_staged(&game.0, &stage, &old, &next, &AtomicBool::new(false)).unwrap_err();
        assert!(error.contains("duplicate_test"));
    }
}
