//! Choices are scoped to the running native operation. The WebView gets display
//! names and a single-use ID, never a path it can send back for replacement.
use std::{
    collections::BTreeMap,
    sync::{
        atomic::{AtomicBool, Ordering},
        mpsc, Mutex, OnceLock,
    },
    time::{Duration, Instant},
};
use tauri::Emitter;

#[derive(Clone, serde::Serialize)]
pub(super) struct File {
    pub name: String,
    pub detail: String,
}

#[derive(Clone, serde::Serialize)]
pub(super) struct Question {
    pub instance: String,
    pub item: String,
    pub current: Vec<File>,
    pub incoming: File,
    pub note: String,
}

#[derive(Clone, serde::Serialize)]
pub(crate) struct Pending {
    id: String,
    #[serde(flatten)]
    question: Question,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, serde::Deserialize)]
#[serde(rename_all = "camelCase", tag = "action")]
pub(crate) enum Choice {
    Keep { index: usize },
    Replace,
    Cancel,
}

type Queue = BTreeMap<String, (Question, mpsc::Sender<Choice>)>;
static QUEUE: OnceLock<Mutex<Queue>> = OnceLock::new();
const EVENT: &str = "instance-file-choices-changed";

fn queue() -> std::sync::MutexGuard<'static, Queue> {
    QUEUE
        .get_or_init(Default::default)
        .lock()
        .unwrap_or_else(|e| e.into_inner())
}

#[tauri::command]
pub(crate) fn pending_file_choices(window: tauri::WebviewWindow) -> Result<Vec<Pending>, String> {
    if window.label() != "main" {
        return Err("Open Delight to review files.".into());
    }
    Ok(queue()
        .iter()
        .map(|(id, (question, _))| Pending {
            id: id.clone(),
            question: question.clone(),
        })
        .collect())
}

fn answer(id: &str, choice: Choice) -> Result<(), String> {
    let mut entries = queue();
    let (question, sender) = entries.get(id).ok_or("This choice has closed.")?;
    if matches!(choice, Choice::Keep { index } if index >= question.current.len()) {
        return Err("Choose an installed file.".into());
    }
    let sent = sender.send(choice);
    entries.remove(id);
    sent.map_err(|_| "This choice has closed.".to_owned())
}

#[tauri::command]
pub(crate) fn resolve_file_choice(
    window: tauri::WebviewWindow,
    id: String,
    choice: Choice,
) -> Result<(), String> {
    if window.label() != "main" {
        return Err("Open Delight to review files.".into());
    }
    answer(&id, choice)
}

// Runs only on the worker that owns the staging directory. No UI, installer
// or filesystem lock is held while a person decides. Reloading can re-query.
fn wait(
    question: Question,
    cancel: &AtomicBool,
    changed: impl Fn() -> Result<(), String>,
) -> Result<Choice, String> {
    if cancel.load(Ordering::SeqCst) {
        return Err("__cancelled__".into());
    }
    let id = uuid::Uuid::new_v4().to_string();
    let (tx, rx) = mpsc::channel();
    queue().insert(id.clone(), (question, tx));
    let started = Instant::now();
    let result = changed().and_then(|_| loop {
        if cancel.load(Ordering::SeqCst) || started.elapsed() >= Duration::from_secs(30 * 60) {
            break Err("__cancelled__".into());
        }
        match rx.recv_timeout(Duration::from_millis(125)) {
            Ok(Choice::Cancel) | Err(mpsc::RecvTimeoutError::Disconnected) => {
                break Err("__cancelled__".into())
            }
            Ok(_) if cancel.load(Ordering::SeqCst) => break Err("__cancelled__".into()),
            Ok(choice) => break Ok(choice),
            Err(mpsc::RecvTimeoutError::Timeout) => {}
        }
    });
    queue().remove(&id);
    let _ = changed();
    result
}

pub(super) fn ask(
    app: &tauri::AppHandle,
    cancel: &AtomicBool,
    question: Question,
) -> Result<Choice, String> {
    wait(question, cancel, || {
        app.emit_to("main", EVENT, ()).map_err(|e| e.to_string())
    })
}

use sha2::{Digest, Sha256};
use std::{
    fs,
    path::{Path, PathBuf},
};

pub(super) fn regular(path: &Path, directory: bool) -> Result<bool, String> {
    match fs::symlink_metadata(path) {
        Err(err) if err.kind() == std::io::ErrorKind::NotFound => Ok(false),
        Err(err) => Err(err.to_string()),
        Ok(meta)
            if crate::instance_actions::linked(&meta)
                || (if directory {
                    !meta.is_dir()
                } else {
                    !meta.is_file()
                }) =>
        {
            Err("Linked or unexpected files can’t be replaced. Check the instance folder.".into())
        }
        Ok(_) => Ok(true),
    }
}

pub(super) fn fingerprint(path: &Path) -> Result<String, String> {
    if !regular(path, false)? {
        return Err("The file was moved. Check the instance folder.".into());
    }
    let mut source = fs::File::open(path).map_err(|e| e.to_string())?;
    let mut hash = Sha256::new();
    std::io::copy(&mut source, &mut hash).map_err(|e| e.to_string())?;
    Ok(format!("{:x}", hash.finalize()))
}

// Live files are moved on the same volume. No backup path or file name comes
// from the WebView. If a move or commit fails, restore every previous move
// without overwriting anything that appeared in the meantime.
pub(super) fn with_backup<T>(
    root: &Path,
    originals: &[(PathBuf, String)],
    commit: impl FnOnce() -> Result<T, String>,
) -> Result<T, String> {
    if originals.is_empty() {
        return commit();
    }
    if !regular(root, true)? {
        return Err("The instance folder moved.".into());
    }
    let base = root.join("Delight Backups");
    if !regular(&base, true)? {
        fs::create_dir(&base).map_err(|e| e.to_string())?;
    }
    let backup = base.join(uuid::Uuid::new_v4().to_string());
    fs::create_dir(&backup).map_err(|e| e.to_string())?;
    let mut moved = Vec::new();
    let result = (|| {
        for (path, expected) in originals {
            if !path.starts_with(root) || fingerprint(path)? != *expected {
                return Err("Files changed during review. Review them again.".into());
            }
            let saved = backup.join(path.file_name().ok_or("Invalid backup filename.")?);
            if saved.try_exists().map_err(|e| e.to_string())? {
                return Err("Duplicate backup filename.".into());
            }
            fs::rename(path, &saved).map_err(|e| e.to_string())?;
            moved.push((path, saved));
            if fingerprint(&moved.last().unwrap().1)? != *expected {
                return Err("Files changed while saving a backup.".into());
            }
        }
        commit()
    })();
    if let Err(error) = &result {
        let mut incomplete = false;
        for (path, saved) in moved.iter().rev() {
            if path.try_exists().unwrap_or(true) || fs::rename(saved, path).is_err() {
                incomplete = true;
            }
        }
        if incomplete {
            return Err(format!(
                "{error} Recover the originals from {}.",
                backup.display()
            ));
        }
        let _ = fs::remove_dir(backup);
    }
    result
}

// Publish new bytes without replacing another writer’s file.
pub(super) fn write_new(path: &Path, bytes: &[u8]) -> Result<(), String> {
    use std::io::Write;
    let mut out = fs::File::create_new(path).map_err(|e| e.to_string())?;
    if let Err(e) = out.write_all(bytes).and_then(|_| out.sync_all()) {
        drop(out);
        let _ = fs::remove_file(path);
        return Err(e.to_string());
    }
    Ok(())
}

// Resource and shader packs share the same collision policy whether they came
// from the catalog, another instance or a local drop. The incoming file must
// have been fully staged and verified before we can offer it.
#[derive(Debug, PartialEq, Eq)]
pub(super) enum Publication {
    Installed,
    Kept,
}

pub(super) fn publish_pack(
    config: &crate::InstanceConfig,
    category: &str,
    staged: &Path,
    target: &Path,
    expected_sha512: &str,
    ask: &mut dyn FnMut(Question) -> Result<Choice, String>,
) -> Result<Publication, String> {
    let root = Path::new(&config.directory);
    let folder = root.join(category);
    let name = target
        .file_name()
        .and_then(|s| s.to_str())
        .ok_or("Invalid pack file.")?;
    let (_, label) = crate::content_import_details(category)?;
    if category == "mods"
        || target.parent() != Some(&folder)
        || !crate::workspace_player::safe_content_name(name.trim_end_matches(".disabled"), ".zip")
        || !regular(&folder, true)?
        || !regular(staged, false)?
    {
        return Err("Invalid pack destination.".into());
    }
    let check_staged = || -> Result<(), String> {
        if !regular(staged, false)?
            || !crate::content_transfer::hash(staged)?.eq_ignore_ascii_case(expected_sha512)
        {
            return Err("The incoming pack changed. Review it again.".into());
        }
        Ok(())
    };
    check_staged()?;
    // Do not re-enable a pack that was deliberately switched off.
    let off = folder.join(format!("{name}.disabled"));
    let target =
        if !name.ends_with(".disabled") && !regular(target, false)? && regular(&off, false)? {
            off.as_path()
        } else {
            target
        };
    let mut originals = Vec::new();
    if regular(target, false)? {
        let current = fingerprint(target)?;
        let incoming = fingerprint(staged)?;
        if current == incoming {
            return Ok(Publication::Kept);
        }
        let question = Question {
            item: label.to_owned(),
            instance: config.name.clone(),
            current: vec![File {
                name: target.file_name().unwrap().to_string_lossy().into_owned(),
                detail: format!("In this instance · {}", &current[..10]),
            }],
            incoming: File {
                name: name.to_owned(),
                detail: format!("New file · {}", &incoming[..10]),
            },
            note: if target == off {
                "The pack will stay disabled. Replacing saves the original in Delight Backups."
                    .into()
            } else {
                "Replacing saves the current file in Delight Backups in this instance.".into()
            },
        };
        match ask(question)? {
            Choice::Keep { index: 0 } => return Ok(Publication::Kept),
            Choice::Replace => {}
            _ => return Err("__cancelled__".into()),
        }
        if !regular(&folder, true)? {
            return Err("The destination folder changed.".into());
        }
        check_staged()?;
        originals.push((target.to_owned(), current));
    }
    with_backup(root, &originals, || {
        fs::hard_link(staged, target).map_err(|e| format!("Could not add the pack safely: {e}"))?;
        Ok(Publication::Installed)
    })
}

pub(super) fn local_pack(
    app: &tauri::AppHandle,
    config: &crate::InstanceConfig,
    category: &str,
    source: &Path,
    name: &str,
    expected: &str,
) -> Result<Publication, String> {
    let folder = Path::new(&config.directory).join(category);
    if !matches!(category, "resourcepacks" | "shaderpacks")
        || !regular(source, false)?
        || !crate::workspace_player::safe_content_name(name, "")
    {
        return Err("Choose an ordinary resource or shader pack file.".into());
    }
    if !regular(&folder, true)? {
        fs::create_dir_all(&folder).map_err(|e| e.to_string())?;
    }
    let staging = folder.join(format!(".delight-install-{}", uuid::Uuid::new_v4()));
    let _cleanup = crate::workspace_install::Pending::create(staging.clone())?;
    let staged = staging.join(name);
    let mut input = fs::File::open(source).map_err(|e| e.to_string())?;
    let mut output = fs::File::create_new(&staged).map_err(|e| e.to_string())?;
    std::io::copy(&mut input, &mut output).map_err(|e| e.to_string())?;
    output.sync_all().map_err(|e| e.to_string())?;
    drop(output);
    publish_pack(
        config,
        category,
        &staged,
        &folder.join(name),
        expected,
        &mut |q| ask(app, &AtomicBool::new(false), q),
    )
}

#[cfg(test)]
mod tests {
    use super::*;
    fn question() -> Question {
        let item = File {
            name: "a.jar".into(),
            detail: "A file".into(),
        };
        Question {
            instance: uuid::Uuid::new_v4().to_string(),
            item: "mod".into(),
            current: vec![item.clone()],
            incoming: item,
            note: "review".into(),
        }
    }

    #[test]
    fn native_choices_are_single_use_validation_does_not_consume_them() {
        let q = question();
        let name = q.instance.clone();
        let result = wait(q, &AtomicBool::new(false), || {
            let id = queue()
                .iter()
                .find(|(_, (q, _))| q.instance == name)
                .map(|(key, _)| key.clone());
            if let Some(id) = id {
                assert!(answer(&id, Choice::Keep { index: 1 }).is_err());
                let choice: Choice =
                    serde_json::from_str(r#"{"action":"keep","index":0}"#).unwrap();
                answer(&id, choice)?;
                assert!(answer(&id, Choice::Replace).is_err());
            }
            Ok(())
        });
        assert_eq!(result.unwrap(), Choice::Keep { index: 0 });
        assert!(!queue().values().any(|(q, _)| q.instance == name));
    }

    #[test]
    fn cancellation_and_event_failure_clear_the_queue() {
        let q = question();
        let cancel = AtomicBool::new(false);
        assert_eq!(
            wait(q.clone(), &cancel, || {
                cancel.store(true, Ordering::SeqCst);
                Ok(())
            })
            .unwrap_err(),
            "__cancelled__"
        );
        assert_eq!(
            wait(q.clone(), &AtomicBool::new(false), || Err(
                "unavailable".into()
            ))
            .unwrap_err(),
            "unavailable"
        );
        assert!(!queue()
            .values()
            .any(|(entry, _)| entry.instance == q.instance));
    }

    #[test]
    fn interrupted_multi_file_backup_restores_prior_moves() {
        let folder = std::env::temp_dir().join(uuid::Uuid::new_v4().to_string());
        fs::create_dir(&folder).unwrap();
        let path = folder.join("original");
        fs::write(&path, b"initial").unwrap();
        let mut files = vec![(path.clone(), fingerprint(&path).unwrap())];
        files.push((folder.join("vanished"), String::new()));
        assert!(with_backup::<()>(&folder, &files, || panic!("should stop early")).is_err());
        assert_eq!(fs::read(&path).unwrap(), b"initial");
        assert!(
            with_backup::<()>(&folder, &files[..1], || Err("failed installation".into())).is_err()
        );
        assert_eq!(fs::read(&path).unwrap(), b"initial");
        fs::remove_dir_all(folder).unwrap();
    }

    #[test]
    fn shader_and_resource_pack_collisions_preserve_current_review_and_back_up() {
        for category in ["resourcepacks", "shaderpacks"] {
            let root = std::env::temp_dir().join(uuid::Uuid::new_v4().to_string());
            let config = serde_json::from_value(serde_json::json!({
                "id":"test", "name":"SMP", "loader":"Fabric", "version":"26.3", "directory":root,
                "java":"auto", "memory":4096, "jvmArguments":"", "mods":true, "resourcePacks":true,
                "shaderPacks":true, "config":true, "customResolution":false, "visible":true, "shortcut":false
            })).unwrap();
            fs::create_dir_all(root.join(category)).unwrap();
            let staged = root.join("incoming.zip");
            let target = root.join(category).join("pack.zip");
            fs::write(&target, b"personal").unwrap();
            fs::write(&staged, b"verified").unwrap();
            let expected = crate::content_transfer::hash(&staged).unwrap();
            let publish = |ask: &mut dyn FnMut(Question) -> Result<Choice, String>| {
                publish_pack(&config, category, &staged, &target, &expected, ask)
            };
            assert_eq!(
                publish(&mut |_| Ok(Choice::Keep { index: 0 })).unwrap(),
                Publication::Kept
            );
            assert_eq!(fs::read(&target).unwrap(), b"personal");
            assert!(publish(&mut |_| {
                fs::write(&target, b"edited").unwrap();
                Ok(Choice::Replace)
            })
            .is_err());
            assert_eq!(fs::read(&target).unwrap(), b"edited");
            assert_eq!(
                publish(&mut |_| Ok(Choice::Replace)).unwrap(),
                Publication::Installed
            );
            assert_eq!(fs::read(&target).unwrap(), b"verified");
            assert_eq!(
                publish(&mut |_| panic!("already installed")).unwrap(),
                Publication::Kept
            );
            assert!(fs::read_dir(root.join("Delight Backups"))
                .unwrap()
                .any(
                    |d| fs::read(d.unwrap().path().join("pack.zip")).is_ok_and(|b| b == b"edited")
                ));
            let off = target.with_extension("zip.disabled");
            fs::remove_file(&target).unwrap();
            fs::write(&off, b"disabled version").unwrap();
            assert_eq!(
                publish(&mut |q| {
                    assert!(q.current[0].name.ends_with(".disabled"));
                    Ok(Choice::Replace)
                })
                .unwrap(),
                Publication::Installed
            );
            assert!(!target.exists() && fs::read(off).unwrap() == b"verified");
            fs::remove_dir_all(root).unwrap();
        }
    }
}
