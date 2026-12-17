use super::{
    active_profile, authenticated_response, current_tokens, http_client, player_task,
    profile_secret, refresh_rejected_tokens, selected_player, social_endpoint,
};
use serde_json::Value;
use tauri::{Manager, WebviewUrl, WebviewWindow, WebviewWindowBuilder};
use uuid::Uuid;

const PREFIX: &str = "partner-studio-";

fn matches_player(session: &Value, selected: &str) -> bool {
    session["uuid"].as_str().and_then(|id| Uuid::parse_str(id).ok())
        .is_some_and(|id| id.to_string() == selected)
}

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

// Keep this short-lived, partner-only credential in native memory. It cannot
// enroll a device, read messages, or authenticate a general social request.
static STUDIO_GRANT: tokio::sync::Mutex<Option<(String,String,std::time::Instant)>> =
    tokio::sync::Mutex::const_new(None);

async fn studio_grant(player: &str) -> Result<String,String> {
    let mut grant=STUDIO_GRANT.lock().await;
    if let Some((owner,token,issued))=grant.as_ref() {
        if owner==player && issued.elapsed().as_secs()<540 { return Ok(token.clone()); }
    }
    let data=super::verified_panel(player.to_owned(),"studio").await?;
    let token=data["token"].as_str().filter(|s|s.starts_with("studio_")).ok_or("Could not verify Studio access.")?.to_owned();
    *grant=Some((player.to_owned(),token.clone(),std::time::Instant::now()));
    Ok(token)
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
    let expected=player.clone();
    let tokens=player_task(move || {
        if active_profile().as_ref()!=Some(&expected) {return Err("Minecraft account changed.".into());}
        Ok(current_tokens().ok())
    }).await.map_err(|e|e.to_string())??;
    let limited=if tokens.is_none() { Some(studio_grant(&player).await?) } else { None };
    player_task(move || {
        if active_profile().as_ref() != Some(&player) || selected_player().as_ref() != Some(&player)
        {
            return Err("The selected Minecraft account changed.".into());
        }
        let name = profile_secret("tokens");
        let client = http_client()?;
        let url = format!("{}{path}", social_endpoint().trim_end_matches("/v1/social"));
        let verb = reqwest::Method::from_bytes(method.as_bytes()).map_err(|_| "Invalid method")?;
        let send = |token: &str| {
                let mut call = client
                    .request(verb.clone(), &url)
                    .bearer_auth(token);
                if let Some(input) = body.as_ref() {
                    call = call.json(input);
                }
                call.send().map_err(|_| {
                    "Could not reach Partner Studio. Check your connection.".to_owned()
                })
        };
        let response = match tokens {
            Some(tokens) => authenticated_response(tokens, |c| send(&c.access_token), |old| refresh_rejected_tokens(&name, old))?,
            None => send(limited.as_deref().ok_or("Missing Studio grant.")?)?,
        };
        let status = response.status();
        let data: Value = response.json().unwrap_or(Value::Null);
        if active_profile().as_ref() != Some(&player) || selected_player().as_ref() != Some(&player) {
            return Err("The selected Minecraft account changed.".into());
        }
        if status.is_success() && path == "/v1/partner/session" && !matches_player(&data, &player) {
            return Err("Could not verify the selected Minecraft player. Try again.".into());
        }
        if status.is_success() && !data.is_null() {
            return Ok(data);
        }
        if status.as_u16() == 401 && limited.is_some() {
            let mut grant=STUDIO_GRANT.blocking_lock();
            if grant.as_ref().map(|(_,token,_)|token)==limited.as_ref() { *grant=None; }
            return Err("Studio access expired. Try again to verify your player.".into());
        }
        if status.as_u16() == 401 {
            return Err("Sign in to Delight again to open Partner Studio.".into());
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
    main_account(&window, &id)?;
    if session["role"] != "Partner" || session["canOpenStudio"] != true {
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
    .decorations(false)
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
    crate::automations::window::close_inactive(window.app_handle());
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

#[tauri::command]
pub fn studio_window_action(window: WebviewWindow, action: String) -> Result<bool, String> {
    if !window.label().strip_prefix(PREFIX).is_some_and(valid_id) && !window.label().starts_with(crate::automations::window::PREFIX) {
        return Err("This action requires a Partner Studio window.".into());
    }
    let maximized = || window.is_maximized().map_err(|err| err.to_string());
    match action.as_str() {
        "isMaximized" => return maximized(),
        "toggleMaximize" if maximized()? => window.unmaximize(),
        "toggleMaximize" => window.maximize(),
        "drag" => window.start_dragging(),
        "minimize" => window.minimize(),
        "close" => window.close(),
        _ => return Err("Unknown Studio window action.".into()),
    }
    .map_err(|err| err.to_string())?;
    Ok(false)
}

pub fn restrict_commands(
    commands: impl Fn(Invocation) -> bool + Send + Sync + 'static,
) -> impl Fn(Invocation) -> bool + Send + Sync + 'static {
    move |invoke| {
        #[cfg(windows)]
        if crate::account_purge::pending() && matches!(invoke.message.command(),
            "save_client_cache_settings" | "init_onboarding_storage" | "save_instance" |
            "create_alula_instance" | "duplicate_instance" | "install_followed_pack" |
            "create_workspace_working_copy" | "import_modpack_share" | "import_pack_channel" |
            "join_pack_as_editor" | "import_featured_modpack" | "import_fabric_modpack" |
            "import_modrinth_modpack" | "launch_minecraft" | "apply_minecraft_mod_update" |
            "sign_out_minecraft" | "complete_microsoft_login" | "reserve_launcher_update") {
            invoke.resolver.reject("Finish or cancel account removal before changing this installation.");
            return true;
        }
        if invoke.message.webview_ref().label().starts_with(crate::automations::window::PREFIX)
            && !matches!(invoke.message.command(), "automation" | "studio_window_action")
        {
            invoke.resolver.reject("This command is unavailable in Automations.");
            return true;
        }
        if invoke.message.webview_ref().label().starts_with(PREFIX)
            && !matches!(invoke.message.command(), "partner_request" | "character_preview_minimized" | "studio_window_action")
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
    fn session_must_belong_to_the_selected_minecraft_player() {
        let id = "033eae38-cdc8-432b-954b-77b59edd72e5";
        assert!(matches_player(&serde_json::json!({"uuid": id.replace('-', "")}), id));
        assert!(!matches_player(&serde_json::json!({"canOpenStudio": true}), id));
        assert!(!matches_player(&serde_json::json!({"uuid": Uuid::nil()}), id));
    }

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
