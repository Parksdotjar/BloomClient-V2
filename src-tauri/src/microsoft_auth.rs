//! First-party public-client device authorization. No endpoint, application ID,
//! polling secret or token is supplied by the webview.
use super::{launch_cache, MinecraftSession};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::sync::{Mutex, OnceLock};
use std::time::{Duration, Instant};
use tokio::sync::watch;

pub(super) const DELIGHT_CLIENT_ID: &str = "d50dc167-73fd-46d8-b9e0-b130f88892ae";
pub(super) const PRISM_CLIENT_ID: &str = "c36a9fb6-4f2a-41ff-90bd-ae7cc92031eb";
const SCOPE: &str = "XboxLive.signin offline_access";
// Personal-account codes from /consumers use Microsoft's consumer link page.
// Do not substitute the organizational device-login page or open arbitrary URLs.
const VERIFICATION_URI: &str = "https://www.microsoft.com/link";
// Enable only after affirmative authorization is documented. This never permits
// legacy authorization or fallback; it controls existing-token refresh alone.
const LEGACY_REFRESH_AUTHORIZED: bool = false;
pub(super) const RECONNECT: &str = "Reconnect your Microsoft account. Delight Client now uses its own Microsoft authentication application. Your instances, settings, and account preferences will remain unchanged.";
const CANCELLED: &str = "Microsoft sign-in was cancelled. Your saved accounts are unchanged.";
const NETWORK: &str = "Authentication could not reach Microsoft or Minecraft. Check your connection and try again; your saved account has been kept.";

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub(super) enum AuthProvider {
    LegacyPrism,
    DelightV1,
    Unknown,
}

pub(super) fn provider(session: &MinecraftSession) -> Result<AuthProvider, String> {
    let inferred = match session.client_id.as_str() {
        PRISM_CLIENT_ID => AuthProvider::LegacyPrism,
        DELIGHT_CLIENT_ID => AuthProvider::DelightV1,
        _ => AuthProvider::Unknown,
    };
    if session.auth_provider.is_some_and(|saved| saved != inferred) {
        return Err("The saved authentication provider is inconsistent. Reconnect your Microsoft account; existing credentials have been kept.".into());
    }
    Ok(inferred)
}

fn refresh_client_id(
    session: &MinecraftSession,
    legacy_authorized: bool,
) -> Result<&'static str, String> {
    match provider(session)? {
        AuthProvider::DelightV1 => Ok(DELIGHT_CLIENT_ID),
        AuthProvider::LegacyPrism if legacy_authorized => Ok(PRISM_CLIENT_ID),
        _ => Err(RECONNECT.into()),
    }
}

pub(super) fn same_uuid(left: &str, right: &str) -> bool {
    match (uuid::Uuid::parse_str(left), uuid::Uuid::parse_str(right)) {
        (Ok(a), Ok(b)) => a == b,
        _ => false,
    }
}

pub(super) fn redact_game_credentials(line: &str, session: &MinecraftSession) -> String {
    let mut safe = line.to_owned();
    for secret in [&session.access_token, &session.refresh_token] {
        if !secret.is_empty() {
            safe = safe.replace(secret, "[redacted credential]");
        }
    }
    safe
}

pub(super) fn reconnect_required(session: &MinecraftSession) -> bool {
    session.expires_at != 0
        && session.expires_at <= launch_cache::now()
        && (session.refresh_token.is_empty()
            || refresh_client_id(session, LEGACY_REFRESH_AUTHORIZED).is_err())
}

struct Endpoints {
    device: String,
    token: String,
    xbox: String,
    xsts: String,
    minecraft: String,
    entitlements: String,
    profile: String,
}
impl Default for Endpoints {
    fn default() -> Self {
        Self {
            device: "https://login.microsoftonline.com/consumers/oauth2/v2.0/devicecode".into(),
            token: "https://login.microsoftonline.com/consumers/oauth2/v2.0/token".into(),
            xbox: "https://user.auth.xboxlive.com/user/authenticate".into(),
            xsts: "https://xsts.auth.xboxlive.com/xsts/authorize".into(),
            minecraft: "https://api.minecraftservices.com/authentication/login_with_xbox".into(),
            entitlements: "https://api.minecraftservices.com/entitlements/mcstore".into(),
            profile: "https://api.minecraftservices.com/minecraft/profile".into(),
        }
    }
}

fn client() -> Result<reqwest::Client, String> {
    reqwest::Client::builder()
        .https_only(true)
        .redirect(reqwest::redirect::Policy::none())
        .timeout(Duration::from_secs(25))
        .connect_timeout(Duration::from_secs(10))
        .build()
        .map_err(|_| "Secure authentication could not be initialized.".into())
}

#[derive(Clone, Copy)]
enum Service {
    Microsoft,
    Refresh,
    Xbox,
    Xsts,
    Minecraft,
    Entitlements,
    Profile,
}

fn failure(status: u16, body: &Value, service: Service) -> String {
    // Never return provider descriptions, response bodies, URLs, tokens or
    // transport errors. Only allowlisted classifications reach UI/crash logs.
    let code = body["error"].as_str().unwrap_or("");
    let azure_codes = body["error_codes"].as_array();
    let azure = |wanted: u64| {
        azure_codes.is_some_and(|codes| codes.iter().any(|code| code.as_u64() == Some(wanted)))
    };
    if status == 429 {
        return "Authentication is rate limited. Wait a moment and try again.".into();
    }
    if status >= 500 {
        return "The authentication service is temporarily unavailable. Your account has been kept; try again later.".into();
    }
    if matches!(service, Service::Microsoft | Service::Refresh) {
        if azure(70002) {
            return "Delight's Microsoft app must allow public client flows. Enable that setting in Azure Authentication and retry.".into();
        }
        if azure(50011) {
            return "The Microsoft app redirect configuration does not match this request. Check the Delight desktop app configuration.".into();
        }
        if azure(700016) {
            return "Microsoft could not find the Delight desktop application. Verify its registered application ID.".into();
        }
        if azure(50020) || azure(50194) {
            return "Use a personal Microsoft account. The Delight app must support personal Microsoft accounts.".into();
        }
        return match code {
            "access_denied" | "authorization_declined" => CANCELLED,
            "expired_token" | "code_expired" => "The Microsoft sign-in code expired. Request a new code.",
            "invalid_grant" | "interaction_required" | "consent_required" if matches!(service, Service::Refresh) => RECONNECT,
            "invalid_grant" => "The Microsoft authorization expired or was revoked. Request a new code.",
            "invalid_client" | "unauthorized_client" => "Microsoft rejected the Delight application configuration. Verify its application ID, personal-account support and public client flows.",
            "invalid_scope" => "Microsoft rejected the Minecraft sign-in permissions. Check the Delight app configuration.",
            _ => "Microsoft sign-in failed. Try again; your saved accounts are unchanged.",
        }.into();
    }
    match service {
        Service::Xbox => "Xbox Live could not sign in this account. Check that your personal Microsoft account has an Xbox profile and try again.",
        Service::Xsts => match body["XErr"].as_u64() {
            Some(2148916233) => "This Microsoft account needs an Xbox profile. Set it up on Xbox's website, then try again.",
            Some(2148916235..=2148916238) => "Xbox requires account, age or family settings to be completed before this account can sign in.",
            _ => "Xbox security did not authorize this account. Check Xbox account and family settings, then try again.",
        },
        Service::Minecraft | Service::Entitlements | Service::Profile if status == 403 => "Minecraft denied API access. Verify that the Delight desktop application ID is approved by Mojang; this does not mean you lack Minecraft ownership.",
        Service::Profile if status == 404 => "No Minecraft Java profile was found. Complete Java profile setup for this Microsoft account, then try again.",
        Service::Minecraft => "Minecraft could not authorize the Xbox session. Verify the Delight application's Minecraft API approval and try again.",
        Service::Entitlements => "Minecraft ownership could not be verified. Try again; your saved account has been kept.",
        Service::Profile => "Minecraft could not validate this profile. Try again; your saved account has been kept.",
        _ => "Authentication failed. Your saved account has been kept.",
    }.into()
}

async fn body(mut response: reqwest::Response) -> Result<(u16, Value), String> {
    const MAX: usize = 256 * 1024;
    let status = response.status().as_u16();
    if response
        .content_length()
        .is_some_and(|size| size > MAX as u64)
    {
        return Err("Authentication response exceeded the safe size limit.".into());
    }
    let mut bytes = Vec::new();
    while let Some(chunk) = response.chunk().await.map_err(|_| NETWORK)? {
        if chunk.len() > MAX - bytes.len() {
            return Err("Authentication response exceeded the safe size limit.".into());
        }
        bytes.extend_from_slice(&chunk);
    }
    // Non-JSON errors are classified by status, never reflected to the user.
    let value = serde_json::from_slice(&bytes).unwrap_or(Value::Null);
    Ok((status, value))
}

async fn response(response: reqwest::Response, service: Service) -> Result<Value, String> {
    let (status, value) = body(response).await?;
    if !(200..300).contains(&status) {
        return Err(failure(status, &value, service));
    }
    if !value.is_object() {
        return Err("The authentication service returned an invalid response.".into());
    }
    Ok(value)
}

fn token(value: &Value, field: &str) -> Result<String, String> {
    value[field]
        .as_str()
        .filter(|token| !token.is_empty() && token.len() <= 38400)
        .map(str::to_owned)
        .ok_or_else(|| "The authentication service did not return a valid credential.".into())
}

async fn pipeline(
    client: &reqwest::Client,
    endpoints: &Endpoints,
    client_id: &str,
    access: &str,
    refresh: String,
) -> Result<MinecraftSession, String> {
    let xbl = response(client.post(&endpoints.xbox).json(&json!({"Properties":{"AuthMethod":"RPS","SiteName":"user.auth.xboxlive.com","RpsTicket":format!("d={access}")},"RelyingParty":"http://auth.xboxlive.com","TokenType":"JWT"})).send().await.map_err(|_| NETWORK)?, Service::Xbox).await?;
    let xbl_token = token(&xbl, "Token")?;
    let xsts = response(client.post(&endpoints.xsts).json(&json!({"Properties":{"SandboxId":"RETAIL","UserTokens":[xbl_token]},"RelyingParty":"rp://api.minecraftservices.com/","TokenType":"JWT"})).send().await.map_err(|_| NETWORK)?, Service::Xsts).await?;
    let identity = xsts["DisplayClaims"]["xui"][0]["uhs"]
        .as_str()
        .filter(|v| !v.is_empty() && v.len() < 128)
        .ok_or("Xbox did not return a valid identity.")?;
    let xsts_token = token(&xsts, "Token")?;
    let minecraft = response(
        client
            .post(&endpoints.minecraft)
            .json(&json!({"identityToken":format!("XBL3.0 x={identity};{xsts_token}")}))
            .send()
            .await
            .map_err(|_| NETWORK)?,
        Service::Minecraft,
    )
    .await?;
    let access_token = token(&minecraft, "access_token")?;
    let entitlements = response(
        client
            .get(&endpoints.entitlements)
            .bearer_auth(&access_token)
            .send()
            .await
            .map_err(|_| NETWORK)?,
        Service::Entitlements,
    )
    .await?;
    let items = entitlements["items"]
        .as_array()
        .ok_or("Minecraft returned invalid ownership information.")?;
    if !items.iter().any(|item| {
        matches!(
            item["name"].as_str(),
            Some("game_minecraft" | "product_minecraft")
        )
    }) {
        return Err("This Microsoft account has no Minecraft Java entitlement. Check that you chose the account that owns Java Edition or has an active eligible subscription.".into());
    }
    let profile = response(
        client
            .get(&endpoints.profile)
            .bearer_auth(&access_token)
            .send()
            .await
            .map_err(|_| NETWORK)?,
        Service::Profile,
    )
    .await?;
    let uuid = uuid::Uuid::parse_str(profile["id"].as_str().unwrap_or(""))
        .map_err(|_| "Minecraft did not return a valid profile identity.")?
        .simple()
        .to_string();
    let username = profile["name"]
        .as_str()
        .filter(|name| {
            !name.is_empty()
                && name.len() <= 16
                && name.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'_')
        })
        .ok_or("Minecraft did not return a valid profile name.")?
        .to_owned();
    let mut session = MinecraftSession {
        username,
        uuid,
        access_token,
        refresh_token: refresh,
        client_id: client_id.into(),
        expires_at: minecraft["expires_in"]
            .as_u64()
            .filter(|seconds| *seconds > 0 && *seconds <= 86400)
            .map(|seconds| launch_cache::now().saturating_add(seconds))
            .unwrap_or(0),
        auth_provider: None,
        credential_revision: None,
    };
    session.auth_provider = Some(provider(&session)?);
    Ok(session)
}

static REFRESH_LOCK: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());

pub(super) async fn refresh(session: &MinecraftSession) -> Result<MinecraftSession, String> {
    let _refresh = REFRESH_LOCK.lock().await;
    let current = super::load_account_session(&session.uuid)
        .ok_or("This saved account is unavailable. It has not been removed.")?;
    // A concurrent refresh/reconnect won. Never send its predecessor again.
    if (current.credential_revision != session.credential_revision
        || current.refresh_token != session.refresh_token)
        && launch_cache::fresh_session(current.expires_at, launch_cache::now())
    {
        return Ok(current);
    }
    let client = client()?;
    let mut next = exchange_refresh(
        &client,
        &Endpoints::default(),
        &current,
        LEGACY_REFRESH_AUTHORIZED,
    )
    .await?;
    next.uuid = current.uuid;
    next.credential_revision = current.credential_revision;
    super::save_account_session(&next, false)?;
    super::load_account_session(&next.uuid)
        .ok_or_else(|| "The refreshed account could not be read from secure storage.".into())
}

async fn exchange_refresh(
    client: &reqwest::Client,
    endpoints: &Endpoints,
    session: &MinecraftSession,
    legacy_authorized: bool,
) -> Result<MinecraftSession, String> {
    let client_id = refresh_client_id(session, legacy_authorized)?;
    if session.refresh_token.is_empty() {
        return Err(RECONNECT.into());
    }
    let tokens = response(
        client
            .post(&endpoints.token)
            .form(&[
                ("client_id", client_id),
                ("grant_type", "refresh_token"),
                ("refresh_token", session.refresh_token.as_str()),
                ("scope", SCOPE),
            ])
            .send()
            .await
            .map_err(|_| NETWORK)?,
        Service::Refresh,
    )
    .await?;
    let access = token(&tokens, "access_token")?;
    let next_refresh = if tokens.get("refresh_token").is_some() {
        token(&tokens, "refresh_token")?
    } else {
        session.refresh_token.clone()
    };
    let next = pipeline(client, endpoints, client_id, &access, next_refresh).await?;
    if !same_uuid(&next.uuid, &session.uuid) {
        return Err("Microsoft returned a different Minecraft account. The original account has been kept; reconnect explicitly.".into());
    }
    Ok(next)
}

pub(super) async fn launch(session: &MinecraftSession) -> Result<MinecraftSession, String> {
    let client = client()?;
    match reusable_session(&client, &Endpoints::default(), session).await? {
        Some(session) => Ok(session),
        None => refresh(session).await,
    }
}

async fn reusable_session(
    client: &reqwest::Client,
    endpoints: &Endpoints,
    session: &MinecraftSession,
) -> Result<Option<MinecraftSession>, String> {
    // A migration never refreshes a still-valid token just to change provider.
    if launch_cache::fresh_session(session.expires_at, launch_cache::now()) {
        return Ok(Some(session.clone()));
    }
    if session.expires_at != 0 {
        return Ok(None);
    }
    // Old versions did not save expiry. Ask Minecraft before discarding a token
    // that may still be valid. Do not infer expiry from unverified JWT contents.
    let raw = client
        .get(&endpoints.profile)
        .bearer_auth(&session.access_token)
        .send()
        .await
        .map_err(|_| NETWORK)?;
    if raw.status() == reqwest::StatusCode::UNAUTHORIZED {
        return Ok(None);
    }
    let profile = response(raw, Service::Profile).await?;
    if !same_uuid(profile["id"].as_str().unwrap_or(""), &session.uuid) {
        return Err(
            "Minecraft returned a different profile. Reconnect your Microsoft account.".into(),
        );
    }
    let mut next = session.clone();
    if let Some(name) = profile["name"].as_str().filter(|name| name.len() <= 16) {
        next.username = name.into();
    }
    Ok(Some(next))
}

struct Pending {
    id: String,
    device_code: Option<String>,
    interval: u64,
    deadline: Instant,
    polling: bool,
    cancel: watch::Sender<bool>,
}
fn pending() -> &'static Mutex<Option<Pending>> {
    static STATE: OnceLock<Mutex<Option<Pending>>> = OnceLock::new();
    STATE.get_or_init(|| Mutex::new(None))
}
struct AttemptGuard {
    id: String,
    armed: bool,
}
impl Drop for AttemptGuard {
    fn drop(&mut self) {
        if self.armed {
            if let Ok(mut state) = pending().lock() {
                if state.as_ref().is_some_and(|state| state.id == self.id) {
                    *state = None;
                }
            }
        }
    }
}

#[derive(Serialize)]
pub(super) struct DeviceCode {
    attempt_id: String,
    user_code: String,
    verification_uri: &'static str,
}

fn validate_verification_uri(value: &Value) -> Result<(), String> {
    if value["verification_uri"].as_str() == Some(VERIFICATION_URI) {
        Ok(())
    } else {
        Err("Microsoft returned an unsupported verification page. Your saved accounts are unchanged.".into())
    }
}

#[tauri::command]
pub(super) async fn request_microsoft_device_code() -> Result<DeviceCode, String> {
    let id = uuid::Uuid::new_v4().to_string();
    {
        let mut state = pending()
            .lock()
            .map_err(|_| "Microsoft sign-in is unavailable.")?;
        if state
            .as_ref()
            .is_some_and(|state| state.deadline > Instant::now())
        {
            return Err("A Microsoft sign-in is already in progress. Close it before requesting another code.".into());
        }
        if let Some(old) = state.take() {
            let _ = old.cancel.send(true);
        }
        let (cancel, _) = watch::channel(false);
        *state = Some(Pending {
            id: id.clone(),
            device_code: None,
            interval: 5,
            deadline: Instant::now() + Duration::from_secs(60),
            polling: false,
            cancel,
        });
    }
    let mut guard = AttemptGuard {
        id: id.clone(),
        armed: true,
    };
    let client = client()?;
    let value = response(
        client
            .post(&Endpoints::default().device)
            .form(&[("client_id", DELIGHT_CLIENT_ID), ("scope", SCOPE)])
            .send()
            .await
            .map_err(|_| NETWORK)?,
        Service::Microsoft,
    )
    .await?;
    validate_verification_uri(&value)?;
    let device_code = token(&value, "device_code")?;
    let user_code = value["user_code"]
        .as_str()
        .filter(|code| {
            !code.is_empty()
                && code.len() <= 32
                && code.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-')
        })
        .ok_or("Microsoft returned an invalid display code.")?
        .to_owned();
    let expires = value["expires_in"]
        .as_u64()
        .filter(|seconds| *seconds > 0 && *seconds <= 900)
        .ok_or("Microsoft returned an invalid code lifetime.")?;
    let interval = value["interval"].as_u64().unwrap_or(5).clamp(5, 60);
    {
        let mut state = pending()
            .lock()
            .map_err(|_| "Microsoft sign-in is unavailable.")?;
        let state = state
            .as_mut()
            .filter(|state| state.id == id)
            .ok_or(CANCELLED)?;
        state.device_code = Some(device_code);
        state.interval = interval;
        state.deadline = Instant::now() + Duration::from_secs(expires);
    }
    // Prepared state expires even if the caller never begins polling; bounded
    // to one attempt and replaced only after expiry or explicit cancellation.
    guard.armed = false;
    Ok(DeviceCode {
        attempt_id: id,
        user_code,
        verification_uri: VERIFICATION_URI,
    })
}

pub(super) fn cancel_pending_login() -> Result<(), String> {
    let mut state = pending()
        .lock()
        .map_err(|_| "Microsoft sign-in is unavailable.")?;
    if let Some(old) = state.take() {
        let _ = old.cancel.send(true);
    }
    Ok(())
}

#[tauri::command]
pub(super) fn cancel_microsoft_login(attempt_id: String) -> Result<(), String> {
    let mut state = pending()
        .lock()
        .map_err(|_| "Microsoft sign-in is unavailable.")?;
    if state.as_ref().is_some_and(|state| state.id == attempt_id) {
        if let Some(old) = state.take() {
            let _ = old.cancel.send(true);
        }
    }
    Ok(())
}

async fn poll(
    client: &reqwest::Client,
    endpoints: &Endpoints,
    device_code: &str,
    mut interval: u64,
) -> Result<MinecraftSession, String> {
    loop {
        tokio::time::sleep(Duration::from_secs(interval)).await;
        let (status, value) = body(
            client
                .post(&endpoints.token)
                .form(&[
                    ("client_id", DELIGHT_CLIENT_ID),
                    ("grant_type", "urn:ietf:params:oauth:grant-type:device_code"),
                    ("device_code", device_code),
                ])
                .send()
                .await
                .map_err(|_| NETWORK)?,
        )
        .await?;
        if (200..300).contains(&status) {
            let access = token(&value, "access_token")?;
            let refresh = token(&value, "refresh_token")?;
            return pipeline(client, endpoints, DELIGHT_CLIENT_ID, &access, refresh).await;
        }
        match value["error"].as_str() {
            Some("authorization_pending") => {}
            Some("slow_down") => interval = interval.saturating_add(5).min(60),
            _ => return Err(failure(status, &value, Service::Microsoft)),
        }
    }
}

#[tauri::command]
pub(super) async fn complete_microsoft_login(
    state: tauri::State<'_, super::LauncherState>,
    attempt_id: String,
) -> Result<Value, String> {
    let (device_code, interval, deadline, mut cancelled) = {
        let mut state = pending()
            .lock()
            .map_err(|_| "Microsoft sign-in is unavailable.")?;
        let state = state
            .as_mut()
            .filter(|state| state.id == attempt_id)
            .ok_or(CANCELLED)?;
        if state.polling {
            return Err("This Microsoft sign-in is already being completed.".into());
        }
        let code = state
            .device_code
            .as_ref()
            .ok_or("The Microsoft sign-in code is not ready.")?
            .clone();
        state.polling = true;
        (
            code,
            state.interval,
            state.deadline,
            state.cancel.subscribe(),
        )
    };
    let _guard = AttemptGuard {
        id: attempt_id.clone(),
        armed: true,
    };
    let client = client()?;
    let endpoints = Endpoints::default();
    let result = tokio::select! {
        biased;
        _ = cancelled.changed() => return Err(CANCELLED.into()),
        result = tokio::time::timeout(deadline.saturating_duration_since(Instant::now()), poll(&client, &endpoints, &device_code, interval)) => result.map_err(|_| "The Microsoft sign-in code expired. Request a new code.")?,
    }?;
    // Serialize with refresh, then check cancellation again at the durable
    // commit point. Neither cancellation nor an old poll can commit afterward.
    let _refresh = REFRESH_LOCK.lock().await;
    let current = pending()
        .lock()
        .map_err(|_| "Microsoft sign-in is unavailable.")?;
    if !current
        .as_ref()
        .is_some_and(|pending| pending.id == attempt_id && pending.deadline > Instant::now())
    {
        return Err(CANCELLED.into());
    }
    let selected = super::save_authenticated_account(&result, &state.session)?;
    Ok(json!({"id": selected.uuid, "name": selected.username}))
}

#[cfg(test)]
mod tests {
    #[test]
    fn consumer_verification_page_matches_provider_and_rejects_other_destinations() {
        assert!(super::validate_verification_uri(&serde_json::json!({
            "verification_uri": "https://www.microsoft.com/link"
        }))
        .is_ok());
        for uri in [
            "https://microsoft.com/devicelogin",
            "http://www.microsoft.com/link",
            "https://www.microsoft.com.evil.invalid/link",
            "https://www.microsoft.com@evil.invalid/link",
            "https://www.microsoft.com/link?redirect=untrusted",
            "https://www.microsoft.com/other",
            "",
        ] {
            assert!(super::validate_verification_uri(&serde_json::json!({
                "verification_uri": uri
            }))
            .is_err());
        }
        assert!(super::validate_verification_uri(&serde_json::json!({})).is_err());
    }
    use super::*;
    fn session(id: &str) -> MinecraftSession {
        serde_json::from_value(json!({"username":"Fixture", "uuid":"00112233445566778899aabbccddeeff", "access_token":"fixture", "refresh_token":"fixture", "client_id":id})).unwrap()
    }
    #[test]
    fn provider_inference_is_idempotent_and_never_relabels_legacy_tokens() {
        for (id, expected) in [
            (PRISM_CLIENT_ID, AuthProvider::LegacyPrism),
            (DELIGHT_CLIENT_ID, AuthProvider::DelightV1),
            ("custom", AuthProvider::Unknown),
        ] {
            let mut old = session(id);
            assert_eq!(provider(&old).unwrap(), expected);
            old.auth_provider = Some(expected);
            let again: MinecraftSession =
                serde_json::from_value(serde_json::to_value(&old).unwrap()).unwrap();
            assert_eq!(provider(&again).unwrap(), expected);
        }
        let mut bad = session(PRISM_CLIENT_ID);
        bad.auth_provider = Some(AuthProvider::DelightV1);
        assert!(provider(&bad).is_err());
    }
    #[test]
    fn refresh_is_bound_to_original_application_and_explicit_legacy_policy() {
        assert!(refresh_client_id(&session(PRISM_CLIENT_ID), false).is_err());
        assert_eq!(
            refresh_client_id(&session(PRISM_CLIENT_ID), true).unwrap(),
            PRISM_CLIENT_ID
        );
        assert_eq!(
            refresh_client_id(&session(DELIGHT_CLIENT_ID), false).unwrap(),
            DELIGHT_CLIENT_ID
        );
        assert!(refresh_client_id(&session("unknown"), true).is_err());
    }
    #[test]
    fn errors_never_reflect_secrets_or_confuse_api_denial_with_ownership() {
        let body = json!({"error":"invalid_grant", "error_description":"sensitive-fixture", "Message":"sensitive-fixture", "access_token":"sensitive-fixture"});
        for service in [
            Service::Microsoft,
            Service::Refresh,
            Service::Xbox,
            Service::Xsts,
            Service::Minecraft,
            Service::Entitlements,
            Service::Profile,
        ] {
            for status in [400, 401, 403, 404, 429, 500] {
                assert!(!failure(status, &body, service).contains("sensitive-fixture"));
            }
        }
        assert!(failure(403, &body, Service::Minecraft).contains("API access"));
        assert!(failure(400, &body, Service::Refresh).starts_with("Reconnect"));
        assert!(
            failure(400, &json!({"error_codes":[70002]}), Service::Microsoft)
                .contains("public client")
        );
    }
    #[test]
    fn game_output_cannot_forward_known_session_credentials_to_ui_or_crash_details() {
        let mut saved = session(DELIGHT_CLIENT_ID);
        saved.access_token = "fixture-minecraft-secret".into();
        saved.refresh_token = "fixture-microsoft-secret".into();
        let safe = redact_game_credentials(
            "ERROR --accessToken fixture-minecraft-secret refresh=fixture-microsoft-secret",
            &saved,
        );
        assert!(!safe.contains("fixture-"));
        assert!(safe.contains("ERROR"));
        saved.access_token.clear();
        saved.refresh_token.clear();
        assert_eq!(
            redact_game_credentials("ordinary log", &saved),
            "ordinary log"
        );
    }

    #[tokio::test]
    async fn valid_legacy_session_requires_no_refresh_or_network() {
        let mut old = session(PRISM_CLIENT_ID);
        old.expires_at = launch_cache::now() + 60;
        let next = launch(&old).await.unwrap();
        assert_eq!(next.access_token, old.access_token);
        assert_eq!(next.client_id, PRISM_CLIENT_ID);
    }

    // Real loopback HTTP transport with synthetic responses. Production exposes
    // no endpoint override, and these tests never use the system keyring.
    async fn fixture(
        replies: Vec<(u16, Value)>,
    ) -> (Endpoints, tokio::task::JoinHandle<Vec<String>>) {
        use tokio::io::{AsyncReadExt, AsyncWriteExt};
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let base = format!("http://{}", listener.local_addr().unwrap());
        let endpoints = Endpoints {
            device: format!("{base}/device"),
            token: format!("{base}/token"),
            xbox: format!("{base}/xbox"),
            xsts: format!("{base}/xsts"),
            minecraft: format!("{base}/minecraft"),
            entitlements: format!("{base}/entitlements"),
            profile: format!("{base}/profile"),
        };
        let task = tokio::spawn(async move {
            let mut requests = Vec::new();
            for (status, value) in replies {
                let (mut stream, _) =
                    tokio::time::timeout(Duration::from_secs(10), listener.accept())
                        .await
                        .unwrap()
                        .unwrap();
                let mut bytes = Vec::new();
                loop {
                    let mut buffer = [0u8; 4096];
                    let count = stream.read(&mut buffer).await.unwrap();
                    assert!(count > 0);
                    bytes.extend_from_slice(&buffer[..count]);
                    if let Some(end) = bytes.windows(4).position(|part| part == b"\r\n\r\n") {
                        let head = String::from_utf8_lossy(&bytes[..end]).to_ascii_lowercase();
                        let length: usize = head
                            .lines()
                            .find_map(|line| line.strip_prefix("content-length:").map(str::trim))
                            .unwrap_or("0")
                            .parse()
                            .unwrap();
                        if bytes.len() >= end + 4 + length {
                            break;
                        }
                    }
                    assert!(bytes.len() < 128 * 1024);
                }
                requests.push(String::from_utf8(bytes).unwrap());
                let body = value.to_string();
                let reply = format!("HTTP/1.1 {status} Fixture\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{body}", body.len());
                stream.write_all(reply.as_bytes()).await.unwrap();
            }
            requests
        });
        (endpoints, task)
    }
    fn success() -> Vec<(u16, Value)> {
        vec![
            (200, json!({"Token":"fixture-xbox"})),
            (
                200,
                json!({"Token":"fixture-xsts", "DisplayClaims":{"xui":[{"uhs":"fixture-user"}]}}),
            ),
            (
                200,
                json!({"access_token":"fixture-minecraft", "expires_in":86400}),
            ),
            (200, json!({"items":[{"name":"game_minecraft"}]})),
            (
                200,
                json!({"id":"00112233-4455-6677-8899-aabbccddeeff", "name":"Fixture"}),
            ),
        ]
    }
    fn fixture_client() -> reqwest::Client {
        reqwest::Client::builder()
            .no_proxy()
            .redirect(reqwest::redirect::Policy::none())
            .timeout(Duration::from_secs(5))
            .build()
            .unwrap()
    }

    #[tokio::test]
    async fn full_pipeline_checks_ownership_and_profile_before_returning_credentials() {
        let (endpoints, server) = fixture(success()).await;
        let result = pipeline(
            &fixture_client(),
            &endpoints,
            DELIGHT_CLIENT_ID,
            "fixture-microsoft",
            "fixture-refresh".into(),
        )
        .await
        .unwrap();
        assert_eq!(result.uuid, "00112233445566778899aabbccddeeff");
        assert_eq!(result.auth_provider, Some(AuthProvider::DelightV1));
        assert_eq!(result.refresh_token, "fixture-refresh");
        let requests = server.await.unwrap();
        assert!(requests[0].contains("d=fixture-microsoft"));
        assert!(requests[1].contains("fixture-xbox"));
        assert!(requests[2].contains("XBL3.0 x=fixture-user;fixture-xsts"));
        assert!(requests[3].starts_with("GET /entitlements"));
        assert!(requests[4].starts_with("GET /profile"));
        assert!(requests[3].contains("Bearer fixture-minecraft"));
    }

    #[tokio::test]
    async fn pipeline_fails_without_persisting_on_each_service_failure() {
        for stage in 0..5 {
            let mut replies = success();
            replies.truncate(stage + 1);
            replies[stage] = (403, json!({"error_description":"secret-fixture"}));
            let (endpoints, server) = fixture(replies).await;
            let error = pipeline(
                &fixture_client(),
                &endpoints,
                DELIGHT_CLIENT_ID,
                "fixture",
                "fixture".into(),
            )
            .await
            .err()
            .unwrap();
            assert!(!error.contains("secret-fixture"));
            if stage >= 2 {
                assert!(error.contains("API access"));
            }
            assert_eq!(server.await.unwrap().len(), stage + 1);
        }
    }

    #[tokio::test]
    async fn absent_entitlements_and_absent_profile_are_distinct() {
        for missing_profile in [false, true] {
            let mut replies = success();
            if missing_profile {
                replies[4] = (404, Value::Null);
            } else {
                replies.truncate(4);
                replies[3] = (200, json!({"items":[]}));
            }
            let (endpoints, server) = fixture(replies).await;
            let error = pipeline(
                &fixture_client(),
                &endpoints,
                DELIGHT_CLIENT_ID,
                "fixture",
                "fixture".into(),
            )
            .await
            .err()
            .unwrap();
            assert!(error.contains(if missing_profile {
                "No Minecraft Java profile"
            } else {
                "no Minecraft Java entitlement"
            }));
            server.await.unwrap();
        }
    }

    #[tokio::test]
    async fn polling_uses_only_delight_and_minimal_device_grant() {
        let mut replies = vec![
            (400, json!({"error":"authorization_pending"})),
            (
                200,
                json!({"access_token":"fixture-ms", "refresh_token":"fixture-refresh"}),
            ),
        ];
        replies.extend(success());
        let (endpoints, server) = fixture(replies).await;
        let result = poll(&fixture_client(), &endpoints, "fixture-device", 0)
            .await
            .unwrap();
        assert_eq!(result.client_id, DELIGHT_CLIENT_ID);
        let requests = server.await.unwrap();
        for request in &requests[..2] {
            assert!(request.contains(DELIGHT_CLIENT_ID));
            assert!(!request.contains(PRISM_CLIENT_ID));
            assert!(!request.contains("client_secret"));
            assert!(request.contains("device_code=fixture-device"));
        }
    }

    #[tokio::test]
    async fn cancelled_expired_and_revoked_device_grants_are_actionable() {
        for (code, expected) in [
            ("authorization_declined", "cancelled"),
            ("expired_token", "expired"),
            ("invalid_grant", "revoked"),
            ("invalid_client", "configuration"),
        ] {
            let (endpoints, server) = fixture(vec![(400, json!({"error":code}))]).await;
            let error = poll(&fixture_client(), &endpoints, "fixture-device", 0)
                .await
                .err()
                .unwrap();
            assert!(error.contains(expected));
            assert_eq!(server.await.unwrap().len(), 1);
        }
    }

    #[tokio::test]
    async fn cancellation_is_scoped_and_an_old_guard_cannot_clear_a_new_attempt() {
        let (cancel, mut receiver) = watch::channel(false);
        *pending().lock().unwrap() = Some(Pending {
            id: "attempt-one".into(),
            device_code: Some("fixture".into()),
            interval: 5,
            deadline: Instant::now() + Duration::from_secs(60),
            polling: true,
            cancel,
        });
        cancel_microsoft_login("unrelated-attempt".into()).unwrap();
        assert!(pending().lock().unwrap().is_some());
        cancel_microsoft_login("attempt-one".into()).unwrap();
        receiver.changed().await.unwrap();
        assert!(*receiver.borrow());
        let (cancel, _) = watch::channel(false);
        *pending().lock().unwrap() = Some(Pending {
            id: "attempt-two".into(),
            device_code: None,
            interval: 5,
            deadline: Instant::now() + Duration::from_secs(60),
            polling: false,
            cancel,
        });
        drop(AttemptGuard {
            id: "attempt-one".into(),
            armed: true,
        });
        assert_eq!(
            pending().lock().unwrap().as_ref().unwrap().id,
            "attempt-two"
        );
        cancel_pending_login().unwrap();
        assert!(pending().lock().unwrap().is_none());
    }

    #[tokio::test]
    async fn mixed_provider_refresh_requests_use_the_original_client_and_rotate_tokens() {
        for id in [PRISM_CLIENT_ID, DELIGHT_CLIENT_ID] {
            let mut replies = vec![(
                200,
                json!({"access_token":"fixture-ms", "refresh_token":"fixture-rotated"}),
            )];
            replies.extend(success());
            let (endpoints, server) = fixture(replies).await;
            let result = exchange_refresh(&fixture_client(), &endpoints, &session(id), true)
                .await
                .unwrap();
            assert_eq!(result.client_id, id);
            assert_eq!(result.refresh_token, "fixture-rotated");
            let requests = server.await.unwrap();
            assert!(requests[0].contains(&format!("client_id={id}")));
            assert!(requests[0].contains("grant_type=refresh_token"));
            assert!(requests[0].contains("scope=XboxLive.signin+offline_access"));
            assert!(!requests[0].contains("client_secret"));
        }
    }

    #[tokio::test]
    async fn refresh_rejects_another_uuid_and_revocation_without_replacing_the_original() {
        let old = session(DELIGHT_CLIENT_ID);
        let before = serde_json::to_value(&old).unwrap();
        for revoked in [true, false] {
            let replies = if revoked {
                vec![(400, json!({"error":"invalid_grant"}))]
            } else {
                let mut replies = vec![(200, json!({"access_token":"fixture-ms"}))];
                replies.extend(success());
                replies.last_mut().unwrap().1["id"] = json!("ffffffffffffffffffffffffffffffff");
                replies
            };
            let (endpoints, server) = fixture(replies).await;
            let error = exchange_refresh(&fixture_client(), &endpoints, &old, false)
                .await
                .err()
                .unwrap();
            assert!(error.contains(if revoked {
                "Reconnect"
            } else {
                "different Minecraft account"
            }));
            assert_eq!(serde_json::to_value(&old).unwrap(), before);
            server.await.unwrap();
        }
    }

    #[tokio::test]
    async fn unknown_expiry_is_validated_and_only_unauthorized_requires_refresh() {
        for status in [200, 401, 403, 404, 503] {
            let (endpoints, server) = fixture(vec![(
                status,
                json!({"id":"00112233445566778899aabbccddeeff", "name":"Renamed"}),
            )])
            .await;
            let old = session(PRISM_CLIENT_ID);
            let result = reusable_session(&fixture_client(), &endpoints, &old).await;
            if status == 200 {
                let next = result.unwrap().unwrap();
                assert_eq!(next.username, "Renamed");
                assert_eq!(next.access_token, old.access_token);
            } else if status == 401 {
                assert!(result.unwrap().is_none());
            } else {
                assert!(result.is_err());
            }
            assert_eq!(server.await.unwrap().len(), 1);
        }
    }

    #[tokio::test]
    async fn network_failure_does_not_modify_or_expose_saved_credentials() {
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let address = listener.local_addr().unwrap();
        drop(listener);
        let mut endpoints = Endpoints::default();
        endpoints.token = format!("http://{address}/token");
        let old = session(DELIGHT_CLIENT_ID);
        let error = exchange_refresh(&fixture_client(), &endpoints, &old, false)
            .await
            .err()
            .unwrap();
        assert!(error.contains("connection"));
        assert!(!error.contains("fixture"));
        assert_eq!(old.refresh_token, "fixture");
    }

    #[tokio::test]
    async fn disabled_legacy_refresh_never_sends_any_request() {
        let old = session(PRISM_CLIENT_ID);
        let error = exchange_refresh(&fixture_client(), &Endpoints::default(), &old, false)
            .await
            .err()
            .unwrap();
        assert_eq!(error, RECONNECT);
    }
}
