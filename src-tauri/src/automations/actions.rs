use super::*;
use graph::{Kind::*, Node};
use std::io::{Read, Write};
fn selected<'a>(db: &'a Store, r: &Routine, c: &InstanceConfig) -> Option<&'a Snapshot> {
    db.snapshots
        .iter()
        .rev()
        .find(|s| s.instance == c.id && s.version == c.version && s.world == r.world)
}
fn entries(root: &Path, filter: &[&str]) -> R<Vec<(String, u64, u64)>> {
    if !root.try_exists().map_err(|_| "Cannot check folder.")? {
        return Ok(vec![]);
    }
    snapshot::ordinary(root, true)?;
    let mut result = vec![];
    for (i, item) in fs::read_dir(root)
        .map_err(|_| "Cannot list files.")?
        .enumerate()
    {
        if i >= 10000 {
            return Err("Too many files to inspect.".into());
        }
        let item = item.map_err(|_| "File unavailable.")?;
        let name = item.file_name().to_string_lossy().to_string();
        if !filter
            .iter()
            .any(|x| name.to_ascii_lowercase().ends_with(x))
        {
            continue;
        }
        snapshot::name(&name)?;
        let m = snapshot::ordinary(&item.path(), false)?;
        let at = m
            .modified()
            .ok()
            .and_then(|t| t.duration_since(std::time::UNIX_EPOCH).ok())
            .unwrap_or_default()
            .as_millis() as u64;
        result.push((name, m.len(), at));
    }
    result.sort();
    Ok(result)
}
pub(super) fn preview_shots(c: &InstanceConfig, since: u64) -> R<(bool, String)> {
    let files = entries(&Path::new(&c.directory).join("screenshots"), &[".png"])?;
    let count = files.iter().filter(|f| f.2 > since).count();
    Ok((true, format!("{count} screenshots since the last run")))
}
fn archive(dir: &Path, home: &Path, since: u64, check: &dyn Fn() -> R<()>) -> R<String> {
    use sha2::{Digest, Sha256};
    let dst = home.join("Screenshots");
    snapshot::folder(&dst)?;
    let mut total = entries(&dst, &[".png"])?
        .iter()
        .map(|v| v.1)
        .fold(0u64, u64::saturating_add);
    let mut count = 0;
    let mut budget = 512u64 << 20;
    for (name, size, _) in entries(dir, &[".png"])?.into_iter().filter(|x| x.2 > since) {
        check()?;
        if size > 32 << 20 || size > budget {
            return Err("Screenshot batch exceeds 32 MiB per image or 512 MiB per run.".into());
        }
        budget -= size;
        let mut data = vec![];
        snapshot::read(&dir.join(name))?
            .take(size + 1)
            .read_to_end(&mut data)
            .map_err(|_| "Cannot read screenshot.")?;
        if data.len() != size as usize || !data.starts_with(b"\x89PNG\r\n\x1a\n") {
            return Err("Screenshot changed or is invalid.".into());
        }
        let hash = format!("{:x}", Sha256::digest(&data));
        let target = dst.join(format!("{hash}.png"));
        if target.exists() {
            let mut f = snapshot::read(&target)?;
            let mut h = Sha256::new();
            std::io::copy(&mut (&mut f).take(size + 1), &mut h)
                .map_err(|_| "Cannot verify screenshot.")?;
            if format!("{:x}", h.finalize()) != hash {
                return Err("Archived screenshot changed.".into());
            }
            continue;
        }
        total += size;
        if total > 2 * snapshot::GIB {
            return Err("Screenshot archive reached 2 GiB. Move older copies out first.".into());
        }
        snapshot::space(&dst, size)?;
        check()?;
        let tmp = dst.join(format!("{}.partial", uid()));
        let mut f = fs::File::create_new(&tmp).map_err(|_| "Cannot stage screenshot.")?;
        let result = f.write_all(&data).and_then(|_| f.sync_all());
        drop(f);
        if result.and_then(|_| fs::rename(&tmp, target)).is_err() {
            let _ = fs::remove_file(tmp);
            return Err("Cannot save screenshot.".into());
        }
        count += 1;
    }
    Ok(format!("Archived {count} new screenshots."))
}
pub(super) struct Context<'a> {
    pub home: &'a Path,
    pub config: &'a Option<InstanceConfig>,
    pub player: &'a str,
    pub updates: std::cell::Cell<Option<u32>>,
    pub rule: &'a Routine,
    pub event: &'a Event,
    pub app: &'a tauri::AppHandle,
    pub check: &'a dyn Fn() -> R<()>,
    pub since: u64,
}
impl Context<'_> {
    pub fn step(&self, n: &Node, db: &mut Store, previous: &str) -> R<(bool, String)> {
        let (name, version) = names(self.config);
        let r = self.rule;
        let e = self.event;

        let home = self.home;
        let mins = e.minutes;
        let a = n.amount;

        let test = |yes: bool| {
            Ok((
                yes,
                if yes {
                    "Yes".to_string()
                } else {
                    "No".to_string()
                },
            ))
        };

        let hour = (e.at / 3600000 % 24) as u32;
        let output = match n.kind {
            k if providers::external(k) => providers::execute(self, n)?,
            GameRunning | CanLaunch => {
                let state = self.app.state::<crate::LauncherState>();
                let running = state.game_running.load(Ordering::SeqCst);
                return test(if n.kind == GameRunning {
                    running
                } else {
                    !running
                        && !*state
                            .launch_active
                            .lock()
                            .map_err(|_| "Launcher unavailable.")?
                        && !CAPTURING.load(Ordering::Acquire)
                });
            }
            UpdatesAtLeast => {
                return test(
                    self.updates
                        .get()
                        .ok_or("Connect a successful mod check first.")?
                        >= a,
                )
            }
            Sound | FolderImage | IconAccent | RestoreLook | RememberLook | HideWidget
            | OpenSettings | OpenDownloads | OpenPortal | Wallpaper | MatchAccent | ColorCycle
            | Snow | NowPlaying | SidebarMode | AvatarMotion | HomeMode | WallBlur | WallTint
            | WallFit | Theme | ThemeMode | BrowseMods | LaunchGame => bridge::perform(self, n)?.0,
            Widget => {
                let mut node = n.clone();
                node.text = render_message(n, r, name, version, mins, previous);
                bridge::perform(self, &node)?.0
            }
            Contains => return test(previous.to_lowercase().contains(&n.text.to_lowercase())),
            Equals => return test(previous == n.text),
            HasResult => return test(!previous.trim().is_empty()),
            HasUpdates | NoUpdates => {
                let count = self
                    .updates
                    .get()
                    .ok_or("Connect a successful mod check first.")?;
                return test((count > 0) == (n.kind == HasUpdates));
            }
            Weekday => return test(!matches!((e.at / 86400000 + 4) % 7, 0 | 6)),
            BeforeHour => return test(hour < a),
            AfterHour => return test(hour >= a),
            Cooldown => {
                return test(self.since == 0 || e.at.saturating_sub(self.since) >= a as u64 * 60000)
            }
            OnceDaily => {
                return test(self.since == 0 || e.at.saturating_sub(self.since) >= 86400000)
            }
            IsWeekend => return test(matches!((e.at / 86400000 + 4) % 7, 0 | 6)),
            Uppercase => previous.to_uppercase(),
            Lowercase => previous.to_lowercase(),
            Length => previous.chars().count().to_string(),
            Trim => previous.trim().into(),
            FirstLine => previous.lines().next().unwrap_or_default().into(),
            Clock => format!("{hour:02}:{:02} UTC", e.at / 60000 % 60),
            Note | Format | Notify => {
                let message = render_message(n, r, name, version, mins, previous);
                if n.kind == Notify {
                    (self.check)()?;
                    if message.trim().is_empty() {
                        return Err(
                            "The notification is empty. Enter text or supply a result.".into()
                        );
                    }
                    self.app.emit_to("main","automation-notice",json!({"profile":self.player,"message":message,"error":false,"durationMs":n.seconds*1000,"priority":n.priority})).map_err(|_|"Cannot show notification.")?
                }
                message
            }
            Accent | OpenInstance | OpenPage | Headline => bridge::perform(self, n)?.0,
            CheckAll | CheckMods => {
                self.updates.set(None);
                let (result, count) = bridge::perform(self, n)?;
                self.updates.set(count);
                result
            }
            _ => {
                let wired = if n.instance_input.is_some() {
                    Some(target(r.resolve(n)?.2)?)
                } else {
                    None
                };
                let c = wired
                    .as_ref()
                    .or(self.config.as_ref())
                    .ok_or("Connect an instance.")?;
                let dir = Path::new(&c.directory);
                let snap = selected(db, r, c);
                let shots = dir.join("screenshots");
                let inspect = || crate::launcher_connection::automation_summary(c);
                let detail = match n.kind {
                    HasServer | ServerList => {
                        let servers = crate::portal::automation_servers(c)?;
                        if n.kind == HasServer {
                            return test(!servers.is_empty());
                        }
                        format!(
                            "{} saved servers · {}",
                            servers.len(),
                            servers
                                .into_iter()
                                .take(40)
                                .map(|(_, s, _)| s)
                                .collect::<Vec<_>>()
                                .join(", ")
                        )
                    }
                    ModNamed | ModCount | DisabledList | ModsSize => {
                        let filters: &[&str] = match n.kind {
                            DisabledList => &[".jar.disabled"],
                            ModsSize => &[".jar", ".jar.disabled"],
                            _ => &[".jar"],
                        };
                        let mods = entries(&dir.join("mods"), filters)?;
                        match n.kind {
                            ModNamed => {
                                return test(
                                    mods.iter().any(|m| {
                                        m.0.to_lowercase().contains(&n.text.to_lowercase())
                                    }),
                                )
                            }
                            ModCount => format!("{} enabled mod files", mods.len()),
                            ModsSize => format!(
                                "{:.1} MiB of mods",
                                mods.iter().map(|m| m.1 as f64).sum::<f64>() / 1048576.0
                            ),
                            _ => format!(
                                "{} disabled mods · {}",
                                mods.len(),
                                mods.into_iter()
                                    .take(40)
                                    .map(|m| m.0)
                                    .collect::<Vec<_>>()
                                    .join(", ")
                            ),
                        }
                    }
                    ShotsAtLeast | RecentShot | LatestShot | ShotsSize => {
                        let shots = entries(&shots, &[".png"])?;
                        match n.kind {
                            ShotsAtLeast => return test(shots.len() >= a as usize),
                            RecentShot => {
                                return test(
                                    shots
                                        .iter()
                                        .any(|s| s.2 <= e.at && e.at - s.2 <= a as u64 * 60000),
                                )
                            }
                            LatestShot => shots
                                .into_iter()
                                .max_by_key(|s| s.2)
                                .map(|s| s.0)
                                .ok_or("No screenshots yet.")?,
                            _ => format!(
                                "{:.1} MiB of screenshots",
                                shots.iter().map(|s| s.1 as f64).sum::<f64>() / 1048576.0
                            ),
                        }
                    }
                    HasCrash | LatestCrash => {
                        let crashes = entries(&dir.join("crash-reports"), &[".txt"])?;
                        if n.kind == HasCrash {
                            return test(!crashes.is_empty());
                        }
                        crashes
                            .into_iter()
                            .max_by_key(|s| s.2)
                            .map(|s| s.0)
                            .ok_or("No crash reports.")?
                    }
                    BackupCountAtLeast | BackupCount | LastBackup => {
                        let saved = db.snapshots.iter().filter(|s| s.instance == c.id);
                        if n.kind == BackupCountAtLeast {
                            return test(saved.count() >= a as usize);
                        }
                        if n.kind == BackupCount {
                            format!("{} backups", saved.count())
                        } else {
                            let last = saved.map(|s| s.at).max().ok_or("No backups yet.")?;
                            format!(
                                "Last backup · {} minutes ago",
                                e.at.saturating_sub(last) / 60000
                            )
                        }
                    }
                    WorldCount | WorldNamed => {
                        let row = library_row(
                            &crate::bloom_data_dir()?,
                            &crate::platform::game_directory()?.join("instances"),
                            c,
                        );
                        if !row["warning"].is_null() {
                            return Err("Cannot read saved worlds.".into());
                        }
                        let worlds = row["worlds"].as_array().ok_or("No world list.")?;
                        if n.kind == WorldNamed {
                            let query = n.text.to_lowercase();
                            return test(worlds.iter().filter_map(Value::as_str).any(|w| {
                                w.to_lowercase().contains(&query)
                                    || row["worldNames"][w]
                                        .as_str()
                                        .is_some_and(|v| v.to_lowercase().contains(&query))
                            }));
                        }
                        format!("{} worlds", worlds.len())
                    }
                    Longer => return test(mins >= a),
                    Shorter => return test(mins < a),

                    VersionIs => return test(c.version == n.text),
                    LoaderIs => return test(c.loader.eq_ignore_ascii_case(&n.text)),
                    MemoryAtLeast => return test(c.memory >= a),
                    HasPacks => {
                        return test(!entries(&dir.join("resourcepacks"), &[".zip"])?.is_empty())
                    }
                    HasShaders | ShaderList => {
                        let files = entries(&dir.join("shaderpacks"), &[".zip"])?;
                        if n.kind == HasShaders {
                            return test(!files.is_empty());
                        }
                        format!(
                            "{} shader packs · {}",
                            files.len(),
                            files
                                .into_iter()
                                .take(40)
                                .map(|x| x.0)
                                .collect::<Vec<_>>()
                                .join(", ")
                        )
                    }
                    ShotCount => format!("{} screenshots", entries(&shots, &[".png"])?.len()),
                    InstanceInfo => format!(
                        "{} · {} · {} · {} MiB",
                        c.name, c.version, c.loader, c.memory
                    ),
                    WorldList | HasWorlds => {
                        let row = library_row(
                            &crate::bloom_data_dir()?,
                            &crate::platform::game_directory()?.join("instances"),
                            c,
                        );
                        if !row["warning"].is_null() {
                            return Err("Cannot read worlds.".into());
                        }
                        let worlds = row["worlds"].as_array().ok_or("Cannot read worlds.")?;
                        if n.kind == HasWorlds {
                            return test(!worlds.is_empty());
                        }
                        format!(
                            "{} worlds · {}",
                            worlds.len(),
                            worlds
                                .iter()
                                .take(40)
                                .filter_map(|v| v.as_str())
                                .collect::<Vec<_>>()
                                .join(", ")
                        )
                    }
                    IsFabric => return test(c.loader.eq_ignore_ascii_case("fabric")),
                    NewShots => {
                        return test(entries(&shots, &[".png"])?.iter().any(|x| x.2 > self.since))
                    }
                    HasMods => return test(!entries(&dir.join("mods"), &[".jar"])?.is_empty()),
                    DisabledMods => {
                        return test(!entries(&dir.join("mods"), &[".jar.disabled"])?.is_empty())
                    }
                    HasBackup => return test(snap.is_some()),
                    BackupOlder => {
                        return test(
                            snap.is_none_or(|s| {
                                e.at.saturating_sub(s.at) > u64::from(a) * 3_600_000
                            }),
                        )
                    }
                    WorldChanged => {
                        let path = snapshot::world(c, &r.world)?;
                        let m = snapshot::ordinary(&path.join("level.dat"), false)?;
                        let t = m
                            .modified()
                            .map_err(|_| "World time unavailable.")?
                            .duration_since(std::time::UNIX_EPOCH)
                            .unwrap_or_default()
                            .as_millis() as u64;
                        return test(snap.is_none_or(|s| t > s.at));
                    }
                    Backup => {
                        let state = self.app.state::<crate::LauncherState>();
                        let _lease = crate::workspace_install::updates::edit_lease(&c.id)?;
                        let _idle = idle(&state)?;
                        snapshot::backup(home, c, r, db, self.check)?
                    }
                    Verify => {
                        snap.ok_or("No backup yet.")?.verify(home, self.check)?;
                        "Latest backup verified.".into()
                    }
                    ArchiveShots => archive(&shots, home, self.since, self.check)?,
                    Inventory | PackList => {
                        let files = if n.kind == Inventory {
                            entries(&dir.join("mods"), &[".jar", ".jar.disabled"])?
                        } else {
                            entries(&dir.join("resourcepacks"), &[".zip"])?
                        };
                        let label = if n.kind == Inventory {
                            "mods"
                        } else {
                            "resource packs"
                        };
                        format!(
                            "{} {label} · {}",
                            files.len(),
                            files
                                .iter()
                                .take(80)
                                .map(|x| x.0.as_str())
                                .collect::<Vec<_>>()
                                .join(", ")
                                .chars()
                                .take(1800)
                                .collect::<String>()
                        )
                    }
                    Diagnostics | HasIssues => {
                        let info = inspect()?;
                        let summary = &info["summary"];
                        let issues = summary["issues"]
                            .as_array()
                            .ok_or("Diagnostics unavailable.")?
                            .iter()
                            .filter_map(|v| v.as_str())
                            .collect::<Vec<_>>();
                        if n.kind == HasIssues {
                            return test(!issues.is_empty());
                        }
                        let result = if summary["logChecked"] != true {
                            "No readable log".into()
                        } else if issues.is_empty() {
                            "No known issue in the log tail".into()
                        } else {
                            issues.join(", ")
                        };
                        format!(
                            "{} mods, {} disabled · {result}",
                            summary["mods"], summary["disabled"]
                        )
                    }
                    Setup => {
                        let p = crate::launcher_connection::setup_action(240);
                        format!(
                            "Suggested {} MiB · {} render · {} simulation · {} FPS",
                            p.memory, p.render, p.simulation, p.fps
                        )
                    }
                    Session => format!(
                        "{} · {} {} · {mins} min · {:?}",
                        c.name, c.loader, c.version, e.kind
                    ),
                    WorldInfo => {
                        let p = snapshot::world(c, &r.world)?;
                        format!(
                            "{} · {} MiB · Minecraft {}",
                            r.world,
                            snapshot::estimate(&p)?.div_ceil(1 << 20),
                            c.version
                        )
                    }
                    Storage => format!(
                        "{} snapshots · {} MiB used of 20 GiB",
                        db.snapshots.len(),
                        db.snapshots
                            .iter()
                            .map(|s| s.bytes)
                            .fold(0u64, u64::saturating_add)
                            .div_ceil(1 << 20)
                    ),
                    _ => return Err("A trigger cannot run as a step.".into()),
                };
                detail
            }
        };
        Ok((true, output.chars().take(8192).collect()))
    }
}

fn render_message(
    n: &Node,
    r: &Routine,
    instance: &str,
    version: &str,
    minutes: u32,
    previous: &str,
) -> String {
    n.text
        .replace("{instance}", instance)
        .replace("{version}", version)
        .replace("{minutes}", &minutes.to_string())
        .replace("{world}", &r.world)
        .replace("{result}", previous)
        .chars()
        .take(220)
        .collect()
}

// Effects never enter the read callback. Only the selected failure takes an error edge.
pub(super) fn preview(
    r: &Routine,
    instance: &str,
    version: &str,
    minutes: u32,
    failure: bool,
    mut read: impl FnMut(&Node, &str) -> R<(bool, String)>,
) -> R<Vec<Value>> {
    let mut path = Vec::new();
    let mut previous = match r.nodes[0].kind {
        News => "Sample Minecraft headline".into(),
        Hotkey | Daily => r.nodes[0].text.clone(),
        _ => String::new(),
    };
    let mut checked = false;
    let mut next = r.nodes[0].next;
    let mut fallback = None;
    let mut failed = false;
    let mut retry_as_failure = false;
    let mut siblings = Vec::new();
    loop {
        let Some(id) = next else {
            if let Some((id, value, count)) = siblings.pop() {
                next = Some(id);
                previous = value;
                checked = count;
                continue;
            }
            if failure && !failed {
                if let Some((index, id)) = fallback.take() {
                    path.truncate(index);
                    next = Some(id);
                    retry_as_failure = true;
                    continue;
                }
            }
            break;
        };
        let n = r.nodes.iter().find(|n| n.id == id).ok_or("Missing step.")?;
        if logic::branching(n.kind) {
            let links = logic::links(n);
            let index = if matches!(n.kind, Cycle | Toggle) {
                read(n, &previous)?.1.parse::<usize>().unwrap_or(0) % links.len()
            } else {
                logic::route(n, 0)
            };
            if n.kind == Parallel {
                for id in links[1..].iter().rev() {
                    siblings.push((*id, previous.clone(), checked));
                }
            }
            path.push(json!({"kind":n.kind,"detail":if n.kind==Parallel{"All connected branches".to_string()}else{format!("Preview · {}",(b'A'+index as u8)as char)},"error":false}));
            next = Some(links[index]);
            continue;
        }
        let mut simulated_error = false;
        let (yes, detail) = match n.kind {
            HasUpdates | NoUpdates | UpdatesAtLeast => {
                if !checked {
                    return Err("Connect a successful mod check first.".into());
                }
                (
                    n.kind == HasUpdates || (n.kind == UpdatesAtLeast && n.amount <= 1),
                    "Sample · 1 update".into(),
                )
            }
            k if k.condition() => read(n, &previous)?,
            _ if failure && !failed && (n.alt.is_some() || retry_as_failure) => {
                simulated_error = true;
                failed = true;

                let reason = match n.kind {
                    Backup => "The world is in use. Close it before backing up.",
                    Verify => "The saved copy failed verification.",
                    ArchiveShots => "There is not enough space in the screenshot archive.",
                    Notify => "The launcher notification could not be displayed.",
                    Note => "The activity note could not be saved.",
                    Setup => "Hardware information is unavailable.",
                    Diagnostics => "The game log could not be read.",
                    _ => "The selected data is unavailable.",
                };
                (false, reason.into())
            }
            _ => {
                if failure && !failed && fallback.is_none() {
                    fallback = Some((path.len(), id))
                }
                let message = match n.kind {
                    k if providers::external(k) => "Preview only · No provider contacted".into(),
                    Widget | Notify | Note => {
                        render_message(n, r, instance, version, minutes, &previous)
                    }
                    LaunchGame => {
                        let (name, dest) = play::destination(r, n)?;
                        format!("Would launch {name} · {}", dest.target)
                    }
                    BrowseMods => format!("Would browse mods · {}", target(r.resolve(n)?.2)?.name),
                    Delay => format!("Wait {} seconds", n.amount),
                    RememberLook | RestoreLook | IconAccent | HideWidget => {
                        "Would apply launcher change".into()
                    }
                    Sound | FolderImage => "Would use local media".into(),
                    OpenSettings | OpenDownloads | OpenPortal | Wallpaper | MatchAccent
                    | ColorCycle | Snow | NowPlaying | SidebarMode | AvatarMotion | HomeMode
                    | WallBlur | WallTint | WallFit | Theme | ThemeMode => n.text.clone(),
                    Accent | OpenPage | OpenInstance => r.resolve(n)?.1.to_owned(),
                    Headline => "Sample Minecraft headline".into(),
                    CheckMods | CheckAll => {
                        checked = true;
                        "1 update available (sample)".into()
                    }
                    _ => read(n, &previous)?.1,
                };
                (true, message)
            }
        };
        if !n.kind.condition() && n.kind != Delay {
            previous = detail.clone()
        }
        path.push(json!({"kind":n.kind,"detail":detail,"error":simulated_error}));
        next = if yes { n.next } else { n.alt };
    }
    Ok(path)
}
