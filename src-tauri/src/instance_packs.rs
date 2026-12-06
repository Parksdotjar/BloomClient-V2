use std::{
    fs, io,
    path::{Path, PathBuf},
    sync::Mutex,
};

use super::{bloom_data_dir, instance_actions::linked};

const CATEGORIES: [&str; 2] = ["resourcepacks", "shaderpacks"];
static DETACH_LOCK: Mutex<()> = Mutex::new(());

pub(super) fn detach_legacy_packs(instance: &Path) -> Result<(), String> {
    for category in CATEGORIES {
        detach_legacy_pack_folder(instance, category)?;
    }
    Ok(())
}

pub(super) fn detach_legacy_pack_folder(instance: &Path, category: &str) -> Result<(), String> {
    if !CATEGORIES.contains(&category) {
        return Ok(());
    }
    let path = instance.join(category);
    let previous = previous_link(instance, category);
    if !is_link(&path) && !is_link(&previous) {
        return Ok(());
    }
    let shared = bloom_data_dir()?.join("utilities/global-file-sync/shared");
    detach(instance, &shared, category).map_err(|error| {
        format!("Could not restore the local {category} folder for this instance: {error}")
    })
}

fn previous_link(instance: &Path, category: &str) -> PathBuf {
    instance.join(format!(".delight-previous-{category}-link"))
}

fn is_link(path: &Path) -> bool {
    fs::symlink_metadata(path).is_ok_and(|metadata| linked(&metadata))
}

fn legacy_link(path: &Path, shared: &Path) -> bool {
    if !is_link(path) {
        return false;
    }

    #[cfg(windows)]
    let target = junction::get_target(path);
    #[cfg(not(windows))]
    let target = fs::read_link(path);

    target.is_ok_and(|target| {
        let target = path.parent().unwrap_or(Path::new("")).join(target);
        target == shared
            || target
                .canonicalize()
                .is_ok_and(|target| shared.canonicalize().is_ok_and(|shared| target == shared))
    })
}

#[cfg(windows)]
fn unlink(path: &Path) -> io::Result<()> {
    junction::delete(path)
}

#[cfg(not(windows))]
fn unlink(path: &Path) -> io::Result<()> {
    fs::remove_file(path)
}

fn copy_packs(source: &Path, target: &Path) -> io::Result<()> {
    for entry in fs::read_dir(source)? {
        let entry = entry?;
        let metadata = fs::symlink_metadata(entry.path())?;
        let destination = target.join(entry.file_name());
        if linked(&metadata) {
            return Err(io::Error::other(
                "The old shared pack folder contains a linked file or folder.",
            ));
        }
        if metadata.is_dir() {
            fs::create_dir(&destination)?;
            copy_packs(&entry.path(), &destination)?;
        } else if metadata.is_file() {
            fs::copy(entry.path(), &destination)?;
        }
    }
    Ok(())
}

fn detach(instance: &Path, shared_root: &Path, category: &str) -> io::Result<()> {
    let _guard = DETACH_LOCK
        .lock()
        .map_err(|_| io::Error::other("Pack folder migration is busy."))?;
    let path = instance.join(category);
    let shared = shared_root.join(category);
    let previous = previous_link(instance, category);

    // Recover if the launcher exited between moving the link and installing the snapshot.
    if legacy_link(&previous, &shared) {
        match fs::symlink_metadata(&path) {
            Err(error) if error.kind() == io::ErrorKind::NotFound => fs::rename(&previous, &path)?,
            Ok(metadata) if metadata.is_dir() && !linked(&metadata) => {
                unlink(&previous)?;
                return Ok(());
            }
            _ => return Err(io::Error::other("The previous pack link still exists.")),
        }
    }
    if !legacy_link(&path, &shared) {
        return Ok(());
    }
    if fs::symlink_metadata(&previous).is_ok() {
        return Err(io::Error::other(
            "The migration backup path is already in use.",
        ));
    }

    // Build the complete local copy on the same volume before moving the link.
    let stage = instance.join(format!(".delight-{category}-{}", uuid::Uuid::new_v4()));
    fs::create_dir(&stage)?;
    let swapped = (|| {
        copy_packs(&shared, &stage)?;
        fs::rename(&path, &previous)?;
        if let Err(error) = fs::rename(&stage, &path) {
            fs::rename(&previous, &path)?;
            return Err(error);
        }
        Ok(())
    })();
    if swapped.is_err() {
        let _ = fs::remove_dir_all(&stage);
        return swapped;
    }
    unlink(&previous)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[cfg(windows)]
    fn make_link(target: &Path, link: &Path) {
        junction::create(target, link).unwrap();
    }

    #[cfg(not(windows))]
    fn make_link(target: &Path, link: &Path) {
        std::os::unix::fs::symlink(target, link).unwrap();
    }

    #[test]
    fn linked_packs_become_independent_and_game_options_stay_identical() {
        let root = PathBuf::from(env!("CARGO_MANIFEST_DIR"))
            .join("target")
            .join(format!("instance-packs-{}", uuid::Uuid::new_v4()));
        let shared = root.join("shared");
        let first = root.join("first");
        let second = root.join("second");
        fs::create_dir_all(&first).unwrap();
        fs::create_dir_all(&second).unwrap();
        let first_options = b"resourcePacks:[\"vanilla\",\"file/Pack.zip\"]\r\nfullscreen:true\r\n";
        let second_options = b"resourcePacks:[\"vanilla\"]\nfullscreen:false\n";
        fs::write(first.join("options.txt"), first_options).unwrap();
        fs::write(second.join("options.txt"), second_options).unwrap();
        for category in CATEGORIES {
            let packs = shared.join(category);
            fs::create_dir_all(packs.join("unpacked")).unwrap();
            fs::write(packs.join("Pack.zip"), b"original").unwrap();
            fs::write(packs.join("unpacked/pack.mcmeta"), b"metadata").unwrap();
            make_link(&packs, &first.join(category));
            make_link(&packs, &second.join(category));
            // Simulate an interruption between moving the link and installing local files.
            fs::rename(first.join(category), previous_link(&first, category)).unwrap();
            detach(&first, &shared, category).unwrap();
            assert!(!is_link(&first.join(category)));
            assert!(!is_link(&previous_link(&first, category)));
            assert_eq!(
                fs::read(first.join(category).join("unpacked/pack.mcmeta")).unwrap(),
                b"metadata"
            );
            fs::write(first.join(category).join("Pack.zip"), b"first changed").unwrap();
            detach(&first, &shared, category).unwrap();
            detach(&second, &shared, category).unwrap();
            assert_eq!(
                fs::read(first.join(category).join("Pack.zip")).unwrap(),
                b"first changed"
            );
            assert_eq!(
                fs::read(second.join(category).join("Pack.zip")).unwrap(),
                b"original"
            );
            assert_eq!(fs::read(packs.join("Pack.zip")).unwrap(), b"original");
        }
        assert_eq!(fs::read(first.join("options.txt")).unwrap(), first_options);
        assert_eq!(
            fs::read(second.join("options.txt")).unwrap(),
            second_options
        );

        let unrelated = root.join("external");
        fs::create_dir(&unrelated).unwrap();
        let third = root.join("third");
        fs::create_dir(&third).unwrap();
        let link = third.join("resourcepacks");
        make_link(&unrelated, &link);
        detach(&third, &shared, "resourcepacks").unwrap();
        assert!(is_link(&link));
        unlink(&link).unwrap();
        fs::remove_dir_all(root).unwrap();
    }
}
