use super::{
    active_profile, authenticated_response, current_tokens, http_client, player_task,
    profile_secret, refresh_rejected_tokens, selected_player, social_endpoint,
};
use serde_json::Value;
use tauri::{Manager, WebviewUrl, WebviewWindow, WebviewWindowBuilder};
use uuid::Uuid;

const PREFIX: &str = "partner-studio-";

fn valid_id(value: &str) -> bool {
    Uuid::parse_str(value).is_ok_and(|id| id.to_string() == value)
}

fn allowed(method: &str, path: &str) -> bool {
    let Some(tail) = path.strip_prefix("/v1/partner/") else {
        return false;
    };
    let parts: Vec<_> = tail.split('/').collect();
    match (method, parts.as_slice()) {
        ("GET", ["session"] | ["capes"] | ["profile"] | ["library"]) => true,
        ("PUT", ["profile"]) | ("POST", ["media"] | ["profile", "publish" | "unpublish"]) => true,
        ("GET", ["media", hash]) => hash.len() == 64
            && hash.bytes().all(|byte| byte.is_ascii_digit() || (b'a'..=b'f').contains(&byte)),
        ("GET" | "PUT", ["capes", id]) => valid_id(id),
        ("POST", ["capes", id, "submit"]) => valid_id(id),
        ("GET" | "POST", ["capes", id, "codes"]) => valid_id(id),
        ("POST", ["capes", id, "codes", code, "revoke"]) => valid_id(id) && valid_id(code),
        _ => false,
    }
}

async fn request(
    player: String,
    method: String,
    path: String,
    body: Option<Value>,
) -> Result<Value, String> {
    if !allowed(&method, &path) {
        return Err("Unknown Partner Studio action.".into());
    }
    player_task(move || {
        if active_profile().as_ref() != Some(&player) || selected_player().as_ref() != Some(&player)
        {
            return Err("The selected Minecraft account changed.".into());
        }
        let name = profile_secret("tokens");
        let tokens = current_tokens()?;
        let client = http_client()?;
        let url = format!("{}{path}", social_endpoint().trim_end_matches("/v1/social"));
        let verb = reqwest::Method::from_bytes(method.as_bytes()).map_err(|_| "Invalid method")?;
        let response = authenticated_response(
            tokens,
            |credentials| {
                let mut call = client
                    .request(verb.clone(), &url)
                    .bearer_auth(&credentials.access_token);
                if let Some(input) = body.as_ref() {
                    call = call.json(input);
                }
                call.send().map_err(|_| {
                    "Could not reach Partner Studio. Check your connection.".to_owned()
                })
            },
            |old| refresh_rejected_tokens(&name, old),
        )?;
        let status = response.status();
        let data: Value = response.json().unwrap_or(Value::Null);
        if active_profile().as_ref() != Some(&player) || selected_player().as_ref() != Some(&player) {
            return Err("The selected Minecraft account changed.".into());
        }
        if status.is_success() && !data.is_null() {
            return Ok(data);
        }
        if status.as_u16() == 403 {
            return Err("Partner Studio access is unavailable for this player.".into());
        }
        Err(data["error"]
            .as_str()
            .unwrap_or("Partner Studio is unavailable.")
            .replace('_', " "))
    })
    .await
    .map_err(|_| "The Partner Studio request was interrupted.")?
}

fn main_account(window: &WebviewWindow, account_id: &str) -> Result<String, String> {
    let id = Uuid::parse_str(account_id)
        .map_err(|_| "Invalid player.")?
        .to_string();
    if window.label() != "main" || selected_player().as_ref() != Some(&id) {
        return Err("The selected Minecraft account changed.".into());
    }
    Ok(id)
}

#[tauri::command]
pub async fn partner_session(window: WebviewWindow, account_id: String) -> Result<Value, String> {
    let id = main_account(&window, &account_id)?;
    request(id, "GET".into(), "/v1/partner/session".into(), None).await
}

#[tauri::command]
pub async fn open_partner_studio(window: WebviewWindow, account_id: String) -> Result<(), String> {
    let id = main_account(&window, &account_id)?;
    let session = request(id.clone(), "GET".into(), "/v1/partner/session".into(), None).await?;
    if session["canOpenStudio"] != true || main_account(&window, &id).is_err() {
        return Err("Partner Studio access is unavailable for this player.".into());
    }
    let app = window.app_handle();
    let label = format!("{PREFIX}{id}");
    if let Some(existing) = app.get_webview_window(&label) {
        existing.unminimize().map_err(|e| e.to_string())?;
        return existing.set_focus().map_err(|e| e.to_string());
    }
    let launcher = app
        .config()
        .app
        .windows
        .iter()
        .find(|config| config.label == window.label())
        .ok_or("Could not read the launcher window dimensions.")?;
    let studio = WebviewWindowBuilder::new(
        app,
        label,
        WebviewUrl::App("partner-studio/index.html".into()),
    )
    .title("Delight · Partner Studio")
    .inner_size(launcher.width, launcher.height)
    .min_inner_size(800.0, 600.0)
    .resizable(true)
    .decorations(true)
    .center()
    .on_navigation(|url| {
        let local = matches!(url.host_str(), Some("tauri.localhost" | "localhost"))
            && (url.scheme() == "tauri"
                || url.host_str() == Some("tauri.localhost")
                || (cfg!(debug_assertions) && url.port() == Some(1420)));
        local && url.path() == "/partner-studio/index.html"
    })
    .on_new_window(|_, _| tauri::webview::NewWindowResponse::Deny)
    .build()
    .map_err(|_| "Could not open Partner Studio.")?;
    if selected_player().as_ref() != Some(&id) {
        let _ = studio.destroy();
        return Err("Account changed.".into());
    }
    Ok(())
}

#[tauri::command]
pub fn close_inactive_partner_windows(window: WebviewWindow) {
    if window.label() != "main" {
        return;
    }
    let player = selected_player();
    for (label, studio) in window.app_handle().webview_windows() {
        if let Some(id) = label.strip_prefix(PREFIX) {
            if player.as_deref() != Some(id) {
                let _ = studio.destroy();
            }
        }
    }
}

#[tauri::command]
pub async fn partner_request(
    window: WebviewWindow,
    method: String,
    path: String,
    body: Option<Value>,
) -> Result<Value, String> {
    let player = window
        .label()
        .strip_prefix(PREFIX)
        .filter(|id| valid_id(id))
        .ok_or("Open Partner Studio from Accounts.")?;
    if method == "GET" && path == "/v1/partner/skin" {
        let current = || selected_player().as_deref() == Some(player);
        if !current() { return Err("The selected Minecraft account changed.".into()); }
        let texture = crate::get_minecraft_skin(player.to_owned()).await?;
        if !current() { return Err("The selected Minecraft account changed.".into()); }
        return Ok(serde_json::json!({ "texture": texture }));
    }
    request(player.to_owned(), method, path, body).await
}

type Invocation = tauri::ipc::Invoke<tauri::Wry>;

/// Read only the invoking preview window's lifecycle. No window identifier comes from JS.
#[tauri::command]
pub fn character_preview_minimized(window: WebviewWindow) -> Result<bool, String> {
    let label = window.label();
    if label != "main" && !label.strip_prefix(PREFIX).is_some_and(valid_id) {
        return Err("This window has no character preview.".into());
    }
    window.is_minimized().map_err(|err| err.to_string())
}

pub fn restrict_commands(
    commands: impl Fn(Invocation) -> bool + Send + Sync + 'static,
) -> impl Fn(Invocation) -> bool + Send + Sync + 'static {
    move |invoke| {
        if invoke.message.webview_ref().label().starts_with(PREFIX)
            && !matches!(invoke.message.command(), "partner_request" | "character_preview_minimized")
        {
            invoke
                .resolver
                .reject("This command is unavailable in Partner Studio.");
            return true;
        }
        commands(invoke)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn window_can_only_call_partner_routes() {
        let id = "033eae38-cdc8-432b-954b-77b59edd72e5";
        assert!(allowed("GET", "/v1/partner/session"));
        assert!(allowed("POST", "/v1/partner/profile/publish"));
        assert!(allowed("GET", &format!("/v1/partner/media/{}", "af".repeat(32))));
        assert!(!allowed("GET", &format!("/v1/partner/media/{id}")));
        assert!(!allowed("GET", &format!("/v1/partner/media/{}", "g".repeat(64))));
        assert!(!allowed("PUT", "/v1/partner/library"));
        assert!(allowed("PUT", &format!("/v1/partner/capes/{id}")));
        assert!(!allowed("POST", "/v1/owner/content/entries"));
        assert!(!allowed("POST", &format!("/v1/partner/capes/{id}/approve")));
        assert!(!allowed("GET", "/v1/partner/capes/../session"));
    }
}
