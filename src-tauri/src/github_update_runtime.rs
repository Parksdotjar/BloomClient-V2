//! Prepare shared Minecraft, Fabric and Java files before activating a GitHub update.
use crate::InstanceConfig;
use std::{
    fs,
    path::PathBuf,
    sync::atomic::{AtomicBool, Ordering},
};

struct Scratch {
    directory: PathBuf,
    receipt: String,
}

impl Drop for Scratch {
    fn drop(&mut self) {
        crate::cache::forget_json("launch-installations", &self.receipt);
        if fs::symlink_metadata(&self.directory)
            .is_ok_and(|m| m.is_dir() && !crate::instance_actions::linked(&m))
        {
            let _ = fs::remove_dir_all(&self.directory);
        }
    }
}

pub(crate) fn prepare(
    app: &tauri::AppHandle,
    old: &InstanceConfig,
    next: &InstanceConfig,
    cancel: &AtomicBool,
) -> Result<(), String> {
    let check = || {
        if cancel.load(Ordering::SeqCst) {
            Err("__cancelled__".to_owned())
        } else {
            Ok(())
        }
    };
    check()?;
    if next.id != old.id
        || next.directory != old.directory
        || !next.loader.eq_ignore_ascii_case("fabric")
    {
        return Err("The GitHub pack instance changed. Review the update again.".into());
    }
    if old.version == next.version && old.loader_version == next.loader_version {
        return Ok(());
    }
    let loader = next
        .loader_version
        .as_deref()
        .ok_or("Missing Fabric Loader version.")?;
    crate::fabric_loader::requested_change(next, Some(loader))?;
    if !crate::workspace_player::safe_path_component(&next.version) {
        return Err("Invalid Minecraft release.".into());
    }

    // The normal installer reconciles Fabric API and cosmetics in config.directory.
    // Give it an isolated directory and synthetic cache identity. Only the release
    // transaction may write to the subscribed instance or change its loader pin.
    let data = crate::bloom_data_dir()?;
    let shared = data.join("minecraft");
    let mut runtime = next.clone();
    runtime.id = format!("github-runtime-{}", uuid::Uuid::new_v4());
    let directory = data.join(format!(".{}", runtime.id));
    runtime.directory = directory
        .to_str()
        .ok_or("Invalid runtime staging path.")?
        .to_owned();
    fs::create_dir(&directory).map_err(|e| e.to_string())?;
    let scratch = Scratch {
        directory,
        receipt: crate::launch_cache::key(&runtime, &shared),
    };
    let installed = crate::install_instance_files(app, &old.id, &runtime, &shared, cancel, 55, 89)?;
    drop(scratch);
    check()?;

    // Resolve the same Java requirement as the normal launch path, including older releases.
    let merged = mc_launcher_core::launcher::Launcher::new(&shared)
        .load_version(&installed)
        .map_err(|e| format!("Minecraft metadata could not be loaded: {e}"))?;
    let major = merged
        .java_version
        .map_or(8, |j| j.major_version.max(8) as u32);
    crate::emit_launch(
        app,
        &old.id,
        "installing",
        89,
        format!("Checking Java {major}"),
    );
    crate::selected_java(app, &old.id, &runtime, major, cancel)?;
    check()
}
