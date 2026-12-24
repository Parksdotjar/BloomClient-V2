//! Update the existing subscription. Only the first installation goes through pack import.
use super::*;
use crate::pack_compatibility::dependencies::maintenance;
use std::path::Path;
use std::sync::atomic::{AtomicBool, AtomicUsize, Ordering};
use tauri::Manager;

#[path = "github_update_files.rs"]
mod files;

#[cfg(test)]
#[path = "github_update_commit_tests.rs"]
mod commit_tests;

pub(super) fn fingerprint(source: &Source) -> R<String> {
    serde_json::to_vec(source)
        .map(|v| digest(&v))
        .map_err(|e| e.to_string())
}

// Persist only the identities needed for crash recovery, never a second mutable
// manifest in the instance folder. Only a live, reviewed operation can commit.
#[derive(Serialize, Deserialize)]
pub(crate) struct Receipt {
    player: String,
    instance: String,
    before: String,
    after: String,
    #[serde(skip)]
    reviewed: Option<Source>,
}

impl Receipt {
    fn check_root(&self, game: &Path) -> R<()> {
        if uuid::Uuid::parse_str(&self.player)
            .map(|v| v.to_string())
            .ok()
            .as_ref()
            != Some(&self.player)
        {
            return Err("Invalid GitHub pack profile.".into());
        }
        crate::instance_actions::validate_id(&self.instance)?;
        crate::instance_ownership::verify(&crate::bloom_data_dir()?, &self.instance, game)
    }

    pub(crate) fn applied(&self, game: &Path) -> R<bool> {
        self.check_root(game)?;
        let saved = library(&self.player)?;
        let Some(source) = saved.following.get(&self.instance) else {
            return Ok(false);
        };
        Ok(fingerprint(source)? == self.after)
    }

    pub(crate) fn commit(&self, game: &Path) -> R<()> {
        self.check_root(game)?;
        guard(&self.player)?;
        let source = self.reviewed.as_ref().ok_or("Review the release again.")?;
        let mut saved = library(&self.player)?;
        let current = saved
            .following
            .get_mut(&self.instance)
            .ok_or("Subscription removed.")?;
        if fingerprint(current)? != self.before || fingerprint(source)? != self.after {
            return Err("Subscription changed. Review the release again.".into());
        }
        *current = source.clone();
        save(&self.player, &saved)
    }
}

struct Stage(PathBuf);
impl Drop for Stage {
    fn drop(&mut self) {
        if fs::symlink_metadata(&self.0)
            .is_ok_and(|m| m.is_dir() && !crate::instance_actions::linked(&m))
        {
            let _ = fs::remove_dir_all(&self.0);
        }
    }
}

fn changed(pack: &Pack, other: &Pack) -> BTreeMap<String, String> {
    let previous = other.files();
    pack.files()
        .into_iter()
        .filter_map(|(path, hash)| {
            if previous.get(&path) == Some(&hash) {
                return None;
            }
            Some((path.strip_prefix("mods/")?.to_string(), hash))
        })
        .collect()
}

fn verify_runtime(
    game: &Path,
    stage: &Path,
    retired: &BTreeMap<String, String>,
    next: &crate::InstanceConfig,
) -> R<()> {
    let mut jars = Vec::new();
    for folder in [&game.join("mods"), stage] {
        for entry in fs::read_dir(folder).map_err(|e| e.to_string())? {
            let entry = entry.map_err(|e| e.to_string())?;
            let name = entry.file_name().to_string_lossy().into_owned();
            if name.starts_with('.')
                || !name.ends_with(".jar")
                || (folder != stage && retired.contains_key(&name))
            {
                continue;
            }
            jars.push((name, entry.path()));
        }
    }
    let issues = crate::pack_compatibility::runtime::inspect_with_instance(
        &jars,
        &next.version,
        next.loader_version.as_deref().ok_or("Missing Fabric Loader version.")?,
        Some(next),
    )?;
    if let Some(problem) = issues.into_values().flatten().next() {
        return Err(format!("{problem} Resolve this in Mods before updating."));
    }
    Ok(())
}

fn download_changes(
    app: &tauri::AppHandle,
    id: &str,
    stage: &Path,
    prior: &Pack,
    next: &Pack,
    cancel: &AtomicBool,
) -> R<usize> {
    let before = prior.files();
    let downloads: Vec<_> = next
        .manifest
        .files
        .iter()
        .filter(|f| before.get(&f.path) != f.hashes.sha512.as_ref())
        .collect();
    let after = next.files();
    let backup: u64 = prior
        .manifest
        .files
        .iter()
        .filter(|f| after.get(&f.path) != f.hashes.sha512.as_ref())
        .map(|f| f.file_size.unwrap_or_default())
        .sum();
    let bytes: u64 = downloads
        .iter()
        .map(|f| f.file_size.unwrap_or_default())
        .sum();
    if bytes + backup > crate::import_output_limit(stage)? {
        return Err("Free more disk space for the update and rollback files.".into());
    }
    if downloads.is_empty() {
        return Ok(0);
    }
    let client = crate::pack_http_client()?;
    let cursor = AtomicUsize::new(0);
    let done = Mutex::new(0usize);
    let stopped = AtomicBool::new(false);
    let workers = crate::DOWNLOAD_WORKERS
        .load(Ordering::Relaxed)
        .clamp(1, 3)
        .min(downloads.len());
    let worker = || -> R<()> {
        while !cancel.load(Ordering::SeqCst) && !stopped.load(Ordering::Relaxed) {
            let Some(file) = downloads.get(cursor.fetch_add(1, Ordering::Relaxed)) else {
                break;
            };
            let target = stage.join(file.path.strip_prefix("mods/").ok_or("Invalid mod path.")?);
            if let Err(error) = crate::download_verified_pack_file(
                &client,
                &file.downloads[0],
                &target,
                file.hashes.sha512.as_deref().ok_or("Missing checksum.")?,
                file.file_size,
                crate::PACK_FILE_LIMIT,
                Some(cancel),
            ) {
                stopped.store(true, Ordering::Relaxed);
                return Err(error);
            }
            let mut done = done.lock().map_err(|_| "Pack update stopped.")?;
            *done += 1;
            crate::emit_launch(
                app,
                id,
                "installing",
                5 + (45 * *done / downloads.len()) as u8,
                format!(
                    "{} unchanged · {} of {} downloaded",
                    next.manifest.files.len() - downloads.len(),
                    *done,
                    downloads.len()
                ),
            );
        }
        Ok(())
    };
    std::thread::scope(|scope| -> R<()> {
        let tasks: Vec<_> = (0..workers).map(|_| scope.spawn(&worker)).collect();
        for task in tasks {
            task.join().map_err(|_| "Pack download stopped.")??;
        }
        Ok(())
    })?;
    if cancel.load(Ordering::SeqCst) {
        return Err("__cancelled__".into());
    }
    Ok(downloads.len())
}

fn update(
    app: &tauri::AppHandle,
    player: &str,
    id: &str,
    prior: Source,
    source: Source,
    cancel: &AtomicBool,
) -> R<usize> {
    guard(player)?;
    prior.pack.validate()?;
    source.pack.validate()?;
    if prior.repo_id != source.repo_id
        || prior.owner_id != source.owner_id
        || version(&source.pack.version)? <= version(&prior.pack.version)?
    {
        return Err("Subscription changed. Review the update again.".into());
    }
    maintenance::restore_before_play(&crate::load_instance(id)?)?;
    let _edit = crate::workspace_install::updates::github_edit_lease(id, true)?;
    let old = crate::load_instance(id)?;
    let game = crate::readable_instance_root(&old, true)?;
    if !old.visible
        || old.id != id
        || old.featured_pack.is_some()
        || !old.loader.eq_ignore_ascii_case("fabric")
        || old.version != prior.pack.manifest.minecraft_version
        || old.loader_version.as_deref() != Some(prior.pack.manifest.loader_version.as_str())
    {
        return Err("The linked instance or its Minecraft or Fabric version changed. Check it before updating.".into());
    }
    crate::instance_ownership::verify(&crate::bloom_data_dir()?, id, game)
        .map_err(|_| "Could not verify the linked instance folder. The update stopped.")?;
    let disabled = files::validate(game, &prior.pack, &source.pack, cancel)?;
    let installed = files::local_pack(&prior.pack, &disabled.previous);
    let updated = files::local_pack(&source.pack, &disabled.next);
    let path = game.join(format!(".delight-github-{}", uuid::Uuid::new_v4()));
    fs::create_dir(&path).map_err(|e| e.to_string())?;
    let stage = Stage(path);
    let count = download_changes(app, id, &stage.0, &installed, &updated, cancel)?;
    let originals = changed(&installed, &updated);
    let incoming = changed(&updated, &installed);
    let mut next = old.clone();
    next.version
        .clone_from(&source.pack.manifest.minecraft_version);
    next.loader_version = Some(source.pack.manifest.loader_version.clone());
    crate::emit_launch(app, id, "installing", 52, "Checking Fabric dependencies");
    verify_runtime(game, &stage.0, &originals, &next)?;
    crate::github_update_runtime::prepare(app, &old, &next, cancel)?;
    crate::emit_launch(app, id, "installing", 96, "Verifying pack changes");
    if files::validate_staged(game, &stage.0, &prior.pack, &source.pack, cancel)? != disabled {
        return Err("The enabled mods changed during the update. Please retry.".into());
    }
    let receipt = Receipt {
        player: player.into(),
        instance: id.into(),
        before: fingerprint(&prior)?,
        after: fingerprint(&source)?,
        reviewed: Some(source),
    };
    let _lock = LOCK.lock().map_err(|_| "Pack library unavailable.")?;
    guard(player)?;
    receipt.check_root(game)?;
    let saved = library(player)?;
    if fingerprint(saved.following.get(id).ok_or("Subscription removed.")?)? != receipt.before {
        return Err("Subscription changed. Review the release again.".into());
    }
    crate::emit_launch(
        app,
        id,
        "installing",
        98,
        if old.version == next.version {
            "Applying verified changes"
        } else {
            "Backing up worlds and applying verified changes"
        },
    );
    maintenance::commit_github(&old, &next, originals, incoming, &stage.0, cancel, receipt)?;
    Ok(count)
}

pub(super) fn start(
    app: &tauri::AppHandle,
    player: &str,
    id: &str,
    prior: Source,
    source: Source,
) -> R<()> {
    crate::instance_actions::validate_id(id)?;
    let state = app.state::<crate::LauncherState>();
    let activity = crate::reserve_update_activity(&state)?;
    let cancel = state.cancel_requested.clone();
    cancel.store(false, Ordering::SeqCst);
    let (app, player, id) = (app.clone(), player.to_string(), id.to_string());
    std::thread::Builder::new()
        .name("github-pack-update".into())
        .spawn(move || {
            crate::emit_launch(&app, &id, "installing", 1, "Checking installed mods");
            let result = update(&app, &player, &id, prior, source, &cancel);
            drop(activity);
            match result {
                Ok(count) => crate::emit_launch(
                    &app,
                    &id,
                    "complete",
                    100,
                    format!("GitHub pack updated · {count} downloaded"),
                ),
                Err(e) if e == "__cancelled__" => {
                    crate::emit_launch(&app, &id, "cancelled", 0, "Pack update cancelled")
                }
                Err(e) => {
                    crate::emit_launch(&app, &id, "error", 0, format!("Pack update failed: {e}"))
                }
            }
        })
        .map_err(|e| e.to_string())?;
    Ok(())
}
