//! Pinned Fabric releases only. Network responses cannot choose filenames or projects.
use super::local::ordinary;
use crate::InstanceConfig;
use serde::Deserialize;
use serde_json::{json, Value};
use sha2::{Digest, Sha512};
use std::{
    collections::{BTreeMap, BTreeSet},
    fs,
    io::{Cursor, Read, Write},
    path::{Path, PathBuf},
    sync::LazyLock,
    time::Duration,
};
#[derive(Deserialize)]
struct Release {
    version: String,
    url: String,
    size: u64,
    hash: String,
    previous: Vec<String>,
}
#[derive(Deserialize)]
struct Project {
    id: String,
    project: String,
    requires: Vec<String>,
    versions: BTreeMap<String, Release>,
}
static CATALOG: LazyLock<BTreeMap<String, Project>> = LazyLock::new(|| {
    serde_json::from_str(include_str!("../../../backend/mcp/launcher/releases.json"))
        .expect("pinned Fabric catalog")
});

pub(super) fn developer_releases(game: &str) -> Vec<(&'static str, &'static str)> {
    CATALOG.iter().filter_map(|(key, project)| {
        project.versions.get(game).map(|release| (key.as_str(), release.version.as_str()))
    }).collect()
}

fn release(key: &str, game: &str) -> Result<&'static Release, ()> {
    CATALOG
        .get(key)
        .and_then(|p| p.versions.get(game))
        .ok_or(())
}
fn mod_id(reader: impl Read + std::io::Seek) -> Result<String, ()> {
    let mut jar = zip::ZipArchive::new(reader).map_err(|_| ())?;
    let mut data = Vec::new();
    jar.by_name("fabric.mod.json")
        .map_err(|_| ())?
        .take(262145)
        .read_to_end(&mut data)
        .map_err(|_| ())?;
    if data.len() > 262144 {
        return Err(());
    }
    let meta: Value = serde_json::from_slice(&data).map_err(|_| ())?;
    crate::pack_compatibility::fabric_primary_id(&meta)
        .map(str::to_owned)
        .ok_or(())
}
struct Installed {
    path: PathBuf,
    enabled: bool,
}
fn scan(dir: &Path) -> Result<BTreeMap<String, Installed>, ()> {
    ordinary(dir, true)?;
    let mut found = BTreeMap::new();
    for (i, entry) in fs::read_dir(dir).map_err(|_| ())?.enumerate() {
        if i >= 512 {
            return Err(());
        }
        let path = entry.map_err(|_| ())?.path();
        let name = path.file_name().and_then(|s| s.to_str()).ok_or(())?;
        let enabled = name.ends_with(".jar");
        if !enabled && !name.ends_with(".jar.disabled") {
            continue;
        }
        if ordinary(&path, false)?.len() > 128 * 1024 * 1024 {
            return Err(());
        }
        let id = mod_id(fs::File::open(&path).map_err(|_| ())?)?;
        if found.insert(id, Installed { path, enabled }).is_some() {
            return Err(());
        }
    }
    Ok(found)
}
pub(super) fn inventory(config: &InstanceConfig) -> Result<Vec<Value>, ()> {
    let files = scan(&Path::new(&config.directory).join("mods"))?;
    Ok(files
        .iter()
        .take(160)
        .map(|(id, f)| {
            let key = CATALOG.iter().find(|(_, p)| p.id == *id).map(|(k, _)| k);
            json!({"id":id,"enabled":f.enabled,"project":key})
        })
        .collect())
}
fn validate(key: &str, game: &str, bytes: &[u8]) -> Result<(), ()> {
    let r = release(key, game)?;
    if r.size != bytes.len() as u64
        || format!("{:x}", Sha512::digest(bytes)) != r.hash
        || mod_id(Cursor::new(bytes))? != CATALOG[key].id
    {
        return Err(());
    }
    Ok(())
}
pub(super) type Bundle = BTreeMap<String, Vec<u8>>;
pub(super) async fn fetch(game: &str, keys: &[String]) -> Result<Bundle, ()> {
    if keys.is_empty() || keys.len() > 8 {
        return Err(());
    }
    let mut total = 0;
    let client = reqwest::Client::builder()
        .timeout(Duration::from_secs(15))
        .redirect(reqwest::redirect::Policy::none())
        .user_agent("DelightProductions/DelightClient-preview (delightproductions.org)")
        .build()
        .map_err(|_| ())?;
    let jobs = keys
        .iter()
        .map(|key| {
            let r = release(key, game)?;
            total += r.size;
            if total > 64 * 1024 * 1024
                || !r.url.starts_with(&format!(
                    "https://cdn.modrinth.com/data/{}/versions/{}/",
                    CATALOG[key].project, r.version
                ))
            {
                return Err(());
            }
            let req = client.get(&r.url);
            Ok(async move {
                let mut response = req
                    .send()
                    .await
                    .and_then(reqwest::Response::error_for_status)
                    .map_err(|_| ())?;
                let mut bytes = Vec::new();
                while let Some(chunk) = response.chunk().await.map_err(|_| ())? {
                    if (bytes.len() + chunk.len()) as u64 > r.size {
                        return Err(());
                    }
                    bytes.extend_from_slice(&chunk);
                }
                validate(key, game, &bytes)?;
                Ok::<_, ()>((key.clone(), bytes))
            })
        })
        .collect::<Result<Vec<_>, ()>>()?;
    Ok(futures_util::future::try_join_all(jobs)
        .await?
        .into_iter()
        .collect())
}
fn verified(path: &Path, r: &Release) -> Result<bool, ()> {
    if ordinary(path, false)?.len() > 32 * 1024 * 1024 {
        return Err(());
    }
    let hash = crate::content_transfer::hash(path)
        .map_err(|_| ())?
        .to_ascii_lowercase();
    if hash == r.hash {
        Ok(true)
    } else if r.previous.contains(&hash) {
        Ok(false)
    } else {
        Err(())
    }
}
fn backup(path: &Path) -> Result<PathBuf, ()> {
    let dest = path.with_file_name(format!(".delight-{}.backup", uuid::Uuid::new_v4()));
    fs::rename(path, &dest).map_err(|_| ())?;
    Ok(dest)
}
pub(super) fn apply(
    config: &InstanceConfig,
    action: &str,
    keys: &[String],
    bundle: &Bundle,
) -> Result<(), ()> {
    if !config.loader.eq_ignore_ascii_case("Fabric") || keys.is_empty() || keys.len() > 8 {
        return Err(());
    }
    let dir = Path::new(&config.directory).join("mods");
    let files = scan(&dir)?;
    let game = &config.version;
    let selected = keys.iter().collect::<BTreeSet<_>>();
    if selected.len() != keys.len() {
        return Err(());
    }
    let mut writes = Vec::new();
    let mut retire = Vec::new();
    for key in keys {
        let r = release(key, game)?;
        let project = &CATALOG[key];
        let installed = files.get(&project.id);
        let current = installed.map(|file| verified(&file.path, r)).transpose()?;
        if matches!(action, "disable" | "remove") {
            if keys.len() != 1
                || CATALOG.values().any(|p| {
                    p.requires.contains(key) && files.get(&p.id).is_some_and(|f| f.enabled)
                })
            {
                return Err(());
            }
            let file = installed.ok_or(())?;
            if action == "remove" {
                backup(&file.path)?;
                return Ok(());
            }
            if !file.enabled {
                return Err(());
            }
            return toggle(&file.path, false);
        }
        for dep in &project.requires {
            if !selected.contains(dep) {
                let f = files.get(&CATALOG[dep].id).ok_or(())?;
                if !f.enabled || !verified(&f.path, release(dep, game)?)? {
                    return Err(());
                }
            }
        }
        if action == "enable" {
            let f = installed.ok_or(())?;
            if keys.len() != 1 || f.enabled || current != Some(true) {
                return Err(());
            }
            return toggle(&f.path, true);
        }
        if !matches!(action, "install" | "update") {
            return Err(());
        }
        if let Some(f) = installed {
            if !f.enabled {
                return Err(());
            }
            if current == Some(true) {
                continue;
            }
            if action != "update" {
                return Err(());
            }
            retire.push(f.path.clone());
        } else if action == "update" {
            return Err(());
        }
        let bytes = bundle.get(key).ok_or(())?;
        validate(key, game, bytes)?;
        let path = dir.join(format!("delight-{}-{}.jar", project.id, r.version));
        if path.try_exists().map_err(|_| ())? {
            return Err(());
        }
        writes.push((path, bytes));
    }
    let mut saved = Vec::new();
    let mut added = Vec::new();
    let result = (|| {
        for path in retire {
            saved.push((backup(&path)?, path));
        }
        for (path, bytes) in writes {
            let temp = dir.join(format!(".delight-{}.part", uuid::Uuid::new_v4()));
            let mut file = fs::File::create_new(&temp).map_err(|_| ())?;
            let publish = file
                .write_all(bytes)
                .and_then(|_| file.sync_all())
                .and_then(|_| fs::hard_link(&temp, &path));
            drop(file);
            let _ = fs::remove_file(&temp);
            publish.map_err(|_| ())?;
            added.push(path);
        }
        Ok(())
    })();
    if result.is_err() {
        for file in added {
            let _ = fs::remove_file(file);
        }
        for (from, to) in saved {
            if !to.exists() {
                let _ = fs::rename(from, to);
            }
        }
    }
    result
}
fn toggle(path: &Path, enable: bool) -> Result<(), ()> {
    let target = if enable {
        path.with_extension("")
    } else {
        path.with_extension("jar.disabled")
    };
    if target.try_exists().map_err(|_| ())? {
        return Err(());
    }
    fs::rename(path, target).map_err(|_| ())
}
