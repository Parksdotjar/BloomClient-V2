use crate::{instance_actions::linked, social::purge};
use rand::{rngs::OsRng, RngCore};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::{
    fs::{self, OpenOptions},
    io::{ErrorKind, Write},
    os::windows::{fs::OpenOptionsExt, io::AsRawHandle},
    path::{Component, Path, PathBuf},
    sync::atomic::{AtomicBool, Ordering},
    time::Duration,
};
use tauri_plugin_opener::OpenerExt;
use windows::{
    core::{w, GUID, PCWSTR},
    Win32::{
        Foundation::{
            CloseHandle, ERROR_INVALID_PARAMETER, ERROR_NOT_FOUND, HANDLE, WAIT_OBJECT_0,
        },
        Security::Credentials::{
            CredDeleteW, CredEnumerateW, CredFree, CREDENTIALW, CRED_TYPE_GENERIC,
        },
        Storage::FileSystem::{
            GetFileInformationByHandle, BY_HANDLE_FILE_INFORMATION, FILE_FLAG_BACKUP_SEMANTICS,
            FILE_FLAG_OPEN_REPARSE_POINT,
        },
        System::{
            Com::CoTaskMemFree,
            Registry::{
                RegGetValueW, HKEY_CURRENT_USER, RRF_RT_REG_SZ, RRF_SUBKEY_WOW6432KEY,
                RRF_SUBKEY_WOW6464KEY,
            },
            Threading::{OpenProcess, WaitForSingleObject, PROCESS_SYNCHRONIZE},
        },
        UI::Shell::{
            FOLDERID_LocalAppData, FOLDERID_RoamingAppData, SHGetKnownFolderPath, KF_FLAG_DEFAULT,
        },
    },
};

const INSTALL_ERROR: &str =
    "Use the installed Windows launcher with purge support to remove this account and uninstall.";
const PLAN_FILE: &str = "dev.bloomclient.account-removal-v1.json";
static PENDING: AtomicBool = AtomicBool::new(false);
static BUSY: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());
pub(crate) fn pending() -> bool {
    PENDING.load(Ordering::Acquire)
}

fn known_folder(id: &GUID) -> Result<PathBuf, String> {
    unsafe {
        let raw = SHGetKnownFolderPath(id, KF_FLAG_DEFAULT, None).map_err(|e| e.to_string())?;
        let value = raw
            .to_string()
            .map(PathBuf::from)
            .map_err(|e| e.to_string());
        CoTaskMemFree(Some(raw.0.cast()));
        value
    }
}

fn installed_uninstaller() -> Result<PathBuf, String> {
    if cfg!(debug_assertions)
        || cfg!(feature = "local-cosmetics-test")
        || option_env!("DELIGHT_LOCAL_SOCIAL_CA").is_some()
    {
        return Err(INSTALL_ERROR.into());
    }
    let exe = std::env::current_exe().map_err(|e| e.to_string())?;
    let subkey = w!(r"Software\Microsoft\Windows\CurrentVersion\Uninstall\Bloom Client");
    for view in [RRF_SUBKEY_WOW6464KEY, RRF_SUBKEY_WOW6432KEY] {
        let read = |name: PCWSTR| -> Option<String> {
            let mut buffer = vec![0u16; 32768];
            let mut size = (buffer.len() * 2) as u32;
            unsafe {
                RegGetValueW(
                    HKEY_CURRENT_USER,
                    subkey,
                    name,
                    RRF_RT_REG_SZ | view,
                    None,
                    Some(buffer.as_mut_ptr().cast()),
                    Some(&mut size),
                )
                .ok()
                .ok()?;
            }
            String::from_utf16(&buffer[..(size as usize / 2).checked_sub(1)?]).ok()
        };
        if read(w!("DelightPurgeProtocol")).as_deref() != Some("1") {
            continue;
        }
        let Some(dir) = read(w!("InstallLocation")) else {
            continue;
        };
        let dir = Path::new(dir.trim_matches('"'));
        let Some(name) = read(w!("MainBinaryName")) else {
            continue;
        };
        if Path::new(&name).components().count() != 1
            || exe.file_name() != Some(name.as_ref())
            || !same_file::is_same_file(dir.join(name), &exe).unwrap_or(false)
        {
            continue;
        }
        let uninstaller = dir.join("uninstall.exe");
        let info = fs::symlink_metadata(&uninstaller).map_err(|_| INSTALL_ERROR)?;
        if info.is_file() && !linked(&info) {
            return Ok(uninstaller);
        }
    }
    Err(INSTALL_ERROR.into())
}

fn ordinary_path(path: &Path) -> Result<bool, String> {
    if !path.is_absolute()
        || path
            .components()
            .any(|c| matches!(c, Component::ParentDir | Component::CurDir))
    {
        return Err("The removal plan contains an invalid path.".into());
    }
    // A final directory's identity alone does not protect against a redirected
    // parent during traversal. Exclude every reparse point on the way to it.
    for ancestor in path.ancestors() {
        if ancestor.parent().is_none() {
            break;
        }
        match fs::symlink_metadata(ancestor) {
            Ok(meta) if linked(&meta) => {
                return Err(format!(
                    "Delight cannot verify this linked path: {}",
                    ancestor.display()
                ))
            }
            Ok(_) => (),
            Err(e) if e.kind() == ErrorKind::NotFound => (),
            Err(e) => return Err(e.to_string()),
        }
    }
    path.try_exists().map_err(|e| e.to_string())
}

pub(crate) fn require_volume(path: &Path) -> Result<(), String> {
    let root = path.ancestors().last().ok_or("Invalid removal volume.")?;
    if !path.is_absolute() || !root.try_exists().map_err(|e| e.to_string())? {
        return Err(format!(
            "Reconnect the drive containing {} and retry.",
            path.display()
        ));
    }
    Ok(())
}

#[derive(Clone, Debug, Serialize, Deserialize, PartialEq)]
struct Target {
    path: PathBuf,
    volume: u32,
    index: u64,
}

impl Target {
    fn inspect(path: &Path) -> Result<Option<Self>, String> {
        require_volume(path)?;
        if !ordinary_path(path)? {
            return Ok(None);
        }
        if !path.is_dir() {
            return Err(format!(
                "Expected a Delight directory at {}.",
                path.display()
            ));
        }
        let file = OpenOptions::new()
            .read(true)
            .custom_flags(FILE_FLAG_BACKUP_SEMANTICS.0 | FILE_FLAG_OPEN_REPARSE_POINT.0)
            .open(path)
            .map_err(|e| e.to_string())?;
        let mut info = BY_HANDLE_FILE_INFORMATION::default();
        unsafe { GetFileInformationByHandle(HANDLE(file.as_raw_handle()), &mut info) }
            .map_err(|e| e.to_string())?;
        let path = fs::canonicalize(path).map_err(|e| e.to_string())?;
        Ok(Some(Self {
            path,
            volume: info.dwVolumeSerialNumber,
            index: ((info.nFileIndexHigh as u64) << 32) | info.nFileIndexLow as u64,
        }))
    }

    fn remove(&self) -> Result<(), String> {
        let Some(current) = Self::inspect(&self.path)? else {
            return Ok(());
        };
        if current != *self {
            return Err(format!(
                "The folder at {} changed since confirmation. Its files were preserved.",
                self.path.display()
            ));
        }
        // Rust's Windows remove_dir_all opens children without traversing reparse points.
        fs::remove_dir_all(&self.path)
            .map_err(|e| format!("Could not remove {}: {e}", self.path.display()))
    }
}

fn plan(roaming: &Path, local: &Path, installed: &Path) -> Result<Vec<Target>, String> {
    let mut roots = vec![];
    for name in ["Delight Client", "BloomClient"] {
        let Some(anchor) = Target::inspect(&roaming.join(name))? else {
            continue;
        };
        let location = anchor.path.join("storage-location-v1.json");
        if ordinary_path(&location)? {
            let custom: PathBuf =
                serde_json::from_slice(&fs::read(&location).map_err(|e| e.to_string())?)
                    .map_err(|_| "The custom Delight storage location could not be verified.")?;
            if custom.file_name() != Some("Delight Client".as_ref())
                || !ordinary_path(&custom.join(".delight-storage"))?
                || fs::read(custom.join(".delight-storage")).map_err(|e| e.to_string())? != b"1"
            {
                return Err("The custom Delight library is unavailable. Reconnect its drive before purging.".into());
            }
            roots.push(
                Target::inspect(&custom)?.ok_or("The custom Delight library is unavailable.")?,
            );
        }
        roots.push(anchor);
    }
    let mut targets = roots.clone();
    for data in &roots {
        if let Some(cache) = crate::cache::verified_external_cache(&data.path)? {
            targets.push(Target::inspect(&cache)?.ok_or("The external cache changed.")?);
        }
        for (id, directory) in crate::instance_ownership::purge_candidates(&data.path)? {
            let Some(target) = Target::inspect(&directory)? else {
                continue;
            };
            if roots.iter().any(|root| target.path.starts_with(&root.path)) {
                continue;
            }
            crate::instance_ownership::verify(&data.path, &id, &target.path)
                .map_err(|e| format!("Instance {id}: {e}"))?;
            targets.push(target);
        }
    }
    for base in [roaming, local] {
        if let Some(target) = Target::inspect(&base.join("dev.bloomclient.app"))? {
            targets.push(target);
        }
    }
    let installed = installed.canonicalize().map_err(|e| e.to_string())?;
    if targets
        .iter()
        .any(|t| installed.starts_with(&t.path) || t.path.starts_with(&installed))
    {
        return Err(
            "The installation and its data overlap. Delight cannot safely remove them.".into(),
        );
    }
    targets.sort_by(|a, b| a.path.cmp(&b.path));
    targets.dedup_by(|a, b| a.path == b.path);
    let mut outer: Vec<Target> = Vec::new();
    for target in targets {
        if !outer
            .iter()
            .any(|parent| target.path.starts_with(&parent.path))
        {
            outer.push(target);
        }
    }
    Ok(outer)
}

// Only paths and their filesystem identities live on disk. The independent
// Credential Manager entry pins the exact bytes and holds the private receipt.
#[derive(Serialize, Deserialize)]
struct Journal {
    player: String,
    key: String,
    digest: String,
    confirmed: bool,
}
fn journal_entry() -> Result<keyring::Entry, String> {
    keyring::Entry::new("Delight Account Removal", "receipt-v1").map_err(|e| e.to_string())
}
fn read_journal() -> Result<Option<Journal>, String> {
    match journal_entry()?.get_password() {
        Err(keyring::Error::NoEntry) => Ok(None),
        Ok(value) => serde_json::from_str(&value)
            .map(Some)
            .map_err(|_| "The stored removal receipt is unreadable.".into()),
        Err(_) => Err(
            "Windows could not read the removal receipt. Unlock the credential store and retry."
                .into(),
        ),
    }
}
fn save_journal(journal: &Journal) -> Result<(), String> {
    journal_entry()?
        .set_password(&serde_json::to_string(journal).map_err(|e| e.to_string())?)
        .map_err(|_| "Could not save the deletion receipt to Windows Credential Manager.".into())
}
fn plan_path() -> Result<PathBuf, String> {
    Ok(known_folder(&FOLDERID_LocalAppData)?.join(PLAN_FILE))
}
fn request_key() -> Result<String, String> {
    let mut random = [0u8; 32];
    OsRng
        .try_fill_bytes(&mut random)
        .map_err(|_| "Could not generate a private deletion receipt.")?;
    Ok(random.iter().map(|b| format!("{b:02x}")).collect())
}
fn persist_plan(
    path: &Path,
    targets: &[Target],
    player: &str,
    key: String,
) -> Result<Journal, String> {
    let bytes = serde_json::to_vec(targets).map_err(|e| e.to_string())?;
    let journal = Journal {
        player: player.to_owned(),
        key,
        digest: format!("{:x}", Sha256::digest(&bytes)),
        confirmed: false,
    };
    let mut file = OpenOptions::new()
        .create_new(true)
        .write(true)
        .open(path)
        .map_err(|e| format!("Could not create the removal plan: {e}"))?;
    let saved = file
        .write_all(&bytes)
        .and_then(|_| file.sync_all())
        .map_err(|e| e.to_string());
    drop(file);
    if let Err(error) = saved.and_then(|_| save_journal(&journal)) {
        let _ = fs::remove_file(path);
        return Err(error);
    }
    Ok(journal)
}
fn read_plan(path: &Path, receipt: &Journal) -> Result<Vec<Target>, String> {
    if !ordinary_path(path)? {
        return Err("The saved removal plan is missing.".into());
    }
    let bytes = fs::read(path).map_err(|e| e.to_string())?;
    if format!("{:x}", Sha256::digest(&bytes)) != receipt.digest {
        return Err("The saved removal plan changed. Local removal has stopped.".into());
    }
    serde_json::from_slice(&bytes).map_err(|_| "The saved removal plan is unreadable.".into())
}

fn owned_credential(name: &str) -> bool {
    [
        "Bloom Client",
        "Bloom Client Social",
        "Delight Player Social",
    ]
    .iter()
    .any(|service| {
        name.rsplit_once('.')
            .is_some_and(|(user, owner)| !user.is_empty() && owner == *service)
    })
}
fn remove_credentials() -> Result<(), String> {
    // Keyring's Windows backend names generic credentials "<user>.<service>".
    // Enumerating the namespace also finds old inactive slots and orphaned keys
    // that are no longer present in a profile index. Never inspect their blobs.
    unsafe {
        let mut count = 0;
        let mut list: *mut *mut CREDENTIALW = std::ptr::null_mut();
        if let Err(e) = CredEnumerateW(PCWSTR::null(), None, &mut count, &mut list) {
            if e.code() == ERROR_NOT_FOUND.to_hresult() {
                return Ok(());
            }
            return Err("Could not enumerate the launcher's Windows credentials.".into());
        }
        struct Free(*mut *mut CREDENTIALW);
        impl Drop for Free {
            fn drop(&mut self) {
                unsafe {
                    CredFree(self.0.cast());
                }
            }
        }
        let _free = Free(list);
        for entry in std::slice::from_raw_parts(list, count as usize) {
            let cred = &**entry;
            if cred.Type == CRED_TYPE_GENERIC
                && cred
                    .TargetName
                    .to_string()
                    .ok()
                    .is_some_and(|s| owned_credential(&s))
            {
                if let Err(e) = CredDeleteW(PCWSTR(cred.TargetName.0), cred.Type, None) {
                    if e.code() != ERROR_NOT_FOUND.to_hresult() {
                        return Err("Could not erase a launcher credential.".into());
                    }
                }
            }
        }
    }
    Ok(())
}

fn launch_uninstaller() -> Result<(), String> {
    let executable = installed_uninstaller()?;
    crate::command_without_console(executable)
        .arg("/S")
        .arg(format!("/DELIGHTPURGE={}", std::process::id()))
        .spawn()
        .map(|_| ())
        .map_err(|e| format!("Could not start the uninstaller: {e}. Reopen Delight to retry."))
}

fn abandon(journal: &Journal) -> Result<(), String> {
    if journal.confirmed {
        return Err(
            "Your account was already deleted. Retry removal to finish uninstalling.".into(),
        );
    }
    let status = purge::cancel(&journal.key)?;
    if status.purged || status.pending {
        return Err("Deletion has started. Retry removal to finish uninstalling.".into());
    }
    journal_entry()?
        .delete_credential()
        .map_err(|_| "Could not clear the canceled deletion receipt.")?;
    fs::remove_file(plan_path()?).map_err(|e| e.to_string())?;
    PENDING.store(false, Ordering::Release);
    Ok(())
}

pub(super) async fn cancel_request(player: String) -> Result<bool, String> {
    let _guard = BUSY
        .try_lock()
        .map_err(|_| "The deletion request is still running.")?;
    if !pending() {
        return Ok(false);
    }
    let player = uuid::Uuid::parse_str(&player)
        .map_err(|_| "Select the account that started deletion.")?
        .to_string();
    tauri::async_runtime::spawn_blocking(move || {
        let Some(journal) = read_journal()? else {
            return Ok(false);
        };
        if journal.player != player {
            return Err("Select the account that started deletion.".into());
        }
        abandon(&journal)?;
        Ok(true)
    })
    .await
    .map_err(|e| e.to_string())?
}

fn wait_for_launcher(id: u32) -> Result<(), String> {
    unsafe {
        let process = match OpenProcess(PROCESS_SYNCHRONIZE, false, id) {
            Ok(handle) => handle,
            Err(e) if e.code() == ERROR_INVALID_PARAMETER.to_hresult() => return Ok(()),
            Err(_) => return Err("Could not verify that the launcher has closed.".into()),
        };
        let result = WaitForSingleObject(process, 20_000);
        let _ = CloseHandle(process);
        if result != WAIT_OBJECT_0 {
            return Err("Close all Delight Launcher windows and retry removal.".into());
        }
        Ok(())
    }
}
fn finish(id: u32) -> Result<(), String> {
    installed_uninstaller()?;
    let journal = read_journal()?
        .filter(|j| j.confirmed)
        .ok_or("Remote account deletion has not been confirmed.")?;
    let path = plan_path()?;
    let targets = read_plan(&path, &journal)?;
    wait_for_launcher(id)?;
    remove_local_files(&targets)?;
    // NSIS removes the plan and its Credential Manager receipt after the
    // installed executable is gone. If Windows stops the uninstall here, the
    // next startup can resume without signing in or re-creating any profile.
    Ok(())
}

fn remove_local_files(targets: &[Target]) -> Result<(), String> {
    for target in targets {
        // WebView2 may retain handles briefly after the last window closes.
        let mut result = target.remove();
        for _ in 0..8 {
            if result.is_ok() {
                break;
            }
            std::thread::sleep(Duration::from_millis(350));
            result = target.remove();
        }
        result?;
    }
    remove_credentials()?;
    Ok(())
}

// This path has no account removal receipt, server request or caller-supplied paths.
fn review_local_removal() -> Result<bool, String> {
    use windows::Win32::UI::WindowsAndMessaging::{
        MessageBoxW, IDYES, MB_DEFBUTTON2, MB_ICONWARNING, MB_YESNO,
    };
    let uninstall = installed_uninstaller()?;
    let current_plan = || -> Result<Vec<Target>, String> {
        if plan_path()?.try_exists().map_err(|e| e.to_string())? || read_journal()?.is_some() {
            return Err("Finish or cancel the pending account removal in Delight first.".into());
        }
        plan(
            &known_folder(&FOLDERID_RoamingAppData)?,
            &known_folder(&FOLDERID_LocalAppData)?,
            uninstall.parent().ok_or(INSTALL_ERROR)?,
        )
    };
    let targets = current_plan()?;
    let paths = targets.iter().map(|t| t.path.display().to_string()).collect::<Vec<_>>().join("\n");
    if paths.len() > 1500 || paths.lines().count() > 16 {
        return Err("Too many folders to review safely. Uninstall with your data kept.".into());
    }
    let body = format!(
        "Permanently delete local Delight data for every profile on this Windows user?\n\nThis removes saved sign-ins, settings, instances and worlds in the folders listed below. Your online accounts stay intact. Back up your worlds first.\n\n{paths}\n\nThis cannot be undone. Choose No to cancel."
    );
    let text: Vec<u16> = body.encode_utf16().chain([0]).collect();
    let approved = unsafe {
        MessageBoxW(None, PCWSTR(text.as_ptr()), w!("Delete Delight data on this PC?"),
            MB_YESNO | MB_ICONWARNING | MB_DEFBUTTON2)
    };
    if approved != IDYES { return Ok(false); }
    if current_plan()? != targets {
        return Err("The list of local folders changed. Review it again.".into());
    }
    remove_local_files(&targets)?;
    Ok(true)
}

fn startup() -> Result<bool, String> {
    if cfg!(debug_assertions)
        || cfg!(feature = "local-cosmetics-test")
        || option_env!("DELIGHT_LOCAL_SOCIAL_CA").is_some()
    {
        return Ok(false);
    }
    let path = plan_path()?;
    startup_if_pending(&path, recover_startup)
}

fn startup_if_pending(
    path: &Path,
    recover: impl FnOnce(&Path) -> Result<bool, String>,
) -> Result<bool, String> {
    // Normal launches (including first launch, offline and after a failed
    // preflight) must not wait for Credential Manager or any network request.
    match fs::symlink_metadata(path) {
        Err(e) if e.kind() == ErrorKind::NotFound => return Ok(false),
        Err(e) => return Err(e.to_string()),
        Ok(_) => (),
    }
    ordinary_path(path)?;
    recover(path)
}

fn recover_startup(path: &Path) -> Result<bool, String> {
    installed_uninstaller()?;
    let Some(mut journal) = read_journal()? else {
        // An interrupted initial write or an already erased receipt authorizes
        // no filesystem targets. Drop only our fixed, obsolete plan file.
        fs::remove_file(path).map_err(|e| e.to_string())?;
        return Ok(false);
    };
    read_plan(&path, &journal)?;
    PENDING.store(true, Ordering::Release);
    if !journal.confirmed {
        match purge::status(&journal.key) {
            Ok(status) if status.purged => {
                journal.confirmed = true;
                save_journal(&journal)?;
            }
            Ok(_) => (),
            Err(error) => {
                show_error(&format!(
                    "{error} You can open the launcher offline and retry removal in Settings."
                ));
                return Ok(false);
            }
        }
    }
    if journal.confirmed {
        launch_uninstaller()?;
        return Ok(true);
    }
    let choice = rfd::MessageDialog::new().set_title("Unfinished Delight account removal")
        .set_description("Resume your previous deletion request in account settings? Choose No to cancel the request.")
        .set_buttons(rfd::MessageButtons::YesNo).show();
    if choice == rfd::MessageDialogResult::No {
        abandon(&journal)?;
    }
    Ok(false)
}
pub(crate) fn handle_startup() -> bool {
    let mut args = std::env::args_os().skip(1);
    let command = args.next();
    if command.as_deref() == Some("--review-local-removal".as_ref()) {
        match review_local_removal() {
            Ok(true) => return true,
            Ok(false) => std::process::exit(2),
            Err(error) => {
                rfd::MessageDialog::new()
                    .set_title("Local removal stopped")
                    .set_description(format!("{error}\nYou can still uninstall with local data kept."))
                    .set_level(rfd::MessageLevel::Error)
                    .show();
                std::process::exit(1);
            }
        }
    }
    if command.as_deref() == Some("--complete-account-purge".as_ref()) {
        let result = args
            .next()
            .and_then(|s| s.to_str()?.parse::<u32>().ok())
            .ok_or_else(|| "Invalid removal request.".to_owned())
            .and_then(finish);
        if let Err(error) = result {
            show_error(&error);
            std::process::exit(1);
        }
        return true;
    }
    match startup() {
        Ok(handled) => handled,
        Err(error) => {
            show_error(&error);
            true
        }
    }
}
fn show_error(error: &str) {
    rfd::MessageDialog::new()
        .set_title("Delight account removal")
        .set_description(error)
        .set_level(rfd::MessageLevel::Error)
        .show();
}

pub(super) async fn start(
    app: tauri::AppHandle,
    state: tauri::State<'_, crate::LauncherState>,
    player: String,
) -> Result<(), String> {
    let _removal = BUSY
        .try_lock()
        .map_err(|_| "A removal request is already in progress.")?;
    let uninstaller = installed_uninstaller()?;
    let player = uuid::Uuid::parse_str(&player)
        .map_err(|_| "Select a Minecraft account before deleting it.")?
        .to_string();
    let selected = || {
        crate::read_account_store()
            .active_id
            .and_then(|id| uuid::Uuid::parse_str(&id).ok())
            .map(|id| id.to_string())
    };
    if selected().as_ref() != Some(&player) {
        return Err("The selected account changed. Reopen the confirmation.".into());
    }
    // Reserve the same slot used by game launches, downloads and repairs.
    let active = state.launch_active.clone();
    {
        let mut busy = active.lock().map_err(|_| "The launcher is busy.")?;
        if *busy
            || state.game_running.load(Ordering::SeqCst)
            || state.content_install_active.load(Ordering::SeqCst)
        {
            return Err(
                "Close Minecraft and finish active downloads before removing Delight.".into(),
            );
        }
        *busy = true;
    }
    struct Release(std::sync::Arc<std::sync::Mutex<bool>>);
    impl Drop for Release {
        fn drop(&mut self) {
            if let Ok(mut busy) = self.0.lock() {
                *busy = false;
            }
        }
    }
    let _release = Release(active);
    let path = plan_path()?;
    let (mut journal, status) = if let Some(existing) = read_journal()? {
        if existing.player != player {
            return Err("Another account already has an unfinished deletion. Select that account to resume.".into());
        }
        read_plan(&path, &existing)?;
        let key = existing.key.clone();
        let status = if existing.confirmed {
            purge::Status::default()
        } else {
            tauri::async_runtime::spawn_blocking(move || purge::status(&key))
                .await
                .map_err(|e| e.to_string())??
        };
        (existing, status)
    } else {
        let key = request_key()?;
        let probe = key.clone();
        let targets = tauri::async_runtime::spawn_blocking(move || {
            let targets = plan(
                &known_folder(&FOLDERID_RoamingAppData)?,
                &known_folder(&FOLDERID_LocalAppData)?,
                uninstaller.parent().ok_or(INSTALL_ERROR)?,
            )?;
            let status = purge::status(&probe)?;
            if status.purged || status.pending {
                return Err("Generate a new deletion request and retry.".to_string());
            }
            Ok(targets)
        })
        .await
        .map_err(|e| e.to_string())??;
        if selected().as_ref() != Some(&player) {
            return Err("The selected account changed.".into());
        }
        (
            persist_plan(&path, &targets, &player, key)?,
            purge::Status::default(),
        )
    };
    PENDING.store(true, Ordering::Release);
    if !journal.confirmed {
        drop(super::REGISTRATION.write().await);
        if !status.purged {
            let action = if status.pending {
                purge::Response::WebsiteApproval
            } else {
                purge::request(player, journal.key.clone()).await?
            };
            match action {
                purge::Response::Deleted => (),
                purge::Response::WebsiteApproval => {
                    app.opener()
                        .open_url(
                            format!(
                                "https://delightproductions.org/link-player/purge/#{}",
                                journal.key
                            ),
                            None::<&str>,
                        )
                        .map_err(|_| {
                            "Could not open your browser. Retry to reopen the confirmation."
                        })?;
                    let receipt = journal.key.clone();
                    tauri::async_runtime::spawn_blocking(move || {
                        let deadline = std::time::Instant::now() + Duration::from_secs(180);
                        while std::time::Instant::now() < deadline {
                            std::thread::sleep(Duration::from_secs(3));
                            if purge::status(&receipt)?.purged { return Ok(()); }
                        }
                        Err("Waiting for website confirmation. Finish in the browser, then retry here.".to_owned())
                    }).await.map_err(|e| e.to_string())??;
                }
            }
        }
        journal.confirmed = true;
        save_journal(&journal)?;
    }
    launch_uninstaller()?;
    app.exit(0);
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    struct Fixture(PathBuf);
    impl Fixture {
        fn new() -> Self {
            let root = Path::new(env!("CARGO_MANIFEST_DIR"))
                .join("../.work/account-purge/fixtures")
                .join(uuid::Uuid::new_v4().to_string());
            fs::create_dir_all(&root).unwrap();
            Self(root.canonicalize().unwrap())
        }
        fn dir(&self, name: &str) -> PathBuf {
            let path = self.0.join(name);
            fs::create_dir_all(&path).unwrap();
            path
        }
        fn plan(&self) -> Result<Vec<Target>, String> {
            plan(
                &self.dir("roaming"),
                &self.dir("local"),
                &self.dir("install"),
            )
        }
    }
    impl Drop for Fixture {
        fn drop(&mut self) {
            let _ = fs::remove_dir_all(&self.0);
        }
    }
    #[test]
    fn removes_shared_launcher_profiles_and_owned_custom_storage_but_preserves_foreign_files() {
        let f = Fixture::new();
        let old = f.dir("roaming/BloomClient");
        let current = f.dir("roaming/Delight Client");
        let custom = f.dir("disk/Delight Client");
        let shared = f.dir("roaming/.minecraft");
        let cache = f.dir("external/BloomCache");
        for path in [
            &old,
            &current,
            &custom,
            &f.dir("local/dev.bloomclient.app"),
            &shared,
        ] {
            fs::write(path.join("sentinel"), "profile").unwrap();
        }
        fs::write(custom.join(".delight-storage"), b"1").unwrap();
        fs::write(
            old.join("storage-location-v1.json"),
            serde_json::to_vec(&custom).unwrap(),
        )
        .unwrap();
        let id = uuid::Uuid::new_v4().to_string();
        fs::write(cache.join(".bloom-cache-owner"), &id).unwrap();
        fs::write(
            custom.join("cache-settings.json"),
            serde_json::to_vec(&serde_json::json!({
                "directory":cache, "capacityBytes": 2147483648_u64, "ownershipId":id
            }))
            .unwrap(),
        )
        .unwrap();
        junction::create(&shared, current.join("foreign-link")).unwrap();
        let plan = f.plan().unwrap();
        assert_eq!(plan.len(), 5);
        for target in &plan {
            target.remove().unwrap();
            target.remove().unwrap();
        }
        assert!(shared.join("sentinel").exists());
        assert!(!custom.exists() && !old.exists() && !current.exists() && !cache.exists());
        assert_eq!(
            crate::read_storage_marker(&old.join("storage-location-v1.json")).unwrap(),
            None
        );
        assert!(f.plan().unwrap().is_empty());
    }
    #[test]
    fn refuses_unverified_external_instance_before_removing_anything() {
        let f = Fixture::new();
        let records = f.dir("roaming/Delight Client/instances");
        let foreign = f.dir("unrelated/example");
        fs::write(
            records.join("example.json"),
            serde_json::to_vec(&serde_json::json!({"id":"example","directory":foreign})).unwrap(),
        )
        .unwrap();
        assert!(f.plan().unwrap_err().contains("unverified"));
        assert!(foreign.exists() && records.join("example.json").exists());
    }
    #[test]
    fn includes_a_verified_external_instance_with_a_missing_library_listing() {
        let f = Fixture::new();
        let owners = f.dir("roaming/Delight Client/instance-ownership");
        let instance = f.dir("external/example");
        let sibling = f.dir("external/another");
        let record = serde_json::to_vec(&serde_json::json!({
            "version":1, "instanceId":"example", "root":instance.parent().unwrap(), "nonce":uuid::Uuid::new_v4()
        })).unwrap();
        fs::write(
            instance.join(crate::instance_ownership::MARKER_FILE),
            &record,
        )
        .unwrap();
        fs::write(owners.join("example.json"), record).unwrap();
        for target in f.plan().unwrap() {
            target.remove().unwrap();
        }
        assert!(!instance.exists() && sibling.exists());
    }
    #[test]
    fn refuses_redirected_storage_or_replacement_after_review() {
        let f = Fixture::new();
        let actual = f.dir("real/Delight Client");
        let alias = f.0.join("junction");
        junction::create(actual.parent().unwrap(), &alias).unwrap();
        assert!(Target::inspect(&alias.join("Delight Client")).is_err());
        let target = Target::inspect(&actual).unwrap().unwrap();
        fs::rename(&actual, f.0.join("old")).unwrap();
        fs::create_dir(&actual).unwrap();
        assert!(target.remove().is_err() && actual.exists());
    }
    #[test]
    fn validates_receipt_binding_and_only_matches_production_credential_services() {
        let f = Fixture::new();
        let path = f.0.join(PLAN_FILE);
        let bytes = b"[]";
        fs::write(&path, bytes).unwrap();
        let receipt = Journal {
            player: "fixture".into(),
            key: request_key().unwrap(),
            digest: format!("{:x}", Sha256::digest(bytes)),
            confirmed: false,
        };
        assert_eq!(receipt.key.len(), 64);
        assert!(read_plan(&path, &receipt).unwrap().is_empty());
        fs::write(&path, b"[ ]").unwrap();
        assert!(read_plan(&path, &receipt).is_err());
        for name in [
            "minecraft-account-old-v2.Bloom Client",
            "tokens:uuid.Delight Player Social",
            "active-profile.Bloom Client Social",
            "pack-channel-inactive.Bloom Client",
        ] {
            assert!(owned_credential(name));
        }
        for name in [
            "tokens.Other Client",
            "tokens.Bloom Client Backup",
            "tokens.Delight Local Player Social",
            "receipt-v1.Delight Account Removal",
        ] {
            assert!(!owned_credential(name));
        }
    }

    #[test]
    fn normal_offline_start_does_not_open_the_network_or_credential_store() {
        let f = Fixture::new();
        assert!(
            !startup_if_pending(&f.0.join(PLAN_FILE), |_| panic!("unexpected recovery")).unwrap()
        );
    }
}
