//! Only the main launcher may supply signals and acknowledge a pending UI step.
use super::*;
use std::sync::mpsc::{sync_channel, SyncSender};
struct Pending {
    launch: Option<Value>,
    epoch: u64,
    player: String,
    ticket: String,
    send: SyncSender<R<(String, Option<u32>)>>,
}
static PENDING: Mutex<Option<Pending>> = Mutex::new(None);
static OPENED: AtomicBool = AtomicBool::new(false);

#[derive(Deserialize)]
#[serde(tag = "type", rename_all = "camelCase", deny_unknown_fields)]
pub(crate) enum Signal {
    Sync,
    PollWeather,
    TakeLaunch {
        ticket: String,
    },
    Opened,
    Hotkey {
        value: String,
    },
    News {
        value: String,
    },
    Interval {
        value: String,
    },
    Solar {
        value: String,
    },
    Daily {
        value: String,
    },
    Online,
    Offline,
    Reply {
        ticket: String,
        result: String,
        ok: bool,
        updates: Option<u32>,
    },
}
#[tauri::command]
pub(crate) async fn automation_signal(
    webview: tauri::Webview,
    app: tauri::AppHandle,
    profile: String,
    request: Signal,
) -> R<Value> {
    if webview.label() != "main" {
        return Err("Launcher only.".into());
    }
    tauri::async_runtime::spawn_blocking(move || {
        let player = owner()?;
        if uuid::Uuid::parse_str(&profile).map(|v| v.to_string()).ok() != Some(player.clone()) {
            return Err("Account changed.".into());
        }
        let (kind, value) = match request {
            Signal::TakeLaunch { ticket } => {
                let mut pending = PENDING.lock().map_err(|_| "Launch unavailable.")?;
                let grant = pending
                    .as_mut()
                    .filter(|p| {
                        p.player == player
                            && p.ticket == ticket
                            && p.epoch == EPOCH.load(Ordering::Acquire)
                    })
                    .and_then(|p| p.launch.take())
                    .ok_or("Launch request expired.")?;
                return Ok(grant);
            }
            Signal::Reply {
                ticket,
                result,
                ok,
                updates,
            } => {
                let mut pending = PENDING.lock().map_err(|_| "Step unavailable.")?;
                if pending
                    .as_ref()
                    .is_some_and(|p| p.player == player && p.ticket == ticket)
                {
                    let p = pending.take().unwrap();
                    let message = result
                        .chars()
                        .filter(|c| !c.is_control())
                        .take(220)
                        .collect();
                    let _ = p.send.try_send(if ok {
                        Ok((message, updates))
                    } else {
                        Err(message)
                    });
                }
                return Ok(Value::Null);
            }
            Signal::PollWeather => {
                providers::poll(&app, &player)?;
                return Ok(Value::Null);
            }
            Signal::Sync => {
                let dir = home(&player, false)?;
                if !dir.join("library.json").exists() {
                    return Ok(json!([]));
                }
                let db = Store::read_library(&dir, false)?;
                return Ok(json!(db
                    .rules
                    .iter()
                    .filter(|r| !db.paused && r.enabled)
                    .map(|r| (
                        &r.nodes[0].kind,
                        if r.nodes[0].kind == Kind::Interval {
                            r.nodes[0].amount.to_string()
                        } else {
                            r.nodes[0].text.clone()
                        }
                    ))
                    .collect::<Vec<_>>()));
            }
            Signal::Opened => {
                if OPENED.swap(true, Ordering::AcqRel) {
                    return Ok(Value::Null);
                }
                (Kind::Opened, String::new())
            }
            Signal::Hotkey { value } if graph::valid_chord(&value) => (Kind::Hotkey, value),
            Signal::News { value }
                if !value.is_empty()
                    && value.len() <= 1024
                    && !value.chars().any(char::is_control) =>
            {
                (Kind::News, value)
            }
            Signal::Interval { value }
                if value.parse::<u32>().is_ok_and(|v| (1..=1440).contains(&v)) =>
            {
                (Kind::Interval, value)
            }
            Signal::Solar { value } if logic::solar(&value) => (Kind::Solar, value),
            Signal::Daily { value } if value.len() == 5 => (Kind::Daily, value),
            Signal::Online => (Kind::Online, String::new()),
            Signal::Offline => (Kind::Offline, String::new()),
            _ => return Err("Invalid launcher signal.".into()),
        };
        let mut event = Event::new(kind, String::new());
        event.value = value;
        dispatch(&app, player, event);
        Ok(Value::Null)
    })
    .await
    .map_err(|_| "Launcher connection stopped.")?
}

// Runs are serialized by WRITER. Replies never acquire it.
pub(super) fn perform(ctx: &actions::Context<'_>, n: &graph::Node) -> R<(String, Option<u32>)> {
    (ctx.check)()?;
    let (kind, value, instance) = ctx.rule.resolve(n)?;
    let epoch = EPOCH.load(Ordering::Acquire);
    let launch = if kind == Kind::LaunchGame {
        let (name, target) = play::destination(ctx.rule, n)?;
        Some(json!({"instance":instance,"name":name,"target":target}))
    } else {
        None
    };
    (ctx.check)()?;
    let (send, recv) = sync_channel(1);
    let ticket = uid();
    let lock = || PENDING.lock().map_err(|_| "Launcher unavailable.");
    *lock()? = Some(Pending {
        launch,
        epoch,
        ticket: ticket.clone(),
        player: ctx.player.into(),
        send,
    });
    let result = (|| {
        ctx.app.emit_to("main","automation-step",json!({"profile":ctx.player,"ticket":ticket,"kind":kind,"startup":ctx.event.kind==Kind::Opened,"value":value,"amount":n.amount,"outputs":logic::links(n).len(),"instance":instance})).map_err(|_|"Launcher unavailable.")?;
        let start = Instant::now();
        let limit = if matches!(n.kind, Kind::CheckAll | Kind::CheckMods | Kind::LaunchGame) {
            300
        } else {
            20
        };
        while start.elapsed().as_secs() < limit {
            (ctx.check)()?;
            if let Ok(value) = recv.recv_timeout(Duration::from_millis(200)) {
                return value;
            }
        }
        Err("Launcher step timed out.".into())
    })();
    if result.is_err() {
        let _ = ctx.app.emit_to("main", "automation-stop", &ticket);
    }
    lock()?.take();
    result
}
