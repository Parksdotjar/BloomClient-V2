use crate::{
    content_transfer, fabric_loader, instance_actions, pack_compatibility,
    pack_compatibility::dependencies::catalog::{collect_providers, has_provider},
    InstanceConfig,
};

use serde_json::Value;
use std::{
    collections::{BTreeMap, BTreeSet},
    fs,
    io::ErrorKind,
    path::{Path, PathBuf},
};
const CHANGED: &str = "These mod files changed. Reopen Dependencies.";
type Inventory = BTreeMap<String, Vec<ModFile>>;
type Providers = BTreeMap<String, BTreeSet<String>>;

#[derive(Clone)]
struct ModFile {
    path: PathBuf,
    file_name: String,
    meta: Value,
}

fn inventory(folder: &Path) -> Result<Inventory, String> {
    let meta = match fs::symlink_metadata(folder) {
        Ok(meta) => meta,
        Err(error) if error.kind() == ErrorKind::NotFound => return Ok(Inventory::new()),
        Err(error) => return Err(error.to_string()),
    };
    if !meta.is_dir() || instance_actions::linked(&meta) {
        return Err("The Mods folder must be a regular local directory.".into());
    }
    let mut files = Inventory::new();
    for entry in fs::read_dir(folder).map_err(|error| error.to_string())? {
        let entry = entry.map_err(|error| error.to_string())?;
        let Ok(file_name) = entry.file_name().into_string() else {
            continue;
        };
        let metadata = fs::symlink_metadata(entry.path()).map_err(|error| error.to_string())?;
        if instance_actions::linked(&metadata)
            || !pack_compatibility::fabric_discovers_file(&file_name, &metadata)
        {
            continue;
        }
        let path = entry.path();
        let Ok(Some(meta)) = content_transfer::manifest(&path, "mods") else {
            continue;
        };
        if let Some(id) = pack_compatibility::fabric_primary_id(&meta) {
            files.entry(id.to_owned()).or_default().push(ModFile {
                path,
                file_name,
                meta,
            });
        }
    }
    for group in files.values_mut() {
        group.sort_by(|a, b| a.file_name.cmp(&b.file_name));
    }
    Ok(files)
}

fn providers(
    config: &InstanceConfig,
    files: &Inventory,
    removed: &BTreeSet<&str>,
) -> Result<Providers, String> {
    let mut result = Providers::new();
    result.insert("minecraft".into(), BTreeSet::from([config.version.clone()]));
    if let Some(loader) = fabric_loader::current_version(config) {
        if files.values().flatten().any(|file| ["depends", "breaks", "conflicts"].iter()
            .any(|field| file.meta[*field].get("mixinextras").is_some())) {
            crate::pack_compatibility::runtime::add_local_loader_providers(&mut result, &loader);
        }
        result.insert("fabricloader".into(), BTreeSet::from([loader]));
    }
    let mut budget = 128 * 1024 * 1024;
    for file in files
        .values()
        .flatten()
        .filter(|item| !removed.contains(item.file_name.as_str()))
    {
        collect_providers(
            fs::File::open(&file.path).map_err(|_| CHANGED)?,
            &mut result,
            &mut budget,
            0,
        );
    }
    if budget == 0 {
        return Err(
            "Delight could not verify all bundled dependencies. Review this version in Mods."
                .into(),
        );
    }
    pack_compatibility::runtime::add_animation_provider(
        &mut result,
        config,
        files.values().flatten().filter(|f| !removed.contains(f.file_name.as_str())).map(|f| &f.path),
    )?;
    Ok(result)
}

#[tauri::command]
pub(crate) async fn inspect_dependencies(instance_id: String) -> Result<Vec<Value>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        instance_actions::validate_id(&instance_id)?;
        let config = crate::load_instance(&instance_id)?;
        if !config.loader.eq_ignore_ascii_case("fabric") {
            return Err("Dependency review requires Fabric.".into());
        }
        let files = inventory(&crate::readable_instance_root(&config, true)?.join("mods"))?;
        let available = providers(&config, &files, &BTreeSet::new())?;
        Ok(dependency_rows(&files, &available))
    })
    .await
    .map_err(|_| "Could not read the installed mod manifests.")?
}

fn dependency_rows(files: &Inventory, available: &Providers) -> Vec<Value> {
    let mut rows = Vec::new();
    for (id, group) in files {
        for file in group {
            if file.meta["environment"] == "server" {
                continue;
            }
            let mut needs = Vec::new();
            let mut warnings = Vec::new();
            if group.len() > 1 {
                warnings.push(format!("Multiple versions of {id}"));
            }
            for field in ["depends", "breaks", "conflicts"] {
                let Some(map) = file.meta[field].as_object() else {
                    continue;
                };
                for (key, predicate) in map {
                    if key == "mixinextras" {
                        if available.contains_key(key)
                            && (field == "depends") != has_provider(available, key, predicate, field == "depends")
                        {
                            warnings.push("Check Fabric Loader’s bundled MixinExtras version.".into());
                        }
                        continue;
                    }
                    if field == "depends" {
                        needs.push(key);
                    }
                    if key == "java" || (key == "fabricloader" && !available.contains_key(key)) {
                        continue;
                    }
                    let matched = has_provider(available, key, predicate, field == "depends");
                    if field == "depends" && !matched {
                        warnings.push(format!("Needs {key} {predicate}"));
                    } else if field != "depends" && matched {
                        warnings.push(format!("Conflicts with {key} {predicate}"));
                    }
                }
            }
            rows.push(serde_json::json!({"id":id,"name":file.meta["name"].as_str().unwrap_or(id),"file":file.file_name,"needs":needs,"warnings":warnings}));
        }
    }
    rows.sort_by_key(|r| r["warnings"].as_array().unwrap().is_empty());
    rows
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn loader_libraries_are_not_actionable_mod_dependencies() {
        let file = ModFile {
            path: "app.jar".into(),
            file_name: "app.jar".into(),
            meta: serde_json::json!({"depends":{"mixinextras":">=0.5.4","library":"*"}}),
        };
        let files = Inventory::from([("app".into(), vec![file])]);
        let mut available = Providers::new();
        for (version, count) in [(None, 1), (Some("0.3.5"), 2), (Some("0.5.5"), 1)] {
            if let Some(version) = version {
                available.insert("mixinextras".into(), [version.into()].into());
            }
            let row = &dependency_rows(&files, &available)[0];
            assert_eq!(row["needs"], serde_json::json!(["library"]));
            assert_eq!(row["warnings"].as_array().unwrap().len(), count);
        }
    }
}


#[cfg(test)]
mod audit_147_animation {
    use super::*;

    #[test]
    fn dependencies_accepts_the_renderer_launch_library() {
        let name = "bloom-cosmetics-26.4.jar";
        let Some(bundle) = crate::cosmetics::published_bundle("26.4", name) else { return };
        let root = Path::new(env!("CARGO_MANIFEST_DIR")).join("target").join(uuid::Uuid::new_v4().to_string());
        let mods = root.join("mods");
        fs::create_dir_all(&mods).unwrap();
        let config: InstanceConfig = serde_json::from_value(serde_json::json!({
            "name":"Demo","id":"demo","version":"26.4","loader":"Fabric","loaderVersion":"0.20.1",
            "memory":4096,"java":"Automatic","directory":root,"jvmArguments":"","mods":true,
            "resourcePacks":true,"shaderPacks":false,"config":true,"customResolution":false,"visible":true,"shortcut":false
        })).unwrap();
        let renderer = mods.join(name);
        fs::write(&renderer, bundle).unwrap();
        let animation = crate::cosmetics::animation_bundle(&config, &renderer).unwrap().expect("launch must supply PAL");
        assert!(!animation.is_empty());
        let files = inventory(&mods).unwrap();
        let available = providers(&config, &files, &BTreeSet::new()).unwrap();
        let rows = dependency_rows(&files, &available);
        let row = rows.iter().find(|r| r["file"] == name).unwrap();
        let warnings = row["warnings"].as_array().unwrap();
        // A disabled renderer cannot supply the library. An actual provider
        // still wins when the launcher has another version available.
        let id = "player_animation_library";
        assert!(available.contains_key(id));
        let mut installed = Providers::from([(id.to_owned(), BTreeSet::from(["1.0".to_owned()]))]);
        pack_compatibility::runtime::add_animation_provider(&mut installed, &config, std::iter::once(&renderer)).unwrap();
        assert_eq!(installed[id], BTreeSet::from(["1.0".to_owned()]));
        fs::rename(&renderer, mods.join(format!("{name}.disabled"))).unwrap();
        let inactive = providers(&config, &inventory(&mods).unwrap(), &BTreeSet::new()).unwrap();
        assert!(!inactive.contains_key(id));
        fs::remove_dir_all(root).unwrap();
        assert!(!warnings.iter().any(|v| v.as_str().is_some_and(|msg| msg.contains("player_animation_library"))),
            "The verified launch bundle is present but Dependencies warns: {warnings:?}");
    }
}
