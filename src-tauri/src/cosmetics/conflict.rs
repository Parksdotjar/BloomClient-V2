use super::*;
use crate::file_choice::{self, Choice, File, Question};
use std::path::PathBuf;

const KEEP: &str = ".delight-cosmetics-keep.json";

#[derive(Clone, Debug, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
struct Candidate {
    file: String,
    sha256: String,
}

#[derive(PartialEq, Eq)]
struct Review {
    candidates: Vec<Candidate>,
    manifest: Option<String>,
    keep: Option<String>,
    disabled: bool,
}

enum Plan {
    Managed,
    Leave,
    Review(Review),
}

fn optional_digest(path: &Path) -> Result<Option<String>, String> {
    if !file_choice::regular(path, false)? {
        return Ok(None);
    }
    file_choice::fingerprint(path).map(Some)
}

fn preference(config: &InstanceConfig, selected: &Candidate) -> Result<Vec<u8>, String> {
    serde_json::to_vec(&(&config.version, selected)).map_err(|e| e.to_string())
}

// Only compare the target filename, a prior owned name and actual renderers.
// Arbitrary mod files are never candidates based on a name substring.
fn plan(
    config: &InstanceConfig,
    enabled: bool,
    mods: &Path,
    bundled_sha: &str,
) -> Result<Plan, String> {
    let name = filename(&config.version);
    let manifest = mods.join(MANIFEST);
    let record: Option<Ownership> = if file_choice::regular(&manifest, false)? {
        let value: Ownership =
            serde_json::from_slice(&fs::read(&manifest).map_err(|e| e.to_string())?)
                .map_err(|_| "The cloak ownership record is invalid. No files were changed.")?;
        if !is_managed_file(&value.file) || value.file.ends_with(".disabled") {
            return Err("Invalid managed cloak filename. No files were changed.".into());
        }
        Some(value)
    } else {
        None
    };
    if !enabled && record.is_none() {
        return Ok(Plan::Leave);
    }
    let mut candidates = Vec::new();
    let mut disabled_copy = false;
    for entry in fs::read_dir(mods).map_err(|e| e.to_string())? {
        let path = entry.map_err(|e| e.to_string())?.path();
        let Some(file) = path.file_name().and_then(|n| n.to_str()) else {
            continue;
        };
        let base = file.strip_suffix(".disabled").unwrap_or(file);
        let reserved = base.eq_ignore_ascii_case(&name)
            || record
                .as_ref()
                .is_some_and(|r| base.eq_ignore_ascii_case(&r.file));
        if !reserved {
            if !base.ends_with(".jar") {
                continue;
            }
            let meta = fs::symlink_metadata(&path).map_err(|e| e.to_string())?;
            if !crate::pack_compatibility::fabric_discovers_file(base, &meta) {
                continue;
            }
            if crate::instance_actions::linked(&meta) {
                continue;
            }
            if mod_id(&path).as_deref() != Some("bloom_cosmetics") {
                continue;
            }
            if base != file {
                disabled_copy = true;
                continue;
            }
        }
        candidates.push(Candidate {
            file: file.to_owned(),
            sha256: file_choice::fingerprint(&path)?,
        });
    }
    if candidates.is_empty() {
        if disabled_copy && record.is_none() { return Ok(Plan::Leave); }
        return Ok(Plan::Managed);
    }
    // Published copies belong to the followed release. Never rename an
    // existing pack renderer or take ownership of a publisher's pinned file.
    if record.is_none() && workspace_install::updates::is_follow(&config.id) {
        return Ok(Plan::Leave);
    }
    candidates.sort_by_key(|c| (c.file != name, c.file.clone()));
    let first = &candidates[0];
    if candidates.len() == 1 {
        let base = first.file.trim_end_matches(".disabled");
        if let Some(r) = &record {
            if (base == name || base == r.file)
                && (first.sha256 == r.sha256 || r.previous_sha256.as_ref() == Some(&first.sha256))
            {
                return Ok(Plan::Managed);
            }
        }
        if !enabled {
            return Ok(Plan::Leave);
        }
        if record.is_none() && first.file.ends_with(".disabled") && first.sha256 != bundled_sha {
            return Ok(Plan::Leave);
        }
        if record.is_none()
            && optional_digest(&mods.join(KEEP))?.as_deref()
                == Some(&digest(&preference(config, first)?))
        {
            return Ok(Plan::Leave);
        }
    }
    if !enabled {
        return Ok(Plan::Leave);
    }
    let disabled = record.as_ref().is_some_and(|r| r.disabled)
        || (candidates.iter().all(|c| c.file.ends_with(".disabled"))
            && !record.as_ref().is_some_and(|r| r.global_disabled));
    Ok(Plan::Review(Review {
        candidates,
        manifest: optional_digest(&manifest)?,
        keep: optional_digest(&mods.join(KEEP))?,
        disabled,
    }))
}

fn describe(config: &InstanceConfig, candidate: &Candidate) -> String {
    let source = if candidate.file.ends_with(".disabled") {
        "Disabled"
    } else {
        "In this instance"
    };
    let summary =
        if let Some((mc, _, _, _)) = BUNDLES.iter().find(|entry| entry.3 == candidate.sha256) {
            format!("Minecraft {mc}")
        } else {
            let path = Path::new(&config.directory)
                .join("mods")
                .join(&candidate.file);
            crate::content_transfer::manifest(&path, "mods")
                .ok()
                .flatten()
                .and_then(|meta| {
                    meta["version"]
                        .as_str()
                        .filter(|s| !s.is_empty() && s.len() <= 48 && !s.contains(char::is_control))
                        .map(|v| format!("Version {v}"))
                })
                .unwrap_or_else(|| "Local file".to_owned())
        };
    format!("{source} · {summary} · {}", &candidate.sha256[..10])
}

impl Review {
    fn question(&self, config: &InstanceConfig, bundled_sha: &str) -> Question {
        let current = self
            .candidates
            .iter()
            .map(|c| File {
                name: c.file.clone(),
                detail: describe(config, c),
            })
            .collect();
        let note = if self.disabled {
            "The replacement will stay disabled. Other copies go to Delight Backups in this instance."
        } else if self.candidates.len() > 1 {
            "Only one copy will remain in Mods. Other copies go to Delight Backups in this instance."
        } else {
            "Keep your copy or use Delight’s version. Replacing saves your original in Delight Backups in this instance."
        };
        Question {
            instance: config.name.clone(),
            item: "cosmetics mod".into(),
            current,
            incoming: File {
                name: filename(&config.version),
                detail: format!(
                    "Delight · Minecraft {} · {}",
                    config.version,
                    &bundled_sha[..10]
                ),
            },
            note: note.into(),
        }
    }

    fn apply(
        &self,
        config: &InstanceConfig,
        mods: &Path,
        choice: Choice,
        jar: &[u8],
        sha: &str,
    ) -> Result<(), String> {
        let name = filename(&config.version);
        let keep = match choice {
            Choice::Keep { index } => Some(self.candidates.get(index).ok_or("Invalid selection.")?),
            Choice::Replace => None,
            Choice::Cancel => return Err("__cancelled__".into()),
        };
        let managed = keep.is_none_or(|file| {
            file.sha256 == sha && file.file.trim_end_matches(".disabled") == name
        });
        let disabled = keep.map_or(self.disabled, |file| file.file.ends_with(".disabled"));
        let target = if disabled {
            format!("{name}.disabled")
        } else {
            name.clone()
        };
        if managed && !disabled {
            verify_bundle(config, jar, sha)?;
        }
        if managed && (jar.is_empty() || digest(jar) != sha) {
            return Err("Invalid bundled renderer.".into());
        }
        let mut originals: Vec<(PathBuf, String)> = Vec::new();
        let mut already_present = false;
        for candidate in &self.candidates {
            if managed && candidate.file == target && candidate.sha256 == sha {
                already_present = true;
            } else if managed || Some(candidate) != keep {
                originals.push((mods.join(&candidate.file), candidate.sha256.clone()));
            }
        }
        if let Some(hash) = &self.manifest {
            originals.push((mods.join(MANIFEST), hash.clone()));
        }
        if let Some(hash) = &self.keep {
            originals.push((mods.join(KEEP), hash.clone()));
        }
        file_choice::with_backup(Path::new(&config.directory), &originals, || {
            if let Some(file) = keep.filter(|_| !managed) {
                if file_choice::fingerprint(&mods.join(&file.file))? != file.sha256 {
                    return Err("The selected file changed during review.".into());
                }
                return file_choice::write_new(&mods.join(KEEP), &preference(config, file)?);
            }
            let bytes = serde_json::to_vec(&Ownership {
                file: name,
                sha256: sha.into(),
                disabled,
                global_disabled: false,
                previous_sha256: None,
            })
            .map_err(|e| e.to_string())?;
            let renderer = mods.join(target);
            if already_present {
                if file_choice::fingerprint(&renderer)? != sha {
                    return Err("The renderer changed.".into());
                }
            } else {
                file_choice::write_new(&renderer, jar)?;
            }
            if let Err(err) = file_choice::write_new(&mods.join(MANIFEST), &bytes) {
                if !already_present && file_choice::fingerprint(&renderer).as_deref() == Ok(sha) {
                    let _ = fs::remove_file(renderer);
                }
                return Err(err);
            }
            Ok(())
        })
    }
}

pub(super) fn run(
    config: &InstanceConfig,
    enabled: bool,
    mut ask: Option<&mut dyn FnMut(Question) -> Result<Choice, String>>,
) -> Result<(), String> {
    let (_, _, jar, sha) = BUNDLES
        .iter()
        .find(|entry| entry.0 == config.version)
        .ok_or("Missing renderer.")?;
    let root = Path::new(&config.directory);
    let mods = root.join("mods");
    let mut decision: Option<(Review, Choice)> = None;
    loop {
        let review = {
            let _guard = INSTALL_LOCK.lock().map_err(|_| "Cloak installer is busy")?;
            if !file_choice::regular(&mods, true)? {
                fs::create_dir_all(&mods).map_err(|e| e.to_string())?;
            }
            match plan(config, enabled, &mods, sha)? {
                Plan::Managed => return reconcile_locked(config, enabled),
                Plan::Leave => return Ok(()),
                Plan::Review(snapshot) => {
                    // A matching official JAR needs only a receipt. Byte-identical extras
                    // can be saved outside Mods without asking which bytes to use.
                    if snapshot.candidates.iter().all(|file| file.sha256 == *sha)
                        && snapshot
                            .candidates
                            .iter()
                            .all(|file| file.file.ends_with(".disabled") == snapshot.disabled)
                    {
                        return snapshot.apply(config, &mods, Choice::Replace, jar, sha);
                    }
                    if let Some((previous, choice)) = decision.take() {
                        if previous == snapshot {
                            return snapshot.apply(config, &mods, choice, jar, sha);
                        }
                    }
                    snapshot
                }
            }
        };
        // Background sweeps leave unresolved user files alone until Play or Repair.
        let Some(prompt) = ask.as_mut() else {
            return Ok(());
        };
        let choice = prompt(review.question(config, sha))?;
        if choice == Choice::Cancel {
            return Err("__cancelled__".into());
        }
        decision = Some((review, choice));
    }
}

pub(super) fn verified_renderer(config: &InstanceConfig) -> bool {
    let path = Path::new(&config.directory)
        .join("mods")
        .join(filename(&config.version));
    BUNDLES.iter().any(|(version, _, bytes, hash)| {
        *version == config.version
            && !bytes.is_empty()
            && path.metadata().is_ok_and(|m| m.len() == bytes.len() as u64)
            && file_choice::fingerprint(&path).is_ok_and(|actual| actual == *hash)
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    struct Instance(InstanceConfig);
    impl Drop for Instance {
        fn drop(&mut self) {
            let _ = fs::remove_dir_all(&self.0.directory);
        }
    }

    fn fixture() -> (Instance, PathBuf, PathBuf) {
        let dir = std::env::temp_dir().join(format!("choice-{}", uuid::Uuid::new_v4()));
        let config = serde_json::from_value(serde_json::json!({
            "id":"matcha", "name":"Matcha", "loader":"Fabric", "loaderVersion":"0.20.1",
            "version":"26.3", "directory":dir, "java":"auto", "memory":4096,
            "jvmArguments":"", "mods":true, "resourcePacks":true, "shaderPacks":true,
            "config":true, "customResolution":false, "visible":true, "shortcut":false
        }))
        .unwrap();
        let mods = dir.join("mods");
        fs::create_dir_all(&mods).unwrap();
        let path = mods.join(filename("26.3"));
        (Instance(config), mods, path)
    }

    fn bundle(version: &str) -> &'static [u8] {
        BUNDLES.iter().find(|b| b.0 == version).unwrap().2
    }

    #[test]
    #[ignore = "Optional local test against a verified 26.3 pack fixture, without running Minecraft"]
    fn import_existing_renderer_among_real_pack_files() {
        let source = PathBuf::from(
            std::env::var_os("DELIGHT_TEST_MODS").expect("Set DELIGHT_TEST_MODS to a test fixture"),
        );
        let (instance, mods, _) = fixture();
        let mut originals = Vec::new();
        for entry in fs::read_dir(source).unwrap() {
            let entry = entry.unwrap();
            if entry.path().extension().is_none_or(|ext| ext != "jar") {
                continue;
            }
            let copy = mods.join(entry.file_name());
            fs::copy(entry.path(), &copy).unwrap();
            originals.push((copy.clone(), file_choice::fingerprint(&copy).unwrap()));
        }
        assert!(originals.len() > 1 && verified_renderer(&instance.0));
        assert!(!mods.join(MANIFEST).exists());
        crate::pack_file_choice::Review {
            instance: "Local import",
            cancel: &AtomicBool::new(false),
            ask: &mut |_| panic!("unexpected duplicate"),
        }
        .mods(mods.parent().unwrap(), true)
        .unwrap();
        run(
            &instance.0,
            true,
            Some(&mut |_| panic!("unexpected first prompt")),
        )
        .unwrap();
        run(
            &instance.0,
            true,
            Some(&mut |_| panic!("unexpected repeat prompt")),
        )
        .unwrap();
        assert!(mods.join(MANIFEST).is_file());
        for (path, original) in &originals {
            assert_eq!(&file_choice::fingerprint(path).unwrap(), original);
        }
        println!(
            "Verified {} mod files unchanged after import and repeat setup",
            originals.len()
        );
    }

    #[test]
    fn followed_packs_install_missing_renderers_without_claiming_pinned_copies() {
        let (mut instance, mods, path) = fixture();
        instance.0.id = format!("-follow-{}", "a".repeat(64));
        let pinned = mods.join("publisher.jar");
        fs::write(&pinned, bundle("26.3")).unwrap();
        run(&instance.0, true, None).unwrap();
        assert!(pinned.exists() && !path.exists() && !mods.join(MANIFEST).exists());
        fs::rename(&pinned, mods.join("publisher.jar.disabled")).unwrap();
        run(&instance.0, true, None).unwrap();
        assert!(!path.exists());
        fs::remove_file(mods.join("publisher.jar.disabled")).unwrap();
        run(&instance.0, true, None).unwrap();
        assert!(verified_renderer(&instance.0));
        fs::remove_file(&path).unwrap();
        run(&instance.0, true, None).unwrap();
        assert!(verified_renderer(&instance.0));
    }

    #[test]
    fn matcha_renderer_without_receipt_recovers_in_place() {
        let (instance, mods, file) = fixture();
        fs::write(&file, bundle("26.3")).unwrap();
        let modified = file.metadata().unwrap().modified().unwrap();
        for _ in 0..2 {
            run(
                &instance.0,
                true,
                Some(&mut |_| panic!("must not prompt for identical bytes")),
            )
            .unwrap();
        }
        let record: Ownership =
            serde_json::from_slice(&fs::read(mods.join(MANIFEST)).unwrap()).unwrap();
        assert_eq!(record.sha256, digest(bundle("26.3")));
        assert_eq!(file.metadata().unwrap().modified().unwrap(), modified);
        assert!(verified_renderer(&instance.0));
        assert!(!mods.parent().unwrap().join("Delight Backups").exists());
    }

    #[test]
    fn keep_survives_play_and_only_applies_to_reviewed_bytes() {
        let (instance, mods, file) = fixture();
        let custom = mods.join("my-renderer.jar");
        fs::write(&custom, bundle("26.2")).unwrap();
        run(&instance.0, true, None).unwrap();
        assert!(!mods.join(KEEP).exists());
        run(
            &instance.0,
            true,
            Some(&mut |q| {
                assert_eq!(q.current[0].name, "my-renderer.jar");
                assert_eq!(q.incoming.name, "bloom-cosmetics-26.3.jar");
                Ok(Choice::Keep { index: 0 })
            }),
        )
        .unwrap();
        run(&instance.0, true, Some(&mut |_| panic!("already decided"))).unwrap();
        assert!(!file.exists() && !mods.join(MANIFEST).exists() && !verified_renderer(&instance.0));
        fs::write(&custom, bundle("26.1")).unwrap();
        run(&instance.0, true, Some(&mut |_| Ok(Choice::Replace))).unwrap();
        assert!(verified_renderer(&instance.0));
        assert!(!custom.exists());
        let backup = fs::read_dir(mods.parent().unwrap().join("Delight Backups"))
            .unwrap()
            .next()
            .unwrap()
            .unwrap()
            .path();
        assert_eq!(
            fs::read(backup.join("my-renderer.jar")).unwrap(),
            bundle("26.1")
        );
    }

    #[test]
    fn reject_stale_answers_and_preserve_cancelled_or_modified_files() {
        let (instance, mods, file) = fixture();
        run(&instance.0, true, None).unwrap();
        fs::write(&file, b"first").unwrap();
        let original = fs::read(mods.join(MANIFEST)).unwrap();
        let mut seen = 0;
        let result = run(
            &instance.0,
            true,
            Some(&mut |_| {
                seen += 1;
                if seen == 1 {
                    fs::write(&file, b"changed while waiting").unwrap();
                    Ok(Choice::Replace)
                } else {
                    Ok(Choice::Cancel)
                }
            }),
        );
        assert_eq!(result.unwrap_err(), "__cancelled__");
        assert_eq!(seen, 2);
        assert_eq!(fs::read(&file).unwrap(), b"changed while waiting");
        assert_eq!(fs::read(mods.join(MANIFEST)).unwrap(), original);
        run(
            &instance.0,
            true,
            Some(&mut |_| Ok(Choice::Keep { index: 0 })),
        )
        .unwrap();
        assert!(!mods.join(MANIFEST).exists());
        run(&instance.0, true, Some(&mut |_| panic!("already decided"))).unwrap();
        assert_eq!(fs::read(file).unwrap(), b"changed while waiting");
    }

    #[test]
    fn several_renderers_leave_only_the_selected_copy_and_preserve_unrelated_files() {
        let (instance, mods, file) = fixture();
        fs::write(&file, bundle("26.3")).unwrap();
        fs::write(mods.join("custom.jar"), bundle("26.2")).unwrap();
        fs::write(mods.join("unrelated.jar"), b"unrelated").unwrap();
        run(
            &instance.0,
            true,
            Some(&mut |q| {
                assert_eq!(q.current.len(), 2);
                assert_eq!(q.current[1].name, "custom.jar");
                Ok(Choice::Keep { index: 1 })
            }),
        )
        .unwrap();
        assert!(!file.exists());
        assert_eq!(fs::read(mods.join("custom.jar")).unwrap(), bundle("26.2"));
        assert_eq!(fs::read(mods.join("unrelated.jar")).unwrap(), b"unrelated");
    }

    #[test]
    fn honor_disabled_and_reject_invalid_receipts_or_blocked_backups() {
        let (instance, mods, file) = fixture();
        let off = mods.join("bloom-cosmetics-26.3.jar.disabled");
        fs::write(&off, bundle("26.3")).unwrap();
        run(&instance.0, true, None).unwrap();
        assert!(!file.exists() && off.exists() && !verified_renderer(&instance.0));
        fs::write(mods.join(MANIFEST), b"broken").unwrap();
        assert!(run(&instance.0, true, Some(&mut |_| panic!("invalid record"))).is_err());
        fs::remove_file(mods.join(MANIFEST)).unwrap();
        fs::rename(&off, &file).unwrap();
        fs::write(&file, b"personal").unwrap();
        fs::write(mods.parent().unwrap().join("Delight Backups"), b"file").unwrap();
        assert!(run(&instance.0, true, Some(&mut |_| Ok(Choice::Replace))).is_err());
        assert_eq!(fs::read(file).unwrap(), b"personal");
    }
}
