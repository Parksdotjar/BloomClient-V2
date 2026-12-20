//! A paired HTTP client can ask for one of its preselected targets.
//! Only the main window can choose targets or consume an approval ticket.
use super::*;
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use tauri::Manager;

#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq, PartialOrd, Ord)]
#[serde(rename_all = "lowercase")]
pub(crate) enum Action {
    Launch,
    Install,
    Backup,
    Run,
}

#[derive(Clone, Debug, Serialize)]
pub(crate) struct Target {
    key: String,
    kind: Action,
    label: String,
    #[serde(skip)]
    pub(crate) instance: String,
    #[serde(skip)]
    pub(crate) item: String,
}
impl Target {
    pub(crate) fn new(
        kind: Action,
        label: String,
        instance: &str,
        item: &str,
        binding: &str,
    ) -> Self {
        let key = format!(
            "{:x}",
            Sha256::digest(
                json!([kind, label, instance, item, binding])
                    .to_string()
                    .as_bytes()
            )
        );
        Self {
            kind,
            key,
            label,
            instance: instance.into(),
            item: item.into(),
        }
    }
    pub(crate) fn matches(&self, other: &Self) -> bool {
        self.key == other.key
    }
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub(crate) struct Permissions {
    #[serde(default)]
    pub(super) events: std::collections::BTreeSet<Event>,
    status: bool,
    targets: BTreeMap<Action, String>,
}
#[derive(Clone, Copy, PartialEq, Debug, Serialize)]
#[serde(rename_all = "lowercase")]
enum Outcome {
    Pending,
    Running,
    Denied,
    Expired,
    Cancelled,
    Completed,
    Failed,
    Skipped,
    Started,
}
struct Job {
    ticket: Uuid,
    action: Action,
    target: String,
    outcome: Outcome,
    created: Instant,
}
impl Job {
    fn receipt(&self) -> Value {
        json!({"action":self.action,"state":self.outcome})
    }
    fn expire(&mut self) {
        if self.outcome == Outcome::Pending && self.created.elapsed() >= WINDOW {
            self.outcome = Outcome::Expired
        }
    }
}
#[derive(Default)]
pub(super) struct Grants {
    pub(super) feed: feed::Feed,
    pub(super) last_seen: Option<u64>,
    hide_status: bool,
    targets: BTreeMap<Action, Target>,
    jobs: BTreeMap<Uuid, Job>,
    latest: Option<Uuid>,
}
impl Grants {
    pub(super) fn status(&self) -> bool {
        !self.hide_status
    }
    pub(super) fn view(&self) -> Value {
        let latest = self
            .latest
            .and_then(|id| self.jobs.get(&id))
            .map(|j| json!({"ticket":j.ticket,"kind":j.action,"label":j.target,"state":j.outcome}));
        json!({"lastSeen":self.last_seen,"events":self.feed.granted,"status":self.status(),"targets":self.targets,"latest":latest})
    }
    pub(super) fn refresh(&mut self) {
        self.expire_pending();
    }
    pub(super) fn expire_pending(&mut self) -> bool {
        if let Some(job) = self.latest.and_then(|id| self.jobs.get_mut(&id)) {
            let pending = job.outcome == Outcome::Pending;
            job.expire();
            return pending && job.outcome == Outcome::Expired;
        }
        false
    }
    pub(super) fn replace(&mut self, p: Permissions, choices: Vec<Target>) -> Result<(), String> {
        let mut selected = BTreeMap::new();
        for (action, key) in p.targets {
            let target = choices
                .iter()
                .find(|t| t.kind == action && t.key == key)
                .ok_or("A target changed. Reopen Permissions.")?;
            selected.insert(action, target.clone());
        }
        if let Some(job) = self.latest.and_then(|id| self.jobs.get_mut(&id)) {
            if job.outcome == Outcome::Pending {
                job.outcome = Outcome::Cancelled
            }
        }
        self.feed.configure(p.events);
        self.targets = selected;
        self.hide_status = !p.status;
        Ok(())
    }
    pub(super) fn route(
        &mut self,
        method: &str,
        path: &str,
        request: Option<&str>,
        signals: &Signals,
    ) -> Result<(i32, Value), i32> {
        if method == "GET" && path == "/v1/access" {
            return Ok((
                200,
                json!({"events":self.feed.granted,"status":self.status(),"actions":self.targets.keys().collect::<Vec<_>>()}),
            ));
        }
        let id = request
            .and_then(|v| {
                Uuid::parse_str(v)
                    .ok()
                    .filter(|id| id.to_string() == v && id.get_version_num() == 4)
            })
            .ok_or(400)?;
        if method == "GET" && path == "/v1/result" {
            return self.jobs.get(&id).map(|j| (200, j.receipt())).ok_or(404);
        }
        let action = match (method, path) {
            ("POST", "/v1/actions/launch") => Action::Launch,
            ("POST", "/v1/actions/install") => Action::Install,
            ("POST", "/v1/actions/backup") => Action::Backup,
            ("POST", "/v1/actions/run") => Action::Run,
            _ => return Err(403),
        };
        if let Some(j) = self.jobs.get(&id) {
            return if j.action == action {
                Ok((200, j.receipt()))
            } else {
                Err(409)
            };
        }
        let t = self.targets.get(&action).ok_or(403)?;
        if let Some(prev) = self.latest.and_then(|k| self.jobs.get(&k)) {
            if matches!(prev.outcome, Outcome::Pending | Outcome::Running) {
                return Err(409);
            }
            if prev.created.elapsed() < Duration::from_secs(10) {
                return Err(429);
            }
        }
        // Never evict a used ID during the grant. A retry cannot run again.
        if self.jobs.len() >= 64 {
            return Err(429);
        }
        let job = Job {
            ticket: Uuid::new_v4(),
            target: t.label.clone(),
            action,
            outcome: Outcome::Pending,
            created: Instant::now(),
        };
        let result = job.receipt();
        self.jobs.insert(id, job);
        self.latest = Some(id);
        if let Some(notify) = &signals.notify {
            notify();
        }
        Ok((202, result))
    }
    fn decide(&mut self, ticket: Uuid, approve: bool) -> Result<Option<Target>, String> {
        self.refresh();
        let j = self
            .latest
            .and_then(|id| self.jobs.get_mut(&id))
            .filter(|j| j.ticket == ticket && j.outcome == Outcome::Pending)
            .ok_or("Request expired or already handled.")?;
        if !approve {
            j.outcome = Outcome::Denied;
            return Ok(None);
        }
        let target = self
            .targets
            .get(&j.action)
            .ok_or("Permission removed.")?
            .clone();
        j.outcome = Outcome::Running;
        Ok(Some(target))
    }
}

pub(super) fn options(player: &str) -> Result<Vec<Target>, String> {
    let mut out = crate::automations::developer_targets(player)?;
    out.extend(crate::launcher_connection::developer_mods()?);
    out.sort_by(|a, b| a.label.cmp(&b.label));
    Ok(out)
}

// Returns only a native capability. The ticket is never present in an HTTP reply.
#[derive(Clone)]
pub(crate) struct Permit {
    state: Arc<Mutex<Access>>,
    client: Uuid,
    ticket: Uuid,
    pub(crate) player: String,
    pub(crate) target: Target,
}
impl Permit {
    pub(crate) fn check(&self) -> Result<(), String> {
        let mut state = self.state.lock().map_err(|_| "Session unavailable.")?;
        if state.refresh()
            && state.clients.iter().any(|c| {
                c.id == self.client
                    && c.grants
                        .targets
                        .get(&self.target.kind)
                        .is_some_and(|t| t.matches(&self.target))
                    && c.grants
                        .jobs
                        .values()
                        .any(|j| j.ticket == self.ticket && j.outcome == Outcome::Running)
            })
        {
            Ok(())
        } else {
            Err("Access ended.".into())
        }
    }
    fn finish(&self, result: Outcome) {
        if let Ok(mut state) = self.state.lock() {
            if let Some(job) = state
                .clients
                .iter_mut()
                .find(|c| c.id == self.client)
                .and_then(|c| c.grants.jobs.values_mut().find(|j| j.ticket == self.ticket))
            {
                job.outcome = result;
                let what = format!("{:?}", job.action);
                if let Some(actor) = state
                    .clients
                    .iter()
                    .find(|c| c.id == self.client)
                    .map(Client::label)
                {
                    state.history.record(&actor, &what, &format!("{result:?}"));
                }
            }
        }
    }
}

fn take(player: String, id: String, ticket: Uuid, approve: bool) -> Result<Option<Permit>, String> {
    let guard = ACTIVE.lock().map_err(|_| "Developer Mode unavailable.")?;
    let server = guard
        .as_ref()
        .filter(|s| crate::microsoft_auth::same_uuid(&s.owner, &player) && !s.stop.is_closed())
        .ok_or("Session ended.")?;
    let mut a = server.state.lock().map_err(|_| "Session unavailable.")?;
    if !a.refresh() {
        return Err("Session ended.".into());
    }
    let client = a
        .clients
        .iter_mut()
        .find(|c| c.id.to_string() == id)
        .ok_or("App disconnected.")?;
    let decision = client.grants.decide(ticket, approve)?;
    let actor = client.label();
    let client_id = client.id;
    a.history.record(
        &actor,
        "Action review",
        if approve { "Approved" } else { "Denied" },
    );
    Ok(decision.map(|target| Permit {
        client: client_id,
        player,
        ticket,
        state: server.state.clone(),
        target,
    }))
}

#[tauri::command]
pub(crate) async fn developer_decide(
    window: tauri::WebviewWindow,
    app: tauri::AppHandle,
    player: String,
    id: String,
    ticket: Uuid,
    approve: bool,
) -> Result<(), String> {
    if window.label() != "main" {
        return Err("Use the main launcher.".into());
    }
    let player = Uuid::parse_str(&player)
        .map_err(|_| "Invalid player.")?
        .to_string();
    let Some(permit) = take(player, id, ticket, approve)? else {
        return Ok(());
    };
    let result = execute(app, permit.clone()).await;
    permit.finish(result.as_ref().copied().unwrap_or(Outcome::Failed));
    result.map(|_| ())
}
async fn execute(app: tauri::AppHandle, p: Permit) -> Result<Outcome, String> {
    p.check()?;
    match p.target.kind {
        Action::Launch => {
            let state = app.state::<crate::LauncherState>();
            crate::launch_checked(
                app.clone(),
                state,
                p.target.instance.clone(),
                3,
                false,
                None,
                Some(p),
            )
            .await?;
            Ok(Outcome::Started)
        }
        Action::Install => {
            crate::launcher_connection::developer_install(&app, p).await?;
            publish(Event::ContentInstalled);
            Ok(Outcome::Completed)
        }
        Action::Run | Action::Backup => {
            let backup = p.target.kind == Action::Backup;
            let ran = tauri::async_runtime::spawn_blocking(move || {
                crate::automations::developer_execute(&app, &p, backup)
            })
            .await
            .map_err(|_| "Worker stopped.")??;
            Ok(if ran {
                Outcome::Completed
            } else {
                Outcome::Skipped
            })
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    fn signals() -> Signals {
        Signals {
            notify: None,
            playing: Arc::new(AtomicBool::new(false)),
            installing: Arc::new(AtomicBool::new(false)),
        }
    }
    fn grants(kind: Action) -> Grants {
        let t = Target::new(kind, "Example".into(), "instance", "world", "version");
        let mut g = Grants::default();
        g.replace(
            Permissions {
                events: Default::default(),
                status: true,
                targets: BTreeMap::from([(kind, t.key.clone())]),
            },
            vec![t],
        )
        .unwrap();
        g
    }
    fn send(g: &mut Grants, path: &str, id: &str) -> Result<(i32, Value), i32> {
        g.route("POST", path, Some(id), &signals())
    }
    #[test]
    fn scopes_are_independent_and_receipts_are_private() {
        for (kind, path) in [
            (Action::Launch, "/v1/actions/launch"),
            (Action::Backup, "/v1/actions/backup"),
            (Action::Run, "/v1/actions/run"),
            (Action::Install, "/v1/actions/install"),
        ] {
            let id = Uuid::new_v4().to_string();
            let mut other = Grants::default();
            assert_eq!(send(&mut other, path, &id), Err(403));
            let mut g = grants(kind);
            assert_eq!(send(&mut g, path, "bad"), Err(400));
            let (code, receipt) = send(&mut g, path, &id).unwrap();
            assert_eq!(code, 202);
            assert_eq!(receipt, json!({"action":kind,"state":"pending"}));
            let ticket = g.jobs.values().next().unwrap().ticket;
            assert_eq!(send(&mut g, path, &id).unwrap().0, 200);
            assert_eq!(send(&mut g, path, &Uuid::new_v4().to_string()), Err(409));
            assert_eq!(
                other.route("GET", "/v1/result", Some(&id), &signals()),
                Err(404)
            );
            assert!(other.decide(ticket, true).is_err());
            assert!(g.decide(Uuid::new_v4(), true).is_err());
            assert!(g.decide(ticket, true).unwrap().is_some());
            assert!(g.decide(ticket, true).is_err());
            assert_eq!(send(&mut g, path, &id).unwrap().1["state"], "running");
            assert_eq!(g.jobs.len(), 1);
        }
    }
    #[test]
    fn changes_denial_and_expiry_invalidate_tickets() {
        for mode in ["deny", "change", "expire"] {
            let mut g = grants(Action::Backup);
            let id = Uuid::new_v4().to_string();
            assert_eq!(send(&mut g, "/v1/actions/launch", &id), Err(403));
            send(&mut g, "/v1/actions/backup", &id).unwrap();
            let ticket = g.jobs.values().next().unwrap().ticket;
            match mode {
                "change" => g
                    .replace(
                        Permissions {
                            events: Default::default(),
                            status: false,
                            targets: BTreeMap::new(),
                        },
                        vec![],
                    )
                    .unwrap(),
                "expire" => g.jobs.values_mut().next().unwrap().created -= WINDOW,
                _ => {
                    g.decide(ticket, false).unwrap();
                }
            }
            assert!(g.decide(ticket, true).is_err());
            assert_ne!(g.jobs.values().next().unwrap().outcome, Outcome::Running);
        }
    }
    #[test]
    fn changed_targets_and_forged_choices_fail() {
        let mut g = grants(Action::Run);
        let old = g.targets[&Action::Run].clone();
        let new = Target::new(
            Action::Run,
            old.label.clone(),
            "instance",
            "world",
            "new version",
        );
        assert!(!old.matches(&new));
        assert!(g
            .replace(
                Permissions {
                    events: Default::default(),
                    status: true,
                    targets: BTreeMap::from([(Action::Run, old.key.clone())])
                },
                vec![new]
            )
            .is_err());
        assert!(g
            .replace(
                Permissions {
                    events: Default::default(),
                    status: true,
                    targets: BTreeMap::from([(Action::Launch, old.key.clone())])
                },
                vec![old]
            )
            .is_err());
    }
    #[test]
    fn action_route_rejects_extra_arguments_and_revoke_invalidates_permit() {
        let mut a = Access::new();
        let client = Uuid::new_v4();
        let auth = "a".repeat(64);
        a.clients.push(Client {
            id: client,
            name: "Test".into(),
            key: Sha256::digest(auth.as_bytes()).into(),
            library: None,
            requests: 0,
            grants: grants(Action::Backup),
        });
        let id = Uuid::new_v4();
        let packet=format!("POST /v1/actions/backup HTTP/1.1\r\nHost: 127.0.0.1:7777\r\nAuthorization: Bearer {auth}\r\nX-Delight-Request: {id}\r\n\r\n");
        for bad in [
            packet.replace("backup", "backup?path=x"),
            packet.replace("backup", "purge"),
            packet.replace("Host:", "X-Target: x\r\nHost:"),
            packet.replace("Host:", "Origin: null\r\nHost:"),
            packet.clone() + "{}",
        ] {
            assert!(route(bad.as_bytes(), 7777, &mut a, &signals()).is_err());
        }
        assert!(a.clients[0].grants.jobs.is_empty());
        assert_eq!(
            route(packet.as_bytes(), 7777, &mut a, &signals())
                .unwrap()
                .0,
            202
        );
        let g = &mut a.clients[0].grants;
        let ticket = g.jobs[&id].ticket;
        let target = g.decide(ticket, true).unwrap().unwrap();
        let p = Permit {
            client,
            ticket,
            target,
            player: "player".into(),
            state: Arc::new(Mutex::new(a)),
        };
        p.check().unwrap();
        p.state
            .lock()
            .unwrap()
            .change("revoke", &client.to_string(), None)
            .unwrap();
        assert!(p.check().is_err());
    }
    #[tokio::test(flavor = "current_thread")]
    #[ignore = "requires Node.js 18+"]
    async fn sample_backup_needs_review_and_receives_denial() {
        let listener = std::net::TcpListener::bind(("127.0.0.1", 0)).unwrap();
        listener.set_nonblocking(true).unwrap();
        let port = listener.local_addr().unwrap().port();
        let state = Arc::new(Mutex::new(Access::new()));
        state.lock().unwrap().change("pair", "", None).unwrap();
        let (stop, rx) = oneshot::channel();
        let job = tokio::spawn(serve(listener, port, state.clone(), signals(), rx));
        let sample = include_str!("../../../src/components/developer-example.mjs")
            .replace("PORT_NUMBER", &port.to_string());
        let node = tokio::task::spawn_blocking(move || {
            std::process::Command::new("node")
                .args(["--input-type=module", "-e", &sample, "demo", "backup"])
                .output()
                .unwrap()
        });
        let check = async {
            loop {
                {
                    let mut a = state.lock().unwrap();
                    if let Some((c, _)) = &a.pending {
                        let id = c.id.to_string();
                        a.change("allow", &id, None).unwrap();
                        a.clients[0].grants = grants(Action::Backup);
                    }
                    if let Some(c) = a.clients.first_mut() {
                        if let Some(j) = c.grants.jobs.values().next() {
                            assert_eq!(j.outcome, Outcome::Pending);
                            let ticket = j.ticket;
                            c.grants.decide(ticket, false).unwrap();
                            break;
                        }
                    }
                }
                tokio::time::sleep(Duration::from_millis(50)).await;
            }
        };
        tokio::time::timeout(Duration::from_secs(12), check)
            .await
            .unwrap();
        let output = node.await.unwrap();
        assert!(output.status.success());
        assert!(String::from_utf8(output.stdout).unwrap().contains("denied"));
        drop(stop);
        job.await.unwrap();
    }
}

pub(super) fn sample(allowed: bool) -> Grants {
    let mut g = Grants::default();
    g.hide_status = !allowed;
    if allowed {
        for kind in [Action::Launch, Action::Install, Action::Backup, Action::Run] {
            g.targets.insert(
                kind,
                Target::new(kind, "Example".into(), "sample", "sample", "sample"),
            );
        }
        g.feed.configure(
            [
                Event::GameStarted,
                Event::GameClosed,
                Event::GameCrashed,
                Event::LaunchFailed,
                Event::ContentInstalled,
            ]
            .into(),
        );
        g.feed.push(Event::GameStarted);
    }
    g
}
