mod client_mode;
mod account_credentials;
mod developer_api;
mod launcher_connection;
mod automations;
mod account_purge;
mod microsoft_auth;
#[cfg(all(test, windows))]
mod microsoft_auth_live;
#[cfg(test)]
use account_credentials::{account_credential_name, split_credential_secret};
use microsoft_auth::{request_microsoft_device_code, complete_microsoft_login, cancel_microsoft_login};
mod platform;
mod runtime_archive;
mod fabric_loader;
mod catalog_filters;
mod launch_cache;
mod launch_failure;
mod launcher_update;
mod featured_packs;
mod featured_stage;
mod screenshots;
mod eyedropper;
mod pack_artwork;
mod content_transfer;
mod content_downloads;
mod recovery;
mod dependency_review;
mod client_notice;
#[cfg(windows)]
mod character_preview_window;
mod notifications;
mod instance_health;
mod discord_presence;
mod now_playing;
#[cfg(windows)]
mod now_playing_app_icon;
#[cfg(windows)]
mod now_playing_volume;
mod instance_folders;
mod instance_actions;
mod instance_ownership;
mod portal;
use std::sync::{
    atomic::{AtomicBool, AtomicUsize, Ordering},
    Arc, Mutex, OnceLock,
};
use tauri::{Emitter, Manager};
mod cache;
mod storage_usage;
mod cosmetics;
mod file_choice;
mod pack_file_choice;
mod modpack_sharing;
mod pack_compatibility;
mod workspace_publication;
mod workspace_player;
mod workspace_install;
mod github_update_runtime;
mod player_links;
mod published_partners;
mod social;
mod ask_delight;

mod wardrobe;
mod minecraft_news;
mod peek;

mod instance_packs;

const BACKEND_URL: &str = match option_env!("BLOOM_BACKEND_URL") {
    Some(value) => value,
    None => "https://api.north.bloomclient.org/minecraft",
};
static DOWNLOAD_WORKERS: AtomicUsize = AtomicUsize::new(3);
static BLOOM_HTTP_CLIENT: OnceLock<Result<reqwest::Client, String>> = OnceLock::new();

fn bloom_http_client() -> Result<&'static reqwest::Client, String> {
    BLOOM_HTTP_CLIENT
        .get_or_init(|| {
            reqwest::Client::builder()
                .connect_timeout(std::time::Duration::from_secs(6))
                .pool_idle_timeout(std::time::Duration::from_secs(90))
                .tcp_nodelay(true)
                .user_agent(concat!(
                    "BloomClient/",
                    env!("CARGO_PKG_VERSION"),
                    " (support@bloomclient.org)"
                ))
                .build()
                .map_err(|error| error.to_string())
        })
        .as_ref()
        .map_err(Clone::clone)
}

fn bloom_backend_request(
    method: reqwest::Method,
    path: &str,
    timeout_seconds: u64,
) -> Result<reqwest::RequestBuilder, String> {
    Ok(bloom_http_client()?
        .request(
            method,
            format!("{}{}", BACKEND_URL.trim_end_matches('/'), path),
        )
        .timeout(std::time::Duration::from_secs(timeout_seconds)))
}

fn command_without_console(program: impl AsRef<std::ffi::OsStr>) -> std::process::Command {
    let mut command = std::process::Command::new(program);
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x0800_0000;
        command.creation_flags(CREATE_NO_WINDOW);
    }
    command
}

#[derive(serde::Serialize, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct BackendCapabilities {
    catalog: bool,
    modrinth: bool,
    curseforge: bool,
    modpacks: bool,
    #[serde(default)]
    cosmetics: bool,
    #[serde(default)]
    pack_sharing: bool,
}

#[derive(serde::Serialize, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct BackendStatus {
    service: String,
    status: String,
    api_version: String,
    capabilities: BackendCapabilities,
    timestamp: String,
}

#[derive(Clone, serde::Serialize, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct CatalogMod {
    provider: String,
    project_id: String,
    slug: String,
    title: String,
    summary: String,
    icon_url: Option<String>,
    #[serde(default)]
    icon_source_url: Option<String>,
    author: String,
    downloads: u64,
    loader: String,
    game_version: String,
    version_id: String,
    version_number: String,
    file_name: String,
    file_size: u64,
    #[serde(default)]
    file_sha512: Option<String>,
    #[serde(default)]
    loaders: Vec<String>,
    #[serde(default)]
    game_versions: Vec<String>,
}

#[derive(Clone, serde::Serialize, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct CatalogSearchResult {
    items: Vec<CatalogMod>,
    offset: u64,
    limit: u64,
    total: u64,
}

#[derive(serde::Deserialize)]
struct ModrinthSearchResponse {
    hits: Vec<ModrinthSearchHit>,
    offset: u64,
    limit: u64,
    total_hits: u64,
}

#[derive(serde::Deserialize)]
struct ModrinthSearchHit {
    project_id: String,
    slug: String,
    title: String,
    description: String,
    icon_url: Option<String>,
    author: String,
    downloads: u64,
}

#[derive(Clone, serde::Deserialize)]
struct ModrinthVersion {
    id: String,
    #[serde(default)]
    project_id: Option<String>,
    version_number: String,
    version_type: String,
    #[serde(default)]
    game_versions: Vec<String>,
    #[serde(default)]
    loaders: Vec<String>,
    #[serde(default)]
    date_published: String,
    #[serde(default)]
    dependencies: Vec<ModrinthDependency>,
    files: Vec<ModrinthFile>,
}

#[derive(Clone, serde::Deserialize)]
struct ModrinthDependency {
    project_id: Option<String>,
    version_id: Option<String>,
    dependency_type: String,
}

#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
struct ModrinthModpackRelease {
    id: String,
    version_number: String,
    version_type: String,
    game_versions: Vec<String>,
    date_published: String,
    file_name: String,
    file_size: u64,
}

#[derive(Clone, serde::Deserialize)]
struct ModrinthFile {
    filename: String,
    url: String,
    size: u64,
    primary: bool,
    hashes: std::collections::HashMap<String, String>,
}

#[derive(serde::Deserialize)]
struct ModrinthProject {
    #[serde(default)]
    id: String,
    title: String,
    #[serde(default)]
    description: String,
}

#[derive(Clone, serde::Serialize, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct CatalogProjectDependency {
    project_id: String,
    title: String,
    dependency_type: String,
}

#[derive(Clone, serde::Serialize, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct CatalogProjectVersion {
    id: String,
    version_number: String,
    version_type: String,
    date_published: String,
    game_versions: Vec<String>,
    file_name: String,
    file_size: u64,
    file_sha512: Option<String>,
    loaders: Vec<String>,
}

#[derive(Clone, serde::Serialize, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct CatalogProjectFile {
    file_name: String,
    file_size: u64,
    primary: bool,
}

#[derive(Clone, serde::Serialize, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct CatalogProjectDetails {
    description: String,
    dependencies: Vec<CatalogProjectDependency>,
    versions: Vec<CatalogProjectVersion>,
    files: Vec<CatalogProjectFile>,
}

fn catalog_category(category: &str) -> Result<(&'static str, &'static str, &'static str), String> {
    match category {
        "mods" => Ok(("mod", "Fabric", "mods")),
        "resourcepacks" => Ok(("resourcepack", "Minecraft", "resourcepacks")),
        "shaderpacks" => Ok(("shader", "Shader", "shaderpacks")),
        "modpacks" => Ok(("modpack", "Fabric", "")),
        _ => Err("Unsupported Modrinth content category.".into()),
    }
}

fn valid_modrinth_project_id(value: &str) -> bool {
    (3..=64).contains(&value.len())
        && value.chars().all(|character| {
            character.is_ascii_alphanumeric() || character == '-' || character == '_'
        })
}

fn primary_modrinth_file(version: &ModrinthVersion) -> Option<&ModrinthFile> {
    version
        .files
        .iter()
        .find(|file| file.primary)
        .or_else(|| version.files.first())
}

async fn bounded_response_bytes(mut response: reqwest::Response, limit: usize) -> Result<Vec<u8>, String> {
    if response.content_length().is_some_and(|size| size > limit as u64) {
        return Err("Response exceeds the download limit.".into());
    }
    let mut body = Vec::new();
    while let Some(chunk) = response.chunk().await.map_err(|e| e.to_string())? {
        if chunk.len() > limit - body.len() { return Err("Response exceeds the download limit.".into()); }
        body.extend_from_slice(&chunk);
    }
    Ok(body)
}

async fn catalog_json<T: serde::de::DeserializeOwned>(response: reqwest::Response) -> Result<T, String> {
    let bytes = bounded_response_bytes(response, 4 * 1024 * 1024).await?;
    serde_json::from_slice(&bytes).map_err(|e| format!("Invalid catalog data: {e}"))
}

fn bounded_blocking_json<T: serde::de::DeserializeOwned>(response: reqwest::blocking::Response, limit: usize) -> Result<T, String> {
    use std::io::Read;
    if response.content_length().is_some_and(|size| size > limit as u64) {
        return Err("Response exceeds the download limit.".into());
    }
    let mut bytes = Vec::new();
    response.take(limit as u64 + 1).read_to_end(&mut bytes).map_err(|e| e.to_string())?;
    if bytes.len() > limit { return Err("Response exceeds the download limit.".into()); }
    serde_json::from_slice(&bytes).map_err(|e| e.to_string())
}

async fn direct_modrinth_search(
    query: String,
    game_version: String,
    offset: u64,
    category: &str,
    filters: Option<&catalog_filters::Filters>,
) -> Result<CatalogSearchResult, String> {
    use futures_util::{stream, StreamExt};

    let (project_type, loader_label, _) = catalog_category(category)?;
    let mut facets = vec![
        vec![format!("project_type:{project_type}")],
        vec![format!("versions:{game_version}")],
    ];
    if category == "mods" || category == "modpacks" {
        facets.push(vec!["categories:fabric".to_string()]);
    }
    if let Some(filters) = filters { facets = filters.facets(&game_version); }
    let requested_loader = filters.map(|value| value.loader.as_str()).unwrap_or("fabric");
    let index = filters.filter(|value| value.sort != "auto").map(|value| value.sort.as_str()).unwrap_or(if query.is_empty() { "downloads" } else { "relevance" });
    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(20))
        .user_agent(concat!(
            "BloomClient/",
            env!("CARGO_PKG_VERSION"),
            " (support@bloomclient.org)"
        ))
        .build()
        .map_err(|error| error.to_string())?;
    let result = client
        .get("https://api.modrinth.com/v2/search")
        .query(&[
            ("query", query.as_str()),
            (
                "facets",
                serde_json::to_string(&facets)
                    .map_err(|error| error.to_string())?
                    .as_str(),
            ),
            (
                "index",
                index,
            ),
            ("limit", "50"),
            ("offset", offset.to_string().as_str()),
        ])
        .send()
        .await
        .map_err(|error| format!("The Modrinth catalog is unavailable: {error}"))?
        .error_for_status()
        .map_err(|error| format!("Modrinth rejected the catalog search: {error}"))?;
    let result: ModrinthSearchResponse = catalog_json(result).await?;
    if result.hits.len() > 50 { return Err("Modrinth returned too many results.".into()); }

    let requests = result.hits.into_iter().map(|hit| {
        let client = client.clone();
        let game_version = game_version.clone();
        let category = category.to_string();
        async move {
            let game_versions = serde_json::to_string(&[game_version.as_str()]).ok()?;
            let mut request = client
                .get(format!(
                    "https://api.modrinth.com/v2/project/{}/version",
                    hit.project_id
                ))
                .query(&[("include_changelog", "false")]);
            if !game_version.is_empty() { request = request.query(&[("game_versions", game_versions.as_str())]); }
            let loaders;
            if (category == "mods" || category == "modpacks") && !requested_loader.is_empty() {
                loaders = serde_json::to_string(&[requested_loader]).ok()?;
                request = request.query(&[("loaders", loaders.as_str())]);
            }
            let versions = request
                .send()
                .await
                .ok()?
                .error_for_status()
                .ok()?;
            let versions: Vec<ModrinthVersion> = catalog_json(versions).await.ok()?;
            let version = if filters.is_some() { catalog_filters::matching_version(&versions, &game_version, requested_loader) }
                else { versions.iter().find(|version| version.version_type == "release").or_else(|| versions.first()) }?;
            let file = primary_modrinth_file(version)?;
            let icon_source_url = hit.icon_url.clone();
            Some(CatalogMod {
                provider: "modrinth".into(),
                project_id: hit.project_id,
                slug: hit.slug,
                title: hit.title,
                summary: hit.description,
                icon_url: hit.icon_url,
                icon_source_url,
                author: hit.author,
                downloads: hit.downloads,
                loader: if filters.is_some() { version.loaders.join(", ") } else { loader_label.into() },
                game_version: if game_version.is_empty() { version.game_versions.first().cloned().unwrap_or_default() } else { game_version.clone() },
                version_id: version.id.clone(),
                version_number: version.version_number.clone(),
                file_name: file.filename.clone(),
                file_size: file.size,
                file_sha512: file.hashes.get("sha512").cloned(),
                loaders: version.loaders.clone(),
                game_versions: version.game_versions.clone(),
            })
        }
    });
    let items = stream::iter(requests).buffered(6).filter_map(|item| async { item }).collect().await;
    Ok(CatalogSearchResult {
        items,
        offset: result.offset,
        limit: result.limit,
        total: result.total_hits,
    })
}

#[tauri::command]
async fn get_backend_status() -> Result<BackendStatus, String> {
    bloom_backend_request(reqwest::Method::GET, "/health", 6)?
        .send()
        .await
        .map_err(|error| format!("Delight backend is unavailable: {error}"))?
        .error_for_status()
        .map_err(|error| format!("Delight backend rejected the health check: {error}"))?
        .json::<BackendStatus>()
        .await
        .map_err(|error| format!("Delight backend returned an invalid response: {error}"))
}

#[tauri::command]
async fn search_modrinth_content(
    query: String,
    game_version: String,
    offset: u64,
    category: String,
    filters: Option<catalog_filters::Filters>,
) -> Result<CatalogSearchResult, String> {
    catalog_category(&category)?;
    if let Some(filters) = &filters {
        if category != "mods" { return Err("These filters apply to mods only.".into()); }
        filters.validate()?;
    }
    let filters = filters.filter(|value| !value.is_default() || game_version.is_empty());
    let mut cache_key = format!(
        "v3-50\n{category}\n{game_version}\n{offset}\n{}",
        query.trim().to_ascii_lowercase()
    );
    if let Some(filters) = &filters { cache_key.push_str(&format!("\nfilters:{}", serde_json::to_string(filters).map_err(|error| error.to_string())?)); }
    if let Some(mut cached) = cache::read_json::<CatalogSearchResult>(
        "catalog",
        &cache_key,
        Some(std::time::Duration::from_secs(15 * 60)),
    ) {
        prepare_catalog_page(&mut cached, &category);
        return Ok(cached);
    }
    if category != "mods" || filters.is_some() {
        let mut result = direct_modrinth_search(query, game_version, offset, &category, filters.as_ref()).await?;
        let _ = cache::write_json("catalog", &cache_key, &result);
        prepare_catalog_page(&mut result, &category);
        return Ok(result);
    }
    let response = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(20))
        .user_agent(concat!("BloomClient/", env!("CARGO_PKG_VERSION")))
        .build()
        .map_err(|error| error.to_string())?
        .get(format!(
            "{}/v1/catalog/search",
            BACKEND_URL.trim_end_matches('/')
        ))
        .query(&[
            ("query", query),
            ("gameVersion", game_version),
            ("loader", "fabric".to_string()),
            ("offset", offset.to_string()),
        ])
        .send()
        .await
        .map_err(|error| format!("The Delight mod catalog is unavailable: {error}"))?
        .error_for_status()
        .map_err(|error| format!("The Delight mod catalog rejected the search: {error}"))?;
    let mut result: CatalogSearchResult = catalog_json(response).await?;
    if result.items.len() > 50 { return Err("The catalog returned too many results.".into()); }
    let _ = cache::write_json("catalog", &cache_key, &result);
    prepare_catalog_page(&mut result, &category);
    Ok(result)
}

fn prepare_catalog_page(page: &mut CatalogSearchResult, category: &str) {
    let suffix = match category { "mods" => ".jar", "modpacks" => ".mrpack", _ => ".zip" };
    page.items.retain(|item| workspace_player::safe_content_name(&item.file_name, suffix));
    cache::apply_cached_catalog_artwork(&mut page.items);
}

#[tauri::command]
async fn get_modrinth_project_details(
    project_id: String,
    game_version: String,
    category: String,
    loader: Option<String>,
    version_id: Option<String>,
) -> Result<CatalogProjectDetails, String> {
    catalog_category(&category)?;
    if !valid_modrinth_project_id(project_id.trim()) {
        return Err("That Modrinth project selection is invalid.".into());
    }
    let loader = loader.unwrap_or_else(|| "fabric".into());
    let cache_key = format!("v3\n{category}\n{game_version}\n{loader}\n{version_id:?}\n{}", project_id.trim());
    if let Some(cached) = cache::read_json::<CatalogProjectDetails>(
        "catalog-details",
        &cache_key,
        Some(std::time::Duration::from_secs(30 * 60)),
    ) {
        return Ok(cached);
    }

    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(20))
        .user_agent(concat!(
            "BloomClient/",
            env!("CARGO_PKG_VERSION"),
            " (support@bloomclient.org)"
        ))
        .build()
        .map_err(|error| error.to_string())?;
    let response = client
        .get(format!("https://api.modrinth.com/v2/project/{}", project_id.trim()))
        .send()
        .await
        .map_err(|error| format!("Delight could not load that project's details: {error}"))?
        .error_for_status()
        .map_err(|error| format!("Modrinth rejected that project request: {error}"))?;
    let project: ModrinthProject = catalog_json(response).await?;

    let game_versions = serde_json::to_string(&[game_version.as_str()])
        .map_err(|error| error.to_string())?;
    let mut request = client
        .get(format!(
            "https://api.modrinth.com/v2/project/{}/version",
            project_id.trim()
        ))
        .query(&[
            ("game_versions", game_versions.as_str()),
            ("include_changelog", "false"),
        ]);
    let loaders;
    if category == "mods" {
        loaders = serde_json::to_string(&[loader.as_str()]).map_err(|error| error.to_string())?;
        request = request.query(&[("loaders", loaders.as_str())]);
    }
    let response = request
        .send()
        .await
        .map_err(|error| format!("Delight could not load compatible versions: {error}"))?
        .error_for_status()
        .map_err(|error| format!("Modrinth rejected that version request: {error}"))?;
    let versions: Vec<ModrinthVersion> = catalog_json(response).await?;

    let latest = if let Some(id) = version_id.as_deref() {
        Some(versions.iter().find(|version| version.id == id).ok_or("This mod version is no longer available. Refresh the search and try again.")?)
    } else { versions.iter().find(|version| version.version_type == "release").or_else(|| versions.first()) };
    let dependency_ids: Vec<String> = latest
        .into_iter()
        .flat_map(|version| version.dependencies.iter())
        .filter_map(|dependency| dependency.project_id.clone())
        .take(20)
        .collect();
    let dependency_titles: std::collections::HashMap<String, String> = if dependency_ids.is_empty() {
        std::collections::HashMap::new()
    } else {
        let ids = serde_json::to_string(&dependency_ids).map_err(|error| error.to_string())?;
        let projects = match client
            .get("https://api.modrinth.com/v2/projects")
            .query(&[("ids", ids.as_str())])
            .send()
            .await
        {
            Ok(response) => match response.error_for_status() {
                Ok(response) => catalog_json::<Vec<ModrinthProject>>(response).await.unwrap_or_default(),
                Err(_) => Vec::new(),
            },
            Err(_) => Vec::new(),
        };
        projects
            .into_iter()
            .map(|project| (project.id, project.title))
            .collect()
    };
    let dependencies = latest
        .into_iter()
        .flat_map(|version| version.dependencies.iter())
        .filter_map(|dependency| {
            let project_id = dependency.project_id.clone()?;
            Some(CatalogProjectDependency {
                title: dependency_titles
                    .get(&project_id)
                    .cloned()
                    .unwrap_or_else(|| project_id.clone()),
                project_id,
                dependency_type: dependency.dependency_type.clone(),
            })
        })
        .collect();
    let files = latest
        .into_iter()
        .flat_map(|version| version.files.iter())
        .map(|file| CatalogProjectFile {
            file_name: file.filename.clone(),
            file_size: file.size,
            primary: file.primary,
        })
        .collect();
    let details = CatalogProjectDetails {
        description: project.description,
        dependencies,
        versions: versions
            .iter()
            .take(12)
            .filter_map(|version| primary_modrinth_file(version).map(|file| (version, file)))
            .map(|(version, file)| CatalogProjectVersion {
                loaders: version.loaders.clone(),
                file_name: file.filename.clone(),
                file_size: file.size,
                file_sha512: file.hashes.get("sha512").cloned(),
                id: version.id.clone(),
                version_number: version.version_number.clone(),
                version_type: version.version_type.clone(),
                date_published: version.date_published.clone(),
                game_versions: version.game_versions.clone(),
            })
            .collect(),
        files,
    };
    let _ = cache::write_json("catalog-details", &cache_key, &details);
    Ok(details)
}

#[tauri::command]
async fn list_modrinth_modpack_releases(
    project_id: String,
) -> Result<Vec<ModrinthModpackRelease>, String> {
    let project_id = project_id.trim();
    if !valid_modrinth_project_id(project_id) {
        return Err("That Modrinth modpack selection is invalid.".into());
    }
    let client = reqwest::Client::builder()
        .timeout(std::time::Duration::from_secs(20))
        .user_agent(concat!(
            "BloomClient/",
            env!("CARGO_PKG_VERSION"),
            " (support@bloomclient.org)"
        ))
        .build()
        .map_err(|error| error.to_string())?;
    let loaders = serde_json::to_string(&["fabric"]).map_err(|error| error.to_string())?;
    let response = client
        .get(format!(
            "https://api.modrinth.com/v2/project/{project_id}/version"
        ))
        .query(&[
            ("loaders", loaders.as_str()),
            ("include_changelog", "false"),
        ])
        .send()
        .await
        .map_err(|error| format!("Delight could not load that modpack's releases: {error}"))?
        .error_for_status()
        .map_err(|error| format!("Modrinth rejected that modpack release request: {error}"))?;
    let versions: Vec<ModrinthVersion> = catalog_json(response).await?;

    Ok(versions
        .into_iter()
        .filter_map(|version| {
            if !version.loaders.iter().any(|loader| loader == "fabric") {
                return None;
            }
            let file = version
                .files
                .iter()
                .find(|file| {
                    file.primary && file.filename.to_ascii_lowercase().ends_with(".mrpack")
                })
                .or_else(|| {
                    version
                        .files
                        .iter()
                        .find(|file| file.filename.to_ascii_lowercase().ends_with(".mrpack"))
                })?;
            Some(ModrinthModpackRelease {
                id: version.id,
                version_number: version.version_number,
                version_type: version.version_type,
                game_versions: version.game_versions,
                date_published: version.date_published,
                file_name: file.filename.clone(),
                file_size: file.size,
            })
        })
        .collect())
}

#[derive(Clone, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
struct MinecraftSession {
    username: String,
    uuid: String,
    access_token: String,
    refresh_token: String,
    #[serde(default)]
    client_id: String,
    #[serde(default)]
    auth_provider: Option<microsoft_auth::AuthProvider>,
    #[serde(default)]
    credential_revision: Option<String>,
    #[serde(default)]
    expires_at: u64,
}

const MINECRAFT_JOIN_URL: &str = "https://sessionserver.mojang.com/session/minecraft/join";

fn minecraft_join_payload(session: &MinecraftSession, server_id: &str) -> Result<serde_json::Value, String> {
    if server_id.len() != 40 || !server_id.bytes().all(|byte| byte.is_ascii_hexdigit()) {
        return Err("The Minecraft identity challenge was invalid.".into());
    }
    let profile = uuid::Uuid::parse_str(&session.uuid)
        .map_err(|_| "The selected Minecraft profile was invalid.")?
        .simple()
        .to_string();
    Ok(serde_json::json!({
        "accessToken": &session.access_token,
        "selectedProfile": profile,
        "serverId": server_id,
    }))
}

async fn join_minecraft_challenge(session: &MinecraftSession, server_id: &str) -> Result<(), String> {
    let client = reqwest::Client::builder()
        .redirect(reqwest::redirect::Policy::none())
        .timeout(std::time::Duration::from_secs(8))
        .build()
        .map_err(|_| "Minecraft identity verification is unavailable.".to_string())?;
    let response = client.post(MINECRAFT_JOIN_URL).json(&minecraft_join_payload(session, server_id)?)
        .send().await.map_err(|_| "Minecraft identity verification is unavailable.".to_string())?;
    if response.status() == reqwest::StatusCode::UNAUTHORIZED || response.status() == reqwest::StatusCode::FORBIDDEN {
        return Err("Sign in to Minecraft again to verify this account.".into());
    }
    if response.status() != reqwest::StatusCode::NO_CONTENT {
        return Err("Minecraft could not verify this account for Bloom.".into());
    }
    Ok(())
}

fn join_minecraft_challenge_blocking(session: &MinecraftSession, server_id: &str) -> Result<(), String> {
    let client = reqwest::blocking::Client::builder()
        .redirect(reqwest::redirect::Policy::none())
        .timeout(std::time::Duration::from_secs(8))
        .build()
        .map_err(|_| "Minecraft identity verification is unavailable.".to_string())?;
    let response = client.post(MINECRAFT_JOIN_URL).json(&minecraft_join_payload(session, server_id)?)
        .send().map_err(|_| "Minecraft identity verification is unavailable.".to_string())?;
    if response.status() == reqwest::StatusCode::UNAUTHORIZED || response.status() == reqwest::StatusCode::FORBIDDEN {
        return Err("Sign in to Minecraft again to verify this account.".into());
    }
    if response.status() != reqwest::StatusCode::NO_CONTENT {
        return Err("Minecraft could not verify this account for Bloom.".into());
    }
    Ok(())
}

#[derive(Clone, serde::Serialize, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct MinecraftAccountProfile {
    id: String,
    name: String,
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    reconnect_required: bool,
}

#[derive(Default, serde::Serialize, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct MinecraftAccountStore {
    active_id: Option<String>,
    accounts: Vec<MinecraftAccountProfile>,
    #[serde(default)]
    legacy_imported: bool,
}

#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
struct MinecraftAccountList {
    active_id: Option<String>,
    accounts: Vec<MinecraftAccountProfile>,
}

#[derive(Default)]
struct LauncherState {
    session: Arc<Mutex<Option<MinecraftSession>>>,
    launch_active: Arc<Mutex<bool>>,
    // FIFO so Play waits for the current duplicate check, not the whole library.
    launch_queue: Arc<tokio::sync::Mutex<()>>,
    cancel_requested: Arc<AtomicBool>,
    content_install_queue: Arc<Mutex<content_downloads::ContentQueue>>,
    content_install_active: Arc<AtomicBool>,
    content_cancel_requested: Arc<AtomicBool>,
    game_running: Arc<AtomicBool>,
}

#[derive(serde::Serialize, Clone)]
#[serde(rename_all = "camelCase")]
struct LaunchProgress {
    #[serde(skip_serializing_if = "Option::is_none")]
    completed_at: Option<u64>,
    #[serde(skip_serializing_if = "Option::is_none")]
    launch_id: Option<String>,
    instance_id: String,
    state: String,
    progress: u8,
    message: String,
    downloaded_bytes: u64,
    total_bytes: u64,
    bytes_per_second: u64,
}

#[derive(serde::Serialize, Clone)]
#[serde(rename_all = "camelCase")]
struct GameLogLine {
    instance_id: String,
    stream: String,
    line: String,
}

fn emit_game_log(app: &tauri::AppHandle, instance_id: &str, stream: &str, line: String) {
    let _ = app.emit(
        "minecraft-log-line",
        GameLogLine {
            instance_id: instance_id.to_string(),
            stream: stream.to_string(),
            line,
        },
    );
}

static CURRENT_LAUNCH: OnceLock<Mutex<LaunchProgress>> = OnceLock::new();

fn current_launch() -> &'static Mutex<LaunchProgress> {
    CURRENT_LAUNCH.get_or_init(|| {
        Mutex::new(LaunchProgress {
            completed_at: None,
            launch_id: None,
            instance_id: String::new(),
            state: "idle".into(),
            progress: 0,
            message: String::new(),
            downloaded_bytes: 0,
            total_bytes: 0,
            bytes_per_second: 0,
        })
    })
}

fn emit_launch(
    app: &tauri::AppHandle,
    instance_id: &str,
    state: &str,
    progress: u8,
    message: impl Into<String>,
) {
    let payload = LaunchProgress {
        completed_at: (state == "complete").then(|| std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH).unwrap_or_default().as_millis() as u64),
        launch_id: None,
        instance_id: instance_id.to_string(),
        state: state.to_string(),
        progress,
        message: message.into(),
        downloaded_bytes: 0,
        total_bytes: 0,
        bytes_per_second: 0,
    };
    publish_launch_progress(app, payload);
}

fn emit_download(
    app: &tauri::AppHandle,
    instance_id: &str,
    progress: u8,
    message: String,
    downloaded_bytes: u64,
    total_bytes: u64,
    bytes_per_second: u64,
) {
    let payload = LaunchProgress {
        completed_at: None,
        launch_id: None,
        instance_id: instance_id.to_string(),
        state: "installing".into(),
        progress,
        message,
        downloaded_bytes,
        total_bytes,
        bytes_per_second,
    };
    publish_launch_progress(app, payload);
}

fn publish_launch_progress(app: &tauri::AppHandle, mut payload: LaunchProgress) {
    if let Ok(mut current) = current_launch().lock() {
        // Only the native Play path begins with "launching" at zero. Repair and
        // import also emit installation progress, without starting a launch.
        if payload.state == "launching" && payload.progress == 0 {
            payload.launch_id = Some(uuid::Uuid::new_v4().to_string());
        } else if payload.instance_id == current.instance_id
            && matches!(current.state.as_str(), "launching" | "installing" | "running")
        {
            payload.launch_id = current.launch_id.clone();
        }
        *current = payload.clone();
    }
    workspace_install::runtime_progress(app, &payload);
    let _ = app.emit("minecraft-launch-progress", payload);
}

#[tauri::command]
fn get_minecraft_launch_status() -> LaunchProgress {
    current_launch()
        .lock()
        .map(|status| status.clone())
        .unwrap_or(LaunchProgress {
            completed_at: None,
            launch_id: None,
            instance_id: String::new(),
            state: "idle".into(),
            progress: 0,
            message: String::new(),
            downloaded_bytes: 0,
            total_bytes: 0,
            bytes_per_second: 0,
        })
}

#[tauri::command]
fn get_minecraft_process_running(state: tauri::State<'_, LauncherState>) -> bool {
    state.game_running.load(Ordering::SeqCst)
}

fn cancel_active_task(state: &LauncherState) {
    if state.content_install_active.load(Ordering::SeqCst) {
        state.content_cancel_requested.store(true, Ordering::SeqCst);
    } else {
        state.cancel_requested.store(true, Ordering::SeqCst);
    }
}

#[tauri::command]
fn cancel_minecraft_launch(state: tauri::State<'_, LauncherState>) {
    cancel_active_task(&state);
}

#[tauri::command]
fn cancel_titlebar_launch(
    launch_id: String,
    state: tauri::State<'_, LauncherState>,
) -> Result<(), String> {
    let progress = current_launch()
        .lock()
        .map_err(|_| "Couldn’t cancel the Minecraft launch.")?;
    cancel_matching_launch(&state, &launch_id, progress.launch_id.as_deref(), &progress.state);
    Ok(())
}

fn cancel_matching_launch(state: &LauncherState, requested: &str, active: Option<&str>, phase: &str) {
    if active == Some(requested) && matches!(phase, "installing" | "launching") {
        state.cancel_requested.store(true, Ordering::SeqCst);
    }
}

fn validate_content_install_activity(category: &str, active: bool, running: bool) -> Result<(), String> {
    if running && category == "mods" {
        return Err("Close Minecraft before installing mods.".into());
    }
    if active && !running {
        return Err("Minecraft is currently being installed or launched.".into());
    }
    Ok(())
}

// Account reads, generation commits, index changes and removal share one owner.
static ACCOUNT_STORAGE_LOCK: Mutex<()> = Mutex::new(());

fn legacy_saved_session() -> Option<MinecraftSession> {
    use account_credentials::Secrets;
    let keys = account_credentials::Keyring;
    let profile: serde_json::Value = serde_json::from_str(&keys.get("minecraft-profile").ok()??).ok()?;
    Some(MinecraftSession {
        username: profile["username"].as_str()?.into(),
        uuid: profile["uuid"].as_str()?.into(),
        client_id: profile["clientId"].as_str().unwrap_or("").into(),
        access_token: keys.get("minecraft-access-token").ok()??,
        refresh_token: keys.get("microsoft-refresh-token").ok()?.unwrap_or_default(),
        expires_at: 0, auth_provider: None, credential_revision: None,
    })
}

fn account_store_path() -> Result<std::path::PathBuf, String> {
    Ok(bloom_data_dir()?.join("minecraft-accounts.json"))
}

fn read_account_store_checked() -> Result<MinecraftAccountStore, String> {
    match std::fs::read(account_store_path()?) {
        Ok(bytes) => serde_json::from_slice(&bytes).map_err(|_| "The saved account list could not be read. It has not been replaced.".into()),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(MinecraftAccountStore::default()),
        Err(_) => Err("The saved account list is unavailable. It has not been replaced.".into()),
    }
}

// Read-only callers may treat an unavailable selection as signed out. Writers
// always use the checked reader and must not replace unreadable data.
fn read_account_store() -> MinecraftAccountStore { read_account_store_checked().unwrap_or_default() }

fn write_account_store(store: &MinecraftAccountStore) -> Result<(), String> {
    developer_api::account_changing(store.active_id.as_deref());
    use std::io::Write;
    let path = account_store_path()?;
    let parent = path.parent().ok_or("The saved account location is unavailable.")?;
    std::fs::create_dir_all(parent).map_err(|_| "The saved account list could not be prepared.")?;
    let temporary = parent.join(format!(".minecraft-accounts-{}.tmp", uuid::Uuid::new_v4()));
    let result = (|| -> Result<(), String> {
        let bytes = serde_json::to_vec_pretty(store).map_err(|_| "The account list could not be encoded.")?;
        let mut file = std::fs::OpenOptions::new().write(true).create_new(true).open(&temporary).map_err(|_| "The account list could not be staged.")?;
        file.write_all(&bytes).and_then(|_| file.sync_all()).map_err(|_| "The account list could not be saved.")?;
        drop(file);
        std::fs::rename(&temporary, &path).map_err(|_| "The account list could not be replaced. The previous list has been kept.")?;
        Ok(())
    })();
    if result.is_err() { let _ = std::fs::remove_file(&temporary); }
    result?;
    Ok(())
}

fn load_account_session(uuid: &str) -> Option<MinecraftSession> {
    let _lock = ACCOUNT_STORAGE_LOCK.lock().ok()?;
    account_credentials::load(&account_credentials::Keyring, uuid).ok()?
}

// A switch back to the original player is still a different sign-in context.
// Advance inside ACCOUNT_STORAGE_LOCK, only for interactive selection changes.
static ACCOUNT_GENERATION: AtomicUsize = AtomicUsize::new(1);
fn account_generation() -> usize { ACCOUNT_GENERATION.load(Ordering::Acquire) }

fn account_index_update(store: &mut MinecraftAccountStore, session: &MinecraftSession, make_active: bool) {
    if let Some(account) = store.accounts.iter_mut().find(|account| microsoft_auth::same_uuid(&account.id, &session.uuid)) {
        account.name = session.username.clone();
        account.reconnect_required = false;
    } else {
        store.accounts.push(MinecraftAccountProfile { id: session.uuid.clone(), name: session.username.clone(), reconnect_required: false });
    }
    if make_active { store.active_id = Some(session.uuid.clone()); }
    store.legacy_imported = true;
}

fn save_account_locked(session: &MinecraftSession, make_active: bool, replace: bool) -> Result<MinecraftSession, String> {
    let mut store = read_account_store_checked()?;
    let existing = store.accounts.iter().position(|account| microsoft_auth::same_uuid(&account.id, &session.uuid));
    if !replace && existing.is_none() { return Err("This account was removed while authentication was running.".into()); }
    let mut next = session.clone();
    if let Some(index) = existing { next.uuid = store.accounts[index].id.clone(); }
    // A verified interactive login can repair an incomplete record. Keep the
    // strict read for refreshes and for the unverified legacy import.
    let current = if replace && session.auth_provider == Some(microsoft_auth::AuthProvider::DelightV1) {
        None
    } else {
        account_credentials::load(&account_credentials::Keyring, &next.uuid)?
    };
    let next = if current.as_ref().is_some_and(|old| {
        let mut incoming = next.clone();
        incoming.credential_revision = old.credential_revision.clone();
        incoming.auth_provider = old.auth_provider;
        &incoming == old && microsoft_auth::provider(&next).ok() == microsoft_auth::provider(old).ok()
    }) { current.ok_or("The saved account changed.")? }
    else { account_credentials::save(&account_credentials::Keyring, &next, replace)? };
    account_index_update(&mut store, &next, make_active);
    write_account_store(&store)?;
    Ok(next)
}

fn save_account_session(session: &MinecraftSession, make_active: bool) -> Result<(), String> {
    let _lock = ACCOUNT_STORAGE_LOCK.lock().map_err(|_| "Secure account storage is unavailable.")?;
    save_account_locked(session, make_active, false).map(|_| ())
}

fn save_authenticated_account(session: &MinecraftSession, memory: &Mutex<Option<MinecraftSession>>) -> Result<MinecraftSession, String> {
    let _lock = ACCOUNT_STORAGE_LOCK.lock().map_err(|_| "Secure account storage is unavailable.")?;
    let store = read_account_store_checked()?;
    let existing = store.accounts.iter().any(|account| microsoft_auth::same_uuid(&account.id, &session.uuid));
    // Reconnect updates the verified UUID in place, retaining selection. A
    // different verified UUID follows normal account addition and activation.
    let saved = save_account_locked(session, !existing || store.active_id.is_none(), true)?;
    let active = read_account_store_checked()?.active_id;
    let selected = if active.as_deref() == Some(saved.uuid.as_str()) {
        ACCOUNT_GENERATION.fetch_add(1, Ordering::Release);
        saved
    }
    else { account_credentials::load(&account_credentials::Keyring, active.as_deref().ok_or("No active account is selected.")?)?
        .ok_or("The account reconnected, but the selected account could not be loaded.")? };
    *memory.lock().map_err(|_| "Unable to activate the saved account.")? = Some(selected.clone());
    Ok(selected)
}

fn ensure_account_store() -> Result<MinecraftAccountStore, String> {
    use account_credentials::Secrets;
    let _lock = ACCOUNT_STORAGE_LOCK.lock().map_err(|_| "Secure account storage is unavailable.")?;
    let store = read_account_store_checked()?;
    if !store.accounts.is_empty() || store.legacy_imported { return Ok(store); }
    if let Some(session) = legacy_saved_session() {
        save_account_locked(&session, true, true)?;
        // Singleton cleanup cannot invalidate the committed per-account copy.
        for key in ["minecraft-profile", "minecraft-access-token", "microsoft-refresh-token", "minecraft-session"] {
            let _ = account_credentials::Keyring.delete(key);
        }
        return read_account_store_checked();
    }
    Ok(store)
}

fn saved_session() -> Option<MinecraftSession> {
    let store = ensure_account_store().ok()?;
    load_account_session(store.active_id.as_deref()?)
}

#[tauri::command]
async fn list_minecraft_accounts() -> Result<MinecraftAccountList, String> {
    tauri::async_runtime::spawn_blocking(|| {
        let mut store = ensure_account_store()?;
        for account in &mut store.accounts {
            account.reconnect_required = load_account_session(&account.id).is_none_or(|session| microsoft_auth::reconnect_required(&session));
        }
        Ok(MinecraftAccountList {
            active_id: store.active_id,
            accounts: store.accounts,
        })
    })
    .await
    .map_err(|error| format!("The account reader stopped unexpectedly: {error}"))?
}

#[tauri::command]
async fn sign_out_minecraft(
    state: tauri::State<'_, LauncherState>,
) -> Result<Option<serde_json::Value>, String> {
    // Cancel interactive authorization before taking the account lock; the
    // commit path takes the attempt lock first and must keep that lock order.
    microsoft_auth::cancel_pending_login()?;
    let session_store = state.session.clone();
    tauri::async_runtime::spawn_blocking(move || {
        ensure_account_store()?;
        let _lock = ACCOUNT_STORAGE_LOCK.lock().map_err(|_| "Secure account storage is unavailable.")?;
        let mut store = read_account_store_checked()?;
        let Some(active_id) = store.active_id.clone() else {
            return Ok(None);
        };
        social::revoke_profile_session(&active_id)?;
        account_credentials::remove(&account_credentials::Keyring, &active_id)
            .map_err(|error| format!("The system credential store could not remove the saved account: {error}"))?;
        store.legacy_imported = true;
        ACCOUNT_GENERATION.fetch_add(1, Ordering::Release);
        store.accounts.retain(|account| account.id != active_id);
        store.active_id = store.accounts.first().map(|account| account.id.clone());
        write_account_store(&store)?;
        let next = store.active_id.as_deref().and_then(|id| account_credentials::load(&account_credentials::Keyring, id).ok().flatten());
        *session_store
            .lock()
            .map_err(|_| "Unable to clear the Minecraft sign-in session.")? = next.clone();
        Ok(next.map(|session| serde_json::json!({ "id": session.uuid, "name": session.username })))
    })
    .await
    .map_err(|error| format!("The sign-out task stopped unexpectedly: {error}"))?
}

#[tauri::command]
fn greet(name: &str) -> String {
    format!("Welcome to Delight Launcher, {name}!")
}

#[tauri::command]
fn copy_text_to_clipboard(text: String) -> Result<(), String> {
    if text.is_empty() || text.len() > 128 || text.chars().any(char::is_control) {
        return Err("That text cannot be copied.".into());
    }
    let mut last_error = None;
    for _ in 0..6 {
        match arboard::Clipboard::new() {
            Ok(mut clipboard) => match clipboard.set_text(text.clone()) {
                Ok(()) => {
                    std::thread::sleep(std::time::Duration::from_millis(15));
                    match clipboard.get_text() {
                        Ok(copied) if copied == text => return Ok(()),
                        Ok(_) => last_error = Some("The system replaced the clipboard contents".into()),
                        Err(error) => last_error = Some(format!("clipboard verification failed: {error}")),
                    }
                }
                Err(error) => last_error = Some(error.to_string()),
            },
            Err(error) => last_error = Some(error.to_string()),
        }
        std::thread::sleep(std::time::Duration::from_millis(40));
    }
    Err(format!(
        "The system could not copy the code: {}",
        last_error.unwrap_or_else(|| "the clipboard is unavailable".into())
    ))
}

async fn refresh_minecraft_session(session: &MinecraftSession) -> Result<MinecraftSession, String> {
    microsoft_auth::refresh(session).await
}

async fn launch_session(session: &MinecraftSession) -> Result<MinecraftSession, String> {
    let current = load_account_session(&session.uuid).ok_or("This saved account is unavailable. Reconnect your Microsoft account.")?;
    microsoft_auth::launch(&current).await
}

fn spawn_for_selected_account<T>(
    generation: usize,
    session: &MinecraftSession,
    selected: Option<&str>,
    current: Option<&MinecraftSession>,
    spawn: impl FnOnce() -> Result<T, String>,
) -> Result<T, String> {
    if generation != account_generation()
        || !selected.is_some_and(|id| microsoft_auth::same_uuid(id, &session.uuid))
        || !current.is_some_and(|value| {
            value.credential_revision == session.credential_revision
                && value.access_token == session.access_token
                && microsoft_auth::same_uuid(&value.uuid, &session.uuid)
        })
    {
        return Err("Your Minecraft account changed while preparing the game. Press Play again to use the selected account.".into());
    }
    spawn()
}

#[test]
fn launch_rechecks_the_account_at_spawn() {
    let session: MinecraftSession = serde_json::from_value(serde_json::json!({
        "username": "Fixture", "uuid": "00112233445566778899aabbccddeeff", "client_id": microsoft_auth::DELIGHT_CLIENT_ID,
        "access_token": "test-access", "refresh_token": "test-refresh", "credential_revision": "first"
    })).unwrap();
    let generation = account_generation();
    let mut reconnected = session.clone();
    reconnected.credential_revision = Some("second".into());
    let a = Some(session.uuid.as_str());
    let b = Some("22222222222222222222222222222222");
    let mut starts = 0;
    for (now, selected, current) in [
        (generation, b, Some(&session)),
        (generation, None, None),
        (generation, a, Some(&reconnected)),
        (generation + 1, a, Some(&session)),
    ] {
        assert!(spawn_for_selected_account(now, &session, selected, current, || { starts += 1; Ok(()) }).is_err());
    }
    assert_eq!(starts, 0);
    spawn_for_selected_account(generation, &session, a, Some(&session), || { starts += 1; Ok(()) }).unwrap();
    assert_eq!(starts, 1);
}

#[tauri::command]
async fn switch_minecraft_account(
    state: tauri::State<'_, LauncherState>,
    account_id: String,
) -> Result<serde_json::Value, String> {
    let stored =
        load_account_session(&account_id).ok_or("This saved account could not be found.")?;
    let session = launch_session(&stored).await?;
    {
        let _lock = ACCOUNT_STORAGE_LOCK.lock().map_err(|_| "Secure account storage is unavailable.")?;
        let mut store = read_account_store_checked()?;
        if !store.accounts.iter().any(|account| account.id == account_id) { return Err("This saved account was removed.".into()); }
        let current = account_credentials::load(&account_credentials::Keyring, &account_id)?.ok_or("This saved account is unavailable.")?;
        if current.credential_revision != session.credential_revision { return Err("This account changed. Try switching again.".into()); }
        let changed = store.active_id.as_deref() != Some(account_id.as_str());
        store.active_id = Some(account_id);
        write_account_store(&store)?;
        if changed { ACCOUNT_GENERATION.fetch_add(1, Ordering::Release); }
        *state.session.lock().map_err(|_| "Unable to switch the Minecraft account.")? = Some(session.clone());
    }
    Ok(serde_json::json!({ "id": session.uuid, "name": session.username }))
}

#[tauri::command]
async fn get_saved_minecraft_profile(
    state: tauri::State<'_, LauncherState>,
) -> Result<Option<serde_json::Value>, String> {
    let session_store = state.session.clone();
    let profile = tauri::async_runtime::spawn_blocking(move || {
        let generation = account_generation();
        let session = session_store
            .lock()
            .ok()
            .and_then(|session| session.clone())
            .or_else(saved_session)?;
        Some(serde_json::json!({ "id": session.uuid, "name": session.username, "accountGeneration": generation }))
    })
    .await
    .map_err(|error| format!("The saved-account reader stopped unexpectedly: {error}"))?;
    Ok(profile)
}

#[tauri::command]
async fn get_minecraft_skin(account_id: String) -> Result<String, String> {
    let (skin_url, _) = minecraft_skin_metadata(&account_id).await?;
    wardrobe::texture(&skin_url).await
}

async fn minecraft_skin_metadata(account_id: &str) -> Result<(String, &'static str), String> {
    use base64::Engine;

    let uuid: String = account_id
        .chars()
        .filter(|character| *character != '-')
        .collect();
    if uuid.len() != 32 || !uuid.chars().all(|character| character.is_ascii_hexdigit()) {
        return Err("The selected Minecraft account has an invalid UUID.".to_string());
    }

    let profile = bloom_http_client()?
        .get(format!(
            "https://sessionserver.mojang.com/session/minecraft/profile/{uuid}"
        ))
        .timeout(std::time::Duration::from_secs(8))
        .send()
        .await
        .map_err(|error| format!("Minecraft did not return this account's skin: {error}"))?
        .error_for_status()
        .map_err(|error| format!("Minecraft did not return this account's skin: {error}"))?
        .json::<serde_json::Value>()
        .await
        .map_err(|error| format!("Minecraft returned an unreadable skin profile: {error}"))?;

    let encoded_textures = profile["properties"]
        .as_array()
        .and_then(|properties| {
            properties.iter().find_map(|property| {
                (property["name"].as_str() == Some("textures"))
                    .then(|| property["value"].as_str())
                    .flatten()
            })
        })
        .ok_or("Minecraft did not provide a skin for this account.")?;
    let decoded_textures = base64::engine::general_purpose::STANDARD
        .decode(encoded_textures)
        .map_err(|_| "Minecraft returned invalid skin metadata.".to_string())?;
    let textures: serde_json::Value = serde_json::from_slice(&decoded_textures)
        .map_err(|_| "Minecraft returned invalid skin metadata.".to_string())?;
    let skin_url = textures["textures"]["SKIN"]["url"]
        .as_str()
        .ok_or("Minecraft did not provide a skin for this account.")?;
    let model = if textures["textures"]["SKIN"]["metadata"]["model"] == "slim" {
        "slim"
    } else {
        "classic"
    };
    Ok((skin_url.to_owned(), model))
}

#[derive(serde::Serialize, Clone)]
struct JavaInstallation {
    path: String,
    major_version: Option<u32>,
    usable: bool,
}

static JAVA_INSTALLATION_CACHE: OnceLock<
    Mutex<Option<(std::time::Instant, Vec<JavaInstallation>)>>,
> = OnceLock::new();

fn java_installation_cache() -> &'static Mutex<Option<(std::time::Instant, Vec<JavaInstallation>)>>
{
    JAVA_INSTALLATION_CACHE.get_or_init(|| Mutex::new(None))
}

fn invalidate_java_installation_cache() {
    if let Ok(mut cache) = java_installation_cache().lock() {
        *cache = None;
    }
}

#[derive(serde::Serialize, serde::Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
struct ManagedJavaRuntime {
    major_version: u32,
    architecture: String,
    provider: String,
    java_path: String,
    #[serde(default)]
    trusted_download: bool,
}

const JAVA_ARCHIVE_LIMIT: u64 = 512 * 1024 * 1024;

fn trusted_java_package_url(value: &str, major: u32) -> bool {
    let Ok(url) = reqwest::Url::parse(value) else {
        return false;
    };
    if url.scheme() != "https"
        || url.host_str() != Some("github.com")
        || !url.username().is_empty()
        || url.password().is_some()
        || url.port().is_some()
        || url.query().is_some()
        || url.fragment().is_some()
    {
        return false;
    }
    let Some(mut segments) = url.path_segments() else {
        return false;
    };
    let repository = format!("temurin{major}-binaries");
    segments.next() == Some("adoptium")
        && segments.next() == Some(repository.as_str())
        && segments.next() == Some("releases")
        && segments.next() == Some("download")
        && segments.next().is_some_and(|segment| !segment.is_empty())
        && segments.next().is_some_and(|segment| !segment.is_empty())
        && segments.next().is_none()
}

fn trusted_java_release_asset_url(url: &reqwest::Url) -> bool {
    url.scheme() == "https"
        && url.host_str() == Some("release-assets.githubusercontent.com")
        && url.username().is_empty()
        && url.password().is_none()
        && url.port().is_none()
        && url.fragment().is_none()
        && url.path() != "/"
}

fn managed_java_download_client(major: u32) -> Result<reqwest::blocking::Client, String> {
    reqwest::blocking::Client::builder()
        .connect_timeout(std::time::Duration::from_secs(15))
        .timeout(std::time::Duration::from_secs(15 * 60))
        .user_agent("BloomClient/1.0 (https://delightproductions.org)")
        .redirect(reqwest::redirect::Policy::custom(move |attempt| {
            if attempt.previous().len() == 1
                && trusted_java_package_url(attempt.previous()[0].as_str(), major)
                && trusted_java_release_asset_url(attempt.url())
            {
                attempt.follow()
            } else {
                attempt.error("Untrusted Java download redirect")
            }
        }))
        .build()
        .map_err(|error| error.to_string())
}

fn managed_java_root() -> Result<std::path::PathBuf, String> {
    let root = bloom_data_dir()?.join("runtimes").join("java");
    std::fs::create_dir_all(&root).map_err(|error| error.to_string())?;
    Ok(root)
}

fn managed_java_runtimes() -> Vec<ManagedJavaRuntime> {
    let Ok(root) = managed_java_root() else {
        return Vec::new();
    };
    let Ok(entries) = std::fs::read_dir(root) else {
        return Vec::new();
    };
    entries
        .flatten()
        .filter_map(|entry| std::fs::read(entry.path().join("runtime.json")).ok())
        .filter_map(|bytes| serde_json::from_slice::<ManagedJavaRuntime>(&bytes).ok())
        .filter(|runtime| {
            runtime.trusted_download && std::path::Path::new(&runtime.java_path).is_file()
        })
        .collect()
}

#[tauri::command]
async fn list_managed_java_runtimes() -> Vec<ManagedJavaRuntime> {
    tauri::async_runtime::spawn_blocking(managed_java_runtimes)
        .await
        .unwrap_or_default()
}

#[tauri::command]
fn remove_managed_java_runtime(
    state: tauri::State<'_, LauncherState>,
    major_version: u32,
) -> Result<(), String> {
    if *state
        .launch_active
        .lock()
        .map_err(|_| "The launcher is busy.")?
    {
        return Err("Close Minecraft and wait for current downloads before removing Java.".into());
    }
    let architecture = adoptium_architecture()?;
    let folder = managed_java_root()?.join(format!("temurin-{major_version}-{architecture}"));
    if folder.exists() {
        std::fs::remove_dir_all(folder)
            .map_err(|error| format!("Java {major_version} could not be removed: {error}"))?;
    }
    invalidate_java_installation_cache();
    Ok(())
}

fn adoptium_architecture() -> Result<&'static str, String> {
    match std::env::consts::ARCH {
        "x86_64" => Ok("x64"),
        "aarch64" => Ok("aarch64"),
        architecture => Err(format!(
            "Automatic Java installation is not available for architecture {architecture}."
        )),
    }
}

fn find_java_executable(folder: &std::path::Path) -> Option<std::path::PathBuf> {
    runtime_archive::find_java(folder, platform::JAVA_EXECUTABLE)
}

fn download_managed_java(
    app: &tauri::AppHandle,
    instance_id: &str,
    major: u32,
    cancel: &AtomicBool,
) -> Result<std::path::PathBuf, String> {
    use sha2::{Digest, Sha256};
    use std::io::{Read, Write};

    let architecture = adoptium_architecture()?;
    let root = managed_java_root()?;
    let destination = root.join(format!("temurin-{major}-{architecture}"));
    let manifest_path = destination.join("runtime.json");
    if let Ok(bytes) = std::fs::read(&manifest_path) {
        if let Ok(runtime) = serde_json::from_slice::<ManagedJavaRuntime>(&bytes) {
            let java = std::path::PathBuf::from(runtime.java_path);
            if runtime.trusted_download && java.is_file() {
                return Ok(java);
            }
        }
    }

    emit_download(
        app,
        instance_id,
        89,
        format!("Finding Java {major}"),
        0,
        0,
        0,
    );
    let metadata_client = reqwest::blocking::Client::builder()
        .connect_timeout(std::time::Duration::from_secs(15))
        .timeout(std::time::Duration::from_secs(30))
        .redirect(reqwest::redirect::Policy::none())
        .user_agent("BloomClient/1.0 (https://delightproductions.org)")
        .build()
        .map_err(|error| error.to_string())?;
    let mut package = None;
    let provider_os = platform::JAVA_PROVIDER_OS;
    for image in ["jre", "jdk"] {
        let url = format!("https://api.adoptium.net/v3/assets/latest/{major}/hotspot?architecture={architecture}&heap_size=normal&image_type={image}&jvm_impl=hotspot&os={provider_os}&project=jdk&vendor=eclipse");
        let response = metadata_client.get(url).send()
            .map_err(|error| format!("Java provider could not be reached: {error}"))?;
        // Some supported OS/Java combinations ship only a JDK, not a standalone JRE.
        if response.status() == reqwest::StatusCode::NOT_FOUND { continue; }
        let assets: serde_json::Value = bounded_blocking_json(response.error_for_status()
            .map_err(|error| format!("Java provider rejected the request: {error}"))?, 4 * 1024 * 1024)?;
        package = assets
            .as_array()
            .and_then(|items| items.first())
            .and_then(|asset| asset.get("binary"))
            .and_then(|binary| binary.get("package"))
            .cloned();
        if package.is_some() {
            break;
        }
    }
    let package = package.ok_or_else(|| format!("No supported {provider_os} Java {major} runtime is currently available from Eclipse Adoptium."))?;
    let url = package["link"]
        .as_str()
        .ok_or("The Java provider response did not include a download link.")?;
    let expected = package["checksum"]
        .as_str()
        .ok_or("The Java provider response did not include a SHA-256 checksum.")?
        .to_ascii_lowercase();
    if !trusted_java_package_url(url, major) || !valid_pack_digest(&expected, 64) {
        return Err("The Java provider returned an untrusted package location or checksum.".into());
    }
    let total = package["size"]
        .as_u64()
        .filter(|size| (1..=JAVA_ARCHIVE_LIMIT).contains(size))
        .ok_or("The Java provider returned an invalid package size.")?;
    let extension = platform::JAVA_ARCHIVE_EXTENSION;
    let archive = root.join(format!("temurin-{major}-{architecture}.{extension}"));
    let partial = root.join(format!("temurin-{major}-{architecture}.{extension}.part"));
    let client = managed_java_download_client(major)?;
    // Verify the provider's catalog assertion independently against the publisher's release asset.
    let checksum = client.get(format!("{url}.sha256.txt")).send().and_then(reqwest::blocking::Response::error_for_status)
        .map_err(|e| format!("Could not verify the Temurin release checksum: {e}"))?;
    let mut published = String::new();
    checksum.take(1025).read_to_string(&mut published).map_err(|e| e.to_string())?;
    if published.len() > 1024 || !published.split_whitespace().next().is_some_and(|hash| hash.eq_ignore_ascii_case(&expected)) {
        return Err("The Java catalog and Temurin release checksums disagree.".into());
    }
    let mut response = client
        .get(url)
        .send()
        .map_err(|error| format!("Java download failed: {error}"))?
        .error_for_status()
        .map_err(|error| format!("Java download failed: {error}"))?;
    if !(trusted_java_package_url(response.url().as_str(), major)
        || trusted_java_release_asset_url(response.url()))
        || response
            .content_length()
            .is_some_and(|length| length != total || length > JAVA_ARCHIVE_LIMIT)
    {
        return Err("The Java download returned an untrusted location or size.".into());
    }
    let mut output = std::fs::File::create(&partial).map_err(|error| error.to_string())?;
    let mut hasher = Sha256::new();
    let mut buffer = [0u8; 65536];
    let mut received = 0u64;
    let started = std::time::Instant::now();
    let transfer = (|| -> Result<(), String> {
        loop {
            if cancel.load(Ordering::SeqCst) {
                return Err("__cancelled__".into());
            }
            let count = response
                .read(&mut buffer)
                .map_err(|error| error.to_string())?;
            if count == 0 {
                break;
            }
            received = received
                .checked_add(count as u64)
                .filter(|received| *received <= total && *received <= JAVA_ARCHIVE_LIMIT)
                .ok_or("The Java download exceeded its declared size.")?;
            output
                .write_all(&buffer[..count])
                .map_err(|error| error.to_string())?;
            hasher.update(&buffer[..count]);
            let fraction = received as f64 / total as f64;
            emit_download(
                app,
                instance_id,
                (89.0 + fraction * 5.0).round() as u8,
                format!("Downloading Java {major}"),
                received,
                total,
                (received as f64 / started.elapsed().as_secs_f64().max(0.1)) as u64,
            );
        }
        if received != total {
            return Err("The Java download did not match its declared size.".into());
        }
        Ok(())
    })();
    drop(output);
    if let Err(error) = transfer {
        let _ = std::fs::remove_file(&partial);
        return Err(error);
    }
    let actual = format!("{:x}", hasher.finalize());
    if actual != expected {
        let _ = std::fs::remove_file(&partial);
        return Err("The downloaded Java runtime failed its SHA-256 security check.".into());
    }
    if archive.exists() {
        std::fs::remove_file(&archive).map_err(|error| error.to_string())?;
    }
    std::fs::rename(&partial, &archive).map_err(|error| error.to_string())?;

    emit_download(
        app,
        instance_id,
        95,
        format!("Installing Java {major}"),
        received,
        total,
        0,
    );
    let staging = root.join(format!(".temurin-{major}-{architecture}-installing"));
    if staging.exists() {
        std::fs::remove_dir_all(&staging).map_err(|error| error.to_string())?;
    }
    std::fs::create_dir_all(&staging).map_err(|error| error.to_string())?;
    if let Err(error) = runtime_archive::extract(&archive, &staging, extension, cancel) {
        let _ = std::fs::remove_dir_all(&staging);
        return Err(error);
    }
    let staged_java = find_java_executable(&staging)
        .ok_or("The installed Java package did not contain its Java executable.")?;
    let relative_java = staged_java
        .strip_prefix(&staging)
        .map_err(|error| error.to_string())?
        .to_path_buf();
    if destination.exists() {
        std::fs::remove_dir_all(&destination).map_err(|error| error.to_string())?;
    }
    std::fs::rename(&staging, &destination).map_err(|error| error.to_string())?;
    let java = destination.join(relative_java);
    let runtime = ManagedJavaRuntime {
        major_version: major,
        architecture: architecture.into(),
        provider: "Eclipse Temurin".into(),
        java_path: java.to_string_lossy().into_owned(),
        trusted_download: true,
    };
    std::fs::write(
        destination.join("runtime.json"),
        serde_json::to_vec_pretty(&runtime).map_err(|error| error.to_string())?,
    )
    .map_err(|error| error.to_string())?;
    let _ = std::fs::remove_file(archive);
    invalidate_java_installation_cache();
    Ok(java)
}

// Reject retired instance formats rather than silently treating them as Java.
#[derive(Default, serde::Deserialize, serde::Serialize, Clone)]
#[serde(rename_all = "lowercase")]
enum InstanceEngine {
    #[default]
    Java,
}

#[derive(serde::Deserialize, serde::Serialize, Clone)]
#[serde(rename_all = "camelCase")]
struct InstanceConfig {
    id: String,
    name: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    featured_pack: Option<featured_packs::Release>,
    #[serde(default)]
    engine: InstanceEngine,
    #[serde(default)]
    icon: Option<String>,
    #[serde(default = "default_loader")]
    loader: String,
    #[serde(default)]
    loader_version: Option<String>,
    version: String,
    directory: String,
    java: String,
    memory: u32,
    jvm_arguments: String,
    mods: bool,
    resource_packs: bool,
    shader_packs: bool,
    config: bool,
    custom_resolution: bool,
    visible: bool,
    shortcut: bool,
}

fn default_loader() -> String {
    "Vanilla".to_string()
}

#[derive(Clone, serde::Serialize, serde::Deserialize)]
#[serde(rename_all = "camelCase")]
struct InstanceContentItem {
    id: String,
    name: String,
    version: String,
    file_name: String,
    size: u64,
    enabled: bool,
    icon: Option<String>,
}

fn storage_anchor() -> Result<std::path::PathBuf, String> {
    #[cfg(debug_assertions)]
    if let Some(path) = std::env::var_os("BLOOM_DEV_DATA_DIR") {
        let path = std::path::PathBuf::from(path);
        return path.is_absolute().then_some(path).ok_or_else(|| "Expected an absolute development directory.".into());
    }
    platform::data_directory()
}

fn custom_storage_root() -> Result<Option<std::path::PathBuf>, String> {
    let marker = storage_anchor()?.join("storage-location-v1.json");
    read_storage_marker(&marker)
}

mod setup_storage;
use setup_storage::read_storage_marker;

fn bloom_data_dir() -> Result<std::path::PathBuf, String> {
    let path = custom_storage_root()?.unwrap_or(storage_anchor()?);
    std::fs::create_dir_all(path.join("instances")).map_err(|e| e.to_string())?;
    Ok(path)
}

fn java_major(path: &str) -> Option<u32> {
    let output = command_without_console(path)
        .arg("-version")
        .output()
        .ok()?;
    let text = format!(
        "{}{}",
        String::from_utf8_lossy(&output.stdout),
        String::from_utf8_lossy(&output.stderr)
    );
    let quoted = text.split('"').nth(1)?;
    let first = quoted.split('.').next()?;
    if first == "1" {
        quoted.split('.').nth(1)?.parse().ok()
    } else {
        first.parse().ok()
    }
}

fn detect_java_installations_blocking() -> Vec<JavaInstallation> {
    if let Ok(cache) = java_installation_cache().lock() {
        if let Some((created_at, installations)) = cache.as_ref() {
            if created_at.elapsed() < std::time::Duration::from_secs(120) {
                return installations.clone();
            }
        }
    }
    let mut candidates: Vec<String> = Vec::new();
    let managed = managed_java_runtimes();
    let known_managed = managed
        .iter()
        .map(|runtime| (runtime.java_path.clone(), runtime.major_version))
        .collect::<std::collections::HashMap<_, _>>();
    candidates.extend(managed.into_iter().map(|runtime| runtime.java_path));
    candidates.extend(platform::discover_java());
    candidates.sort();
    candidates.dedup();
    let installations = candidates
        .into_iter()
        .map(|path| {
            let major_version = known_managed
                .get(&path)
                .copied()
                .or_else(|| java_major(&path));
            let usable = major_version.is_some() && platform::java_matches_host(std::path::Path::new(&path));
            JavaInstallation {
                path,
                usable,
                major_version,
            }
        })
        .collect::<Vec<_>>();
    if let Ok(mut cache) = java_installation_cache().lock() {
        *cache = Some((std::time::Instant::now(), installations.clone()));
    }
    installations
}

#[tauri::command]
async fn detect_java_installations() -> Vec<JavaInstallation> {
    tauri::async_runtime::spawn_blocking(detect_java_installations_blocking)
        .await
        .unwrap_or_default()
}

#[tauri::command]
async fn get_minecraft_releases() -> Result<Vec<serde_json::Value>, String> {
    let manifest: serde_json::Value =
        bloom_http_client()?
            .get("https://piston-meta.mojang.com/mc/game/version_manifest_v2.json")
            .timeout(std::time::Duration::from_secs(15))
            .send()
            .await
            .and_then(reqwest::Response::error_for_status)
            .map_err(|_| "Could not load Minecraft releases. Check your connection and retry.")?
            .json()
            .await
            .map_err(|error| error.to_string())?;
    Ok(manifest["versions"]
        .as_array()
        .unwrap_or(&Vec::new())
        .iter()
        .filter(|version| version["type"] == "release")
        .cloned()
        .collect())
}

fn resolve_instance_target(
    directory: &str,
    instance_id: &str,
) -> Result<std::path::PathBuf, String> {
    let root = match platform::default_game_alias(directory)? {
        Some(path) => path,
        None => std::path::PathBuf::from(directory),
    };
    Ok(root.join(instance_id))
}

fn save_instance_with_id(config: InstanceConfig, pack_id: Option<String>) -> Result<InstanceConfig, String> {
    save_instance_in(&bloom_data_dir()?, config, pack_id)
}

fn save_instance_in(data_root: &std::path::Path, config: InstanceConfig, pack_id: Option<String>) -> Result<InstanceConfig, String> {
    prepare_instance_in(data_root, config, pack_id, |_| Ok(()))
}

fn prepare_instance_in(
    data_root: &std::path::Path, config: InstanceConfig, pack_id: Option<String>,
    prepare: impl FnOnce(&InstanceConfig) -> Result<(), String>,
) -> Result<InstanceConfig, String> {
    if config.featured_pack.is_some() {
        return Err("Install a curated release from the catalog or its original .mrpack file.".into());
    }
    if config.name.trim().is_empty() {
        return Err("Choose an instance name first.".into());
    }
    let mut config = config;
    config.id = config
        .name
        .to_lowercase()
        .chars()
        .map(|character| {
            if character.is_ascii_alphanumeric() {
                character
            } else {
                '-'
            }
        })
        .collect::<String>()
        .trim_matches('-')
        .to_string();
    if pack_id.is_none() && config.id.is_empty() {
        return Err("Choose an instance name containing letters or numbers.".into());
    }
    let (instance_root, target) = if let Some(id) = pack_id {
        config.id = id;
        let root = data_root.join("alula-packs");
        let (root, target) = instance_ownership::native_target(&root, &config.id)?;
        if data_root.join("instances").join(format!("{}.json", config.id)).exists() {
            return load_instance_from(data_root, &config.id).and_then(|saved| {
                if saved.directory == target.to_string_lossy() && saved.version == config.version && saved.loader == config.loader {
                    Ok(saved)
                } else { Err("This draft already belongs to another instance.".into()) }
            });
        }
        (root, target)
    } else {
        instance_ownership::approved_target(data_root, &config.directory, &config.id)?
    };
    std::fs::create_dir(&target).map_err(|error| {
        if error.kind() == std::io::ErrorKind::AlreadyExists {
            "An existing folder already uses this instance name. Choose another name; no files were changed.".to_string()
        } else {
            error.to_string()
        }
    })?;
    let result = (|| {
        for (enabled, folder) in [
            (
                config.mods || config.loader.eq_ignore_ascii_case("fabric"),
                "mods",
            ),
            (config.resource_packs, "resourcepacks"),
            (config.shader_packs, "shaderpacks"),
            (config.config, "config"),
        ] {
            if enabled {
                std::fs::create_dir(target.join(folder)).map_err(|error| error.to_string())?;
            }
        }
        config.directory = target.to_string_lossy().to_string();
        prepare(&config)?;
        instance_ownership::publish(data_root, &instance_root, &config)?;
        Ok(config)
    })();
    if result.is_err() {
        let _ = std::fs::remove_dir_all(&target);
    }
    result
}

#[tauri::command]
async fn create_alula_instance(config: InstanceConfig, pack_draft: uuid::Uuid) -> Result<InstanceConfig, String> {
    static PACK_CREATE: Mutex<()> = Mutex::new(());
    tauri::async_runtime::spawn_blocking(move || {
        let _guard = PACK_CREATE.lock().map_err(|_| "Instance creation is busy.")?;
        save_instance_with_id(config, Some(format!("alula-{pack_draft}")))
    }).await.map_err(|error| error.to_string())?
}

#[tauri::command]
async fn save_instance(config: InstanceConfig) -> Result<InstanceConfig, String> {
    tauri::async_runtime::spawn_blocking(move || save_instance_with_id(config, None))
        .await
        .map_err(|error| format!("The instance creator stopped unexpectedly: {error}"))?
}

fn list_instances_blocking() -> Result<Vec<InstanceConfig>, String> {
    let data = bloom_data_dir()?;
    static FIRST_LIBRARY_READ: std::sync::Once = std::sync::Once::new();
    FIRST_LIBRARY_READ.call_once(|| featured_stage::recover(&data));
    let folder = data.join("instances");
    let mut entries = std::fs::read_dir(folder)
        .map_err(|error| error.to_string())?
        .flatten()
        .filter(|entry| entry.path().extension().and_then(|extension| extension.to_str()) == Some("json"))
        .collect::<Vec<_>>();
    // Read a directory entry's timestamp once and preserve the existing newest-first order.
    entries.sort_by_cached_key(|entry| {
        std::cmp::Reverse(
            entry
                .metadata()
                .and_then(|metadata| metadata.modified())
                .ok(),
        )
    });
    let mut instances = Vec::new();
    for entry in entries {
        if let Ok(bytes) = std::fs::read(entry.path()) {
            if let Ok(instance) = serde_json::from_slice::<InstanceConfig>(&bytes) {
                if instance.visible {
                    instances.push(instance);
                }
            }
        }
    }
    Ok(instances)
}

#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
struct LibraryInstance {
    #[serde(flatten)]
    config: InstanceConfig,
    last_game_log_ms: Option<u64>,
}

#[tauri::command]
async fn list_instances() -> Result<Vec<LibraryInstance>, String> {
    tauri::async_runtime::spawn_blocking(|| {
        Ok(list_instances_blocking()?.into_iter().map(|config| {
            let last_game_log_ms = std::fs::metadata(std::path::Path::new(&config.directory).join("logs/latest.log"))
                .and_then(|metadata| metadata.modified()).ok()
                .and_then(|time| time.duration_since(std::time::UNIX_EPOCH).ok())
                .map(|elapsed| elapsed.as_millis() as u64);
            LibraryInstance { config, last_game_log_ms }
        }).collect())
    })
    .await
    .map_err(|error| format!("The instance library reader stopped unexpectedly: {error}"))?
}

fn copy_instance_directory(
    source: &std::path::Path,
    target: &std::path::Path,
    instance_root: bool,
) -> Result<(), String> {
    for entry in std::fs::read_dir(source).map_err(|error| error.to_string())? {
        let entry = entry.map_err(|error| error.to_string())?;
        if instance_root && entry.file_name().to_str() == Some(instance_ownership::MARKER_FILE) {
            continue;
        }
        let file_type = entry.file_type().map_err(|error| error.to_string())?;
        if file_type.is_symlink() {
            return Err("Delight refused to duplicate an instance containing a symbolic link.".into());
        }
        let destination = target.join(entry.file_name());
        if file_type.is_dir() {
            std::fs::create_dir(&destination).map_err(|error| error.to_string())?;
            copy_instance_directory(&entry.path(), &destination, false)?;
        } else if file_type.is_file() {
            std::fs::copy(entry.path(), destination).map_err(|error| error.to_string())?;
        }
    }
    Ok(())
}

fn duplicate_instance_blocking(instance_id: String) -> Result<InstanceConfig, String> {
    let _edit = workspace_install::updates::edit_lease(&instance_id)?;
    duplicate_instance_in(&bloom_data_dir()?, &instance_id, None)
}

fn duplicate_instance_in(
    data_root: &std::path::Path,
    instance_id: &str,
    assistant_source: Option<&InstanceConfig>,
) -> Result<InstanceConfig, String> {
    if instance_id.is_empty()
        || !instance_id.chars().all(|character| character.is_ascii_alphanumeric() || character == '-')
    {
        return Err("Delight refused to duplicate an invalid instance identifier.".into());
    }
    let source_config = load_instance_from(data_root, instance_id)?;
    let source = std::path::PathBuf::from(&source_config.directory);
    let source_name = source.file_name().and_then(|name| name.to_str()).ok_or("Delight could not verify this instance folder.")?;
    if !source_name.eq_ignore_ascii_case(instance_id) || !source.is_dir() {
        return Err("Delight refused to duplicate an unsafe or missing instance folder.".into());
    }
    if let Some(expected) = assistant_source {
        if !source_config.visible || source_config.featured_pack.is_some() || source_config.id != instance_id
            || serde_json::to_value(&source_config).ok() != serde_json::to_value(expected).ok() {
            return Err("The shared instance changed. Review it before duplicating.".into());
        }
        instance_ownership::verify(data_root, instance_id, &source)?;
    }
    if source_config.loader.eq_ignore_ascii_case("fabric") {
        instance_health::verify_staged_mods(&source.join("mods"))?;
    }
    let parent = source.parent().ok_or("Delight could not find the instance parent folder.")?;
    let records = data_root.join("instances");
    let mut suffix = 1u32;
    let (name, id, target) = loop {
        let name = if suffix == 1 { format!("{} Copy", source_config.name) } else { format!("{} Copy {suffix}", source_config.name) };
        let id = name.to_lowercase().chars().map(|character| if character.is_ascii_alphanumeric() { character } else { '-' }).collect::<String>().trim_matches('-').to_string();
        let target = parent.join(&id);
        if !target.exists() && !records.join(format!("{id}.json")).exists() { break (name, id, target); }
        suffix = suffix.checked_add(1).ok_or("Delight could not choose a unique duplicate name.")?;
    };
    // Cleanup is safe only after this operation acquired its own destination.
    std::fs::create_dir(&target).map_err(|error| error.to_string())?;
    let copy = if assistant_source.is_some() {
        launcher_connection::copy_managed(&source, &target)
    } else {
        copy_instance_directory(&source, &target, true)
    };
    if let Err(error) = copy {
        let _ = std::fs::remove_dir_all(&target);
        return Err(format!("Delight could not duplicate the instance files: {error}"));
    }
    let mut duplicate = source_config;
    duplicate.id = id.clone();
    duplicate.name = name;
    duplicate.directory = target.to_string_lossy().to_string();
    if let Err(error) = instance_ownership::publish(data_root, parent, &duplicate) {
        let _ = std::fs::remove_dir_all(&target);
        return Err(format!("The files were copied, but Delight could not save the duplicate: {error}"));
    }
    Ok(duplicate)
}

#[tauri::command]
async fn duplicate_instance(instance_id: String) -> Result<InstanceConfig, String> {
    tauri::async_runtime::spawn_blocking(move || duplicate_instance_blocking(instance_id))
        .await
        .map_err(|error| format!("The instance duplication task stopped unexpectedly: {error}"))?
}

fn delete_instance_blocking(instance_id: String) -> Result<(), String> {
    let _edit = workspace_install::updates::edit_lease(&instance_id)?;
    if instance_id.is_empty()
        || !instance_id
            .chars()
            .all(|character| character.is_ascii_alphanumeric() || character == '-')
    {
        return Err("Delight refused to delete an invalid instance identifier.".into());
    }
    let data_root = bloom_data_dir()?;
    let config = load_instance_from(&data_root, &instance_id)?;
    if config.id != instance_id {
        return Err("Delight refused to delete an instance record with a mismatched identifier.".into());
    }
    let target = std::path::PathBuf::from(&config.directory);
    let target_name = target
        .file_name()
        .and_then(|name| name.to_str())
        .ok_or("Delight could not verify this instance folder.")?;
    if !target_name.eq_ignore_ascii_case(&instance_id) {
        return Err("Delight refused to delete this folder because it does not match the instance identifier.".into());
    }
    match std::fs::symlink_metadata(&target) {
        Ok(metadata) => {
            if instance_actions::linked(&metadata) || !metadata.is_dir() {
                return Err("Delight refused to recursively delete an unsafe instance path.".into());
            }
            instance_ownership::verify(&data_root, &instance_id, &target)?;
            std::fs::remove_dir_all(&target)
                .map_err(|error| format!("Delight could not delete the instance files: {error}"))?;
        }
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => {}
        Err(error) => return Err(error.to_string()),
    }
    let record = data_root
        .join("instances")
        .join(format!("{instance_id}.json"));
    if record.exists() {
        std::fs::remove_file(record)
            .map_err(|error| format!("The instance files were deleted, but Delight could not remove its library record: {error}"))?;
    }
    instance_ownership::forget(&data_root, &instance_id)?;
    for category in ["mods", "resourcepacks", "shaderpacks"] {
        for sharing in [false, true] {
            cache::forget_json(INSTANCE_CONTENT_CACHE, &instance_content_key(&instance_id, category, sharing));
        }
    }
    Ok(())
}

#[tauri::command]
async fn delete_instance(instance_id: String) -> Result<(), String> {
    tauri::async_runtime::spawn_blocking(move || delete_instance_blocking(instance_id))
        .await
        .map_err(|error| format!("The instance deletion task stopped unexpectedly: {error}"))?
}

fn load_instance_from(root: &std::path::Path, instance_id: &str) -> Result<InstanceConfig, String> {
    let path = root
        .join("instances")
        .join(format!("{instance_id}.json"));
    let bytes = std::fs::read(path).map_err(|_| {
        "This instance could not be found. Create it again and try once more.".to_string()
    })?;
    serde_json::from_slice(&bytes)
        .map_err(|_| "This instance configuration is invalid.".to_string())
}

fn load_instance(instance_id: &str) -> Result<InstanceConfig, String> {
    load_instance_from(&bloom_data_dir()?, instance_id)
}

fn write_instance(config: &InstanceConfig) -> Result<(), String> {
    let path = bloom_data_dir()?
        .join("instances")
        .join(format!("{}.json", config.id));
    instance_ownership::replace_json(&path, config)
}

fn content_folder_path(config: &InstanceConfig, category: &str) -> Result<std::path::PathBuf, String> {
    content_import_details(category)?;
    Ok(std::path::Path::new(&config.directory).join(category))
}

fn content_folder(config: &InstanceConfig, category: &str) -> Result<std::path::PathBuf, String> {
    let path = content_folder_path(config, category)?;
    instance_packs::detach_legacy_pack_folder(std::path::Path::new(&config.directory), category)?;
    std::fs::create_dir_all(&path).map_err(|error| error.to_string())?;
    Ok(path)
}

fn readable_instance_root(config: &InstanceConfig, for_sharing: bool) -> Result<&std::path::Path, String> {
    let root = std::path::Path::new(&config.directory);
    let metadata = if for_sharing { std::fs::symlink_metadata(root) } else { std::fs::metadata(root) }
        .map_err(|_| "The instance directory is unavailable. Check its location and try again.")?;
    if !metadata.is_dir() || (for_sharing && instance_actions::linked(&metadata)) {
        return Err("Choose the original local instance directory to check its contents.".into());
    }
    Ok(root)
}

// A read must never recreate an instance that moved or was disconnected.
fn existing_content_folder(config: &InstanceConfig, category: &str, for_sharing: bool) -> Result<Option<std::path::PathBuf>, String> {
    readable_instance_root(config, for_sharing)?;
    let path = content_folder_path(config, category)?;
    let metadata = if for_sharing { std::fs::symlink_metadata(&path) } else { std::fs::metadata(&path) };
    match metadata {
        // Compatibility reports the linked category itself without listing or fingerprinting its target.
        Ok(meta) if for_sharing && instance_actions::linked(&meta) => Ok(None),
        Ok(meta) if meta.is_dir() => Ok(Some(path)),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(None),
        _ => Err(format!("Could not read the {category} directory. Check its location and permissions.")),
    }
}

const FABRIC_API_RECEIPT: &str = "fabric-api-bloom.jar.sha512.json";

fn is_fabric_api_receipt(file_name: &str) -> bool {
    let lower = file_name.to_ascii_lowercase();
    matches!(lower.trim_end_matches(".disabled"), FABRIC_API_RECEIPT | "fabric-api-bloom.jar.sha512.json.part")
}

fn protect_fabric_api_receipt(category: &str, file_name: &str) -> Result<(), String> {
    if category == "mods" && is_fabric_api_receipt(file_name) {
        return Err("This is a launcher verification record. Refresh the Mods list.".into());
    }
    Ok(())
}

fn is_content_metadata(category: &str, file_name: &str) -> bool {
    (category == "mods" && is_fabric_api_receipt(file_name))
        || file_name.starts_with('.') || file_name.ends_with(".bloom-part")
        || (category == "shaderpacks" && file_name.to_ascii_lowercase().ends_with(".zip.txt"))
}

fn archive_icon(archive: &mut zip::ZipArchive<std::fs::File>, icon_path: &str) -> Option<String> {
    use base64::Engine;
    use std::io::Read;
    let mut icon = archive.by_name(icon_path).ok()?;
    if icon.size() > 2_500_000 {
        return None;
    }
    let mut bytes = Vec::new();
    icon.read_to_end(&mut bytes).ok()?;
    let mime = if icon_path.to_ascii_lowercase().ends_with(".jpg")
        || icon_path.to_ascii_lowercase().ends_with(".jpeg")
    {
        "image/jpeg"
    } else {
        "image/png"
    };
    Some(format!(
        "data:{mime};base64,{}",
        base64::engine::general_purpose::STANDARD.encode(bytes)
    ))
}

const INSTANCE_CONTENT_CACHE: &str = "instance-content-list";

#[derive(serde::Serialize, serde::Deserialize)]
struct CachedInstanceContent {
    directory: String,
    files: std::collections::BTreeMap<String, CachedInstanceFile>,
}

#[derive(serde::Serialize, serde::Deserialize)]
struct CachedInstanceFile {
    modified: std::time::SystemTime,
    created: Option<std::time::SystemTime>,
    item: InstanceContentItem,
}

fn instance_content_key(id: &str, category: &str, for_sharing: bool) -> String {
    format!("{id}\n{category}\n{for_sharing}")
}

fn sort_instance_content(items: &mut [InstanceContentItem]) {
    items.sort_by_cached_key(|item| (item.name.to_ascii_lowercase(), item.file_name.to_ascii_lowercase()));
}

#[tauri::command]
async fn get_cached_instance_content(
    instance_id: String,
    category: String,
) -> Result<Option<Vec<InstanceContentItem>>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        content_import_details(&category)?;
        instance_actions::validate_id(&instance_id)?;
        let config = load_instance(&instance_id)?;
        let key = instance_content_key(&instance_id, &category, false);
        Ok(cache::read_json::<CachedInstanceContent>(INSTANCE_CONTENT_CACHE, &key, None)
            .filter(|snapshot| snapshot.directory == config.directory)
            .map(|snapshot| {
                let mut items: Vec<_> = snapshot.files.into_values().map(|file| file.item)
                    .filter(|item| !is_content_metadata(&category, &item.file_name)).collect();
                sort_instance_content(&mut items);
                items
            }))
    })
    .await
    .map_err(|_| "The cached instance content could not be read.")?
}

fn list_instance_content_blocking(
    instance_id: String,
    category: String,
    for_sharing: bool,
) -> Result<Vec<InstanceContentItem>, String> {
    use std::io::Read;
    instance_actions::validate_id(&instance_id)?;
    let config = load_instance(&instance_id)?;
    let key = instance_content_key(&instance_id, &category, for_sharing);
    let Some(folder) = existing_content_folder(&config, &category, for_sharing)? else {
        cache::forget_json(INSTANCE_CONTENT_CACHE, &key);
        return Ok(Vec::new());
    };
    let mut previous = cache::read_json::<CachedInstanceContent>(INSTANCE_CONTENT_CACHE, &key, None)
        .filter(|snapshot| snapshot.directory == config.directory)
        .map(|snapshot| snapshot.files)
        .unwrap_or_default();
    let mut snapshot = CachedInstanceContent { directory: config.directory, files: Default::default() };
    let mut cache_changed = false;
    let mut items = Vec::new();
    for entry in std::fs::read_dir(folder)
        .map_err(|error| error.to_string())?
    {
        let entry = entry.map_err(|error| error.to_string())?;
        let path = entry.path();
        let file_name = entry.file_name().to_string_lossy().to_string();
        if is_content_metadata(&category, &file_name) {
            continue;
        }
        let metadata = match if for_sharing { std::fs::symlink_metadata(&path) } else { std::fs::metadata(&path) } {
            Ok(metadata) => metadata,
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => continue,
            Err(error) => return Err(error.to_string()),
        };
        if !metadata.is_file() || (for_sharing && instance_actions::linked(&metadata)) { continue; }
        let enabled = !file_name.to_ascii_lowercase().ends_with(".disabled");
        let visible_name = file_name.strip_suffix(".disabled").unwrap_or(&file_name);
        let file_size = metadata.len();
        let modified = metadata.modified().ok();
        let created = metadata.created().ok();
        let previous_file = previous.remove(&file_name);
        let first_snapshot = previous_file.is_none();
        if let Some(cached) = previous_file
            .filter(|cached| Some(cached.modified) == modified && cached.created == created && cached.item.size == file_size)
        {
            items.push(cached.item.clone());
            snapshot.files.insert(file_name, cached);
            continue;
        }
        let legacy_modified = modified
            .and_then(|value| value.duration_since(std::time::SystemTime::UNIX_EPOCH).ok())
            .map(|value| value.as_millis())
            .unwrap_or_default();
        let cache_key = format!(
            "{}\n{file_size}\n{legacy_modified}\n{enabled}",
            path.to_string_lossy()
        );
        if let Some(cached) = (first_snapshot && modified.is_some())
            .then(|| cache::read_json::<InstanceContentItem>("instance-content", &cache_key, None))
            .flatten()
        {
            items.push(cached.clone());
            if let Some(modified) = modified {
                snapshot.files.insert(file_name, CachedInstanceFile { modified, created, item: cached });
            }
            cache_changed = true;
            continue;
        }
        let mut name = visible_name
            .rsplit_once('.')
            .map(|(stem, _)| stem)
            .unwrap_or(visible_name)
            .to_string();
        let mut version = String::new();
        let mut icon = None;
        if let Ok(file) = std::fs::File::open(&path) {
            if let Ok(mut archive) = zip::ZipArchive::new(file) {
                if category == "mods" {
                    let metadata = {
                        let mut text = String::new();
                        archive
                            .by_name("fabric.mod.json")
                            .ok()
                            .and_then(|file| file.take(256 * 1024 + 1).read_to_string(&mut text).ok())
                            .and_then(|_| serde_json::from_str::<serde_json::Value>(&text).ok())
                    };
                    if let Some(metadata) = metadata {
                        name = metadata["name"].as_str().unwrap_or(&name).to_string();
                        version = metadata["version"].as_str().unwrap_or_default().to_string();
                        let icon_path =
                            metadata["icon"].as_str().map(str::to_string).or_else(|| {
                                metadata["icon"].as_object().and_then(|icons| {
                                    icons
                                        .iter()
                                        .max_by_key(|(size, _)| size.parse::<u32>().unwrap_or(0))
                                        .and_then(|(_, value)| value.as_str())
                                        .map(str::to_string)
                                })
                            });
                        if let Some(icon_path) = icon_path {
                            icon = archive_icon(&mut archive, &icon_path);
                        }
                    }
                } else {
                    icon = archive_icon(&mut archive, "pack.png");
                }
            }
        }
        let item = InstanceContentItem {
            id: file_name.clone(),
            name,
            version,
            file_name: file_name.clone(),
            size: file_size,
            enabled,
            icon,
        };
        if let Some(modified) = modified {
            snapshot.files.insert(file_name, CachedInstanceFile { modified, created, item: item.clone() });
        }
        cache_changed = true;
        items.push(item);
    }
    if snapshot.files.is_empty() {
        cache::forget_json(INSTANCE_CONTENT_CACHE, &key);
    } else if cache_changed || !previous.is_empty() {
        let _ = cache::write_json(INSTANCE_CONTENT_CACHE, &key, &snapshot);
    }
    sort_instance_content(&mut items);
    Ok(items)
}

#[tauri::command]
async fn list_instance_content(
    instance_id: String,
    category: String,
    for_sharing: Option<bool>,
) -> Result<Vec<InstanceContentItem>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        list_instance_content_blocking(instance_id, category, for_sharing.unwrap_or(false))
    })
    .await
    .map_err(|error| format!("The instance content reader stopped unexpectedly: {error}"))?
}

#[tauri::command]
async fn toggle_instance_content(
    instance_id: String,
    category: String,
    file_name: String,
    enabled: bool,
    state: tauri::State<'_, LauncherState>,
) -> Result<(), String> {
    if std::path::Path::new(&file_name)
        .file_name()
        .and_then(|name| name.to_str())
        != Some(file_name.as_str())
    {
        return Err("Invalid content filename.".into());
    }
    if category == "mods" {
        return run_mod_edit(&state, move || {
            let config = load_instance(&instance_id)?;
            if cosmetics::is_managed_file(&file_name)
                && cosmetics::set_file_enabled(&config, &file_name, enabled)?
            {
                return Ok(());
            }
            // A pack pins the bytes, but players control whether they load.
            let pins = workspace_install::updates::mod_maintenance_pins(&config)?;
            if pins.iter().any(|pin| {
                pin.file_name.trim_end_matches(".disabled").eq_ignore_ascii_case(file_name.trim_end_matches(".disabled"))
            }) {
                return toggle_local_file(&config, &category, &file_name, enabled);
            }
            if enabled && file_name.to_ascii_lowercase().ends_with(".jar.disabled") {
                let mods = existing_content_folder(&config, "mods", true)?
                    .ok_or("The mods folder is unavailable.")?;
                pack_compatibility::dependencies::catalog::install_local(
                    &config, vec![mods.join(&file_name)], Some(file_name),
                )?;
                return Ok(());
            }
            toggle_local_file(&config, &category, &file_name, enabled)
        }).await;
    }
    toggle_local_file(&load_instance(&instance_id)?, &category, &file_name, enabled)
}

fn toggle_local_file(
    config: &InstanceConfig,
    category: &str,
    file_name: &str,
    enabled: bool,
) -> Result<(), String> {
    protect_fabric_api_receipt(category, file_name)?;
    let _edit = workspace_install::updates::edit_lease(&config.id)?;
    let folder = content_folder(config, category)?;
    let source = folder.join(&file_name);
    if !source.exists() {
        return Err("That file no longer exists.".into());
    }
    let target_name = if enabled {
        file_name
            .strip_suffix(".disabled")
            .unwrap_or(&file_name)
            .to_string()
    } else if file_name.ends_with(".disabled") {
        file_name.to_owned()
    } else {
        format!("{file_name}.disabled")
    };
    if target_name != file_name {
        if category == "mods" && enabled {
            instance_health::verify_enable(&folder, &source)?;
        }
        let destination = folder.join(target_name);
        if std::fs::symlink_metadata(&destination).is_ok() {
            return Err("A file already uses that name.".into());
        }
        std::fs::rename(source, destination).map_err(|error| error.to_string())?;
    }
    Ok(())
}

#[tauri::command]
fn delete_instance_content(
    state: tauri::State<'_, LauncherState>,
    instance_id: String,
    category: String,
    file_name: String,
) -> Result<(), String> {
    protect_fabric_api_receipt(&category, &file_name)?;
    let _activity = reserve_mod_edit(&state)?;
    let _edit = workspace_install::updates::edit_lease(&instance_id)?;
    if std::path::Path::new(&file_name)
        .file_name()
        .and_then(|name| name.to_str())
        != Some(file_name.as_str())
    {
        return Err("Invalid content filename.".into());
    }
    let config = load_instance(&instance_id)?;
    let folder = content_folder(&config, &category)?;
    let target = folder.join(&file_name);
    if !target.is_file() {
        return Err("That file no longer exists.".into());
    }
    recovery::retire(&config, &category, &file_name)
}

fn set_instance_icon_blocking(instance_id: String, icon: String) -> Result<InstanceConfig, String> {
    let _edit = workspace_install::updates::edit_lease(&instance_id)?;
    if !icon.starts_with("data:image/") || icon.len() > 4_000_000 {
        return Err("Choose a PNG or JPEG image smaller than about 3 MB.".into());
    }
    let mut config = load_instance(&instance_id)?;
    config.icon = Some(icon);
    write_instance(&config)?;
    Ok(config)
}

#[tauri::command]
async fn set_instance_icon(instance_id: String, icon: String) -> Result<InstanceConfig, String> {
    tauri::async_runtime::spawn_blocking(move || set_instance_icon_blocking(instance_id, icon))
        .await
        .map_err(|error| format!("The instance icon writer stopped unexpectedly: {error}"))?
}

#[tauri::command]
async fn update_instance_settings(
    state: tauri::State<'_, LauncherState>,
    instance_id: String,
    name: String,
    memory: u32,
    jvm_arguments: String,
    loader_version: Option<String>,
) -> Result<InstanceConfig, String> {
    if name.trim().is_empty() {
        return Err("Instance name cannot be empty.".into());
    }
    if !(1024..=16384).contains(&memory) {
        return Err("Memory must be between 1024 MB and 16384 MB.".into());
    }
    let expected = load_instance(&instance_id)?;
    let change = fabric_loader::requested_change(&expected, loader_version.as_deref())?;
    if let Some(version) = &change {
        if state.game_running.load(Ordering::SeqCst) || state.content_install_active.load(Ordering::SeqCst)
            || *state.launch_active.lock().map_err(|error| error.to_string())? {
            return Err("Close Minecraft and wait for active downloads before changing Fabric Loader.".into());
        }
        fabric_loader::check_available(version, &fabric_loader::available(&expected.version).await?)?;
    }
    // Re-read after metadata resolves; keep artwork and other independently edited fields.
    // Holding the launch gate through the write prevents a launch starting with a half-applied change.
    let _edit = workspace_install::updates::edit_lease(&instance_id)?;
    let launch_guard = state.launch_active.lock().map_err(|error| error.to_string())?;
    let mut config = load_instance(&instance_id)?;
    if let Some(version) = change {
        fabric_loader::apply_change(&mut config, &expected, version, *launch_guard
            || state.game_running.load(Ordering::SeqCst) || state.content_install_active.load(Ordering::SeqCst))?;
    }
    config.name = name.trim().to_string();
    config.memory = memory;
    config.jvm_arguments = jvm_arguments;
    write_instance(&config)?;
    Ok(config)
}

#[tauri::command]
fn open_instance_folder(instance_id: String, category: Option<String>) -> Result<(), String> {
    let config = load_instance(&instance_id)?;
    let target = if let Some(category) = category {
        content_folder(&config, &category)?
    } else {
        let path = std::path::PathBuf::from(config.directory);
        instance_packs::detach_legacy_packs(&path)?;
        path
    };
    std::fs::create_dir_all(&target).map_err(|error| error.to_string())?;
    let target = target
        .canonicalize()
        .map_err(|error| format!("Delight could not resolve this instance folder: {error}"))?;

    tauri_plugin_opener::open_path(&target, None::<&str>)
        .map_err(|error| format!("Delight could not open this instance folder: {error}"))
}

fn content_import_details(category: &str) -> Result<(&'static str, &'static str), String> {
    match category {
        "mods" => Ok(("jar", "mod")),
        "resourcepacks" => Ok(("zip", "resource pack")),
        "shaderpacks" => Ok(("zip", "shader")),
        _ => Err("Unsupported instance content category.".into()),
    }
}

fn import_instance_content_files_blocking(
    app: &tauri::AppHandle,
    instance_id: String,
    category: String,
    paths: Vec<String>,
) -> Result<Vec<String>, String> {
    let (extension, item_label) = content_import_details(&category)?;
    if paths.is_empty() {
        return Err(format!("Drop one or more {item_label} files."));
    }
    let config = load_instance(&instance_id)?;
    if category == "mods" && !config.loader.eq_ignore_ascii_case("fabric") {
        return Err(
            "Drag-and-drop mod installation currently supports Fabric instances only.".into(),
        );
    }
    let target_folder = content_folder(&config, &category)?;
    std::fs::create_dir_all(&target_folder).map_err(|error| error.to_string())?;
    let mut imported = Vec::new();
    for raw in paths {
        let source = std::path::PathBuf::from(raw);
        if !source.is_file()
            || !source
                .extension()
                .and_then(|value| value.to_str())
                .map(|value| value.eq_ignore_ascii_case(extension))
                .unwrap_or(false)
        {
            return Err(format!(
                "Only .{extension} files can be dropped into {}.",
                match category.as_str() {
                    "mods" => "Mods",
                    "resourcepacks" => "Resource Packs",
                    _ => "Shaders",
                }
            ));
        }
        let file = std::fs::File::open(&source)
            .map_err(|error| format!("Could not read {}: {error}", source.display()))?;
        let mut archive = zip::ZipArchive::new(file)
            .map_err(|_| format!("{} is not a valid archive.", source.display()))?;
        if category == "mods" && archive.by_name("fabric.mod.json").is_err() {
            return Err(format!(
                "{} is not a Fabric mod.",
                source
                    .file_name()
                    .and_then(|value| value.to_str())
                    .unwrap_or("That file")
            ));
        }
        let name = source
            .file_name()
            .and_then(|value| value.to_str())
            .ok_or_else(|| format!("A dropped {item_label} has an invalid filename."))?
            .to_string();
        let destination = target_folder.join(&name);
        if source.canonicalize().ok() == destination.canonicalize().ok() { continue; }
        let expected = content_transfer::hash(&source)?;
        if file_choice::local_pack(app, &config, &category, &source, &name, &expected)? == file_choice::Publication::Installed {
            imported.push(name);
        }
    }
    Ok(imported)
}

struct LauncherActivityReservation(Arc<Mutex<bool>>);

impl Drop for LauncherActivityReservation {
    fn drop(&mut self) {
        if let Ok(mut active) = self.0.lock() {
            *active = false;
        }
    }
}

impl tauri::Resource for LauncherActivityReservation {}

fn reserve_update_activity(state: &LauncherState) -> Result<LauncherActivityReservation, String> {
    let mut active = state.launch_active.lock().map_err(|_| "The launcher is busy.")?;
    if state.game_running.load(Ordering::SeqCst) {
        return Err("Close Minecraft before updating Delight.".into());
    }
    if *active || state.content_install_active.load(Ordering::SeqCst) {
        return Err("Wait for the active launcher task to finish.".into());
    }
    *active = true;
    Ok(LauncherActivityReservation(state.launch_active.clone()))
}

#[tauri::command]
fn reserve_launcher_update(
    webview: tauri::Webview,
    state: tauri::State<'_, LauncherState>,
) -> Result<tauri::ResourceId, String> {
    let reservation = reserve_update_activity(&state)?;
    Ok(webview.resources_table().add(reservation))
}

fn reserve_mod_edit(state: &LauncherState) -> Result<LauncherActivityReservation, String> {
    let mut active = state.launch_active.lock().map_err(|_| "The launcher is busy.")?;
    validate_content_install_activity("mods", *active, state.game_running.load(Ordering::SeqCst))?;
    *active = true;
    Ok(LauncherActivityReservation(state.launch_active.clone()))
}

async fn run_mod_edit<T: Send + 'static>(
    state: &LauncherState,
    operation: impl FnOnce() -> Result<T, String> + Send + 'static,
) -> Result<T, String> {
    let activity = reserve_mod_edit(state)?;
    tauri::async_runtime::spawn_blocking(move || {
        let _activity = activity;
        operation()
    })
    .await
    .map_err(|_| "The mod operation stopped unexpectedly. Review Mods and try again.")?
}

#[tauri::command]
async fn import_instance_mod_files(
    app: tauri::AppHandle,
    state: tauri::State<'_, LauncherState>,
    instance_id: String,
    paths: Vec<String>,
    replace_existing: Option<bool>,
) -> Result<Vec<String>, String> {
    if replace_existing == Some(true) {
        let [path]: [String; 1] = paths.try_into().map_err(|_| "Choose one replacement file.")?;
        return run_mod_edit(&state, move || {
            let config = load_instance(&instance_id)?;
            pack_compatibility::dependencies::maintenance::restore_before_play(&config)?;
            pack_compatibility::dependencies::catalog::replace_local(&config, path.into())
        }).await;
    }
    import_instance_content_files(app, state, instance_id, "mods".into(), paths).await
}

#[tauri::command]
async fn import_instance_content_files(
    app: tauri::AppHandle,
    state: tauri::State<'_, LauncherState>,
    instance_id: String,
    category: String,
    paths: Vec<String>,
) -> Result<Vec<String>, String> {
    if category == "mods" {
        if paths.is_empty() {
            return Err("Drop one or more Fabric mod files.".into());
        }
        return run_mod_edit(&state, move || {
            let config = load_instance(&instance_id)?;
            if !config.loader.eq_ignore_ascii_case("fabric") {
                return Err("Drag-and-drop mod installation currently supports Fabric instances only.".into());
            }
            pack_compatibility::dependencies::catalog::install_batch(
                &app, &config, paths.into_iter().map(std::path::PathBuf::from).collect(),
            )
        }).await;
    }
    tauri::async_runtime::spawn_blocking(move || {
        import_instance_content_files_blocking(&app, instance_id, category, paths)
    })
    .await
    .map_err(|error| format!("The content importer stopped unexpectedly: {error}"))?
}

#[tauri::command]
fn open_game_folder() -> Result<(), String> {
    let target = bloom_data_dir()?.join("minecraft");
    std::fs::create_dir_all(&target).map_err(|error| error.to_string())?;
    platform::open_folder(&target)
}

fn safe_pack_path(raw: &str) -> Result<std::path::PathBuf, String> {
    // Modpacks move between operating systems. Interpret both separator styles
    // and reject Windows drive/stream syntax even when running on Unix.
    let normalized = raw.replace('\\', "/");
    let path = std::path::Path::new(&normalized);
    if normalized.split('/').any(|name| !workspace_player::safe_path_component(name)) {
        return Err(format!("The modpack contains an unsafe path: {raw}"));
    }
    Ok(path.to_path_buf())
}

const PACK_FILE_LIMIT: u64 = 256 * 1024 * 1024;
const PACK_ARCHIVE_LIMIT: u64 = 512 * 1024 * 1024;
const PACK_OUTPUT_LIMIT: u64 = 4 * 1024 * 1024 * 1024;
const PACK_INDEX_LIMIT: u64 = 4 * 1024 * 1024;
const PACK_ENTRY_LIMIT: usize = 8192;

fn allowed_pack_download(url: &str) -> bool {
    reqwest::Url::parse(url).is_ok_and(|url| {
        url.scheme() == "https" && url.username().is_empty() && url.password().is_none()
            && url.port_or_known_default() == Some(443)
            && matches!(url.host_str(), Some("cdn.modrinth.com" | "github.com"
                | "raw.githubusercontent.com" | "release-assets.githubusercontent.com" | "gitlab.com"))
    })
}

fn valid_pack_digest(hash: &str, length: usize) -> bool {
    hash.len() == length && hash.bytes().all(|byte| byte.is_ascii_hexdigit())
}

fn trusted_fabric_repository(value: &str) -> bool {
    reqwest::Url::parse(value).is_ok_and(|url| {
        url.scheme() == "https"
            && url.host_str() == Some("maven.fabricmc.net")
            && url.username().is_empty()
            && url.password().is_none()
            && url.port().is_none()
            && matches!(url.path(), "" | "/")
            && url.query().is_none()
            && url.fragment().is_none()
    })
}

fn trusted_fabric_artifact_url(value: &str) -> bool {
    reqwest::Url::parse(value).is_ok_and(|url| {
        url.scheme() == "https"
            && url.host_str() == Some("maven.fabricmc.net")
            && url.username().is_empty()
            && url.password().is_none()
            && url.port().is_none()
            && url.path() != "/"
            && url.query().is_none()
            && url.fragment().is_none()
    })
}

const FABRIC_API_PROJECT_ID: &str = "P7dR8mSH";

fn trusted_fabric_api_download(value: &str) -> bool {
    let Ok(url) = reqwest::Url::parse(value) else {
        return false;
    };
    if url.scheme() != "https"
        || url.host_str() != Some("cdn.modrinth.com")
        || !url.username().is_empty()
        || url.password().is_some()
        || url.port().is_some()
        || url.query().is_some()
        || url.fragment().is_some()
    {
        return false;
    }
    let Some(mut segments) = url.path_segments() else {
        return false;
    };
    segments.next() == Some("data")
        && segments.next() == Some(FABRIC_API_PROJECT_ID)
        && segments.next() == Some("versions")
        && segments.next().is_some_and(|segment| !segment.is_empty())
        && segments.next().is_some_and(|segment| !segment.is_empty())
        && segments.next().is_none()
}

fn pack_http_client() -> Result<reqwest::blocking::Client, String> {
    reqwest::blocking::Client::builder()
        .timeout(std::time::Duration::from_secs(90))
        .redirect(reqwest::redirect::Policy::custom(|attempt| {
            if attempt.previous().len() < 5 && allowed_pack_download(attempt.url().as_str()) {
                attempt.follow()
            } else {
                attempt.error("Untrusted modpack download redirect")
            }
        }))
        .build().map_err(|error| error.to_string())
}

fn download_verified_pack_file(
    client: &reqwest::blocking::Client,
    url: &str,
    path: &std::path::Path,
    digest: &str,
    expected: Option<u64>,
    maximum: u64,
    cancel: Option<&AtomicBool>,
) -> Result<u64, String> {
    let limit = expected.unwrap_or(maximum);
    if !allowed_pack_download(url) || limit == 0 || limit > maximum
        || !(valid_pack_digest(digest, 128) || valid_pack_digest(digest, 40))
    {
        return Err("The pack contains a download without a trusted URL, checksum or valid size.".into());
    }
    let response = client.get(url).send().and_then(reqwest::blocking::Response::error_for_status)
        .map_err(|error| format!("Modpack download failed: {error}"))?;
    if !response.status().is_success() || response.content_length().is_some_and(|size| {
        size > limit || expected.is_some_and(|required| size != required)
    }) {
        return Err("A pack download returned an invalid size or status.".into());
    }
    write_verified_pack_file(response, path, digest, expected, limit, cancel)
}

fn write_verified_pack_file(
    input: impl std::io::Read,
    path: &std::path::Path,
    digest: &str,
    expected: Option<u64>,
    limit: u64,
    cancel: Option<&AtomicBool>,
) -> Result<u64, String> {
    use sha2::{Digest, Sha512};
    use std::io::{Read, Write};
    let parent = path.parent().ok_or("Invalid modpack download destination.")?;
    std::fs::create_dir_all(parent).map_err(|error| error.to_string())?;
    let temporary = parent.join(format!(".pack-{}.download", uuid::Uuid::new_v4()));
    let result = (|| {
        let mut target = std::fs::OpenOptions::new().write(true).create_new(true).open(&temporary)
            .map_err(|error| error.to_string())?;
        let mut stream = input.take(limit + 1);
        let mut hash = Sha512::new();
        let mut buffer = [0; 64 * 1024];
        let mut written = 0;
        loop {
            if cancel.is_some_and(|flag| flag.load(Ordering::SeqCst)) {
                return Err("__cancelled__".into());
            }
            let count = stream.read(&mut buffer).map_err(|error| error.to_string())?;
            if count == 0 { break; }
            written += count as u64;
            if written > limit { return Err("A pack download exceeded its byte limit.".into()); }
            target.write_all(&buffer[..count]).map_err(|error| error.to_string())?;
            hash.update(&buffer[..count]);
        }
        if written == 0 || expected.is_some_and(|size| size != written) {
            return Err("A pack download did not match its declared size.".into());
        }
        target.sync_all().map_err(|error| error.to_string())?;
        drop(target);
        let actual = if digest.len() == 128 { format!("{:x}", hash.finalize()) } else {
            mc_launcher_core::io::hash::sha1_file(&temporary).map_err(|error| error.to_string())?
        };
        if !actual.eq_ignore_ascii_case(digest) {
            return Err("A pack download failed checksum verification.".into());
        }
        if cancel.is_some_and(|flag| flag.load(Ordering::SeqCst)) {
            return Err("__cancelled__".into());
        }
        std::fs::rename(&temporary, path).map_err(|error| error.to_string())?;
        Ok(written)
    })();
    if result.is_err() { let _ = std::fs::remove_file(&temporary); }
    result
}

fn open_pack_zip<R: std::io::Read + std::io::Seek>(mut file: R) -> Result<zip::ZipArchive<R>, String> {
    use std::io::SeekFrom;

    let length = file.seek(SeekFrom::End(0)).map_err(|error| error.to_string())?;
    if length > PACK_ARCHIVE_LIMIT {
        return Err("The modpack archive is larger than 512 MiB.".into());
    }

    // Inspect the central directory footer before the ZIP library allocates
    // per-entry metadata. Small Modrinth exports fit in ordinary single-disk ZIP.
    const FOOTER_SIZE: usize = 22;
    const DIRECTORY_LIMIT: u64 = 16 * 1024 * 1024;
    let tail_size = length.min((FOOTER_SIZE + u16::MAX as usize) as u64) as usize;
    let mut tail = vec![0; tail_size];
    file.seek(SeekFrom::End(-(tail_size as i64))).map_err(|error| error.to_string())?;
    file.read_exact(&mut tail).map_err(|error| error.to_string())?;
    let footer_index = tail.windows(FOOTER_SIZE).enumerate().rfind(|(index, bytes)| {
        bytes[..4] == *b"PK\x05\x06"
            && u16::from_le_bytes([bytes[20], bytes[21]]) as usize == tail_size - index - FOOTER_SIZE
    }).map(|(index, _)| index).ok_or("The modpack ZIP directory is missing.")?;
    let footer = &tail[footer_index..footer_index + FOOTER_SIZE];
    let count = u16::from_le_bytes([footer[10], footer[11]]) as usize;
    let directory_size = u32::from_le_bytes([footer[12], footer[13], footer[14], footer[15]]) as u64;
    let directory_start = u32::from_le_bytes([footer[16], footer[17], footer[18], footer[19]]) as u64;
    let zip64 = footer_index >= 20 && tail[footer_index - 20..footer_index - 16] == *b"PK\x06\x07";
    if zip64 || footer[4..8] != [0; 4] || footer[8..10] != footer[10..12] ||
        count > PACK_ENTRY_LIMIT || directory_size > DIRECTORY_LIMIT ||
        directory_start + directory_size != length - tail_size as u64 + footer_index as u64
    {
        return Err("The modpack ZIP directory exceeds supported limits.".into());
    }
    file.seek(SeekFrom::Start(0)).map_err(|error| error.to_string())?;
    let archive = zip::ZipArchive::new(file).map_err(|_| "Choose a valid Modrinth modpack ZIP.".to_string())?;
    if archive.len() > PACK_ENTRY_LIMIT { return Err("The modpack contains too many ZIP entries.".into()); }
    Ok(archive)
}

fn import_output_limit(directory: &std::path::Path) -> Result<u64, String> {
    #[cfg(windows)]
    let available = {
        use std::os::windows::ffi::OsStrExt;
        use windows::{core::PCWSTR, Win32::Storage::FileSystem::GetDiskFreeSpaceExW};
        let path: Vec<u16> = directory.as_os_str().encode_wide().chain(Some(0)).collect();
        let mut bytes = 0;
        // SAFETY: the terminated path and writable counter live through this call.
        unsafe { GetDiskFreeSpaceExW(PCWSTR(path.as_ptr()), Some(&mut bytes), None, None) }
            .map_err(|_| "Could not check available modpack storage.")?;
        bytes
    };
    #[cfg(unix)]
    let available = {
        let stat = rustix::fs::statvfs(directory).map_err(|_| "Could not check available modpack storage.")?;
        (stat.f_bavail as u64).saturating_mul(stat.f_frsize as u64)
    };
    const HEADROOM: u64 = 256 * 1024 * 1024;
    available.checked_sub(HEADROOM).map(|bytes| bytes.min(PACK_OUTPUT_LIMIT))
        .ok_or_else(|| "Free more disk space before importing the modpack.".into())
}

fn validate_override_path(path: &std::path::Path) -> Result<(), String> {
    let root = path.iter().next().and_then(|s| s.to_str()).unwrap_or("").to_ascii_lowercase();
    let leaf = path.file_name().and_then(|s| s.to_str()).unwrap_or("");
    let suffix = leaf.rsplit('.').next().unwrap_or("").to_ascii_lowercase();
    if matches!(root.as_str(), "mods" | "libraries" | "versions" | "natives" | "plugins" | "runtime")
        || matches!(suffix.as_str(), "jar" | "class" | "exe" | "dll" | "so" | "dylib" | "bat" | "cmd" | "ps1" | "com" | "sh" | "vbs" | "lnk" | "msi")
    {
        return Err(format!("Blocked bundled file {}. Only verified Modrinth catalog packs can include mods directly in mods/.", path.display()));
    }
    Ok(())
}

// A catalog hash authenticates the archive, not arbitrary executable types.
// Only direct mod JARs get the exception. Never write Windows .com files.
fn catalog_override(path: &std::path::Path, directory: bool) -> Result<bool, String> {
    let parent = path.parent().and_then(|p| p.to_str()).unwrap_or("");
    let leaf = path.file_name().and_then(|s| s.to_str()).unwrap_or("");
    if directory && path.as_os_str().eq_ignore_ascii_case("mods") {
        return Ok(true);
    }
    if !directory && parent.eq_ignore_ascii_case("mods") && leaf.to_ascii_lowercase().ends_with(".jar") {
        return Ok(true);
    }
    // Axiom names optional hotbar presets after servers, including .com domains.
    if !directory && path.parent() == Some(std::path::Path::new("config/axiom/hotbars"))
        && leaf.to_ascii_lowercase().ends_with(".com")
    {
        return Ok(false);
    }
    validate_override_path(path)?;
    Ok(true)
}

fn process_pack_overrides(
    pack: &featured_packs::Archive,
    destination: Option<&std::path::Path>,
    remaining: u64,
) -> Result<u64, String> {
    apply_pack_overrides(pack, destination, remaining, None)
}

fn apply_pack_overrides(
    pack: &featured_packs::Archive,
    destination: Option<&std::path::Path>,
    mut remaining: u64,
    mut review: Option<&mut pack_file_choice::Review<'_>>,
) -> Result<u64, String> {
    use std::io::{copy, Read};
    let mut archive = pack.open()?;
    let bundled = pack.edition().is_some();
    let mut extracted = std::collections::HashSet::new();
    for root in ["overrides/", "client-overrides/"] {
        for index in 0..archive.len() {
            let mut entry = archive.by_index(index).map_err(|error| error.to_string())?;
            let name = entry.name().replace('\\', "/");
            let Some(relative) = name.strip_prefix(root) else {
                continue;
            };
            if relative.is_empty() {
                continue;
            }
            let relative = safe_pack_path(if entry.is_dir() { relative.strip_suffix('/').unwrap_or(relative) } else { relative })?;
            if matches!(pack, featured_packs::Archive::Modrinth(_)) {
                if !catalog_override(&relative, entry.is_dir())? { continue; }
            } else if !bundled {
                validate_override_path(&relative)?;
            }
            let expected = if entry.is_dir() { 0 } else { entry.size() };
            if expected > PACK_FILE_LIMIT || expected > remaining {
                return Err("The modpack exceeds the combined import limit.".into());
            }
            remaining -= expected;
            let Some(destination) = destination else { continue };
            let target = destination.join(relative);
            if entry.is_dir() {
                std::fs::create_dir_all(&target).map_err(|error| error.to_string())?;
                continue;
            }
            if let Some(parent) = target.parent() {
                std::fs::create_dir_all(parent).map_err(|error| error.to_string())?;
            }
            // Preserve normal client-overrides precedence. A verified download,
            // including one kept in a prior review, is never silently truncated.
            let prior_override = extracted.contains(&target);
            let collision = !prior_override && review.is_some() && file_choice::regular(&target, false)?;
            let temporary = collision.then(|| pack_file_choice::scratch(destination));
            let mut output = if prior_override {
                std::fs::File::create(&target)
            } else {
                std::fs::File::create_new(temporary.as_ref().unwrap_or(&target))
            }.map_err(|error| format!("Could not create modpack override: {error}"))?;
            let written = copy(&mut entry.by_ref().take(expected), &mut output).map_err(|error| error.to_string())?;
            if written != expected || entry.read(&mut [0]).map_err(|e| e.to_string())? != 0 {
                return Err("A modpack override differs from its declared size.".into());
            }
            drop(output);
            if let (Some(temp), Some(reviewer)) = (temporary, review.as_deref_mut()) {
                reviewer.same_path(destination, &target, &temp, "Pack override")?;
            } else {
                extracted.insert(target);
            }
        }
    }
    Ok(remaining)
}

#[cfg(test)]
fn extract_pack_overrides(pack: &featured_packs::Archive, destination: &std::path::Path) -> Result<(), String> {
    process_pack_overrides(pack, Some(destination), PACK_OUTPUT_LIMIT).map(|_| ())
}

#[cfg(test)]
mod override_tests {
    use super::*;
    #[test]
    fn local_pack_cannot_claim_catalog_trust_or_replace_downloads() {
        use std::io::Write;
        use sha2::{Digest, Sha512};
        let dir = std::env::temp_dir().join(uuid::Uuid::new_v4().to_string());
        std::fs::create_dir_all(dir.join("mods")).unwrap();
        let disk = dir.join("catalog.mrpack");
        let mut zip = zip::ZipWriter::new(std::fs::File::create(&disk).unwrap());
        zip.start_file("client-overrides/mods/demo.jar", zip::write::SimpleFileOptions::default()).unwrap();
        zip.write_all(b"jar").unwrap();
        drop(zip.finish().unwrap());
        let local = featured_packs::Archive::from_path(disk.clone());
        assert!(process_pack_overrides(&local, None, PACK_OUTPUT_LIMIT).is_err());
        let bytes = std::fs::read(&disk).unwrap();
        let hash = format!("{:x}", Sha512::digest(&bytes));
        let catalog = featured_packs::Archive::from_modrinth(bytes.as_slice(), bytes.len() as u64, &hash).unwrap();
        std::fs::write(&disk, b"replaced").unwrap();
        assert_eq!(process_pack_overrides(&catalog, None, 3).unwrap(), 0);
        assert!(process_pack_overrides(&catalog, None, 2).is_err());
        let target = dir.join("mods/demo.jar");
        std::fs::write(&target, b"download").unwrap();
        assert!(extract_pack_overrides(&catalog, &dir).is_err());
        assert_eq!(std::fs::read(target).unwrap(), b"download");
        std::fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn catalog_trust_is_scoped_to_hash_and_mod_location() {
        use sha2::{Digest, Sha512};
        let data = b"archive";
        let digest = format!("{:x}", Sha512::digest(data));
        for (bytes, size) in [(b"altered".as_slice(), 7), (data, 6), (data, 8), (data, PACK_ARCHIVE_LIMIT + 1)] {
            assert!(featured_packs::Archive::from_modrinth(bytes, size, &digest).is_err());
        }
        assert!(catalog_override("mods/demo.jar".as_ref(), false).unwrap());
        assert!(catalog_override("mods".as_ref(), true).unwrap());
        assert!(!catalog_override("config/axiom/hotbars/server.com".as_ref(), false).unwrap());
        for path in ["mods/demo.jar", "mods", "config/axiom/hotbars/server.com"] {
            assert!(validate_override_path(path.as_ref()).is_err());
        }
        for path in ["mods/nested/demo.jar", "mods/a.exe", "mods/a.dll", "mods/a.jar.cmd",
            "config/a.jar", "config/b.com", "libraries/a.jar", "natives/demo", "run.ps1"] {
            assert!(catalog_override(path.as_ref(), false).is_err(), "{path}");
        }
    }

    #[test]
    #[ignore = "downloads the public Better Adventures+ 1.67 release and its client files"]
    fn better_adventures_catalog_install() {
        let client = pack_http_client().unwrap();
        let version: ModrinthVersion = client.get("https://api.modrinth.com/v2/version/5AWKnEr7")
            .header("User-Agent", "DelightClient/1.4.2 (modpack compatibility test)")
            .send().unwrap().error_for_status().unwrap().json().unwrap();
        assert_eq!(version.project_id.as_deref(), Some("39X4pv9r"));
        assert_eq!(version.id, "5AWKnEr7");
        assert!(download_catalog_pack(&version, "wrong", "5AWKnEr7").is_err());
        assert!(download_catalog_pack(&version, "39X4pv9r", "wrong").is_err());
        let pack = download_catalog_pack(&version, "39X4pv9r", "5AWKnEr7").unwrap();
        let dir = std::env::temp_dir().join(uuid::Uuid::new_v4().to_string());
        std::fs::create_dir(&dir).unwrap();
        let (index, _, game, _) = read_fabric_pack_index(&pack).unwrap();
        assert_eq!(game, "26.3");
        let mut budget = process_pack_overrides(&pack, None, import_output_limit(&dir).unwrap()).unwrap();
        let mut count = 0;
        for item in index["files"].as_array().unwrap() {
            if item["env"]["client"] == "unsupported" { continue; }
            let path = safe_pack_path(item["path"].as_str().unwrap()).unwrap();
            let url = item["downloads"].as_array().unwrap().iter().filter_map(|v| v.as_str()).find(|u| allowed_pack_download(u)).unwrap();
            budget -= download_verified_pack_file(&client, url, &dir.join(path), item["hashes"]["sha512"].as_str().unwrap(),
                item["fileSize"].as_u64(), budget.min(PACK_FILE_LIMIT), None).unwrap();
            count += 1;
        }
        extract_pack_overrides(&pack, &dir).unwrap();
        for jar in ["matcha-flavoured-1.12.9.jar", "plane_advancements-1.6-mc26.3-no-toolbar.jar",
            "touch_n_motion_fabric_26.3_1.0.4.jar", "UnboundThirdPerson-mc26.3-v1.0.6-fabric-no-zoom-animation.jar",
            "weatherglass-0.6.0-26.3-fabric.jar"] {
            let jar = std::fs::File::open(dir.join("mods").join(jar)).unwrap();
            assert!(zip::ZipArchive::new(jar).unwrap().by_name("fabric.mod.json").is_ok());
        }
        assert!(!dir.join("config/axiom/hotbars/flowsmp.com").exists());
        println!("Verified {count} downloads plus 5 bundled Fabric mods");
        std::fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn featured_packs_update_name_keeps_custom_text_and_one_release() {
        for name in ["Duels (NA)", "Duels (NA) (2.4.2)", "Duels (NA) (2.1.0) (2.4.2) "] {
            assert_eq!(featured_copy_name(name, "26.4", "2.5.2"), "Duels (NA) (2.5.2)");
        }
        assert_eq!(featured_copy_name("Sky (26.4)", "26.4", "2.5.2"), "Sky (26.4) (2.5.2)");
        assert_eq!(featured_copy_name("A (1.0.0) B", "26.4", "2.5.2"), "A (1.0.0) B (2.5.2)");
        for name in ["PvP (1.21.11)", "PvP (1.21.11) (2.1.1) (2.4.0)"] {
            assert_eq!(featured_copy_name(name, "1.21.11", "2.5.0"), "PvP (1.21.11) (2.5.0)");
        }
    }

    #[test]
    fn generic_overrides_respect_downloads_and_shared_budget() {
        use std::io::Write;
        let dir = std::env::temp_dir().join(uuid::Uuid::new_v4().to_string());
        std::fs::create_dir(&dir).unwrap();
        assert!(import_output_limit(&dir).unwrap() <= PACK_OUTPUT_LIMIT);
        let path = dir.join("test.zip");
        let mut zip = zip::ZipWriter::new(std::fs::File::create(&path).unwrap());
        for root in ["overrides", "client-overrides"] {
            zip.start_file(format!("{root}/config/test.txt"), zip::write::SimpleFileOptions::default()).unwrap();
            zip.write_all(b"cfg").unwrap();
        }
        drop(zip.finish().unwrap());
        let pack = featured_packs::Archive::File(path);
        assert!(process_pack_overrides(&pack, None, 5).is_err());
        assert_eq!(process_pack_overrides(&pack, Some(&dir), 6).unwrap(), 0);
        let file = dir.join("config/test.txt");
        std::fs::write(&file, b"verified").unwrap();
        assert!(process_pack_overrides(&pack, Some(&dir), 6).is_err());
        assert_eq!(std::fs::read(file).unwrap(), b"verified");
        std::fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn generic_overrides_only_allow_data() {
        for path in ["MoDs/a", "libraries/file", "versions/v/a", "config/nested/Foo.JAR", "run.cmd"] {
            assert!(validate_override_path(path.as_ref()).is_err());
        }
        assert!(validate_override_path("config/options.json".as_ref()).is_ok());
    }
}

fn import_fabric_modpack_path(
    app: tauri::AppHandle,
    state: &LauncherState,
    pack_path: std::path::PathBuf,
) -> Result<String, String> {
    import_fabric_modpack_path_with_icon(app, state, pack_path, None, false)
}

fn read_fabric_pack_index(pack: &featured_packs::Archive) -> Result<(serde_json::Value, String, String, String), String> {
    use std::io::Read;
    let mut archive = pack.open()?;
    let entry = archive.by_name("modrinth.index.json")
        .map_err(|_| "This ZIP is not a Modrinth modpack.".to_string())?;
    if entry.size() > PACK_INDEX_LIMIT { return Err("The modpack index is too large.".into()); }
    let mut index_text = String::new();
    entry.take(PACK_INDEX_LIMIT + 1).read_to_string(&mut index_text).map_err(|error| error.to_string())?;
    if index_text.len() as u64 > PACK_INDEX_LIMIT { return Err("The modpack index is too large.".into()); }
    let index: serde_json::Value = serde_json::from_str(&index_text)
        .map_err(|_| "The modrinth.index.json file is invalid.".to_string())?;
    if index["files"].as_array().is_none_or(|files| files.len() > PACK_ENTRY_LIMIT)
        || index["name"].as_str().is_some_and(|name| name.len() > 160)
    {
        return Err("The modpack index exceeds Delight's limits.".into());
    }
    if index["game"] != "minecraft" {
        return Err("Delight only imports Minecraft modpacks.".into());
    }
    let dependencies = index["dependencies"]
        .as_object()
        .ok_or("The pack does not declare Minecraft dependencies.")?;
    let minecraft_version = dependencies
        .get("minecraft")
        .and_then(|value| value.as_str())
        .ok_or("The pack does not declare a Minecraft version.")?
        .to_string();
    let fabric_version = dependencies
        .get("fabric-loader")
        .and_then(|value| value.as_str())
        .ok_or("Only Fabric modpacks can be imported right now.")?
        .to_string();
    if dependencies.contains_key("forge")
        || dependencies.contains_key("neoforge")
        || dependencies.contains_key("quilt-loader")
    {
        return Err("Only Fabric modpacks can be imported right now.".into());
    }
    let name = index["name"]
        .as_str()
        .unwrap_or("Imported Fabric Pack")
        .trim();
    let name = if name.is_empty() {
        "Imported Fabric Pack".to_string()
    } else {
        name.to_string()
    };
    Ok((index, name, minecraft_version, fabric_version))
}

fn import_fabric_modpack_path_with_icon(
    app: tauri::AppHandle,
    state: &LauncherState,
    pack_path: std::path::PathBuf,
    icon: Option<String>,
    legacy_share: bool,
) -> Result<String, String> {
    import_fabric_pack(app, state, featured_packs::Archive::from_path(pack_path), icon, None, None, legacy_share)
}

fn import_fabric_pack(
    app: tauri::AppHandle, state: &LauncherState, pack: featured_packs::Archive, icon: Option<String>, previous: Option<InstanceConfig>, parent: Option<std::path::PathBuf>, legacy_share: bool,
) -> Result<String, String> {
    import_pack_with_source(app,state,pack,icon,previous,parent,legacy_share,None)
}

// Each update creates a new copy. Older launchers could stack generated suffixes.
fn featured_copy_name(previous: &str, game: &str, release: &str) -> String {
    let mut name = previous.trim_end();
    while let Some((prefix, suffix)) = name.strip_suffix(')').and_then(|s| s.rsplit_once(" (")) {
        if suffix == game { break; }
        let Ok(version) = semver::Version::parse(suffix) else { break };
        if prefix.trim().is_empty() || !version.pre.is_empty() || !version.build.is_empty() {
            break;
        }
        name = prefix.trim_end();
    }
    format!("{name} ({release})")
}

fn import_pack_with_source(
    app: tauri::AppHandle, state: &LauncherState, pack: featured_packs::Archive, icon: Option<String>,
    previous: Option<InstanceConfig>, parent: Option<std::path::PathBuf>, legacy_share: bool,
    subscription: Option<modpack_sharing::git::Install>,
) -> Result<String,String> {
    let (index, name, minecraft_version, fabric_version) = read_fabric_pack_index(&pack)?;
    let featured_pack = pack.edition().map(|edition| featured_packs::Release::from_archive(edition, &index)).transpose()?;
    if let Some(old) = previous.as_ref() {
        let allowed = old.featured_pack.as_ref().zip(featured_pack.as_ref()).is_some_and(|(old, new)|
            old.edition == new.edition && semver::Version::parse(&old.version).ok()
                .zip(semver::Version::parse(&new.version).ok()).is_some_and(|(a,b)| a < b));
        if !allowed { return Err("Choose an older release of the same edition to update.".into()); }
    }
    let base_id = name
        .to_ascii_lowercase()
        .chars()
        .map(|character| {
            if character.is_ascii_alphanumeric() {
                character
            } else {
                '-'
            }
        })
        .collect::<String>()
        .trim_matches('-')
        .to_string();
    let base_id = if base_id.is_empty() {
        "imported-fabric-pack".to_string()
    } else {
        base_id
    };
    let data_root = bloom_data_dir()?;
    let instances_folder = data_root.join("instances");
    let game_root = match parent { Some(path) => path, None => platform::game_directory()?.join("instances") };
    let mut id = base_id.clone();
    let mut suffix = 2;
    while instances_folder.join(format!("{id}.json")).exists() || game_root.join(&id).exists() {
        id = format!("{base_id}-{suffix}");
        suffix += 1;
    }
    if let Some(release) = &featured_pack {
        id = format!("-featured-{}-{}", release.edition.slug(), uuid::Uuid::new_v4());
    }
    let games = game_root;
    let destination = games.join(&id);
    let game_directory = if featured_pack.is_some() {
        games.join(format!(".pending-{id}"))
    } else { destination.clone() };
    let icon = icon.or_else(|| {
        use base64::Engine;
        matches!(pack.edition(), Some(featured_packs::Edition::DelightfullyOptimized)).then(|| {
            let png = include_bytes!("../../public/delightfully-optimized.png");
            format!("data:image/png;base64,{}", base64::engine::general_purpose::STANDARD.encode(png))
        })
    });
    let mut config = InstanceConfig {
        id: id.clone(),
        name,
        engine: InstanceEngine::Java,
        icon,
        loader: "Fabric".into(),
        loader_version: Some(fabric_version),
        version: minecraft_version,
        directory: game_directory.to_string_lossy().to_string(),
        java: "Automatic (Recommended)".into(),
        memory: 4096,
        featured_pack,
        jvm_arguments: String::new(),
        mods: true,
        resource_packs: true,
        shader_packs: true,
        config: true,
        custom_resolution: false,
        visible: true,
        shortcut: false,
    };
    if let (Some(old), Some(release)) = (&previous, &config.featured_pack) {
        config.name = featured_copy_name(&old.name, &old.version, &release.version);
        config.memory = old.memory;
        config.java = old.java.clone();
        config.jvm_arguments = old.jvm_arguments.clone();
        config.custom_resolution = old.custom_resolution;
        config.icon = old.icon.clone();
    }
    let reviewable = config.featured_pack.is_none() && subscription.is_none();
    let mut files = Vec::new();
    let mut paths = std::collections::HashMap::<String, (std::path::PathBuf, String, Option<u64>)>::new();
    let mut declared = 0u64;
    for file in index["files"].as_array().ok_or("Missing modpack files list.")? {
        if file["env"]["client"] == "unsupported" { continue; }
        let relative = safe_pack_path(file["path"].as_str().ok_or("A pack file is missing its path.")?)?;
        if relative.as_os_str().is_empty() { return Err("The modpack contains an empty path.".into()); }
        let url = file["downloads"].as_array().filter(|urls| urls.len() <= 16)
            .and_then(|urls| urls.iter().filter_map(|url| url.as_str())
                .find(|url| url.len() <= 2048 && allowed_pack_download(url)))
            .ok_or("A pack file has no allowed download URL.")?;
        let sha512 = file["hashes"]["sha512"].as_str().filter(|hash| valid_pack_digest(hash, 128));
        let size = file["fileSize"].as_u64().filter(|size| (1..=PACK_FILE_LIMIT).contains(size));
        let (digest, size) = match (sha512, size) {
            (Some(digest), Some(size)) => (digest, Some(size)),
            _ if legacy_share && url.starts_with("https://cdn.modrinth.com/") => {
                let hash = file["hashes"]["sha1"].as_str().filter(|hash| valid_pack_digest(hash, 40))
                    .ok_or("A shared pack download has no checksum.")?;
                (hash, None)
            }
            _ => return Err("A pack file must include a SHA-512 checksum and a valid size.".into()),
        };
        let key = relative.to_string_lossy().to_lowercase();
        let identity = (relative.clone(), digest.to_ascii_lowercase(), size);
        let duplicate = if let Some(first) = paths.get(&key) {
            if !reviewable || relative != first.0 {
                return Err("The modpack contains an ambiguous download path.".into());
            }
            if first == &identity { continue; }
            true
        } else {
            paths.insert(key, identity);
            false
        };
        declared += size.unwrap_or(0);
        if declared > PACK_OUTPUT_LIMIT { return Err("The modpack exceeds the download limit.".into()); }
        files.push((url.to_string(), relative, digest.to_string(), size, duplicate));
    }
    let override_bytes = PACK_OUTPUT_LIMIT - process_pack_overrides(&pack, None, PACK_OUTPUT_LIMIT)?;
    let download_budget = PACK_OUTPUT_LIMIT - override_bytes;
    if declared > download_budget { return Err("The modpack exceeds the combined import limit.".into()); }
    {
        let mut active = state
            .launch_active
            .lock()
            .map_err(|_| "The task manager is busy.")?;
        if *active {
            return Err("Another download or game launch is already active.".into());
        }
        if previous.is_some() && (state.game_running.load(Ordering::SeqCst) || state.content_install_active.load(Ordering::SeqCst)) {
            return Err("Close Minecraft and finish active downloads before copying an installed pack.".into());
        }
        *active = true;
        state.cancel_requested.store(false, Ordering::SeqCst);
    }
    let activity = LauncherActivityReservation(state.launch_active.clone());
    let pending = if config.featured_pack.is_some() {
        featured_stage::recover(&data_root);
        Some(featured_stage::Stage::begin(&data_root, &games, &id)?)
    } else {
        std::fs::create_dir_all(&games).and_then(|_| std::fs::create_dir(&game_directory)).map_err(|e| e.to_string())?;
        None
    };
    let cancel = state.cancel_requested.clone();
    let app_for_task = app.clone();
    let id_for_task = id.clone();
    std::thread::spawn(move || {
        emit_launch(
            &app_for_task,
            &id_for_task,
            "installing",
            1,
            "Preparing Fabric modpack",
        );
        let result = (|| -> Result<Option<String>, String> {
            let staging = game_directory.join(format!(".delight-import-{}", uuid::Uuid::new_v4()));
            std::fs::create_dir(&staging).map_err(|error| error.to_string())?;
            let staged = (|| {
                let client = pack_http_client()?;
                let output_limit = import_output_limit(&staging)?;
                if declared + override_bytes > output_limit {
                    return Err("Free more disk space before importing the modpack.".into());
                }
                let mut remaining = output_limit - override_bytes;
                let mut choose = |question| file_choice::ask(&app_for_task, &cancel, question);
                let mut reviewer = pack_file_choice::Review { instance: &config.name, cancel: &cancel, ask: &mut choose };
                for (index, (url, path, hash, size, duplicate)) in files.iter().enumerate() {
                    if cancel.load(Ordering::SeqCst) { return Err("__cancelled__".into()); }
                    let maximum = remaining.min(PACK_FILE_LIMIT);
                    let target = staging.join(path);
                    let temporary = duplicate.then(|| pack_file_choice::scratch(&staging));
                    let written = download_verified_pack_file(&client, url, temporary.as_ref().unwrap_or(&target), hash, *size, maximum, Some(&cancel))?;
                    if let Some(temp) = temporary { reviewer.same_path(&staging, &target, &temp, "Second download")?; }
                    remaining -= written;
                    emit_launch(&app_for_task, &id_for_task, "installing",
                        2 + (56 * (index + 1) / files.len()) as u8, "Downloading modpack files");
                }
                emit_launch(&app_for_task, &id_for_task, "installing", 60, "Applying modpack overrides");
                apply_pack_overrides(&pack, Some(&staging), remaining + override_bytes, reviewable.then_some(&mut reviewer))?;
                if reviewable {
                    let renderer = cosmetics::live() && cosmetics::supported(&config)
                        && !workspace_install::uses_published_files(&config);
                    reviewer.mods(&staging, renderer)?;
                }
                for entry in std::fs::read_dir(&staging).map_err(|error| error.to_string())? {
                    if cancel.load(Ordering::SeqCst) { return Err("__cancelled__".into()); }
                    let entry = entry.map_err(|error| error.to_string())?;
                    std::fs::rename(entry.path(), game_directory.join(entry.file_name())).map_err(|error| error.to_string())?;
                }
                Ok::<(), String>(())
            })();
            let _ = std::fs::remove_dir_all(staging);
            staged?;
            emit_launch(&app_for_task, &id_for_task, "installing", 61, "Verifying modpack files");
            let issue = if let Some(release) = &config.featured_pack {
                release.verify_install(&game_directory)?;
                if let Some(old) = &previous {
                    emit_launch(&app_for_task, &id_for_task, "installing", 62, "Copying your worlds and settings");
                    featured_packs::carry_over(old, release, &game_directory, &cancel)?;
                }
                None
            } else {
                let deps = pack_compatibility::dependencies::catalog::complete_pack_import(&config, &cancel).err();
                deps
            };
            if cancel.load(Ordering::SeqCst) {
                return Err("__cancelled__".into());
            }
            let shared = bloom_data_dir()?.join("minecraft");
            install_instance_files(
                &app_for_task,
                &id_for_task,
                &config,
                &shared,
                &cancel,
                63,
                99,
            )?;
            if let Some(stage) = &pending {
                let version = mc_launcher_core::launcher::Launcher::new(&shared)
                    .load_version(&config.version).map_err(|e| e.to_string())?;
                let required = version.java_version.ok_or("The Minecraft release did not declare a Java runtime.")?.major_version as u32;
                emit_launch(&app_for_task, &id_for_task, "installing", 99, format!("Checking Java {required}"));
                selected_java(&app_for_task, &id_for_task, &config, required, &cancel)?;
                if cancel.load(Ordering::SeqCst) { return Err("__cancelled__".into()); }
                config.directory = destination.to_string_lossy().into_owned();
                stage.commit(&config)?;
            } else {
                // Keep the new folder private until dependency and game setup have succeeded.
                if cancel.load(Ordering::SeqCst) { return Err("__cancelled__".into()); }
                instance_ownership::publish(&data_root, &games, &config)?;
            }
            if let Some(sub)=subscription {
                if sub.finish(&id_for_task).is_err() { return Ok(Some("Installed, but could not save the GitHub subscription.".into())); }
            }
            Ok(issue)
        })();
        if pending.is_none() && result.is_err() && !instances_folder.join(format!("{id_for_task}.json")).exists() {
            let _ = std::fs::remove_dir_all(&game_directory);
        }
        drop(pending);
        drop(activity);
        match result {
            Ok(dependency_issue) => emit_launch(
                &app_for_task,
                &id_for_task,
                "complete",
                100,
                &dependency_issue.map_or_else(
                    || "Fabric modpack imported".to_string(),
                    |issue| format!("Modpack imported. {issue}"),
                ),
            ),
            Err(error) if error == "__cancelled__" => emit_launch(
                &app_for_task,
                &id_for_task,
                "cancelled",
                0,
                if instances_folder.join(format!("{id_for_task}.json")).is_file() {
                    "Modpack saved. Setup cancelled."
                } else { "Import cancelled" },
            ),
            Err(error) => emit_launch(
                &app_for_task,
                &id_for_task,
                "error",
                0,
                if instances_folder.join(format!("{id_for_task}.json")).is_file() {
                    format!("Modpack saved. Finish setup with Play: {error}")
                } else {
                    format!("Modpack import failed: {error}")
                },
            ),
        }
    });
    Ok(id)
}

fn pick_fabric_pack() -> Option<std::path::PathBuf> {
    rfd::FileDialog::new()
        .add_filter("Fabric Modrinth pack", &["mrpack", "zip"])
        .pick_file()
}

#[tauri::command]
async fn choose_fabric_modpack_file() -> Result<Option<serde_json::Value>, String> {
    tauri::async_runtime::spawn_blocking(|| {
        let Some(path) = pick_fabric_pack() else { return Ok(None) };
        let (_, name, minecraft, fabric) = read_fabric_pack_index(&featured_packs::Archive::File(path.clone()))?;
        Ok(Some(serde_json::json!({
            "path": path,
            "name": name,
            "minecraft": minecraft,
            "fabric": fabric,
        })))
    }).await.map_err(|error| error.to_string())?
}

#[tauri::command]
fn import_fabric_modpack(
    app: tauri::AppHandle,
    state: tauri::State<'_, LauncherState>,
    pack_path: Option<std::path::PathBuf>,
) -> Result<Option<String>, String> {
    let Some(pack_path) = pack_path.or_else(pick_fabric_pack) else { return Ok(None) };
    import_fabric_modpack_path(app, &state, pack_path).map(Some)
}

fn download_catalog_pack(
    version: &ModrinthVersion,
    project_id: &str,
    version_id: &str,
) -> Result<featured_packs::Archive, String> {
    if version.id != version_id || version.project_id.as_deref() != Some(project_id) {
        return Err("The modpack release no longer matches the selected project.".into());
    }
    let file = primary_modrinth_file(version)
        .ok_or("That Modrinth release has no downloadable pack file.")?;
    if !file.filename.to_ascii_lowercase().ends_with(".mrpack") || !allowed_pack_download(&file.url)
    {
        return Err("Delight only imports trusted Modrinth .mrpack downloads.".into());
    }
    let archive_url = &file.url;
    let archive_size = file.size;
    let archive_hash = file.hashes.get("sha512").filter(|hash| valid_pack_digest(hash, 128))
        .ok_or("The Modrinth archive has no SHA-512 checksum.")?;
    if !archive_url.starts_with(&format!("https://cdn.modrinth.com/data/{project_id}/versions/{version_id}/")) {
        return Err("The download does not belong to this Modrinth release.".into());
    }
    let response = pack_http_client()?.get(archive_url).send()
        .and_then(reqwest::blocking::Response::error_for_status)
        .map_err(|e| format!("Modpack download failed: {e}"))?;
    if !response.status().is_success() || response.content_length().is_some_and(|n| n != archive_size) {
        return Err("Modrinth returned an unexpected archive size or status.".into());
    }
    featured_packs::Archive::from_modrinth(response, archive_size, archive_hash)
}

#[tauri::command]
async fn import_modrinth_modpack(
    app: tauri::AppHandle,
    state: tauri::State<'_, LauncherState>,
    project_id: String,
    version_id: String,
) -> Result<String, String> {
    if ![&project_id, &version_id].iter().all(|id| !id.is_empty() && id.len() <= 64 && id.bytes().all(|c| c.is_ascii_alphanumeric())) {
        return Err("That Modrinth modpack selection is invalid.".into());
    }
    let client = reqwest::Client::builder()
        .redirect(reqwest::redirect::Policy::none())
        .timeout(std::time::Duration::from_secs(90))
        .user_agent(concat!(
            "BloomClient/",
            env!("CARGO_PKG_VERSION"),
            " (support@bloomclient.org)"
        ))
        .build()
        .map_err(|error| error.to_string())?;
    let response = client
        .get(format!(
            "https://api.modrinth.com/v2/version/{}",
            version_id.trim()
        ))
        .send()
        .await
        .map_err(|error| format!("Delight could not resolve that Modrinth pack: {error}"))?
        .error_for_status()
        .map_err(|error| format!("Modrinth rejected that pack version: {error}"))?;
    let version: ModrinthVersion = catalog_json(response).await?;
    static DOWNLOADING: tokio::sync::Semaphore = tokio::sync::Semaphore::const_new(1);
    let _permit = DOWNLOADING.try_acquire().map_err(|_| "A modpack is already downloading.")?;
    let selected_project = project_id.clone();
    let pack = tauri::async_runtime::spawn_blocking(move || {
        download_catalog_pack(&version, &selected_project, &version_id)
    }).await.map_err(|error| error.to_string())??;
    // Keep the canonical project artwork with the instance, including during installation.
    let icon = async {
        let response = client
            .get(format!("https://api.modrinth.com/v2/project/{}", project_id.trim()))
            .send().await.ok()?.error_for_status().ok()?;
        let project: serde_json::Value = catalog_json(response).await.ok()?;
        let url = project["icon_url"].as_str()?.to_string();
        cache::load_catalog_artwork(url.clone()).await.map(|_| url)
    }.await;
    import_fabric_pack(app, &state, pack, icon, None, None, false)
}

const FABRIC_API_JAR_LIMIT: u64 = 64 * 1024 * 1024;

#[derive(serde::Deserialize, serde::Serialize)]
struct ManagedFabricApiReceipt {
    version: u8,
    sha512: String,
}

fn managed_fabric_api_paths(
    config: &InstanceConfig,
) -> (std::path::PathBuf, std::path::PathBuf) {
    let mods = std::path::PathBuf::from(&config.directory).join("mods");
    (
        mods.join("fabric-api-bloom.jar"),
        mods.join(FABRIC_API_RECEIPT),
    )
}

fn sha512_file(path: &std::path::Path) -> Result<String, String> {
    use sha2::{Digest, Sha512};
    use std::io::Read;

    let mut file = std::fs::File::open(path).map_err(|error| error.to_string())?;
    let mut hasher = Sha512::new();
    let mut buffer = [0u8; 64 * 1024];
    loop {
        let count = file.read(&mut buffer).map_err(|error| error.to_string())?;
        if count == 0 {
            break;
        }
        hasher.update(&buffer[..count]);
    }
    Ok(format!("{:x}", hasher.finalize()))
}

fn managed_fabric_api_verified(config: &InstanceConfig) -> bool {
    let (jar, receipt_path) = managed_fabric_api_paths(config);
    let Ok(metadata) = std::fs::symlink_metadata(&jar) else {
        return false;
    };
    if !metadata.is_file() || metadata.file_type().is_symlink() || metadata.len() > FABRIC_API_JAR_LIMIT
    {
        return false;
    }
    // v1.4.7 exposed this record as a mod toggle. If the player already
    // toggled it, the original receipt can still verify the same JAR offline.
    let receipt_path = match std::fs::symlink_metadata(&receipt_path) {
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => {
            receipt_path.with_file_name(format!("{FABRIC_API_RECEIPT}.disabled"))
        }
        _ => receipt_path,
    };
    if !std::fs::symlink_metadata(&receipt_path).is_ok_and(|meta| {
        meta.is_file() && !instance_actions::linked(&meta) && meta.len() <= 4096
    }) {
        return false;
    }
    let Some(receipt) = std::fs::read(&receipt_path)
        .ok()
        .and_then(|bytes| serde_json::from_slice::<ManagedFabricApiReceipt>(&bytes).ok())
    else {
        return false;
    };
    receipt.version == 1
        && valid_pack_digest(&receipt.sha512, 128)
        && sha512_file(&jar).is_ok_and(|actual| actual.eq_ignore_ascii_case(&receipt.sha512))
}

fn download_fabric_api(
    config: &InstanceConfig,
    destination: &std::path::Path,
) -> Result<ManagedFabricApiReceipt, String> {
    let client = reqwest::blocking::Client::builder()
        .connect_timeout(std::time::Duration::from_secs(15))
        .timeout(std::time::Duration::from_secs(30))
        .redirect(reqwest::redirect::Policy::none())
        .user_agent("BloomClient/0.1.0 (https://delightproductions.org)")
        .build()
        .map_err(|error| error.to_string())?;
    let loaders = serde_json::to_string(&["fabric"]).map_err(|error| error.to_string())?;
    let game_versions =
        serde_json::to_string(&[config.version.as_str()]).map_err(|error| error.to_string())?;
    let response = client
        .get("https://api.modrinth.com/v2/project/fabric-api/version")
        .query(&[
            ("loaders", loaders),
            ("game_versions", game_versions),
            ("include_changelog", "false".to_string()),
        ])
        .send()
        .map_err(|error| format!("Fabric API version lookup failed: {error}"))?
        .error_for_status()
        .map_err(|error| format!("Fabric API version lookup failed: {error}"))?;
    let versions: Vec<ModrinthVersion> = bounded_blocking_json(response, 4 * 1024 * 1024)?;
    let version = versions
        .iter()
        .filter(|version| version.project_id.as_deref() == Some(FABRIC_API_PROJECT_ID))
        .find(|version| version.version_type == "release")
        .or_else(|| {
            versions
                .iter()
                .find(|version| version.project_id.as_deref() == Some(FABRIC_API_PROJECT_ID))
        })
        .ok_or_else(|| {
            format!(
                "Fabric API does not currently provide a build for Minecraft {}.",
                config.version
            )
        })?;
    let file = primary_modrinth_file(version)
        .ok_or("Fabric API metadata did not include a downloadable file.")?;
    let digest = file
        .hashes
        .get("sha512")
        .filter(|digest| valid_pack_digest(digest, 128))
        .ok_or("Fabric API metadata did not include a valid SHA-512 checksum.")?;
    if !file.filename.to_ascii_lowercase().ends_with(".jar")
        || !trusted_fabric_api_download(&file.url)
        || !(1..=FABRIC_API_JAR_LIMIT).contains(&file.size)
    {
        return Err("Fabric API metadata returned an untrusted file.".into());
    }
    let release = &version.version_number;
    if release.is_empty() || release.len() > 128 || !release.bytes().all(|b| b.is_ascii_alphanumeric() || b".+-_".contains(&b))
        || release.starts_with('.') || release.ends_with('.') {
        return Err("Fabric API returned an invalid publisher version.".into());
    }
    let publisher_url = format!("https://maven.fabricmc.net/net/fabricmc/fabric-api/fabric-api/{release}/fabric-api-{release}.jar");
    let published = fabric_library_checksum(&client, &publisher_url, true)?;
    if !published.eq_ignore_ascii_case(digest) { return Err("Fabric and Modrinth disagree on the Fabric API download.".into()); }
    let download_client = reqwest::blocking::Client::builder()
        .connect_timeout(std::time::Duration::from_secs(15))
        .timeout(std::time::Duration::from_secs(90))
        .redirect(reqwest::redirect::Policy::none())
        .user_agent("BloomClient/0.1.0 (https://delightproductions.org)")
        .build()
        .map_err(|error| error.to_string())?;
    download_verified_pack_file(
        &download_client,
        &file.url,
        destination,
        digest,
        Some(file.size),
        FABRIC_API_JAR_LIMIT,
        None,
    )
    .map_err(|error| format!("Fabric API download failed: {error}"))?;
    Ok(ManagedFabricApiReceipt {
        version: 1,
        sha512: digest.to_ascii_lowercase(),
    })
}

// Respect both an existing provider and a deliberate opt-out. Never count
// the managed active JAR itself here: its integrity check is separate.
fn has_other_fabric_api_choice(mods: &std::path::Path) -> bool {
    use std::io::Read;
    let Ok(entries) = std::fs::read_dir(mods) else { return false };
    entries.flatten().any(|entry| {
        let path = entry.path();
        let Some(name) = path.file_name().and_then(|n| n.to_str()) else { return false };
        if name == "fabric-api-bloom.jar" || (cfg!(windows) && name.eq_ignore_ascii_case("fabric-api-bloom.jar")) { return false; }
        if name.eq_ignore_ascii_case("fabric-api-bloom.jar.disabled") { return true; }
        if !name.ends_with(".jar") && !name.ends_with(".jar.disabled") { return false; }
        let Ok(file) = std::fs::File::open(path) else { return false };
        let Ok(mut archive) = zip::ZipArchive::new(file) else { return false };
        let Ok(metadata) = archive.by_name("fabric.mod.json") else { return false };
        let mut text = String::new();
        metadata.take(4 * 1024 * 1024).read_to_string(&mut text).is_ok()
            && serde_json::from_str::<serde_json::Value>(&text)
                .is_ok_and(|value| value["id"] == "fabric-api")
    })
}

fn ensure_fabric_api(config: &InstanceConfig) -> Result<(), String> {
    ensure_fabric_api_with(config, |target| download_fabric_api(config, target))
}

fn ensure_fabric_api_with(
    config: &InstanceConfig,
    download: impl FnOnce(&std::path::Path) -> Result<ManagedFabricApiReceipt, String>,
) -> Result<(), String> {
    use std::fs;
    if managed_fabric_api_verified(config) { return Ok(()); }
    let (jar, receipt) = managed_fabric_api_paths(config);
    let mods = jar.parent().ok_or("Missing mods directory.")?;
    fs::create_dir_all(mods).map_err(|e| e.to_string())?;
    let preserve_previous = || -> Result<(), String> {
        match fs::symlink_metadata(&jar) {
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => return Ok(()),
            Err(e) => return Err(e.to_string()),
            Ok(meta) if !meta.is_file() || instance_actions::linked(&meta) => {
                return Err("The managed Fabric API path is occupied. No files were replaced.".into());
            }
            _ => {}
        }
        let backup = mods.join(format!(".fabric-api-bloom-{}.bak", uuid::Uuid::new_v4()));
        fs::rename(&jar, backup).map_err(|e| format!("Could not preserve the previous Fabric API: {e}"))
    };
    if has_other_fabric_api_choice(mods) {
        // Do not leave a second, unverified copy in the active mod set.
        return preserve_previous();
    }
    // A failed lookup, download or checksum leaves the original JAR intact.
    // The caller propagates errors, so unverified bytes cannot start the game.
    let stage = mods.join(format!(".fabric-api-{}", uuid::Uuid::new_v4()));
    let _cleanup = workspace_install::Pending::create(stage.clone())?;
    let staged = stage.join("verified.download");
    let verified = download(&staged)?;
    instance_ownership::replace_json(&receipt, &verified)?;
    preserve_previous()?;
    fs::rename(&staged, &jar).map_err(|e| format!("Could not install the verified Fabric API: {e}"))
}

fn execute_download_plan(
    app: &tauri::AppHandle,
    instance_id: &str,
    plan: &mc_launcher_core::net::download::DownloadPlan,
    cancel: &AtomicBool,
    start: u8,
    end: u8,
    stage: &str,
    assets: bool,
) -> Result<(), String> {
    execute_content_download_plan(app, instance_id, plan, cancel, start, end, stage, assets, None)
}

const DOWNLOAD_FILE_LIMIT: u64 = 512 * 1024 * 1024;

fn required_task_sha1(
    task: &mc_launcher_core::net::download::DownloadTask,
) -> Result<&str, String> {
    match &task.checksum {
        Some(mc_launcher_core::net::download::Checksum::Sha1(expected))
            if valid_pack_digest(expected, 40) =>
        {
            Ok(expected)
        }
        _ => Err(format!(
            "Download metadata for {} did not include a valid SHA-1 checksum.",
            task.label
        )),
    }
}

fn existing_task_matches(
    task: &mc_launcher_core::net::download::DownloadTask,
    expected: &str,
) -> bool {
    std::fs::symlink_metadata(&task.destination).is_ok_and(|metadata| {
        metadata.is_file()
            && !metadata.file_type().is_symlink()
            && mc_launcher_core::io::hash::sha1_file(&task.destination)
                .is_ok_and(|actual| actual.eq_ignore_ascii_case(expected))
    })
}

fn execute_content_download_plan(
    app: &tauri::AppHandle,
    instance_id: &str,
    plan: &mc_launcher_core::net::download::DownloadPlan,
    cancel: &AtomicBool,
    start: u8,
    end: u8,
    stage: &str,
    assets: bool,
    content_task: Option<(&str, u64)>,
) -> Result<(), String> {
    use std::io::{Read, Write};
    let report = |progress: u8, message: String, received: u64, total: u64, speed: u64| {
        if let Some((id, _)) = content_task {
            content_downloads::progress(app, id, progress, message, received, total, speed);
        } else {
            emit_download(app, instance_id, progress, message, received, total, speed);
        }
    };
    let file_limit = content_task.map_or(DOWNLOAD_FILE_LIMIT, |(_, size)| size.min(DOWNLOAD_FILE_LIMIT));
    let restricted = content_task.is_some() || plan.tasks.iter().any(|task| trusted_fabric_artifact_url(&task.url));
    let redirects = if restricted { reqwest::redirect::Policy::none() } else { reqwest::redirect::Policy::limited(10) };
    let client = reqwest::blocking::Client::builder()
        .redirect(redirects)
        .connect_timeout(std::time::Duration::from_secs(15))
        .timeout(std::time::Duration::from_secs(10 * 60))
        .user_agent("BloomClient/0.1.0 (https://delightproductions.org)")
        .build()
        .map_err(|error| error.to_string())?;
    let total_tasks = plan.tasks.len().max(1) as f64;
    let worker_count = DOWNLOAD_WORKERS
        .load(Ordering::Relaxed)
        .clamp(1, 5)
        .min(plan.tasks.len().max(1));
    if worker_count > 1 && plan.tasks.len() > 1 {
        let next = AtomicUsize::new(0);
        let finished = AtomicUsize::new(0);
        let failure = Mutex::new(None::<String>);
        std::thread::scope(|scope| {
            for _ in 0..worker_count {
                let client = client.clone();
                let next = &next;
                let finished = &finished;
                let failure = &failure;
                scope.spawn(move || loop {
                    if cancel.load(Ordering::SeqCst)
                        || failure.lock().map(|value| value.is_some()).unwrap_or(true)
                    {
                        break;
                    }
                    let index = next.fetch_add(1, Ordering::SeqCst);
                    let Some(task) = plan.tasks.get(index) else {
                        break;
                    };
                    let outcome = (|| -> Result<(), String> {
                        let expected = required_task_sha1(task)?;
                        if existing_task_matches(task, expected) {
                            return Ok(());
                        }
                        if let Some(parent) = task.destination.parent() {
                            std::fs::create_dir_all(parent).map_err(|error| error.to_string())?;
                        }
                        let mut response = client
                            .get(&task.url)
                            .send()
                            .map_err(|error| {
                                format!("Download failed for {}: {error}", task.label)
                            })?
                            .error_for_status()
                            .map_err(|error| {
                                format!("Download failed for {}: {error}", task.label)
                            })?;
                        let total_bytes = response.content_length().unwrap_or(0);
                        if total_bytes > file_limit {
                            return Err(format!("Download for {} is too large.", task.label));
                        }
                        let temporary = task.destination.with_extension("bloom-part");
                        let mut file =
                            std::fs::File::create(&temporary).map_err(|error| error.to_string())?;
                        let mut buffer = [0u8; 65536];
                        let mut received = 0u64;
                        let started = std::time::Instant::now();
                        loop {
                            if cancel.load(Ordering::SeqCst) {
                                let _ = std::fs::remove_file(&temporary);
                                return Err("__cancelled__".into());
                            }
                            let count = response
                                .read(&mut buffer)
                                .map_err(|error| error.to_string())?;
                            if count == 0 {
                                break;
                            }
                            file.write_all(&buffer[..count])
                                .map_err(|error| error.to_string())?;
                            received += count as u64;
                            if received > file_limit {
                                drop(file);
                                let _ = std::fs::remove_file(&temporary);
                                return Err(format!("Download for {} is too large.", task.label));
                            }
                            let base = finished.load(Ordering::Relaxed) as f64;
                            let fraction = if total_bytes > 0 {
                                received as f64 / total_bytes as f64
                            } else {
                                0.0
                            };
                            let overall = start as f64
                                + ((base + fraction) / total_tasks) * (end - start) as f64;
                            report(
                                overall.round() as u8,
                                if assets {
                                    "Loading assets".into()
                                } else {
                                    stage.into()
                                },
                                received,
                                total_bytes,
                                (received as f64 / started.elapsed().as_secs_f64().max(0.01))
                                    as u64,
                            );
                        }
                        drop(file);
                        let actual = mc_launcher_core::io::hash::sha1_file(&temporary)
                            .map_err(|error| error.to_string())?;
                        if !actual.eq_ignore_ascii_case(expected) {
                            let _ = std::fs::remove_file(&temporary);
                            return Err(format!(
                                "Checksum verification failed for {}.",
                                task.label
                            ));
                        }
                        if task.destination.exists() {
                            std::fs::remove_file(&task.destination)
                                .map_err(|error| error.to_string())?;
                        }
                        std::fs::rename(&temporary, &task.destination)
                            .map_err(|error| error.to_string())?;
                        Ok(())
                    })();
                    match outcome {
                        Ok(()) => {
                            let done = finished.fetch_add(1, Ordering::SeqCst) + 1;
                            let progress =
                                start as f64 + (done as f64 / total_tasks) * (end - start) as f64;
                            report(
                                progress.round() as u8,
                                if assets {
                                    "Loading assets".into()
                                } else {
                                    stage.into()
                                },
                                0,
                                0,
                                0,
                            );
                        }
                        Err(error) => {
                            if let Ok(mut slot) = failure.lock() {
                                if slot.is_none() {
                                    *slot = Some(error);
                                }
                            }
                            break;
                        }
                    }
                });
            }
        });
        if cancel.load(Ordering::SeqCst) {
            return Err("__cancelled__".into());
        }
        if let Some(error) = failure
            .into_inner()
            .map_err(|_| "Download worker failed.".to_string())?
        {
            return Err(error);
        }
        return Ok(());
    }
    for (index, task) in plan.tasks.iter().enumerate() {
        if cancel.load(Ordering::SeqCst) {
            return Err("__cancelled__".into());
        }
        let expected = required_task_sha1(task)?;
        if existing_task_matches(task, expected) {
            let progress = start as f64 + ((index + 1) as f64 / total_tasks) * (end - start) as f64;
            report(
                progress.round() as u8,
                if assets {
                    "Loading assets".into()
                } else {
                    stage.into()
                },
                0,
                0,
                0,
            );
            continue;
        }
        if let Some(parent) = task.destination.parent() {
            std::fs::create_dir_all(parent).map_err(|error| error.to_string())?;
        }
        let mut response = client
            .get(&task.url)
            .send()
            .map_err(|error| format!("Download failed for {}: {error}", task.label))?
            .error_for_status()
            .map_err(|error| format!("Download failed for {}: {error}", task.label))?;
        let total_bytes = response.content_length().unwrap_or(0);
        if total_bytes > file_limit {
            return Err(format!("Download for {} is too large.", task.label));
        }
        let temporary = task.destination.with_extension("bloom-part");
        let mut file = std::fs::File::create(&temporary).map_err(|error| error.to_string())?;
        let mut buffer = [0u8; 65536];
        let mut received = 0u64;
        let mut sample_bytes = 0u64;
        let mut sample_time = std::time::Instant::now();
        loop {
            if cancel.load(Ordering::SeqCst) {
                let _ = std::fs::remove_file(&temporary);
                return Err("__cancelled__".into());
            }
            let count = response
                .read(&mut buffer)
                .map_err(|error| error.to_string())?;
            if count == 0 {
                break;
            }
            file.write_all(&buffer[..count])
                .map_err(|error| error.to_string())?;
            received += count as u64;
            if received > file_limit {
                drop(file);
                let _ = std::fs::remove_file(&temporary);
                return Err(format!("Download for {} is too large.", task.label));
            }
            let elapsed = sample_time.elapsed().as_secs_f64();
            let speed = if elapsed >= 0.2 {
                let value = ((received - sample_bytes) as f64 / elapsed) as u64;
                sample_bytes = received;
                sample_time = std::time::Instant::now();
                value
            } else {
                0
            };
            let file_fraction = if total_bytes > 0 {
                received as f64 / total_bytes as f64
            } else {
                0.0
            };
            let overall = start as f64
                + ((index as f64 + file_fraction) / total_tasks) * (end - start) as f64;
            report(
                overall.round() as u8,
                if assets {
                    "Loading assets".into()
                } else {
                    stage.into()
                },
                received,
                total_bytes,
                speed,
            );
        }
        drop(file);
        let actual = mc_launcher_core::io::hash::sha1_file(&temporary)
            .map_err(|error| error.to_string())?;
        if !actual.eq_ignore_ascii_case(expected) {
            let _ = std::fs::remove_file(&temporary);
            return Err(format!("Checksum verification failed for {}.", task.label));
        }
        if task.destination.exists() {
            std::fs::remove_file(&task.destination).map_err(|error| error.to_string())?;
        }
        std::fs::rename(&temporary, &task.destination).map_err(|error| error.to_string())?;
    }
    Ok(())
}

fn confirm_catalog_files(title: &str, files: &str) -> Result<(), String> {
    let choice = rfd::MessageDialog::new().set_title("Review Minecraft content")
        .set_description(format!("Install these files for {title}?\n\n{files}"))
        .set_buttons(rfd::MessageButtons::OkCancel).show();
    if choice == rfd::MessageDialogResult::Ok { Ok(()) } else { Err("__cancelled__".into()) }
}

fn perform_modrinth_content_install(
    app: &tauri::AppHandle,
    task: &content_downloads::ContentDownload,
    cancel: &AtomicBool,
) -> Result<Option<String>, String> {
    let config = load_instance(&task.instance_id)?;
    let (_, content_label, destination_folder) = catalog_category(&task.category)?;
    if task.category == "mods" && !config.loader.eq_ignore_ascii_case("fabric") {
        return Err("Modrinth mod installation currently supports Fabric instances only.".into());
    }
    if cancel.load(Ordering::SeqCst) { return Err("__cancelled__".into()); }
    if task.category == "mods" {
        return pack_compatibility::dependencies::catalog::install_catalog(app, task, &config, cancel);
    }
    let reviewed = task.reviewed.as_ref().ok_or("Refresh the catalog before installing this pack.")?;
    if !valid_modrinth_project_id(&reviewed.version_id) { return Err("Invalid catalog version.".into()); }
    let client = pack_http_client()?;
    let response = client.get(format!("https://api.modrinth.com/v2/version/{}", reviewed.version_id))
        .send().and_then(reqwest::blocking::Response::error_for_status).map_err(|e| e.to_string())?;
    let version: ModrinthVersion = bounded_blocking_json(response, 4 * 1024 * 1024)?;
    if version.project_id.as_deref() != Some(task.project_id.as_str()) || !version.game_versions.contains(&config.version) {
        return Err("This pack does not match the selected project or Minecraft version.".into());
    }
    let file = primary_modrinth_file(&version).ok_or("This version has no downloadable file.")?;
    let digest = file.hashes.get("sha512").ok_or("A verified pack checksum is required.")?;
    reviewed.verify(&version.id, &file.filename, file.size, digest)?;
    let title = task.title.clone();
    if reviewed.sha512.is_none() { confirm_catalog_files(&title, &format!("{}  ({})", file.filename, version.id))?; }
    let destination = std::path::PathBuf::from(&config.directory).join(destination_folder);
    std::fs::create_dir_all(&destination).map_err(|error| error.to_string())?;
    if !workspace_player::safe_content_name(&file.filename, ".zip") {
        return Err(format!("Modrinth returned an unsafe {content_label} filename."));
    }
    if !allowed_pack_download(&file.url) {
        return Err("Modrinth returned an untrusted download address.".into());
    }
    let _edit = workspace_install::updates::edit_lease(&config.id)?;
    let staging = destination.join(format!(".delight-install-{}", uuid::Uuid::new_v4()));
    let _cleanup = workspace_install::Pending::create(staging.clone())?;
    let staged = staging.join(&file.filename);
    let target = destination.join(&file.filename);
    let downloads = mc_launcher_core::net::download::DownloadPlan {
        tasks: vec![mc_launcher_core::net::download::DownloadTask {
            url: file.url.clone(),
            destination: staged.clone(),
            checksum: file.hashes.get("sha1").cloned().map(mc_launcher_core::net::download::Checksum::Sha1),
            label: file.filename.clone(),
        }],
    };
    execute_content_download_plan(
        app,
        &task.instance_id,
        &downloads,
        cancel,
        3,
        99,
        &format!("Installing {title}"),
        false,
        Some((&task.id, file.size)),
    )?;
    if std::fs::metadata(&staged).map_err(|e| e.to_string())?.len() != file.size ||
        !content_transfer::hash(&staged)?.eq_ignore_ascii_case(digest) {
        return Err("The pack does not match the reviewed file.".into());
    }
    if cancel.load(Ordering::SeqCst) { return Err("__cancelled__".into()); }
    match file_choice::publish_pack(&config, &task.category, &staged, &target, digest, &mut |q| file_choice::ask(app, cancel, q))? {
        file_choice::Publication::Installed => Ok(Some(title)),
        file_choice::Publication::Kept => Ok(None),
    }
}

#[tauri::command]
fn install_modrinth_content(
    app: tauri::AppHandle,
    state: tauri::State<'_, LauncherState>,
    instance_id: String,
    project_id: String,
    category: String,
    title: String,
    version: String,
    icon_url: Option<String>,
    reviewed: Option<content_downloads::ReviewedFile>,
) -> Result<content_downloads::QueueSnapshot, String> {
    let config = load_instance(&instance_id)?;
    catalog_category(&category)?;
    if category == "mods" && state.game_running.load(Ordering::SeqCst) {
        return Err("Close Minecraft before installing mods.".into());
    }
    if category == "mods" && !config.loader.eq_ignore_ascii_case("fabric") {
        return Err("Modrinth mod installation currently supports Fabric instances only.".into());
    }
    if !(3..=64).contains(&project_id.len())
        || !project_id
            .chars()
            .all(|character| character.is_ascii_alphanumeric() || matches!(character, '_' | '-'))
    {
        return Err("That Modrinth project ID is invalid.".into());
    }

    let icon_url = icon_url.filter(|value| value.len() <= 2048 && cache::trusted_catalog_artwork_url(value));
    let mut queue = state.content_install_queue.lock().map_err(|_| "The content queue is busy.")?;
    if queue.contains(&instance_id, &project_id, &category) { return Ok(queue.snapshot()); }
    let task = content_downloads::ContentDownload {
        id: uuid::Uuid::new_v4().to_string(),
        instance_id,
        instance_name: config.name,
        project_id,
        reviewed,
        category,
        title: title.chars().take(160).collect(),
        version: version.chars().take(100).collect(),
        icon_url,
        paused: false, state: "queued".into(), message: "Waiting in queue".into(), progress: 0,
        downloaded_bytes: 0, total_bytes: 0, bytes_per_second: 0, completed_at: None, revision: 0,
    };
    let start_worker = !state.content_install_active.load(Ordering::SeqCst);
    if start_worker {
        let mut active = state.launch_active.lock().map_err(|_| "The task manager is busy.")?;
        validate_content_install_activity(&task.category, *active, state.game_running.load(Ordering::SeqCst))?;
        queue.enqueue(task)?;
        *active = true;
        state.content_cancel_requested.store(false, Ordering::SeqCst);
        state.content_install_active.store(true, Ordering::SeqCst);
    } else {
        queue.enqueue(task)?;
    }
    let snapshot = queue.snapshot();
    drop(queue);
    content_downloads::publish(&app, &snapshot);
    if start_worker { start_content_worker(app, &state); }
    Ok(snapshot)
}

#[tauri::command]
fn adjust_content_download(app: tauri::AppHandle, state: tauri::State<'_, LauncherState>, task_id: String, action: String)
    -> Result<content_downloads::QueueSnapshot, String> {
    let mut queue = state.content_install_queue.lock().map_err(|_| "The content queue is busy.")?;
    let start = action == "resume" && !state.content_install_active.load(Ordering::SeqCst);
    let mut active = state.launch_active.lock().map_err(|_| "The task manager is busy.")?;
    if action == "resume" {
        let category = queue.category(&task_id)?;
        let running = state.game_running.load(Ordering::SeqCst);
        validate_content_install_activity(category, start && *active, running)?;
    }
    if queue.adjust(&task_id, &action)? {
        state.content_cancel_requested.store(true, Ordering::SeqCst);
    }
    if start {
        *active = true;
        state.content_cancel_requested.store(false, Ordering::SeqCst);
        state.content_install_active.store(true, Ordering::SeqCst);
    }
    let snapshot = queue.snapshot();
    drop(active);
    drop(queue);
    content_downloads::publish(&app, &snapshot);
    if start { start_content_worker(app, &state); }
    Ok(snapshot)
}

fn start_content_worker(app: tauri::AppHandle, state: &LauncherState) {

    let active = state.launch_active.clone();
    let game_running = state.game_running.clone();
    let cancel = state.content_cancel_requested.clone();
    let install_queue = state.content_install_queue.clone();
    let install_active = state.content_install_active.clone();
    std::thread::spawn(move || loop {
        let next = {
            let mut queue = match install_queue.lock() { Ok(queue) => queue, Err(_) => break };
            let task = queue.begin_next();
            if task.is_none() {
                install_active.store(false, Ordering::SeqCst);
                if let Ok(mut value) = active.lock() { *value = game_running.load(Ordering::SeqCst); }
            }
            task.map(|task| (task, queue.snapshot()))
        };
        let Some((task, snapshot)) = next else { break };
        content_downloads::publish(&app, &snapshot);
        let result = perform_modrinth_content_install(&app, &task, &cancel);
        let (state_name, message) = match result {
            Ok(Some(title)) => ("installed", format!("Installed {title}")),
            Ok(None) => ("kept", "Kept current file".to_owned()),
            Err(error) if error == "__cancelled__" || cancel.load(Ordering::SeqCst) => ("cancelled", format!("{} installation cancelled", task.title)),
            Err(error) => ("error", error),
        };
        if state_name == "installed" { developer_api::publish(developer_api::Event::ContentInstalled); }
        let snapshot = {
            let mut queue = match install_queue.lock() { Ok(queue) => queue, Err(_) => break };
            queue.finish(&task.id, state_name, message);
            // Keep current completes this queue item without reporting a new install or failure.
            if state_name == "kept" { let _ = queue.dismiss(&task.id); }
            // Clear only this task's token while holding the queue lock. A cancellation
            // cannot leak into the next item or discard the remaining queue.
            cancel.store(false, Ordering::SeqCst);
            queue.snapshot()
        };
        content_downloads::publish(&app, &snapshot);
    });
}

fn install_instance_files(app: &tauri::AppHandle, instance_id: &str, config: &InstanceConfig, root: &std::path::Path, cancel: &AtomicBool, start: u8, end: u8) -> Result<String, String> {
    install_instance_files_internal(app, instance_id, config, root, cancel, start, end, false)
}

fn extract_natives_cached(libraries: &[mc_launcher_core::core::version::Library], root: &std::path::Path, version: &str, repair: bool) -> Result<std::path::PathBuf, String> {
    let key = format!("v1:{}:{version}:{}:{}:{}", root.display(), std::env::consts::OS, std::env::consts::ARCH, serde_json::to_string(libraries).map_err(|e| e.to_string())?);
    let destination = mc_launcher_core::install::natives::natives_directory(root, version);
    if !repair {
        if let Some(receipt) = cache::read_json::<launch_cache::Receipt>("launch-natives", &key, None) {
            if receipt.valid() { return Ok(destination); }
        }
    }
    mc_launcher_core::install::natives::extract_natives(libraries, root, version).map_err(|e| e.to_string())?;
    let mut paths = Vec::new();
    for library in libraries {
        if let Some(downloads) = &library.downloads {
            for artifact in downloads.artifact.iter().chain(downloads.classifiers.values()) {
                let path = root.join("libraries").join(&artifact.path);
                if path.is_file() { paths.push(path); }
            }
        }
    }
    if launch_cache::tree(&destination, &mut paths).is_ok() {
        if let Some(receipt) = launch_cache::Receipt::capture(version.into(), paths) {
            let _ = cache::write_json("launch-natives", &key, &receipt);
        }
    }
    Ok(destination)
}

fn fabric_library_checksum(
    client: &reqwest::blocking::Client,
    artifact_url: &str,
    sha512: bool,
) -> Result<String, String> {
    use std::io::Read;

    if !trusted_fabric_artifact_url(artifact_url) {
        return Err("Fabric returned an untrusted library location.".into());
    }
    let mut checksum_url = reqwest::Url::parse(artifact_url).map_err(|error| error.to_string())?;
    let (suffix, length) = if sha512 { ("sha512", 128) } else { ("sha1", 40) };
    checksum_url.set_path(&format!("{}.{suffix}", checksum_url.path()));
    let response = client
        .get(checksum_url)
        .send()
        .map_err(|error| format!("Fabric library checksum lookup failed: {error}"))?;
    if !response.status().is_success()
        || !trusted_fabric_artifact_url(response.url().as_str())
        || response.content_length().is_some_and(|length| length > 256)
    {
        return Err("Fabric returned an invalid library checksum response.".into());
    }
    let mut text = String::new();
    response
        .take(257)
        .read_to_string(&mut text)
        .map_err(|error| error.to_string())?;
    let checksum = text.trim();
    if !valid_pack_digest(checksum, length) || text.len() > 256 {
        return Err("Fabric returned an invalid library checksum.".into());
    }
    Ok(checksum.to_ascii_lowercase())
}

fn fabric_profile_artifacts(
    profile: &serde_json::Value,
    minecraft_version: &str,
    loader_version: &str,
) -> Result<Vec<(String, std::path::PathBuf, String)>, String> {
    let expected_id = format!("fabric-loader-{loader_version}-{minecraft_version}");
    if profile["id"].as_str() != Some(expected_id.as_str())
        || profile["inheritsFrom"].as_str() != Some(minecraft_version)
        || profile["type"].as_str().is_some_and(|kind| kind != "release")
        || profile["mainClass"].as_str()
            != Some("net.fabricmc.loader.impl.launch.knot.KnotClient")
        || profile
            .get("jar")
            .is_some_and(|value| !value.is_null())
        || profile
            .get("minecraftArguments")
            .is_some_and(|value| !value.is_null() && value.as_str() != Some(""))
        || ["downloads", "logging"]
            .iter()
            .any(|field| profile.get(*field).is_some_and(|value| !value.is_null()))
    {
        return Err("Fabric returned an unexpected executable launch profile.".into());
    }
    if let Some(arguments) = profile.get("arguments") {
        let game = arguments["game"]
            .as_array()
            .ok_or("Fabric returned invalid game arguments.")?;
        let jvm = arguments["jvm"]
            .as_array()
            .ok_or("Fabric returned invalid JVM arguments.")?;
        if !game.is_empty()
            || !jvm.iter().all(|argument| {
                matches!(
                    argument.as_str().map(str::trim_end),
                    Some("-XX:+UnlockDiagnosticVMOptions")
                        | Some("-XX:-UseBASE64Intrinsics")
                        | Some("-DFabricMcEmu=net.minecraft.client.main.Main")
                        | Some("-DFabricMcEmu= net.minecraft.client.main.Main")
                )
            })
        {
            return Err("Fabric returned unsupported executable arguments.".into());
        }
    }
    let libraries = profile["libraries"]
        .as_array()
        .filter(|libraries| !libraries.is_empty() && libraries.len() <= 64)
        .ok_or("Fabric did not return any loader libraries.")?;
    let mut artifacts = Vec::with_capacity(libraries.len());
    for library in libraries {
        if library
            .get("downloads")
            .is_some_and(|value| !value.is_null())
            || library
                .get("natives")
                .is_some_and(|value| !value.is_null())
            || library
                .get("extract")
                .is_some_and(|value| !value.is_null())
        {
            return Err("Fabric returned an unsupported library download form.".into());
        }
        let name = library["name"]
            .as_str()
            .filter(|name| {
                !name.is_empty()
                    && name.len() <= 512
                    && name.bytes().all(|byte| {
                        byte.is_ascii_alphanumeric() || matches!(byte, b'.' | b'-' | b'_' | b'+' | b':')
                    })
            })
            .ok_or("Fabric returned an invalid library coordinate.")?;
        let coordinate_parts: Vec<_> = name.split(':').collect();
        let recognized = match coordinate_parts.as_slice() {
            ["net.fabricmc", "fabric-loader", v] => *v == loader_version,
            ["net.fabricmc", "intermediary", v] => *v == minecraft_version,
            ["net.fabricmc", "sponge-mixin" | "tiny-remapper" | "access-widener" | "tiny-mappings-parser", _] => true,
            ["org.ow2.asm", "asm" | "asm-analysis" | "asm-commons" | "asm-tree" | "asm-util" | "asm-all", _] => true,
            _ => false,
        };
        if !recognized { return Err("The Fabric profile requested an unrecognized loader library.".into()); }
        let repository = library["url"]
            .as_str()
            .filter(|repository| trusted_fabric_repository(repository))
            .ok_or("Fabric returned an untrusted library repository.")?;
        let coordinate = mc_launcher_core::core::maven::MavenCoordinate::parse(name)
            .map_err(|error| error.to_string())?;
        let path = coordinate.artifact_path();
        if path.is_absolute()
            || path
                .components()
                .any(|component| !matches!(component, std::path::Component::Normal(_)))
        {
            return Err("Fabric returned an unsafe library path.".into());
        }
        let relative = path.to_string_lossy().replace('\\', "/");
        let url = reqwest::Url::parse(repository)
            .and_then(|base| base.join(&relative))
            .map_err(|error| error.to_string())?;
        if !trusted_fabric_artifact_url(url.as_str()) {
            return Err("Fabric returned an untrusted library location.".into());
        }
        artifacts.push((name.to_owned(), path, url.to_string()));
    }
    Ok(artifacts)
}

fn plan_fabric_profile_downloads(
    profile: &serde_json::Value,
    minecraft_version: &str,
    loader_version: &str,
    minecraft_dir: &std::path::Path,
) -> Result<mc_launcher_core::net::download::DownloadPlan, String> {
    let artifacts = fabric_profile_artifacts(profile, minecraft_version, loader_version)?;
    let client = reqwest::blocking::Client::builder()
        .connect_timeout(std::time::Duration::from_secs(15))
        .timeout(std::time::Duration::from_secs(30))
        .redirect(reqwest::redirect::Policy::none())
        .user_agent("BloomClient/0.1.0 (https://delightproductions.org)")
        .build()
        .map_err(|error| error.to_string())?;
    let mut tasks = Vec::with_capacity(artifacts.len());
    for (label, path, url) in artifacts {
        let checksum = fabric_library_checksum(&client, &url, false)?;
        tasks.push(mc_launcher_core::net::download::DownloadTask {
            url,
            destination: minecraft_dir.join("libraries").join(path),
            checksum: Some(mc_launcher_core::net::download::Checksum::Sha1(checksum)),
            label,
        });
    }
    Ok(mc_launcher_core::net::download::DownloadPlan { tasks })
}

fn install_instance_files_internal(
    app: &tauri::AppHandle,
    instance_id: &str,
    config: &InstanceConfig,
    minecraft_dir: &std::path::Path,
    cancel: &AtomicBool,
    range_start: u8,
    range_end: u8,
    repair: bool,
) -> Result<String, String> {
    let mut prepared_paths = Vec::new();
    let scale =
        |value: u8| range_start + (((range_end - range_start) as u16 * value as u16) / 100) as u8;
    emit_launch(
        app,
        instance_id,
        "installing",
        scale(2),
        "Checking Minecraft version",
    );
    let vanilla = mc_launcher_core::install::client::fetch_vanilla_version(&config.version)
        .map_err(|error| error.to_string())?;
    launch_cache::write_shared_profile(minecraft_dir, &vanilla)?;
    let base_plan =
        mc_launcher_core::install::vanilla::plan_vanilla_downloads(&vanilla, minecraft_dir)
            .map_err(|error| error.to_string())?;
    prepared_paths.extend(base_plan.tasks.iter().map(|task| task.destination.clone()));
    execute_download_plan(
        app,
        instance_id,
        &base_plan,
        cancel,
        scale(4),
        scale(35),
        "Downloading Minecraft libraries",
        false,
    )?;
    if let Some(index) = &vanilla.asset_index {
        let path = mc_launcher_core::install::assets::asset_index_path(minecraft_dir, &index.id);
        let data: mc_launcher_core::install::assets::AssetIndexJson =
            serde_json::from_slice(&std::fs::read(path).map_err(|error| error.to_string())?)
                .map_err(|error| error.to_string())?;
        let assets = mc_launcher_core::install::assets::plan_asset_object_downloads_from_index(
            &data,
            minecraft_dir,
        );
        prepared_paths.extend(assets.tasks.iter().map(|task| task.destination.clone()));
        execute_download_plan(
            app,
            instance_id,
            &assets,
            cancel,
            scale(35),
            scale(88),
            "Loading assets",
            true,
        )?;
    }
    let mut version_id = config.version.clone();
    if config.loader.eq_ignore_ascii_case("fabric") {
        emit_launch(
            app,
            instance_id,
            "installing",
            scale(89),
            "Resolving Fabric Loader",
        );
        let loader_version = fabric_loader::resolve(config)?;
        // Validate the wire profile before VersionJson fills absent maps with empty objects.
        let profile_value: serde_json::Value = mc_launcher_core::net::http::get_json(&format!(
            "https://meta.fabricmc.net/v2/versions/loader/{}/{loader_version}/profile/json", config.version
        )).map_err(|error| error.to_string())?;
        let fabric_plan = plan_fabric_profile_downloads(
            &profile_value,
            &config.version,
            &loader_version,
            minecraft_dir,
        )?;
        let profile: mc_launcher_core::core::version::VersionJson = serde_json::from_value(profile_value)
            .map_err(|error| error.to_string())?;
        version_id = profile
            .id
            .clone()
            .ok_or("Fabric did not return a launch profile ID.")?;
        launch_cache::write_shared_profile(minecraft_dir, &profile)?;
        let launcher = mc_launcher_core::launcher::Launcher::new(minecraft_dir);
        let merged = launcher
            .load_version(&version_id)
            .map_err(|error| error.to_string())?;
        let mut loader_plan =
            mc_launcher_core::install::vanilla::plan_vanilla_downloads(&merged, minecraft_dir)
                .map_err(|error| error.to_string())?;
        loader_plan.tasks.extend(fabric_plan.tasks);
        prepared_paths.extend(loader_plan.tasks.iter().map(|task| task.destination.clone()));
        execute_download_plan(
            app,
            instance_id,
            &loader_plan,
            cancel,
            scale(89),
            scale(94),
            "Installing Fabric Loader",
            false,
        )?;
        extract_natives_cached(&merged.libraries, minecraft_dir, &version_id, repair)
        .map_err(|error| error.to_string())?;
        if config.featured_pack.is_none() && !workspace_install::updates::is_follow(&config.id) {
            emit_launch(
                app,
                instance_id,
                "installing",
                scale(94),
                "Installing Fabric API",
            );
            ensure_fabric_api(config)?;
        }
        if let Err(error) = fabric_loader::remember(app, config, &loader_version) {
            emit_game_log(app, instance_id, "launcher", error);
        }
    } else {
        extract_natives_cached(&vanilla.libraries, minecraft_dir, &version_id, repair)
        .map_err(|error| error.to_string())?;
    }
    cosmetics::reconcile_for_task(app, config, cancel)?;
    prepared_paths.push(minecraft_dir.join("versions").join(&config.version).join(format!("{}.json", config.version)));
    prepared_paths.push(minecraft_dir.join("versions").join(&version_id).join(format!("{version_id}.json")));
    let natives = mc_launcher_core::install::natives::natives_directory(minecraft_dir, &version_id);
    let mut tracked = launch_cache::tree(&natives, &mut prepared_paths).is_ok();
    let mods = std::path::Path::new(&config.directory).join("mods");
    if mods.exists() { tracked &= launch_cache::tree(&mods, &mut prepared_paths).is_ok(); }
    if tracked && launch_cache::reusable(config) {
        if let Some(receipt) = launch_cache::Receipt::capture(version_id.clone(), prepared_paths) {
            let _ = cache::write_json("launch-installations", &launch_cache::key(config, minecraft_dir), &receipt);
        }
    }
    Ok(version_id)
}

fn prepare_instance_files(app: &tauri::AppHandle, instance_id: &str, config: &InstanceConfig, root: &std::path::Path, cancel: &AtomicBool, start: u8, end: u8) -> Result<String, String> {
    if cancel.load(Ordering::SeqCst) { return Err("__cancelled__".into()); }
    if launch_cache::reusable(config) {
        if let Some(receipt) = cache::read_json::<launch_cache::Receipt>("launch-installations", &launch_cache::key(config, root), None) {
            if receipt.valid() {
                cosmetics::reconcile_for_task(app, config, cancel)?;
                emit_launch(app, instance_id, "installing", end, "Using verified Minecraft installation");
                return Ok(receipt.version_id);
            }
        }
    }
    install_instance_files(app, instance_id, config, root, cancel, start, end)
}

fn java_selection_key(config: &InstanceConfig, required: u32) -> String {
    if config.featured_pack.is_some() {
        return format!("featured-java-v2:{required}:{}:{}", config.java, std::env::consts::ARCH);
    }
    format!("java-v2:{required}:{}:{}", config.java, std::env::consts::ARCH)
}
fn cached_selected_java(config: &InstanceConfig, required: u32) -> Option<std::path::PathBuf> {
    let receipt = cache::read_json::<launch_cache::Receipt>("launch-java", &java_selection_key(config, required), None)?;
    receipt.valid().then(|| receipt.version_id.into())
}
fn selected_java(app: &tauri::AppHandle, instance_id: &str, config: &InstanceConfig, required: u32, cancel: &AtomicBool) -> Result<std::path::PathBuf, String> {
    if cancel.load(Ordering::SeqCst) { return Err("__cancelled__".into()); }
    let key = java_selection_key(config, required);
    if let Some(path) = cached_selected_java(config, required) { return Ok(path); }
    let path = selected_java_uncached(app, instance_id, config, required, cancel)?;
    let mut files = vec![path.clone()];
    let jvm = platform::java_library_stamp(&path);
    if jvm.is_file() { files.push(jvm); }
    if let Some(receipt) = launch_cache::Receipt::capture(path.to_string_lossy().into_owned(), files) {
        let _ = cache::write_json("launch-java", &key, &receipt);
    }
    Ok(path)
}

fn selected_java_uncached(
    app: &tauri::AppHandle,
    instance_id: &str,
    config: &InstanceConfig,
    required: u32,
    cancel: &AtomicBool,
) -> Result<std::path::PathBuf, String> {
    if !config.java.to_ascii_lowercase().starts_with("automatic") && !config.java.trim().is_empty()
    {
        let configured_path = config
            .java
            .rsplit_once(" — ")
            .map(|(_, path)| path)
            .unwrap_or(&config.java);
        let found = java_major(configured_path)
            .ok_or("The Java runtime selected for this instance cannot be used.")?;
        if config.featured_pack.is_some() && found != required {
            return Err(format!("This Delightfully Optimized release requires Java {required}. Select Automatic to use the tested major version."));
        }
        if found < required {
            return Err(format!("Minecraft {} needs Java {required} or newer, but this instance is set to Java {found}.", config.version));
        }
        let path = std::path::PathBuf::from(configured_path);
        if !platform::java_matches_host(&path) { return Err("Choose a Java runtime matching this Mac’s architecture, or select Automatic.".into()); }
        return Ok(platform::launch_java(path));
    }
    if let Some(java) = detect_java_installations_blocking()
        .into_iter()
        .filter(|java| java.usable && if config.featured_pack.is_some() {
            java.major_version == Some(required)
        } else { java.major_version.unwrap_or(0) >= required })
        .min_by_key(|java| {
            (
                java.major_version.unwrap_or(u32::MAX) != required,
                java.major_version.unwrap_or(u32::MAX),
            )
        })
    {
        let path = std::path::PathBuf::from(java.path);
        if !platform::java_matches_host(&path) { return Err("Choose a Java runtime matching this Mac’s architecture, or select Automatic.".into()); }
        return Ok(platform::launch_java(path));
    }
    download_managed_java(app, instance_id, required, cancel)
}

async fn play_turn(state: &LauncherState) -> Result<tokio::sync::MutexGuard<'_, ()>, String> {
    let turn = state.launch_queue.lock().await;
    if state.game_running.load(Ordering::SeqCst) {
        return Err("Close Minecraft before starting another instance.".into());
    }
    if *state.launch_active.lock().map_err(|_| "The launcher is busy. Try again.")? {
        return Err("Something is already downloading or running. Please wait.".into());
    }
    Ok(turn)
}

#[tauri::command]
async fn launch_minecraft(
    app: tauri::AppHandle,
    state: tauri::State<'_, LauncherState>,
    instance_id: String,
    download_workers: u8,
    debug_logging: bool,
    portal_target: Option<portal::Target>,
) -> Result<(), String> {
    launch_checked(app,state,instance_id,download_workers,debug_logging,portal_target,None).await
}

async fn launch_checked(
    app: tauri::AppHandle,
    state: tauri::State<'_, LauncherState>,
    instance_id: String,
    download_workers: u8,
    debug_logging: bool,
    portal_target: Option<portal::Target>,
    permit:Option<developer_api::actions::Permit>,
) -> Result<(), String> {
    let launch_started = std::time::Instant::now();
    let launch_generation = account_generation();
    if !matches!(download_workers, 1 | 3 | 5) {
        return Err("Download workers must be 1, 3, or 5.".into());
    }
    DOWNLOAD_WORKERS.store(download_workers as usize, Ordering::Relaxed);
    // Take the turn before acquiring shared pack leases. Recheck real activity
    // under launch_active below because a download can start during preflight.
    let turn = play_turn(&state).await?;
    let follow_lease = if workspace_install::updates::is_follow(&instance_id) {
        let id = instance_id.clone();
        tauri::async_runtime::spawn_blocking(move || workspace_install::updates::before_play(&id))
            .await.map_err(|_| "The shared pack check stopped unexpectedly.")??
    } else { None };
    let initial_config = load_instance(&instance_id)?;
    if let Some(p)=permit.as_ref(){
        automations::developer_launch_check(p,&initial_config)?;
    }
    if let Some(target) = &portal_target {
        if !list_instances_blocking()?.iter().any(|instance| instance.id == instance_id) {
            return Err("This instance is no longer available in Portal.".into());
        }
        portal::validate_target(&initial_config, target)?;
    }
    {
        let mut active = state
            .launch_active
            .lock()
            .map_err(|_| "The launcher is busy. Try again.")?;
        if *active {
            return Err("Something is already downloading or running. Please wait.".into());
        }
        if automations::CAPTURING.load(Ordering::Acquire) {
            return Err("A verified world copy is in progress. Wait or cancel it in Automations.".into());
        }
        pack_compatibility::dependencies::maintenance::restore_before_play(&initial_config)?;
        if state.game_running.load(Ordering::SeqCst) {
            return Err("Close Minecraft before starting another instance.".into());
        }
        *active = true;
    }
    drop(turn);
    state.cancel_requested.store(false, Ordering::SeqCst);
    let in_memory_session = {
        state.session.lock().map_err(|_| "Unable to read the Minecraft sign-in session.")?.clone()
    };
    let stored_session = in_memory_session.or_else(saved_session)
        .ok_or_else(|| {
            if let Ok(mut active) = state.launch_active.lock() {
                *active = false;
            }
            "Sign in with Microsoft before launching Minecraft.".to_string()
        })?;
    if let Some(p)=permit.as_ref(){
        if !microsoft_auth::same_uuid(&p.player,&stored_session.uuid) || p.check().is_err(){
            if let Ok(mut active)=state.launch_active.lock(){*active=false}
            return Err("Account or access changed.".into());
        }
    }
    let session_store = state.session.clone();
    let authentication_id = instance_id.clone();
    let authentication_error = Arc::new(Mutex::new(None::<String>));
    let authentication_error_for_task = authentication_error.clone();
    let authentication_cancel = state.cancel_requested.clone();
    let mut authentication = launch_cache::AbortTask(tauri::async_runtime::spawn(async move {
        let outcome = async {
        let auth_started = std::time::Instant::now();
        let session = launch_session(&stored_session).await?;
        if session.access_token != stored_session.access_token || session.username != stored_session.username || session.expires_at != stored_session.expires_at {
            let to_save = session.clone();
            tauri::async_runtime::spawn_blocking(move || save_account_session(&to_save, false)).await.map_err(|_| "Secure account storage stopped unexpectedly.")??;
        }
        let session = {
            let _lock = ACCOUNT_STORAGE_LOCK.lock().map_err(|_| "Secure account storage is unavailable.")?;
            let selected = read_account_store_checked()?.active_id;
            if selected.as_deref() != Some(session.uuid.as_str()) { return Err("The selected account changed during launch. Start the game again with your selected account.".into()); }
            let current = account_credentials::load(&account_credentials::Keyring, &session.uuid)?.ok_or("The account was removed during launch.")?;
            if current.access_token != session.access_token { return Err("The account reconnected during launch. Start the game again.".into()); }
            *session_store.lock().map_err(|_| "Unable to update the active account.")? = Some(current.clone());
            current
        };
        let auth_ms = auth_started.elapsed().as_millis();
        let cosmetics_started = std::time::Instant::now();
        let cosmetic_session = session.clone();
        let token = tauri::async_runtime::spawn_blocking(move || {
            load_instance(&authentication_id).ok().and_then(|config| cosmetics::prepare_session(&config, &cosmetic_session))
        }).await.map_err(|_| "Cosmetics preparation stopped unexpectedly.")?;
        Ok::<_, String>((session, token, auth_ms, cosmetics_started.elapsed().as_millis()))
        }.await;
        if let Err(error) = &outcome {
            if let Ok(mut saved) = authentication_error_for_task.lock() { *saved = Some(error.clone()); }
            authentication_cancel.store(true, Ordering::SeqCst);
        }
        outcome
    }));
    let active = Arc::new(state.launch_active.clone());
    let cancel_requested = state.cancel_requested.clone();
    let game_running = state.game_running.clone();
    let content_active = state.content_install_active.clone();
    emit_launch(&app, &instance_id, "launching", 0, "Preparing Minecraft launch");
    std::thread::spawn(move || {
        let follow_game = follow_lease;
        let preparation_started = std::time::Instant::now();
        let config = match load_instance(&instance_id) {
            Ok(config) => config,
            Err(error) => {
                emit_launch(&app, &instance_id, "error", 0, error);
                if let Ok(mut value) = active.lock() {
                    *value = false;
                }
                return;
            }
        };
        let presence = app.state::<discord_presence::Presence>();
        let discord_game = presence.launch(&config.version);
        if let Err(error) = featured_packs::before_play(&config) {
            emit_launch(&app, &instance_id, "error", 0, error);
            if let Ok(mut value) = active.lock() { *value = false; }
            return;
        }
        if let Err(error) = instance_packs::detach_legacy_packs(std::path::Path::new(&config.directory)) {
            emit_launch(
                &app,
                &instance_id,
                "error",
                0,
                error,
            );
            if let Ok(mut value) = active.lock() {
                *value = false;
            }
            return;
        }
        emit_launch(
            &app,
            &instance_id,
            "installing",
            2,
            "Preparing Minecraft files",
        );
        let shared_minecraft = match bloom_data_dir() {
            Ok(path) => path.join("minecraft"),
            Err(error) => {
                emit_launch(&app, &instance_id, "error", 0, error);
                if let Ok(mut value) = active.lock() {
                    *value = false;
                }
                return;
            }
        };
        let launcher = mc_launcher_core::launcher::Launcher::new(&shared_minecraft);
        let known_java = launcher.load_version(&config.version).ok().and_then(|version| version.java_version).and_then(|java| cached_selected_java(&config, java.major_version.max(8) as u32));
        let java_discovery = if known_java.is_none() { Some(std::thread::spawn(detect_java_installations_blocking)) } else { None };
        let installed_version = match prepare_instance_files(
            &app,
            &instance_id,
            &config,
            &shared_minecraft,
            &cancel_requested,
            0,
            88,
        ) {
            Ok(version) => version,
            Err(error) if error == "__cancelled__" => {
                if let Some(error) = authentication_error.lock().ok().and_then(|error| error.clone()) {
                    emit_launch(&app, &instance_id, "error", 0, format!("The selected Microsoft account needs to reconnect: {error}"));
                } else {
                    emit_launch(&app, &instance_id, "cancelled", 0, "Launch cancelled");
                }
                if let Ok(mut value) = active.lock() {
                    *value = false;
                }
                return;
            }
            Err(error) => {
                emit_launch(
                    &app,
                    &instance_id,
                    "error",
                    0,
                    format!("Minecraft installation failed: {error}"),
                );
                if let Ok(mut value) = active.lock() {
                    *value = false;
                }
                return;
            }
        };
        emit_game_log(&app, &instance_id, "launcher", format!("Launch timing: file preparation {} ms", preparation_started.elapsed().as_millis()));
        let mut ended = None;
        let result = (|| -> Result<(), String> {
            let (session, cosmetic_token, auth_ms, cosmetics_ms) = loop {
                if cancel_requested.load(Ordering::SeqCst) {
                    if let Some(error) = authentication_error.lock().ok().and_then(|error| error.clone()) { return Err(format!("The selected Microsoft account needs to reconnect: {error}")); }
                    return Err("__cancelled__".into());
                }
                if let Ok(result) = tauri::async_runtime::block_on(async { tokio::time::timeout(std::time::Duration::from_millis(100), &mut authentication.0).await }) {
                    break result.map_err(|_| "Account preparation stopped unexpectedly.".to_string())??;
                }
            };
            emit_game_log(&app, &instance_id, "launcher", format!("Launch timing: account {auth_ms} ms; cosmetics {cosmetics_ms} ms (parallel with files)"));
            if cancel_requested.load(Ordering::SeqCst) { return Err("Minecraft launch was cancelled.".into()); }
            let discovery_wait = std::time::Instant::now();
            if let Some(discovery) = java_discovery { let _ = discovery.join(); }
            emit_game_log(&app, &instance_id, "launcher", format!("Launch timing: Java discovery wait {} ms", discovery_wait.elapsed().as_millis()));
            let java_started = std::time::Instant::now();
            let mut version = launcher
                .load_version(&installed_version)
                .map_err(|error| format!("Minecraft metadata could not be loaded: {error}"))?;
            if config.loader.eq_ignore_ascii_case("fabric") {
                launch_failure::prefer_loader_libraries(&mut version.libraries);
            }
            let required_java = version
                .java_version
                .as_ref()
                .map(|value| value.major_version.max(8) as u32)
                .unwrap_or(8);
            let java = selected_java(
                &app,
                &instance_id,
                &config,
                required_java,
                &cancel_requested,
            )?;
            emit_launch(
                &app,
                &instance_id,
                "launching",
                97,
                format!("Launching with Java {required_java}"),
            );
            let account = mc_launcher_core::account::Account::Microsoft {
                username: session.username.clone(),
                uuid: session.uuid.clone(),
                access_token: session.access_token.clone(),
            };
            let options = mc_launcher_core::command::builder::LaunchOptions {
                account,
                java_executable: Some(java),
                game_directory: Some(config.directory.clone().into()),
                launcher_name: "Delight Client".into(),
                launcher_version: env!("CARGO_PKG_VERSION").into(),
                custom_resolution: if config.custom_resolution {
                    Some((1280, 720))
                } else {
                    None
                },
                ..Default::default()
            };
            let command = launcher
                .build_launch_command_from_version(&version, options)
                .map_err(|error| format!("Minecraft launch command could not be built: {error}"))?;
            let main_index = command
                .args
                .iter()
                .position(|arg| version.main_class.as_deref() == Some(arg.as_str()))
                .ok_or("Minecraft launch metadata did not include a main class.")?;
            let mut args = command.args;
            featured_packs::append_graphics_backend(&config, &mut args);
            let quick_play = portal::supports_quick_play(&version);
            if let Some(target) = &portal_target {
                if !quick_play { return Err("This Minecraft version does not support direct play. Open the instance to play normally.".into()); }
                portal::validate_target(&config, target)?;
                portal::append_target(&mut args, target);
            }
            let mut portal_tracker = quick_play.then(|| portal::JoinTracker::new(&config.directory));
            if let Some(tracker) = &portal_tracker { tracker.append_args(&mut args); }
            args.insert(main_index, format!("-Xmx{}M", config.memory));
            args.splice(main_index..main_index, parse_jvm_arguments(&config.jvm_arguments));
            if let Some(path) = cosmetics::animation_path(&config)? {
                let property = "-Dfabric.addMods=";
                if let Some(existing) = args.iter_mut().rev().find(|arg| arg.starts_with(property)) {
                    let mut paths: Vec<_> = std::env::split_paths(&existing[property.len()..]).collect();
                    paths.push(path);
                    let joined = std::env::join_paths(paths).map_err(|_| "Invalid Fabric library paths.")?;
                    *existing = format!("{property}{}", joined.to_string_lossy());
                } else {
                    args.insert(main_index, format!("{property}{}", path.display()));
                }
            }
            let mut process = command_without_console(command.executable);
            let child_identity = follow_game.as_ref().map(|guard| guard.prepare(&process)).transpose()?;
            if let Some(identity) = &child_identity {
                args.insert(main_index, identity.argument());
            }
            process
                .args(args)
                .current_dir(command.working_dir)
                .envs(command.env)
                .stdout(std::process::Stdio::piped())
                .stderr(std::process::Stdio::piped());
            process.stdin(match child_identity.as_ref() {
                Some(identity) => identity.stdin()?,
                None => std::process::Stdio::null(),
            });
            cosmetics::attach_session(&mut process, &config, &session, &cosmetic_token);
            emit_game_log(&app, &instance_id, "launcher", format!("Launch timing: Java selection and command {} ms", java_started.elapsed().as_millis()));
            // File and Java preparation can outlive authentication. Serialize
            // the final identity check and process creation with account writes.
            let mut child = {
                let _lock = ACCOUNT_STORAGE_LOCK.lock().map_err(|_| "Secure account storage is unavailable.")?;
                let selected = read_account_store_checked()?.active_id;
                let current = account_credentials::load(&account_credentials::Keyring, &session.uuid)?;
                spawn_for_selected_account(launch_generation, &session, selected.as_deref(), current.as_ref(), || {
                    process.spawn().map_err(|error| format!("Minecraft could not start: {error}"))
                })?
            };
            if let Some(identity) = &child_identity {
                if let Err(error) = identity.record_child(child.id()) {
                    // The pre-spawn marker remains valid if the launcher stops here.
                    let _ = child.kill();
                    let _ = child.wait();
                    return Err(error);
                }
            }
            game_running.store(true, Ordering::SeqCst);
            developer_api::publish(developer_api::Event::GameStarted);
            let mut automation_session = automations::Session::start(&app, &session.uuid, &instance_id);
            let _ = app.emit("minecraft-process-state", true);
            emit_game_log(&app, &instance_id, "launcher", format!("Launch timing: Play to process {} ms", launch_started.elapsed().as_millis()));
            emit_launch(
                &app,
                &instance_id,
                "launching",
                96,
                "Starting Minecraft process",
            );
            let (log_sender, log_receiver) = std::sync::mpsc::channel::<(String, String)>();
            if let Some(stdout) = child.stdout.take() {
                let sender = log_sender.clone();
                std::thread::spawn(move || {
                    use std::io::BufRead;
                    for line in std::io::BufReader::new(stdout)
                        .lines()
                        .map_while(Result::ok)
                    {
                        let _ = sender.send(("stdout".into(), line));
                    }
                });
            }
            if let Some(stderr) = child.stderr.take() {
                let sender = log_sender.clone();
                std::thread::spawn(move || {
                    use std::io::BufRead;
                    for line in std::io::BufReader::new(stderr)
                        .lines()
                        .map_while(Result::ok)
                    {
                        let _ = sender.send(("stderr".into(), line));
                    }
                });
            }
            drop(log_sender);
            let mut diagnosis = launch_failure::Diagnosis::default();
            let mut ready = false;
            let mut portal_poll = std::time::Instant::now();
            let mut portal_error_reported = false;
            loop {
                if let Some(s) = &mut automation_session { s.tick(&app); }
                if portal_poll.elapsed() >= std::time::Duration::from_secs(1) {
                    if let Some(tracker) = &mut portal_tracker {
                        match tracker.observe(&config) {
                            Ok(true) => {
                                match tracker.latest_kind() {
                                    Some(portal::Kind::World) => discord_game.mode("Playing Singleplayer"),
                                    Some(portal::Kind::Server) => discord_game.mode("Playing Multiplayer"),
                                    None => {}
                                }
                                let _ = app.emit("portal-changed", ());
                            },
                            Err(error) if !portal_error_reported => {
                                emit_game_log(&app, &instance_id, "launcher", format!("Portal history could not be saved: {error}"));
                                portal_error_reported = true;
                            },
                            _ => {},
                        }
                    }
                    portal_poll = std::time::Instant::now();
                }
                if cancel_requested.load(Ordering::SeqCst) {
                    let _ = child.kill();
                    return Err("__cancelled__".into());
                }
                while let Ok((stream, line)) = log_receiver.try_recv() {
                    let line = microsoft_auth::redact_game_credentials(&line, &session);
                    if stream == "stdout" { discord_game.log(&line); }
                    diagnosis.observe(&line);
                    if debug_logging
                        || stream == "stderr"
                        || line.contains("WARN")
                        || line.contains("ERROR")
                        || line.contains("Caused by:")
                        || line.trim_start().starts_with("- Mod ")
                        || line.contains("Loading ")
                        || line.contains("OpenAL")
                        || line.contains("Created:")
                    {
                        emit_game_log(&app, &instance_id, &stream, line.clone());
                    }
                    if !ready && line.contains("Loading ") && line.contains(" mods") {
                        emit_launch(&app, &instance_id, "launching", 97, "Loading Fabric mods");
                    } else if !ready && (line.contains("Backend library") || line.contains("LWJGL Version")) {
                        emit_launch(
                            &app,
                            &instance_id,
                            "launching",
                            98,
                            "Initializing game renderer",
                        );
                    } else if !ready && line.contains("Reloading ResourceManager") {
                        emit_launch(
                            &app,
                            &instance_id,
                            "launching",
                            99,
                            "Loading game resources",
                        );
                    }
                    if !ready
                        && (line.contains("OpenAL initialized")
                            || line.contains("Sound engine started")
                            || line.contains("Created:"))
                    {
                        ready = true;
                        if let Some(s) = &automation_session { s.ready(&app); }
                        discord_game.ready();
                        emit_game_log(&app, &instance_id, "launcher", format!("Launch timing: Play to game-ready signal {} ms", launch_started.elapsed().as_millis()));
                        emit_launch(&app, &instance_id, "running", 100, "Minecraft is ready");
                    }
                }
                if let Some(status) = child.try_wait().map_err(|error| error.to_string())? {
                    developer_api::publish(if status.success() { developer_api::Event::GameClosed }
                        else if ready { developer_api::Event::GameCrashed } else { developer_api::Event::LaunchFailed });
                    ended = automation_session.take().map(|s| (s, status.success(), ready));
                    if let Some(tracker) = &mut portal_tracker {
                        if matches!(tracker.observe(&config), Ok(true)) { let _ = app.emit("portal-changed", ()); }
                    }
                    if !status.success() {
                        // The reader threads may still be delivering the final exception.
                        // A descendant can inherit the pipe, so bound the entire drain.
                        let deadline = std::time::Instant::now() + std::time::Duration::from_millis(250);
                        while let Some(left) = deadline.checked_duration_since(std::time::Instant::now()) {
                            let Ok((stream, raw)) = log_receiver.recv_timeout(left) else { break };
                            let line = microsoft_auth::redact_game_credentials(&raw, &session);
                            diagnosis.observe(&line);
                            emit_game_log(&app, &instance_id, &stream, line);
                        }
                        return Err(diagnosis.message(ready, status.code()));
                    }
                    break;
                }
                std::thread::sleep(std::time::Duration::from_millis(75));
            }
            Ok(())
        })();
        drop(discord_game);
        match result {
            Err(error) if error == "__cancelled__" => emit_launch(&app, &instance_id, "cancelled", 0, "Launch cancelled"),
            Ok(()) => emit_launch(&app, &instance_id, "idle", 0, "Minecraft closed"),
            Err(error) => emit_launch(&app, &instance_id, "error", 0, error),
        }
        if let Ok(mut value) = active.lock() {
            game_running.store(false, Ordering::SeqCst);
            *value = content_active.load(Ordering::SeqCst);
        }
        let _ = app.emit("minecraft-process-state", false);
        if let Some((s, success, ready)) = ended { s.finish(&app, success, ready); }
    });
    Ok(())
}

#[tauri::command]
fn choose_game_directory() -> Result<Option<String>, String> {
    let Some(path) = rfd::FileDialog::new().pick_folder() else {
        return Ok(None);
    };
    let path = instance_ownership::approve_selected_root(&path)?;
    Ok(Some(path.to_string_lossy().into_owned()))
}

#[tauri::command]
fn exit_application(app: tauri::AppHandle) {
    app.exit(0);
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    #[cfg(windows)]
    if account_purge::handle_startup() { return; }
    let builder = tauri::Builder::default();
    #[cfg(all(desktop, not(feature = "local-cosmetics-test")))]
    let builder = builder.plugin(tauri_plugin_single_instance::init(|app, _, _| {
        player_links::show_main_window(app);
    }));
    #[cfg(desktop)]
    let builder = builder.plugin(tauri_plugin_deep_link::init());
    let builder = builder
        .manage(player_links::PendingLinks::default())
        .manage(launcher_connection::Pairing::default())
        .manage(LauncherState::default())
        .manage(discord_presence::Presence::default())
        .manage(now_playing::NowPlayingState::default())
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_process::init());
    // Development binaries must never download or install production updates.
    #[cfg(not(debug_assertions))]
    let builder = builder.plugin(tauri_plugin_updater::Builder::new().build());
    let context = tauri::generate_context!();
    // A separately launched development profile must receive its own links.
    #[cfg(debug_assertions)]
    let context = {
        let mut context = context;
        if let Some(profile) = std::env::var_os("BLOOM_DEV_DATA_DIR") {
            use sha2::{Digest, Sha256};
            let hash = format!("{:x}", Sha256::digest(profile.as_encoded_bytes()));
            context.config_mut().identifier.push_str(&format!(".preview-{}", &hash[..16]));
        }
        context
    };
    builder
        .manage(social::reports::ReportDrop::default())
        .on_window_event(social::reports::remember_drop)
        .setup(|app| {
            // Keep the launcher on its bundled entry page. Explicit external actions use the opener.
            let main = tauri::WebviewWindowBuilder::from_config(app, &app.config().app.windows[0])?
                .on_web_resource_request(client_mode::resource)
                .on_navigation(|url| {
                    let bundled = matches!((url.scheme(), url.host_str()),
                        ("tauri", Some("localhost")) | ("http" | "https", Some("tauri.localhost")))
                        && url.port().is_none();
                    (bundled || cfg!(debug_assertions) && url.origin().ascii_serialization() == "http://localhost:1420")
                        && matches!(url.path(), "/" | "/index.html")
                })
                .on_new_window(|_, _| tauri::webview::NewWindowResponse::Deny)
                .build()?;
            #[cfg(windows)]
            main.with_webview(|view| unsafe {
                use windows_core::Interface;
                use webview2_com::Microsoft::Web::WebView2::Win32::ICoreWebView2Settings3;
                if let Ok(settings) = view.controller().CoreWebView2().and_then(|core| core.Settings()) {
                    let _ = settings.SetAreDefaultContextMenusEnabled(false);
                    let _ = settings.SetAreDevToolsEnabled(false);
                    if let Ok(extra) = settings.cast::<ICoreWebView2Settings3>() {
                        let _ = extra.SetAreBrowserAcceleratorKeysEnabled(false);
                    }
                }
            })?;
            #[cfg(not(windows))]
            let _ = main;

            #[cfg(windows)]
            character_preview_window::listen(app.handle());
            #[cfg(desktop)]
            player_links::listen(app.handle())?;
            use tauri::{
                menu::{Menu, MenuItem},
                tray::TrayIconBuilder,
            };
            let show = MenuItem::with_id(app, "show", "Show Delight Launcher", true, None::<&str>)?;
            let quit = MenuItem::with_id(app, "quit", "Quit Delight Launcher", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&show, &quit])?;
            let mut tray = TrayIconBuilder::new()
                .menu(&menu)
                .show_menu_on_left_click(true);
            if let Some(icon) = app.default_window_icon() {
                tray = tray.icon(icon.clone());
            }
            tray.on_menu_event(|app, event| match event.id.as_ref() {
                "show" => {
                    if let Some(window) = app.get_webview_window("main") {
                        let _ = window.show();
                        let _ = window.set_focus();
                    }
                }
                "quit" => app.exit(0),
                _ => {}
            })
            .build(app)?;
            Ok(())
        })
        .invoke_handler(social::partner::restrict_commands(tauri::generate_handler![
            client_mode::client_mode_update, client_mode::client_mode_ready, client_mode::client_mode_install, client_mode::client_mode_control,
            automations::automation,
            automations::bridge::automation_signal,
            developer_api::developer_api,
            developer_api::playground::developer_playground,
            developer_api::actions::developer_decide,
            launcher_connection::launcher_connection,
            social::partner::partner_session,
            social::partner::character_preview_minimized,
            social::partner::studio_window_action,
            social::partner::open_partner_studio,
            social::partner::close_inactive_partner_windows,
            social::partner::partner_request,
            eyedropper::capture_picker_view,
            greet,
            account_purge::purge_client,
            account_purge::cancel_client_purge,
            screenshots::list_screenshots,
            screenshots::screenshot_action,
            screenshots::save_screenshot_comparison,
            get_backend_status,
            cache::get_client_cache_status,
            storage_usage::get_storage_usage,
            storage_usage::clean_reviewed_storage,
            cache::choose_client_cache_directory,
            cache::save_client_cache_settings,
            cache::clear_client_cache,
            cache::get_cached_thumbnail,
            cache::save_cached_thumbnail,
            cache::get_cached_catalog_artwork,
            cache::load_catalog_artwork,
            cache::get_cloak_artwork,
            cosmetics::cosmetics_request,
            cosmetics::get_hat_preferences,
            cosmetics::set_hat_preference,
            cosmetics::get_cosmetics_preferences,
            cosmetics::set_cosmetics_preferences,
            cosmetics::reconcile_cosmetics,
            file_choice::pending_file_choices,
            file_choice::resolve_file_choice,
            search_modrinth_content,
            catalog_filters::get_catalog_filter_choices,
            get_modrinth_project_details,
            list_modrinth_modpack_releases,
            request_microsoft_device_code,
            copy_text_to_clipboard,
            complete_microsoft_login,
            cancel_microsoft_login,
            detect_java_installations,
            list_managed_java_runtimes,
            remove_managed_java_runtime,
            get_minecraft_releases,
            save_instance,
            create_alula_instance,
            list_instances,
            portal::list_portal,
            portal::change_portal,
            instance_folders::list_instance_folders,
            instance_folders::change_instance_folder,
            duplicate_instance,
            instance_actions::rename_instance,
            instance_actions::export_instance,
            delete_instance,
            list_instance_content,
            get_cached_instance_content,
            pack_artwork::get_pack_artwork,
            pack_artwork::get_project_artwork,
            content_transfer::preview_content_transfer,
            content_transfer::copy_instance_content,
            toggle_instance_content,
            delete_instance_content,
            set_instance_icon,
            update_instance_settings,
            fabric_loader::list_instance_fabric_loaders,
            open_instance_folder,
            import_instance_mod_files,
            import_instance_content_files,
            open_game_folder,
            choose_fabric_modpack_file,
            import_fabric_modpack,
            import_modrinth_modpack,
            featured_packs::import_featured_modpack,
            featured_packs::featured_renderer_observation,
            modpack_sharing::create_modpack_share,
            pack_compatibility::check_pack_compatibility,
            pack_compatibility::preview_pack_publication,
            pack_compatibility::resolve_pack_mod_conflict,
            pack_compatibility::dependencies::review_pack_dependencies,
            pack_compatibility::dependencies::apply_pack_dependencies,
            pack_compatibility::dependencies::maintenance::check_mod_maintenance,
            pack_compatibility::dependencies::maintenance::update_instance_mods,
            pack_compatibility::dependencies::maintenance::minecraft_update::preview_minecraft_mod_update,
            pack_compatibility::dependencies::maintenance::minecraft_update::apply_minecraft_mod_update,
            pack_compatibility::dependencies::maintenance::minecraft_update::get_minecraft_mod_recovery,
            pack_compatibility::dependencies::maintenance::minecraft_update::open_minecraft_mod_recovery,
            pack_compatibility::dependencies::maintenance::minecraft_update::restore_minecraft_mod_update,
            client_notice::get_client_notice,
            notifications::get_notifications,
            discord_presence::configure_discord_presence,
            now_playing::start_now_playing,
            now_playing::stop_now_playing,
            now_playing::control_now_playing,
            now_playing::get_now_playing_volume,
            now_playing::set_now_playing_volume,
            notifications::mark_notifications_read,
            notifications::observe_launcher_notification,
            notifications::observe_followed_notification,
            workspace_publication::get_workspace_publication,
            workspace_publication::access::workspace_manage_access,
            workspace_publication::access::workspace_invitation,
            workspace_publication::access::get_workspace_collaboration,
            workspace_publication::access::workspace_can_edit,
            workspace_publication::access::create_workspace_working_copy,
            workspace_publication::drafts::get_workspace_drafts,
            workspace_publication::drafts::get_workspace_draft,
            workspace_publication::drafts::save_workspace_draft,
            workspace_publication::drafts::change_workspace_draft,
            workspace_publication::get_pack_publisher,
            workspace_publication::publish_workspace_release,
            workspace_publication::restore::restore_workspace_release,
            player_links::take_workspace_player_links,
            published_partners::published_partners,
            workspace_player::preview_player_pack,
            workspace_install::install_followed_pack,
            workspace_install::get_followed_pack,
            workspace_player::get_workspace_release,
            workspace_publication::get_workspace_release_history,
            workspace_install::updates::check_followed_pack_update,
            workspace_install::updates::update_followed_pack,
            workspace_install::updates::recovery::repair_followed_pack,
            modpack_sharing::import_modpack_share,
            modpack_sharing::git::github_packs,
            modpack_sharing::create_pack_channel,
            modpack_sharing::create_pack_editor_invite,
            modpack_sharing::create_pack_access_invite,
            modpack_sharing::import_pack_channel,
            modpack_sharing::join_pack_as_editor,
            modpack_sharing::publish_pack_channel,
            modpack_sharing::get_pack_channel_state,
            modpack_sharing::get_pack_access_overview,
            modpack_sharing::enable_pack_managed_access,
            modpack_sharing::update_pack_member_role,
            modpack_sharing::revoke_pack_member,
            modpack_sharing::invalidate_pack_invite,
            modpack_sharing::list_pack_channel_memberships,
            install_modrinth_content,
            content_downloads::get_content_downloads,
            adjust_content_download,
            recovery::instance_recovery,
            dependency_review::inspect_dependencies,
            content_downloads::cancel_content_download,
            content_downloads::dismiss_content_download,
            launch_minecraft,
            choose_game_directory,
            setup_storage::onboarding_storage,
            setup_storage::choose_onboarding_folder,
            setup_storage::init_onboarding_storage,
            exit_application,
            reserve_launcher_update,
            launcher_update::check_launcher_update,
            get_minecraft_launch_status,
            get_minecraft_process_running,
            cancel_minecraft_launch,
            cancel_titlebar_launch,
            instance_health::instance_health,
            instance_health::repair_instance_health,
            sign_out_minecraft,
            get_saved_minecraft_profile,
            get_minecraft_skin,
            wardrobe::get_minecraft_wardrobe,
            minecraft_news::get_minecraft_news,
            peek::project_peek,
            wardrobe::set_official_cape,
            wardrobe::import_locker_skin,
            wardrobe::import_skin_by_username,
            wardrobe::apply_locker_skin,
            list_minecraft_accounts,
            switch_minecraft_account,
            social::social_prepare_sign_in,
            social::social_poll_sign_in,
            social::social_session_state,
            social::social_recovery_status,
            social::social_player_settings,
            social::reports::launcher_report,
            social::orefall::orefall,
            social::reports::my_reports,
            social::reports::report_system_preview,
            social::reports::take_report_drop,
            social::social_party,
            ask_delight::ask_delight_scope,
            ask_delight::ask_delight_history,
            ask_delight::ask_delight_remote,
            social::social_set_username,
            social::social_pairing_request,
            social::social_approve_pairing,
            social::social_snapshot,
            social::social_wait_for_updates,
            social::social_sync_messages,
            social::social_encryption_details,
            social::social_acknowledge_identity,
            social::social_share_context,
            social::social_send_friend_request,
            social::social_accept_friend_request,
            social::social_decline_friend_request,
            social::social_remove_friend,
            social::social_create_instance_invites,
            social::social_claim_instance_invite,
            social::social_complete_instance_invite,
            social::social_release_instance_invite,
            social::social_decline_instance_invite,
            social::social_revoke_instance_invite,
            social::social_send_message,
            social::social_edit_message,
            social::social_send_screenshot,
            social::social_react,
            social::social_pin_message,
            social::social_create_group,
            social::social_update_group,
            social::social_add_group_member,
            social::social_remove_group_member,
            social::social_send_group_message,
            social::social_edit_group_message,
            social::social_react_group,
            social::social_pin_group_message,
            social::social_sign_out
        ]))
        .run(context)
        .expect("error while running Delight Launcher");
}

#[cfg(test)]
mod tests {
    use super::{
        account_credential_name, allowed_pack_download, content_import_details,
        existing_task_matches, fabric_profile_artifacts, required_task_sha1,
        resolve_instance_target, safe_pack_path, split_credential_secret,
        trusted_fabric_api_download, trusted_fabric_artifact_url, trusted_fabric_repository,
        trusted_java_package_url, trusted_java_release_asset_url, InstanceConfig,
    };

    #[test]
    fn reauthentication_updates_the_verified_uuid_once_and_preserves_selection() {
        let mut store: super::MinecraftAccountStore = serde_json::from_value(serde_json::json!({
            "activeId":"ffffffffffffffffffffffffffffffff",
            "accounts":[{"id":"00112233-4455-6677-8899-aabbccddeeff","name":"OldName"},
                        {"id":"ffffffffffffffffffffffffffffffff","name":"Selected"}]
        })).unwrap();
        let session: super::MinecraftSession = serde_json::from_value(serde_json::json!({
            "uuid":"00112233445566778899aabbccddeeff", "username":"Renamed", "access_token":"fixture", "refresh_token":"fixture", "client_id":super::microsoft_auth::DELIGHT_CLIENT_ID
        })).unwrap();
        for _ in 0..2 { super::account_index_update(&mut store, &session, false); }
        assert_eq!(store.accounts.len(),2);
        assert_eq!(store.accounts[0].name,"Renamed");
        assert_eq!(store.accounts[0].id,"00112233-4455-6677-8899-aabbccddeeff");
        assert_eq!(store.active_id.as_deref(),Some("ffffffffffffffffffffffffffffffff"));
        assert!(store.legacy_imported);
        let restarted: super::MinecraftAccountStore = serde_json::from_slice(&serde_json::to_vec(&store).unwrap()).unwrap();
        assert_eq!(restarted.active_id, store.active_id);
        assert_eq!(restarted.accounts.len(),2);
    }

    #[test]
    fn another_verified_uuid_is_added_without_overwriting_a_namesake() {
        let mut store = super::MinecraftAccountStore::default();
        let mut session: super::MinecraftSession = serde_json::from_value(serde_json::json!({
            "uuid":"00112233445566778899aabbccddeeff", "username":"Fixture", "access_token":"fixture", "refresh_token":"fixture", "client_id":super::microsoft_auth::DELIGHT_CLIENT_ID
        })).unwrap();
        super::account_index_update(&mut store, &session, true);
        session.uuid = "ffffffffffffffffffffffffffffffff".into();
        super::account_index_update(&mut store, &session, true);
        assert_eq!(store.accounts.len(),2);
        assert_eq!(store.accounts[0].id,"00112233445566778899aabbccddeeff");
        assert_eq!(store.active_id.as_deref(),Some(session.uuid.as_str()));
    }

    #[test]
    fn account_credentials_are_scoped_by_minecraft_uuid() {
        assert_eq!(
            account_credential_name("abc-123"),
            "minecraft-account-abc123"
        );
        assert_ne!(
            account_credential_name("abc-123"),
            account_credential_name("def-456")
        );
    }

    #[test]
    fn long_account_tokens_are_split_below_windows_limits() {
        let token = "x".repeat(7_001);
        let chunks = split_credential_secret(&token);
        assert!(chunks.len() > 1);
        assert!(chunks.iter().all(|chunk| chunk.chars().count() <= 1_200));
        assert_eq!(chunks.concat(), token);
    }

    #[test]
    fn modpack_paths_stay_inside_the_instance() {
        assert!(safe_pack_path("mods/example.jar").is_ok());
        assert!(safe_pack_path("config/.settings/a.json").is_ok());
        for name in ["mods./example.jar", "mods /example.jar", "config/AUX.txt", "config//file"] {
            assert!(safe_pack_path(name).is_err(), "{name}");
        }
        assert!(safe_pack_path("../outside.jar").is_err());
        assert!(safe_pack_path("C:\\outside.jar").is_err());
        assert!(safe_pack_path("C:/outside.jar").is_err());
        assert!(safe_pack_path("C:outside.jar").is_err());
        assert!(safe_pack_path("..\\outside.jar").is_err());
        assert!(safe_pack_path("\\\\server\\share\\outside.jar").is_err());
        assert!(safe_pack_path("mods/example.jar:stream").is_err());
        assert_eq!(safe_pack_path("mods\\example.jar").unwrap(), std::path::Path::new("mods/example.jar"));
        assert!(safe_pack_path("/outside.jar").is_err());
    }

    #[test]
    fn selected_instance_directory_is_used_as_the_real_parent() {
        let selected = std::env::temp_dir().join("bloom-selected-game-directory");
        let target = resolve_instance_target(&selected.to_string_lossy(), "my-instance").unwrap();
        assert_eq!(target, selected.join("my-instance"));
    }

    #[test]
    fn dropped_content_uses_the_active_category_file_type() {
        assert_eq!(content_import_details("mods").unwrap().0, "jar");
        assert_eq!(content_import_details("resourcepacks").unwrap().0, "zip");
        assert_eq!(content_import_details("shaderpacks").unwrap().0, "zip");
        assert!(content_import_details("settings").is_err());
    }

    #[test]
    fn modpack_downloads_use_known_hosts() {
        assert!(allowed_pack_download(
            "https://cdn.modrinth.com/data/project/file.jar"
        ));
        assert!(!allowed_pack_download(
            "https://cdn.modrinth.com.evil.example/file.jar"
        ));
        assert!(!allowed_pack_download(
            "file:///C:/Windows/System32/file.jar"
        ));
    }

    #[test]
    fn executable_downloads_require_pinned_provider_locations() {
        let java = "https://github.com/adoptium/temurin21-binaries/releases/download/jdk-21.0.9%2B10/OpenJDK21U-jre_x64_linux_hotspot_21.0.9_10.tar.gz";
        assert!(trusted_java_package_url(java, 21));
        assert!(!trusted_java_package_url(java, 17));
        assert!(!trusted_java_package_url(
            "https://github.com/attacker/temurin21-binaries/releases/download/jdk-21/evil.tar.gz",
            21
        ));
        let release_asset = reqwest::Url::parse(
            "https://release-assets.githubusercontent.com/github-production-release-asset/file?sp=signed",
        )
        .unwrap();
        assert!(trusted_java_release_asset_url(&release_asset));
        assert!(trusted_fabric_repository("https://maven.fabricmc.net/"));
        assert!(!trusted_fabric_repository("https://maven.fabricmc.net.evil.example/"));
        assert!(trusted_fabric_artifact_url(
            "https://maven.fabricmc.net/net/fabricmc/fabric-loader/0.16.10/fabric-loader-0.16.10.jar"
        ));
        assert!(trusted_fabric_api_download(
            "https://cdn.modrinth.com/data/P7dR8mSH/versions/release/fabric-api.jar"
        ));
        assert!(!trusted_fabric_api_download(
            "https://cdn.modrinth.com/data/attacker/versions/release/fabric-api.jar"
        ));
    }

    #[test]
    #[ignore = "uses the live Fabric metadata and Maven services"]
    fn live_fabric_26_3_install_plans() {
        for loader in ["0.19.5", "0.20.1"] {
            let url = format!("https://meta.fabricmc.net/v2/versions/loader/26.3/{loader}/profile/json");
            let profile: serde_json::Value = mc_launcher_core::net::http::get_json(&url).unwrap();
            let plan = super::plan_fabric_profile_downloads(&profile, "26.3", loader, std::path::Path::new(".")).unwrap();
            assert!(!plan.tasks.is_empty());
            let _: mc_launcher_core::core::version::VersionJson = serde_json::from_value(profile).unwrap();
        }
    }

    #[test]
    fn fabric_profiles_reject_executable_metadata_bypasses() {
        let profile = serde_json::json!({
            "id":"fabric-loader-0.16.10-1.21.1",
            "inheritsFrom":"1.21.1",
            "mainClass":"net.fabricmc.loader.impl.launch.knot.KnotClient",
            "arguments":{"game":[],"jvm":["-DFabricMcEmu=net.minecraft.client.main.Main"]},
            "libraries":[{
                "name":"net.fabricmc:fabric-loader:0.16.10",
                "url":"https://maven.fabricmc.net/"
            }]
        });
        let artifacts = fabric_profile_artifacts(&profile, "1.21.1", "0.16.10").unwrap();
        let mut current = profile.clone();
        current["arguments"]["jvm"] = serde_json::json!([
            "-XX:+UnlockDiagnosticVMOptions", "-XX:-UseBASE64Intrinsics",
            "-DFabricMcEmu= net.minecraft.client.main.Main "
        ]);
        assert!(fabric_profile_artifacts(&current, "1.21.1", "0.16.10").is_ok());
        assert_eq!(artifacts.len(), 1);
        assert!(trusted_fabric_artifact_url(&artifacts[0].2));

        let mut malicious = profile.clone();
        malicious["libraries"][0]["url"] = "https://attacker.example/".into();
        assert!(fabric_profile_artifacts(&malicious, "1.21.1", "0.16.10").is_err());
        let mut malicious = profile.clone();
        malicious["libraries"][0]["downloads"] = serde_json::json!({
            "artifact":{"url":"https://attacker.example/evil.jar","sha1":"00"}
        });
        assert!(fabric_profile_artifacts(&malicious, "1.21.1", "0.16.10").is_err());
        let mut malicious = profile.clone();
        malicious["arguments"]["jvm"] = serde_json::json!(["-javaagent:evil.jar"]);
        assert!(fabric_profile_artifacts(&malicious, "1.21.1", "0.16.10").is_err());
        let mut malicious = profile.clone();
        malicious["downloads"] = serde_json::json!({
            "client":{"url":"https://attacker.example/client.jar","sha1":"00"}
        });
        assert!(fabric_profile_artifacts(&malicious, "1.21.1", "0.16.10").is_err());
    }

    #[test]
    fn download_tasks_require_valid_checksums() {
        let mut task = mc_launcher_core::net::download::DownloadTask {
            url: "https://maven.fabricmc.net/library.jar".into(),
            destination: std::path::PathBuf::from("library.jar"),
            checksum: None,
            label: "library".into(),
        };
        assert!(required_task_sha1(&task).is_err());
        task.checksum = Some(mc_launcher_core::net::download::Checksum::Sha1(
            "a".repeat(40),
        ));
        assert_eq!(required_task_sha1(&task).unwrap(), "a".repeat(40));
        task.checksum = Some(mc_launcher_core::net::download::Checksum::Sha1("00".into()));
        assert!(required_task_sha1(&task).is_err());
    }

    #[test]
    fn cached_downloads_require_matching_bytes() {
        let path = std::env::temp_dir().join(format!("bloom-download-{}", uuid::Uuid::new_v4()));
        std::fs::write(&path, b"trusted bytes").unwrap();
        let expected = mc_launcher_core::io::hash::sha1_file(&path).unwrap();
        let task = mc_launcher_core::net::download::DownloadTask {
            url: "https://maven.fabricmc.net/library.jar".into(),
            destination: path.clone(),
            checksum: Some(mc_launcher_core::net::download::Checksum::Sha1(expected.clone())),
            label: "library".into(),
        };
        assert!(existing_task_matches(&task, &expected));
        std::fs::write(&path, b"changed bytes").unwrap();
        assert!(!existing_task_matches(&task, &expected));
        std::fs::remove_file(path).unwrap();
    }

    #[test]
    fn instance_engine_accepts_legacy_java_and_rejects_unknown_values() {
        let mut config = serde_json::json!({"id":"java","name":"Java","version":"26.3","directory":"game","java":"Automatic","memory":4096,"jvmArguments":"","mods":true,"resourcePacks":true,"shaderPacks":true,"config":true,"customResolution":false,"visible":true,"shortcut":false});
        assert!(serde_json::from_value::<InstanceConfig>(config.clone()).is_ok());
        config["engine"] = "java".into();
        assert!(serde_json::from_value::<InstanceConfig>(config.clone()).is_ok());
        config["engine"] = "retired".into();
        assert!(serde_json::from_value::<InstanceConfig>(config).is_err());
    }

}

#[cfg(test)]
mod live_content_tests {
    use super::*;

    #[test]
    fn launcher_update_reservation_releases_only_its_own_activity() {
        let state = LauncherState::default();
        *state.launch_active.lock().unwrap() = true;
        assert!(reserve_update_activity(&state).is_err());
        assert!(*state.launch_active.lock().unwrap());
        *state.launch_active.lock().unwrap() = false;

        state.game_running.store(true, Ordering::SeqCst);
        assert!(reserve_update_activity(&state).is_err());
        state.game_running.store(false, Ordering::SeqCst);
        state.content_install_active.store(true, Ordering::SeqCst);
        assert!(reserve_update_activity(&state).is_err());
        state.content_install_active.store(false, Ordering::SeqCst);
        assert!(!*state.launch_active.lock().unwrap());

        let mut resources = tauri::ResourceTable::default();
        let id = resources.add(reserve_update_activity(&state).unwrap());
        assert!(*state.launch_active.lock().unwrap());
        assert!(reserve_update_activity(&state).is_err());
        assert!(resources.close(id.wrapping_add(1)).is_err());
        assert!(*state.launch_active.lock().unwrap());

        resources.close(id).unwrap();
        assert!(!*state.launch_active.lock().unwrap());
        let _next = reserve_update_activity(&state).unwrap();
        assert!(*state.launch_active.lock().unwrap());
    }

    #[test]
    fn running_game_allows_packs_but_not_mods() {
        assert!(validate_content_install_activity("resourcepacks", true, true).is_ok());
        assert!(validate_content_install_activity("shaderpacks", true, true).is_ok());
        assert!(validate_content_install_activity("mods", true, true).is_err());
        for category in ["mods", "resourcepacks", "shaderpacks"] {
            assert!(validate_content_install_activity(category, true, false).is_err());
            assert!(validate_content_install_activity(category, false, false).is_ok());
        }
    }

    #[test]
    fn sidebar_cancel_targets_only_the_matching_launch_in_progress() {
        let state = LauncherState::default();
        state.game_running.store(true, Ordering::SeqCst);
        state.content_install_active.store(true, Ordering::SeqCst);
        super::cancel_matching_launch(&state, "old", Some("new"), "launching");
        super::cancel_matching_launch(&state, "old", Some("old"), "running");
        super::cancel_matching_launch(&state, "old", None, "installing");
        assert!(!state.cancel_requested.load(Ordering::SeqCst));
        super::cancel_matching_launch(&state, "new", Some("new"), "launching");
        assert!(state.cancel_requested.load(Ordering::SeqCst));
        assert!(!state.content_cancel_requested.load(Ordering::SeqCst));
    }

    #[test]
    fn cancelling_a_pack_download_does_not_cancel_minecraft() {
        let state = LauncherState::default();
        state.game_running.store(true, Ordering::SeqCst);
        state.content_install_active.store(true, Ordering::SeqCst);
        cancel_active_task(&state);
        assert!(state.content_cancel_requested.load(Ordering::SeqCst));
        assert!(!state.cancel_requested.load(Ordering::SeqCst));
        assert!(state.game_running.load(Ordering::SeqCst));
    }
}

// Group quoted values without passing JVM options through a shell. Keep
// backslashes in Windows paths, except when escaping a double quote.
fn parse_jvm_arguments(input: &str) -> Vec<String> {
    let mut result = Vec::new();
    let mut arg = String::new();
    let mut quote = None;
    let mut started = false;
    let mut chars = input.chars().peekable();
    while let Some(ch) = chars.next() {
        if quote.is_none() && ch.is_whitespace() {
            if started {
                result.push(std::mem::take(&mut arg));
                started = false;
            }
            continue;
        }
        if ch == '\\' && quote != Some('\'') {
            let mut count = 1;
            while chars.peek() == Some(&'\\') {
                chars.next();
                count += 1;
            }
            if chars.peek() == Some(&'"') {
                arg.extend(std::iter::repeat_n('\\', count / 2));
                if count % 2 == 1 {
                    chars.next();
                    arg.push('"');
                }
            } else {
                arg.extend(std::iter::repeat_n('\\', count));
            }
        } else if quote == Some(ch) {
            quote = None;
        } else if quote.is_none()
            && (ch == '"' || (ch == '\'' && (!started || arg.ends_with('='))))
        {
            quote = Some(ch);
        } else {
            arg.push(ch);
        }
        started = true;
    }
    if quote.is_some() {
        // Preserve the legacy interpretation for saved arguments containing a
        // literal unmatched quote. Only change how balanced quotes are grouped.
        return input.split_whitespace().map(str::to_owned).collect();
    }
    if started {
        result.push(arg);
    }
    result
}

#[cfg(test)]
#[test]
fn audit_147_quoted_jvm_arguments() {
    assert_eq!(
        parse_jvm_arguments(r#"-Dcache="C:\My Files\cache" -Dempty="" -Dtext=\"one\""#),
        [r"-Dcache=C:\My Files\cache", "-Dempty=", "-Dtext=\"one\""]
    );
    assert_eq!(
        parse_jvm_arguments(r#""-Dpath=C:\Users\O'Brien\\" -Dmsg='a b' -Xms2G"#),
        [r"-Dpath=C:\Users\O'Brien\", "-Dmsg=a b", "-Xms2G"]
    );
    assert_eq!(parse_jvm_arguments("-Dcache=\"literal -Xms2G"), ["-Dcache=\"literal", "-Xms2G"]);
    assert!(parse_jvm_arguments("  \n").is_empty());
}

#[cfg(test)]
#[test]
fn audit_147_protects_only_fabric_api_receipts() {
    use std::{fs, io::Write};
    let game = std::env::temp_dir().join(uuid::Uuid::new_v4().to_string());
    let mods = game.join("mods");
    fs::create_dir_all(&mods).unwrap();
    let c: InstanceConfig = serde_json::from_value(serde_json::json!({
        "id":"sample","name":"Sample","version":"26.4","loader":"Fabric","loaderVersion":"0.20.1",
        "directory":game,"java":"Automatic","memory":4096,"jvmArguments":"","mods":true,
        "resourcePacks":true,"shaderPacks":true,"config":true,"customResolution":false,
        "visible":true,"shortcut":false
    })).unwrap();
    for name in [FABRIC_API_RECEIPT, "FABRIC-API-BLOOM.JAR.SHA512.JSON.disabled"] {
        assert!(is_content_metadata("mods", name));
        assert!(toggle_local_file(&c, "mods", name, false).is_err());
    }
    for name in ["normal.jar", "normal.jar.disabled", "fabric-api-bloom.jar", "my.sha512.json"] {
        assert!(!is_content_metadata("mods", name));
        assert!(protect_fabric_api_receipt("mods", name).is_ok());
    }
    let (file, receipt) = managed_fabric_api_paths(&c);
    let mut jar = zip::ZipWriter::new(fs::File::create(&file).unwrap());
    jar.start_file("fabric.mod.json", zip::write::SimpleFileOptions::default()).unwrap();
    jar.write_all(br#"{"schemaVersion":1,"id":"fabric-api","name":"Fabric API","version":"1.0.0"}"#).unwrap();
    drop(jar.finish().unwrap());
    let original = fs::read(&file).unwrap();
    let toggled = mods.join(format!("{FABRIC_API_RECEIPT}.disabled"));
    instance_ownership::replace_json(&toggled, &ManagedFabricApiReceipt {
        version: 1, sha512: sha512_file(&file).unwrap(),
    }).unwrap();
    ensure_fabric_api_with(&c, |_| panic!("prior receipt should work offline")).unwrap();
    fs::remove_file(&toggled).unwrap();
    let offline = ensure_fabric_api_with(&c, |_| Err("offline".into()));
    assert_eq!(offline.unwrap_err(), "offline");
    assert_eq!(fs::read(&file).unwrap(), original);
    ensure_fabric_api_with(&c, |path| {
        fs::write(path, b"replacement").unwrap();
        Ok(ManagedFabricApiReceipt { version: 1, sha512: sha512_file(path).unwrap() })
    }).unwrap();
    assert!(managed_fabric_api_verified(&c));
    assert!(fs::read_dir(&mods).unwrap().flatten().any(|entry|
        entry.path().extension().is_some_and(|ext| ext == "bak")
            && fs::read(entry.path()).unwrap() == original));
    fs::rename(&file, mods.join("fabric-api-bloom.jar.disabled")).unwrap();
    ensure_fabric_api_with(&c, |_| panic!("disabled API was replaced")).unwrap();
    assert!(receipt.exists() && !file.exists());
    fs::remove_file(mods.join("fabric-api-bloom.jar.disabled")).unwrap();
    fs::write(&file, b"unverified").unwrap();
    fs::write(mods.join("third-party.jar"), &original).unwrap();
    ensure_fabric_api_with(&c, |_| panic!("existing API was duplicated")).unwrap();
    assert!(!file.exists());
    assert_eq!(fs::read(mods.join("third-party.jar")).unwrap(), original);
    fs::remove_dir_all(game).unwrap();
}
