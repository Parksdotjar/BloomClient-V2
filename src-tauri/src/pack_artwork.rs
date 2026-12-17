use std::{
    collections::HashMap,
    path::Path,
    sync::OnceLock,
    time::{Duration, SystemTime, UNIX_EPOCH},
};

use crate::{cache, existing_content_folder, instance_actions, load_instance};
use serde::Deserialize;

#[derive(Deserialize)]
struct Version {
    project_id: String,
}
#[derive(Deserialize)]
struct Project {
    id: String,
    icon_url: Option<String>,
}

const PROJECT_CACHE: &str = "project-icon-v1";
const PROJECT_BATCH: usize = 64;

fn artwork_client() -> Result<&'static reqwest::Client, String> {
    static CLIENT: OnceLock<Result<reqwest::Client, String>> = OnceLock::new();
    CLIENT.get_or_init(|| reqwest::Client::builder()
        .redirect(reqwest::redirect::Policy::none())
        .timeout(Duration::from_secs(8))
        .user_agent(concat!("BloomClient/", env!("CARGO_PKG_VERSION"), " (support@bloomclient.org)"))
        .build()
        .map_err(|error| error.to_string()))
        .as_ref()
        .map_err(Clone::clone)
}

fn trusted_icon(url: &str) -> bool {
    url.len() <= 2048 && cache::trusted_catalog_artwork_url(url)
}

fn select_icons(ids: &[String], projects: Vec<Project>) -> HashMap<String, String> {
    projects.into_iter()
        .filter(|project| ids.contains(&project.id))
        .filter_map(|project| {
            let url = project.icon_url.filter(|url| trusted_icon(url))?;
            Some((project.id, url))
        })
        .collect()
}

async fn project_icons(ids: &[String]) -> Option<HashMap<String, String>> {
    if ids.is_empty() {
        return Some(HashMap::new());
    }
    let response = artwork_client().ok()?
        .get("https://api.modrinth.com/v2/projects")
        .query(&[("ids", serde_json::to_string(ids).ok()?)])
        .send().await.ok()?;
    if !response.status().is_success() {
        return None;
    }
    let projects = crate::catalog_json::<Vec<Project>>(response).await.ok()?;
    Some(select_icons(ids, projects))
}

// Only resolve project IDs here. CatalogArtwork owns the bounded image download and decode.
#[tauri::command]
pub async fn get_project_artwork(
    mut project_ids: Vec<String>,
) -> Result<HashMap<String, String>, String> {
    if project_ids.len() > PROJECT_BATCH || !project_ids.iter().all(|id| crate::valid_modrinth_project_id(id)) {
        return Err("Request up to 64 valid Modrinth project IDs.".into());
    }
    if project_ids.is_empty() {
        return Ok(HashMap::new());
    }
    project_ids.sort_unstable();
    project_ids.dedup();
    static LOOKUPS: tokio::sync::Semaphore = tokio::sync::Semaphore::const_new(3);
    let _permit = LOOKUPS.acquire().await.map_err(|e| e.to_string())?;
    let now = SystemTime::now().duration_since(UNIX_EPOCH).unwrap_or_default().as_secs();
    let (mut icons, missing) = tauri::async_runtime::spawn_blocking(move || {
        let mut icons = HashMap::new();
        let mut missing = Vec::new();
        for id in project_ids {
            // Refresh weekly, retaining the last good offline mapping for up to a month.
            let cached = cache::read_json::<(u64, Option<String>)>(
                PROJECT_CACHE, &id, Some(Duration::from_secs(30 * 86400)),
            );
            if let Some((saved, icon)) = cached {
                let age = now.checked_sub(saved).unwrap_or(u64::MAX);
                match icon {
                    Some(url) if trusted_icon(&url) => {
                        icons.insert(id.clone(), url);
                        if age < 7 * 86400 { continue; }
                    }
                    None if age < 3600 => continue,
                    _ => {}
                }
            }
            missing.push(id);
        }
        (icons, missing)
    }).await.map_err(|e| e.to_string())?;
    if missing.is_empty() {
        return Ok(icons);
    }
    let Some(fresh) = project_icons(&missing).await else {
        return Ok(icons);
    };
    tauri::async_runtime::spawn_blocking(move || {
        for id in missing {
            let url = fresh.get(&id);
            let _ = cache::write_json(PROJECT_CACHE, &id, &(now, url));
            if let Some(url) = url {
                icons.insert(id, url.clone());
            } else {
                icons.remove(&id);
            }
        }
        icons
    }).await.map_err(|e| e.to_string())
}

fn fingerprints(folder: &Path) -> Result<Vec<(String, String)>, String> {
    let mut files = Vec::new();
    for entry in folder.read_dir().map_err(|e| e.to_string())?.flatten() {
        let name = entry.file_name().to_string_lossy().into_owned();
        let lower = name.to_ascii_lowercase();
        if name.starts_with('.')
            || !lower.trim_end_matches(".disabled").ends_with(".zip")
            || !entry.file_type().is_ok_and(|kind| kind.is_file())
        {
            continue;
        }
        let Ok(metadata) = std::fs::symlink_metadata(entry.path()) else {
            continue;
        };
        if instance_actions::linked(&metadata) { continue; }
        let modified = metadata
            .modified()
            .ok()
            .and_then(|time| time.duration_since(UNIX_EPOCH).ok());
        let key = format!(
            "{}\n{}\n{:?}",
            entry.path().display(),
            metadata.len(),
            modified
        );
        let hash = cache::read_json::<String>("pack-fingerprint", &key, None).or_else(|| {
            let hash = mc_launcher_core::io::hash::sha1_file(&entry.path()).ok()?;
            let _ = cache::write_json("pack-fingerprint", &key, &hash);
            Some(hash)
        });
        if let Some(hash) = hash {
            files.push((name, hash));
        }
    }
    Ok(files)
}

// Resolve by file content so renaming, toggling or importing an older pack keeps its identity.
#[tauri::command]
pub async fn get_pack_artwork(
    instance_id: String,
    category: String,
    for_sharing: Option<bool>,
) -> Result<HashMap<String, String>, String> {
    crate::instance_actions::validate_id(&instance_id)?;
    if !matches!(category.as_str(), "shaderpacks" | "resourcepacks") {
        return Err("Unsupported pack category".into());
    }
    let files = tauri::async_runtime::spawn_blocking(move || {
        match existing_content_folder(&load_instance(&instance_id)?, &category, for_sharing.unwrap_or(false))? {
            Some(folder) => fingerprints(&folder),
            None => Ok(Vec::new()),
        }
    })
    .await
    .map_err(|e| e.to_string())??;
    if files.is_empty() { return Ok(HashMap::new()); }
    let client = artwork_client()?;
    let mut artwork = HashMap::new();
    let mut missing = Vec::new();
    for (_, hash) in &files {
        if let Some(icon) = cache::read_json::<Option<String>>(
            "pack-project-icon",
            hash,
            Some(Duration::from_secs(86400 * 7)),
        ) {
            artwork.insert(hash.clone(), icon.filter(|url| trusted_icon(url)));
        } else {
            missing.push(hash.as_str());
        }
    }
    missing.sort_unstable();
    missing.dedup();
    for batch in missing.chunks(100) {
        let request = client
            .post("https://api.modrinth.com/v2/version_files")
            .json(&serde_json::json!({ "algorithm": "sha1", "hashes": batch }))
            .timeout(Duration::from_secs(8));
        let Ok(response) = request.send().await else {
            break;
        };
        if !response.status().is_success() { break; }
        let Ok(versions) = crate::catalog_json::<HashMap<String, Version>>(response).await else {
            break;
        };
        let mut ids: Vec<_> = versions
            .values()
            .filter(|version| crate::valid_modrinth_project_id(&version.project_id))
            .map(|version| version.project_id.clone())
            .collect();
        ids.sort_unstable();
        ids.dedup();
        let Some(icons) = project_icons(&ids).await else { break; };
        for &hash in batch {
            let icon = versions
                .get(hash)
                .and_then(|v| icons.get(&v.project_id))
                .cloned();
            let _ = cache::write_json("pack-project-icon", hash, &icon);
            artwork.insert(hash.to_owned(), icon);
        }
    }
    let result: HashMap<_, _> = files
        .into_iter()
        .filter_map(|(name, hash)| artwork.get(&hash)?.as_ref().map(|url| (name, url.clone())))
        .collect();
    tauri::async_runtime::spawn(cache::warm_catalog_artwork(
        result.values().cloned().collect(),
    ));
    Ok(result
        .into_iter()
        .map(|(name, url)| {
            let source = cache::get_cached_catalog_artwork(url.clone())
                .ok()
                .flatten()
                .unwrap_or(url);
            (name, source)
        })
        .collect())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    #[ignore = "Uses the public Modrinth catalog and a disposable development cache"]
    async fn live_mod_icons() {
        assert!(std::env::var_os("BLOOM_DEV_DATA_DIR").is_some());
        let ids = ["P7dR8mSH", "YL57xq9U", "AANobbMI", "lfHFW1mp", "yBW8D80W"];
        let icons = get_project_artwork(ids.map(String::from).to_vec()).await.unwrap();
        for id in ids {
            let url = icons.get(id).expect("expected a project icon");
            let image = cache::load_catalog_artwork(url.clone()).await.expect("image download");
            assert!(image.starts_with("data:image/png;base64,"));
            assert_eq!(cache::get_cached_catalog_artwork(url.clone()).unwrap(), Some(image));
        }
    }

    #[tokio::test]
    async fn project_artwork_rejects_oversized_batches_and_urls_before_lookup() {
        assert!(get_project_artwork(vec![]).await.unwrap().is_empty());
        assert!(get_project_artwork(vec!["abc".into(); PROJECT_BATCH + 1]).await.is_err());
        assert!(get_project_artwork(vec!["https://cdn.modrinth.com/icon.png".into()]).await.is_err());
    }

    #[test]
    fn only_requested_projects_with_trusted_icons_are_returned() {
        let valid = "https://cdn.modrinth.com/data/abc/icon.png";
        let project = |id: &str, url: &str| Project { id: id.into(), icon_url: Some(url.into()) };
        let icons = select_icons(
            &["abc".into(), "bad".into(), "raw".into()],
            vec![
                project("abc", valid),
                project("bad", "https://cdn.modrinth.com.example.org/icon.png"),
                project("raw", "data:image/png;base64,abc"),
                project("unexpected", valid),
            ],
        );
        assert_eq!(icons, HashMap::from([("abc".to_owned(), valid.to_owned())]));
    }
}
