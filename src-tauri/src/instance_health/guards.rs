//! Validate the enabled, top-level mod identities just before committing a change.
//! Existing conflicts unrelated to an enable or incremental update are left to Health.
use super::{mods, safe_dir, safe_file, ResultOf};
use std::{collections::BTreeSet, fs, io, path::Path};

const LIMIT: &str = "Too many mod entries to verify safely. Check the instance before retrying.";
const INACCESSIBLE: &str =
    "A mod or folder couldn't be verified. Check for linked or inaccessible files.";
const MAX_ENTRIES: usize = 4096;
const MAX_IDS: usize = 8192;

fn duplicate(id: &str) -> String {
    format!("This change would enable multiple copies of {id}. Keep one version and try again.")
}

fn identities(folder: &Path, file: &Path) -> ResultOf<Vec<String>> {
    if file.parent() != Some(folder) || !safe_file(folder, file) {
        return Err(INACCESSIBLE.into());
    }
    Ok(mods::root_ids(file))
}

fn inspect_enabled(
    folder: &Path,
    retired: &BTreeSet<String>,
    mut visit: impl FnMut(String) -> ResultOf<()>,
) -> ResultOf<()> {
    // Some instances do not yet have a mods directory, and an update that
    // only removes files may have no incoming directory.
    match fs::symlink_metadata(folder) {
        Err(e) if e.kind() == io::ErrorKind::NotFound => return Ok(()),
        Ok(_) if safe_dir(folder.parent().ok_or(INACCESSIBLE)?, folder) => (),
        _ => return Err(INACCESSIBLE.into()),
    }
    for (index, entry) in fs::read_dir(folder).map_err(|_| INACCESSIBLE)?.enumerate() {
        if index >= MAX_ENTRIES {
            return Err(LIMIT.into());
        }
        let entry = entry.map_err(|_| INACCESSIBLE)?;
        let file = entry.file_name();
        let name = file.to_string_lossy().to_ascii_lowercase();
        if !name.ends_with(".jar") || name.starts_with('.') || retired.contains(&name) {
            continue;
        }
        for id in identities(folder, &entry.path())? {
            visit(id)?;
        }
    }
    Ok(())
}

fn staged_ids(folder: &Path) -> ResultOf<BTreeSet<String>> {
    let mut ids = BTreeSet::new();
    inspect_enabled(folder, &BTreeSet::new(), |id| {
        if ids.len() >= MAX_IDS {
            return Err(LIMIT.into());
        }
        if !ids.insert(id.clone()) {
            return Err(duplicate(&id));
        }
        Ok(())
    })?;
    Ok(ids)
}

pub(crate) fn verify_staged_mods(folder: &Path) -> ResultOf<()> {
    staged_ids(folder).map(|_| ())
}

pub(crate) fn verify_enable(folder: &Path, source: &Path) -> ResultOf<()> {
    verify_selection(folder, folder, source)
}

/// Undo reads a file kept in this instance's recovery bin, never a live mod.
/// Keep the ordinary enable operation restricted to its own Mods directory.
pub(crate) fn verify_restore(folder: &Path, source: &Path) -> ResultOf<()> {
    let root = folder.parent().ok_or(INACCESSIBLE)?;
    let bin = source.parent().ok_or(INACCESSIBLE)?;
    if bin.parent() != Some(root.join(".delight-removed/mods").as_path())
        || !safe_dir(root, bin)
    {
        return Err(INACCESSIBLE.into());
    }
    verify_selection(folder, bin, source)
}

fn verify_selection(folder: &Path, origin: &Path, source: &Path) -> ResultOf<()> {
    if !safe_dir(folder.parent().ok_or(INACCESSIBLE)?, folder) {
        return Err(INACCESSIBLE.into());
    }
    let name = source
        .file_name()
        .ok_or(INACCESSIBLE)?
        .to_string_lossy()
        .to_ascii_lowercase();
    if name.starts_with('.') || !(name.ends_with(".jar.disabled") || name.ends_with(".jar")) {
        return Err("Choose a mod JAR in this instance.".into());
    }
    let selected = identities(origin, source)?;
    if selected.is_empty() {
        return Ok(());
    }
    let skip = if origin == folder { BTreeSet::from([name]) } else { BTreeSet::new() };
    inspect_enabled(folder, &skip, |id| {
        if selected.contains(&id) {
            return Err(duplicate(&id));
        }
        Ok(())
    })
}

pub(crate) fn verify_mod_changes(
    folder: &Path,
    incoming: &Path,
    retired: impl IntoIterator<Item = String>,
) -> ResultOf<()> {
    let added = staged_ids(incoming)?;
    if added.is_empty() {
        return Ok(());
    }
    let mut removed = BTreeSet::new();
    for (index, name) in retired.into_iter().enumerate() {
        if index >= MAX_ENTRIES {
            return Err(LIMIT.into());
        }
        removed.insert(name.to_ascii_lowercase());
    }
    inspect_enabled(folder, &removed, |id| {
        if added.contains(&id) {
            return Err(duplicate(&id));
        }
        Ok(())
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Write;
    use zip::{write::SimpleFileOptions, CompressionMethod, ZipWriter};

    fn jar(folder: &Path, name: &str, id: &str) {
        let file = fs::File::create(folder.join(name)).unwrap();
        let mut archive = ZipWriter::new(file);
        archive
            .start_file(
                "fabric.mod.json",
                SimpleFileOptions::default().compression_method(CompressionMethod::Stored),
            )
            .unwrap();
        write!(
            archive,
            "{}",
            serde_json::json!({"schemaVersion":1,"id":id,"version":"1.0.0"})
        )
        .unwrap();
        archive.finish().unwrap();
    }

    #[test]
    fn updates_check_the_final_set_and_ignore_unrelated_existing_conflicts() {
        let root = Path::new(env!("CARGO_MANIFEST_DIR"))
            .join("target")
            .join(uuid::Uuid::new_v4().to_string());
        let live = root.join("mods");
        let stage = root.join("pending");
        fs::create_dir_all(&live).unwrap();
        assert!(verify_staged_mods(&stage).is_ok());
        fs::create_dir(&stage).unwrap();
        jar(&live, "One.jar", "existing");
        jar(&live, "two.jar", "existing");
        jar(&live, "old.jar", "target_mod");
        jar(&live, "next.jar.disabled", "target_mod");
        jar(&live, "fresh.jar.disabled", "fresh");
        assert!(verify_staged_mods(&live).is_err());
        assert!(verify_enable(&live, &live.join("next.jar.disabled")).is_err());
        assert!(verify_enable(&live, &live.join("fresh.jar.disabled")).is_ok());
        assert!(verify_enable(&live, &stage.join("fake.jar.disabled")).is_err());
        jar(&stage, "next.jar", "target_mod");
        jar(&stage, "copy.jar.disabled", "target_mod");
        assert!(verify_staged_mods(&stage).is_ok());
        assert!(verify_mod_changes(&live, &stage, []).is_err());
        assert!(verify_mod_changes(&live, &stage, ["OLD.jar".to_string()]).is_ok());
        jar(&stage, "extra.JAR", "target_mod");
        assert!(verify_mod_changes(&live, &stage, ["old.jar".to_string()]).is_err());
        for folder in [&live, &stage] {
            for entry in fs::read_dir(folder).unwrap() {
                fs::remove_file(entry.unwrap().path()).unwrap();
            }
            fs::remove_dir(folder).unwrap();
        }
        fs::remove_dir(root).unwrap();
    }
}
