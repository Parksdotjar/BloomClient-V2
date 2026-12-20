use super::{local, mods, new_instance, profile, valid_name};
use crate::InstanceConfig;
use serde::Deserialize;
use serde_json::{json, Value};
use std::{fs, io::Write, path::Path};

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub(super) struct Source {
    name: String,
    minecraft: String,
    loader: String,
    #[serde(rename = "memoryMiB")]
    memory: u32,
}
#[derive(Deserialize)]
#[serde(tag = "type", deny_unknown_fields, rename_all = "camelCase")]
pub(super) enum Task {
    Optimized {
        name: String,
        minecraft: String,
        plan: profile::Plan,
        projects: Vec<String>,
        preferences: Value,
    },
    Edit {
        source: Source,
        rename: Option<String>,
        #[serde(rename = "memoryMiB")]
        memory: Option<u32>,
    },
    Archive {
        source: Source,
    },
    Mods {
        source: Source,
        action: String,
        projects: Vec<String>,
    },
    Settings {
        preferences: Value,
    },
}
pub(super) fn target(root: &Path, src: &Source) -> Result<InstanceConfig, ()> {
    let mut matches = crate::list_instances_blocking()
        .map_err(|_| ())?
        .into_iter()
        .filter(|i| i.name.eq_ignore_ascii_case(&src.name));
    let item = matches.next().ok_or(())?;
    if matches.next().is_some() || item.id.starts_with("-follow-") {
        return Err(());
    }
    let config = local::managed(root, &item.id)?;
    if !config.visible
        || config.name != src.name
        || config.version != src.minecraft
        || !config.loader.eq_ignore_ascii_case(&src.loader)
        || config.memory != src.memory
    {
        return Err(());
    }
    Ok(config)
}
fn update(
    root: &Path,
    mut config: InstanceConfig,
    rename: Option<String>,
    memory: Option<u32>,
) -> Result<InstanceConfig, ()> {
    let path = root.join("instances").join(format!("{}.json", config.id));
    let mut json: Value =
        serde_json::from_slice(&fs::read(&path).map_err(|_| ())?).map_err(|_| ())?;
    if json != serde_json::to_value(&config).map_err(|_| ())? {
        return Err(());
    }
    if let Some(name) = rename {
        if !valid_name(&name) {
            return Err(());
        }
        config.name = name;
        json["name"] = json!(config.name);
    }
    if let Some(heap) = memory {
        if !(1024..=16384).contains(&heap) {
            return Err(());
        }
        config.memory = heap;
        json["memory"] = json!(heap);
    }
    crate::instance_ownership::replace_json(&path, &json).map_err(|_| ())?;
    Ok(config)
}
fn create(
    root: &Path,
    draft: InstanceConfig,
    plan: &profile::Plan,
    projects: &[String],
    bytes: &mods::Bundle,
) -> Result<InstanceConfig, ()> {
    crate::prepare_instance_in(root, draft, None, |config| {
        mods::apply(config, "install", projects, bytes)
            .map_err(|_| "Unable to verify performance mods.")?;
        let mut options = fs::File::create_new(Path::new(&config.directory).join("options.txt"))
            .map_err(|e| e.to_string())?;
        writeln!(
            options,
            "renderDistance:{}\nsimulationDistance:{}\nmaxFps:{}\nenableVsync:false",
            plan.render, plan.simulation, plan.fps
        )
        .map_err(|e| e.to_string())
    })
    .map_err(|_| ())
}
pub(super) async fn run(task: Task, player: String, max_fps: u32) -> Result<(bool, Value), ()> {
    let root = crate::bloom_data_dir().map_err(|_| ())?;
    let bytes = match &task {
        Task::Optimized {
            name,
            minecraft,
            projects,
            plan,
            ..
        } => {
            if !valid_name(name)
                || plan.memory < 2048
                || !plan.still_safe(&profile::recommendation(true, max_fps))
            {
                return Err(());
            }
            let (mods, loader, versions) = tokio::join!(
                mods::fetch(minecraft, projects),
                crate::fabric_loader::available(minecraft),
                crate::get_minecraft_releases()
            );
            loader.map_err(|_| ())?;
            if !versions
                .map_err(|_| ())?
                .iter()
                .any(|r| r["id"] == *minecraft)
            {
                return Err(());
            }
            mods?
        }
        Task::Mods {
            source,
            action,
            projects,
        } if matches!(action.as_str(), "install" | "update") => {
            mods::fetch(&source.minecraft, projects).await?
        }
        _ => mods::Bundle::new(),
    };
    tauri::async_runtime::spawn_blocking(move || {
        if !super::is_current(&player) {
            return Err(());
        }
        let unique = |name: &str| -> Result<(), ()> {
            if crate::list_instances_blocking()
                .map_err(|_| ())?
                .iter()
                .any(|i| i.name.eq_ignore_ascii_case(name))
            {
                return Err(());
            }
            Ok(())
        };
        match task {
            Task::Settings { preferences } => return Ok((true, preferences)),
            Task::Optimized {
                name,
                minecraft,
                projects,
                plan,
                preferences,
            } => {
                unique(&name)?;
                let config = create(
                    &root,
                    new_instance(name, minecraft, "Fabric".into(), plan.memory),
                    &plan,
                    &projects,
                    &bytes,
                )?;
                return Ok((
                    local::remember(&root, &player, &config).is_ok(),
                    preferences,
                ));
            }
            Task::Edit {
                source,
                rename,
                memory,
            } => {
                if let Some(name) = &rename {
                    unique(name)?
                }
                let config = target(&root, &source)?;
                let tracked = local::changes(&root, &player, None)?
                    .as_array()
                    .ok_or(())?
                    .iter()
                    .any(|c| c["id"] == config.id);
                let edited = update(&root, config, rename, memory)?;
                if tracked {
                    let _ = local::remember(&root, &player, &edited);
                }
            }
            Task::Archive { source } => {
                let config = target(&root, &source)?;
                local::remember(&root, &player, &config)?;
                local::changes(&root, &player, Some((&config.id, false)))?;
            }
            Task::Mods {
                source,
                action,
                projects,
            } => {
                let config = target(&root, &source)?;
                mods::apply(&config, &action, &projects, &bytes)?;
            }
        }
        Ok((true, Value::Null))
    })
    .await
    .map_err(|_| ())?
}

#[cfg(test)]
#[path = "adaptive_tests.rs"]
mod tests;
