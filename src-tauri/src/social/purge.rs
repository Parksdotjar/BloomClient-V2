use super::{
    http_client, load_tokens, player_task, selected_player, social_endpoint, timestamp,
    PLAYER_PROOF_IO, SOCIAL_API,
};
use serde_json::{json, Value};

pub(crate) enum Response {
    Deleted,
    WebsiteApproval,
}
const UNCONFIRMED: &str =
    "The deletion service could not confirm the request. Retry to check it safely.";

fn outcome(response: reqwest::blocking::Response) -> Result<Response, String> {
    let status = response.status().as_u16();
    let value = crate::bounded_blocking_json(response, 8192).unwrap_or(Value::Null);
    match status {
        200 if value["purged"] == true => Ok(Response::Deleted),
        409 if value["error"] == "website_confirmation_required" => Ok(Response::WebsiteApproval),
        _ => Err(format!("Delight could not confirm account deletion (HTTP {status}). Your local files are still here.")),
    }
}

pub(crate) async fn request(player: String, key: String) -> Result<Response, String> {
    let selected = player.clone();
    let receipt = key.clone();
    let existing = player_task(move || {
        if selected_player().as_ref() != Some(&selected) {
            return Err("The selected account changed.".into());
        }
        let Some(tokens) = load_tokens().filter(|t| t.access_expires_at > timestamp() + 5000)
        else {
            return Ok(None);
        };
        let response = http_client()?
            .post(format!("{}/me/purge", social_endpoint()))
            .bearer_auth(tokens.access_token)
            .json(&json!({"player":selected,"confirmation":"PURGE","requestKey":receipt}))
            .send()
            .map_err(|_| UNCONFIRMED)?;
        if matches!(response.status().as_u16(), 401 | 403) {
            return Ok(None);
        }
        outcome(response).map(Some)
    })
    .await
    .map_err(|_| UNCONFIRMED)??;
    if let Some(response) = existing {
        return Ok(response);
    }

    // A Minecraft owner can erase their account even on a new computer that
    // has never been paired with encrypted Friends. This proof authorizes only
    // this one receipt; it never exchanges for a launcher or messaging session.
    let _proof = PLAYER_PROOF_IO.lock().await;
    let stored = crate::saved_session().ok_or("Sign in to Minecraft to remove this account.")?;
    if !crate::microsoft_auth::same_uuid(&stored.uuid, &player) {
        return Err("The selected account changed.".into());
    }
    let session = crate::launch_session(&stored).await?;
    if !crate::microsoft_auth::same_uuid(&session.uuid, &player) {
        return Err("The selected account changed.".into());
    }
    player_task(move || {
        if selected_player().as_ref() != Some(&player) {
            return Err("The selected account changed.".into());
        }
        let client = http_client()?;
        let url = format!("{}/me/purge", social_endpoint());
        let challenge = client
            .post(format!("{url}/challenge"))
            .json(&json!({"player":player,"confirmation":"PURGE","requestKey":key}))
            .send()
            .map_err(|_| UNCONFIRMED)?;
        if !challenge.status().is_success() {
            return Err(format!(
                "Delight could not verify this player (HTTP {}).",
                challenge.status().as_u16()
            ));
        }
        let challenge: Value = crate::bounded_blocking_json(challenge, 8192)?;
        let server_id = challenge["serverId"]
            .as_str()
            .ok_or("Invalid deletion challenge.")?;
        crate::join_minecraft_challenge_blocking(&session, server_id)?;
        if selected_player().as_ref() != Some(&player) {
            return Err("The selected account changed.".into());
        }
        outcome(
            client
                .post(url)
                .json(&json!({"player":player,"profileName":session.username,
            "confirmation":"PURGE","requestKey":key,"serverId":server_id}))
                .send()
                .map_err(|_| UNCONFIRMED)?,
        )
    })
    .await
    .map_err(|_| UNCONFIRMED)?
}

// Recovery must work even after the backend has erased every session and the
// user's ID. Only the private one-time receipt goes to this fixed origin.
#[derive(serde::Deserialize, Default)]
pub(crate) struct Status {
    pub purged: bool,
    #[serde(default)]
    pub pending: bool,
}
pub(crate) fn status(key: &str) -> Result<Status, String> {
    receipt("status", key)
}
pub(crate) fn cancel(key: &str) -> Result<Status, String> {
    receipt("cancel", key)
}
fn receipt(action: &str, key: &str) -> Result<Status, String> {
    let response = http_client()?
        .post(format!("{SOCIAL_API}/purge/{action}"))
        .json(&json!({"requestKey":key}))
        .send()
        .map_err(|_| "Could not check your deletion receipt. Check your connection and retry.")?;
    if action == "cancel" && response.status().as_u16() == 409 {
        return Err("Deletion has already started. Retry removal to finish.".into());
    }
    if response.status().as_u16() != 200 {
        return Err(format!(
            "The deletion service is unavailable (HTTP {}).",
            response.status().as_u16()
        ));
    }
    response
        .json::<Status>()
        .map_err(|_| "The service returned an invalid deletion receipt.".into())
}
