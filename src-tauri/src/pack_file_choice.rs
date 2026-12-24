//! Resolve collisions inside an unpublished, ordinary Fabric import. The caller
//! verifies every download and validates every override before it reaches us.
//! Featured releases and followed manifests keep their own integrity rules.
use crate::{
    content_transfer,
    file_choice::{self, Choice, File, Question},
    pack_compatibility,
};
use std::{
    collections::BTreeMap,
    fs,
    path::{Path, PathBuf},
    sync::atomic::{AtomicBool, Ordering},
};

pub(super) struct Review<'a> {
    pub instance: &'a str,
    pub cancel: &'a AtomicBool,
    pub ask: &'a mut dyn FnMut(Question) -> Result<Choice, String>,
}

fn label(path: &Path, name: &str, source: &str, hash: &str) -> File {
    let metadata = name
        .ends_with(".jar")
        .then(|| content_transfer::manifest(path, "mods").ok().flatten())
        .flatten();
    let version = metadata
        .as_ref()
        .and_then(|v| v["version"].as_str())
        .filter(|v| v.len() <= 48 && !v.contains(char::is_control));
    File {
        name: name.to_owned(),
        detail: match version {
            Some(version) => format!("{source} · {version} · {}", &hash[..10]),
            None => format!("{source} · {}", &hash[..10]),
        },
    }
}

impl Review<'_> {
    fn check(&self) -> Result<(), String> {
        if self.cancel.load(Ordering::SeqCst) {
            Err("__cancelled__".into())
        } else {
            Ok(())
        }
    }

    // Both inputs are task-owned staging files. Never accept a path as a reply.
    fn choose(
        &mut self,
        item: &str,
        current: (&Path, &str, &str),
        incoming: (&Path, &str, &str),
    ) -> Result<bool, String> {
        self.check()?;
        let original = file_choice::fingerprint(current.0)?;
        let next = file_choice::fingerprint(incoming.0)?;
        if original == next {
            return Ok(false);
        }
        let choice = (self.ask)(Question {
            instance: self.instance.to_owned(),
            item: item.to_owned(),
            current: vec![label(current.0, current.1, current.2, &original)],
            incoming: label(incoming.0, incoming.1, incoming.2, &next),
            note:
                "This pack supplies two different files. Only the one you choose will be installed."
                    .into(),
        })?;
        self.check()?;
        if file_choice::fingerprint(current.0)? != original
            || file_choice::fingerprint(incoming.0)? != next
        {
            return Err("The staged pack changed during file review. Import a fresh copy.".into());
        }
        match choice {
            Choice::Keep { index: 0 } => Ok(false),
            Choice::Replace => Ok(true),
            _ => Err("__cancelled__".into()),
        }
    }

    // Temporary names live beside the output so publication stays on one volume.
    // The staging directory is discarded on any failure, before instance publish.
    pub fn same_path(
        &mut self,
        root: &Path,
        target: &Path,
        temporary: &Path,
        source: &str,
    ) -> Result<(), String> {
        let relative = target
            .strip_prefix(root)
            .map_err(|e| e.to_string())?
            .to_string_lossy();
        let replace = self.choose(
            "pack file",
            (target, &relative, "Pack download"),
            (temporary, &relative, source),
        )?;
        if replace {
            fs::rename(temporary, target).map_err(|e| e.to_string())
        } else {
            fs::remove_file(temporary).map_err(|e| e.to_string())
        }
    }

    pub fn mods(&mut self, root: &Path, managed_renderer: bool) -> Result<(), String> {
        let folder = root.join("mods");
        if !file_choice::regular(&folder, true)? {
            return Ok(());
        }
        let mut groups = BTreeMap::<String, Vec<PathBuf>>::new();
        for entry in fs::read_dir(&folder).map_err(|e| e.to_string())? {
            self.check()?;
            let path = entry.map_err(|e| e.to_string())?.path();
            let name = path
                .file_name()
                .and_then(|name| name.to_str())
                .ok_or("Invalid pack filename.")?;
            let meta = fs::symlink_metadata(&path).map_err(|e| e.to_string())?;
            if crate::instance_actions::linked(&meta) {
                return Err("Linked modpack entry.".into());
            }
            if !pack_compatibility::fabric_discovers_file(name, &meta) {
                continue;
            }
            let Ok(Some(metadata)) = content_transfer::manifest(&path, "mods") else {
                continue;
            };
            if let Some(id) = pack_compatibility::fabric_primary_id(&metadata) {
                // The renderer is reviewed together with the verified built-in copy.
                if !managed_renderer || id != "bloom_cosmetics" {
                    groups.entry(id.to_owned()).or_default().push(path);
                }
            }
        }
        for (id, mut paths) in groups.into_iter().filter(|(_, files)| files.len() > 1) {
            paths.sort();
            let mut current = &paths[0];
            for incoming in &paths[1..] {
                let first = current.file_name().unwrap().to_string_lossy();
                let second = incoming.file_name().unwrap().to_string_lossy();
                let replace = self.choose(
                    &format!("version of {id}"),
                    (current, &first, "Pack mod"),
                    (incoming, &second, "Pack mod"),
                )?;
                let other = if replace { current } else { incoming };
                fs::remove_file(other).map_err(|e| e.to_string())?;
                if replace {
                    current = incoming;
                }
            }
        }
        Ok(())
    }
}

pub(super) fn scratch(root: &Path) -> PathBuf {
    root.join(format!(".delight-collision-{}.part", uuid::Uuid::new_v4()))
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Write;
    struct Folder(PathBuf);
    impl Folder {
        fn new() -> Self {
            let path = std::env::temp_dir().join(format!("staged-{}", uuid::Uuid::new_v4()));
            fs::create_dir_all(path.join("mods")).unwrap();
            Self(path)
        }
        fn jar(&self, name: &str, id: &str, version: &str, side: &str) -> PathBuf {
            let path = self.0.join("mods").join(name);
            let mut zip = zip::ZipWriter::new(fs::File::create_new(&path).unwrap());
            zip.start_file("fabric.mod.json", zip::write::SimpleFileOptions::default())
                .unwrap();
            zip.write_all(
                serde_json::json!({"id":id, "version":version, "environment":side})
                    .to_string()
                    .as_bytes(),
            )
            .unwrap();
            zip.finish().unwrap();
            path
        }
    }
    impl Drop for Folder {
        fn drop(&mut self) {
            let _ = fs::remove_dir_all(&self.0);
        }
    }

    #[test]
    fn import_reviews_real_fabric_ids_and_skips_hidden_disabled_and_server_files() {
        for replace in [false, true] {
            let folder = Folder::new();
            let a = folder.jar("a.jar", "basil", "1.0", "*");
            let b = folder.jar("z.jar", "basil", "2.0", "client");
            let other = folder.jar("extra.jar", "basil_other", "1.0", "client");
            let off = folder.jar("old.jar.disabled", "basil", "0.1", "*");
            let hidden = folder.jar(".hidden.jar", "basil", "0.2", "*");
            let server = folder.jar("server.jar", "basil", "0.3", "server");
            let mut count = 0;
            Review {
                instance: "Matcha",
                cancel: &AtomicBool::new(false),
                ask: &mut |q| {
                    count += 1;
                    assert_eq!(q.current[0].name, "a.jar");
                    assert!(q.incoming.detail.contains("2.0"));
                    assert_eq!(q.incoming.name, "z.jar");
                    Ok(if replace {
                        Choice::Replace
                    } else {
                        Choice::Keep { index: 0 }
                    })
                },
            }
            .mods(&folder.0, true)
            .unwrap();
            assert_eq!(count, 1);
            assert_eq!(a.exists(), !replace);
            assert_eq!(b.exists(), replace);
            assert!([other, off, hidden, server].iter().all(|p| p.exists()));
        }
    }

    #[test]
    fn repeated_bytes_coalesce_and_changed_files_or_cancellation_never_overwrite() {
        let folder = Folder::new();
        let first = folder.jar("one.jar", "basil", "1.0", "*");
        let next = folder.0.join("mods/two.jar");
        fs::copy(&first, &next).unwrap();
        Review {
            instance: "SMP",
            cancel: &AtomicBool::new(false),
            ask: &mut |_| panic!("identical"),
        }
        .mods(&folder.0, true)
        .unwrap();
        assert!(first.exists() && !next.exists());
        fs::write(&next, b"next").unwrap();
        let cancel = AtomicBool::new(false);
        let outcome = Review {
            instance: "SMP",
            cancel: &cancel,
            ask: &mut |_| {
                fs::write(&first, b"changed").unwrap();
                Ok(Choice::Replace)
            },
        }
        .same_path(&folder.0, &first, &next, "Download");
        assert!(outcome.is_err());
        assert_eq!(fs::read(&first).unwrap(), b"changed");
        let cancelled = Review {
            instance: "SMP",
            cancel: &cancel,
            ask: &mut |_| {
                cancel.store(true, Ordering::SeqCst);
                Ok(Choice::Replace)
            },
        }
        .same_path(&folder.0, &first, &next, "Download");
        assert_eq!(cancelled.unwrap_err(), "__cancelled__");
        assert_eq!(fs::read(&first).unwrap(), b"changed");
    }

    #[test]
    fn data_overrides_choose_without_bypassing_archive_checks_or_budget() {
        for replace in [true, false] {
            let folder = Folder::new();
            let file = folder.0.join("options.txt");
            fs::write(&file, b"old").unwrap();
            let disk = folder.0.join("input.mrpack");
            let mut zip = zip::ZipWriter::new(fs::File::create_new(&disk).unwrap());
            zip.start_file(
                "overrides/options.txt",
                zip::write::SimpleFileOptions::default(),
            )
            .unwrap();
            zip.write_all(b"new").unwrap();
            zip.finish().unwrap();
            let pack = crate::featured_packs::Archive::File(disk);
            let mut choose = |q: Question| {
                assert_eq!(q.current[0].name, "options.txt");
                assert!(q.incoming.detail.contains("override"));
                Ok(if replace {
                    Choice::Replace
                } else {
                    Choice::Keep { index: 0 }
                })
            };
            let mut reviewer = Review {
                instance: "SMP",
                cancel: &AtomicBool::new(false),
                ask: &mut choose,
            };
            assert!(
                crate::apply_pack_overrides(&pack, Some(&folder.0), 2, Some(&mut reviewer))
                    .is_err()
            );
            assert_eq!(fs::read(&file).unwrap(), b"old");
            assert_eq!(
                crate::apply_pack_overrides(&pack, Some(&folder.0), 3, Some(&mut reviewer))
                    .unwrap(),
                0
            );
            assert_eq!(
                fs::read(&file).unwrap(),
                if replace { b"new" } else { b"old" }
            );
        }
    }
}
