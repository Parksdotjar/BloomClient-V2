use super::*;
mod conflict;
use sha2::{Digest, Sha256};
use std::{fs, io::Read, path::Path, sync::Mutex};

include!(concat!(env!("OUT_DIR"), "/cosmetics_bundle.rs"));
const MANIFEST: &str = ".bloom-cosmetics.json";
const VERSIONS: &[&str] = &["1.21.11", "26.1", "26.2", "26.3", "26.4"];
const WINGS_GAME_PREVIEW: &str = "DELIGHT_WINGS_GAME_PREVIEW";

fn local_wings_preview() -> bool {
    cfg!(any(debug_assertions, feature = "local-cosmetics-test")) && std::env::var("DELIGHT_WINGS_LOCAL_PREVIEW").as_deref() == Ok("1")
}

fn legacy_file() -> String {
    "bloom-cosmetics-1.21.11.jar".into()
}
fn filename(version: &str) -> String {
    format!("bloom-cosmetics-{version}.jar")
}
static INSTALL_LOCK: Mutex<()> = Mutex::new(());
// The cape backend is live. Development/emergency builds can still compile the
// integration out explicitly with BLOOM_COSMETICS_ENABLED=false.
pub fn live() -> bool {
    option_env!("BLOOM_COSMETICS_ENABLED") != Some("false")
}

#[derive(serde::Serialize, serde::Deserialize)]
pub struct Preferences {
    pub enabled: bool,
    #[serde(default)]
    unload_hidden_self: bool,
}
impl Default for Preferences {
    fn default() -> Self {
        Self { enabled: true, unload_hidden_self: false }
    }
}
#[derive(serde::Serialize, serde::Deserialize)]
struct Ownership {
    #[serde(default = "legacy_file")]
    file: String,
    sha256: String,
    disabled: bool,
    #[serde(default)]
    global_disabled: bool,
    #[serde(default)]
    previous_sha256: Option<String>,
}
fn digest(bytes: &[u8]) -> String {
    format!("{:x}", Sha256::digest(bytes))
}
type AccessSessions = std::collections::HashMap<String, (std::time::Instant, String)>;
static ACCESS_SESSIONS: std::sync::OnceLock<Mutex<AccessSessions>> = std::sync::OnceLock::new();
// Minecraft's join proof is transient. Concurrent Locker reads must share the
// finished exchange before starting another challenge for the same player.
static COSMETICS_AUTH: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());

fn access_session_key(session: &MinecraftSession) -> String {
    digest(format!("{}:{}", session.uuid, session.access_token).as_bytes())
}

fn cached_access_session(session: &MinecraftSession) -> Option<String> {
    let key = access_session_key(session);
    let mut cache = ACCESS_SESSIONS.get_or_init(|| Mutex::new(AccessSessions::new())).lock().ok()?;
    cache.retain(|_, (created, _)| created.elapsed() < std::time::Duration::from_secs(10 * 60));
    cache.get(&key).map(|(_, token)| token.clone())
}

fn save_access_session(session: &MinecraftSession, token: String) {
    if let Ok(mut cache) = ACCESS_SESSIONS.get_or_init(|| Mutex::new(AccessSessions::new())).lock() {
        if cache.len() >= 8 { cache.clear(); }
        cache.insert(access_session_key(session), (std::time::Instant::now(), token));
    }
}

fn forget_access_session(session: &MinecraftSession) {
    if let Ok(mut cache) = ACCESS_SESSIONS.get_or_init(|| Mutex::new(AccessSessions::new())).lock() {
        cache.remove(&access_session_key(session));
    }
}

fn parse_access_session(value: &serde_json::Value, session: &MinecraftSession) -> Result<String, String> {
    let token = value["token"].as_str().filter(|token| token.starts_with("bca_") && token.len() == 47)
        .ok_or("Invalid cosmetics identity session.")?.to_owned();
    let returned = value["uuid"].as_str().and_then(|id| uuid::Uuid::parse_str(id).ok())
        .ok_or("Invalid cosmetics identity session.")?;
    let expected = uuid::Uuid::parse_str(&session.uuid).map_err(|_| "Invalid Minecraft profile.")?;
    if returned != expected { return Err("The cosmetics service returned another Minecraft account.".into()); }
    Ok(token)
}

async fn access_session(session: &MinecraftSession) -> Result<String, String> {
    if let Some(token) = cached_access_session(session) { return Ok(token); }
    let _exchange = COSMETICS_AUTH.lock().await;
    if let Some(token) = cached_access_session(session) { return Ok(token); }
    let challenge = bloom_backend_request(reqwest::Method::POST, "/v1/cosmetics/auth/challenge", 8)?
        .json(&serde_json::json!({"profileId":&session.uuid})).send().await
        .map_err(|_| "The cosmetics identity service could not be reached.".to_string())?;
    if !challenge.status().is_success() { return Err("The cosmetics identity service is unavailable.".into()); }
    let proof: serde_json::Value = challenge.json().await.map_err(|_| "Invalid cosmetics identity challenge.".to_string())?;
    let server_id = proof["serverId"].as_str().ok_or("Invalid cosmetics identity challenge.")?.to_owned();
    join_minecraft_challenge(session, &server_id).await?;
    let exchange = bloom_backend_request(reqwest::Method::POST, "/v1/cosmetics/auth/session", 8)?
        .json(&serde_json::json!({"serverId":server_id,"profileName":&session.username})).send().await
        .map_err(|_| "The cosmetics identity service could not be reached.".to_string())?;
    if !exchange.status().is_success() { return Err("Minecraft could not verify this account for cosmetics.".into()); }
    let value: serde_json::Value = exchange.json().await.map_err(|_| "Invalid cosmetics identity session.".to_string())?;
    let token = parse_access_session(&value, session)?;
    save_access_session(session, token.clone());
    Ok(token)
}

fn access_session_blocking(session: &MinecraftSession) -> Result<String, String> {
    if let Some(token) = cached_access_session(session) { return Ok(token); }
    let _exchange = COSMETICS_AUTH.blocking_lock();
    if let Some(token) = cached_access_session(session) { return Ok(token); }
    let client = reqwest::blocking::Client::builder().redirect(reqwest::redirect::Policy::none())
        .timeout(std::time::Duration::from_secs(8)).build()
        .map_err(|_| "The cosmetics identity service could not be reached.".to_string())?;
    let challenge = client.post(format!("{}/v1/cosmetics/auth/challenge", BACKEND_URL.trim_end_matches('/')))
        .json(&serde_json::json!({"profileId":&session.uuid})).send()
        .map_err(|_| "The cosmetics identity service could not be reached.".to_string())?;
    if !challenge.status().is_success() { return Err("The cosmetics identity service is unavailable.".into()); }
    let proof: serde_json::Value = challenge.json().map_err(|_| "Invalid cosmetics identity challenge.".to_string())?;
    let server_id = proof["serverId"].as_str().ok_or("Invalid cosmetics identity challenge.")?.to_owned();
    join_minecraft_challenge_blocking(session, &server_id)?;
    let exchange = client.post(format!("{}/v1/cosmetics/auth/session", BACKEND_URL.trim_end_matches('/')))
        .json(&serde_json::json!({"serverId":server_id,"profileName":&session.username})).send()
        .map_err(|_| "The cosmetics identity service could not be reached.".to_string())?;
    if !exchange.status().is_success() { return Err("Minecraft could not verify this account for cosmetics.".into()); }
    let value: serde_json::Value = exchange.json().map_err(|_| "Invalid cosmetics identity session.".to_string())?;
    let token = parse_access_session(&value, session)?;
    save_access_session(session, token.clone());
    Ok(token)
}
fn preferences() -> Result<Preferences, String> {
    let path = bloom_data_dir()?.join("cosmetics-preferences.json");
    if !path.exists() {
        return Ok(Preferences::default());
    }
    serde_json::from_slice(&fs::read(path).map_err(|e| e.to_string())?).map_err(|e| e.to_string())
}
fn atomic(path: &Path, bytes: &[u8]) -> Result<(), String> {
    let temporary = path.with_extension("bloom-part");
    use std::io::Write;
    let mut file = fs::OpenOptions::new().create_new(true).write(true).open(&temporary)
        .map_err(|_|"An interrupted cloak update needs attention. Remove only the .bloom-part file after closing Minecraft.".to_string())?;
    let result = (|| {
        file.write_all(bytes)?;
        file.sync_all()?;
        drop(file);
        fs::rename(&temporary, path)
    })();
    if result.is_err() {
        let _ = fs::remove_file(&temporary);
    }
    result.map_err(|e| e.to_string())
}
fn mod_id(path: &Path) -> Option<String> {
    let file = fs::File::open(path).ok()?;
    let mut archive = zip::ZipArchive::new(file).ok()?;
    let entry = archive.by_name("fabric.mod.json").ok()?;
    if entry.size() > 65536 {
        return None;
    }
    let mut bytes = Vec::new();
    entry.take(65537).read_to_end(&mut bytes).ok()?;
    serde_json::from_slice::<serde_json::Value>(&bytes).ok()?["id"]
        .as_str()
        .map(str::to_owned)
}
// PAL 1.3 rejects jar-in-jar distribution. Fabric can load a verified top-level
// library without leaving extra mods behind on disable or a Minecraft downgrade.
// Featured packs keep their own pins alongside our managed renderer. An
// enabled, verified renderer still needs PAL, even on a pack or before
// an upgrade. Health and launch must make the same read-only decision.
pub(super) fn animation_bundle(config: &InstanceConfig, renderer: &Path) -> Result<Option<&'static [u8]>, String> {
    const NAME: &str = "bloom-cosmetics-26.4.jar";
    // Earlier Delight 26.4 renderer (1.7.0) also uses the standalone PAL.
    const PRIOR_SHA256: &str = "5dcb9b87cdceae81e4295a486b8b6d2392a27d610d4d18ac2532851a981ff279";
    if config.version != "26.4" || !config.visible || !config.loader.eq_ignore_ascii_case("fabric")
        || renderer.file_name().and_then(|n| n.to_str()) != Some(NAME) || !renderer.is_file()
    {
        return Ok(None);
    }
    let Some(bundle) = published_bundle("26.4", NAME) else {
        return Ok(None);
    };
    let len = renderer.metadata().map_err(|e| e.to_string())?.len();
    if len != bundle.len() as u64 && len != 2_795_829 {
        return Ok(None);
    }
    let mut file = fs::File::open(renderer).map_err(|e| e.to_string())?;
    let mut hash = Sha256::new();
    std::io::copy(&mut file, &mut hash).map_err(|e| e.to_string())?;
    let actual = format!("{:x}", hash.finalize());
    Ok((actual == PRIOR_SHA256 || actual == digest(bundle)).then_some(ANIMATION))
}

pub(super) fn animation_path(config: &InstanceConfig) -> Result<Option<std::path::PathBuf>, String> {
    let mods = Path::new(&config.directory).join("mods");
    if animation_bundle(config, &mods.join(filename("26.4")))?.is_none() {
        return Ok(None);
    }
    for entry in fs::read_dir(&mods).map_err(|e| e.to_string())? {
        let path = entry.map_err(|e| e.to_string())?.path();
        if path.extension().is_some_and(|ext| ext == "jar")
            && mod_id(&path).as_deref() == Some("player_animation_library")
        {
            return Ok(None);
        }
    }
    cache_animation(&bloom_data_dir()?).map(Some)
}

fn cache_animation(root: &Path) -> Result<std::path::PathBuf, String> {
    if ANIMATION.is_empty() {
        return Err("Missing Player Animation Library. Run npm run build:cosmetics.".into());
    }
    let _guard = INSTALL_LOCK.lock().map_err(|_| "Cosmetics installer is busy")?;
    let hash = digest(ANIMATION);
    let path = root.join(format!("player-animation-library-{hash}.jar"));
    std::env::join_paths([&path]).map_err(|_| "Invalid library path for Fabric.")?;
    match fs::symlink_metadata(&path) {
        Ok(meta) if meta.is_file() && !crate::instance_actions::linked(&meta)
            && meta.len() == ANIMATION.len() as u64
            && digest(&fs::read(&path).map_err(|e| e.to_string())?) == hash => {}
        Ok(_) => return Err("Player Animation Library cache changed. Move the file aside before retrying.".into()),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => atomic(&path, ANIMATION)?,
        Err(e) => return Err(e.to_string()),
    }
    Ok(path)
}

pub fn supported(config: &InstanceConfig) -> bool {
    config.visible
        && config.loader.eq_ignore_ascii_case("fabric")
        && VERSIONS.contains(&config.version.as_str())
}
pub(super) fn skip_install(config: &InstanceConfig) -> bool {
    // A real-library developer test can keep the installed cosmetics bundle.
    #[cfg(debug_assertions)]
    if std::env::var_os("BLOOM_DEV_KEEP_COSMETICS").is_some_and(|value| value == "1") {
        return true;
    }
    if !live() || !supported(config) { return true; }
    // Pack-owned dependencies cannot be silently replaced. Only add a renderer
    // when the pack supplies a compatible loader and an active Fabric API.
    if config.featured_pack.is_some() || workspace_install::updates::is_follow(&config.id) {
        if !compatible_loader(config) { return true; }
        let mods = Path::new(&config.directory).join("mods");
        if !mods.join(MANIFEST).is_file() && !active_fabric_api(&mods) { return true; }
    }
    false
}

fn active_fabric_api(mods: &Path) -> bool {
    fs::read_dir(mods).is_ok_and(|entries| entries.flatten().any(|entry| {
        let path = entry.path();
        let Some(name) = path.file_name().and_then(|n| n.to_str()) else { return false; };
        name.ends_with(".jar")
            && fs::symlink_metadata(&path).is_ok_and(|m|
                !crate::instance_actions::linked(&m) && crate::pack_compatibility::fabric_discovers_file(name, &m))
            && mod_id(&path).as_deref() == Some("fabric-api")
    }))
}

pub fn reconcile(config: &InstanceConfig) -> Result<(), String> {
    if skip_install(config) { return Ok(()); }
    // Startup sweeps must never hold the launch reservation waiting for a click.
    conflict::run(config, preferences()?.enabled, None)
}

pub(super) fn reconcile_for_task(app: &tauri::AppHandle, config: &InstanceConfig, cancel: &AtomicBool) -> Result<(), String> {
    if cancel.load(Ordering::SeqCst) { return Err("__cancelled__".into()); }
    if skip_install(config) { return Ok(()); }
    conflict::run(config, preferences()?.enabled, Some(&mut |question| {
        crate::file_choice::ask(app, cancel, question)
    }))
}

#[cfg(test)]
pub(super) fn reconcile_with_preference(config: &InstanceConfig, enabled: bool) -> Result<(), String> {
    conflict::run(config, enabled, Some(&mut |_| Err("File review required.".into())))
}

fn reconcile_locked(config: &InstanceConfig, enabled: bool) -> Result<(), String> {
    let file = filename(&config.version);
    let (_, _, bundled_jar, bundled_sha) = BUNDLES.iter().find(|entry| entry.0 == config.version)
        .ok_or("This build has no cosmetics renderer for this Minecraft version. Run npm run build:cosmetics.")?;
    let mods = Path::new(&config.directory).join("mods");
    fs::create_dir_all(&mods).map_err(|e| e.to_string())?;
    let manifest_path = mods.join(MANIFEST);
    let mut ownership: Option<Ownership> = if manifest_path.exists() {
        Some(
            serde_json::from_slice(&fs::read(&manifest_path).map_err(|e| e.to_string())?)
                .map_err(|_| "The cloak ownership record is invalid; no files were changed.")?,
        )
    } else {
        None
    };
    let installed = mods.join(&file);
    let disabled = mods.join(format!("{file}.disabled"));
    if let Some(ref mut record) = ownership {
        if record.file != file {
            if !is_managed_file(&record.file) || record.file.ends_with(".disabled") {
                return Err("Invalid managed cloak filename; no files were changed.".into());
            }
            let old = mods.join(&record.file);
            let old_disabled = mods.join(format!("{}.disabled", record.file));
            if (installed.exists() && disabled.exists())
                || (old.exists() && old_disabled.exists())
                || ((installed.exists() || disabled.exists())
                    && (old.exists() || old_disabled.exists()))
            {
                return Err(
                    "Duplicate Delight cloak files; close Minecraft and resolve them before retrying."
                        .into(),
                );
            }
            // Carry the verified owned file forward before installing the matching build.
            // Keep the old manifest until the replacement transaction commits, so retries recover.
            let (source, target) = if old.exists() {
                (&old, &installed)
            } else {
                (&old_disabled, &disabled)
            };
            if source.exists() {
                let actual = digest(&fs::read(source).map_err(|e| e.to_string())?);
                if actual != record.sha256 && Some(&actual) != record.previous_sha256.as_ref() {
                    return Err(
                        "The managed Delight cloak mod was modified; no files were changed.".into(),
                    );
                }
                fs::rename(source, target).map_err(|e| e.to_string())?;
            }
            // Validate the destination too when recovering after an interrupted rename.
            let destination = if installed.exists() {
                &installed
            } else {
                &disabled
            };
            if destination.exists() {
                let actual = digest(&fs::read(destination).map_err(|e| e.to_string())?);
                if actual != record.sha256 && Some(&actual) != record.previous_sha256.as_ref() {
                    return Err(
                        "The managed cloak destination was modified; no files were replaced.".into(),
                    );
                }
            }
            record.file = file.clone();
            atomic(
                &manifest_path,
                &serde_json::to_vec(record).map_err(|e| e.to_string())?,
            )?;
        }
        let path = if installed.exists() {
            &installed
        } else {
            &disabled
        };
        if path.exists() && {
            let actual = digest(&fs::read(path).map_err(|e| e.to_string())?);
            actual != record.sha256 && Some(&actual) != record.previous_sha256.as_ref()
        } {
            return Err("The managed Delight cloak mod was modified. Move it out of mods before repairing; it was not overwritten.".into());
        }
        if installed.exists() && disabled.exists() {
            return Err("Both enabled and disabled Delight cloak files exist. Close Minecraft and resolve the duplicate before retrying.".into());
        }
        // Only an explicit disabled record or its owned `.disabled` file means the
        // player opted out. An enabled manifest with both files missing is an
        // interrupted/deleted managed install and must be repaired below.
        if record.disabled || (!record.global_disabled && disabled.exists()) {
            return Ok(());
        }
    }
    if !enabled {
        if ownership.is_some() && installed.exists() {
            if disabled.exists() {
                return Err("Both enabled and disabled Delight cloak files exist.".into());
            }
            let mut record = ownership.unwrap();
            record.global_disabled = true;
            atomic(
                &manifest_path,
                &serde_json::to_vec(&record).map_err(|e| e.to_string())?,
            )?;
            fs::rename(installed, disabled).map_err(|e| e.to_string())?;
        }
        return Ok(());
    }
    if ownership
        .as_ref()
        .is_some_and(|record| record.global_disabled)
        && disabled.exists()
    {
        if installed.exists() {
            return Err(
                "Both enabled and disabled cloak files exist. No files were replaced.".into(),
            );
        }
        fs::rename(&disabled, &installed).map_err(|e| e.to_string())?;
    }
    verify_bundle(config, bundled_jar, bundled_sha)?;
    let sha = bundled_sha.to_string();
    finish_install(ownership, installed, manifest_path, file, sha, bundled_jar)
}

fn minimum_loader(config: &InstanceConfig) -> [u32; 3] {
    match config.version.as_str() {
        "26.4" => [0, 20, 1],
        "26.3" => [0, 19, 5],
        "26.2" => [0, 19, 3],
        _ => [0, 19, 2],
    }
}

fn compatible_loader(config: &InstanceConfig) -> bool {
    config.loader_version.as_deref().is_none_or(|version| {
        let numbers: Vec<u32> = version.split('.').map(|v| v.parse().unwrap_or(0)).collect();
        numbers.as_slice() >= minimum_loader(config).as_slice()
    })
}

fn verify_bundle(config: &InstanceConfig, bundled_jar: &[u8], bundled_sha: &str) -> Result<(), String> {
    if !compatible_loader(config) {
        let minimum = minimum_loader(config);
        return Err(format!("Delight cosmetics for Minecraft {} need Fabric Loader {}.{}.{} or newer. Update the instance loader or disable Delight cosmetics.", config.version, minimum[0], minimum[1], minimum[2]));
    }
    if bundled_jar.is_empty() {
        return Err("This development build has no cloak renderer. Build cosmetics first or disable the integration.".into());
    }
    let sha = digest(bundled_jar);
    if sha != bundled_sha {
        return Err("The bundled cloak renderer failed its checksum.".into());
    }
    Ok(())
}

fn finish_install(ownership: Option<Ownership>, installed: std::path::PathBuf, manifest_path: std::path::PathBuf,
    file: String, sha: String, bundled_jar: &[u8]) -> Result<(), String> {
    if ownership.as_ref().is_some_and(|o| o.sha256 == sha)
        && installed.exists()
        && digest(&fs::read(&installed).map_err(|e| e.to_string())?) == sha
    {
        if ownership
            .as_ref()
            .is_some_and(|o| o.global_disabled || o.previous_sha256.is_some())
        {
            atomic(
                &manifest_path,
                &serde_json::to_vec(&Ownership {
                    file: file.clone(),
                    sha256: sha,
                    disabled: false,
                    global_disabled: false,
                    previous_sha256: None,
                })
                .map_err(|e| e.to_string())?,
            )?;
        }
        return Ok(());
    }
    if installed.exists() && ownership.is_none() {
        return Err("The cloak filename is occupied by an unmanaged file.".into());
    }
    let previous = ownership.as_ref().map(|o| o.sha256.clone());
    atomic(
        &manifest_path,
        &serde_json::to_vec(&Ownership {
            file: file.clone(),
            sha256: sha.clone(),
            disabled: false,
            global_disabled: false,
            previous_sha256: previous,
        })
        .map_err(|e| e.to_string())?,
    )?;
    atomic(&installed, bundled_jar)?;
    atomic(
        &manifest_path,
        &serde_json::to_vec(&Ownership {
            file: file.clone(),
            sha256: sha,
            disabled: false,
            global_disabled: false,
            previous_sha256: None,
        })
        .map_err(|e| e.to_string())?,
    )
}

// Display choices stay on this device. Only the selected profile's file is shared with its game.
type HiddenHelmets = std::collections::BTreeSet<String>;

fn hat_path(account_id: &str) -> Result<std::path::PathBuf, String> {
    let id = uuid::Uuid::parse_str(account_id).map_err(|_| "Invalid Minecraft profile")?;
    Ok(bloom_data_dir()?.join(format!("hat-visibility-{}.json", id.simple())))
}

fn valid_hat_id(id: &str) -> bool {
    (1..=64).contains(&id.len()) && id.as_bytes()[0].is_ascii_alphanumeric()
        && id.bytes().all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'-' || b == b'_')
}

fn read_hidden(path: &Path) -> Result<HiddenHelmets, String> {
    let mut bytes = Vec::new();
    match fs::File::open(path) {
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => {
            return Ok(["mushroom-cap", "miners-helmet", "northstar-witch-hat", "santa-hat"]
                .into_iter().map(String::from).collect());
        }
        Err(_) => return Err("Could not read helmet settings.".into()),
        Ok(file) => file.take(8193).read_to_end(&mut bytes).map_err(|_| "Could not read helmet settings.")?,
    };
    if bytes.len() > 8192 { return Err("Helmet settings are too large.".into()); }
    let hats: HiddenHelmets = serde_json::from_slice(&bytes).map_err(|_| "Invalid helmet settings.")?;
    if hats.len() > 80 || !hats.iter().all(|id| valid_hat_id(id)) {
        return Err("Invalid helmet settings.".into());
    }
    Ok(hats)
}

fn save_hidden(path: &Path, hats: &HiddenHelmets) -> Result<(), String> {
    if hats.len() > 80 { return Err("Too many hat settings.".into()); }
    let bytes = serde_json::to_vec(hats).map_err(|_| "Could not encode helmet settings.")?;
    atomic(path, &bytes).map_err(|_| "Could not save helmet settings.".into())
}

#[tauri::command]
pub fn get_hat_preferences(account_id: String) -> Result<serde_json::Value, String> {
    let hidden = read_hidden(&hat_path(&account_id)?)?;
    Ok(serde_json::json!({ "hidden": hidden }))
}

#[tauri::command]
pub fn set_hat_preference(account_id: String, hat_id: String, hide: bool) -> Result<(), String> {
    if !valid_hat_id(&hat_id) { return Err("Invalid hat.".into()); }
    let _guard = INSTALL_LOCK.lock().map_err(|_| "Helmet settings busy")?;
    let path = hat_path(&account_id)?;
    let mut hats = read_hidden(&path)?;
    if hide { hats.insert(hat_id); } else { hats.remove(&hat_id); }
    save_hidden(&path, &hats)
}

fn game_hat_file(account_id: &str) -> Result<std::path::PathBuf, String> {
    let _guard = INSTALL_LOCK.lock().map_err(|_| "Helmet settings busy")?;
    let path = hat_path(account_id)?;
    if !path.exists() { save_hidden(&path, &read_hidden(&path)?)?; }
    Ok(path)
}

#[tauri::command]
pub fn get_cosmetics_preferences() -> Result<serde_json::Value, String> {
    let prefs = preferences()?;
    Ok(serde_json::json!({"enabled":prefs.enabled,"available":live(),"unloadHiddenSelf":prefs.unload_hidden_self}))
}
#[tauri::command]
pub fn set_cosmetics_preferences(
    enabled: Option<bool>,
    unload_hidden_self: Option<bool>,
    state: tauri::State<'_, LauncherState>,
) -> Result<(), String> {
    let active = state.launch_active.lock().map_err(|_| "Launcher busy")?;
    if *active && enabled.is_some() {
        return Err("Close Minecraft before changing its cosmetics integration.".into());
    }
    let _guard = INSTALL_LOCK.lock().map_err(|_| "Cloak installer busy")?;
    let mut prefs = preferences()?;
    if let Some(value) = enabled { prefs.enabled = value; }
    if let Some(value) = unload_hidden_self { prefs.unload_hidden_self = value; }
    atomic(
        &bloom_data_dir()?.join("cosmetics-preferences.json"),
        &serde_json::to_vec(&prefs).map_err(|e| e.to_string())?,
    )
}
#[tauri::command]
pub async fn reconcile_cosmetics(
    state: tauri::State<'_, LauncherState>,
) -> Result<Vec<String>, String> {
    let active = state.launch_active.clone();
    tauri::async_runtime::spawn_blocking(move || {
        let mut errors = Vec::new();
        for config in list_instances_blocking()? {
            let Ok(busy) = active.try_lock() else { break; };
            if *busy { break; }
            if let Err(error) = reconcile(&config) {
                errors.push(format!("{}: {}", config.name, error));
            }
        }
        Ok(errors)
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn cosmetics_request(
    method: String,
    path: String,
    body: Option<serde_json::Value>,
    account_id: Option<String>,
) -> Result<serde_json::Value, String> {
    let authorized = matches!(
        (method.as_str(), path.as_str()),
        ("GET", "/v1/cosmetics/me")
            | ("GET", "/v1/capes/drops")
            | ("GET" | "PUT", "/v1/capes/saved")
            | ("GET", "/v1/capes/locker")
            | ("GET", "/v1/wings/locker")
            | ("GET", "/v1/auras/locker")
            | ("POST", "/v1/auras/claim")
            | ("PUT", "/v1/auras/equipped")
            | ("GET", "/v1/buddies/locker")
            | ("POST", "/v1/buddies/claim")
            | ("PUT", "/v1/buddies/equipped")
            | ("GET", "/v1/hats/locker")
            | ("POST", "/v1/hats/claim")
            | ("PUT", "/v1/hats/equipped")
            | ("POST", "/v1/wings/claim")
            | ("PUT", "/v1/wings/equipped")
            | ("POST", "/v1/capes/redeem")
            | ("POST", "/v1/capes/claim")
            | ("PUT", "/v1/capes/equipped")
            | ("PUT", "/v1/cosmetics/badge")
    ) || (method == "GET" && matches!(path.as_str(), "/v1/capes/shop" | "/v1/wings/shop" | "/v1/hats/shop" | "/v1/buddies/shop" | "/v1/auras/shop") && account_id.is_some());
    if !authorized && !(method == "GET" && matches!(path.as_str(), "/v1/capes" | "/v1/capes/shop" | "/v1/wings/shop" | "/v1/hats/shop" | "/v1/buddies/shop" | "/v1/auras/shop")) {
        return Err("Unsupported cosmetics operation".into());
    }
    let model_cosmetic = path.starts_with("/v1/wings/") || path.starts_with("/v1/hats/") || path.starts_with("/v1/buddies/") || path.starts_with("/v1/auras/");
    #[cfg(any(debug_assertions, feature = "local-cosmetics-test"))]
    if model_cosmetic && local_wings_preview() {
        let client = reqwest::Client::builder()
            .redirect(reqwest::redirect::Policy::none())
            .timeout(std::time::Duration::from_secs(5))
            .build()
            .map_err(|_| "Local Wings connection unavailable.")?;
        let verb = reqwest::Method::from_bytes(method.as_bytes()).map_err(|_| "Unsupported Wings operation.")?;
        let mut request = client.request(verb, format!("http://127.0.0.1:19192{path}"));
        if authorized { request = request.bearer_auth("local-preview-player"); }
        if let Some(body) = body { request = request.json(&body); }
        let response = request.send().await.map_err(|_| "Start the local Wings preview service first.")?;
        if !response.status().is_success() { return Err("The local Wings service rejected this action.".into()); }
        let mut value: serde_json::Value = response.json().await.map_err(|_| "Invalid local Wings response.")?;
        value["localPreview"] = true.into();
        return Ok(value);
    }
    if !live() {
        return Err(
            "Cloaks are awaiting backend activation and multiplayer verification in this build."
                .into(),
        );
    }
    let mut session = if authorized {
        Some(saved_session().ok_or("Sign in to Minecraft first.")?)
    } else {
        None
    };
    if let Some(ref value) = session {
        if account_id.as_deref() != Some(value.uuid.as_str()) {
            return Err("The account changed. Open Locker again.".into());
        }
    }
    let catalog_request = method == "GET" && matches!(path.as_str(), "/v1/capes" | "/v1/capes/locker" | "/v1/capes/shop");
    let catalog_key = if path == "/v1/capes/locker" {
        format!("cape-locker-owned-v2-{}", session.as_ref().ok_or("Sign in to Minecraft first.")?.uuid)
    } else if path == "/v1/capes/shop" {
        format!("cape-shop-v1-{}", session.as_ref().map(|s| s.uuid.as_str()).unwrap_or("public"))
    } else { "published-cape-catalog-v1".to_string() };
    for attempt in 0..2 {
        let credential = if let Some(saved) = session.clone() {
            let result = if let Some(token) = cached_access_session(&saved) {
                Ok(token)
            } else {
                match launch_session(&saved).await {
                    Ok(refreshed) => {
                        if refreshed.access_token != saved.access_token || refreshed.refresh_token != saved.refresh_token {
                            save_account_session(&refreshed, false)?;
                        }
                        let token = access_session(&refreshed).await;
                        session = Some(refreshed);
                        token
                    }
                    Err(error) => Err(error),
                }
            };
            match result {
                Ok(token) => Some(token),
                Err(_) if catalog_request => {
                    if let Some(mut cached) = super::cache::read_json::<serde_json::Value>("cosmetic-catalog", &catalog_key, None) {
                        cached["offline"] = true.into();
                        return Ok(cached);
                    }
                    return Err("The cloak service could not be reached.".into());
                }
                Err(error) => return Err(error),
            }
        } else { None };
        let mut request = bloom_backend_request(
            reqwest::Method::from_bytes(method.as_bytes()).map_err(|e| e.to_string())?,
            &path,
            12,
        )?;
        if let Some(ref token) = credential {
            request = request.bearer_auth(token);
        }
        if let Some(ref value) = body {
            request = request.json(value);
        }
        let response = match request.send().await {
            Ok(response) => response,
            Err(_) if catalog_request => {
                if let Some(mut cached) = super::cache::read_json::<serde_json::Value>(
                    "cosmetic-catalog",
                    &catalog_key,
                    None,
                ) {
                    cached["offline"] = true.into();
                    return Ok(cached);
                }
                return Err("The cloak service could not be reached.".into());
            }
            Err(_) => return Err("The cosmetics service could not be reached.".into()),
        };
        if response.status() == 401 && attempt == 0 {
            if let Some(ref s) = session {
                forget_access_session(s);
                continue;
            }
        }
        if !response.status().is_success() {
            if model_cosmetic {
                return Err(match response.status().as_u16() {
                    401 => "Sign in to Minecraft again to manage cosmetics.",
                    403 => "Add this cosmetic to Locker before equipping it.",
                    404 => "This cosmetic revision is unavailable.",
                    429 => "Too many requests. Wait a minute and try again.",
                    _ => "The cosmetics service could not complete this action.",
                }.into());
            }
            if path == "/v1/capes/claim" {
                return Err(match response.status().as_u16() {
                    404 => "This cloak is no longer available in Shop.",
                    429 => "Too many requests. Wait a minute and try again.",
                    401 => "Sign in to Minecraft again to add this cloak.",
                    _ => "The cloak could not be added. Please try again.",
                }.into());
            }
            if path == "/v1/capes/saved" {
                return Err(match response.status().as_u16() {
                    401 => "Sign in to Minecraft again to manage your saves.",
                    409 => "You have 200 saves. Remove a favorite or unfollow a creator first.",
                    404 if method == "PUT" => "This creator or cloak is unavailable.",
                    _ => "Following and favorites are unavailable. Try again.",
                }.into());
            }
            if path == "/v1/capes/redeem" {
                let status = response.status().as_u16();
                let data: serde_json::Value = response.json().await.unwrap_or_default();
                let message = match data["error"].as_str().unwrap_or("") {
                    "invalid_code" => "That code doesn't look right. Check it and try again.",
                    "code_exhausted" | "code_max_uses" => "This code has reached its maximum number of redemptions.",
                    "code_already_used" => "That code has already been claimed.",
                    "cape_already_claimed" => "You already have this cloak. This code is still unused.",
                    "code_unavailable" => "That code is invalid or no longer available.",
                    "too_many_requests" => "Too many attempts. Wait a minute and try again.",
                    _ if status == 401 => "Sign in to Minecraft again to redeem a code.",
                    _ => "The code could not be redeemed. Please try again.",
                };
                return Err(message.into());
            }
            return Err(format!(
                "The cloak service could not complete this action ({}).",
                response.status()
            ));
        }
        let value: serde_json::Value = response
            .json()
            .await
            .map_err(|_| "Invalid cloak service response.".to_string())?;
        if catalog_request {
            let _ = super::cache::write_json("cosmetic-catalog", &catalog_key, &value);
        }
        return Ok(value);
    }
    Err("Sign in again to update your cloak.".into())
}

// Account preparation can run before a first install, or while reconciliation
// restores a globally disabled renderer. Respect a local opt-out in either order.
fn renderer_requested(config: &InstanceConfig) -> bool {
    let Ok(_guard) = INSTALL_LOCK.lock() else { return false };
    let mods = Path::new(&config.directory).join("mods");
    let record = match fs::read(mods.join(MANIFEST)) {
        Ok(bytes) => match serde_json::from_slice::<Ownership>(&bytes) {
            Ok(record) if is_managed_file(&record.file) && !record.disabled => record,
            _ => return false,
        },
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => {
            return !mods.join(format!("{}.disabled", filename(&config.version))).exists();
        }
        Err(_) => return false,
    };
    record.global_disabled || !mods.join(format!("{}.disabled", record.file)).exists()
}

// Confirm the actual renderer after reconciliation, including verified pack
// copies. A missing or disabled renderer cannot consume launch credentials.
fn renderer_active(config: &InstanceConfig) -> bool {
    if !live() || !config.visible || !config.loader.eq_ignore_ascii_case("fabric")
        || !VERSIONS.contains(&config.version.as_str()) || !renderer_requested(config)
        || !preferences().is_ok_and(|p| p.enabled)
    {
        return false;
    }
    let name = filename(&config.version);
    let path = Path::new(&config.directory).join("mods").join(&name);
    let Ok(meta) = fs::symlink_metadata(&path) else { return false };
    if !meta.is_file() || crate::instance_actions::linked(&meta) { return false; }
    if config.version == "26.4" {
        return animation_bundle(config, &path).is_ok_and(|bundle| bundle.is_some());
    }
    BUNDLES.iter().any(|(version, file, bytes, expected)| {
        *version == config.version && *file == name && !bytes.is_empty() && meta.len() == bytes.len() as u64
            && fs::read(&path).is_ok_and(|installed| digest(&installed) == *expected)
    })
}

fn session_if_requested(
    config: &InstanceConfig,
    enabled: bool,
    request: impl FnOnce() -> Option<String>,
) -> Option<String> {
    if !live() || !supported(config) || !enabled || !renderer_requested(config) {
        return None;
    }
    request()
}

pub fn prepare_session(config: &InstanceConfig, session: &MinecraftSession) -> Option<String> {
    session_if_requested(config, preferences().is_ok_and(|p| p.enabled), || game_session(session))
}

fn game_session(session: &MinecraftSession) -> Option<String> {
    type GameSessions = std::collections::HashMap<String, (std::time::Instant, String)>;
    static SESSIONS: std::sync::OnceLock<Mutex<GameSessions>> = std::sync::OnceLock::new();
    let sessions = SESSIONS.get_or_init(|| Mutex::new(GameSessions::new()));
    let key = digest(format!("{}:{}", session.uuid, session.access_token).as_bytes());
    if let Ok(cache) = sessions.lock() {
        if let Some((created, token)) = cache.get(&key) {
            // Server sessions last 12 hours; leave a one-hour safety margin.
            if created.elapsed() < std::time::Duration::from_secs(11 * 3600) { return Some(token.clone()); }
        }
    }
    let result = (|| -> Result<serde_json::Value, String> {
        let access_token = access_session_blocking(session)?;
        reqwest::blocking::Client::builder()
            .redirect(reqwest::redirect::Policy::none())
            .timeout(std::time::Duration::from_secs(4))
            .build().map_err(|error| error.to_string())?
            .post(format!(
                "{}/v1/cosmetics/sessions",
                BACKEND_URL.trim_end_matches('/')
            ))
            .bearer_auth(access_token)
            .send().map_err(|error| error.to_string())?
            .error_for_status().map_err(|error| error.to_string())?
            .json().map_err(|error| error.to_string())
    })();
    let token = result.ok()?["token"].as_str()?.to_owned();
    if !token.starts_with("bcs_") || token.len() != 47 { return None; }
    if let Ok(mut cache) = sessions.lock() {
        if cache.len() >= 8 { cache.clear(); }
        cache.insert(key, (std::time::Instant::now(), token.clone()));
    }
    Some(token)
}

pub fn attach_session(
    process: &mut std::process::Command,
    config: &InstanceConfig,
    session: &MinecraftSession,
    token: &Option<String>,
) {
    // Clear any inherited values even if a prepared token is no longer usable.
    for key in ["DELIGHT_UNLOAD_HIDDEN_SELF", "DELIGHT_HAT_VISIBILITY", "BLOOM_COSMETICS_SESSION", "BLOOM_COSMETICS_UUID",
        "DELIGHT_PARTY_CONNECTION", WINGS_GAME_PREVIEW] {
        process.env_remove(key);
    }
    // The Party bridge is a local path, separate from the cosmetics session.
    // Existing pack-provided bridges must still be able to report a visit.
    if let Some(path) = super::social::party_connection_file(&session.uuid) {
        process.env("DELIGHT_PARTY_CONNECTION", path);
    }
    if !supported(config) || !renderer_active(config) { return; }
    if preferences().is_ok_and(|p| p.unload_hidden_self) {
        process.env("DELIGHT_UNLOAD_HIDDEN_SELF", "1");
    }
    if let Ok(path) = game_hat_file(&session.uuid) {
        process.env("DELIGHT_HAT_VISIBILITY", path);
    }
    // Recheck after any Keep current choice before passing credentials.
    if let Some(token) = token.as_ref().filter(|_| conflict::verified_renderer(config)) {
        process.env("BLOOM_COSMETICS_SESSION", token).env("BLOOM_COSMETICS_UUID", &session.uuid);
    }
    if local_wings_preview() {
        process.env(WINGS_GAME_PREVIEW, "1");
    }
}

pub fn is_managed_file(file: &str) -> bool {
    VERSIONS.iter().any(|version| {
        file == filename(version) || file == format!("{}.disabled", filename(version))
    })
}

pub(super) fn published_bundle(version: &str, file_name: &str) -> Option<&'static [u8]> {
    if !live() { return None; }
    let name = file_name.strip_suffix(".disabled").unwrap_or(file_name);
    let (_, _, bytes, _) = BUNDLES.iter().find(|b| b.0 == version && b.1 == name)?;
    (!bytes.is_empty()).then_some(*bytes)
}

pub(super) fn current_bundle_fingerprint(
    config: &InstanceConfig,
    file_name: &str,
    path: &Path,
    size: u64,
) -> Option<String> {
    if !live() || !supported(config) {
        return None;
    }
    let name = file_name.strip_suffix(".disabled").unwrap_or(file_name);
    let (_, _, bytes, expected) = BUNDLES.iter().find(|(version, file, _, _)| {
        *version == config.version && *file == name
    })?;
    if size != bytes.len() as u64 {
        return None;
    }
    let contents = fs::read(path).ok()?;
    (digest(&contents) == *expected).then(|| format!("{:x}", sha2::Sha512::digest(&contents)))
}

pub fn set_file_enabled(
    config: &InstanceConfig,
    file: &str,
    enabled: bool,
) -> Result<bool, String> {
    if !is_managed_file(file) {
        return Ok(false);
    }
    let _guard = INSTALL_LOCK.lock().map_err(|_| "Cloak installer busy")?;
    let folder = Path::new(&config.directory).join("mods");
    let path = folder.join(MANIFEST);
    if !path.exists() {
        return Ok(false);
    }
    let mut record: Ownership =
        serde_json::from_slice(&fs::read(&path).map_err(|e| e.to_string())?)
            .map_err(|e| e.to_string())?;
    if !is_managed_file(&record.file)
        || record.file.ends_with(".disabled")
        || file.trim_end_matches(".disabled") != record.file
    {
        return Err("The cloak ownership record does not match this file.".into());
    }
    let source = folder.join(file);
    if enabled && file.ends_with(".disabled") {
        crate::instance_health::verify_enable(&folder, &source)?;
    }
    let target = folder.join(if enabled {
        record.file.clone()
    } else {
        format!("{}.disabled", record.file)
    });
    if digest(&fs::read(&source).map_err(|e| e.to_string())?) != record.sha256 {
        return Err("Managed cloak file has changed; no files were replaced.".into());
    }
    if source != target {
        if target.exists() {
            return Err("Target cloak file already exists.".into());
        }
        fs::rename(source, target).map_err(|e| e.to_string())?;
    }
    record.disabled = !enabled;
    record.global_disabled = false;
    atomic(
        &path,
        &serde_json::to_vec(&record).map_err(|e| e.to_string())?,
    )?;
    Ok(true)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn hidden_self_unloading_is_opt_in() {
        assert!(!Preferences::default().unload_hidden_self);
        let mut old: Preferences = serde_json::from_str(r#"{"enabled":false}"#).unwrap();
        assert!(!old.unload_hidden_self);
        old.unload_hidden_self = true;
        let saved: Preferences = serde_json::from_slice(&serde_json::to_vec(&old).unwrap()).unwrap();
        assert!(!saved.enabled && saved.unload_hidden_self);
    }

    #[test]
    fn local_helmet_choices_survive_reload() {
        let path = std::env::temp_dir().join(uuid::Uuid::new_v4().to_string());
        let mut hats = read_hidden(&path).unwrap();
        assert!(hats.contains("santa-hat"));
        assert!(!hats.contains("bunny-ears"));
        hats.remove("santa-hat");
        hats.insert("bunny-ears".into());
        save_hidden(&path, &hats).unwrap();
        assert_eq!(read_hidden(&path).unwrap(), hats);
        save_hidden(&path, &HiddenHelmets::new()).unwrap();
        assert!(read_hidden(&path).unwrap().is_empty());
        fs::write(&path, b"[\"../bad\"]").unwrap();
        assert!(read_hidden(&path).is_err());
        assert!(hat_path("../bad").is_err());
        fs::remove_file(path).unwrap();
    }

    #[test]
    fn animation_cache_preserves_changed_files() {
        let dir = std::env::temp_dir().join(uuid::Uuid::new_v4().to_string());
        fs::create_dir(&dir).unwrap();
        let path = cache_animation(&dir).unwrap();
        assert_eq!(mod_id(&path).as_deref(), Some("player_animation_library"));
        assert_eq!(cache_animation(&dir).unwrap(), path);
        fs::write(&path, b"changed").unwrap();
        assert!(cache_animation(&dir).is_err());
        assert_eq!(fs::read(&path).unwrap(), b"changed");
        fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn audit_147_disabled_renderer_skips_session_and_handoff() {
        let directory = std::env::temp_dir().join(uuid::Uuid::new_v4().to_string());
        let config: InstanceConfig = serde_json::from_value(serde_json::json!({
            "id":"test", "name":"Test", "loader":"Fabric", "version":"26.3",
            "directory":directory, "java":"Automatic", "memory":2048, "jvmArguments":"",
            "mods":true, "resourcePacks":true, "shaderPacks":true, "config":true,
            "customResolution":false, "visible":true, "shortcut":false
        })).unwrap();
        let mods = directory.join("mods");
        fs::create_dir_all(&mods).unwrap();
        let session: MinecraftSession = serde_json::from_value(serde_json::json!({
            "username":"test", "uuid":"test", "access_token":"dummy", "refresh_token":"dummy", "client_id":"test"
        })).unwrap();
        let prepared = session_if_requested(&config, true, || Some("mock".into()));
        assert_eq!(prepared.is_some(), live());
        let name = filename("26.3");
        fs::write(mods.join(&name), b"renderer").unwrap();
        let record = Ownership {
            file: name.clone(), sha256: digest(b"renderer"), disabled: false,
            global_disabled: false, previous_sha256: None,
        };
        fs::write(mods.join(MANIFEST), serde_json::to_vec(&record).unwrap()).unwrap();
        assert!(set_file_enabled(&config, &name, false).unwrap());
        assert!(session_if_requested(&config, true, || panic!("unexpected request")).is_none());
        let mut child = std::process::Command::new("unused");
        child.env("BLOOM_COSMETICS_SESSION", "stale");
        child.env("DELIGHT_UNLOAD_HIDDEN_SELF", "1");
        attach_session(&mut child, &config, &session, &prepared);
        assert!(child.get_envs().all(|(key, value)| key == "DELIGHT_PARTY_CONNECTION" || value.is_none()));
        fs::remove_file(mods.join(format!("{name}.disabled"))).unwrap();
        assert!(!renderer_requested(&config), "explicit opt-out survives a missing mod");
        fs::remove_dir_all(directory).unwrap();
    }

    #[test]
    fn versioned_installation_lifecycle() {
        let directory =
            std::env::temp_dir().join(format!("bloom-cosmetics-test-{}", uuid::Uuid::new_v4()));
        let mut config: InstanceConfig = serde_json::from_value(serde_json::json!({
            "id":"test", "name":"Test", "loader":"Fabric", "loaderVersion":"0.19.5",
            "version":"1.21.11", "directory":directory.join("instance"), "java":"auto",
            "memory":2048, "jvmArguments":"", "mods":true, "resourcePacks":true,
            "shaderPacks":true, "config":true, "customResolution":false,
            "visible":true, "shortcut":false
        }))
        .unwrap();
        let mods = Path::new(&config.directory).join("mods");
        for version in VERSIONS {
            if *version == "26.1" {
                let path = mods.join(MANIFEST);
                let mut old: serde_json::Value =
                    serde_json::from_slice(&fs::read(&path).unwrap()).unwrap();
                old.as_object_mut().unwrap().remove("file");
                fs::write(path, serde_json::to_vec(&old).unwrap()).unwrap();
            }
            config.version = version.to_string();
            if *version == "26.4" {
                assert!(reconcile_with_preference(&config, true).unwrap_err().contains("0.20.1"));
                config.loader_version = Some("0.20.1".into());
            }
            reconcile_with_preference(&config, true).unwrap();
            let file = filename(version);
            let bytes = fs::read(mods.join(&file)).unwrap();
            let bundle = BUNDLES.iter().find(|b| b.0 == *version).unwrap();
            assert_eq!(digest(&bytes), bundle.3);
            let mut jar = zip::ZipArchive::new(std::io::Cursor::new(&bytes)).unwrap();
            let metadata: serde_json::Value =
                serde_json::from_reader(jar.by_name("fabric.mod.json").unwrap()).unwrap();
            assert_eq!(metadata["depends"]["minecraft"], *version);
            assert_eq!(
                metadata["depends"]["java"],
                if *version == "1.21.11" {
                    ">=21"
                } else {
                    ">=25"
                }
            );
            assert!(set_file_enabled(&config, &file, false).unwrap());
            reconcile_with_preference(&config, true).unwrap();
            assert!(!mods.join(&file).exists());
            assert!(set_file_enabled(&config, &format!("{file}.disabled"), true).unwrap());
            reconcile_with_preference(&config, true).unwrap();
            assert_eq!(fs::read(mods.join(&file)).unwrap(), bytes);
            assert_eq!(
                fs::read_dir(&mods)
                    .unwrap()
                    .filter_map(Result::ok)
                    .filter(|e| e.path().extension().is_some_and(|v| v == "jar"))
                    .count(),
                1
            );
        }
        // Global disable and restore uses the correct versioned filename.
        reconcile_with_preference(&config, false).unwrap();
        assert!(mods
            .join(format!("{}.disabled", filename(&config.version)))
            .exists());
        reconcile_with_preference(&config, true).unwrap();
        // Byte-identical extras are recoverable without interrupting the task.
        let file = mods.join(filename(&config.version));
        let duplicate = mods.join("user-bloom.jar");
        fs::copy(&file, &duplicate).unwrap();
        reconcile_with_preference(&config, true).unwrap();
        assert!(!duplicate.exists());
        let backup = fs::read_dir(Path::new(&config.directory).join("Delight Backups"))
            .unwrap().next().unwrap().unwrap().path().join("user-bloom.jar");
        assert_eq!(fs::read(backup).unwrap(), fs::read(&file).unwrap());
        fs::write(&file, b"user modification").unwrap();
        assert!(reconcile_with_preference(&config, true).is_err());
        assert_eq!(fs::read(&file).unwrap(), b"user modification");
        config.version = "26.5".into();
        assert!(!supported(&config));
        config.version = "26.3".into();
        config.loader = "Vanilla".into();
        assert!(!supported(&config));
        fs::remove_dir_all(&directory).unwrap();
    }
}
