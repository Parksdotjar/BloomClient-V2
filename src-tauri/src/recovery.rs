//! Local checkpoints and recoverable file removals. Never replace a live instance.
use crate::{
    instance_actions, instance_ownership, launcher_connection::copy_snapshot, InstanceConfig,
};
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use std::{
    fs,
    path::{Path, PathBuf},
};
type R<T> = Result<T, String>;
fn err(e: std::io::Error) -> String {
    e.to_string()
}
fn plain(p: &Path, dir: bool) -> R<()> {
    let m = fs::symlink_metadata(p).map_err(err)?;
    if instance_actions::linked(&m) || (if dir { !m.is_dir() } else { !m.is_file() }) {
        return Err("Choose a regular local folder without links.".into());
    }
    Ok(())
}
fn child(p: &Path, name: &str) -> R<PathBuf> {
    let path = p.join(name);
    match fs::create_dir(&path) {
        Err(e) if e.kind() != std::io::ErrorKind::AlreadyExists => return Err(err(e)),
        _ => {}
    }
    plain(&path, true)?;
    Ok(path)
}
fn removed(c: &InstanceConfig, cat: &str) -> R<PathBuf> {
    crate::content_import_details(cat)?;
    child(
        &child(crate::readable_instance_root(c, true)?, ".delight-removed")?,
        cat,
    )
}
pub(super) fn retire(c: &InstanceConfig, cat: &str, name: &str) -> R<()> {
    if !crate::workspace_player::safe_content_name(name, "")
        || crate::is_content_metadata(cat, name)
    {
        return Err("Invalid file.".into());
    }
    instance_ownership::verify_automation(
        &crate::bloom_data_dir()?,
        &crate::platform::game_directory()?.join("instances"),
        &c.id,
        Path::new(&c.directory),
    )?;
    retire_at(c, cat, name)
}
fn retire_at(c: &InstanceConfig, cat: &str, name: &str) -> R<()> {
    let src = crate::existing_content_folder(c, cat, true)?
        .ok_or("Folder unavailable.")?
        .join(name);
    plain(&src, false)?;
    let bin = removed(c, cat)?;
    let dir = bin.join(uuid::Uuid::new_v4().to_string());
    fs::create_dir(&dir).map_err(err)?;
    fs::rename(src, dir.join(name)).map_err(err)
}
fn entries(base: &Path, cat: &str) -> R<Vec<Value>> {
    let mut out = Vec::new();
    for entry in fs::read_dir(base).map_err(err)? {
        let entry = entry.map_err(err)?;
        let id = entry.file_name().to_string_lossy().to_string();
        let p = entry.path();
        if uuid::Uuid::parse_str(&id).is_err() || plain(&p, true).is_err() {
            continue;
        }
        let label = if cat == "snapshot" {
            if plain(&p.join("config.json"), false).is_err() {
                continue;
            }
            "Snapshot".to_owned()
        } else {
            let Some(Ok(f)) = fs::read_dir(&p).map_err(err)?.next() else {
                continue;
            };
            let Some(name) = f.file_name().to_str().map(str::to_owned) else {
                continue;
            };
            if !crate::workspace_player::safe_content_name(&name, "")
                || plain(&f.path(), false).is_err()
            {
                continue;
            }
            name
        };
        let time = entry
            .metadata()
            .map_err(err)?
            .modified()
            .map_err(err)?
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap_or_default()
            .as_millis() as u64;
        out.push(json!({"id":id,"category":cat,"label":label,"time":time}));
    }
    Ok(out)
}
fn recover(c: InstanceConfig, action: String, id: String) -> R<Value> {
    recover_at(
        c,
        action,
        id,
        crate::bloom_data_dir()?,
        &crate::platform::game_directory()?.join("instances"),
    )
}
fn recover_at(
    c: InstanceConfig,
    action: String,
    id: String,
    root: PathBuf,
    default: &Path,
) -> R<Value> {
    let source = crate::readable_instance_root(&c, true)?;
    instance_ownership::verify_automation(&root, default, &c.id, source)?;
    let marker = source.join(instance_ownership::MARKER_FILE);
    let identity = if marker.exists() {
        plain(&marker, false)?;
        fs::read(marker).map_err(err)?
    } else {
        c.directory.as_bytes().to_vec()
    };
    let key = format!("{:x}", Sha256::digest(identity));
    let base = child(&child(&root, "instance-snapshots")?, &key)?;
    let mut rows = entries(&base, "snapshot")?;
    let count = rows.len();
    for cat in ["mods", "resourcepacks", "shaderpacks"] {
        rows.extend(entries(&removed(&c, cat)?, cat)?);
    }
    rows.sort_by_key(|v| std::cmp::Reverse(v["time"].as_u64()));
    if action == "list" {
        return Ok(json!(rows));
    }
    if action == "save" {
        if count >= 5 {
            return Err("Remove an old snapshot first. Each instance can have five.".into());
        }
        if base
            .canonicalize()
            .map_err(err)?
            .starts_with(source.canonicalize().map_err(err)?)
        {
            return Err("Choose a separate instance directory.".into());
        }
        let dir = base.join(uuid::Uuid::new_v4().to_string());
        fs::create_dir(&dir).map_err(err)?;
        let result = (|| -> R<()> {
            let files = child(&dir, "files")?;
            copy_snapshot(source, &files)?;
            fs::write(
                dir.join("config.json"),
                serde_json::to_vec(&c).map_err(|e| e.to_string())?,
            )
            .map_err(err)
        })();
        if result.is_err() {
            let _ = fs::remove_dir_all(&dir);
        }
        result?;
        return Ok(Value::Null);
    }
    let row = rows
        .iter()
        .find(|v| v["id"] == id)
        .ok_or("Refresh recovery and select an existing item.")?;
    let cat = row["category"].as_str().unwrap();
    let dir = if cat == "snapshot" {
        base
    } else {
        removed(&c, cat)?
    }
    .join(&id);
    if action == "discard" {
        fs::remove_dir_all(dir).map_err(err)?;
        return Ok(Value::Null);
    }
    if action != "restore" {
        return Err("Unknown recovery operation.".into());
    }
    if cat != "snapshot" {
        let name = row["label"].as_str().unwrap();
        let folder = crate::existing_content_folder(&c, cat, true)?
            .ok_or("Restore the missing content folder first.")?;
        let target = folder.join(name);
        let from = dir.join(name);
        if cat == "mods" && !name.ends_with(".disabled") {
            crate::instance_health::verify_restore(&folder, &from)?;
        }
        // Atomic no-replace, including on Unix.
        fs::hard_link(&from, target)
            .map_err(|_| "Could not restore. Check for an existing file and hard link support.")?;
        fs::remove_file(from).map_err(err)?;
        let _ = fs::remove_dir(dir);
        return Ok(Value::Null);
    }
    let mut saved: InstanceConfig =
        serde_json::from_slice(&fs::read(dir.join("config.json")).map_err(err)?)
            .map_err(|_| "Unreadable snapshot.")?;
    if saved.id != c.id || saved.directory != c.directory {
        return Err("Snapshot belongs to another instance.".into());
    }
    let parent = source.parent().ok_or("Instance folder unavailable.")?;
    saved.id = format!("restored-{}", uuid::Uuid::new_v4());
    saved.name = format!("{} (Restored)", saved.name);
    saved.visible = true;
    saved.shortcut = false;
    let target = parent.join(&saved.id);
    saved.directory = target.to_string_lossy().into_owned();
    fs::create_dir(&target).map_err(err)?;
    let result = copy_snapshot(&dir.join("files"), &target)
        .and_then(|_| instance_ownership::publish(&root, parent, &saved));
    if result.is_err() {
        let _ = fs::remove_dir_all(&target);
    }
    result?;
    Ok(json!(saved.id))
}
#[tauri::command]
pub(crate) async fn instance_recovery(
    state: tauri::State<'_, crate::LauncherState>,
    instance_id: String,
    action: String,
    id: String,
) -> R<Value> {
    crate::run_mod_edit(&state, move || {
        instance_actions::validate_id(&instance_id)?;
        let _lease = crate::workspace_install::updates::edit_lease(&instance_id)?;
        recover(crate::load_instance(&instance_id)?, action, id)
    })
    .await
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn checkpoint_round_trip_and_undo_collision() {
        let root = std::env::temp_dir().join(uuid::Uuid::new_v4().to_string());
        let default = root.join("game/instances");
        let source = default.join("sample");
        fs::create_dir_all(root.join("instances")).unwrap();
        fs::create_dir_all(source.join("resourcepacks")).unwrap();
        let c: InstanceConfig = serde_json::from_value(json!({
            "id":"sample","name":"Sample","version":"1.21.1","directory":source,"java":"Automatic",
            "memory":4096,"jvmArguments":"","mods":true,"resourcePacks":true,"shaderPacks":true,
            "config":true,"customResolution":false,"visible":true,"shortcut":false
        }))
        .unwrap();
        instance_ownership::publish(&root, &default, &c).unwrap();
        let run = |op: &str, id: &str| {
            recover_at(c.clone(), op.into(), id.into(), root.clone(), &default)
        };
        let file = source.join("resourcepacks/test.zip");
        fs::write(&file, b"initial").unwrap();
        run("save", "").unwrap();
        let snapshots = run("list", "").unwrap();
        let snapshot = snapshots[0]["id"].as_str().unwrap();
        retire_at(&c, "resourcepacks", "test.zip").unwrap();
        assert!(!file.exists());
        let rows = run("list", "").unwrap();
        let undo = rows
            .as_array()
            .unwrap()
            .iter()
            .find(|row| row["category"] == "resourcepacks")
            .unwrap()["id"]
            .as_str()
            .unwrap();
        fs::write(&file, b"new").unwrap();
        assert!(run("restore", undo).is_err());
        assert!(run("discard", "../sample").is_err());
        let copy = run("restore", snapshot).unwrap();
        assert_eq!(
            fs::read(
                default
                    .join(copy.as_str().unwrap())
                    .join("resourcepacks/test.zip")
            )
            .unwrap(),
            b"initial"
        );
        assert_eq!(fs::read(&file).unwrap(), b"new");
        fs::remove_file(&file).unwrap();
        run("restore", undo).unwrap();
        assert_eq!(fs::read(&file).unwrap(), b"initial");
        run("discard", snapshot).unwrap();
        assert_eq!(run("list", "").unwrap(), json!([]));
        fs::remove_dir_all(root).unwrap();
    }
}


#[cfg(test)]
mod audit_147_mod_undo {
    use super::*;
    use std::io::Write;

    #[test]
    fn undo_restores_enabled_jar_without_a_conflict() {
        let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("target").join(uuid::Uuid::new_v4().to_string());
        let default = root.join("game/instances");
        let source = default.join("sample");
        fs::create_dir_all(root.join("instances")).unwrap();
        fs::create_dir_all(source.join("mods")).unwrap();
        let c: InstanceConfig = serde_json::from_value(json!({
            "id":"sample","name":"Sample","version":"26.4","loader":"Fabric","loaderVersion":"0.20.1",
            "directory":source,"java":"Automatic","memory":4096,"jvmArguments":"","mods":true,
            "resourcePacks":true,"shaderPacks":true,"config":true,"customResolution":false,
            "visible":true,"shortcut":false
        })).unwrap();
        instance_ownership::publish(&root, &default, &c).unwrap();
        let file = source.join("mods/example.jar");
        let mut jar = zip::ZipWriter::new(fs::File::create(&file).unwrap());
        jar.start_file("fabric.mod.json", zip::write::SimpleFileOptions::default()).unwrap();
        jar.write_all(br#"{"schemaVersion":1,"id":"example","version":"1.0.0"}"#).unwrap();
        drop(jar.finish().unwrap());
        let original = fs::read(&file).unwrap();
        retire_at(&c, "mods", "example.jar").unwrap();
        assert!(!file.exists());
        let run = |op: &str, id: &str| recover_at(c.clone(), op.into(), id.into(), root.clone(), &default);
        let rows = run("list", "").unwrap();
        assert_eq!(rows[0]["label"], "example.jar");
        let undo = rows[0]["id"].as_str().unwrap();
        let duplicate = source.join("mods/another-name.jar");
        fs::write(&duplicate, &original).unwrap();
        assert!(run("restore", undo).unwrap_err().contains("multiple copies of example"));
        fs::remove_file(duplicate).unwrap();
        fs::write(&file, b"personal").unwrap();
        assert!(run("restore", undo).is_err());
        assert_eq!(fs::read(&file).unwrap(), b"personal");
        fs::remove_file(&file).unwrap();
        let result = run("restore", undo);
        let restored = fs::read(file).ok();
        fs::remove_dir_all(&root).unwrap();
        assert!(result.is_ok(), "Undo with no other mods failed: {result:?}");
        assert_eq!(restored.as_deref(), Some(original.as_slice()));
    }
}
