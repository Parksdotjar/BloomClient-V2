use super::{local, mods};
use crate::developer_api::actions::{Action, Permit, Target};
use tauri::Manager;

fn config(id: &str) -> Result<crate::InstanceConfig, String> {
    let c =
        local::managed(&crate::bloom_data_dir()?, id).map_err(|_| "Choose a managed instance.")?;
    if !c.visible || c.id.starts_with("-follow-") || !c.loader.eq_ignore_ascii_case("fabric") {
        return Err("Select a managed Fabric instance.".into());
    }
    Ok(c)
}
fn choice(c: &crate::InstanceConfig, key: &str, version: &str) -> Result<Target, String> {
    let fingerprint = local::fingerprint(c).map_err(|_| "Instance unavailable.")?;
    Ok(Target::new(
        Action::Install,
        format!("{} · {} · Fabric {} · {}", key, c.name, c.version, version),
        &c.id,
        key,
        &fingerprint,
    ))
}
pub(crate) fn developer_mods() -> Result<Vec<Target>, String> {
    let mut out = Vec::new();
    for instance in crate::list_instances_blocking()?.iter().take(500) {
        if !instance.loader.eq_ignore_ascii_case("fabric") {
            continue;
        }
        let Ok(c) = config(&instance.id) else {
            continue;
        };
        for (key, version) in mods::developer_releases(&c.version) {
            if let Ok(t) = choice(&c, key, version) {
                out.push(t)
            }
        }
    }
    Ok(out)
}
fn checked(p: &Permit) -> Result<crate::InstanceConfig, String> {
    p.check()?;
    let c = config(&p.target.instance)?;
    let (key, version) = mods::developer_releases(&c.version)
        .into_iter()
        .find(|(key, _)| *key == p.target.item)
        .ok_or("Unsupported release.")?;
    if !p.target.matches(&choice(&c, key, version)?) || !super::is_current(&p.player) {
        return Err("Instance or player changed. Review permissions.".into());
    }
    Ok(c)
}
pub(crate) async fn developer_install(app: &tauri::AppHandle, p: Permit) -> Result<(), String> {
    let state = app.state::<crate::LauncherState>();
    let reservation = crate::reserve_update_activity(&state)?;
    let task = p.clone();
    let c = tauri::async_runtime::spawn_blocking(move || checked(&task))
        .await
        .map_err(|_| "Instance check stopped.")??;
    let keys = vec![p.target.item.clone()];
    let data = mods::fetch(&c.version, &keys)
        .await
        .map_err(|_| "Verified download unavailable.")?;
    tauri::async_runtime::spawn_blocking(move || {
        let _reservation = reservation;
        let _lease = crate::workspace_install::updates::edit_lease(&p.target.instance)?;
        let c = checked(&p)?;
        p.check()?;
        mods::apply(&c, "install", &keys, &data).map_err(|_| {
            "Install blocked. Check dependencies and existing mod versions.".to_string()
        })
    })
    .await
    .map_err(|_| "Install worker stopped.")?
}
