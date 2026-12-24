#[cfg(windows)]
pub(super) mod purge;
pub(crate) mod partner;
pub(crate) mod orefall;
pub(crate) mod reports;
use std::{
    collections::HashMap,
    sync::{Mutex, OnceLock},
    time::{Duration, SystemTime, UNIX_EPOCH},
};

use aes_gcm::{
    aead::{Aead, KeyInit},
    Aes256Gcm, Nonce,
};
use base64::{
    engine::general_purpose::{STANDARD, URL_SAFE_NO_PAD},
    Engine,
};
use rand::{rngs::OsRng, RngCore};
use serde::{de::DeserializeOwned, Deserialize, Serialize};
use sha2::{Digest, Sha256, Sha512};
use uuid::Uuid;
use vodozemac::{
    olm::{Account, AccountPickle, OlmMessage, Session, SessionConfig, SessionPickle},
    Curve25519PublicKey,
};

use super::bloom_data_dir;

const SOCIAL_API: &str = "https://api.north.bloomclient.org/minecraft/v1/social";

fn social_endpoint() -> &'static str {
    if option_env!("DELIGHT_LOCAL_SOCIAL_CA").is_some() && PLAYER_SCOPE.with(|p|p.borrow().is_some()) {
        static LOCAL_ENDPOINT: OnceLock<String> = OnceLock::new();
        LOCAL_ENDPOINT.get_or_init(|| {
            let port = option_env!("DELIGHT_LOCAL_SOCIAL_PORT").and_then(|port| port.parse::<u16>().ok()).unwrap_or(19194);
            format!("https://127.0.0.1:{port}/v1/social")
        })
    } else { SOCIAL_API }
}
const SOCIAL_AUTH: &str = "https://delightproductions.org/v1/social/native/authorize";
const KEYRING_SERVICE: &str = "Bloom Client Social";

#[derive(Default)]
struct AuthRuntime {
    attempt: Option<AuthAttempt>,
}

struct AuthAttempt {
    verifier: String,
    challenge: String,
    state: String,
}

static AUTH_RUNTIME: OnceLock<Mutex<AuthRuntime>> = OnceLock::new();
fn auth_runtime() -> &'static Mutex<AuthRuntime> {
    AUTH_RUNTIME.get_or_init(|| Mutex::new(AuthRuntime::default()))
}

static SOCIAL_VAULT_IO: OnceLock<Mutex<()>> = OnceLock::new();
static SOCIAL_CREDENTIAL_IO: OnceLock<Mutex<()>> = OnceLock::new();
// A player can complete one Minecraft session-server join at a time.
static PLAYER_PROOF_IO: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());
fn social_credential_io() -> &'static Mutex<()> {
    SOCIAL_CREDENTIAL_IO.get_or_init(|| Mutex::new(()))
}
fn social_vault_io() -> &'static Mutex<()> {
    SOCIAL_VAULT_IO.get_or_init(|| Mutex::new(()))
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SocialUser {
    id: String,
    username: Option<String>,
    display_name: Option<String>,
    minecraft_uuid: Option<String>,
    minecraft_username: Option<String>,
    avatar_url: Option<String>,
    provider: Option<String>,
    #[serde(default)]
    online: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SocialMessage {
    id: String,
    conversation_id: String,
    friend_id: String,
    #[serde(default)]
    group_id: Option<String>,
    sender_id: String,
    kind: String,
    text: Option<String>,
    target_id: Option<String>,
    emoji: Option<String>,
    reaction_operation: Option<String>,
    image_data_url: Option<String>,
    #[serde(default)]
    attachment: Option<AttachmentDescriptor>,
    #[serde(default)]
    pinned: bool,
    #[serde(default)]
    local_image_pin: Option<bool>,
    #[serde(default)]
    edited_at: Option<u64>,
    created_at: u64,
    delivery_state: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct PlainEvent {
    version: u8,
    id: String,
    kind: String,
    text: Option<String>,
    target_id: Option<String>,
    emoji: Option<String>,
    operation: Option<String>,
    attachment: Option<AttachmentDescriptor>,
    #[serde(default)]
    subject_sender_id: Option<String>,
    #[serde(default)]
    subject_created_at: Option<u64>,
    created_at: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct AttachmentDescriptor {
    blob_id: String,
    content_key: String,
    mime_type: String,
    width: u32,
    height: u32,
    byte_size: usize,
    ciphertext_hash: String,
}

const MESSAGE_RETENTION_MS: u64 = 7 * 24 * 60 * 60 * 1_000;

#[derive(Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
struct SocialVault {
    account_pickle: String,
    sessions: HashMap<String, String>,
    device_refresh: HashMap<String, u64>,
    device_identities: HashMap<String, String>,
    messages: Vec<SocialMessage>,
    cursor: u64,
    group_cursor: u64,
    profile: Option<SocialUser>,
    contact_security: HashMap<String, ContactSecurityRecord>,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize)]
#[serde(rename_all = "camelCase", default)]
struct ContactSecurityRecord {
    known_fingerprint: String,
    observed_fingerprint: String,
    verified_fingerprint: Option<String>,
    verified_at: Option<u64>,
    first_seen_at: u64,
    last_changed_at: Option<u64>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SocialEncryptionDetails {
    friend_id: String,
    status: String,
    safety_number: String,
    qr_payload: String,
    first_seen_at: u64,
    last_changed_at: Option<u64>,
    verified_at: Option<u64>,
    local_device_count: usize,
    friend_device_count: usize,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SocialAuthStart {
    authorization_url: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SocialSessionState {
    signed_in: bool,
    user: Option<SocialUser>,
    needs_username: bool,
}

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SocialFriendRequests {
    incoming: Vec<SocialUser>,
    outgoing: Vec<SocialUser>,
}

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SocialConversation {
    id: String,
    friend: SocialUser,
    updated_at: u64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SocialGroup {
    id: String,
    name: String,
    icon_data_url: Option<String>,
    owner_id: String,
    updated_at: u64,
    members: Vec<SocialUser>,
    can_manage: bool,
    #[serde(default, skip_serializing_if = "Vec::is_empty")]
    blocked_member_ids: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SocialInstanceInvite {
    id: String,
    sender: SocialUser,
    recipient: SocialUser,
    share_mode: String,
    role: String,
    instance_name: String,
    minecraft_version: String,
    loader: String,
    icon_data_url: Option<String>,
    status: String,
    created_at: u64,
    updated_at: u64,
    expires_at: u64,
}

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SocialInstanceInviteTarget {
    recipient_id: String,
    share_code: String,
    role: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SocialSnapshot {
    account_generation: usize,
    session: SocialSessionState,
    friends: Vec<SocialUser>,
    requests: SocialFriendRequests,
    conversations: Vec<SocialConversation>,
    groups: Vec<SocialGroup>,
    invites: Vec<SocialInstanceInvite>,
    messages: Vec<SocialMessage>,
    sync_warning: Option<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SocialChange {
    cursor: String,
    changed: bool,
    scopes: Vec<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SocialMessageSync {
    messages: Vec<SocialMessage>,
    sync_warning: Option<String>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct TokenBundle {
    recognized_id: Option<String>,
    access_token: String,
    refresh_token: String,
    access_expires_at: u64,
    refresh_expires_at: u64,
    user: Option<SocialUser>,
    needs_username: Option<bool>,
}

#[derive(Deserialize)]
struct NativeApproval {
    code: String,
    profile: String,
}

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct SavedTokens {
    access_token: String,
    refresh_token: String,
    access_expires_at: u64,
    refresh_expires_at: u64,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct MeResponse {
    device_id: Option<String>,
    curve25519_key: Option<String>,
    ed25519_key: Option<String>,
    user: SocialUser,
    needs_username: bool,
}

#[derive(Deserialize)]
struct FriendsResponse {
    friends: Vec<SocialUser>,
}

#[derive(Deserialize)]
struct RequestsResponse {
    incoming: Vec<SocialUser>,
    outgoing: Vec<SocialUser>,
}

#[derive(Deserialize)]
struct ConversationsResponse {
    conversations: Vec<SocialConversation>,
}

#[derive(Deserialize)]
struct GroupsResponse {
    groups: Vec<SocialGroup>,
    #[serde(rename = "nextOffset")]
    next_offset: Option<usize>,
}

fn load_groups() -> Result<GroupsResponse, String> {
    let mut result: GroupsResponse = request(reqwest::Method::GET, "/groups", None)?;
    let mut offset = 0;
    while let Some(next) = result.next_offset {
        if next != offset + 32 || next >= 2048 {
            return Err("Group list exceeded its page limit.".into());
        }
        let page: GroupsResponse = request(reqwest::Method::GET, &format!("/groups?offset={next}"), None)?;
        result.groups.extend(page.groups);
        result.next_offset = page.next_offset;
        offset = next;
    }
    Ok(result)
}

#[derive(Deserialize)]
struct InstanceInvitesResponse {
    invites: Vec<SocialInstanceInvite>,
    #[serde(default, rename = "newInviteIds")]
    new_invite_ids: Vec<String>,
}

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct InstanceInviteClaim {
    claim_token: String,
    share_code: String,
    share_mode: String,
    role: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SocialInstanceInviteSendResult {
    invites: Vec<SocialInstanceInvite>,
    warning: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct SocialShareContext {
    session: SocialSessionState,
    friends: Vec<SocialUser>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct PrekeyBundle {
    device_id: String,
    curve25519_key: String,
    one_time_key: String,
}

#[derive(Deserialize)]
struct PrekeyResponse {
    devices: Vec<PrekeyBundle>,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct DeviceIdentity {
    device_id: String,
    curve25519_key: String,
    ed25519_key: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct DevicesResponse {
    devices: Vec<DeviceIdentity>,
    conversation_id: Option<String>,
}

#[derive(Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
struct EventContext {
    conversation_id: String,
    group_id: Option<String>,
    sender: String,
    sender_device: String,
    recipient: String,
    recipient_device: String,
}

#[derive(Serialize, Deserialize)]
struct AuthenticatedEvent {
    #[serde(flatten)]
    event: PlainEvent,
    context: EventContext,
}

impl AuthenticatedEvent {
    fn matches_delivery(&self, envelope: &WireEnvelope, recipient: Option<&str>, device: &str, group: bool) -> bool {
        let context = &self.context;
        recipient == Some(context.recipient.as_str())
            && device == context.recipient_device
            && context.sender == envelope.sender_id
            && context.sender_device == envelope.sender_device_id
            && context.conversation_id == envelope.conversation_id
            && context.group_id == envelope.group_id
            && group == envelope.group_id.is_some()
            && envelope.client_nonce.as_deref() == Some(self.event.id.as_str())
    }
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct WireEnvelope {
    sequence: u64,
    conversation_id: String,
    #[serde(default)]
    group_id: Option<String>,
    sender_id: String,
    sender_device_id: String,
    sender_curve25519_key: String,
    event_kind: String,
    client_nonce: Option<String>,
    ciphertext: String,
    created_at: u64,
}

#[derive(Deserialize)]
struct EnvelopeResponse {
    envelopes: Vec<WireEnvelope>,
}

fn timestamp() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64
}

fn random_urlsafe(bytes: usize) -> String {
    let mut value = vec![0u8; bytes];
    OsRng.fill_bytes(&mut value);
    URL_SAFE_NO_PAD.encode(value)
}

fn credential(name: &str) -> Result<keyring::Entry, String> {
    keyring::Entry::new(if PLAYER_SCOPE.with(|p| p.borrow().is_some()) {
        if option_env!("DELIGHT_LOCAL_SOCIAL_CA").is_some() { "Delight Local Player Social" } else { "Delight Player Social" }
    } else { KEYRING_SERVICE }, name).map_err(|error| error.to_string())
}

fn get_secret(name: &str) -> Option<String> {
    credential(name).ok()?.get_password().ok()
}
fn set_secret(name: &str, value: &str) -> Result<(), String> {
    credential(name)?
        .set_password(value)
        .map_err(|error| format!("The system credential store could not save Delight Social securely: {error}"))
}
fn delete_secret(name: &str) -> Result<(), String> {
    match credential(name)?.delete_credential() {
        Ok(()) | Err(keyring::Error::NoEntry) => Ok(()),
        Err(error) => Err(error.to_string()),
    }
}

thread_local! { static PLAYER_SCOPE: std::cell::RefCell<Option<String>> = const { std::cell::RefCell::new(None) }; }

fn selected_player() -> Option<String> {
    Uuid::parse_str(&super::read_account_store().active_id?).ok().map(|id| id.to_string())
}

fn active_profile() -> Option<String> {
    PLAYER_SCOPE.with(|p| p.borrow().clone()).or_else(legacy_active_profile)
}

// Pin keys, vaults and session refreshes to the initiating player for the entire
// blocking operation, including time spent waiting for the network.
fn player_task<F,T>(work: F) -> tauri::async_runtime::JoinHandle<Result<T,String>>
where F: FnOnce() -> Result<T,String> + Send + 'static, T: Send + 'static {
    let player = selected_player();
    tauri::async_runtime::spawn_blocking(move || {
        let player = player.ok_or("Sign in to Minecraft to use Friends.")?;
        struct Reset;
        impl Drop for Reset { fn drop(&mut self) { PLAYER_SCOPE.with(|p| p.replace(None)); } }
        let _reset = Reset;
        PLAYER_SCOPE.with(|p| p.replace(Some(player.clone())));
        let result = work();
        if selected_player().as_ref() != Some(&player) { return Err("Minecraft account changed.".into()); }
        result
    })
}

// The renderer may have queued work before the currently selected player
// was activated. Bind those mutations to the sender in the displayed snapshot.
thread_local! {
    static CHAT_GENERATION: std::cell::Cell<Option<usize>> = const { std::cell::Cell::new(None) };
}

fn check_chat_owner(player: &str, generation: usize, pinned: Option<&str>, selected: Option<&str>) -> Result<(), String> {
    if generation != super::account_generation() || pinned != selected
        || !pinned.is_some_and(|id| super::microsoft_auth::same_uuid(id, player))
    {
        return Err("Your account changed. The queued chat action was cancelled.".into());
    }
    Ok(())
}

fn chat_task<F>(player: String, generation: usize, work: F) -> tauri::async_runtime::JoinHandle<Result<SocialMessage, String>>
where F: FnOnce() -> Result<SocialMessage, String> + Send + 'static {
    player_task(move || {
        check_chat_owner(&player, generation, active_profile().as_deref(), selected_player().as_deref())?;
        struct Reset;
        impl Drop for Reset { fn drop(&mut self) { CHAT_GENERATION.set(None); } }
        let _reset = Reset;
        CHAT_GENERATION.set(Some(generation));
        work()
    })
}

fn legacy_active_profile() -> Option<String> {
    get_secret("active-profile").filter(|value| Uuid::parse_str(value).is_ok())
}

fn profile_secret(name: &str) -> String {
    active_profile()
        .map(|profile| format!("{name}:{profile}"))
        .unwrap_or_else(|| name.to_string())
}

fn activate_profile(profile: &str, migrate_legacy: bool) -> Result<(), String> {
    if Uuid::parse_str(profile).is_err() {
        return Err("Delight rejected an invalid Social profile.".into());
    }
    if migrate_legacy {
        for name in ["tokens", "device-id", "vault-key"] {
            let target = format!("{name}:{profile}");
            if get_secret(&target).is_none() {
                if let Some(value) = get_secret(name) {
                    set_secret(&target, &value)?;
                }
            }
        }
        let legacy = social_root()?.join("vault.bin");
        let target = social_root()?.join(format!("vault-{profile}.bin"));
        if legacy.exists() && !target.exists() {
            std::fs::copy(legacy, target).map_err(|error| error.to_string())?;
        }
    }
    set_secret("active-profile", profile)?;
    if migrate_legacy {
        // The unscoped token is only a migration source. Leaving it behind can
        // silently resurrect an old account after the user signs out.
        delete_secret("tokens")?;
    }
    Ok(())
}

fn device_id() -> Result<String, String> {
    let name = profile_secret("device-id");
    if let Some(value) = get_secret(&name) {
        return Ok(value);
    }
    let value = Uuid::new_v4().to_string();
    set_secret(&name, &value)?;
    Ok(value)
}

fn vault_key() -> Result<[u8; 32], String> {
    let name = profile_secret("vault-key");
    if let Some(value) = get_secret(&name) {
        let bytes = URL_SAFE_NO_PAD
            .decode(value)
            .map_err(|_| "Delight Social's secure storage key is invalid.".to_string())?;
        return bytes
            .try_into()
            .map_err(|_| "Delight Social's secure storage key has the wrong length.".to_string());
    }
    let mut key = [0u8; 32];
    OsRng.fill_bytes(&mut key);
    set_secret(&name, &URL_SAFE_NO_PAD.encode(key))?;
    Ok(key)
}

fn social_root() -> Result<std::path::PathBuf, String> {
    let root = bloom_data_dir()?.join(if PLAYER_SCOPE.with(|p| p.borrow().is_some()) {
        if option_env!("DELIGHT_LOCAL_SOCIAL_CA").is_some() { "local-player-social" } else { "player-social" }
    } else { "social" });
    std::fs::create_dir_all(&root).map_err(|error| error.to_string())?;
    Ok(root)
}

fn encrypt_vault(vault: &SocialVault) -> Result<Vec<u8>, String> {
    let key = vault_key()?;
    let cipher = Aes256Gcm::new_from_slice(&key)
        .map_err(|_| "Delight Social could not open secure storage.".to_string())?;
    let mut nonce = [0u8; 12];
    OsRng.fill_bytes(&mut nonce);
    let plaintext = serde_json::to_vec(vault).map_err(|error| error.to_string())?;
    let ciphertext = cipher
        .encrypt(Nonce::from_slice(&nonce), plaintext.as_ref())
        .map_err(|_| "Delight Social could not encrypt local history.".to_string())?;
    let mut output = Vec::with_capacity(5 + nonce.len() + ciphertext.len());
    output.extend_from_slice(b"BSV1");
    output.extend_from_slice(&nonce);
    output.extend_from_slice(&ciphertext);
    Ok(output)
}

fn decrypt_vault(bytes: &[u8]) -> Result<SocialVault, String> {
    if bytes.len() < 17 || &bytes[..4] != b"BSV1" {
        return Err("Delight Social's local vault is invalid.".into());
    }
    let key = vault_key()?;
    let cipher = Aes256Gcm::new_from_slice(&key)
        .map_err(|_| "Delight Social could not open secure storage.".to_string())?;
    let plaintext = cipher
        .decrypt(Nonce::from_slice(&bytes[4..16]), &bytes[16..])
        .map_err(|_| "Delight Social could not unlock local history.".to_string())?;
    serde_json::from_slice(&plaintext).map_err(|error| error.to_string())
}

fn load_vault() -> Result<SocialVault, String> {
    let path = social_root()?.join(
        active_profile()
            .map(|profile| format!("vault-{profile}.bin"))
            .unwrap_or_else(|| "vault.bin".into()),
    );
    if !path.exists() {
        let key = vault_key()?;
        let account = Account::new();
        let vault = SocialVault {
            account_pickle: account.pickle().encrypt(&key),
            ..Default::default()
        };
        save_vault(&vault)?;
        return Ok(vault);
    }
    decrypt_vault(&std::fs::read(path).map_err(|error| error.to_string())?)
}

fn save_vault(vault: &SocialVault) -> Result<(), String> {
    let path = social_root()?.join(
        active_profile()
            .map(|profile| format!("vault-{profile}.bin"))
            .unwrap_or_else(|| "vault.bin".into()),
    );
    let temporary = path.with_extension("tmp");
    std::fs::write(&temporary, encrypt_vault(vault)?).map_err(|error| error.to_string())?;
    std::fs::rename(temporary, path).map_err(|error| error.to_string())
}

fn load_account(vault: &SocialVault) -> Result<Account, String> {
    let key = vault_key()?;
    let pickle = AccountPickle::from_encrypted(&vault.account_pickle, &key)
        .map_err(|_| "Delight Social could not unlock the encryption identity.".to_string())?;
    Ok(Account::from_pickle(pickle))
}

fn save_account(vault: &mut SocialVault, account: &Account) -> Result<(), String> {
    vault.account_pickle = account.pickle().encrypt(&vault_key()?);
    Ok(())
}

fn load_session(vault: &SocialVault, device: &str) -> Result<Option<Session>, String> {
    let Some(value) = vault.sessions.get(device) else {
        return Ok(None);
    };
    let pickle = SessionPickle::from_encrypted(value, &vault_key()?)
        .map_err(|_| "A Delight Social conversation key could not be unlocked.".to_string())?;
    Ok(Some(Session::from_pickle(pickle)))
}

fn save_session(vault: &mut SocialVault, device: &str, session: &Session) -> Result<(), String> {
    vault
        .sessions
        .insert(device.to_string(), session.pickle().encrypt(&vault_key()?));
    Ok(())
}

fn load_tokens() -> Option<SavedTokens> {
    serde_json::from_str(&get_secret(&profile_secret("tokens"))?).ok()
}

fn save_tokens(bundle: &TokenBundle) -> Result<(), String> {
    let name = profile_secret("tokens");
    set_secret(
        &name,
        &serde_json::to_string(&SavedTokens {
            access_token: bundle.access_token.clone(),
            refresh_token: bundle.refresh_token.clone(),
            access_expires_at: bundle.access_expires_at,
            refresh_expires_at: bundle.refresh_expires_at,
        })
        .map_err(|error| error.to_string())?,
    )
}

fn http_client() -> Result<reqwest::blocking::Client, String> {
    let mut builder = reqwest::blocking::Client::builder().redirect(reqwest::redirect::Policy::none());
    if let Some(cert) = option_env!("DELIGHT_LOCAL_SOCIAL_CA").filter(|_|social_endpoint()!=SOCIAL_API) {
        builder = builder.tls_built_in_root_certs(false).add_root_certificate(reqwest::Certificate::from_pem(cert.as_bytes()).map_err(|e| e.to_string())?);
    }
    builder
        .connect_timeout(Duration::from_secs(8))
        .timeout(Duration::from_secs(20))
        .user_agent(concat!(
            "BloomClient/",
            env!("CARGO_PKG_VERSION"),
            " Social"
        ))
        .build()
        .map_err(|error| error.to_string())
}

fn refresh_tokens(tokens: &SavedTokens) -> Result<SavedTokens, String> {
    let response = http_client()?
        .post(format!("{}/native/refresh", social_endpoint()))
        .json(&serde_json::json!({ "refreshToken": tokens.refresh_token }))
        .send()
        .map_err(|error| format!("Delight Social could not refresh your sign-in: {error}"))?;
    if response.status() == reqwest::StatusCode::TOO_MANY_REQUESTS {
        return Err("Whoa, slow down! Too many attempts. Please try again later.".into());
    }
    if response.status() == reqwest::StatusCode::UNAUTHORIZED {
        return Err("Your Delight Social sign-in expired. Sign in again.".into());
    }
    if !response.status().is_success() {
        return Err(format!("Delight Social could not refresh your sign-in (HTTP {}). Try again.", response.status()));
    }
    let bundle: TokenBundle = response.json().map_err(|error| error.to_string())?;
    save_tokens(&bundle)?;
    Ok(SavedTokens {
        access_token: bundle.access_token,
        refresh_token: bundle.refresh_token,
        access_expires_at: bundle.access_expires_at,
        refresh_expires_at: bundle.refresh_expires_at,
    })
}

fn current_tokens() -> Result<SavedTokens, String> {
    let _guard = social_credential_io().lock().map_err(|_| "Delight account restoration is busy.".to_string())?;
    let tokens = load_tokens().ok_or_else(|| "Sign in to your Delight account first.".to_string())?;
    if tokens.refresh_expires_at <= timestamp() {
        return Err("Your Delight Social sign-in expired. Sign in again.".into());
    }
    if tokens.access_expires_at <= timestamp() + 30_000 {
        refresh_tokens(&tokens)
    } else {
        Ok(tokens)
    }
}

fn refresh_rejected_tokens(name: &str, rejected: &SavedTokens) -> Result<SavedTokens, String> {
    let _guard = social_credential_io().lock().map_err(|_| "Delight account restoration is busy.".to_string())?;
    if profile_secret("tokens") != name {
        return Err("The Delight account changed. Try sharing again.".into());
    }
    let current = load_tokens().ok_or("Sign in to your Delight account first.")?;
    if current.refresh_expires_at <= timestamp() {
        return Err("Your Delight Social sign-in expired. Sign in again.".into());
    }
    // Another request may already have rotated this session while /me was in flight.
    if current.access_token != rejected.access_token && current.access_expires_at > timestamp() + 30_000 {
        return Ok(current);
    }
    refresh_tokens(&current)
}

fn authenticated_response(
    tokens: SavedTokens,
    mut send: impl FnMut(&SavedTokens) -> Result<reqwest::blocking::Response, String>,
    renew: impl FnOnce(&SavedTokens) -> Result<SavedTokens, String>,
) -> Result<reqwest::blocking::Response, String> {
    let response = send(&tokens)?;
    if response.status() != reqwest::StatusCode::UNAUTHORIZED {
        return Ok(response);
    }
    drop(response);
    // Retry authentication once, never loop on revoked/expired credentials.
    let renewed = renew(&tokens)?;
    send(&renewed)
}

pub(crate) fn ask_delight_profile() -> Option<String> {
    let _guard = social_credential_io().lock().ok()?;
    let id = active_profile()?;
    load_tokens()?;
    Some(id)
}

// Workspace commands may also run signed out for public reads. Never fall
// back to legacy Social credentials when no Minecraft account was selected.
pub(super) fn workspace_player_id() -> Option<String> { selected_player() }

pub(super) fn workspace_task<F,T>(work: F) -> tauri::async_runtime::JoinHandle<Result<T,String>>
where F: FnOnce() -> Result<T,String> + Send + 'static, T: Send + 'static {
    workspace_task_for(selected_player(), work)
}

pub(super) fn workspace_task_for<F,T>(player: Option<String>, work: F) -> tauri::async_runtime::JoinHandle<Result<T,String>>
where F: FnOnce() -> Result<T,String> + Send + 'static, T: Send + 'static {
    tauri::async_runtime::spawn_blocking(move || {
        struct Reset(Option<String>);
        impl Drop for Reset {
            fn drop(&mut self) { PLAYER_SCOPE.with(|p| p.replace(self.0.take())); }
        }
        let _reset = Reset(PLAYER_SCOPE.with(|p| p.replace(player.clone())));
        if selected_player() != player { return Err("Minecraft account changed.".into()); }
        let result = work();
        if selected_player() != player { return Err("Minecraft account changed.".into()); }
        result
    })
}

fn workspace_matches(scope: Option<&str>, selected: Option<&str>, publisher: &str) -> bool {
    !publisher.is_empty() && scope == Some(publisher) && selected == Some(publisher)
}

fn check_workspace_player(publisher: &str) -> Result<(), String> {
    let selected = selected_player();
    if PLAYER_SCOPE.with(|p| workspace_matches(p.borrow().as_deref(), selected.as_deref(), publisher)) {
        Ok(())
    } else {
        Err("Minecraft account changed.".into())
    }
}

#[test]
fn workspace_rejects_stale_and_unscoped_sessions() {
    assert!(workspace_matches(Some("a"), Some("a"), "a"));
    assert!(!workspace_matches(None, Some("a"), "a"));
    assert!(!workspace_matches(Some("a"), None, "a"));
    assert!(!workspace_matches(Some("a"), Some("b"), "a"));
    assert!(!workspace_matches(Some("a"), Some("a"), "b"));
}

pub(super) fn workspace_publisher() -> Result<Option<(String, String)>, String> {
    let Some(player) = selected_player() else { return Ok(None) };
    check_workspace_player(&player)?;
    let session = restore_session()?;
    check_workspace_player(&player)?;
    if session.user.as_ref().is_some_and(|user| user.id != player) { return Err("signed_out".into()); }
    Ok(session.user.filter(|_| session.signed_in).map(|user| {
        let name = user.username.or(user.display_name).unwrap_or_else(|| "Delight creator".into());
        (user.id, name)
    }))
}

// Acquire the credentials for the account shown on the review, including on a
// refresh. Another profile may become active while the native check is running.
pub(super) fn workspace_request(
    publisher: &str, route: &str, body: Option<&serde_json::Value>,
) -> Result<reqwest::blocking::Response, String> {
    let (name, tokens) = {
        let _guard = social_credential_io().lock().map_err(|_| "The account is busy. Try again.")?;
        check_workspace_player(publisher)?;
        let tokens = load_tokens().ok_or("signed_out")?;
        if tokens.refresh_expires_at <= timestamp() { return Err("signed_out".into()); }
        let tokens = if tokens.access_expires_at <= timestamp() + 30_000 { refresh_tokens(&tokens)? } else { tokens };
        (format!("tokens:{publisher}"), tokens)
    };
    // Keep the production account token on the same fixed service as Social.
    let base = SOCIAL_API.trim_end_matches("/v1/social");
    let client = reqwest::blocking::Client::builder()
        .timeout(Duration::from_secs(50)).redirect(reqwest::redirect::Policy::none())
        .build().map_err(|_| "Could not open the sharing service.")?;
    authenticated_response(tokens, |tokens| {
        check_workspace_player(publisher)?;
        let url = format!("{base}{route}");
        let req = match body { Some(data) => client.post(url).json(data), None => client.get(url) };
        req.bearer_auth(&tokens.access_token).send().map_err(|_| crate::workspace_publication::UNCONFIRMED_REQUEST.into())
    }, |old| {
        check_workspace_player(publisher)?;
        refresh_rejected_tokens(&name, old)
    })
}

pub(crate) async fn ask_delight_request(account: String, body: Option<serde_json::Value>, stream: Option<tauri::ipc::Channel<String>>) -> Result<serde_json::Value, String> {
    let player = selected_player().ok_or("signed_out")?;
    if !account.starts_with(&format!("{}-", player.replace('-', ""))) {
        return Err("account_changed".into());
    }
    let session = social_session_state(None).await?;
    if !session.signed_in || session.user.as_ref().map(|u| &u.id) != Some(&player) {
        return Err("account_changed".into());
    }
    player_task(move || {
        if active_profile().as_ref() != Some(&player) { return Err("account_changed".into()); }
        let (method, route) = if body.is_some() {
            (reqwest::Method::POST, "/ask-delight/answer")
        } else {
            (reqwest::Method::GET, "/ask-delight/usage")
        };
        let response = authenticated_response_for(method, route, body, stream.is_some())?;
        if response.status() == reqwest::StatusCode::UNAUTHORIZED { return Err("signed_out".into()); }
        if let Some(channel) = stream {
            if response.headers().get("content-type").and_then(|v| v.to_str().ok()).is_some_and(|v| v.starts_with("application/x-ndjson")) {
                return read_alula_stream(response, |delta| { let _ = channel.send(delta); });
            }
        }
        super::bounded_blocking_json(response, 256 * 1024).map_err(|_| "offline".into())
    }).await.map_err(|_| "offline")?
}

fn read_alula_stream(reader: impl std::io::Read, mut emit: impl FnMut(String)) -> Result<serde_json::Value, String> {
    use std::io::{BufRead, BufReader};
    let mut length = 0;
    for line in BufReader::new(reader.take(256 * 1024)).lines() {
        let event: serde_json::Value = serde_json::from_str(&line.map_err(|_| "offline")?).map_err(|_| "offline")?;
        if let Some(reply) = event.get("final") {
            return Ok(reply.clone());
        }
        let delta = event["delta"].as_str().ok_or("offline")?;
        length += delta.len();
        if length > 8800 { return Err("offline".into()); }
        emit(delta.to_owned());
    }
    Err("offline".into())
}

#[test]
fn alula_stream_requires_final_and_preserves_unicode() {
    let partial = "{\"delta\":\"hello \\u263a\"}\n";
    let mut seen = String::new();
    assert!(read_alula_stream(partial.as_bytes(), |_| {}).is_err());
    let frames = format!("{partial}{{\"final\":{{\"error\":\"paused\"}}}}\n");
    let reply = read_alula_stream(frames.as_bytes(), |text| seen.push_str(&text)).unwrap();
    assert_eq!(seen, "hello \u{263a}");
    assert_eq!(reply["error"], "paused");
}

fn authenticated_request(
    method: reqwest::Method,
    route: &str,
    body: Option<serde_json::Value>,
) -> Result<reqwest::blocking::Response, String> {
    authenticated_response_for(method, route, body, false)
}

fn authenticated_response_for(
    method: reqwest::Method,
    route: &str,
    body: Option<serde_json::Value>,
    stream: bool,
) -> Result<reqwest::blocking::Response, String> {
    let name = profile_secret("tokens");
    let tokens = current_tokens()?;
    let client = http_client()?;
    authenticated_response(tokens, |tokens| {
        let mut request = client.request(method.clone(), format!("{}{route}", social_endpoint())).bearer_auth(&tokens.access_token);
        if stream { request = request.header("Accept", "application/x-ndjson"); }
        if route == "/ask-delight/answer" { request = request.timeout(Duration::from_secs(40)); }
        if let Some(body) = &body { request = request.json(body); }
        // Recheck after waiting for the message vault or a network retry.
        if let Some(generation) = CHAT_GENERATION.get() {
            let player = active_profile();
            check_chat_owner(player.as_deref().unwrap_or_default(), generation, player.as_deref(), selected_player().as_deref())?;
        }
        request.send().map_err(|error| format!("Delight Social is unavailable: {error}"))
    }, |tokens| refresh_rejected_tokens(&name, tokens))
}

fn request<T: DeserializeOwned>(
    method: reqwest::Method,
    route: &str,
    body: Option<serde_json::Value>,
) -> Result<T, String> {
    let response = authenticated_request(method, route, body)?;
    let status = response.status();
    if status == reqwest::StatusCode::TOO_MANY_REQUESTS {
        return Err("Whoa, slow down! Too many attempts. Please try again later.".into());
    }
    if !status.is_success() {
        let value: serde_json::Value = super::bounded_blocking_json(response, 64 * 1024).unwrap_or_default();
        return Err(value
            .get("error")
            .and_then(|value| value.as_str())
            .unwrap_or("social_request_failed")
            .replace('_', " "));
    }
    if route == "/groups" || route.starts_with("/groups?") {
        return super::bounded_blocking_json(response, 8 * 1024 * 1024);
    }
    response.json().map_err(|error| error.to_string())
}

fn request_empty(
    method: reqwest::Method,
    route: &str,
    body: Option<serde_json::Value>,
) -> Result<(), String> {
    let response = authenticated_request(method, route, body)?;
    if response.status() == reqwest::StatusCode::TOO_MANY_REQUESTS {
        return Err("Whoa, slow down! Too many attempts. Please try again later.".into());
    }
    if response.status().is_success() {
        Ok(())
    } else {
        Err("Delight Social could not finish that request.".into())
    }
}

fn device_directory(user_id: &str) -> Result<Vec<DeviceIdentity>, String> {
    let response: DevicesResponse = request(
        reqwest::Method::GET,
        &format!("/users/{user_id}/devices"),
        None,
    )?;
    if response.devices.is_empty() {
        return Err("This Delight account does not have an active encryption device.".into());
    }
    Ok(response.devices)
}

fn identity_fingerprint(user_id: &str, devices: &[DeviceIdentity]) -> String {
    let mut ordered = devices.iter().collect::<Vec<_>>();
    ordered.sort_by(|left, right| left.device_id.cmp(&right.device_id));
    let mut digest = Sha256::new();
    digest.update(b"bloom-social-device-directory-v1\0");
    digest.update(user_id.as_bytes());
    for device in ordered {
        digest.update([0]);
        digest.update(device.device_id.as_bytes());
        digest.update([0]);
        digest.update(device.curve25519_key.as_bytes());
        digest.update([0]);
        digest.update(device.ed25519_key.as_bytes());
    }
    digest.finalize().iter().map(|byte| format!("{byte:02x}")).collect()
}

fn observe_contact_identity(
    vault: &mut SocialVault,
    friend_id: &str,
    observed: &str,
) -> String {
    let current_time = timestamp();
    let record = vault
        .contact_security
        .entry(friend_id.to_string())
        .or_insert_with(|| ContactSecurityRecord {
            known_fingerprint: observed.to_string(),
            observed_fingerprint: observed.to_string(),
            verified_fingerprint: None,
            verified_at: None,
            first_seen_at: current_time,
            last_changed_at: None,
        });
    if record.observed_fingerprint != observed {
        record.observed_fingerprint = observed.to_string();
        record.last_changed_at = Some(current_time);
    }
    if record.known_fingerprint != record.observed_fingerprint {
        "key_changed".into()
    } else if record.verified_fingerprint.as_deref() == Some(record.known_fingerprint.as_str()) {
        "verified".into()
    } else {
        "not_verified".into()
    }
}

fn safety_number(
    local_user_id: &str,
    local_fingerprint: &str,
    friend_id: &str,
    friend_fingerprint: &str,
) -> (String, String) {
    let mut identities = [
        (local_user_id, local_fingerprint),
        (friend_id, friend_fingerprint),
    ];
    identities.sort_by(|left, right| left.0.cmp(right.0));
    let payload = serde_json::json!({
        "type": "bloom.social.verification",
        "version": 1,
        "identities": identities.iter().map(|(id, fingerprint)| serde_json::json!({
            "userId": id,
            "fingerprint": fingerprint,
        })).collect::<Vec<_>>(),
    });
    let canonical = serde_json::to_vec(&payload).unwrap_or_default();
    let digest = Sha512::digest(&canonical);
    let groups = (0..12)
        .map(|index| {
            let offset = index * 4;
            let value = u32::from_be_bytes(digest[offset..offset + 4].try_into().unwrap());
            format!("{:05}", value % 100_000)
        })
        .collect::<Vec<_>>()
        .join(" ");
    (groups, URL_SAFE_NO_PAD.encode(canonical))
}

fn encryption_details(
    vault: &mut SocialVault,
    friend_id: &str,
    decision: Option<bool>,
) -> Result<SocialEncryptionDetails, String> {
    let local = vault
        .profile
        .as_ref()
        .ok_or_else(|| "Sign in to Delight Social first.".to_string())?;
    let local_id = local.id.clone();
    let local_devices = device_directory(&local_id)?;
    let friend_devices = device_directory(friend_id)?;
    let local_fingerprint = identity_fingerprint(&local_id, &local_devices);
    let friend_fingerprint = identity_fingerprint(friend_id, &friend_devices);
    let mut status = observe_contact_identity(vault, friend_id, &friend_fingerprint);
    if let Some(verified) = decision {
        let record = vault.contact_security.get_mut(friend_id).ok_or("missing identity")?;
        record.known_fingerprint = record.observed_fingerprint.clone();
        record.verified_fingerprint = verified.then(|| record.observed_fingerprint.clone());
        record.verified_at = verified.then(timestamp);
        status = if verified { "verified".into() } else { "not_verified".into() };
    }
    let record = vault.contact_security.get(friend_id).ok_or("missing identity")?;
    let (number, qr_payload) = safety_number(
        &local_id,
        &local_fingerprint,
        friend_id,
        &record.observed_fingerprint,
    );
    Ok(SocialEncryptionDetails {
        friend_id: friend_id.to_string(),
        status,
        safety_number: number,
        qr_payload,
        first_seen_at: record.first_seen_at,
        last_changed_at: record.last_changed_at,
        verified_at: record.verified_at,
        local_device_count: local_devices.len(),
        friend_device_count: friend_devices.len(),
    })
}

fn upload_blob(friend_id: &str, ciphertext: Vec<u8>) -> Result<serde_json::Value, String> {
    let tokens = current_tokens()?;
    let response = http_client()?
        .post(format!("{}/blobs?recipientId={friend_id}", social_endpoint()))
        .bearer_auth(tokens.access_token)
        .header("content-type", "application/octet-stream")
        .body(ciphertext)
        .send()
        .map_err(|error| format!("Delight could not upload the encrypted screenshot: {error}"))?;
    if response.status() == reqwest::StatusCode::TOO_MANY_REQUESTS {
        return Err("Whoa, slow down! Too many attempts. Please try again later.".into());
    }
    if !response.status().is_success() {
        return Err("Delight could not store the encrypted screenshot.".into());
    }
    response.json().map_err(|error| error.to_string())
}

const SCREENSHOT_MAX_BYTES: usize = 8 * 1024 * 1024;
const SCREENSHOT_MAX_EDGE: u32 = 4096;

fn download_blob(blob_id: &str, expected_size: usize) -> Result<Vec<u8>, String> {
    use std::io::Read;
    let tokens = current_tokens()?;
    let response = http_client()?
        .get(format!("{}/blobs/{blob_id}", social_endpoint()))
        .bearer_auth(tokens.access_token)
        .send()
        .map_err(|error| format!("Delight could not download an encrypted screenshot: {error}"))?;
    if response.status() == reqwest::StatusCode::TOO_MANY_REQUESTS {
        return Err("Whoa, slow down! Too many attempts. Please try again later.".into());
    }
    if !response.status().is_success() {
        return Err("The encrypted screenshot is unavailable.".into());
    }
    if response.content_length().is_some_and(|size| size != expected_size as u64) {
        return Err("Delight rejected an invalid screenshot size.".into());
    }
    let mut bytes = Vec::new();
    response.take(expected_size as u64 + 1).read_to_end(&mut bytes)
        .map_err(|error| error.to_string())?;
    if bytes.len() != expected_size {
        return Err("Delight rejected an invalid screenshot size.".into());
    }
    Ok(bytes)
}

fn decode_screenshot(input: &[u8], format: Option<image::ImageFormat>) -> Result<image::DynamicImage, String> {
    let reader = image::ImageReader::new(std::io::Cursor::new(input));
    let mut reader = match format {
        Some(format) => image::ImageReader::with_format(reader.into_inner(), format),
        None => reader.with_guessed_format().map_err(|error| error.to_string())?,
    };
    let mut limits = image::Limits::default();
    limits.max_image_width = Some(SCREENSHOT_MAX_EDGE);
    limits.max_image_height = Some(SCREENSHOT_MAX_EDGE);
    limits.max_alloc = Some(144 * 1024 * 1024);
    reader.limits(limits);
    reader.decode().map_err(|_| "Choose a valid PNG, JPEG, or WebP screenshot up to 4096 by 4096 pixels.".into())
}

fn normalize_screenshot(path: &std::path::Path) -> Result<(Vec<u8>, u32, u32), String> {
    use std::io::Read;
    let limit = 32 * 1024 * 1024;
    let file = std::fs::File::open(path)
        .map_err(|error| format!("Delight could not read that screenshot: {error}"))?;
    if file.metadata().map_err(|error| error.to_string())?.len() > limit {
        return Err("That screenshot is too large to process.".into());
    }
    let mut input = Vec::new();
    file.take(limit + 1).read_to_end(&mut input).map_err(|error| error.to_string())?;
    if input.len() as u64 > limit {
        return Err("That screenshot is too large to process.".into());
    }
    let image = decode_screenshot(&input, None)?;
    let (width, height) = (image.width(), image.height());
    let mut output = std::io::Cursor::new(Vec::new());
    image
        .write_to(&mut output, image::ImageFormat::Png)
        .map_err(|error| format!("Delight could not normalize that screenshot: {error}"))?;
    let bytes = output.into_inner();
    if bytes.len() > SCREENSHOT_MAX_BYTES {
        return Err("The normalized screenshot is larger than 8 MiB.".into());
    }
    Ok((bytes, width, height))
}

fn encrypt_screenshot(
    friend_id: &str,
    plaintext: &[u8],
    width: u32,
    height: u32,
) -> Result<(AttachmentDescriptor, String), String> {
    let mut content_key = [0u8; 32];
    let mut nonce = [0u8; 12];
    OsRng.fill_bytes(&mut content_key);
    OsRng.fill_bytes(&mut nonce);
    let cipher = Aes256Gcm::new_from_slice(&content_key)
        .map_err(|_| "Delight could not prepare screenshot encryption.".to_string())?;
    let encrypted = cipher
        .encrypt(Nonce::from_slice(&nonce), plaintext)
        .map_err(|_| "Delight could not encrypt that screenshot.".to_string())?;
    let mut ciphertext = Vec::with_capacity(nonce.len() + encrypted.len());
    ciphertext.extend_from_slice(&nonce);
    ciphertext.extend_from_slice(&encrypted);
    let ciphertext_hash = format!("{:x}", Sha256::digest(&ciphertext));
    let uploaded = upload_blob(friend_id, ciphertext)?;
    let blob_id = uploaded
        .get("id")
        .and_then(|value| value.as_str())
        .ok_or_else(|| "Delight did not return an encrypted screenshot ID.".to_string())?
        .to_string();
    Ok((
        AttachmentDescriptor {
            blob_id,
            content_key: URL_SAFE_NO_PAD.encode(content_key),
            mime_type: "image/png".into(),
            width,
            height,
            byte_size: plaintext.len(),
            ciphertext_hash,
        },
        format!("data:image/png;base64,{}", STANDARD.encode(plaintext)),
    ))
}

fn decrypt_screenshot(descriptor: &AttachmentDescriptor) -> Result<String, String> {
    if descriptor.mime_type != "image/png"
        || descriptor.blob_id.len() != 36 || uuid::Uuid::parse_str(&descriptor.blob_id).is_err()
        || !(1..=SCREENSHOT_MAX_BYTES).contains(&descriptor.byte_size)
        || !(1..=SCREENSHOT_MAX_EDGE).contains(&descriptor.width)
        || !(1..=SCREENSHOT_MAX_EDGE).contains(&descriptor.height)
        || descriptor.ciphertext_hash.len() != 64 || !descriptor.ciphertext_hash.bytes().all(|byte| byte.is_ascii_hexdigit())
        || descriptor.content_key.len() != 43
    {
        return Err("Delight rejected invalid screenshot metadata.".into());
    }
    let key = URL_SAFE_NO_PAD
        .decode(&descriptor.content_key)
        .map_err(|_| "The screenshot key is invalid.".to_string())?;
    let ciphertext = download_blob(&descriptor.blob_id, descriptor.byte_size + 28)?;
    if format!("{:x}", Sha256::digest(&ciphertext)) != descriptor.ciphertext_hash {
        return Err("Delight rejected a damaged encrypted screenshot.".into());
    }
    let cipher = Aes256Gcm::new_from_slice(&key)
        .map_err(|_| "The screenshot key is invalid.".to_string())?;
    let plaintext = cipher
        .decrypt(Nonce::from_slice(&ciphertext[..12]), &ciphertext[12..])
        .map_err(|_| "Delight could not authenticate this screenshot.".to_string())?;
    if plaintext.len() != descriptor.byte_size {
        return Err("Delight rejected mismatched screenshot details.".into());
    }
    let decoded = decode_screenshot(&plaintext, Some(image::ImageFormat::Png))?;
    if (decoded.width(), decoded.height()) != (descriptor.width, descriptor.height) {
        return Err("Delight rejected mismatched screenshot details.".into());
    }
    Ok(format!(
        "data:{};base64,{}",
        descriptor.mime_type,
        STANDARD.encode(plaintext)
    ))
}

fn identity_keys() -> Result<(String, String), String> {
    let vault = load_vault()?;
    let keys = load_account(&vault)?.identity_keys();
    Ok((keys.curve25519.to_base64(), keys.ed25519.to_base64()))
}

fn device_proof_message(
    kind: &str,
    user_id: &str,
    credential: &str,
    device_id: &str,
    curve25519_key: &str,
    ed25519_key: &str,
) -> String {
    let credential_digest = Sha256::digest(credential.as_bytes())
        .iter()
        .map(|byte| format!("{byte:02x}"))
        .collect::<String>();
    format!(
        "bloom.social.device-proof.v1\n{kind}\n{user_id}\n{credential_digest}\n{device_id}\n{curve25519_key}\n{ed25519_key}"
    )
}

fn device_proof(
    kind: &str,
    user_id: &str,
    credential: &str,
    device_id: &str,
    curve25519_key: &str,
    ed25519_key: &str,
) -> Result<String, String> {
    let vault = load_vault()?;
    let account = load_account(&vault)?;
    Ok(account
        .sign(&device_proof_message(
            kind,
            user_id,
            credential,
            device_id,
            curve25519_key,
            ed25519_key,
        ))
        .to_base64())
}

fn upload_prekeys() -> Result<(), String> {
    let mut vault = load_vault()?;
    let mut account = load_account(&vault)?;
    if account.one_time_keys().len() < 25 {
        account.generate_one_time_keys(50);
    }
    let keys = account
        .one_time_keys()
        .into_iter()
        .map(|(id, key)| serde_json::json!({ "id": id.to_base64(), "key": key.to_base64() }))
        .collect::<Vec<_>>();
    if !keys.is_empty() {
        request_empty(
            reqwest::Method::PUT,
            "/prekeys",
            Some(serde_json::json!({ "keys": keys })),
        )?;
        account.mark_keys_as_published();
        save_account(&mut vault, &account)?;
        save_vault(&vault)?;
    }
    Ok(())
}

#[tauri::command]
pub async fn social_prepare_sign_in() -> Result<SocialAuthStart, String> {
    tauri::async_runtime::spawn_blocking(|| {
        let verifier = random_urlsafe(48);
        let challenge = URL_SAFE_NO_PAD.encode(Sha256::digest(verifier.as_bytes()));
        let state = random_urlsafe(32);
        let authorization_url = format!("{SOCIAL_AUTH}?challenge={challenge}&state={state}");
        auth_runtime()
            .lock()
            .map_err(|_| "The sign-in manager is busy.".to_string())?
            .attempt = Some(AuthAttempt {
            verifier,
            challenge,
            state,
        });
        Ok(SocialAuthStart { authorization_url })
    })
    .await
    .map_err(|error| error.to_string())?
}

#[tauri::command]
pub async fn social_poll_sign_in() -> Result<Option<SocialSessionState>, String> {
    tauri::async_runtime::spawn_blocking(|| {
        let (verifier, challenge, state) = {
            let runtime = auth_runtime().lock().map_err(|_| "The sign-in manager is busy.".to_string())?;
            let Some(attempt) = runtime.attempt.as_ref() else { return Ok(None); };
            (attempt.verifier.clone(), attempt.challenge.clone(), attempt.state.clone())
        };
        let response = http_client()?.post(format!("{}/native/status", social_endpoint())).json(&serde_json::json!({
            "challenge": challenge, "state": state,
        })).send().map_err(|error| format!("Delight could not check account approval: {error}"))?;
        if response.status() == reqwest::StatusCode::ACCEPTED { return Ok(None); }
        if response.status() == reqwest::StatusCode::FORBIDDEN {
            auth_runtime().lock().map_err(|_| "The sign-in manager is busy.".to_string())?.attempt = None;
            return Err("Delight account connection was cancelled.".into());
        }
        if response.status() == reqwest::StatusCode::TOO_MANY_REQUESTS {
            return Err("Whoa, slow down! Too many attempts. Please try again later.".into());
        }
        if !response.status().is_success() {
            return Err("Delight could not check that account approval. Try connecting again.".into());
        }
        let approval: NativeApproval = response.json().map_err(|error| error.to_string())?;
        if Uuid::parse_str(&approval.profile).is_err() {
            return Err("Delight sign-in returned an invalid account profile.".into());
        }
        let code = approval.code;
        let profile = approval.profile;
        let credential_guard = social_credential_io().lock().map_err(|_| "Delight account restoration is busy.".to_string())?;
        activate_profile(&profile, false)?;
        let (curve, signing) = identity_keys()?;
        let device = device_id()?;
        let proof = device_proof("native", &profile, &code, &device, &curve, &signing)?;
        let response = http_client()?.post(format!("{}/native/exchange", social_endpoint())).json(&serde_json::json!({
            "code": code, "verifier": verifier, "deviceId": device, "deviceName": crate::platform::DEVICE_NAME,
            "curve25519Key": curve, "ed25519Key": signing, "deviceProof": proof,
        })).send().map_err(|error| format!("Delight could not finish sign-in: {error}"))?;
        if response.status() == reqwest::StatusCode::TOO_MANY_REQUESTS {
            return Err("Whoa, slow down! Too many attempts. Please try again later.".into());
        }
        if !response.status().is_success() { return Err("Delight could not verify that sign-in. Please try again.".into()); }
        let bundle: TokenBundle = response.json().map_err(|error| error.to_string())?;
        if bundle.user.as_ref().map(|user| user.id.as_str()) != Some(profile.as_str()) {
            return Err("Delight rejected a mismatched account profile.".into());
        }
        save_tokens(&bundle)?;
        let mut vault = load_vault()?;
        vault.profile = bundle.user.clone();
        save_vault(&vault)?;
        drop(credential_guard);
        if let Err(error) = upload_prekeys() {
            eprintln!("[Delight Social] signed in, but prekey upload will retry later: {error}");
        }
        auth_runtime().lock().map_err(|_| "The sign-in manager is busy.".to_string())?.attempt = None;
        Ok(Some(SocialSessionState { signed_in: true, user: bundle.user, needs_username: bundle.needs_username.unwrap_or(false) }))
    }).await.map_err(|error| error.to_string())?
}

fn restore_session() -> Result<SocialSessionState, String> {
    let signed_out = || SocialSessionState { signed_in: false, user: None, needs_username: false };
    if load_tokens().is_none() {
        return Ok(signed_out());
    }
    let result = request::<MeResponse>(reqwest::Method::GET, "/me", None);
    let _vault_guard = social_vault_io().lock().map_err(|_| "Delight Social's local message store is busy.".to_string())?;
    let _credential_guard = social_credential_io().lock().map_err(|_| "Delight account restoration is busy.".to_string())?;
    // Sign-out may have completed while /me was in flight. Never reactivate that profile.
    if load_tokens().is_none() {
        return Ok(signed_out());
    }
    match result {
        Ok(me) => {
            if active_profile().is_none() {
                activate_profile(&me.user.id, true)?;
            }
            if active_profile().as_deref() != Some(me.user.id.as_str()) {
                return Err("The Delight account changed. Try again.".into());
            }
            // Credential Manager can survive removal of the encrypted local vault.
            // Never use that old session to send with a newly generated identity.
            if let (Some(id), Some(curve), Some(signing)) = (me.device_id, me.curve25519_key, me.ed25519_key) {
                if identity_keys()? != (curve,signing) {
                    delete_secret(&profile_secret("tokens"))?;
                    return Ok(signed_out());
                }
                if get_secret(&profile_secret("device-id")).as_deref()!=Some(&id) {
                    set_secret(&profile_secret("device-id"),&id)?;
                }
            }
            let mut vault = load_vault()?;
            vault.profile = Some(me.user.clone());
            save_vault(&vault)?;
            Ok(SocialSessionState { signed_in: true, user: Some(me.user), needs_username: me.needs_username })
        }
        Err(error) if error.contains("sign-in expired") => { delete_secret(&profile_secret("tokens"))?; Ok(signed_out()) }
        Err(error) => {
            // Preserve the last verified profile during temporary service/network failures.
            let cached = load_vault()?.profile;
            if cached.is_some() {
                eprintln!("[Delight Social] session refresh deferred: {error}");
                Ok(SocialSessionState { signed_in: true, user: cached, needs_username: false })
            } else {
                Err(error)
            }
        }
    }
}

#[derive(Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
struct PairingRequest {
    profile: Uuid,
    device: Uuid,
    curve: String,
    signing: String,
}

#[tauri::command]
pub async fn social_pairing_request() -> Result<String, String> {
    player_task(|| {
        let _guard = social_vault_io().lock().map_err(|_| "Friends is busy.")?;
        let (curve, signing) = identity_keys()?;
        let profile = active_profile().ok_or("Select a Minecraft account.")?;
        let request = PairingRequest {
            profile: Uuid::parse_str(&profile).map_err(|_| "Invalid account.")?,
            device: Uuid::parse_str(&device_id()?).map_err(|_| "Invalid device.")?,
            curve, signing,
        };
        serde_json::to_string(&request).map_err(|e| e.to_string())
    }).await.map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn social_approve_pairing(request: String) -> Result<String, String> {
    player_task(move || {
        if request.len() > 1024 { return Err("Invalid device request.".into()); }
        let target: PairingRequest = serde_json::from_str(&request).map_err(|_| "Invalid device request.")?;
        let _guard = social_vault_io().lock().map_err(|_| "Friends is busy.")?;
        let profile = active_profile().ok_or("Select a Minecraft account.")?;
        if target.profile.to_string() != profile || target.device.to_string() == device_id()? {
            return Err("Use a request from another device on this Minecraft account.".into());
        }
        for key in [&target.curve, &target.signing] {
            if base64::engine::general_purpose::STANDARD_NO_PAD.decode(key).map(|k| k.len()).ok() != Some(32) {
                return Err("Invalid device identity.".into());
            }
        }
        let message = format!("bloom.social.device-approval.v1\n{}\n{}\n{}\n{}", profile, target.device, target.curve, target.signing);
        let signature = load_account(&load_vault()?)?.sign(&message).to_base64();
        Ok(serde_json::json!({"signerDeviceId":device_id()?,"signature":signature}).to_string())
    }).await.map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn social_session_state(device_approval: Option<String>) -> Result<SocialSessionState, String> {
    #[cfg(windows)]
    let _registration = crate::account_purge::REGISTRATION.read().await;
    #[cfg(windows)]
    if crate::account_purge::pending() {
        return Err("Account deletion is pending. Finish it before reconnecting.".into());
    }
    let Some(stored) = super::saved_session() else {
        return Ok(SocialSessionState { signed_in: false, user: None, needs_username: false });
    };
    let expected = Uuid::parse_str(&stored.uuid).map_err(|_| "Invalid Minecraft profile.")?.to_string();
    let cached = player_task(|| Ok(load_tokens().is_some_and(|t| t.refresh_expires_at > timestamp()))).await.map_err(|e| e.to_string())??;
    if cached {
        let state=player_task(restore_session).await.map_err(|e|e.to_string())??;
        if state.signed_in && state.user.as_ref().is_some_and(|u|u.id==expected) { return Ok(state); }
    }
    let _proof = PLAYER_PROOF_IO.lock().await;
    if selected_player().as_ref() != Some(&expected) { return Err("Minecraft account changed.".into()); }
    let session = super::launch_session(&stored).await?;
    if Uuid::parse_str(&session.uuid).ok().map(|id| id.to_string()).as_ref()!=Some(&expected) {return Err("Minecraft account changed.".into());}
    player_task(move || {
        if active_profile().as_ref()!=Some(&expected) {return Err("Minecraft account changed.".into());}
        let _vault=social_vault_io().lock().map_err(|_| "Friends is busy.")?;
        let _guard=social_credential_io().lock().map_err(|_| "Friends is busy.")?;
        let (curve,signing)=identity_keys()?;
        let client=http_client()?;
        let challenge=client.post(format!("{}/native/player/challenge",social_endpoint()))
            .json(&serde_json::json!({"profileId":&expected})).send().map_err(|_| "Friends is reconnecting.")?;
        if !challenge.status().is_success(){return Err(format!("Friends sign-in unavailable ({}).",challenge.status().as_u16()));}
        let proof:serde_json::Value=challenge.json().map_err(|_| "Invalid Friends identity challenge.")?;
        let server_id=proof["serverId"].as_str().ok_or("Invalid Friends identity challenge.")?.to_owned();
        super::join_minecraft_challenge_blocking(&session,&server_id)?;
        let device=device_id()?;
        let proof=device_proof("player",&expected,&server_id,&device,&curve,&signing)?;
        let approval = device_approval.as_deref().map(|input| {
            if input.len() > 1024 { return Err("Invalid device approval."); }
            serde_json::from_str::<serde_json::Value>(input).map_err(|_| "Invalid device approval.")
        }).transpose()?;
        let response=client.post(format!("{}/native/player",social_endpoint()))
            .json(&serde_json::json!({"serverId":server_id,"profileName":session.username,"recognizeDevice":true,"deviceApproval":approval,"deviceProof":proof,"deviceId":device,"deviceName":crate::platform::DEVICE_NAME,"curve25519Key":curve,"ed25519Key":signing}))
            .send().map_err(|_| "Friends is reconnecting.")?;
        if !response.status().is_success() {
            let status=response.status();
            let data=response.json::<serde_json::Value>().unwrap_or_default();
            match (status.as_u16(),data["error"].as_str()) {
                (403,Some("device_approval_required")) => return Err("device_approval_required".into()),
                (429,Some("device_storage_limit")) => return Err("device_storage_limit".into()),
                _ => (),
            }
            return Err(format!("Friends sign-in unavailable ({}).",status.as_u16()));
        }
        let bundle:TokenBundle=response.json().map_err(|_| "Invalid Friends session.")?;
        if bundle.user.as_ref().map(|u|u.id.as_str()) != Some(expected.as_str()){return Err("Unexpected Minecraft player.".into());}
        if let Some(id)=bundle.recognized_id.as_ref() {
            Uuid::parse_str(id).map_err(|_| "Invalid Friends device.")?;
            set_secret(&profile_secret("device-id"),id)?;
        }
        save_tokens(&bundle)?;
        let mut vault=load_vault()?;vault.profile=bundle.user.clone();save_vault(&vault)?;
        drop(_guard);
        if let Err(error) = upload_prekeys() {
            eprintln!("[Delight Social] signed in, but prekey upload will retry later: {error}");
        }
        Ok(SocialSessionState{signed_in:true,user:bundle.user,needs_username:false})
    }).await.map_err(|e|e.to_string())?
}

pub(super) fn party_connection_file(player: &str) -> Option<std::path::PathBuf> {
    let id = Uuid::parse_str(player).ok()?;
    Some(bloom_data_dir().ok()?.join(format!("party-connection-{id}.json")))
}

fn current_connection(player: &str) -> Option<serde_json::Value> {
    let bytes = std::fs::read(party_connection_file(player)?).ok()?;
    let value: serde_json::Value = serde_json::from_slice(&bytes).ok()?;
    let age = timestamp().checked_sub(value["time"].as_u64()?)?;
    (age < 12000 && value["visit"].is_string() && value["server"].is_string()).then_some(value)
}

// Renew only the specific visit the player shared, even when the drawer is closed.
fn monitor_party_share(player: String, party: String, connection: serde_json::Value, lease: String) {
    std::thread::spawn(move || {
        PLAYER_SCOPE.with(|scope| scope.replace(Some(player.clone())));
        loop {
            std::thread::sleep(std::time::Duration::from_secs(5));
            let live = selected_player().as_ref() == Some(&player) && current_connection(&player)
                .is_some_and(|c| c["visit"] == connection["visit"] && c["server"] == connection["server"]);
            let action = if live { "renew" } else { "stop" };
            let update = serde_json::json!({"action":action,"partyId":party,"lease":lease});
            if request::<serde_json::Value>(reqwest::Method::POST, "/party", Some(update)).is_err() || !live { break; }
        }
    });
}

#[tauri::command]
pub async fn social_party(player: String, change: Option<serde_json::Value>) -> Result<serde_json::Value,String> {
    player_task(move || {
        if active_profile().as_ref() != Some(&player) { return Err("Minecraft account changed.".into()); }
        let connection = current_connection(&player);
        let mut change = change;
        let mut monitor = None;
        if let Some(body) = change.as_mut() {
            if body["action"] == "share" {
                let live = connection.as_ref().ok_or("No server detected. Sharing requires a multiplayer connection and Delight Cosmetics on a supported Fabric instance.")?;
                if body["visit"] != live["visit"] { return Err("Your Minecraft server changed. Reopen the player menu.".into()); }
                let party = body["partyId"].as_str().ok_or("Your party changed.")?.to_owned();
                let lease = Uuid::new_v4().to_string();
                body["server"] = live["server"].clone();
                body["lease"] = lease.clone().into();
                monitor = Some((party,live.clone(),lease));
            }
        }
        let method = if change.is_some() { reqwest::Method::POST } else { reqwest::Method::GET };
        let mut state: serde_json::Value = request(method, "/party", change)?;
        state["currentServer"] = connection.into();
        if let Some((party,live,lease)) = monitor { monitor_party_share(player,party,live,lease); }
        Ok(state)
    }).await.map_err(|e|e.to_string())?
}

async fn verified_panel(player: String, action: &'static str) -> Result<serde_json::Value,String> {
    #[cfg(windows)]
    let _registration = crate::account_purge::REGISTRATION.read().await;
    #[cfg(windows)]
    if crate::account_purge::pending() {
        return Err("Account deletion is pending. Finish it before reconnecting.".into());
    }
    let _proof = PLAYER_PROOF_IO.lock().await;
    let stored = super::saved_session().ok_or("Sign in to Minecraft to check this account.")?;
    if !super::microsoft_auth::same_uuid(&stored.uuid, &player) { return Err("Minecraft account changed.".into()); }
    let session = super::launch_session(&stored).await?;
    return player_task(move || {
        if selected_player().as_ref() != Some(&player) { return Err("Minecraft account changed.".into()); }
        let client = http_client()?;
        let endpoint = format!("{}/native/account-panel",social_endpoint());
        let post = |url: &str, body| -> Result<serde_json::Value,String> {
            let response = client.post(url).json(&body).send().map_err(|_| "Couldn’t reach the Delight account service.")?;
            match response.status().as_u16() {
                200 | 201 => super::bounded_blocking_json(response, 8192),
                403 => Err("This player does not have permission for that action.".into()),
                404 => Err("Account service unavailable. Check for an update and try again.".into()),
                429 => Err("Too many attempts. Please try again later.".into()),
                _ => Err("Couldn’t verify this Minecraft account. Try again.".into()),
            }
        };
        let challenge = post(&format!("{endpoint}/challenge"),serde_json::json!({"profileId":player,"action":action}))?;
        let server = challenge["serverId"].as_str().ok_or("Invalid account challenge.")?;
        super::join_minecraft_challenge_blocking(&session,server)?;
        if selected_player().as_ref() != Some(&player) { return Err("Minecraft account changed.".into()); }
        let mut data = serde_json::json!({"serverId":server,"profileName":session.username,"action":action});
        if action=="recover" {
            let _vault=social_vault_io().lock().map_err(|_| "Friends is busy.")?;
            let (curve,signing)=identity_keys()?;
            let device=device_id()?;
            let signature=device_proof(action,&player,server,&device,&curve,&signing)?;
            data["deviceId"]=device.into();
            data["deviceProof"]=signature.into();
            data["curve25519Key"]=curve.into();
            data["ed25519Key"]=signing.into();
        }
        post(&endpoint,data)
    }).await.map_err(|e|e.to_string())?;
}

#[tauri::command]
pub async fn social_recovery_status(player: String, attempt: String, cancel: bool) -> Result<serde_json::Value,String> {
    let player = Uuid::parse_str(&player).map_err(|_| "Invalid player.")?.to_string();
    player_task(move || {
        if selected_player().as_ref()!=Some(&player) || attempt.len()!=43 { return Err("Minecraft account changed.".into()); }
        let response=http_client()?.post(format!("{}/native/recovery",social_endpoint()))
            .json(&serde_json::json!({"attempt":attempt,"cancel":cancel})).send()
            .map_err(|_| "Could not reach Friends. Check your connection and try again.")?;
        if !response.status().is_success() {return Err("Could not verify sign-in. Try again.".into());}
        super::bounded_blocking_json(response,1024)
    }).await.map_err(|e|e.to_string())?
}

#[tauri::command]
pub async fn social_player_settings(player: String, action: String, hidden: Option<bool>) -> Result<serde_json::Value,String> {
    let player = Uuid::parse_str(&player).map_err(|_| "Invalid Minecraft player.")?.to_string();
    match action.as_str() {
        "accountStatus" => return verified_panel(player,"status").await,
        "accountLinkCode" => return verified_panel(player,"linkCode").await,
        "recover" => return verified_panel(player,"recover").await,
        _ => (),
    }
    player_task(move || {
        if active_profile().as_ref()!=Some(&player){return Err("Minecraft account changed.".into());}
        match action.as_str() {
            "visibility" => request(reqwest::Method::GET,"/me/visibility",None),
            "setVisibility" => request(reqwest::Method::PUT,"/me/visibility",Some(serde_json::json!({"hidden":hidden}))),
            "linkStatus" => request(reqwest::Method::GET,"/me/link-status",None),
            "linkCode" => request(reqwest::Method::POST,"/me/link-code?checkLink=1",None),
            _ => Err("Unknown player setting.".into()),
        }
    }).await.map_err(|e|e.to_string())?
}

#[tauri::command]
pub async fn social_set_username(username: String) -> Result<SocialUser, String> {
    player_task(move || {
        let value: serde_json::Value = request(
            reqwest::Method::PUT,
            "/me/username",
            Some(serde_json::json!({ "username": username })),
        )?;
        let user: SocialUser =
            serde_json::from_value(value.get("user").cloned().ok_or("missing user")?)
                .map_err(|error| error.to_string())?;
        let mut vault = load_vault()?;
        vault.profile = Some(user.clone());
        save_vault(&vault)?;
        Ok(user)
    })
    .await
    .map_err(|error| error.to_string())?
}

fn advance_envelope_cursor(vault: &mut SocialVault, groups: bool, sequence: u64) {
    if groups {
        vault.group_cursor = vault.group_cursor.max(sequence);
    } else {
        vault.cursor = vault.cursor.max(sequence);
    }
}

fn admit_incoming_screenshot(vault: &SocialVault, sender: &str, attachment: &AttachmentDescriptor) -> bool {
    if attachment.byte_size > SCREENSHOT_MAX_BYTES { return false; }
    let encoded = 64 + attachment.byte_size.div_ceil(3) * 4;
    let mut total = encoded;
    let mut peer = encoded;
    for message in &vault.messages {
        let Some(image) = &message.image_data_url else { continue; };
        if message.attachment.as_ref().is_some_and(|known| known.blob_id == attachment.blob_id ||
            known.ciphertext_hash.eq_ignore_ascii_case(&attachment.ciphertext_hash)) { return false; }
        total = total.saturating_add(image.len());
        if message.sender_id == sender { peer = peer.saturating_add(image.len()); }
    }
    total <= 64 * 1024 * 1024 && peer <= 16 * 1024 * 1024
}

fn prune_expired_messages(vault: &mut SocialVault) {
    let cutoff = timestamp().saturating_sub(MESSAGE_RETENTION_MS);
    vault.messages.retain(|message| {
        (message.pinned && (message.image_data_url.is_none() || message.local_image_pin.unwrap_or(true)))
            || message.created_at > cutoff
            || message.delivery_state == "pending"
            || message.delivery_state == "failed"
    });
}

fn create_inbound_session(
    vault: &mut SocialVault,
    account: &mut Account,
    session_key: &str,
    sender_curve25519_key: &str,
    prekey: &vodozemac::olm::PreKeyMessage,
) -> Result<Vec<u8>, String> {
    let curve = Curve25519PublicKey::from_base64(sender_curve25519_key)
        .map_err(|_| "The sender's encryption identity was invalid.".to_string())?;
    let result = account
        .create_inbound_session(SessionConfig::version_1(), curve, prekey)
        .map_err(|_| "Delight could not establish the encrypted conversation.".to_string())?;
    save_session(vault, session_key, &result.session)?;
    Ok(result.plaintext)
}

fn decrypt_envelopes(vault: &mut SocialVault, groups: bool) -> Result<Option<String>, String> {
    let cursor = if groups {
        vault.group_cursor
    } else {
        vault.cursor
    };
    let route = if groups {
        "group-envelopes"
    } else {
        "envelopes"
    };
    let response: EnvelopeResponse = request(
        reqwest::Method::GET,
        &format!("/{route}?after={cursor}"),
        None,
    )?;
    if response.envelopes.is_empty() {
        return Ok(None);
    }
    let mut account = load_account(vault)?;
    let mut warning = None;
    let local_device = device_id()?;
    for envelope in response.envelopes {
        let message: OlmMessage = match serde_json::from_str(&envelope.ciphertext) {
            Ok(message) => message,
            Err(_) => {
                warning.get_or_insert_with(|| {
                    "Delight skipped a damaged encrypted message.".to_string()
                });
                advance_envelope_cursor(vault, groups, envelope.sequence);
                continue;
            }
        };
        let inbound_session_key =
            format!("in:{}:{}", envelope.sender_id, envelope.sender_device_id);
        let plaintext = match (&message, load_session(vault, &inbound_session_key)?) {
            (_, Some(mut session)) => {
                match session.decrypt(&message) {
                    Ok(value) => {
                        save_session(vault, &inbound_session_key, &session)?;
                        value
                    }
                    // A sender can legitimately establish a fresh Olm session on
                    // the same device after restoring or rotating its local vault.
                    // Replace the stale inbound session when the new message proves
                    // itself with a valid pre-key instead of retrying the old ratchet.
                    Err(_) => {
                        match &message {
                            OlmMessage::PreKey(prekey) => match create_inbound_session(
                                vault,
                                &mut account,
                                &inbound_session_key,
                                &envelope.sender_curve25519_key,
                                prekey,
                            ) {
                                Ok(value) => value,
                                Err(_) => {
                                    warning.get_or_insert_with(|| "Delight skipped a message whose encryption session could not be renewed.".to_string());
                                    advance_envelope_cursor(vault, groups, envelope.sequence);
                                    continue;
                                }
                            },
                            _ => {
                                warning.get_or_insert_with(|| "Delight skipped a message from an expired encryption session.".to_string());
                                advance_envelope_cursor(vault, groups, envelope.sequence);
                                continue;
                            }
                        }
                    }
                }
            }
            (OlmMessage::PreKey(prekey), None) => match create_inbound_session(
                vault,
                &mut account,
                &inbound_session_key,
                &envelope.sender_curve25519_key,
                prekey,
            ) {
                Ok(value) => value,
                Err(_) => {
                    warning.get_or_insert_with(|| "Delight skipped a message whose encryption session could not be established.".to_string());
                    advance_envelope_cursor(vault, groups, envelope.sequence);
                    continue;
                }
            },
            _ => {
                warning.get_or_insert_with(|| "Delight skipped a message sent before its encryption session was established.".to_string());
                advance_envelope_cursor(vault, groups, envelope.sequence);
                continue;
            }
        };
        let event = match serde_json::from_slice::<AuthenticatedEvent>(&plaintext) {
            Ok(bound) if bound.matches_delivery(&envelope, vault.profile.as_ref().map(|user| user.id.as_str()), &local_device, groups) => bound.event,
            Ok(_) => {
                warning.get_or_insert_with(|| "Delight skipped a message with a mismatched conversation or device.".to_owned());
                advance_envelope_cursor(vault, groups, envelope.sequence);
                continue;
            }
            Err(_) => {
                warning.get_or_insert_with(|| {
                    "Delight could not verify the message context. Both participants need an updated launcher.".to_string()
                });
                advance_envelope_cursor(vault, groups, envelope.sequence);
                continue;
            }
        };
        if event.version != 1
            || event.kind != envelope.event_kind
            || !["message", "reaction", "pin", "edit"].contains(&event.kind.as_str())
        {
            warning.get_or_insert_with(|| {
                "Delight skipped an unsupported encrypted message.".to_string()
            });
            advance_envelope_cursor(vault, groups, envelope.sequence);
            continue;
        }
        if event.kind == "pin" {
            let Some(target_id) = event.target_id.as_ref().filter(|value| !value.is_empty()) else {
                warning
                    .get_or_insert_with(|| "Delight skipped an invalid encrypted pin.".to_string());
                advance_envelope_cursor(vault, groups, envelope.sequence);
                continue;
            };
            let operation = event.operation.as_deref();
            let updating = operation == Some("update");
            let pinned = operation == Some("add") || updating;
            if !pinned && operation != Some("remove") {
                warning
                    .get_or_insert_with(|| "Delight skipped an invalid encrypted pin.".to_string());
                advance_envelope_cursor(vault, groups, envelope.sequence);
                continue;
            }
            if let Some(message) = vault
                .messages
                .iter_mut()
                .find(|message| message.id == *target_id && message.conversation_id == envelope.conversation_id)
            {
                if updating {
                    let valid_text = event.text.as_ref().is_some_and(|text| {
                        !text.trim().is_empty() && text.chars().count() <= 2000
                    });
                    if message.sender_id == envelope.sender_id && valid_text {
                        message.text = event.text.clone();
                        message.edited_at = Some(event.created_at);
                        message.pinned = true;
                    }
                } else {
                    message.pinned = pinned;
                }
            } else if pinned {
                // Missing content has no local original to authenticate its author.
                if event.subject_sender_id.as_deref().is_some_and(|sender| sender != envelope.sender_id) {
                    advance_envelope_cursor(vault, groups, envelope.sequence);
                    continue;
                }
                // A remote pin can refer to existing media but cannot restore a new attachment.
                if event.attachment.is_some() {
                    advance_envelope_cursor(vault, groups, envelope.sequence);
                    continue;
                }
                let image_data_url = None;
                vault.messages.push(SocialMessage {
                    id: target_id.clone(),
                    conversation_id: envelope.conversation_id.clone(),
                    friend_id: if groups {
                        String::new()
                    } else {
                        envelope.sender_id.clone()
                    },
                    group_id: envelope.group_id.clone(),
                    sender_id: envelope.sender_id.clone(),
                    kind: "message".into(),
                    text: event.text.clone(),
                    target_id: None,
                    emoji: None,
                    reaction_operation: None,
                    image_data_url,
                    attachment: event.attachment.clone(),
                    pinned: true,
                    local_image_pin: Some(false),
                    edited_at: updating.then_some(event.created_at),
                    created_at: event
                        .subject_created_at
                        .unwrap_or(event.created_at)
                        .min(envelope.created_at),
                    delivery_state: "delivered".into(),
                });
            }
            advance_envelope_cursor(vault, groups, envelope.sequence);
            continue;
        }
        if event.kind == "edit" && event.operation.as_deref() == Some("edit") {
            let target = event.target_id.as_deref().unwrap_or_default();
            let valid_text = event.text.as_ref().is_some_and(|text| {
                !text.trim().is_empty() && text.chars().count() <= 2000
            });
            if valid_text {
                if let Some(message) = vault.messages.iter_mut().find(|message| {
                    message.id == target
                        && message.sender_id == envelope.sender_id
                        && message.kind == "message"
                        && if groups {
                            message.group_id == envelope.group_id
                        } else {
                            message.group_id.is_none()
                                && message.conversation_id == envelope.conversation_id
                        }
                }) {
                    message.text = event.text.clone();
                    message.edited_at = Some(event.created_at);
                }
            }
            advance_envelope_cursor(vault, groups, envelope.sequence);
            continue;
        }
        if !vault.messages.iter().any(|item| item.id == event.id) {
            if event.attachment.as_ref().is_some_and(|a| !admit_incoming_screenshot(vault, &envelope.sender_id, a)) {
                warning.get_or_insert_with(|| "Delight skipped duplicate media or a screenshot beyond the local storage limit.".to_owned());
                advance_envelope_cursor(vault, groups, envelope.sequence);
                continue;
            }
            let image_data_url = match event
                .attachment
                .as_ref()
                .map(decrypt_screenshot)
                .transpose()
            {
                Ok(value) => value,
                Err(_) => {
                    warning.get_or_insert_with(|| {
                        "Delight skipped a damaged encrypted screenshot.".to_string()
                    });
                    advance_envelope_cursor(vault, groups, envelope.sequence);
                    continue;
                }
            };
            vault.messages.push(SocialMessage {
                id: event.id,
                conversation_id: envelope.conversation_id,
                friend_id: if groups {
                    String::new()
                } else {
                    envelope.sender_id.clone()
                },
                group_id: envelope.group_id,
                sender_id: envelope.sender_id,
                kind: event.kind,
                text: event.text,
                target_id: event.target_id,
                emoji: event.emoji,
                reaction_operation: event.operation,
                image_data_url,
                attachment: event.attachment,
                pinned: false,
                local_image_pin: Some(false),
                edited_at: None,
                created_at: envelope.created_at,
                delivery_state: "delivered".into(),
            });
        }
        advance_envelope_cursor(vault, groups, envelope.sequence);
    }
    save_account(vault, &account)?;
    prune_expired_messages(vault);
    vault.messages.sort_by_key(|message| message.created_at);
    if vault.messages.len() > 10_000 {
        vault.messages.drain(..vault.messages.len() - 10_000);
    }
    Ok(warning)
}

fn decrypt_new_envelopes(vault: &mut SocialVault) -> Result<Option<String>, String> {
    let direct_warning = decrypt_envelopes(vault, false)?;
    let group_warning = decrypt_envelopes(vault, true)?;
    Ok(direct_warning.or(group_warning))
}

fn snapshot() -> Result<SocialSnapshot, String> {
    let account_generation = super::account_generation();
    let me: MeResponse = request(reqwest::Method::GET, "/me", None)?;
    let friends: FriendsResponse = request(reqwest::Method::GET, "/friends", None)?;
    let requests: RequestsResponse = request(reqwest::Method::GET, "/friend-requests", None)?;
    let conversations: ConversationsResponse =
        request(reqwest::Method::GET, "/conversations", None)?;
    let groups = load_groups()?;
    let invites: InstanceInvitesResponse =
        request(reqwest::Method::GET, "/instance-invites", None)?;
    let _vault_guard = social_vault_io()
        .lock()
        .map_err(|_| "Delight Social's local message store is busy.".to_string())?;
    let mut vault = load_vault()?;
    vault.profile = Some(me.user.clone());
    let sync_warning = match decrypt_new_envelopes(&mut vault) {
        Ok(warning) => {
            save_vault(&vault)?;
            warning
        }
        Err(error) => {
            // A stale or damaged envelope must not make the account, friends, and
            // already-decrypted local history disappear. Keep the last known-good
            // vault untouched so a later client can retry the encrypted envelope.
            eprintln!("[Delight Social] encrypted sync paused: {error}");
            vault = load_vault()?;
            Some(error)
        }
    };
    prune_expired_messages(&mut vault);
    save_vault(&vault)?;
    if let Ok(status) = request::<serde_json::Value>(reqwest::Method::GET, "/prekeys", None) {
        if status["available"].as_u64().is_some_and(|available| available < 25) {
            if let Err(error) = upload_prekeys() {
                eprintln!("[Delight Social] prekey replenishment will retry: {error}");
            }
        }
    }
    Ok(SocialSnapshot {
        account_generation,
        session: SocialSessionState {
            signed_in: true,
            user: Some(me.user),
            needs_username: me.needs_username,
        },
        friends: friends.friends,
        requests: SocialFriendRequests {
            incoming: requests.incoming,
            outgoing: requests.outgoing,
        },
        conversations: conversations.conversations,
        groups: groups.groups,
        invites: invites.invites,
        messages: vault.messages,
        sync_warning,
    })
}

#[tauri::command]
pub async fn social_snapshot() -> Result<SocialSnapshot, String> {
    player_task(|| {
        let result = snapshot();
        if let Err(error) = &result {
            eprintln!("[Delight Social] snapshot failed: {error}");
        }
        result
    })
    .await
    .map_err(|error| error.to_string())?
}

#[tauri::command]
pub async fn social_wait_for_updates(cursor: Option<String>) -> Result<SocialChange, String> {
    player_task(move || {
        let route = match cursor.filter(|value| !value.is_empty()) {
            Some(value) => format!("/changes?after={value}&waitMs=15000"),
            None => "/changes?waitMs=0".to_string(),
        };
        request(reqwest::Method::GET, &route, None)
    })
    .await
    .map_err(|error| error.to_string())?
}

#[tauri::command]
pub async fn social_sync_messages() -> Result<SocialMessageSync, String> {
    player_task(|| {
        let _vault_guard = social_vault_io()
            .lock()
            .map_err(|_| "Delight Social's local message store is busy.".to_string())?;
        let mut vault = load_vault()?;
        let sync_warning = match decrypt_new_envelopes(&mut vault) {
            Ok(warning) => warning,
            Err(error) => {
                eprintln!("[Delight Social] incremental encrypted sync paused: {error}");
                vault = load_vault()?;
                Some(error)
            }
        };
        prune_expired_messages(&mut vault);
        save_vault(&vault)?;
        Ok(SocialMessageSync {
            messages: vault.messages,
            sync_warning,
        })
    })
    .await
    .map_err(|error| error.to_string())?
}

#[tauri::command]
pub async fn social_encryption_details(
    friend_id: String,
) -> Result<SocialEncryptionDetails, String> {
    player_task(move || {
        let _vault_guard = social_vault_io()
            .lock()
            .map_err(|_| "Delight Social's local message store is busy.".to_string())?;
        let mut vault = load_vault()?;
        let details = encryption_details(&mut vault, &friend_id, None)?;
        save_vault(&vault)?;
        Ok(details)
    })
    .await
    .map_err(|error| error.to_string())?
}

#[tauri::command]
pub async fn social_acknowledge_identity(
    friend_id: String,
    verified: bool,
) -> Result<SocialEncryptionDetails, String> {
    player_task(move || {
        let _vault_guard = social_vault_io()
            .lock()
            .map_err(|_| "Delight Social's local message store is busy.".to_string())?;
        let mut vault = load_vault()?;
        let details = encryption_details(&mut vault, &friend_id, Some(verified))?;
        save_vault(&vault)?;
        Ok(details)
    })
    .await
    .map_err(|error| error.to_string())?
}

#[tauri::command]
pub async fn social_share_context() -> Result<SocialShareContext, String> {
    player_task(|| share_context_with(restore_session, || request(reqwest::Method::GET, "/friends", None)))
    .await
    .map_err(|error| error.to_string())?
}

fn share_context_with(
    restore: impl FnOnce() -> Result<SocialSessionState, String>,
    friends: impl FnOnce() -> Result<FriendsResponse, String>,
) -> Result<SocialShareContext, String> {
    let session = restore()?;
    if !session.signed_in || session.user.is_none() {
        return Err("Sign in to your Delight account before sharing an instance.".into());
    }
    if session.needs_username {
        return Err("Choose your Delight username in Social before sharing an instance.".into());
    }
    let friends = friends()?;
    Ok(SocialShareContext { session, friends: friends.friends })
}

#[tauri::command]
pub async fn social_send_friend_request(username: String) -> Result<SocialSnapshot, String> {
    player_task(move || {
        request_empty(
            reqwest::Method::POST,
            "/friend-requests",
            Some(serde_json::json!({ "username": username })),
        )?;
        snapshot()
    })
    .await
    .map_err(|error| error.to_string())?
}

#[tauri::command]
pub async fn social_accept_friend_request(user_id: String) -> Result<SocialSnapshot, String> {
    player_task(move || {
        let _: serde_json::Value = request(
            reqwest::Method::POST,
            &format!("/friend-requests/{user_id}/accept"),
            None,
        )?;
        snapshot()
    })
    .await
    .map_err(|error| error.to_string())?
}

#[tauri::command]
pub async fn social_decline_friend_request(user_id: String) -> Result<SocialSnapshot, String> {
    player_task(move || {
        request_empty(
            reqwest::Method::DELETE,
            &format!("/friend-requests/{user_id}"),
            None,
        )?;
        snapshot()
    })
    .await
    .map_err(|error| error.to_string())?
}

#[tauri::command]
pub async fn social_remove_friend(user_id: String) -> Result<SocialSnapshot, String> {
    player_task(move || {
        request_empty(
            reqwest::Method::DELETE,
            &format!("/friends/{user_id}"),
            None,
        )?;
        snapshot()
    })
    .await
    .map_err(|error| error.to_string())?
}

#[tauri::command]
pub async fn social_create_instance_invites(
    request_key: String,
    instance_name: String,
    minecraft_version: String,
    loader: String,
    icon_data_url: Option<String>,
    share_mode: String,
    invites: Vec<SocialInstanceInviteTarget>,
    note: Option<String>,
) -> Result<SocialInstanceInviteSendResult, String> {
    player_task(move || {
        let note = note.map(|value| value.trim().to_string()).filter(|value| !value.is_empty());
        if note.as_ref().is_some_and(|value| value.chars().count() > 280) {
            return Err("Keep the invite message under 280 characters.".into());
        }
        let response: InstanceInvitesResponse = request(
            reqwest::Method::POST,
            "/instance-invites",
            Some(serde_json::json!({
                "requestKey": request_key,
                "instanceName": instance_name,
                "minecraftVersion": minecraft_version,
                "loader": loader,
                "iconDataUrl": icon_data_url,
                "shareMode": share_mode,
                "invites": invites,
            })),
        )?;
        let mut warning = None;
        if let Some(note) = note {
            for invite in response.invites.iter().filter(|invite| response.new_invite_ids.contains(&invite.id)) {
                let event = PlainEvent {
                    version: 1,
                    id: Uuid::new_v4().to_string(),
                    kind: "message".into(),
                    text: Some(note.clone()),
                    target_id: None,
                    emoji: None,
                    operation: None,
                    attachment: None,
                    subject_sender_id: None,
                    subject_created_at: None,
                    created_at: timestamp(),
                };
                if let Err(error) = send_event(invite.recipient.id.clone(), event, None) {
                    eprintln!("[Delight Social] invite note delivery will not block the durable invite: {error}");
                    warning.get_or_insert_with(|| "The invites were sent, but a personal message could not be delivered to every recipient.".to_string());
                }
            }
        }
        Ok(SocialInstanceInviteSendResult { invites: response.invites, warning })
    })
    .await
    .map_err(|error| error.to_string())?
}

#[tauri::command]
pub async fn social_claim_instance_invite(
    invite_id: String,
) -> Result<InstanceInviteClaim, String> {
    player_task(move || {
        request(
            reqwest::Method::POST,
            &format!("/instance-invites/{invite_id}/claim"),
            Some(serde_json::json!({})),
        )
    })
    .await
    .map_err(|error| error.to_string())?
}

fn update_instance_invite(
    invite_id: String,
    action: &str,
    claim_token: Option<String>,
) -> Result<SocialSnapshot, String> {
    let _: serde_json::Value = request(
        reqwest::Method::POST,
        &format!("/instance-invites/{invite_id}/{action}"),
        Some(serde_json::json!({ "claimToken": claim_token })),
    )?;
    snapshot()
}

#[tauri::command]
pub async fn social_complete_instance_invite(
    invite_id: String,
    claim_token: String,
) -> Result<SocialSnapshot, String> {
    player_task(move || {
        update_instance_invite(invite_id, "complete", Some(claim_token))
    })
    .await
    .map_err(|error| error.to_string())?
}

#[tauri::command]
pub async fn social_release_instance_invite(
    invite_id: String,
    claim_token: String,
) -> Result<SocialSnapshot, String> {
    player_task(move || {
        update_instance_invite(invite_id, "release", Some(claim_token))
    })
    .await
    .map_err(|error| error.to_string())?
}

#[tauri::command]
pub async fn social_decline_instance_invite(invite_id: String) -> Result<SocialSnapshot, String> {
    player_task(move || update_instance_invite(invite_id, "decline", None))
        .await
        .map_err(|error| error.to_string())?
}

#[tauri::command]
pub async fn social_revoke_instance_invite(invite_id: String) -> Result<SocialSnapshot, String> {
    player_task(move || update_instance_invite(invite_id, "revoke", None))
        .await
        .map_err(|error| error.to_string())?
}

fn encrypt_for_recipient(
    vault: &mut SocialVault,
    account: &Account,
    recipient_id: &str,
    group_id: Option<&str>,
    event: &PlainEvent,
) -> Result<Vec<serde_json::Value>, String> {
    let mut encrypted = Vec::new();
    let outbound_prefix = format!("out:{recipient_id}:");
    let identity_prefix = format!("{recipient_id}:");
    let directory: DevicesResponse = request(
        reqwest::Method::GET,
        &format!("/users/{recipient_id}/devices"),
        None,
    )?;
    if directory.devices.is_empty() {
        return Err("This person does not have an active encryption device.".into());
    }
    let conversation = group_id.or(directory.conversation_id.as_deref()).ok_or("The Social service must support authenticated conversation IDs.")?;
    let sender = vault.profile.as_ref().ok_or("Delight account profile is unavailable.")?.id.clone();
    let sender_device = device_id()?;
    let observed_fingerprint = identity_fingerprint(recipient_id, &directory.devices);
    if observe_contact_identity(vault, recipient_id, &observed_fingerprint) == "key_changed" {
        save_vault(vault)?;
        return Err("This person's encryption identity changed. Review Encryption before sending.".into());
    }
    let live_identities = directory
        .devices
        .iter()
        .map(|device| (device.device_id.clone(), device.curve25519_key.clone()))
        .collect::<HashMap<_, _>>();

    // A device id can survive a local account reset while its Olm identity changes.
    // Reusing that old outbound session makes every new message undecryptable, so
    // validate the identity behind every cached session before encrypting.
    let cached_targets = vault
        .sessions
        .keys()
        .filter_map(|key| key.strip_prefix(&outbound_prefix).map(str::to_string))
        .collect::<Vec<_>>();
    for device_id in cached_targets {
        let identity_key = format!("{identity_prefix}{device_id}");
        let cached_identity = vault.device_identities.get(&identity_key);
        let live_identity = live_identities.get(&device_id);
        if cached_identity != live_identity {
            vault
                .sessions
                .remove(&format!("{outbound_prefix}{device_id}"));
        }
    }
    vault.device_identities.retain(|key, _| {
        !key.starts_with(&identity_prefix)
            || live_identities.contains_key(&key[identity_prefix.len()..])
    });

    let mut target_devices = vault
        .sessions
        .keys()
        .filter_map(|key| key.strip_prefix(&outbound_prefix).map(str::to_string))
        .collect::<Vec<_>>();
    let excluded = target_devices.join(",");
    let claim_id = Uuid::new_v4();
    let bundles: PrekeyResponse = request(
        reqwest::Method::GET,
        &format!("/users/{recipient_id}/prekey-bundle?exclude={excluded}&claim={claim_id}"),
        None,
    )?;
    vault
        .device_refresh
        .insert(recipient_id.to_string(), timestamp());
    for bundle in &bundles.devices {
        if !target_devices.contains(&bundle.device_id) {
            target_devices.push(bundle.device_id.clone());
        }
        vault.device_identities.insert(
            format!("{identity_prefix}{}", bundle.device_id),
            bundle.curve25519_key.clone(),
        );
    }
    for (device_id, curve_key) in &live_identities {
        if vault
            .sessions
            .contains_key(&format!("{outbound_prefix}{device_id}"))
        {
            vault
                .device_identities
                .insert(format!("{identity_prefix}{device_id}"), curve_key.clone());
        }
    }
    for target in target_devices {
        let outbound_session_key = format!("{outbound_prefix}{target}");
        let mut session = if let Some(session) = load_session(&vault, &outbound_session_key)? {
            session
        } else {
            let bundle = bundles
                .devices
                .iter()
                .find(|bundle| bundle.device_id == target)
                .ok_or_else(|| {
                    "Your friend needs to open Delight Social once before receiving messages."
                        .to_string()
                })?;
            let identity = Curve25519PublicKey::from_base64(&bundle.curve25519_key)
                .map_err(|_| "Your friend's encryption identity was invalid.".to_string())?;
            let one_time = Curve25519PublicKey::from_base64(&bundle.one_time_key)
                .map_err(|_| "Your friend's one-time key was invalid.".to_string())?;
            account
                .create_outbound_session(SessionConfig::version_1(), identity, one_time)
                .map_err(|_| "Delight could not create an encrypted conversation.".to_string())?
        };
        let plaintext = serde_json::to_vec(&AuthenticatedEvent {
            event: event.clone(),
            context: EventContext {
                conversation_id: conversation.to_owned(), group_id: group_id.map(str::to_owned),
                sender: sender.clone(), sender_device: sender_device.clone(),
                recipient: recipient_id.to_owned(), recipient_device: target.clone(),
            },
        }).map_err(|e| e.to_string())?;
        let ciphertext = serde_json::to_string(
            &session
                .encrypt(&plaintext)
                .map_err(|_| "Delight could not encrypt this message.".to_string())?,
        )
        .map_err(|error| error.to_string())?;
        save_session(vault, &outbound_session_key, &session)?;
        encrypted.push(serde_json::json!({ "deviceId": target, "ciphertext": ciphertext }));
    }
    if encrypted.is_empty() {
        return Err(
            "That person needs to open Delight Social once before receiving messages.".into(),
        );
    }
    Ok(encrypted)
}

fn send_event(
    friend_id: String,
    event: PlainEvent,
    local_image_data_url: Option<String>,
) -> Result<SocialMessage, String> {
    let _vault_guard = social_vault_io()
        .lock()
        .map_err(|_| "Delight Social's local message store is busy.".to_string())?;
    let mut vault = load_vault()?;
    if event.operation.as_deref() == Some("reply") {
        let target = event.target_id.as_deref().ok_or("Reply target not found.")?;
        if !vault.messages.iter().any(|message| {
            message.id == target
                && message.friend_id == friend_id
                && message.group_id.is_none()
                && message.kind == "message"
        }) {
            return Err("Reply target not found.".into());
        }
    }
    let account = load_account(&vault)?;
    let encrypted = encrypt_for_recipient(&mut vault, &account, &friend_id, None, &event)?;
    let result: serde_json::Value = request(
        reqwest::Method::POST,
        "/envelopes",
        Some(serde_json::json!({
            "recipientId": friend_id, "clientNonce": event.id, "eventKind": event.kind, "envelopes": encrypted,
        })),
    )?;
    let conversation_id = result
        .get("conversationId")
        .and_then(|value| value.as_str())
        .unwrap_or_default()
        .to_string();
    let message = SocialMessage {
        id: event.id,
        conversation_id,
        friend_id: friend_id.clone(),
        group_id: None,
        sender_id: vault
            .profile
            .as_ref()
            .map(|user| user.id.clone())
            .unwrap_or_default(),
        kind: event.kind,
        text: event.text,
        target_id: event.target_id,
        emoji: event.emoji,
        reaction_operation: event.operation,
        image_data_url: local_image_data_url,
        attachment: event.attachment,
        pinned: false,
        local_image_pin: Some(false),
        edited_at: None,
        created_at: event.created_at,
        delivery_state: "sent".into(),
    };
    vault.messages.push(message.clone());
    save_vault(&vault)?;
    Ok(message)
}

#[tauri::command]
pub async fn social_send_message(
    player: String,
    account_generation: usize,
    friend_id: String,
    text: String,
    reply_to: Option<String>,
) -> Result<SocialMessage, String> {
    chat_task(player, account_generation, move || {
        let body = text.trim().to_string();
        if body.is_empty() || body.chars().count() > 2000 {
            return Err("Messages must contain between 1 and 2,000 characters.".into());
        }
        send_event(
            friend_id,
            PlainEvent {
                version: 1,
                id: Uuid::new_v4().to_string(),
                kind: "message".into(),
                text: Some(body),
                target_id: reply_to.clone(),
                emoji: None,
                operation: reply_to.map(|_| "reply".into()),
                attachment: None,
                subject_sender_id: None,
                subject_created_at: None,
                created_at: timestamp(),
            },
            None,
        )
    })
    .await
    .map_err(|error| error.to_string())?
}

#[tauri::command]
pub async fn social_react(
    player: String,
    account_generation: usize,
    friend_id: String,
    message_id: String,
    emoji: String,
    add: bool,
) -> Result<SocialMessage, String> {
    chat_task(player, account_generation, move || {
        if emoji.is_empty() || emoji.chars().count() > 8 {
            return Err("Choose one Unicode emoji reaction.".into());
        }
        send_event(
            friend_id,
            PlainEvent {
                version: 1,
                id: Uuid::new_v4().to_string(),
                kind: "reaction".into(),
                text: None,
                target_id: Some(message_id),
                emoji: Some(emoji),
                operation: Some(if add { "add" } else { "remove" }.into()),
                attachment: None,
                subject_sender_id: None,
                subject_created_at: None,
                created_at: timestamp(),
            },
            None,
        )
    })
    .await
    .map_err(|error| error.to_string())?
}

#[tauri::command]
pub async fn social_edit_message(
    player: String,
    account_generation: usize,
    friend_id: String,
    message_id: String,
    text: String,
) -> Result<SocialMessage, String> {
    chat_task(player, account_generation, move || {
        let body = text.trim().to_string();
        if body.is_empty() || body.chars().count() > 2000 {
            return Err("Messages must contain between 1 and 2,000 characters.".into());
        }
        let _vault_guard = social_vault_io()
            .lock()
            .map_err(|_| "Delight Social's local message store is busy.".to_string())?;
        let mut vault = load_vault()?;
        let me = vault.profile.as_ref().map(|user| user.id.clone()).ok_or("Delight account profile is unavailable.")?;
        let original = vault.messages.iter().find(|message| {
            message.id == message_id && message.friend_id == friend_id && message.group_id.is_none()
                && message.kind == "message" && message.sender_id == me && message.text.is_some()
        }).cloned().ok_or("You can only edit your own text messages.")?;
        let event = PlainEvent {
            version: 1,
            id: Uuid::new_v4().to_string(),
            kind: if original.pinned { "pin" } else { "edit" }.into(),
            text: Some(body.clone()),
            target_id: Some(message_id.clone()),
            emoji: None,
            operation: Some(if original.pinned { "update" } else { "edit" }.into()),
            attachment: original.attachment.clone(),
            subject_sender_id: Some(me),
            subject_created_at: Some(original.created_at),
            created_at: timestamp(),
        };
        let account = load_account(&vault)?;
        let encrypted = encrypt_for_recipient(&mut vault, &account, &friend_id, None, &event)?;
        let _: serde_json::Value = request(reqwest::Method::POST, "/envelopes", Some(serde_json::json!({
            "recipientId": friend_id, "clientNonce": event.id, "eventKind": event.kind, "envelopes": encrypted,
        })))?;
        let updated = vault.messages.iter_mut().find(|message| message.id == message_id).ok_or("Message not found.")?;
        updated.text = Some(body);
        updated.edited_at = Some(event.created_at);
        let result = updated.clone();
        save_vault(&vault)?;
        Ok(result)
    }).await.map_err(|error| error.to_string())?
}

fn pin_event(message: &SocialMessage, pinned: bool) -> PlainEvent {
    PlainEvent {
        version: 1,
        id: Uuid::new_v4().to_string(),
        kind: "pin".into(),
        text: pinned.then(|| message.text.clone()).flatten(),
        target_id: Some(message.id.clone()),
        emoji: None,
        operation: Some(if pinned { "add" } else { "remove" }.into()),
        attachment: if pinned {
            message.attachment.clone()
        } else {
            None
        },
        subject_sender_id: Some(message.sender_id.clone()),
        subject_created_at: Some(message.created_at),
        created_at: timestamp(),
    }
}

fn update_attachment_retention(
    attachment: Option<&AttachmentDescriptor>,
    pinned: bool,
) -> Result<(), String> {
    if let Some(attachment) = attachment {
        let _: serde_json::Value = request(
            reqwest::Method::PATCH,
            &format!("/blobs/{}", attachment.blob_id),
            Some(serde_json::json!({ "pinned": pinned })),
        )?;
    }
    Ok(())
}

#[tauri::command]
pub async fn social_pin_message(
    player: String,
    account_generation: usize,
    friend_id: String,
    message_id: String,
    pinned: bool,
) -> Result<SocialMessage, String> {
    chat_task(player, account_generation, move || {
        let _vault_guard = social_vault_io()
            .lock()
            .map_err(|_| "Delight Social's local message store is busy.".to_string())?;
        let mut vault = load_vault()?;
        let message = vault.messages.iter().find(|message| message.id == message_id && message.friend_id == friend_id && message.group_id.is_none() && message.kind == "message").cloned().ok_or("Message not found.")?;
        if message.pinned == pinned { return Ok(message); }
        let event = pin_event(&message, pinned);
        let account = load_account(&vault)?;
        let encrypted = encrypt_for_recipient(&mut vault, &account, &friend_id, None, &event)?;
        let _: serde_json::Value = request(reqwest::Method::POST, "/envelopes", Some(serde_json::json!({
            "recipientId": friend_id, "clientNonce": event.id, "eventKind": "pin", "envelopes": encrypted,
        })))?;
        update_attachment_retention(message.attachment.as_ref(), pinned)?;
        let updated = vault.messages.iter_mut().find(|item| item.id == message_id).ok_or("Message not found.")?;
        updated.pinned = pinned;
        updated.local_image_pin = Some(pinned);
        let result = updated.clone();
        prune_expired_messages(&mut vault);
        save_vault(&vault)?;
        Ok(result)
    }).await.map_err(|error| error.to_string())?
}

#[tauri::command]
pub async fn social_send_screenshot(friend_id: String) -> Result<Option<SocialMessage>, String> {
    player_task(move || {
        let Some(path) = rfd::FileDialog::new()
            .add_filter("Screenshot", &["png", "jpg", "jpeg", "webp"])
            .pick_file()
        else {
            return Ok(None);
        };
        let (bytes, width, height) = normalize_screenshot(&path)?;
        let (attachment, image_data_url) = encrypt_screenshot(&friend_id, &bytes, width, height)?;
        send_event(
            friend_id,
            PlainEvent {
                version: 1,
                id: Uuid::new_v4().to_string(),
                kind: "message".into(),
                text: None,
                target_id: None,
                emoji: None,
                operation: None,
                attachment: Some(attachment),
                subject_sender_id: None,
                subject_created_at: None,
                created_at: timestamp(),
            },
            Some(image_data_url),
        )
        .map(Some)
    })
    .await
    .map_err(|error| error.to_string())?
}

#[tauri::command]
pub async fn social_create_group(
    name: String,
    member_ids: Vec<String>,
) -> Result<SocialSnapshot, String> {
    player_task(move || {
        let _: serde_json::Value = request(
            reqwest::Method::POST,
            "/groups",
            Some(serde_json::json!({ "name": name, "memberIds": member_ids })),
        )?;
        snapshot()
    })
    .await
    .map_err(|error| error.to_string())?
}

#[tauri::command]
pub async fn social_update_group(
    group_id: String,
    name: Option<String>,
    icon_data_url: Option<String>,
) -> Result<SocialSnapshot, String> {
    player_task(move || {
        let mut body = serde_json::Map::new();
        if let Some(name) = name {
            body.insert("name".into(), serde_json::Value::String(name));
        }
        if let Some(icon) = icon_data_url {
            body.insert("iconDataUrl".into(), serde_json::Value::String(icon));
        }
        let _: serde_json::Value = request(
            reqwest::Method::PATCH,
            &format!("/groups/{group_id}"),
            Some(body.into()),
        )?;
        snapshot()
    })
    .await
    .map_err(|error| error.to_string())?
}

#[tauri::command]
pub async fn social_add_group_member(
    group_id: String,
    user_id: String,
) -> Result<SocialSnapshot, String> {
    player_task(move || {
        let _: serde_json::Value = request(
            reqwest::Method::POST,
            &format!("/groups/{group_id}/members"),
            Some(serde_json::json!({ "userId": user_id })),
        )?;
        snapshot()
    })
    .await
    .map_err(|error| error.to_string())?
}

#[tauri::command]
pub async fn social_remove_group_member(
    group_id: String,
    user_id: String,
) -> Result<SocialSnapshot, String> {
    player_task(move || {
        let _: serde_json::Value = request(
            reqwest::Method::DELETE,
            &format!("/groups/{group_id}/members/{user_id}"),
            None,
        )?;
        snapshot()
    })
    .await
    .map_err(|error| error.to_string())?
}

fn send_group_event(group_id: String, event: PlainEvent) -> Result<SocialMessage, String> {
    let groups = load_groups()?;
    let group = groups
        .groups
        .into_iter()
        .find(|group| group.id == group_id)
        .ok_or("Group chat not found.")?;
    let _vault_guard = social_vault_io()
        .lock()
        .map_err(|_| "Delight Social's local message store is busy.".to_string())?;
    let mut vault = load_vault()?;
    if event.operation.as_deref() == Some("reply") {
        let target = event.target_id.as_deref().ok_or("Reply target not found.")?;
        if !vault.messages.iter().any(|message| {
            message.id == target
                && message.group_id.as_deref() == Some(group_id.as_str())
                && message.kind == "message"
        }) {
            return Err("Reply target not found.".into());
        }
    }
    let account = load_account(&vault)?;
    let me = vault
        .profile
        .as_ref()
        .map(|user| user.id.clone())
        .ok_or("Delight account profile is unavailable.")?;
    let mut batches = Vec::new();
    for member in group.members.iter().filter(|member| member.id != me && !group.blocked_member_ids.contains(&member.id)) {
        let label = member.display_name.as_deref().or(member.username.as_deref()).unwrap_or("A group member");
        let envelopes = encrypt_for_recipient(&mut vault, &account, &member.id, Some(&group_id), &event).map_err(|error| {
            if error.contains("encryption identity changed") {
                format!("{label}'s encryption identity changed. Review Encryption in your direct message with them before sending to this group.")
            } else { error }
        })?;
        batches.push((member.id.clone(), envelopes));
    }
    if batches.is_empty() {
        return Err("Add someone to this group before sending a message.".into());
    }
    let client_nonce = &event.id;
    for (recipient_id, envelopes) in batches {
        let _: serde_json::Value = request(
            reqwest::Method::POST,
            &format!("/groups/{group_id}/envelopes"),
            Some(serde_json::json!({
                "recipientId": recipient_id, "clientNonce": client_nonce, "eventKind": event.kind, "envelopes": envelopes,
            })),
        )?;
    }
    let message = SocialMessage {
        id: event.id,
        conversation_id: group_id.clone(),
        friend_id: String::new(),
        group_id: Some(group_id),
        sender_id: me,
        kind: event.kind,
        text: event.text,
        target_id: event.target_id,
        emoji: event.emoji,
        reaction_operation: event.operation,
        image_data_url: None,
        attachment: event.attachment,
        pinned: false,
        local_image_pin: Some(false),
        edited_at: None,
        created_at: event.created_at,
        delivery_state: "sent".into(),
    };
    vault.messages.push(message.clone());
    save_vault(&vault)?;
    Ok(message)
}

#[tauri::command]
pub async fn social_send_group_message(
    player: String,
    account_generation: usize,
    group_id: String,
    text: String,
    reply_to: Option<String>,
) -> Result<SocialMessage, String> {
    chat_task(player, account_generation, move || {
        let body = text.trim().to_string();
        if body.is_empty() || body.chars().count() > 2000 {
            return Err("Messages must contain between 1 and 2,000 characters.".into());
        }
        send_group_event(
            group_id,
            PlainEvent {
                version: 1,
                id: Uuid::new_v4().to_string(),
                kind: "message".into(),
                text: Some(body),
                target_id: reply_to.clone(),
                emoji: None,
                operation: reply_to.map(|_| "reply".into()),
                attachment: None,
                subject_sender_id: None,
                subject_created_at: None,
                created_at: timestamp(),
            },
        )
    })
    .await
    .map_err(|error| error.to_string())?
}

#[tauri::command]
pub async fn social_react_group(
    player: String,
    account_generation: usize,
    group_id: String,
    message_id: String,
    emoji: String,
    add: bool,
) -> Result<SocialMessage, String> {
    chat_task(player, account_generation, move || {
        if emoji.is_empty() || emoji.chars().count() > 8 {
            return Err("Choose one Unicode emoji reaction.".into());
        }
        send_group_event(
            group_id,
            PlainEvent {
                version: 1,
                id: Uuid::new_v4().to_string(),
                kind: "reaction".into(),
                text: None,
                target_id: Some(message_id),
                emoji: Some(emoji),
                operation: Some(if add { "add" } else { "remove" }.into()),
                attachment: None,
                subject_sender_id: None,
                subject_created_at: None,
                created_at: timestamp(),
            },
        )
    })
    .await
    .map_err(|error| error.to_string())?
}

#[tauri::command]
pub async fn social_edit_group_message(
    player: String,
    account_generation: usize,
    group_id: String,
    message_id: String,
    text: String,
) -> Result<SocialMessage, String> {
    chat_task(player, account_generation, move || {
        let body = text.trim().to_string();
        if body.is_empty() || body.chars().count() > 2000 {
            return Err("Messages must contain between 1 and 2,000 characters.".into());
        }
        let groups = load_groups()?;
        let group = groups.groups.into_iter().find(|group| group.id == group_id).ok_or("Group chat not found.")?;
        let _vault_guard = social_vault_io().lock().map_err(|_| "Delight Social's local message store is busy.".to_string())?;
        let mut vault = load_vault()?;
        let account = load_account(&vault)?;
        let me = vault.profile.as_ref().map(|user| user.id.clone()).ok_or("Delight account profile is unavailable.")?;
        let original = vault.messages.iter().find(|message| {
            message.id == message_id && message.group_id.as_deref() == Some(group_id.as_str())
                && message.kind == "message" && message.sender_id == me && message.text.is_some()
        }).cloned().ok_or("You can only edit your own text messages.")?;
        let event = PlainEvent {
            version: 1,
            id: Uuid::new_v4().to_string(),
            kind: if original.pinned { "pin" } else { "edit" }.into(),
            text: Some(body.clone()),
            target_id: Some(message_id.clone()),
            emoji: None,
            operation: Some(if original.pinned { "update" } else { "edit" }.into()),
            attachment: original.attachment.clone(),
            subject_sender_id: Some(me.clone()),
            subject_created_at: Some(original.created_at),
            created_at: timestamp(),
        };
        let mut batches = Vec::new();
        for member in group.members.iter().filter(|member| member.id != me && !group.blocked_member_ids.contains(&member.id)) {
            let envelopes = encrypt_for_recipient(&mut vault, &account, &member.id, Some(&group_id), &event)?;
            batches.push((member.id.clone(), envelopes));
        }
        let client_nonce = &event.id;
        for (recipient_id, envelopes) in batches {
            let _: serde_json::Value = request(reqwest::Method::POST, &format!("/groups/{group_id}/envelopes"), Some(serde_json::json!({
                "recipientId": recipient_id, "clientNonce": client_nonce, "eventKind": event.kind, "envelopes": envelopes,
            })))?;
        }
        let updated = vault.messages.iter_mut().find(|message| message.id == message_id).ok_or("Message not found.")?;
        updated.text = Some(body);
        updated.edited_at = Some(event.created_at);
        let result = updated.clone();
        save_vault(&vault)?;
        Ok(result)
    }).await.map_err(|error| error.to_string())?
}

#[tauri::command]
pub async fn social_pin_group_message(
    player: String,
    account_generation: usize,
    group_id: String,
    message_id: String,
    pinned: bool,
) -> Result<SocialMessage, String> {
    chat_task(player, account_generation, move || {
        let groups = load_groups()?;
        let group = groups.groups.into_iter().find(|group| group.id == group_id).ok_or("Group chat not found.")?;
        let _vault_guard = social_vault_io()
            .lock()
            .map_err(|_| "Delight Social's local message store is busy.".to_string())?;
        let mut vault = load_vault()?;
        let message = vault.messages.iter().find(|message| message.id == message_id && message.group_id.as_deref() == Some(group_id.as_str()) && message.kind == "message").cloned().ok_or("Message not found.")?;
        if message.pinned == pinned { return Ok(message); }
        let event = pin_event(&message, pinned);
        let account = load_account(&vault)?;
        let me = vault.profile.as_ref().map(|user| user.id.clone()).ok_or("Delight account profile is unavailable.")?;
        let mut batches = Vec::new();
        for member in group.members.iter().filter(|member| member.id != me && !group.blocked_member_ids.contains(&member.id)) {
            let label = member.display_name.as_deref().or(member.username.as_deref()).unwrap_or("A group member");
            let envelopes = encrypt_for_recipient(&mut vault, &account, &member.id, Some(&group_id), &event).map_err(|error| {
                if error.contains("encryption identity changed") {
                    format!("{label}'s encryption identity changed. Review Encryption in your direct message with them before changing pins in this group.")
                } else { error }
            })?;
            batches.push((member.id.clone(), envelopes));
        }
        if batches.is_empty() { return Err("Add someone to this group before pinning a message.".into()); }
        let client_nonce = &event.id;
        for (recipient_id, envelopes) in batches {
            let _: serde_json::Value = request(reqwest::Method::POST, &format!("/groups/{group_id}/envelopes"), Some(serde_json::json!({
                "recipientId": recipient_id, "clientNonce": client_nonce, "eventKind": "pin", "envelopes": envelopes,
            })))?;
        }
        let updated = vault.messages.iter_mut().find(|item| item.id == message_id).ok_or("Message not found.")?;
        updated.pinned = pinned;
        updated.local_image_pin = Some(pinned);
        let result = updated.clone();
        prune_expired_messages(&mut vault);
        save_vault(&vault)?;
        Ok(result)
    }).await.map_err(|error| error.to_string())?
}

pub(crate) fn revoke_profile_session(player: &str) -> Result<(), String> {
    let player = Uuid::parse_str(player).map_err(|_| "Invalid Minecraft profile.")?.to_string();
    let _guard = social_credential_io().lock().map_err(|_| "Delight account restoration is busy.".to_string())?;
    let token_name = format!("tokens:{player}");
    let legacy = legacy_active_profile().as_deref() == Some(player.as_str());
    if let Some(tokens) = get_secret(&token_name).or_else(|| legacy.then(|| get_secret("tokens")).flatten()) {
        let tokens: SavedTokens = serde_json::from_str(&tokens).map_err(|_| "The saved Social session is invalid.")?;
        http_client()?.post(format!("{}/native/logout", social_endpoint()))
            .json(&serde_json::json!({ "refreshToken": tokens.refresh_token }))
            .send().and_then(reqwest::blocking::Response::error_for_status)
            .map_err(|_| "Delight could not revoke this session. Reconnect and try signing out again.".to_string())?;
    }
    delete_secret(&token_name)?;
    if legacy {
        delete_secret("tokens")?;
        delete_secret("active-profile")?;
    }
    Ok(())
}

#[tauri::command]
pub async fn social_sign_out() -> Result<(), String> {
    let player = selected_player().or_else(legacy_active_profile);
    tauri::async_runtime::spawn_blocking(move || match player {
        Some(player) => revoke_profile_session(&player),
        None => Ok(()),
    }).await.map_err(|error| error.to_string())?
}

pub(crate) async fn social_access_token() -> Result<String, String> {
    player_task(|| Ok(current_tokens()?.access_token)).await.map_err(|error| error.to_string())?
}

#[cfg(test)]
mod security_tests {
    use super::*;

    #[test]
    fn queued_chat_requires_the_displayed_player_and_generation() {
        let generation = crate::account_generation();
        let sender = "11111111111111111111111111111111";
        let a = Some("11111111-1111-1111-1111-111111111111");
        let b = Some("22222222-2222-2222-2222-222222222222");
        assert!(check_chat_owner(sender, generation, a, a).is_ok());
        assert!(check_chat_owner(sender, generation, b, b).is_err());
        assert!(check_chat_owner(sender, generation, a, b).is_err());
        assert!(check_chat_owner(sender, generation, a, None).is_err());
        assert!(check_chat_owner(sender, generation + 1, a, a).is_err());
    }

    #[test]
    fn encrypted_event_belongs_to_one_delivery_context() {
        let bound: AuthenticatedEvent = serde_json::from_value(serde_json::json!({
            "version": 1, "kind": "message", "id": "event", "createdAt": 1,
            "context": { "conversationId": "chat", "sender": "alice", "senderDevice": "a1",
                         "recipient": "bob", "recipientDevice": "b1" }
        })).unwrap();
        let mut envelope: WireEnvelope = serde_json::from_value(serde_json::json!({
            "sequence": 1, "conversationId": "chat", "senderId": "alice", "senderDeviceId": "a1",
            "senderCurve25519Key": "", "eventKind": "message", "clientNonce": "event",
            "ciphertext": "", "createdAt": 1
        })).unwrap();
        assert!(bound.matches_delivery(&envelope, Some("bob"), "b1", false));
        assert!(!bound.matches_delivery(&envelope, Some("bob"), "b2", false));
        assert!(!bound.matches_delivery(&envelope, Some("alice"), "b1", false));
        envelope.group_id = Some("chat".into());
        assert!(!bound.matches_delivery(&envelope, Some("bob"), "b1", true));
        envelope.group_id = None;
        envelope.client_nonce = Some("different".into());
        assert!(!bound.matches_delivery(&envelope, Some("bob"), "b1", false));
    }

    fn test_tokens(access: &str) -> SavedTokens {
        SavedTokens { access_token: access.into(), refresh_token: "test-refresh".into(), access_expires_at: u64::MAX, refresh_expires_at: u64::MAX }
    }

    fn test_response(status: u16) -> reqwest::blocking::Response {
        use std::io::{Read, Write};
        let listener = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
        let address = listener.local_addr().unwrap();
        let server = std::thread::spawn(move || {
            let (mut stream, _) = listener.accept().unwrap();
            stream.set_read_timeout(Some(Duration::from_secs(3))).unwrap();
            let mut buffer = [0; 2048];
            stream.read(&mut buffer).unwrap();
            write!(stream, "HTTP/1.1 {status} Test\r\nContent-Length: 2\r\nConnection: close\r\n\r\n{{}}").unwrap();
        });
        let response = reqwest::blocking::Client::builder().no_proxy().timeout(Duration::from_secs(3)).build().unwrap().get(format!("http://{address}")).send().unwrap();
        server.join().unwrap();
        response
    }

    #[test]
    fn cold_sharing_restores_the_saved_session_before_loading_friends() {
        let restored = std::cell::Cell::new(false);
        let context = share_context_with(|| {
            restored.set(true);
            Ok(SocialSessionState { signed_in: true, needs_username: false, user: Some(SocialUser { id: "test-user".into(), username: Some("test".into()), display_name: None, minecraft_uuid: None, minecraft_username: None, avatar_url: None, provider: None, online: false }) })
        }, || {
            assert!(restored.get(), "sharing must restore the account without opening Social");
            Ok(FriendsResponse { friends: vec![] })
        }).unwrap();
        assert!(context.session.signed_in);
        assert_eq!(context.session.user.unwrap().id, "test-user");
    }

    #[test]
    fn signed_out_sharing_does_not_load_friends_or_restore_a_removed_account() {
        let error = share_context_with(|| Ok(SocialSessionState { signed_in: false, needs_username: false, user: None }), || panic!("signed-out requests must stop")).err().unwrap();
        assert!(error.contains("Sign in"));
        assert_eq!(share_context_with(|| Err("offline".into()), || panic!("restoration failed")).err().unwrap(), "offline");
    }

    #[test]
    fn stale_access_tokens_refresh_once_and_retry_the_original_request() {
        let calls = std::cell::Cell::new(0);
        let response = authenticated_response(test_tokens("old"), |tokens| {
            calls.set(calls.get() + 1);
            if calls.get() == 1 { assert_eq!(tokens.access_token, "old"); Ok(test_response(401)) }
            else { assert_eq!(tokens.access_token, "renewed"); Ok(test_response(200)) }
        }, |tokens| { assert_eq!(tokens.access_token, "old"); Ok(test_tokens("renewed")) }).unwrap();
        assert_eq!(response.status(), reqwest::StatusCode::OK);
        assert_eq!(calls.get(), 2);
    }

    #[test]
    fn authentication_retry_is_bounded_and_revoked_sessions_stay_rejected() {
        let calls = std::cell::Cell::new(0);
        let renewals = std::cell::Cell::new(0);
        let response = authenticated_response(test_tokens("old"), |_| { calls.set(calls.get() + 1); Ok(test_response(401)) }, |_| { renewals.set(renewals.get() + 1); Ok(test_tokens("renewed")) }).unwrap();
        assert_eq!(response.status(), reqwest::StatusCode::UNAUTHORIZED);
        assert_eq!(calls.get(), 2);
        assert_eq!(renewals.get(), 1);
        let error = authenticated_response(test_tokens("old"), |_| Ok(test_response(401)), |_| Err("session expired".into())).err().unwrap();
        assert_eq!(error, "session expired");
    }

    #[test]
    fn success_and_connection_errors_do_not_rotate_credentials() {
        assert_eq!(authenticated_response(test_tokens("valid"), |_| Ok(test_response(200)), |_| panic!("already authenticated")).unwrap().status(), reqwest::StatusCode::OK);
        assert_eq!(authenticated_response(test_tokens("valid"), |_| Err("offline".into()), |_| panic!("network errors are not authentication rejection")).err().unwrap(), "offline");
        assert_eq!(authenticated_response(test_tokens("valid"), |_| Ok(test_response(503)), |_| panic!("service failures are not authentication rejection")).unwrap().status(), reqwest::StatusCode::SERVICE_UNAVAILABLE);
    }

    fn device(id: &str, curve: &str, signing: &str) -> DeviceIdentity {
        DeviceIdentity {
            device_id: id.into(),
            curve25519_key: curve.into(),
            ed25519_key: signing.into(),
        }
    }

    #[test]
    fn safety_number_is_symmetric_and_grouped() {
        let (first, _) = safety_number("a", "fingerprint-a", "b", "fingerprint-b");
        let (second, _) = safety_number("b", "fingerprint-b", "a", "fingerprint-a");
        assert_eq!(first, second);
        assert_eq!(first.split_whitespace().count(), 12);
        assert!(first.split_whitespace().all(|group| group.len() == 5));
    }

    #[test]
    fn restored_session_reads_device_binding_and_legacy_fields() {
        let mut response=serde_json::json!({"user":{"id":"player"},"needsUsername":false,"deviceId":"device"});
        let legacy: MeResponse=serde_json::from_value(response.clone()).unwrap();
        assert!(legacy.curve25519_key.is_none());
        response["curve25519Key"]="curve".into();
        response["ed25519Key"]="sign".into();
        let current: MeResponse=serde_json::from_value(response).unwrap();
        assert_eq!(current.curve25519_key.as_deref(),Some("curve"));
        assert_eq!(current.ed25519_key.as_deref(),Some("sign"));
    }

    #[test]
    fn device_order_does_not_change_the_identity() {
        let first = vec![device("two", "curve-2", "sign-2"), device("one", "curve-1", "sign-1")];
        let second = vec![device("one", "curve-1", "sign-1"), device("two", "curve-2", "sign-2")];
        assert_eq!(identity_fingerprint("friend", &first), identity_fingerprint("friend", &second));
    }

    #[test]
    fn an_observed_change_requires_an_explicit_decision() {
        let mut vault = SocialVault::default();
        assert_eq!(observe_contact_identity(&mut vault, "friend", "first"), "not_verified");
        assert_eq!(observe_contact_identity(&mut vault, "friend", "second"), "key_changed");
        assert_eq!(vault.contact_security["friend"].known_fingerprint, "first");
    }
}
