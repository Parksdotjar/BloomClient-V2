use super::*;
struct Stop {
    player: String,
    token: String,
    tx: std::sync::mpsc::Sender<bool>,
}
static STOP: Mutex<Option<Stop>> = Mutex::new(None);
pub(super) fn resume(player: &str, token: &str, step: bool) -> R<()> {
    let mut stop = STOP.lock().map_err(|_| "Debugger unavailable.")?;
    if !stop
        .as_ref()
        .is_some_and(|v| v.player == player && v.token == token)
    {
        return Err("This run is no longer waiting.".into());
    }
    stop.take()
        .unwrap()
        .tx
        .send(step)
        .map_err(|_| "Run ended.".into())
}
// Only an open inline editor can receive a breakpoint.
static EDITOR: Mutex<Option<String>> = Mutex::new(None);
pub(super) fn editor(player: &str, active: bool) -> R<()> {
    let mut current = EDITOR.lock().map_err(|_| "Debugger unavailable.")?;
    if active {
        *current = Some(player.to_owned());
    } else if current.as_deref() == Some(player) {
        *current = None;
    }
    Ok(())
}
fn connected(player: &str) -> bool {
    EDITOR.lock().is_ok_and(|id| id.as_deref() == Some(player))
}
pub(super) fn trace(
    ctx: &actions::Context<'_>,
    n: &graph::Node,
    state: &str,
    detail: &str,
    token: &str,
) {
    if !connected(ctx.player) { return; }
    let _=ctx.app.emit_to("main","automation-trace",json!({"profile":ctx.player,"rule":ctx.rule.id,"name":ctx.rule.name,"block":n.id,"kind":n.kind,"state":state,"detail":detail.chars().take(512).collect::<String>(),"token":token}));
}
pub(super) fn before(
    ctx: &actions::Context<'_>,
    n: &graph::Node,
    input: &str,
    step: bool,
) -> R<bool> {
    if !(n.breakpoint || step) || !connected(ctx.player) {
        trace(ctx, n, "Running", input, "");
        return Ok(false);
    }
    let token = uid();
    let (tx, rx) = std::sync::mpsc::channel();
    *STOP.lock().map_err(|_| "Debugger unavailable.")? = Some(Stop {
        player: ctx.player.to_string(),
        token: token.clone(),
        tx,
    });
    trace(ctx, n, "Paused", input, &token);
    let start = Instant::now();
    let result = (|| loop {
        (ctx.check)()?;
        if start.elapsed() > Duration::from_secs(120)
            || !connected(ctx.player)
        {
            return Err("Stopped at breakpoint.".into());
        }
        if let Ok(next) = rx.recv_timeout(Duration::from_millis(150)) {
            return Ok(next);
        }
    })();
    STOP.lock().map_err(|_| "Debugger unavailable.")?.take();
    trace(
        ctx,
        n,
        if result.is_err() {
            "Stopped"
        } else {
            "Running"
        },
        input,
        "",
    );
    result
}
pub(super) fn export(mut rule: Routine) -> R<Value> {
    use std::io::Write;
    rule.validate()?;
    rule.id.clear();
    rule.revision = 0;
    rule.enabled = false;
    rule.since = 0;
    let Some(path) = rfd::FileDialog::new()
        .add_filter("Delight automation", &["json"])
        .set_file_name("routine.delight.json")
        .save_file()
    else {
        return Ok(json!(false));
    };
    if path.extension().is_none_or(|v| v != "json") {
        return Err("Use a new .json filename.".into());
    }
    let bytes = serde_json::to_vec_pretty(&json!({"format":"delight.automation/1","rule":rule}))
        .map_err(|_| "Cannot encode automation.")?;
    let mut f = fs::OpenOptions::new()
        .write(true)
        .create_new(true)
        .open(path)
        .map_err(|_| "Choose a new writable filename. Existing files are preserved.")?;
    f.write_all(&bytes)
        .and_then(|_| f.sync_all())
        .map_err(|_| "Cannot write automation.")?;
    Ok(json!(true))
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn step_token_is_private_and_single_use() {
        let (tx, rx) = std::sync::mpsc::channel();
        *STOP.lock().unwrap() = Some(Stop {
            player: "owner".into(),
            token: "resume".into(),
            tx,
        });
        assert!(resume("other", "resume", true).is_err());
        assert!(resume("owner", "wrong", true).is_err());
        assert!(rx.try_recv().is_err());
        resume("owner", "resume", true).unwrap();
        assert!(rx.recv().unwrap());
        assert!(resume("owner", "resume", false).is_err());
    }
}
