#![cfg(debug_assertions)]

use super::*;
use sha2::{Digest, Sha512};

// Storage selection is process-wide. Run the real receipt writer only in a fresh
// child process so parallel tests and the signed-in launcher's data are unaffected.
#[test]
fn github_update_commits_delta_or_rolls_back_receipt_failure() {
    const WORKER: &str = "DELIGHT_GITHUB_COMMIT_FIXTURE";
    let project = Path::new(env!("CARGO_MANIFEST_DIR")).parent().unwrap();
    assert!(project.is_absolute());
    let Some(nonce) = std::env::var_os(WORKER) else {
        let nonce = uuid::Uuid::new_v4().to_string();
        let sandbox = project.join(format!("github-commit-fixture-{nonce}"));
        fs::create_dir(&sandbox).unwrap();
        let output = std::process::Command::new(std::env::current_exe().unwrap())
            .args([
                "github_update_commits_delta_or_rolls_back_receipt_failure",
                "--nocapture",
            ])
            .env(WORKER, &nonce)
            .env("BLOOM_DEV_DATA_DIR", &sandbox)
            .env("TMP", &sandbox)
            .env("TEMP", &sandbox)
            .env("TMPDIR", &sandbox)
            .output();
        let completed = sandbox.join("verified").is_file();
        fs::remove_dir_all(&sandbox).unwrap();
        let output = output.unwrap();
        assert!(
            output.status.success() && completed,
            "{}\n{}",
            String::from_utf8_lossy(&output.stdout),
            String::from_utf8_lossy(&output.stderr)
        );
        return;
    };
    let nonce = uuid::Uuid::parse_str(nonce.to_str().unwrap()).unwrap();
    let data = project.join(format!("github-commit-fixture-{nonce}"));
    assert_eq!(
        PathBuf::from(std::env::var_os("BLOOM_DEV_DATA_DIR").unwrap()),
        data
    );
    let metadata = fs::symlink_metadata(&data).unwrap();
    assert!(metadata.is_dir() && !crate::instance_actions::linked(&metadata));
    // Includes a guard against pre-existing accounts and storage-location-v1.json.
    assert!(fs::read_dir(&data).unwrap().next().is_none());
    assert_eq!(crate::bloom_data_dir().unwrap(), data);
    let player = uuid::Uuid::new_v4().to_string();
    let account = crate::MinecraftAccountStore {
        active_id: Some(player.clone()),
        accounts: vec![],
        legacy_imported: true,
    };
    crate::write_account_store(&account).unwrap();
    exercise_commit(&data, &player).unwrap();
    fs::write(data.join("verified"), b"ok").unwrap();
}

fn source(version: &str, loader: &str, files: &[(&str, &[u8])], release: u64) -> Source {
    let entries: Vec<_> = files.iter().map(|(name, bytes)| json!({
        "path": format!("mods/{name}"),
        "hashes": {"sha1":"a".repeat(40), "sha512":format!("{:x}", Sha512::digest(bytes))},
        "downloads": [format!("https://cdn.modrinth.com/data/fixture/versions/{release}/{name}")],
        "fileSize": bytes.len()
    })).collect();
    let pack: Pack = serde_json::from_value(json!({
        "version": version, "notes":"Synthetic release",
        "manifest":{"schemaVersion":1, "name":"Fixture", "loader":"fabric", "minecraftVersion":"26.4",
            "loaderVersion":loader, "files":entries}
    })).unwrap();
    pack.validate().unwrap();
    Source {
        repo: "fixture/pack".into(),
        repo_id: 10,
        owner_id: 11,
        pack,
        release,
    }
}

fn exercise_commit(data: &Path, player: &str) -> R<()> {
    let games = data.join("games");
    let id = "fixture-pack";
    let game = games.join(id);
    let mods = game.join("mods");
    let stage = game.join(".delight-github-test");
    fs::create_dir_all(&mods).unwrap();
    fs::create_dir(&stage).unwrap();
    fs::create_dir_all(game.join("saves/World")).unwrap();
    fs::write(game.join("saves/World/level.dat"), b"personal world").unwrap();
    fs::write(game.join("options.txt"), b"my options").unwrap();
    fs::write(mods.join("personal.jar"), b"local mod").unwrap();
    let initial: &[(&str, &[u8])] = &[
        ("kept.jar", b"same"),
        ("replace.jar", b"old"),
        ("remove.jar", b"retired"),
        ("off.jar", b"off-v1"),
    ];
    let updated: &[(&str, &[u8])] = &[
        ("kept.jar", b"same"),
        ("replace.jar", b"new"),
        ("add.jar", b"added"),
        ("off.jar", b"off-v2"),
    ];
    let local_name = |name: &str| if name == "off.jar" { format!("{name}.disabled") } else { name.to_owned() };
    for &(name, bytes) in initial {
        fs::write(mods.join(local_name(name)), bytes).unwrap();
    }
    for &(name, bytes) in &updated[1..] {
        fs::write(stage.join(local_name(name)), bytes).unwrap();
    }
    let untouched = same_file::Handle::from_path(mods.join("kept.jar")).unwrap();
    let prior = source("1.0.0", "0.18.1", initial, 1);
    let next = source("1.0.1", "0.18.2", updated, 2);
    let old: crate::InstanceConfig = serde_json::from_value(json!({
        "id":id, "name":"My pack", "directory":game, "loader":"Fabric",
        "version":"26.4", "loaderVersion":"0.18.1", "java":"Automatic", "memory":4096,
        "jvmArguments":"", "mods":true, "resourcePacks":true, "shaderPacks":true, "config":true,
        "customResolution":false, "visible":true, "shortcut":false
    }))
    .unwrap();
    crate::instance_ownership::publish(data, &games, &old)?;
    let mut target = old.clone();
    target.loader_version = Some(next.pack.manifest.loader_version.clone());
    let mut saved = Library::default();
    saved.following.insert(id.to_owned(), prior.clone());
    save(player, &saved)?;
    let cancel = AtomicBool::new(false);

    // A stale fingerprint fails at receipt commit, after both file and runtime activation.
    // The same staged delta must be usable immediately after rollback.
    for stale in [true, false] {
        let disabled = files::validate_staged(&game, &stage, &prior.pack, &next.pack, &cancel)?;
        let before = files::local_pack(&prior.pack, &disabled.previous);
        let after = files::local_pack(&next.pack, &disabled.next);
        let receipt = Receipt {
            player: player.into(),
            instance: id.into(),
            before: if stale {
                "0".repeat(64)
            } else {
                fingerprint(&prior)?
            },
            after: fingerprint(&next)?,
            reviewed: Some(next.clone()),
        };
        let outcome = maintenance::commit_github(
            &old,
            &target,
            changed(&before, &after),
            changed(&after, &before),
            &stage,
            &cancel,
            receipt,
        );
        if stale {
            assert_eq!(
                outcome.unwrap_err(),
                "Subscription changed. Review the release again."
            );
        } else {
            outcome?;
        }
        let expected = if stale { &prior } else { &next };
        let installed = library(player)?;
        assert_eq!(installed.following.len(), 1);
        assert_eq!(
            fingerprint(&installed.following[id])?,
            fingerprint(expected)?
        );
        let config = crate::load_instance(id)?;
        assert_eq!(config.id, id);
        assert_eq!(config.directory, old.directory);
        assert_eq!(
            config.loader_version.as_ref(),
            Some(&expected.pack.manifest.loader_version)
        );
        assert_eq!(fs::read_dir(data.join("instances")).unwrap().count(), 1);
        assert!(!game.join(".delight-mod-maintenance").exists());
        assert_eq!(
            untouched,
            same_file::Handle::from_path(mods.join("kept.jar")).unwrap()
        );
        for &(name, bytes) in if stale { initial } else { updated } {
            assert_eq!(fs::read(mods.join(local_name(name))).unwrap(), bytes);
        }
        assert!(!mods.join("off.jar").exists());
        assert!(!mods
            .join(if stale { "add.jar" } else { "remove.jar" })
            .exists());
        assert_eq!(fs::read(mods.join("personal.jar")).unwrap(), b"local mod");
        assert_eq!(
            fs::read(game.join("saves/World/level.dat")).unwrap(),
            b"personal world"
        );
        assert_eq!(fs::read(game.join("options.txt")).unwrap(), b"my options");
    }
    Ok(())
}

#[test]
fn audit_147_github_update_recognizes_managed_pal() {
    use std::io::Write;
    let name = "bloom-cosmetics-26.4.jar";
    let Some(renderer) = crate::cosmetics::published_bundle("26.4", name) else { return };
    let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("target").join(uuid::Uuid::new_v4().to_string());
    let mods = root.join("mods");
    fs::create_dir_all(&mods).unwrap();
    let stage=root.join("stage");
    fs::create_dir(&stage).unwrap();
    fs::write(mods.join(name), renderer).unwrap();
    let mut jar = zip::ZipWriter::new(fs::File::create(mods.join("fabric-api.jar")).unwrap());
    jar.start_file("fabric.mod.json", zip::write::SimpleFileOptions::default()).unwrap();
    jar.write_all(br#"{"schemaVersion":1,"id":"fabric-api","name":"Fabric API","version":"1.0.0"}"#).unwrap();
    drop(jar.finish().unwrap());
    let next: crate::InstanceConfig = serde_json::from_value(json!({
        "name":"Demo","id":"demo","version":"26.4","loader":"Fabric","loaderVersion":"0.20.1",
        "memory":4096,"java":"Automatic","directory":root,"jvmArguments":"","mods":true,
        "resourcePacks":true,"shaderPacks":false,"config":true,"customResolution":false,"visible":true,"shortcut":false
    })).unwrap();
    let result = verify_runtime(&root, &stage, &BTreeMap::new(), &next);
    fs::remove_dir_all(&root).unwrap();
    assert!(result.is_ok(), "GitHub pack runtime check with bundled PAL: {result:?}");
}
