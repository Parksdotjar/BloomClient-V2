//! Local graph host. Provider calls require a reviewed, pinned graph.
mod actions;
mod developer;
pub(crate) use developer::{developer_execute,developer_targets,developer_launch_check};
pub(crate) mod bridge;
mod debug;
mod graph;
mod logic;
mod play;
mod providers;
mod snapshot;

use crate::InstanceConfig;
use graph::{Event, Kind, Routine};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::{
    fs,
    path::{Path, PathBuf},
    sync::{
        atomic::{AtomicBool, AtomicU64, Ordering},
        Mutex,
    },
    time::{Duration, Instant},
};
use tauri::{Emitter, Manager};
type R<T> = Result<T, String>;
static WRITER: Mutex<()> = Mutex::new(());
static EPOCH: AtomicU64 = AtomicU64::new(0);
static REVIEW: Mutex<Option<Approval>> = Mutex::new(None);
pub(super) static CAPTURING: AtomicBool = AtomicBool::new(false);
struct Idle;
impl Drop for Idle {
    fn drop(&mut self) {
        CAPTURING.store(false, Ordering::Release)
    }
}
fn idle(state: &crate::LauncherState) -> R<Idle> {
    let active = state.launch_active.lock().map_err(|_| "Launcher busy.")?;
    if *active
        || state.game_running.load(Ordering::SeqCst)
        || state.content_install_active.load(Ordering::SeqCst)
        || CAPTURING.swap(true, Ordering::AcqRel)
    {
        return Err("Wait for Minecraft and downloads to stop.".into());
    }
    Ok(Idle)
}
fn now() -> u64 {
    std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap_or_default()
        .as_millis() as u64
}
fn uid() -> String {
    uuid::Uuid::new_v4().to_string()
}
fn valid_id(id: &str) -> R<()> {
    if uuid::Uuid::parse_str(id).is_ok_and(|u| u.to_string() == id) {
        Ok(())
    } else {
        Err("Invalid reference.".into())
    }
}
fn owner() -> R<String> {
    crate::read_account_store_checked()?
        .active_id
        .and_then(|s| uuid::Uuid::parse_str(&s).ok())
        .map(|s| s.to_string())
        .ok_or("Sign in to Minecraft to use Automations.".into())
}
fn home(player: &str, create: bool) -> R<PathBuf> {
    valid_id(player)?;
    let base = crate::bloom_data_dir()?.join("Automations");
    if create {
        snapshot::folder(&base)?
    } else if base.exists() {
        snapshot::ordinary(&base, true)?;
    }
    let dir = base.join(player);
    if create {
        snapshot::folder(&dir)?
    } else if dir.exists() {
        snapshot::ordinary(&dir, true)?;
    }
    Ok(dir)
}
fn scope(id: &str) -> R<Option<InstanceConfig>> {
    if id.is_empty() {
        Ok(None)
    } else {
        target(id).map(Some)
    }
}
fn fingerprint(c: &Option<InstanceConfig>, r: &Routine) -> R<String> {
    let mut result = match c {
        Some(v) => binding(v)?,
        None => "launcher".into(),
    };
    for source in r.nodes.iter().filter(|n| n.kind == Kind::InstanceValue) {
        let c = target(&source.text)?;
        result.push_str(&format!("|{}:{}", source.id, binding(&c)?));
    }
    result.push_str(&providers::bind(r));
    Ok(result)
}
fn instance(c: &Option<InstanceConfig>) -> R<&InstanceConfig> {
    c.as_ref().ok_or_else(|| "Select an instance.".into())
}
fn names(c: &Option<InstanceConfig>) -> (&str, &str) {
    c.as_ref()
        .map_or(("Launcher", ""), |v| (&v.name, &v.version))
}
fn target(id: &str) -> R<InstanceConfig> {
    target_at(
        &crate::bloom_data_dir()?,
        &crate::platform::game_directory()?.join("instances"),
        id,
    )
}
fn target_at(root: &Path, default: &Path, id: &str) -> R<InstanceConfig> {
    crate::instance_actions::validate_id(id)?;
    snapshot::ordinary(&root.join("instances"), true)?;
    if snapshot::ordinary(&root.join("instances").join(format!("{id}.json")), false)?.len()
        > 4 << 20
    {
        return Err("Invalid instance.".into());
    }
    let c = crate::load_instance_from(&root, id)?;
    if c.id != id || !c.visible {
        return Err("This instance is no longer available.".into());
    }
    crate::readable_instance_root(&c, true)?;
    crate::instance_ownership::verify_automation(root, default, id, Path::new(&c.directory))?;
    Ok(c)
}
fn library_row(root: &Path, default: &Path, item: &InstanceConfig) -> Value {
    let mut worlds = vec![];
    let mut destinations = vec![];
    let mut server_error = None;
    let mut names = std::collections::BTreeMap::new();
    let result = (|| -> R<()> {
        let c = target_at(root, default, &item.id)?;
        if c.directory != item.directory {
            return Err("Instance moved. Refresh the library.".into());
        }
        match crate::portal::automation_servers(&c) {
            Ok(servers) => {
                for (key, name, address) in servers {
                    destinations
                        .push(json!({"kind":"server","key":key,"name":name,"target":address}))
                }
            }
            Err(message) => server_error = Some(message),
        }
        let saves = Path::new(&c.directory).join("saves");
        if !saves.try_exists().map_err(|_| "Cannot check worlds.")? {
            return Ok(());
        }
        snapshot::ordinary(&saves, true)?;
        for entry in fs::read_dir(&saves)
            .map_err(|_| "Cannot read saves.")?
            .flatten()
        {
            let Some(w) = entry.file_name().to_str().map(str::to_owned) else {
                continue;
            };
            let p = entry.path();
            if snapshot::name(&w).is_err()
                || snapshot::ordinary(&p, true).is_err()
                || snapshot::ordinary(&p.join("level.dat"), false).is_err()
            {
                continue;
            }
            if let Some(title) = crate::portal::automation_world_name(&p) {
                if title != w {
                    names.insert(w.clone(), title);
                }
            }
            if let Ok(key) = play::world_key(&c, &w) {
                destinations.push(
                    json!({"kind":"world","key":key,"name":names.get(&w).unwrap_or(&w),"target":w}),
                )
            }
            worlds.push(w);
        }
        worlds.sort();
        Ok(())
    })();
    json!({"id":item.id,"name":item.name,"version":item.version,"loader":item.loader,"worlds":worlds,"destinations":destinations,"serverError":server_error,"worldNames":names,"warning":result.err()})
}
fn binding(c: &InstanceConfig) -> R<String> {
    use sha2::{Digest, Sha256};
    let mut h = Sha256::new();
    h.update(c.directory.as_bytes());
    h.update(c.version.as_bytes());
    let marker = Path::new(&c.directory).join(crate::instance_ownership::MARKER_FILE);
    match fs::symlink_metadata(&marker) {
        Ok(_) => {
            snapshot::ordinary(&marker, false)?;
            h.update(fs::read(marker).map_err(|_| "Cannot read instance marker.")?);
        }
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => {
            let path = Path::new(&c.directory);
            let meta = snapshot::ordinary(path, true)?;
            h.update(b"\0legacy\0");
            h.update(c.id.as_bytes());
            h.update(
                path.canonicalize()
                    .map_err(|_| "Instance unavailable.")?
                    .as_os_str()
                    .as_encoded_bytes(),
            );
            #[cfg(windows)]
            {
                use std::os::windows::fs::MetadataExt;
                h.update(meta.creation_time().to_le_bytes());
            }
            #[cfg(unix)]
            {
                use std::os::unix::fs::MetadataExt;
                h.update(meta.dev().to_le_bytes());
                h.update(meta.ino().to_le_bytes());
            }
        }
        Err(_) => return Err("Cannot check instance marker.".into()),
    }
    Ok(format!("{:x}", h.finalize()))
}
fn notice(app: &tauri::AppHandle, message: &str, error: bool) {
    let _ = app.emit_to(
        "main",
        "automation-notice",
        json!({"message":message,"error":error}),
    );
}
fn changed(app: &tauri::AppHandle) {
    let _ = app.emit_to("main", "automation-changed", ());
}
#[derive(Serialize, Deserialize, Clone)]
struct Snapshot {
    id: String,
    instance: String,
    version: String,
    world: String,
    hash: String,
    at: u64,
    bytes: u64,
}
#[derive(Serialize, Deserialize, Clone)]
struct Receipt {
    key: String,
    rule: String,
    name: String,
    at: u64,
    status: String,
    details: Vec<String>,
    trigger: Kind,
    minutes: u32,
}
#[derive(Default, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
struct Store {
    version: u32,
    paused: bool,
    rules: Vec<Routine>,
    snapshots: Vec<Snapshot>,
    activity: Vec<Receipt>,
    bindings: std::collections::BTreeMap<String, String>,
    #[serde(default, skip_serializing_if = "std::collections::BTreeMap::is_empty")]
    variables: std::collections::BTreeMap<String, String>,
    #[serde(default, skip_serializing_if = "std::collections::BTreeMap::is_empty")]
    positions: std::collections::BTreeMap<String, u32>,
    last: std::collections::BTreeMap<String, u64>,
}
impl Store {
    fn load(dir: &Path) -> R<Self> {
        Self::read_library(dir, true)
    }
    fn read_library(dir: &Path, recover: bool) -> R<Self> {
        let f = dir.join("library.json");
        if !f
            .try_exists()
            .map_err(|_| "Automation library unavailable.")?
        {
            return Ok(Self {
                version: 1,
                ..Self::default()
            });
        }
        if snapshot::ordinary(&f, false)?.len() > 16 << 20 {
            return Err("Automation library exceeds the safe limit.".into());
        }
        let mut db: Self = serde_json::from_reader(snapshot::read(&f)?)
            .map_err(|_| "Cannot read saved routines. Original preserved.")?;
        if db.version != 1
            || db.rules.len() > 64
            || db.snapshots.len() > 100
            || db.variables.len() > 128
            || db.positions.len() > 64 * 24
            || db.activity.len() > 120
        {
            return Err("Unsupported automation library.".into());
        }
        for r in &db.rules {
            valid_id(&r.id)?;
            r.validate()?
        }
        db.bindings
            .retain(|id, _| db.rules.iter().any(|r| r.id == *id));
        for item in &mut db.activity {
            if recover && item.status == "Running" {
                item.status = "Interrupted".into();
                item.details
                    .push("Interrupted before completion. Review before running again.".into());
            }
        }
        Ok(db)
    }
    fn save(&self, dir: &Path) -> R<()> {
        crate::instance_ownership::replace_json(&dir.join("library.json"), self)
    }
    fn record(&mut self, item: Receipt) {
        self.activity.insert(0, item);
        self.activity.truncate(120)
    }
    fn rule(&self, id: &str, revision: u32) -> R<Routine> {
        self.rules
            .iter()
            .find(|r| r.id == id && r.revision == revision)
            .cloned()
            .ok_or("Routine changed. Refresh and try again.".into())
    }
}
struct Approval {
    player: String,
    ticket: String,
    created: Instant,
    rule: Routine,
    binding: String,
    epoch: u64,
    once: bool,
}
fn guard(player: &str, dir: &Path, epoch: u64) -> R<()> {
    if EPOCH.load(Ordering::Acquire) != epoch || owner()? != player || home(player, false)? != dir {
        return Err("Stopped because access changed or the run was cancelled.".into());
    }
    Ok(())
}
fn run(
    app: &tauri::AppHandle,
    player: &str,
    dir: &Path,
    db: &mut Store,
    r: &Routine,
    e: &Event,
    epoch: u64,
) -> R<()> {
    run_guarded(app,player,dir,db,r,e,epoch,None)
}
fn run_guarded(
    app: &tauri::AppHandle,
    player: &str,
    dir: &Path,
    db: &mut Store,
    r: &Routine,
    e: &Event,
    epoch: u64,
    permit: Option<&crate::developer_api::actions::Permit>,
) -> R<()> {
    if db.paused {
        return Err("All automations are paused.".into());
    }
    r.validate()?;
    logic::dependencies(db, r)?;
    let key = format!("{}-{}-{}", e.id, r.id, r.revision);
    if db.activity.iter().any(|v| v.key == key) {
        return Ok(());
    }
    let mut receipt = Receipt {
        key,
        rule: r.id.clone(),
        name: r.name.clone(),
        at: e.at,
        trigger: e.kind,
        minutes: e.minutes,
        status: "Running".into(),
        details: vec![],
    };
    db.record(receipt.clone());
    db.save(dir)?;
    changed(app);
    let since = *db.last.get(&r.id).unwrap_or(&0);
    let mut action = false;
    let mut failure = false;
    let result = (|| -> R<()> {
        guard(player, dir, epoch)?;
        let c = scope(&r.instance)?;
        let expected = db
            .bindings
            .get(&r.id)
            .ok_or("Review the instance again.")?
            .clone();
        if fingerprint(&c, r)? != expected {
            return Err("Instance or version changed. Review this automation again.".into());
        }
        let last_check = std::cell::Cell::new(Instant::now());
        let check = || {
            if let Some(p)=permit {p.check()?;}
            if EPOCH.load(Ordering::Acquire) != epoch {
                return Err("Run cancelled.".into());
            }
            if last_check.get().elapsed() >= Duration::from_millis(250) {
                guard(player, dir, epoch)?;
                last_check.set(Instant::now())
            }
            Ok(())
        };
        let ctx = actions::Context {
            app,
            home: dir,
            config: &c,
            player,
            updates: std::cell::Cell::new(None),
            rule: r,
            event: e,
            check: &check,
            since,
        };
        // Cooperative branches share the guarded writer. Each continuation has its
        // own result, update count and wake time. A delay never stalls its siblings.
        debug::trace(&ctx, &r.nodes[0], "Triggered", &e.value, "");
        let mut single = false;
        let mut jobs = vec![(Instant::now(), r.nodes[0].next, e.value.clone(), None)];
        while !jobs.is_empty() {
            let index = jobs
                .iter()
                .enumerate()
                .min_by_key(|(_, job)| job.0)
                .unwrap()
                .0;
            let (due, Some(id), mut previous, updates) = jobs.remove(index) else {
                continue;
            };
            while Instant::now() < due {
                check()?;
                std::thread::sleep(
                    due.saturating_duration_since(Instant::now())
                        .min(Duration::from_millis(100)),
                )
            }
            ctx.updates.set(updates);
            guard(player, dir, epoch)?;
            if fingerprint(&scope(&r.instance)?, r)? != expected {
                return Err("Instance changed.".into());
            }
            let n = r
                .nodes
                .iter()
                .find(|n| n.id == id)
                .ok_or("Unknown block.")?;
            if let Some(p)=permit {p.check()?;}
            single = debug::before(&ctx, n, &previous, single)?;
            guard(player, dir, epoch)?;
            use Kind::*;
            if logic::branching(n.kind) {
                let ids = logic::links(n);
                let key = logic::position(r, n);
                let choice = if n.kind == Radial {
                    let label = bridge::perform(&ctx, n)?.0;
                    label
                        .parse::<usize>()
                        .ok()
                        .filter(|v| *v < ids.len())
                        .ok_or("Menu dismissed.")?
                } else {
                    logic::route(n, *db.positions.get(&key).unwrap_or(&0))
                };
                if matches!(n.kind, Cycle | Toggle) && db.rules.iter().any(|b| b.id == r.id) {
                    db.positions.insert(key, ((choice + 1) % ids.len()) as u32);
                }
                debug::trace(
                    &ctx,
                    n,
                    "Complete",
                    &if n.kind == Parallel {
                        "All branches".into()
                    } else {
                        format!("Branch {}", (b'A' + choice as u8) as char)
                    },
                    "",
                );
                for (i, id) in ids.iter().enumerate() {
                    if n.kind == Parallel || choice == i {
                        jobs.push((Instant::now(), Some(*id), previous.clone(), updates));
                        receipt.details.push(format!(
                            "{:?} · {}",
                            n.kind,
                            (b'A' + i as u8) as char
                        ));
                    }
                }
            } else {
                let result = match n.kind {
                    Delay => Ok((true, format!("{} seconds", n.amount))),
                    SetVariable | GetVariable => {
                        logic::variable(db, n, &previous).map(|v| (true, v))
                    }
                    RunRoutine => (|| -> R<_> {
                        let child = logic::child(db, n)?;
                        let mut ev = Event::new(Manual, child.instance.clone());
                        ev.value = previous.clone();
                        run(app, player, dir, db, &child, &ev, epoch)?;
                        if db.activity.first().is_some_and(|a| a.status == "Failed") {
                            return Err("Linked routine failed.".into());
                        }
                        Ok((true, child.name))
                    })(),
                    _ => ctx.step(n, db, &previous),
                };
                let next = match result {
                    Ok((yes, summary)) => {
                        debug::trace(&ctx, n, "Complete", &summary, "");
                        if !n.kind.condition() {
                            action = true;
                            if n.kind != Delay {
                                previous = summary.clone()
                            }
                        }
                        receipt.details.push(format!(
                            "{:?} · {}",
                            n.kind,
                            summary.chars().take(880).collect::<String>()
                        ));
                        if yes {
                            n.next
                        } else {
                            n.alt
                        }
                    }
                    Err(reason) => {
                        debug::trace(&ctx, n, "Failed", &reason, "");
                        failure = true;
                        previous = reason.clone();
                        receipt
                            .details
                            .push(format!("{:?} failed · {}", n.kind, reason));
                        if n.kind.condition() {
                            None
                        } else {
                            n.alt
                        }
                    }
                };
                let wait = if n.kind == Delay { n.amount } else { 0 };
                jobs.push((
                    Instant::now() + Duration::from_secs(wait.into()),
                    next,
                    previous,
                    ctx.updates.get(),
                ));
            }
            db.activity.retain(|a| a.key != receipt.key);
            db.record(receipt.clone());
            db.save(dir)?;
        }
        Ok(())
    })();
    if let Err(err) = result {
        failure = true;
        receipt.details.push(err);
    }
    receipt.status = if failure {
        "Failed"
    } else if action {
        "Complete"
    } else {
        "Skipped"
    }
    .into();
    if !failure && action && db.rules.iter().any(|rule| rule.id == r.id) {
        db.last.insert(r.id.clone(), e.at);
    }
    db.activity.retain(|a| a.key != receipt.key);
    db.record(receipt);
    db.save(dir)?;
    if failure && owner().ok().as_deref() == Some(player) {
        notice(
            app,
            &format!("{} failed. Review Automations activity.", r.name),
            true,
        )
    }
    changed(app);
    Ok(())
}

#[derive(Deserialize)]
#[serde(tag = "type", rename_all = "camelCase", deny_unknown_fields)]
pub(crate) enum Request {
    Editor { active: bool },
    View,
    Preview {
        rule: Routine,
        minutes: u32,
        #[serde(default)]
        failure: bool,
    },
    Review {
        rule: Routine,
        once: bool,
    },
    Export {
        rule: Routine,
    },
    Import {
        rule: Routine,
    },
    Resume {
        token: String,
        step: bool,
    },
    Approve {
        ticket: String,
        #[serde(default)]
        grants: Vec<u32>,
    },
    Pause {
        paused: bool,
    },
    Cancel,
    Disable {
        id: String,
        revision: u32,
    },
    Delete {
        id: String,
        revision: u32,
    },
    Restore {
        id: String,
    },
    Remove {
        id: String,
    },
    OpenArchive,
}
fn handle(app: &tauri::AppHandle, player: &str, req: Request) -> R<Value> {
    if owner()? != player {
        return Err("Account changed. Reopen Automations.".into());
    }
    match req {
        Request::Resume { ref token, step } => {
            debug::resume(player, token, step)?;
            return Ok(Value::Null);
        }
        Request::Export { rule } => return debug::export(rule),
        Request::Import { mut rule } => {
            rule.id.clear();
            rule.revision = 0;
            rule.enabled = false;
            rule.since = 0;
            rule.validate()?;
            return Ok(json!(rule));
        }
        _ => {}
    }
    let dir = home(player, true)?;
    if matches!(req, Request::Cancel | Request::Pause { paused: true }) {
        EPOCH.fetch_add(1, Ordering::AcqRel);
        app.state::<crate::discord_presence::Presence>().clear_custom(player, None);
        if matches!(req, Request::Cancel) {
            return Ok(json!({}));
        }
    }
    if matches!(req, Request::View) {
        let lock = WRITER.try_lock().ok();
        let db = Store::read_library(&dir, lock.is_some())?;
        drop(lock);
        let root = crate::bloom_data_dir()?;
        let default = crate::platform::game_directory()?.join("instances");
        let library: Vec<_> = crate::list_instances_blocking()?
            .iter()
            .map(|item| library_row(&root, &default, item))
            .collect();
        guard(player, &dir, EPOCH.load(Ordering::Acquire))?;
        return Ok(
            json!({"library":library,"rules":db.rules,"activity":db.activity,"snapshots":db.snapshots,"paused":db.paused,"busy":WRITER.try_lock().is_err()}),
        );
    }
    let _write = WRITER.lock().map_err(|_| "Automations need a restart.")?;
    let epoch = EPOCH.load(Ordering::Acquire);
    guard(player, &dir, epoch)?;
    let mut db = Store::load(&dir)?;
    match req {
        Request::Preview {
            rule,
            minutes,
            failure,
        } => {
            rule.validate()?;
            play::check(&rule)?;
            logic::dependencies(&db, &rule)?;
            if !rule.id.is_empty() {
                db.rule(&rule.id, rule.revision)?;
            }
            let c = scope(&rule.instance)?;
            if rule.nodes.iter().any(|n| n.kind.world()) {
                snapshot::world(instance(&c)?, &rule.world)?;
            }
            fingerprint(&c, &rule)?;
            let mut event = Event::new(rule.nodes[0].kind, rule.instance.clone());
            event.minutes = minutes.min(1440);
            let check = || guard(player, &dir, epoch);
            let ctx = actions::Context {
                app,
                home: &dir,
                config: &c,
                player,
                updates: std::cell::Cell::new(None),
                rule: &rule,
                event: &event,
                check: &check,
                since: *db.last.get(&rule.id).unwrap_or(&0),
            };
            let path = actions::preview(
                &rule,
                names(&c).0,
                names(&c).1,
                event.minutes,
                failure,
                |n, previous| {
                    check()?;
                    match n.kind {
                        Kind::Backup => {
                            let size =
                                snapshot::estimate(&snapshot::world(instance(&c)?, &rule.world)?)?;
                            Ok((
                                true,
                                format!("Backup of {} · {} KiB", rule.world, size.div_ceil(1024)),
                            ))
                        }
                        Kind::Verify => {
                            let saved = db.snapshots.iter().rev().find(|s| {
                                s.instance == rule.instance
                                    && s.version == names(&c).1
                                    && s.world == rule.world
                            });
                            Ok((
                                true,
                                saved.map_or_else(
                                    || "No existing backup to verify.".into(),
                                    |s| {
                                        format!(
                                            "Latest saved copy · {} KiB",
                                            s.bytes.div_ceil(1024)
                                        )
                                    },
                                ),
                            ))
                        }
                        Kind::Cycle | Kind::Toggle => Ok((
                            true,
                            db.positions
                                .get(&logic::position(&rule, n))
                                .unwrap_or(&0)
                                .to_string(),
                        )),
                        Kind::RunRoutine => Ok((true, logic::child(&db, n)?.name)),
                        Kind::SetVariable | Kind::GetVariable => {
                            logic::variable(&mut db, n, previous).map(|v| (true, v))
                        }
                        Kind::ArchiveShots => actions::preview_shots(instance(&c)?, ctx.since),
                        Kind::Notify | Kind::Note => {
                            Err("Messages cannot execute in preview.".into())
                        }
                        _ => ctx.step(n, &mut db, previous),
                    }
                },
            )?;
            check()?;
            return Ok(json!(path));
        }
        Request::Review { mut rule, once } => {
            rule.validate()?;
            play::check(&rule)?;
            logic::dependencies(&db, &rule)?;
            if !rule.id.is_empty() {
                db.rule(&rule.id, rule.revision)?;
            }
            if once && db.paused {
                return Err("Resume automations before running.".into());
            }
            let c = scope(&rule.instance)?;
            let bind = fingerprint(&c, &rule)?;
            let bytes = if rule.nodes.iter().any(|n| n.kind.world()) {
                let path = snapshot::world(instance(&c)?, &rule.world)?;
                Some(snapshot::estimate(&path)?)
            } else {
                rule.world.clear();
                None
            };
            let ticket = uid();
            let result = json!({"grants":providers::grants(&rule),"ticket":ticket,"bytes":bytes,"instance":names(&c).0,"version":names(&c).1,"world":rule.world,"once":once,"rule":rule});
            *REVIEW.lock().map_err(|_| "Review unavailable.")? = Some(Approval {
                player: player.to_owned(),
                ticket,
                rule,
                created: Instant::now(),
                binding: bind,
                epoch,
                once,
            });
            return Ok(result);
        }
        Request::Approve { ticket, grants } => {
            let approval = REVIEW
                .lock()
                .map_err(|_| "Review unavailable.")?
                .take()
                .filter(|a| {
                    a.player == player
                        && a.ticket == ticket
                        && a.epoch == epoch
                        && a.created.elapsed() < Duration::from_secs(180)
                })
                .ok_or("Review expired. Review again.")?;
            let mut r = approval.rule;
            if grants != providers::grants(&r) {
                return Err("Review each provider permission.".into());
            }
            play::check(&r)?;
            logic::dependencies(&db, &r)?;
            if fingerprint(&scope(&r.instance)?, &r)? != approval.binding {
                return Err("Instance changed. Review again.".into());
            }
            if r.id.is_empty() {
                r.id = uid();
                r.revision = 0;
            } else {
                db.rule(&r.id, r.revision)?;
            }
            if approval.once {
                let saved = db
                    .rules
                    .iter()
                    .any(|prior| prior.id == r.id && json!(prior) == json!(r))
                    && db.bindings.get(&r.id) == Some(&approval.binding);
                if !saved {
                    r.id = uid();
                }
                db.bindings.insert(r.id.clone(), approval.binding);
                let event = Event::new(Kind::Manual, r.instance.clone());
                run(app, player, &dir, &mut db, &r, &event, epoch)?;
                if !saved {
                    db.bindings.remove(&r.id);
                }
            } else {
                db.rules.retain(|v| v.id != r.id);
                if db.rules.len() >= 64 {
                    return Err("Limit of 64 routines reached.".into());
                }
                r.revision += 1;
                r.enabled = true;
                r.since = now();
                db.bindings.insert(r.id.clone(), approval.binding);
                db.positions.retain(|k, _| !k.starts_with(&r.id));
                db.last.remove(&r.id);
                app.state::<crate::discord_presence::Presence>().clear_custom(player, Some(&r.id));
                db.rules.push(r);
            }
        }
        Request::Pause { paused } => {
            db.paused = paused;
        }
        Request::Disable { id, revision } => {
            db.rule(&id, revision)?;
            app.state::<crate::discord_presence::Presence>().clear_custom(player, Some(&id));
            if let Some(r) = db.rules.iter_mut().find(|r| r.id == id) {
                r.enabled = false;
                r.revision += 1;
            }
        }
        Request::Delete { id, revision } => {
            db.rule(&id, revision)?;
            app.state::<crate::discord_presence::Presence>().clear_custom(player, Some(&id));
            db.rules.retain(|r| r.id != id);
            db.positions.retain(|k, _| !k.starts_with(&id));
            db.last.remove(&id);
            db.bindings.remove(&id);
        }
        Request::Restore { ref id } | Request::Remove { ref id } => {
            let s = db
                .snapshots
                .iter()
                .find(|s| &s.id == id)
                .cloned()
                .ok_or("Snapshot missing.")?;
            let last = std::cell::Cell::new(Instant::now());
            let check = || {
                if EPOCH.load(Ordering::Acquire) != epoch
                    || last.get().elapsed() >= Duration::from_millis(250)
                {
                    guard(player, &dir, epoch)?;
                    last.set(Instant::now())
                }
                Ok(())
            };
            let msg = if matches!(req, Request::Restore { .. }) {
                let _lease = crate::workspace_install::updates::edit_lease(&s.instance)?;
                let _idle = idle(&app.state::<crate::LauncherState>())?;
                s.restore(&dir, &target(&s.instance)?, &check)?
            } else {
                snapshot::remove(&dir, &s, &check)?;
                db.snapshots.retain(|v| v.id != s.id);
                "Removed selected backup.".into()
            };
            db.record(Receipt {
                key: uid(),
                rule: String::new(),
                name: s.world,
                at: now(),
                status: "Complete".into(),
                trigger: Kind::Manual,
                minutes: 0,
                details: vec![msg],
            });
        }
        Request::OpenArchive => {
            let p = dir.join("Screenshots");
            snapshot::folder(&p)?;
            crate::platform::open_folder(&p)?;
        }
        _ => return Err("Unsupported request.".into()),
    }
    db.save(&dir)?;
    let _ = app.emit_to("main", "automation-refresh", ());
    changed(app);
    Ok(json!({}))
}

#[tauri::command]
pub(crate) async fn automation(
    webview: tauri::Webview,
    app: tauri::AppHandle,
    profile: String,
    request: Request,
) -> R<Value> {
    if webview.label() != "main" {
        return Err("Open Automations in the main launcher.".into());
    }
    let player = uuid::Uuid::parse_str(&profile)
        .map_err(|_| "Sign in first.")?
        .to_string();
    if let Request::Editor { active } = &request {
        if *active && owner()? != player { return Err("Account changed.".into()); }
        debug::editor(&player, *active)?;
        return Ok(Value::Null);
    }
    tauri::async_runtime::spawn_blocking(move || handle(&app, &player, request))
        .await
        .map_err(|_| "Automation worker stopped.")?
}

fn dispatch(app: &tauri::AppHandle, player: String, event: Event) {
    let app = app.clone();
    let epoch = EPOCH.load(Ordering::Acquire);
    tauri::async_runtime::spawn_blocking(move || {
        let result = (|| -> R<()> {
            let dir = home(&player, false)?;
            if !dir.join("library.json").exists() {
                return Ok(());
            }
            let _lock = WRITER
                .lock()
                .map_err(|_| "Automation worker unavailable.")?;
            guard(&player, &dir, epoch)?;
            let mut db = Store::load(&dir)?;
            if db.paused {
                return Ok(());
            }
            for r in db.rules.clone().iter().filter(|r| r.listens(&event)) {
                run(&app, &player, &dir, &mut db, r, &event, epoch)?;
            }
            Ok(())
        })();
        if result.is_err() && owner().ok() == Some(player) && epoch == EPOCH.load(Ordering::Acquire)
        {
            notice(
                &app,
                "Could not run an automation. Check local storage.",
                true,
            )
        }
    });
}
pub(super) struct Session {
    player: String,
    instance: String,
    id: String,
    start: Instant,
    minute: u32,
}
impl Session {
    pub fn start(app: &tauri::AppHandle, player: &str, instance: &str) -> Option<Self> {
        let s = Self {
            player: uuid::Uuid::parse_str(player).ok()?.to_string(),
            instance: instance.into(),
            id: uid(),
            start: Instant::now(),
            minute: 0,
        };
        s.fire(app, Kind::Started);
        Some(s)
    }
    fn fire(&self, app: &tauri::AppHandle, kind: Kind) {
        let mut e = Event::new(kind, self.instance.clone());
        e.minutes = self.minute;
        e.id = format!("{}-{kind:?}-{}", self.id, self.minute);
        dispatch(app, self.player.clone(), e)
    }
    pub fn ready(&self, app: &tauri::AppHandle) {
        self.fire(app, Kind::Ready)
    }
    pub fn tick(&mut self, app: &tauri::AppHandle) {
        let minute = (self.start.elapsed().as_secs() / 60) as u32;
        if minute > self.minute {
            self.minute = minute;
            self.fire(app, Kind::Every)
        }
    }
    pub fn finish(&self, app: &tauri::AppHandle, success: bool, ready: bool) {
        self.fire(
            app,
            if success {
                Kind::Closed
            } else if ready {
                Kind::Crashed
            } else {
                Kind::Failed
            },
        )
    }
}
#[cfg(test)]
mod tests;
