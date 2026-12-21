//! Storage discovery must work even when the current game library cannot open.
use crate::{instance_actions::linked, storage_anchor};
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use std::{
    fs,
    io::{ErrorKind, Write},
    path::{Path, PathBuf},
    sync::Mutex,
};

const POINTER: &str = "storage-location-v1.json";
const OWNER: &str = ".delight-storage";
const NAME: &str = "Delight Client";
const CHANGED: &str = "The location changed. Check again before continuing.";

#[derive(Clone, PartialEq, Debug)]
struct Selection {
    root: PathBuf,
    existing: bool,
}

// A webview cannot authorize an arbitrary directory by sending a path.
static SELECTED: Mutex<Option<Selection>> = Mutex::new(None);

fn ordinary(path: &Path, directory: bool) -> bool {
    fs::symlink_metadata(path)
        .is_ok_and(|m| !linked(&m) && if directory { m.is_dir() } else { m.is_file() })
}
fn owned(root: &Path) -> bool {
    let owner = root.join(OWNER);
    root.is_absolute()
        && root.file_name() == Some(NAME.as_ref())
        && ordinary(root, true)
        && ordinary(&owner, false)
        && fs::metadata(&owner).is_ok_and(|m| m.len() == 1)
        && fs::read(owner).is_ok_and(|b| b == b"1")
}
fn pointer(file: &Path) -> Result<Option<Vec<u8>>, String> {
    match fs::symlink_metadata(file) {
        Err(e) if e.kind() == ErrorKind::NotFound => Ok(None),
        Ok(m) if m.is_file() && !linked(&m) && m.len() <= 256 * 1024 => {
            fs::read(file).map(Some).map_err(|e| e.to_string())
        }
        _ => Err(
            "Cannot read the saved location. Check permissions in the default Delight folder."
                .into(),
        ),
    }
}
fn decode(bytes: &[u8]) -> Option<PathBuf> {
    serde_json::from_slice::<PathBuf>(bytes)
        .ok()
        .filter(|p| p.is_absolute())
}
pub(super) fn read_storage_marker(file: &Path) -> Result<Option<PathBuf>, String> {
    let Some(bytes) = pointer(file)? else {
        return Ok(None);
    };
    decode(&bytes)
        .filter(|p| owned(p))
        .map(Some)
        .ok_or_else(|| {
            "Your Delight folder is unavailable. Reconnect its drive or choose another folder."
                .into()
        })
}
fn library_present(anchor: &Path) -> Result<bool, String> {
    if anchor
        .join("minecraft-accounts.json")
        .try_exists()
        .map_err(|e| e.to_string())?
    {
        return Ok(true);
    }
    match fs::read_dir(anchor.join("instances")) {
        Ok(mut files) => Ok(
            files.any(|e| e.map_or(true, |f| f.path().extension().is_some_and(|s| s == "json")))
        ),
        Err(e) if e.kind() == ErrorKind::NotFound => Ok(false),
        Err(e) => Err(e.to_string()),
    }
}
fn inspect(anchor: &Path) -> Result<Value, String> {
    let raw = pointer(&anchor.join(POINTER))?;
    let path = raw.as_deref().and_then(decode);
    let recovery = raw.is_some() && !path.as_deref().is_some_and(owned);
    let existing = !recovery && (path.is_some() || library_present(anchor)?);
    let revision = raw
        .map(|bytes| format!("{:x}", Sha256::digest(bytes)))
        .unwrap_or_default();
    Ok(
        json!({"defaultPath":anchor,"path":path,"existing":existing,"recovery":recovery,"revision":revision}),
    )
}
#[tauri::command]
pub(super) fn onboarding_storage() -> Result<Value, String> {
    inspect(&storage_anchor()?)
}

fn select(folder: &Path) -> Result<Selection, String> {
    if !ordinary(folder, true) {
        return Err("Choose an available folder, not a link.".into());
    }
    let folder = folder.canonicalize().map_err(|e| e.to_string())?;
    let root = if folder
        .file_name()
        .is_some_and(|s| s.eq_ignore_ascii_case(NAME))
        || folder.join(OWNER).exists()
    {
        folder
    } else {
        folder.join(NAME)
    };
    let existing=match fs::symlink_metadata(&root){
        Err(e) if e.kind()==ErrorKind::NotFound => false,
        Ok(_) if owned(&root)=>true,
        _=>return Err("That folder isn't a verified Delight library. Select the original Delight Client folder or a different parent folder.".into())
    };
    Ok(Selection { root, existing })
}
#[tauri::command]
pub(super) async fn choose_onboarding_folder() -> Result<Option<Value>, String> {
    let Some(folder) = rfd::AsyncFileDialog::new()
        .set_title("Choose a Delight Client folder or a new parent folder")
        .pick_folder()
        .await
    else {
        return Ok(None);
    };
    let choice = select(folder.path())?;
    let value = json!({"path":choice.root,"existing":choice.existing});
    *SELECTED.lock().map_err(|_| CHANGED)? = Some(choice);
    Ok(Some(value))
}
fn check_writable(root: &Path) -> Result<(), String> {
    let probe = root.join(format!(".delight-check-{}", uuid::Uuid::new_v4()));
    fs::File::create_new(&probe)
        .and_then(|_| fs::remove_file(probe))
        .map_err(|_| "Delight cannot write here. Choose a writable folder.".to_string())
}
fn save(anchor: &Path, revision: &str, choice: Option<&Selection>) -> Result<(), String> {
    let state = inspect(anchor)?;
    if state["revision"] != revision {
        return Err(CHANGED.into());
    }
    if state["existing"] == true {
        return Err("This library is already connected. Check again to use it.".into());
    }
    fs::create_dir_all(anchor).map_err(|e| e.to_string())?;
    let anchor = anchor.canonicalize().map_err(|e| e.to_string())?;
    let file = anchor.join(POINTER);
    let Some(choice) = choice else {
        check_writable(&anchor)?;
        if !revision.is_empty() {
            fs::remove_file(file).map_err(|e| e.to_string())?
        }
        return Ok(());
    };
    let root = &choice.root;
    if root.starts_with(&anchor) || anchor.starts_with(root) {
        return Err("Use Default location for the launcher data folder.".into());
    }
    if choice.existing {
        if !owned(root) || root.canonicalize().ok().as_ref() != Some(root) {
            return Err(CHANGED.into());
        }
        check_writable(root)?;
    } else {
        fs::create_dir(root)
            .map_err(|e| format!("Could not create a new Delight Client folder here. {e}"))?;
    }
    let temp = anchor.join(format!("storage-location-{}.tmp", uuid::Uuid::new_v4()));
    let owner = root.join(OWNER);
    let mut created_owner = false;
    let result = (|| -> std::io::Result<()> {
        if !choice.existing {
            let mut handle = fs::File::create_new(&owner)?;
            created_owner = true;
            handle.write_all(b"1")?;
        }
        let mut handle = fs::File::create_new(&temp)?;
        handle.write_all(&serde_json::to_vec(root)?)?;
        handle.sync_all()?;
        drop(handle);
        if revision.is_empty() {
            fs::hard_link(&temp, &file)
        } else {
            fs::rename(&temp, &file)
        }
    })();
    let _ = fs::remove_file(temp);
    if result.is_err() && !choice.existing {
        if created_owner {
            let _ = fs::remove_file(owner);
        }
        let _ = fs::remove_dir(root);
    }
    result.map_err(|e| format!("Could not save the launcher location. {e}"))
}
#[tauri::command]
pub(super) fn init_onboarding_storage(
    path: Option<PathBuf>,
    revision: String,
) -> Result<(), String> {
    let mut approved = SELECTED.lock().map_err(|_| CHANGED)?;
    let choice = match path {
        None => None,
        Some(path) => Some(
            approved
                .as_ref()
                .filter(|s| s.root == path)
                .ok_or(CHANGED)?,
        ),
    };
    save(&storage_anchor()?, &revision, choice)?;
    *approved = None;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    struct Fixture(PathBuf);
    impl Fixture {
        fn new() -> Self {
            let root = Path::new(env!("CARGO_MANIFEST_DIR"))
                .join("../.work/storage-tests")
                .join(uuid::Uuid::new_v4().to_string());
            fs::create_dir_all(&root).unwrap();
            Self(root.canonicalize().unwrap())
        }
        fn dir(&self, name: &str) -> PathBuf {
            let dir = self.0.join(name);
            fs::create_dir_all(&dir).unwrap();
            dir
        }
        fn broken(&self) -> (PathBuf, String) {
            let anchor = self.dir("anchor");
            fs::write(
                anchor.join(POINTER),
                serde_json::to_vec(&self.0.join("offline/Delight Client")).unwrap(),
            )
            .unwrap();
            let info = inspect(&anchor).unwrap();
            assert_eq!(info["recovery"], true);
            assert!(read_storage_marker(&anchor.join(POINTER)).is_err());
            (anchor, info["revision"].as_str().unwrap().to_string())
        }
    }
    impl Drop for Fixture {
        fn drop(&mut self) {
            fs::remove_dir_all(&self.0).unwrap();
        }
    }
    #[test]
    fn stale_pointer_can_reconnect_without_adopting_other_folders() {
        let f = Fixture::new();
        let (anchor, revision) = f.broken();
        let parent = f.dir("disk");
        let root = f.dir("disk/Delight Client");
        fs::write(root.join("world"), b"keep").unwrap();
        assert!(select(&root).is_err() && select(&parent).is_err());
        fs::write(root.join(OWNER), b"1").unwrap();
        let choice = select(&root).unwrap();
        assert_eq!(choice, select(&parent).unwrap());
        save(&anchor, &revision, Some(&choice)).unwrap();
        assert_eq!(
            read_storage_marker(&anchor.join(POINTER)).unwrap(),
            Some(root.clone())
        );
        assert_eq!(fs::read(root.join("world")).unwrap(), b"keep");
        assert!(!root.join(NAME).exists());
        assert!(save(&anchor, &revision, None).is_err());
    }
    #[test]
    fn broken_marker_can_be_replaced_or_reset_but_never_overwrites_a_live_library() {
        let f = Fixture::new();
        let (anchor, revision) = f.broken();
        let choice = select(&f.dir("fresh")).unwrap();
        save(&anchor, &revision, Some(&choice)).unwrap();
        assert!(owned(&choice.root));
        let info = inspect(&anchor).unwrap();
        assert!(save(&anchor, info["revision"].as_str().unwrap(), None).is_err());
        fs::write(anchor.join(POINTER), b"invalid").unwrap();
        let info = inspect(&anchor).unwrap();
        assert_eq!(info["recovery"], true);
        save(&anchor, info["revision"].as_str().unwrap(), None).unwrap();
        assert!(!anchor.join(POINTER).exists() && owned(&choice.root));
    }
    #[test]
    fn drive_returning_or_destination_appearing_cancels_a_stale_choice() {
        let f = Fixture::new();
        let (anchor, revision) = f.broken();
        let choice = select(&f.dir("new")).unwrap();
        fs::create_dir(&choice.root).unwrap();
        assert!(save(&anchor, &revision, Some(&choice)).is_err());
        assert!(!choice.root.join(OWNER).exists());
        let old = f.dir("offline/Delight Client");
        fs::write(old.join(OWNER), b"1").unwrap();
        assert!(save(&anchor, &revision, None).is_err());
        assert_eq!(
            read_storage_marker(&anchor.join(POINTER)).unwrap(),
            Some(old)
        );
    }
    #[test]
    fn first_run_preserves_default_instances_and_saves_only_once() {
        let f = Fixture::new();
        let anchor = f.dir("anchor");
        let choice = select(&f.dir("drive")).unwrap();
        let existing = f.dir("anchor/instances").join("world.json");
        fs::write(&existing, b"{}").unwrap();
        assert!(save(&anchor, "", Some(&choice)).is_err());
        fs::remove_file(existing).unwrap();
        save(&anchor, "", Some(&choice)).unwrap();
        assert!(save(&anchor, "", Some(&choice)).is_err());
        assert_eq!(
            read_storage_marker(&anchor.join(POINTER)).unwrap(),
            Some(choice.root)
        );
    }
}
