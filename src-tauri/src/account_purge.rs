//! The public command accepts a player and confirmation text. Filesystem targets
//! and the uninstaller always come from the installed application's own records.
#[cfg(windows)]
mod windows;
#[cfg(windows)]
pub(super) use windows::{handle_startup, pending, require_volume};
// A refresh started just before the purge dialog opened can otherwise recreate
// the player on the backend after deletion. Drain those bootstraps before POST.
#[cfg(windows)]
pub(crate) static REGISTRATION: tokio::sync::RwLock<()> = tokio::sync::RwLock::const_new(());

#[tauri::command]
pub(super) async fn purge_client(
    app: tauri::AppHandle,
    window: tauri::WebviewWindow,
    state: tauri::State<'_, crate::LauncherState>,
    confirmation: String,
    player: String,
) -> Result<(), String> {
    if window.label() != "main" || confirmation != "PURGE" {
        return Err("Type PURGE in the launcher to confirm deletion.".into());
    }
    #[cfg(windows)]
    {
        windows::start(app, state, player).await
    }
    #[cfg(not(windows))]
    {
        let _ = (app, state, player);
        Err("Full account and client removal requires the installed Windows launcher.".into())
    }
}

#[tauri::command]
pub(super) async fn cancel_client_purge(
    window: tauri::WebviewWindow,
    player: String,
) -> Result<bool, String> {
    if window.label() != "main" {
        return Err("Return to the launcher to cancel removal.".into());
    }
    #[cfg(windows)]
    {
        windows::cancel_request(player).await
    }
    #[cfg(not(windows))]
    {
        let _ = player;
        Ok(false)
    }
}
