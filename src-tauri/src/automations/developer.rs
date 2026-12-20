use super::*;
use crate::developer_api::actions::{Action, Permit, Target};

fn launch_choice(c: &InstanceConfig) -> R<Target> {
    let config = serde_json::to_string(c).map_err(|_| "Cannot identify instance.")?;
    Ok(Target::new(
        Action::Launch,
        format!("{} · {} · {}", c.name, c.version, c.loader),
        &c.id,
        "",
        &format!("{}|{}", binding(c)?, config),
    ))
}
pub(crate) fn developer_launch_check(p: &Permit, c: &InstanceConfig) -> R<()> {
    p.check()?;
    if owner()? != p.player
        || !p.target.matches(&launch_choice(c)?)
        || !p.target.matches(&launch_choice(&target(&c.id)?)?)
    {
        return Err("Instance or profile changed. Review permissions again.".into());
    }
    Ok(())
}
fn backup_choice(c: &InstanceConfig, world: &str) -> R<Target> {
    let bind = format!("{}|{}", binding(c)?, play::world_key(c, world)?);
    Ok(Target::new(
        Action::Backup,
        format!("{} · {} · {}", c.name, world, c.version),
        &c.id,
        world,
        &bind,
    ))
}

// A routine must not smuggle another capability (including network access,
// arbitrary child routines, game launches or file writes) through the run grant.
fn eligible(rule: &Routine) -> bool {
    use Kind::*;
    rule.enabled
        && rule.nodes.first().is_some_and(|n| n.kind == Manual)
        && rule.nodes.iter().all(|n| {
            !n.breakpoint
                && matches!(
                    n.kind,
                    Manual
                        | Note
                        | Notify
                        | Format
                        | Uppercase
                        | Lowercase
                        | FirstLine
                        | Length
                        | Trim
                        | Clock
                        | GameRunning
                        | CanLaunch
                        | HasResult
                        | Contains
                        | Equals
                        | Weekday
                        | BeforeHour
                        | AfterHour
                        | IsWeekend
                        | Cooldown
                        | HasMods
                        | DisabledMods
                        | IsFabric
                        | VersionIs
                        | LoaderIs
                        | HasWorlds
                        | HasBackup
                        | ModCount
                        | WorldCount
                        | BackupCount
                        | InstanceInfo
                        | Theme
                        | ThemeMode
                        | Accent
                        | Snow
                        | SidebarMode
                        | HomeMode
                        | AvatarMotion
                        | Sound
                )
        })
}
fn routine_choice(rule: &Routine, db: &Store) -> R<Target> {
    if !eligible(rule) {
        return Err("Only enabled local manual routines are supported.".into());
    }
    let config = scope(&rule.instance)?;
    let binding = fingerprint(&config, rule)?;
    if db.bindings.get(&rule.id) != Some(&binding) {
        return Err("Review this routine again.".into());
    }
    let effects = rule
        .nodes
        .iter()
        .skip(1)
        .map(|n| format!("{:?}", n.kind))
        .collect::<Vec<_>>()
        .join(", ");
    Ok(Target::new(
        Action::Run,
        format!("{} · revision {} · {}", rule.name, rule.revision, effects),
        &rule.instance,
        &rule.id,
        &json!([rule, binding]).to_string(),
    ))
}

pub(crate) fn developer_targets(player: &str) -> R<Vec<Target>> {
    if owner()? != player {
        return Err("Account changed.".into());
    }
    let mut targets = Vec::new();
    let root = crate::bloom_data_dir()?;
    let default = crate::platform::game_directory()?.join("instances");
    for c in crate::list_instances_blocking()?.iter().take(500) {
        let Ok(current) = target_at(&root, &default, &c.id) else {
            continue;
        };
        if let Ok(choice) = launch_choice(&current) {
            targets.push(choice)
        }
        let row = library_row(&root, &default, &current);
        if let Some(worlds) = row["worlds"].as_array() {
            for world in worlds.iter().filter_map(Value::as_str).take(100) {
                if let Ok(choice) = backup_choice(&current, world) {
                    targets.push(choice)
                }
            }
        }
    }
    if let Ok(db) = Store::read_library(&home(player, false)?, false) {
        for r in &db.rules {
            if let Ok(choice) = routine_choice(r, &db) {
                targets.push(choice)
            }
        }
    }
    Ok(targets)
}

pub(crate) fn developer_execute(app: &tauri::AppHandle, p: &Permit, backup: bool) -> R<bool> {
    let _writer = WRITER.try_lock().map_err(|_| "Automations are busy.")?;
    let epoch = EPOCH.load(Ordering::Acquire);
    p.check()?;
    if owner()? != p.player {
        return Err("Account changed.".into());
    }
    let dir = home(&p.player, true)?;
    let mut db = Store::load(&dir)?;
    if db.paused {
        return Err("Resume Automations first.".into());
    }
    let r = if backup {
        let c = target(&p.target.instance)?;
        if !p.target.matches(&backup_choice(&c, &p.target.item)?) {
            return Err("World changed. Review permissions.".into());
        }
        let r:Routine=serde_json::from_value(json!({"id":uid(),"revision":1,"name":"Local API backup",
            "instance":c.id,"world":p.target.item,"enabled":true,
            "nodes":[{"id":1,"kind":"manual","x":0,"y":0,"next":2},{"id":2,"kind":"backup","x":200,"y":0}]}))
            .map_err(|_|"Cannot prepare backup.")?;
        db.bindings.insert(r.id.clone(), binding(&c)?);
        r
    } else {
        let r = db
            .rules
            .iter()
            .find(|r| r.id == p.target.item)
            .cloned()
            .ok_or("Routine unavailable.")?;
        if !p.target.matches(&routine_choice(&r, &db)?) {
            return Err("Routine changed. Review permissions.".into());
        }
        r
    };
    let e = Event::new(Kind::Manual, r.instance.clone());
    p.check()?;
    run_guarded(app, &p.player, &dir, &mut db, &r, &e, epoch, Some(p))?;
    match db.activity.first().map(|a| a.status.as_str()) {
        Some("Complete") => Ok(true),
        Some("Skipped") => Ok(false),
        _ => Err("Action failed. Check Automations activity.".into()),
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn manual_routines_cannot_launder_other_actions() {
        let mut r:Routine=serde_json::from_value(json!({"id":uid(),"revision":1,"name":"Test","instance":"","world":"","enabled":true,
          "nodes":[{"id":1,"kind":"manual","x":0,"y":0,"next":2},{"id":2,"kind":"note","text":"Local","x":200,"y":0}]})).unwrap();
        assert!(eligible(&r));
        r.enabled = false;
        assert!(!eligible(&r));
        r.enabled = true;
        for kind in [
            Kind::McpTool,
            Kind::LaunchGame,
            Kind::Backup,
            Kind::RunRoutine,
            Kind::DiscordStatus,
            Kind::FolderImage,
            Kind::ArchiveShots,
        ] {
            r.nodes[1].kind = kind;
            assert!(!eligible(&r))
        }
    }
}
