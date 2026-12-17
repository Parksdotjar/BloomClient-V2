use super::{owner, R};
use tauri::{Emitter, Manager, WebviewUrl, WebviewWindow, WebviewWindowBuilder};

pub const PREFIX: &str = "automations-";
#[derive(serde::Serialize, serde::Deserialize, Clone)]
#[serde(deny_unknown_fields)]
pub(crate) struct Target {
    instance: String,
    world: String,
}

#[tauri::command]
pub(crate) async fn open_automations(
    window: WebviewWindow,
    account_id: String,
    target: Option<Target>,
) -> R<()> {
    if window.label() != "main" {
        return Err("Open Automations from Settings.".into());
    }
    let id = owner()?;
    if uuid::Uuid::parse_str(&account_id)
        .map(|v| v.to_string())
        .ok()
        .as_ref()
        != Some(&id)
    {
        return Err("Account changed.".into());
    }
    if let Some(t) = &target {
        super::snapshot::name(&t.world)?;
        if t.instance.len() > 256 {
            return Err("Invalid instance.".into());
        }
    }
    let app = window.app_handle();
    let label = format!("{PREFIX}{id}");
    if let Some(w) = app.get_webview_window(&label) {
        w.unminimize().map_err(|e| e.to_string())?;
        w.set_focus().map_err(|e| e.to_string())?;
        if let Some(t) = target {
            w.emit_to(label, "automation-target", t)
                .map_err(|e| e.to_string())?
        }
        return Ok(());
    }
    let initial = serde_json::to_string(&target).map_err(|e| e.to_string())?;
    let w = WebviewWindowBuilder::new(app, label, WebviewUrl::App("automations.html".into()))
        .title("Delight · Automations")
        .decorations(false)
        .inner_size(1180., 760.)
        .min_inner_size(800., 540.)
        .center()
        .initialization_script(format!("window.automationTarget={initial};"))
        .on_navigation(|url| {
            let local = matches!(
                (url.scheme(), url.host_str()),
                ("tauri", Some("localhost")) | ("http" | "https", Some("tauri.localhost"))
            ) && url.port().is_none();
            (local
                || cfg!(debug_assertions)
                    && url.origin().ascii_serialization() == "http://localhost:1420")
                && url.path() == "/automations.html"
        })
        .on_new_window(|_, _| tauri::webview::NewWindowResponse::Deny)
        .build()
        .map_err(|_| "Could not open Automations.")?;
    if owner().ok() != Some(id) {
        let _ = w.destroy();
        return Err("Account changed.".into());
    }
    Ok(())
}

pub(crate) fn close_inactive(app: &tauri::AppHandle) {
    let current = owner().ok();
    for (label, w) in app.webview_windows() {
        if let Some(id) = label.strip_prefix(PREFIX) {
            if Some(id) != current.as_deref() {
                let _ = w.destroy();
            }
        }
    }
}
