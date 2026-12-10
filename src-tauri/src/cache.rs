use serde::{de::DeserializeOwned, Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::{
    fs,
    io::{self, Write},
    path::{Path, PathBuf},
    sync::{Mutex, OnceLock},
    time::{Duration, SystemTime},
};

const DEFAULT_CAPACITY_BYTES: u64 = 2 * 1024 * 1024 * 1024;
const MIN_CAPACITY_BYTES: u64 = 512 * 1024 * 1024;
const MAX_CAPACITY_BYTES: u64 = 12 * 1024 * 1024 * 1024;
const CACHE_OWNER_FILE: &str = ".bloom-cache-owner";

#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ClientCacheSettings {
    pub directory: String,
    pub capacity_bytes: u64,
    #[serde(default)]
    ownership_id: Option<String>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ClientCacheStatus {
    pub directory: String,
    pub capacity_bytes: u64,
    pub used_bytes: u64,
    pub item_count: u64,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct ClientCacheDirectoryChoice {
    directory: String,
    selection_token: String,
}

#[derive(Clone)]
struct OwnedCacheRoot {
    path: PathBuf,
    ownership_id: String,
    capacity_bytes: u64,
}

struct PendingCacheChoice {
    parent: PathBuf,
    destination: PathBuf,
    token: String,
}

fn settings_path() -> Result<PathBuf, String> {
    Ok(super::bloom_data_dir()?.join("cache-settings.json"))
}

fn default_settings() -> Result<ClientCacheSettings, String> {
    Ok(ClientCacheSettings {
        directory: super::bloom_data_dir()?
            .join("cache")
            .to_string_lossy()
            .into_owned(),
        capacity_bytes: DEFAULT_CAPACITY_BYTES,
        ownership_id: None,
    })
}

pub fn load_settings() -> Result<ClientCacheSettings, String> {
    let path = settings_path()?;
    if !path.is_file() {
        return default_settings();
    }
    let mut settings: ClientCacheSettings = serde_json::from_slice(
        &fs::read(&path)
            .map_err(|error| format!("Delight could not read cache settings: {error}"))?,
    )
    .map_err(|error| format!("Delight cache settings are invalid: {error}"))?;
    settings.capacity_bytes = settings
        .capacity_bytes
        .clamp(MIN_CAPACITY_BYTES, MAX_CAPACITY_BYTES);
    Ok(settings)
}

fn save_settings(settings: &ClientCacheSettings) -> Result<(), String> {
    fs::write(
        settings_path()?,
        serde_json::to_vec_pretty(settings).map_err(|error| error.to_string())?,
    )
    .map_err(|error| format!("Delight could not save cache settings: {error}"))
}

pub(super) fn validate_cache_directory(path: &Path) -> Result<(), String> {
    let allowed_name = path
        .file_name()
        .and_then(|value| value.to_str())
        .map(|value| {
            value.eq_ignore_ascii_case("BloomCache") || value.eq_ignore_ascii_case("cache")
        })
        .unwrap_or(false);
    if !path.is_absolute() || path.parent().is_none() || !allowed_name {
        return Err("Delight's cache must use a dedicated BloomCache folder.".into());
    }
    Ok(())
}

fn canonical_directory(path: &Path) -> Result<PathBuf, String> {
    let metadata = fs::symlink_metadata(path)
        .map_err(|error| format!("Delight could not inspect the cache folder: {error}"))?;
    if !metadata.is_dir() || super::instance_actions::linked(&metadata) {
        return Err("Choose an ordinary folder that is not a link or junction.".into());
    }
    let canonical = path
        .canonicalize()
        .map_err(|error| format!("Delight could not resolve the cache folder: {error}"))?;
    let canonical_metadata = fs::symlink_metadata(&canonical)
        .map_err(|error| format!("Delight could not inspect the cache folder: {error}"))?;
    if !canonical_metadata.is_dir() || super::instance_actions::linked(&canonical_metadata) {
        return Err("Choose an ordinary folder that is not a link or junction.".into());
    }
    Ok(canonical)
}

fn read_ownership_marker(root: &Path) -> Result<String, String> {
    let marker = root.join(CACHE_OWNER_FILE);
    let metadata = fs::symlink_metadata(&marker)
        .map_err(|_| "Delight cannot verify ownership of this cache folder.".to_string())?;
    if !metadata.is_file() || super::instance_actions::linked(&metadata) || metadata.len() > 64 {
        return Err("Delight cannot verify ownership of this cache folder.".into());
    }
    let value = fs::read_to_string(marker)
        .map_err(|_| "Delight cannot verify ownership of this cache folder.".to_string())?;
    let parsed = uuid::Uuid::parse_str(&value)
        .map_err(|_| "Delight cannot verify ownership of this cache folder.".to_string())?;
    if parsed.to_string() != value {
        return Err("Delight cannot verify ownership of this cache folder.".into());
    }
    Ok(value)
}

fn write_ownership_marker(root: &Path, ownership_id: &str) -> Result<(), String> {
    let marker = root.join(CACHE_OWNER_FILE);
    let mut file = fs::OpenOptions::new()
        .write(true)
        .create_new(true)
        .open(&marker)
        .map_err(|error| format!("Delight could not claim the cache folder: {error}"))?;
    file.write_all(ownership_id.as_bytes())
        .and_then(|_| file.sync_all())
        .map_err(|error| format!("Delight could not claim the cache folder: {error}"))
}

fn validate_owned_cache_root(root: &OwnedCacheRoot) -> Result<(), String> {
    validate_cache_directory(&root.path)?;
    let canonical = canonical_directory(&root.path)?;
    let parsed_ownership_id = uuid::Uuid::parse_str(&root.ownership_id)
        .map_err(|_| "Delight cannot verify ownership of this cache folder.".to_string())?;
    if canonical != root.path
        || parsed_ownership_id.to_string() != root.ownership_id
        || read_ownership_marker(&root.path)? != root.ownership_id
    {
        return Err("Delight cannot verify ownership of this cache folder.".into());
    }
    Ok(())
}

fn create_owned_cache(path: &Path, capacity_bytes: u64) -> Result<OwnedCacheRoot, String> {
    validate_cache_directory(path)?;
    let parent = canonical_directory(
        path.parent()
            .ok_or("Delight's cache must have a parent folder.")?,
    )?;
    let expected = parent.join(
        path.file_name()
            .ok_or("Delight's cache must use a dedicated BloomCache folder.")?,
    );
    if expected != path {
        return Err("Choose the cache folder again before saving it.".into());
    }
    fs::create_dir(path)
        .map_err(|error| format!("Delight needs a new, empty BloomCache folder here: {error}"))?;
    let ownership_id = uuid::Uuid::new_v4().to_string();
    if let Err(error) = write_ownership_marker(path, &ownership_id) {
        let _ = fs::remove_file(path.join(CACHE_OWNER_FILE));
        let _ = fs::remove_dir(path);
        return Err(error);
    }
    let root = OwnedCacheRoot {
        path: path.to_owned(),
        ownership_id,
        capacity_bytes,
    };
    if let Err(error) = validate_owned_cache_root(&root) {
        let _ = fs::remove_file(path.join(CACHE_OWNER_FILE));
        let _ = fs::remove_dir(path);
        return Err(error);
    }
    Ok(root)
}

fn initialize_default_cache(capacity_bytes: u64) -> Result<OwnedCacheRoot, String> {
    let parent = canonical_directory(&super::bloom_data_dir()?)?;
    let path = parent.join("cache");
    validate_cache_directory(&path)?;
    let ownership_id = match fs::symlink_metadata(&path) {
        Ok(metadata) => {
            if !metadata.is_dir() || super::instance_actions::linked(&metadata) {
                return Err("Delight's default cache folder is not an ordinary directory.".into());
            }
            match fs::symlink_metadata(path.join(CACHE_OWNER_FILE)) {
                Ok(_) => read_ownership_marker(&path)?,
                Err(error) if error.kind() == io::ErrorKind::NotFound => {
                    let ownership_id = uuid::Uuid::new_v4().to_string();
                    write_ownership_marker(&path, &ownership_id)?;
                    ownership_id
                }
                Err(error) => {
                    return Err(format!(
                        "Delight could not inspect the cache ownership marker: {error}"
                    ))
                }
            }
        }
        Err(error) if error.kind() == io::ErrorKind::NotFound => {
            fs::create_dir(&path)
                .map_err(|error| format!("Delight could not create the cache folder: {error}"))?;
            let ownership_id = uuid::Uuid::new_v4().to_string();
            if let Err(error) = write_ownership_marker(&path, &ownership_id) {
                let _ = fs::remove_file(path.join(CACHE_OWNER_FILE));
                let _ = fs::remove_dir(&path);
                return Err(error);
            }
            ownership_id
        }
        Err(error) => {
            return Err(format!(
                "Delight could not inspect the default cache folder: {error}"
            ))
        }
    };
    let root = OwnedCacheRoot {
        path,
        ownership_id: ownership_id.clone(),
        capacity_bytes,
    };
    validate_owned_cache_root(&root)?;
    save_settings(&ClientCacheSettings {
        directory: root.path.to_string_lossy().into_owned(),
        capacity_bytes,
        ownership_id: Some(ownership_id),
    })?;
    Ok(root)
}

fn owned_cache_root() -> Result<OwnedCacheRoot, String> {
    let settings = load_settings()?;
    if let Some(ownership_id) = settings.ownership_id {
        let root = OwnedCacheRoot {
            path: PathBuf::from(settings.directory),
            ownership_id,
            capacity_bytes: settings.capacity_bytes,
        };
        validate_owned_cache_root(&root)?;
        return Ok(root);
    }

    // Legacy settings did not prove that a custom directory belonged to Bloom. Keep that
    // directory untouched and recover cache service at Bloom's fixed app-data location.
    initialize_default_cache(settings.capacity_bytes)
}

// A purge inspects each storage root, including inactive legacy profiles. Never
// adopt a directory or create a fresh cache just to delete it.
#[cfg(windows)]
pub(super) fn verified_external_cache(data: &Path) -> Result<Option<PathBuf>, String> {
    let path = data.join("cache-settings.json");
    if !path.try_exists().map_err(|e| e.to_string())? { return Ok(None); }
    let settings: ClientCacheSettings = serde_json::from_slice(&fs::read(path).map_err(|e| e.to_string())?)
        .map_err(|_| "Could not verify this profile's cache settings.")?;
    let path = PathBuf::from(settings.directory);
    let Some(ownership_id) = settings.ownership_id else {
        // Historical custom caches had no ownership marker. They may be shared.
        return Ok(None);
    };
    crate::account_purge::require_volume(&path)?;
    if !path.try_exists().map_err(|e| e.to_string())? || path.canonicalize().map_err(|e| e.to_string())?.starts_with(data) {
        return Ok(None);
    }
    let root = OwnedCacheRoot { path, ownership_id, capacity_bytes: settings.capacity_bytes };
    validate_owned_cache_root(&root)?;
    Ok(Some(root.path))
}

pub(super) fn cache_root() -> Result<PathBuf, String> {
    Ok(owned_cache_root()?.path)
}

fn cache_file(namespace: &str, key: &str) -> Result<PathBuf, String> {
    let safe_namespace: String = namespace
        .chars()
        .filter(|character| character.is_ascii_alphanumeric() || *character == '-')
        .collect();
    let digest = format!("{:x}", Sha256::digest(key.as_bytes()));
    Ok(cache_root()?
        .join(safe_namespace)
        .join(format!("{digest}.json")))
}

pub fn read_json<T: DeserializeOwned>(
    namespace: &str,
    key: &str,
    ttl: Option<Duration>,
) -> Option<T> {
    let path = cache_file(namespace, key).ok()?;
    if let Some(ttl) = ttl {
        let modified = fs::metadata(&path).ok()?.modified().ok()?;
        if modified.elapsed().ok()? > ttl {
            let _ = fs::remove_file(path);
            return None;
        }
    }
    serde_json::from_slice(&fs::read(path).ok()?).ok()
}

pub(super) fn forget_json(namespace: &str, key: &str) {
    if let Ok(path) = cache_file(namespace, key) {
        let _ = fs::remove_file(path);
    }
}

pub fn write_json<T: Serialize>(namespace: &str, key: &str, value: &T) -> Result<(), String> {
    let path = cache_file(namespace, key)?;
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent)
            .map_err(|error| format!("Delight could not create a cache section: {error}"))?;
    }
    let temporary = path.with_extension(format!("{}.tmp", uuid::Uuid::new_v4()));
    fs::write(
        &temporary,
        serde_json::to_vec(value).map_err(|error| error.to_string())?,
    )
    .map_err(|error| format!("Delight could not write cached data: {error}"))?;
    if path.exists() {
        fs::remove_file(&path)
            .map_err(|error| format!("Delight could not replace stale cached data: {error}"))?;
    }
    fs::rename(&temporary, &path)
        .map_err(|error| format!("Delight could not finish caching data: {error}"))?;
    static LAST_PRUNE: OnceLock<Mutex<std::time::Instant>> = OnceLock::new();
    let last_prune =
        LAST_PRUNE.get_or_init(|| Mutex::new(std::time::Instant::now() - Duration::from_secs(10)));
    let mut last = last_prune
        .lock()
        .map_err(|_| "Delight cache cleanup is busy.".to_string())?;
    if last.elapsed() >= Duration::from_secs(5) {
        prune_to_capacity()?;
        *last = std::time::Instant::now();
    }
    Ok(())
}

#[tauri::command]
pub fn get_cached_thumbnail(key: String) -> Result<Option<String>, String> {
    if key.is_empty() || key.len() > 4096 {
        return Err("Invalid thumbnail cache key.".into());
    }
    Ok(read_json("rendered-thumbnails", &key, None))
}

#[tauri::command]
pub fn save_cached_thumbnail(key: String, data_url: String) -> Result<(), String> {
    if key.is_empty() || key.len() > 4096 {
        return Err("Invalid thumbnail cache key.".into());
    }
    if !data_url.starts_with("data:image/png;base64,") || data_url.len() > 2_800_000 {
        return Err("Invalid rendered thumbnail.".into());
    }
    write_json("rendered-thumbnails", &key, &data_url)
}

pub fn apply_cached_catalog_artwork(items: &mut [super::CatalogMod]) {
    for item in items {
        let source = item.icon_source_url.take().or_else(|| item.icon_url.take())
            .filter(|url| trusted_catalog_artwork_url(url));
        item.icon_url = source.as_ref().map(|url| read_json("catalog-icon-v2", url, None).unwrap_or_else(|| url.clone()));
        item.icon_source_url = source;
    }
}

pub(super) fn trusted_catalog_artwork_url(value: &str) -> bool {
    url::Url::parse(value)
        .ok()
        .is_some_and(|url| url.scheme() == "https" && url.host_str() == Some("cdn.modrinth.com") &&
            url.username().is_empty() && url.password().is_none() && url.port().is_none() && url.fragment().is_none())
}

#[tauri::command]
pub fn get_cached_catalog_artwork(source_url: String) -> Result<Option<String>, String> {
    if !trusted_catalog_artwork_url(&source_url) {
        return Err("That catalog artwork address is not trusted.".into());
    }
    Ok(read_json("catalog-icon-v2", &source_url, None))
}

fn artwork_client() -> Option<&'static reqwest::Client> {
    static CLIENT: OnceLock<Option<reqwest::Client>> = OnceLock::new();
    CLIENT.get_or_init(|| reqwest::Client::builder().redirect(reqwest::redirect::Policy::none())
        .timeout(Duration::from_secs(10)).build().ok()).as_ref()
}

#[tauri::command]
pub async fn load_catalog_artwork(source_url: String) -> Option<String> {
    use base64::Engine;
    static TRANSFERS: tokio::sync::Semaphore = tokio::sync::Semaphore::const_new(4);
    if !trusted_catalog_artwork_url(&source_url) { return None; }
    let _permit = TRANSFERS.acquire().await.ok()?;
    if let Some(value) = read_json("catalog-icon-v2", &source_url, None) { return Some(value); }
    let response = artwork_client()?.get(&source_url).send().await.ok()?;
    if !response.status().is_success() { return None; }
    let bytes = super::bounded_response_bytes(response, 2 * 1024 * 1024).await.ok()?;
    let data_url = tauri::async_runtime::spawn_blocking(move || {
        let mut reader = image::ImageReader::new(std::io::Cursor::new(bytes)).with_guessed_format().ok()?;
        let mut limits = image::Limits::default();
        limits.max_image_width = Some(2048);
        limits.max_image_height = Some(2048);
        limits.max_alloc = Some(32 * 1024 * 1024);
        reader.limits(limits);
        let icon = reader.decode().ok()?.thumbnail(256, 256);
        let mut png = std::io::Cursor::new(Vec::new());
        icon.write_to(&mut png, image::ImageFormat::Png).ok()?;
        Some(format!("data:image/png;base64,{}", base64::engine::general_purpose::STANDARD.encode(png.into_inner())))
    }).await.ok()??;
    let _ = write_json("catalog-icon-v2", &source_url, &data_url);
    Some(data_url)
}

fn artwork_mime(bytes: &[u8]) -> Option<&'static str> {
    if bytes.starts_with(b"\x89PNG\r\n\x1a\n") {
        Some("image/png")
    } else if bytes.starts_with(&[0xff, 0xd8, 0xff]) {
        Some("image/jpeg")
    } else if bytes.len() >= 12 && &bytes[..4] == b"RIFF" && &bytes[8..12] == b"WEBP" {
        Some("image/webp")
    } else if bytes.starts_with(b"GIF87a") || bytes.starts_with(b"GIF89a") {
        Some("image/gif")
    } else {
        None
    }
}

#[tauri::command]
pub async fn get_cloak_artwork(lease: String) -> Option<String> {
    if lease.len() != 43 || !lease.bytes().all(|b| b.is_ascii_alphanumeric() || matches!(b, b'-' | b'_')) {
        return None;
    }
    let url = format!("https://api.north.bloomclient.org/minecraft/v1/capes/assets/{lease}");
    if let Some(cached) = read_json("cosmetic-artwork-v2", &url, None) {
        return Some(cached);
    }
    use base64::Engine;
    let mut response = artwork_client()?
        .get(&url)
        .timeout(Duration::from_secs(10))
        .send()
        .await
        .ok()?
        .error_for_status()
        .ok()?;
    if !response.status().is_success() || response.content_length().unwrap_or(0) > 4 * 1024 * 1024 {
        return None;
    }
    let mut bytes = Vec::new();
    while let Some(chunk) = response.chunk().await.ok()? {
        if bytes.len() + chunk.len() > 4 * 1024 * 1024 {
            return None;
        }
        bytes.extend_from_slice(&chunk);
    }
    let mime = artwork_mime(&bytes)?;
    let data_url = format!(
        "data:{mime};base64,{}",
        base64::engine::general_purpose::STANDARD.encode(bytes)
    );
    let _ = write_json("cosmetic-artwork-v2", &url, &data_url);
    Some(data_url)
}

pub async fn warm_catalog_artwork(urls: Vec<String>) {
    use futures_util::{stream, StreamExt};
    let unique: std::collections::HashSet<_> = urls.into_iter()
        .filter(|url| trusted_catalog_artwork_url(url)).collect();
    stream::iter(unique).for_each_concurrent(4, |url| async move {
        let _ = load_catalog_artwork(url).await;
    }).await;
}

fn collect_files(
    root: &Path,
    directory: &Path,
    files: &mut Vec<(PathBuf, u64, SystemTime)>,
) -> Result<(), String> {
    let directory_metadata = fs::symlink_metadata(directory)
        .map_err(|error| format!("Delight could not inspect a cache folder: {error}"))?;
    if !directory_metadata.is_dir() || super::instance_actions::linked(&directory_metadata) {
        return Err("Delight will not inspect a linked cache folder.".into());
    }
    for entry in fs::read_dir(directory)
        .map_err(|error| format!("Delight could not inspect cached files: {error}"))?
    {
        let entry =
            entry.map_err(|error| format!("Delight could not inspect cached files: {error}"))?;
        let path = entry.path();
        if path == root.join(CACHE_OWNER_FILE) {
            continue;
        }
        let metadata = fs::symlink_metadata(&path)
            .map_err(|error| format!("Delight could not inspect cached files: {error}"))?;
        if super::instance_actions::linked(&metadata) {
            continue;
        }
        if metadata.is_dir() {
            collect_files(root, &path, files)?;
        } else if metadata.is_file() {
            files.push((
                path,
                metadata.len(),
                metadata.modified().unwrap_or(SystemTime::UNIX_EPOCH),
            ));
        }
    }
    Ok(())
}

fn cache_inventory(root: &OwnedCacheRoot) -> Result<Vec<(PathBuf, u64, SystemTime)>, String> {
    validate_owned_cache_root(root)?;
    let mut files = Vec::new();
    collect_files(&root.path, &root.path, &mut files)?;
    validate_owned_cache_root(root)?;
    Ok(files)
}

fn remove_regular_file(path: &Path) -> Result<(), String> {
    let metadata = fs::symlink_metadata(path)
        .map_err(|error| format!("Delight could not inspect a cached file: {error}"))?;
    if !metadata.is_file() || super::instance_actions::linked(&metadata) {
        return Err("Delight stopped because a cached file changed unexpectedly.".into());
    }
    fs::remove_file(path)
        .map_err(|error| format!("Delight could not remove a cached file: {error}"))
}

fn prune_to_capacity() -> Result<(), String> {
    let root = owned_cache_root()?;
    let mut files = cache_inventory(&root)?;
    let mut total: u64 = files.iter().map(|(_, size, _)| *size).sum();
    if total <= root.capacity_bytes {
        return Ok(());
    }
    files.sort_by_key(|(_, _, modified)| *modified);
    for (path, size, _) in files {
        if total <= root.capacity_bytes {
            break;
        }
        validate_owned_cache_root(&root)?;
        if remove_regular_file(&path).is_ok() {
            total = total.saturating_sub(size);
        }
    }
    Ok(())
}

fn collect_clear_entries(
    root: &Path,
    directory: &Path,
    files: &mut Vec<PathBuf>,
    directories: &mut Vec<PathBuf>,
) -> Result<(), String> {
    let directory_metadata = fs::symlink_metadata(directory)
        .map_err(|error| format!("Delight could not inspect a cache folder: {error}"))?;
    if !directory_metadata.is_dir() || super::instance_actions::linked(&directory_metadata) {
        return Err("Delight will not clear a linked cache folder.".into());
    }
    for entry in fs::read_dir(directory)
        .map_err(|error| format!("Delight could not inspect cached files: {error}"))?
    {
        let entry =
            entry.map_err(|error| format!("Delight could not inspect cached files: {error}"))?;
        let path = entry.path();
        if path == root.join(CACHE_OWNER_FILE) {
            continue;
        }
        let metadata = fs::symlink_metadata(&path)
            .map_err(|error| format!("Delight could not inspect cached files: {error}"))?;
        if super::instance_actions::linked(&metadata) {
            return Err(
                "Delight will not clear a cache containing linked files or folders.".into(),
            );
        }
        if metadata.is_dir() {
            collect_clear_entries(root, &path, files, directories)?;
            directories.push(path);
        } else if metadata.is_file() {
            files.push(path);
        } else {
            return Err("Delight will not clear an unsupported cache entry.".into());
        }
    }
    Ok(())
}

fn clear_owned_cache(root: &OwnedCacheRoot) -> Result<(), String> {
    validate_owned_cache_root(root)?;
    let mut files = Vec::new();
    let mut directories = Vec::new();
    collect_clear_entries(&root.path, &root.path, &mut files, &mut directories)?;
    validate_owned_cache_root(root)?;
    for path in files {
        remove_regular_file(&path)?;
    }
    for path in directories {
        validate_owned_cache_root(root)?;
        let metadata = fs::symlink_metadata(&path)
            .map_err(|error| format!("Delight could not inspect a cache folder: {error}"))?;
        if !metadata.is_dir() || super::instance_actions::linked(&metadata) {
            return Err("Delight stopped because a cache folder changed unexpectedly.".into());
        }
        fs::remove_dir(path)
            .map_err(|error| format!("Delight could not remove a cache folder: {error}"))?;
    }
    Ok(())
}

fn remove_owned_cache_root(root: &OwnedCacheRoot) -> Result<(), String> {
    clear_owned_cache(root)?;
    validate_owned_cache_root(root)?;
    remove_regular_file(&root.path.join(CACHE_OWNER_FILE))?;
    let metadata = fs::symlink_metadata(&root.path)
        .map_err(|error| format!("Delight could not inspect the cache folder: {error}"))?;
    if !metadata.is_dir() || super::instance_actions::linked(&metadata) {
        return Err("Delight stopped because the cache folder changed unexpectedly.".into());
    }
    fs::remove_dir(&root.path)
        .map_err(|error| format!("Delight could not remove the old cache folder: {error}"))
}

fn copy_tree(source_root: &Path, source: &Path, destination: &Path) -> Result<(), String> {
    let source_metadata = fs::symlink_metadata(source).map_err(|error| error.to_string())?;
    let destination_metadata =
        fs::symlink_metadata(destination).map_err(|error| error.to_string())?;
    if !source_metadata.is_dir()
        || super::instance_actions::linked(&source_metadata)
        || !destination_metadata.is_dir()
        || super::instance_actions::linked(&destination_metadata)
    {
        return Err("Cache migration will not follow linked folders.".into());
    }
    for entry in fs::read_dir(source).map_err(|error| error.to_string())? {
        let entry = entry.map_err(|error| error.to_string())?;
        let path = entry.path();
        if path == source_root.join(CACHE_OWNER_FILE) {
            continue;
        }
        let metadata = fs::symlink_metadata(&path).map_err(|error| error.to_string())?;
        if super::instance_actions::linked(&metadata) {
            return Err("The old cache contains a linked file or folder.".into());
        }
        let target = destination.join(entry.file_name());
        if metadata.is_dir() {
            fs::create_dir(&target).map_err(|error| error.to_string())?;
            copy_tree(source_root, &path, &target)?;
        } else if metadata.is_file() {
            let mut input = fs::File::open(&path).map_err(|error| error.to_string())?;
            let mut output = fs::OpenOptions::new()
                .write(true)
                .create_new(true)
                .open(target)
                .map_err(|error| error.to_string())?;
            io::copy(&mut input, &mut output).map_err(|error| error.to_string())?;
            output.sync_all().map_err(|error| error.to_string())?;
        } else {
            return Err("The old cache contains an unsupported entry.".into());
        }
    }
    Ok(())
}

fn pending_cache_choice() -> &'static Mutex<Option<PendingCacheChoice>> {
    static CHOICE: OnceLock<Mutex<Option<PendingCacheChoice>>> = OnceLock::new();
    CHOICE.get_or_init(|| Mutex::new(None))
}

fn consume_cache_choice(
    pending: &Mutex<Option<PendingCacheChoice>>,
    destination: &Path,
    token: Option<&str>,
) -> Result<(), String> {
    let choice = {
        let mut pending = pending
            .lock()
            .map_err(|_| "The cache folder chooser is busy.".to_string())?;
        let Some(choice) = pending.as_ref() else {
            return Err("Choose a new cache folder before saving it.".into());
        };
        if Some(choice.token.as_str()) != token || choice.destination.as_path() != destination {
            return Err("Choose a new cache folder before saving it.".into());
        }
        pending
            .take()
            .ok_or_else(|| "Choose a new cache folder before saving it.".to_string())?
    };
    let parent = canonical_directory(&choice.parent)?;
    if parent != choice.parent || choice.destination != parent.join("BloomCache") {
        return Err("Choose the cache folder again before saving it.".into());
    }
    match fs::symlink_metadata(&choice.destination) {
        Err(error) if error.kind() == io::ErrorKind::NotFound => Ok(()),
        Ok(_) => Err("Choose a location without an existing BloomCache folder.".into()),
        Err(error) => Err(format!(
            "Delight could not inspect the selected cache location: {error}"
        )),
    }
}

#[tauri::command]
pub fn get_client_cache_status() -> Result<ClientCacheStatus, String> {
    let root = owned_cache_root()?;
    let files = cache_inventory(&root)?;
    Ok(ClientCacheStatus {
        directory: root.path.to_string_lossy().into_owned(),
        capacity_bytes: root.capacity_bytes,
        used_bytes: files.iter().map(|(_, size, _)| *size).sum(),
        item_count: files.len() as u64,
    })
}

#[tauri::command]
pub fn choose_client_cache_directory() -> Result<Option<ClientCacheDirectoryChoice>, String> {
    let Some(selected) = rfd::FileDialog::new().pick_folder() else {
        *pending_cache_choice()
            .lock()
            .map_err(|_| "The cache folder chooser is busy.".to_string())? = None;
        return Ok(None);
    };
    let parent = canonical_directory(&selected)?;
    let destination = parent.join("BloomCache");
    match fs::symlink_metadata(&destination) {
        Err(error) if error.kind() == io::ErrorKind::NotFound => {}
        Ok(_) => return Err("Choose a location without an existing BloomCache folder.".into()),
        Err(error) => {
            return Err(format!(
                "Delight could not inspect the selected cache location: {error}"
            ))
        }
    }
    let token = uuid::Uuid::new_v4().to_string();
    *pending_cache_choice()
        .lock()
        .map_err(|_| "The cache folder chooser is busy.".to_string())? = Some(PendingCacheChoice {
        parent,
        destination: destination.clone(),
        token: token.clone(),
    });
    Ok(Some(ClientCacheDirectoryChoice {
        directory: destination.to_string_lossy().into_owned(),
        selection_token: token,
    }))
}

#[tauri::command]
pub fn save_client_cache_settings(
    directory: String,
    capacity_bytes: u64,
    selection_token: Option<String>,
) -> Result<ClientCacheStatus, String> {
    let capacity_bytes = capacity_bytes.clamp(MIN_CAPACITY_BYTES, MAX_CAPACITY_BYTES);
    let destination = PathBuf::from(directory);
    validate_cache_directory(&destination)?;
    let previous = owned_cache_root()?;
    if previous.path == destination {
        save_settings(&ClientCacheSettings {
            directory: previous.path.to_string_lossy().into_owned(),
            capacity_bytes,
            ownership_id: Some(previous.ownership_id),
        })?;
        prune_to_capacity()?;
        return get_client_cache_status();
    }

    consume_cache_choice(
        pending_cache_choice(),
        &destination,
        selection_token.as_deref(),
    )?;
    if destination.starts_with(&previous.path) || previous.path.starts_with(&destination) {
        return Err("Choose a cache folder outside the current cache folder.".into());
    }
    let next = create_owned_cache(&destination, capacity_bytes)?;
    if let Err(error) = copy_tree(&previous.path, &previous.path, &next.path) {
        let _ = remove_owned_cache_root(&next);
        return Err(format!("Delight could not move the cache: {error}"));
    }
    if let Err(error) = save_settings(&ClientCacheSettings {
        directory: next.path.to_string_lossy().into_owned(),
        capacity_bytes,
        ownership_id: Some(next.ownership_id.clone()),
    }) {
        let _ = remove_owned_cache_root(&next);
        return Err(error);
    }
    let _ = remove_owned_cache_root(&previous);
    prune_to_capacity()?;
    get_client_cache_status()
}

#[tauri::command]
pub fn clear_client_cache() -> Result<ClientCacheStatus, String> {
    let root = owned_cache_root()?;
    clear_owned_cache(&root)?;
    get_client_cache_status()
}

#[cfg(test)]
mod tests {
    use super::*;

    struct Fixture(PathBuf);

    impl Fixture {
        fn new() -> Self {
            let path = std::env::temp_dir().join(format!(
                "bloom-cache-security-test-{}",
                uuid::Uuid::new_v4()
            ));
            fs::create_dir(&path).unwrap();
            Self(path.canonicalize().unwrap())
        }
    }

    impl Drop for Fixture {
        fn drop(&mut self) {
            let _ = fs::remove_dir_all(&self.0);
        }
    }

    #[test]
    fn cache_choice_is_exact_and_one_use() {
        let fixture = Fixture::new();
        let destination = fixture.0.join("BloomCache");
        let pending = Mutex::new(Some(PendingCacheChoice {
            parent: fixture.0.clone(),
            destination: destination.clone(),
            token: "chooser-token".into(),
        }));
        assert!(consume_cache_choice(&pending, &destination, None).is_err());
        assert!(consume_cache_choice(&pending, &destination, Some("wrong-token")).is_err());
        assert!(consume_cache_choice(
            &pending,
            &fixture.0.join("other").join("BloomCache"),
            Some("chooser-token")
        )
        .is_err());
        assert!(consume_cache_choice(&pending, &destination, Some("chooser-token")).is_ok());
        assert!(consume_cache_choice(&pending, &destination, Some("chooser-token")).is_err());
    }

    #[test]
    fn owned_cache_never_adopts_an_existing_directory() {
        let fixture = Fixture::new();
        let destination = fixture.0.join("BloomCache");
        fs::create_dir(&destination).unwrap();
        fs::write(destination.join("keep.txt"), b"unrelated").unwrap();
        assert!(create_owned_cache(&destination, DEFAULT_CAPACITY_BYTES).is_err());
        assert_eq!(
            fs::read(destination.join("keep.txt")).unwrap(),
            b"unrelated"
        );
        assert!(!destination.join(CACHE_OWNER_FILE).exists());
    }

    #[test]
    fn ownership_marker_is_required_before_clearing() {
        let fixture = Fixture::new();
        let root =
            create_owned_cache(&fixture.0.join("BloomCache"), DEFAULT_CAPACITY_BYTES).unwrap();
        fs::write(root.path.join("cached.json"), b"cache").unwrap();
        fs::write(root.path.join(CACHE_OWNER_FILE), b"changed").unwrap();
        assert!(validate_owned_cache_root(&root).is_err());
        assert!(clear_owned_cache(&root).is_err());
        assert_eq!(fs::read(root.path.join("cached.json")).unwrap(), b"cache");
    }

    #[test]
    fn inventory_never_follows_linked_directories() {
        let fixture = Fixture::new();
        let root =
            create_owned_cache(&fixture.0.join("BloomCache"), DEFAULT_CAPACITY_BYTES).unwrap();
        let outside = fixture.0.join("outside");
        fs::create_dir(&outside).unwrap();
        fs::write(outside.join("keep.txt"), b"outside").unwrap();
        let link = root.path.join("linked");
        #[cfg(windows)]
        junction::create(&outside, &link).unwrap();
        #[cfg(unix)]
        std::os::unix::fs::symlink(&outside, &link).unwrap();
        assert!(cache_inventory(&root).unwrap().is_empty());
        assert!(clear_owned_cache(&root).is_err());
        assert_eq!(fs::read(outside.join("keep.txt")).unwrap(), b"outside");
        #[cfg(windows)]
        junction::delete(&link).unwrap();
        #[cfg(unix)]
        fs::remove_file(&link).unwrap();
    }
}
