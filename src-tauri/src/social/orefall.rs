use super::*;
use serde_json::{json, Value};

#[tauri::command]
pub async fn orefall(player: String, body: Value) -> Value {
    let Ok(id) = Uuid::parse_str(&player) else { return json!({"status":"signed_out"}); };
    #[cfg(windows)]
    if crate::account_purge::pending() { return json!({"status":"signed_out"}); }
    player_task(move || -> Result<Value, String> {
        let player = id.to_string();
        let selected = || active_profile().as_ref() == Some(&player) && selected_player().as_ref() == Some(&player);
        if !selected() || !load_tokens().is_some_and(|t| t.refresh_expires_at > timestamp()) {
            return Ok(json!({"status":"signed_out"}));
        }
        let response = authenticated_request(reqwest::Method::POST, "/orefall", Some(body))?;
        if !selected() { return Err("account changed".into()); }
        let status = match response.status().as_u16() {
            200 => {
                let data: Value = crate::bounded_blocking_json(response, 65536)?;
                return Ok(json!({"status":"ready","data":data}));
            }
            401 | 403 => "signed_out",
            429 => "limited",
            _ => "unavailable",
        };
        Ok(json!({"status":status}))
    }).await.ok().and_then(Result::ok).unwrap_or_else(||json!({"status":"offline"}))
}
