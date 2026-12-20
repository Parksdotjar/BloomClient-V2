//! Session-only loopback API. HTTP can request but cannot approve actions.
pub(crate) mod actions;
mod feed;
pub(crate) mod playground;
pub(crate) use feed::{publish, Event};
impl Client {
    fn label(&self) -> String {
        format!("{} · {}", self.name, &self.id.to_string()[..6])
    }
}
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use std::{
    sync::{
        atomic::{AtomicBool, Ordering},
        Arc, Mutex,
    },
    time::{Duration, Instant},
};
use subtle::ConstantTimeEq;
use tokio::{
    io::{AsyncReadExt, AsyncWriteExt},
    net::{TcpListener, TcpStream},
    sync::oneshot,
};
use uuid::Uuid;

const HOUR: Duration = Duration::from_secs(3600);
const WINDOW: Duration = Duration::from_secs(60);
static ACTIVE: Mutex<Option<Server>> = Mutex::new(None);

struct Server {
    owner: String,
    port: u16,
    state: Arc<Mutex<Access>>,
    stop: oneshot::Sender<()>,
}
struct Client {
    id: Uuid,
    name: String,
    key: [u8; 32],
    library: Option<Value>,
    requests: u64,
    grants: actions::Grants,
}
struct Access {
    expires: Instant,
    window: Option<Instant>,
    pending: Option<(Client, String)>,
    clients: Vec<Client>,
    history: feed::History,
}
impl Access {
    fn new() -> Self {
        Self {
            expires: Instant::now() + HOUR,
            window: None,
            pending: None,
            clients: Vec::new(),
            history: Default::default(),
        }
    }
    fn refresh(&mut self) -> bool {
        let now = Instant::now();
        for c in &mut self.clients {
            if c.grants.expire_pending() {
                self.history.record(&c.label(), "Action review", "Expired");
            }
        }
        if self.window.is_some_and(|t| t <= now) || now >= self.expires {
            if self.window.is_some() {
                self.history.record("Launcher", "Pairing", "Expired");
            }
            self.window = None;
            self.pending = None;
        }
        if now >= self.expires {
            self.clients.clear();
            return false;
        }
        true
    }
    fn change(&mut self, op: &str, id: &str, library: Option<Value>) -> Result<(), String> {
        if !self.refresh() {
            return Err("Session ended.".into());
        }
        match op {
            "status" => {}
            "pair" if self.window.is_none() && self.clients.len() < 8 => {
                self.history.record("Launcher", "Pairing", "Opened");
                self.window = Some((Instant::now() + WINDOW).min(self.expires))
            }
            "cancel" => {
                self.history.record("Launcher", "Pairing", "Cancelled");
                self.window = None;
                self.pending = None;
            }
            "allow" | "deny" => {
                if !self
                    .pending
                    .as_ref()
                    .is_some_and(|(c, _)| c.id.to_string() == id)
                {
                    return Err("Pairing request expired. Try again.".into());
                }
                if let Some((mut client, _)) = self.pending.take() {
                    self.history.record(
                        &client.label(),
                        "Pairing",
                        if op == "allow" { "Allowed" } else { "Denied" },
                    );
                    if op == "allow" {
                        client.library = library;
                        self.clients.push(client)
                    }
                }
                self.window = None;
            }
            "revoke" => {
                if let Some(index) = self.clients.iter().position(|c| c.id.to_string() == id) {
                    let c = self.clients.remove(index);
                    self.history.record(&c.label(), "Access", "Revoked");
                }
            }
            _ => return Err("Action unavailable. Refresh Developer Mode.".into()),
        }
        Ok(())
    }
    fn view(&self, port: u16) -> Value {
        json!({"history":self.history.entries,"port":port,"seconds":self.expires.saturating_duration_since(Instant::now()).as_secs(),
          "pairing":self.window.map(|t|t.saturating_duration_since(Instant::now()).as_secs()+1),
          "pending":self.pending.as_ref().map(|(c,code)|json!({"id":c.id,"name":c.name,"code":code})),
          "apps":self.clients.iter().map(|c|json!({"id":c.id,"name":c.name,"library":c.library.is_some(),"requests":c.requests,"access":c.grants.view()})).collect::<Vec<_>>()})
    }
}

impl Drop for Server {
    fn drop(&mut self) {
        if let Ok(mut a) = self.state.lock() {
            a.expires = Instant::now();
            a.refresh();
        }
        // Dropping the sender wakes the listener and cancels in-flight connections.
    }
}
pub(super) fn account_changing(next: Option<&str>) {
    if let Ok(mut guard) = ACTIVE.lock() {
        if guard
            .as_ref()
            .is_some_and(|s| Some(s.owner.as_str()) != next)
        {
            *guard = None
        }
    }
}

#[derive(Clone)]
struct Signals {
    notify: Option<Arc<dyn Fn() + Send + Sync>>,
    playing: Arc<AtomicBool>,
    installing: Arc<AtomicBool>,
}

#[tauri::command]
pub(super) async fn developer_api(
    window: tauri::WebviewWindow,
    app: tauri::AppHandle,
    permissions: Option<actions::Permissions>,
    state: tauri::State<'_, crate::LauncherState>,
    op: String,
    player: String,
    id: Option<String>,
    library: Option<bool>,
) -> Result<Value, String> {
    if window.label() != "main" {
        return Err("Use the main launcher.".into());
    }
    let signals = Signals {
        notify: Some(Arc::new(move || {
            use tauri::Emitter;
            let _ = app.emit_to("main", "developer-request", ());
        })),
        playing: state.game_running.clone(),
        installing: state.content_install_active.clone(),
    };
    tauri::async_runtime::spawn_blocking(move || {
        control(
            &op,
            &player,
            permissions,
            id.as_deref().unwrap_or_default(),
            library == Some(true),
            signals,
        )
    })
    .await
    .map_err(|_| "Developer Mode unavailable.")?
}

// The launcher never serves paths, launch arguments or the full configuration.
fn instance_summary() -> Result<Value, String> {
    let items = crate::list_instances_blocking().map_err(|_| "Cannot read instances.")?;
    if items.len() > 500 {
        return Err("Too many instances to share. Use status only.".into());
    }
    let instances: Vec<_> = items
        .into_iter()
        .map(|i| json!({"name":i.name,"version":i.version,"loader":i.loader}))
        .collect();
    let data = json!({"instances":instances});
    if data.to_string().len() > 131072 {
        return Err("Library too large. Use status only.".into());
    }
    Ok(data)
}

fn control(
    op: &str,
    player: &str,
    permissions: Option<actions::Permissions>,
    id: &str,
    library: bool,
    signals: Signals,
) -> Result<Value, String> {
    if op == "stop" {
        *ACTIVE.lock().map_err(|_| "Cannot stop local API.")? = None;
        return Ok(Value::Null);
    }
    // Only the main webview can request a snapshot. Recheck player and request after IO.
    let snapshot = if matches!(op, "allow" | "save") && library {
        Some(instance_summary()?)
    } else {
        None
    };
    let player = Uuid::parse_str(player)
        .map_err(|_| "Invalid player.")?
        .to_string();
    let choices = if matches!(op, "options" | "save") {
        Some(actions::options(&player)?)
    } else {
        None
    };
    let _account = crate::ACCOUNT_STORAGE_LOCK
        .lock()
        .map_err(|_| "Account busy.")?;
    let mut guard = ACTIVE.lock().map_err(|_| "Developer Mode unavailable.")?;

    if guard.is_none() && op == "status" {
        return Ok(Value::Null);
    }
    let store = crate::read_account_store_checked().inspect_err(|_| *guard = None)?;
    let Some(owner) = store.active_id.filter(|id| {
        store
            .accounts
            .iter()
            .any(|a| a.id == *id && !a.reconnect_required)
    }) else {
        *guard = None;
        return Err("Sign in first.".into());
    };
    if guard
        .as_ref()
        .is_some_and(|s| s.owner != owner || s.stop.is_closed())
    {
        *guard = None
    }
    if Uuid::parse_str(&owner).map_err(|_| "Invalid profile.")?
        != Uuid::parse_str(&player).map_err(|_| "Invalid profile.")?
    {
        return Err("Account changed. Reopen Developer Mode.".into());
    }
    if op == "start" && guard.is_none() {
        let listener = std::net::TcpListener::bind(("127.0.0.1", 0))
            .map_err(|_| "Cannot open a local port.")?;
        listener
            .set_nonblocking(true)
            .map_err(|_| "Cannot configure local port.")?;
        let port = listener
            .local_addr()
            .map_err(|_| "Cannot read port.")?
            .port();
        let state = Arc::new(Mutex::new(Access::new()));
        let (stop, rx) = oneshot::channel();
        tauri::async_runtime::spawn(serve(listener, port, state.clone(), signals, rx));
        *guard = Some(Server {
            owner,
            port,
            state,
            stop,
        });
    }
    let Some(s) = guard.as_ref() else {
        return Ok(Value::Null);
    };
    let mut a = s.state.lock().map_err(|_| "Session unavailable.")?;
    if !a.refresh() {
        return Ok(Value::Null);
    }
    if let Some(choices) = choices {
        let client = a
            .clients
            .iter_mut()
            .find(|c| c.id.to_string() == id)
            .ok_or("App no longer paired.")?;
        if op == "options" {
            return Ok(json!(choices));
        }
        client
            .grants
            .replace(permissions.ok_or("Choose permissions.")?, choices)?;
        client.library = snapshot;
        let actor = client.label();
        a.history.record(&actor, "Permissions", "Updated");
    } else if op == "allow" {
        let (client, _) = a
            .pending
            .as_mut()
            .filter(|(c, _)| c.id.to_string() == id)
            .ok_or("Pairing expired. Try again.")?;
        let permissions = permissions.ok_or("Choose permissions.")?;
        if !permissions.events.is_empty() {
            return Err("Choose events after pairing.".into());
        }
        // Pairing can only grant reads. Action bindings require a separate local review.
        client.grants.replace(permissions, Vec::new())?;
        a.change(op, id, snapshot)?;
    } else if op != "start" {
        a.change(op, id, snapshot)?;
    }
    Ok(a.view(s.port))
}

async fn serve(
    listener: std::net::TcpListener,
    port: u16,
    state: Arc<Mutex<Access>>,
    signals: Signals,
    mut stop: oneshot::Receiver<()>,
) {
    let Ok(listener) = TcpListener::from_std(listener) else {
        return;
    };
    let mut jobs = tokio::task::JoinSet::new();
    let mut bucket = Instant::now();
    let mut count = 0;
    let end = tokio::time::sleep(HOUR);
    tokio::pin!(end);
    loop {
        tokio::select! {
            biased;
            _=&mut stop=>break,
            _=&mut end=>break,
            _=jobs.join_next(), if !jobs.is_empty()=>{},
            incoming=listener.accept(), if jobs.len()<12=>{
                let Ok((stream,peer))=incoming else{break};
                if !peer.ip().is_loopback(){continue}
                if bucket.elapsed()>=Duration::from_secs(1){bucket=Instant::now();count=0;}
                count+=1;
                if count>24{
                    drop(stream);
                    tokio::time::sleep(Duration::from_millis(50)).await;
                    continue
                }
                let state=state.clone();
                let signals=signals.clone();
                jobs.spawn(async move{let _=tokio::time::timeout(Duration::from_secs(2),handle(stream,port,state,signals)).await;});
            }
        }
    }
    if let Ok(mut a) = state.lock() {
        a.expires = Instant::now();
        a.refresh();
    }
}
async fn handle(
    mut stream: TcpStream,
    port: u16,
    state: Arc<Mutex<Access>>,
    signals: Signals,
) -> std::io::Result<()> {
    let mut buf = [0; 4096];
    let mut n = 0;
    while n < buf.len() {
        let read = stream.read(&mut buf[n..]).await?;
        if read == 0 {
            return Ok(());
        }
        n += read;
        if buf[..n].windows(4).any(|w| w == b"\r\n\r\n") {
            break;
        }
    }
    let result = state
        .lock()
        .ok()
        .ok_or(503)
        .and_then(|mut a| route(&buf[..n], port, &mut a, &signals));
    buf.fill(0);
    let (status, body) = match result {
        Ok((s, v)) => (s, v.to_string()),
        Err(s) => {
            let reason = match s {
                401 => "Unauthorized",
                403 => "Forbidden",
                404 => "Not found",
                409 => "Request conflict",
                429 => "Request limit reached",
                _ => "Request rejected",
            };
            (s, json!({"error":reason}).to_string())
        }
    };
    let msg=format!("HTTP/1.1 {status} {}\r\nConnection: close\r\nContent-Type: application/json\r\nX-Content-Type-Options: nosniff\r\nCache-Control: no-store\r\nContent-Length: {}\r\n\r\n{body}",if status<300{"OK"}else{"Error"},body.len());
    stream.write_all(msg.as_bytes()).await
}

fn route(raw: &[u8], port: u16, a: &mut Access, signals: &Signals) -> Result<(i32, Value), i32> {
    let mut actor = None;
    let mut event = "Incoming request";
    let response = (|| {
        let mut headers = [httparse::EMPTY_HEADER; 32];
        let mut req = httparse::Request::new(&mut headers);
        if req.parse(raw).map_err(|_| 400)? != httparse::Status::Complete(raw.len())
            || req.version != Some(1)
            || !raw.ends_with(b"\r\n\r\n")
        {
            return Err(400);
        }
        let mut after = None;
        let mut host = None;
        let mut auth = None;
        let mut name = None;
        let mut request = None;
        let mut has_length = false;
        for h in req.headers.iter() {
            let v = std::str::from_utf8(h.value).map_err(|_| 400)?;
            match h.name.to_ascii_lowercase().as_str() {
                "x-delight-after" if after.is_none() && v.bytes().all(|b| b.is_ascii_digit()) => {
                    after = Some(v.parse::<u64>().map_err(|_| 400)?)
                }
                "x-delight-request" if request.is_none() => request = Some(v),
                "host" if host.is_none() => host = Some(v),
                "authorization" if auth.is_none() => auth = Some(v),
                "x-delight-app" if name.is_none() => name = Some(v),
                "content-length" if !has_length && v == "0" => {
                    has_length = true;
                }
                "accept" | "accept-encoding" | "accept-language" | "connection" | "user-agent"
                | "cache-control" | "pragma" => {}
                _ => return Err(403),
            }
        }
        if host != Some(format!("127.0.0.1:{port}").as_str()) || !a.refresh() {
            return Err(403);
        }
        if after.is_some() && req.path != Some("/v1/events") {
            return Err(400);
        }
        let token = auth.and_then(|h| h.strip_prefix("Bearer ")).ok_or(401)?;
        if token.len() != 64 || !token.bytes().all(|b| b.is_ascii_hexdigit()) {
            return Err(401);
        }
        let key: [u8; 32] = Sha256::digest(token.as_bytes()).into();
        let client = a.clients.iter_mut().find(|c| bool::from(c.key.ct_eq(&key)));
        if (req.method, req.path) == (Some("POST"), Some("/v1/pair")) {
            if client.is_some() || a.window.is_none() || a.pending.is_some() {
                return Err(409);
            }
            let name = name.ok_or(400)?;
            if !(1..=40).contains(&name.len())
                || !name
                    .bytes()
                    .all(|b| b.is_ascii_alphanumeric() || b" ._-".contains(&b))
            {
                return Err(400);
            }
            let code = format!("{:08X}", rand::random::<u32>());
            let c = Client {
                id: Uuid::new_v4(),
                key,
                name: name.into(),
                library: None,
                requests: 0,
                grants: actions::Grants::default(),
            };
            actor = Some(c.label());
            event = "Pairing";
            a.pending = Some((c, code.clone()));
            return Ok((202, json!({"code":code})));
        }
        let c = client.ok_or(401)?;
        actor = Some(c.label());
        event = feed::endpoint(req.path.unwrap_or_default());
        c.grants.last_seen = Some(feed::now());
        c.requests += 1;
        if req.path.is_some_and(|path| {
            path.starts_with("/v1/actions/") || matches!(path, "/v1/result" | "/v1/access")
        }) {
            let (code, mut result) = c.grants.route(
                req.method.unwrap_or_default(),
                req.path.unwrap_or_default(),
                request,
                signals,
            )?;
            if req.path == Some("/v1/access") {
                result["instances"] = json!(c.library.is_some());
            }

            return Ok((code, result));
        }
        if req.method != Some("GET") {
            return Err(403);
        }
        let result = match req.path {
            Some("/v1/status") => {
                if !c.grants.status() {
                    return Err(403);
                }
                status_view(signals)
            }
            Some("/v1/events") => c.grants.feed.read(after.unwrap_or(0))?,
            Some("/v1/instances") => c.library.clone().ok_or(403)?,
            _ => return Err(404),
        };

        Ok((200, result))
    })();
    let outcome = match &response {
        Ok((202, _)) => "Requested",
        Ok(_) => "Allowed",
        Err(401) => "Unauthorized",
        Err(403) => "Blocked",
        Err(429) => "Rate limited",
        Err(_) => "Rejected",
    };
    a.history
        .record(actor.as_deref().unwrap_or("Unverified app"), event, outcome);
    response
}
fn status_view(signals: &Signals) -> Value {
    json!({"version":env!("CARGO_PKG_VERSION"),"gameRunning":signals.playing.load(Ordering::Acquire),"installingContent":signals.installing.load(Ordering::Acquire)})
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
    fn raw(action: &str) -> String {
        format!("{action} HTTP/1.1\r\nHost: 127.0.0.1:51632\r\nAuthorization: Bearer {}\r\nX-Delight-App: Example\r\n\r\n","a".repeat(64))
    }
    fn send(a: &mut Access, action: &str) -> Result<(i32, Value), i32> {
        route(raw(action).as_bytes(), 51632, a, &signals())
    }
    #[test]
    fn approval_scope_and_revocation() {
        let mut a = Access::new();
        assert_eq!(send(&mut a, "POST /v1/pair"), Err(409));
        a.change("pair", "", None).unwrap();
        assert_eq!(send(&mut a, "POST /v1/pair").unwrap().0, 202);
        assert_eq!(send(&mut a, "POST /v1/pair"), Err(409));
        assert_eq!(send(&mut a, "GET /v1/status"), Err(401));
        assert!(a.change("allow", "wrong", None).is_err());
        let id = a.pending.as_ref().unwrap().0.id.to_string();
        a.change("allow", &id, None).unwrap();
        assert_eq!(send(&mut a, "GET /v1/status").unwrap().0, 200);
        assert_eq!(send(&mut a, "GET /v1/instances"), Err(403));
        assert_eq!(send(&mut a, "POST /v1/status"), Err(403));
        assert_eq!(send(&mut a, "GET /v1/status?query"), Err(404));
        assert!(!a.view(51632).to_string().contains(&"a".repeat(64)));
        a.change("revoke", &id, None).unwrap();
        assert_eq!(send(&mut a, "GET /v1/status"), Err(401));
    }
    #[test]
    fn event_route_requires_scope_and_keeps_request_details_private() {
        let mut a = Access::new();
        a.change("pair", "", None).unwrap();
        send(&mut a, "POST /v1/pair").unwrap();
        let id = a.pending.as_ref().unwrap().0.id.to_string();
        a.change("allow", &id, None).unwrap();
        assert_eq!(send(&mut a, "GET /v1/events"), Err(403));
        a.clients[0]
            .grants
            .feed
            .configure([Event::GameClosed].into());
        a.clients[0].grants.feed.push(Event::GameClosed);
        let packet = raw("GET /v1/events").replace("X-Delight-App: Example", "X-Delight-After: 1");
        assert_eq!(
            route(packet.as_bytes(), 51632, &mut a, &signals())
                .unwrap()
                .1["events"],
            json!([])
        );
        assert_eq!(
            route(
                packet.replace("After: 1", "After: -1").as_bytes(),
                51632,
                &mut a,
                &signals()
            ),
            Err(403)
        );
        assert_eq!(
            send(&mut a, "GET /v1/access").unwrap().1["events"],
            json!(["gameClosed"])
        );
        assert_eq!(send(&mut a, "GET /v1/private-example"), Err(404));
        let history = a.view(51632)["history"].to_string();
        for private in ["private-example", &"a".repeat(64), "gameClosed"] {
            assert!(!history.contains(private));
        }
        a.change("revoke", &id, None).unwrap();
        assert_eq!(send(&mut a, "GET /v1/events"), Err(401));
    }
    #[test]
    fn reject_browser_and_ambiguous_requests() {
        let mut a = Access::new();
        a.change("pair", "", None).unwrap();
        let base = raw("POST /v1/pair");
        for extra in [
            "Origin: null",
            "Sec-Fetch-Site: same-origin",
            "Host: 127.0.0.1:51632",
            "Authorization: Bearer bad",
            "Transfer-Encoding: chunked",
            "Content-Length: 9",
            "X-Forwarded-For: localhost",
        ] {
            let packet = format!("{}{}\r\n\r\n", &base[..base.len() - 2], extra);
            assert_eq!(
                route(packet.as_bytes(), 51632, &mut a, &signals()),
                Err(403)
            );
        }
        for invalid in [
            base.replace("127.0.0.1", "localhost"),
            base.replace("51632", "51633"),
            base.replace("Example", "bad/name"),
            base.clone() + "payload",
            base.replace(&"a".repeat(64), "short"),
        ] {
            assert!(route(invalid.as_bytes(), 51632, &mut a, &signals()).is_err());
        }
        assert!(a.pending.is_none());
    }
    #[test]
    fn expiry_and_decline_invalidate_approvals() {
        let mut a = Access::new();
        for mode in ["deny", "timeout", "allow"] {
            a.change("pair", "", None).unwrap();
            send(&mut a, "POST /v1/pair").unwrap();
            let id = a.pending.as_ref().unwrap().0.id.to_string();
            if mode == "timeout" {
                a.window = Some(Instant::now())
            } else {
                a.change(mode, &id, Some(json!({"instances":[]}))).unwrap();
            }
            assert!(a.change("allow", &id, None).is_err());
            assert_eq!(send(&mut a, "GET /v1/instances").is_ok(), mode == "allow");
        }
        a.expires = Instant::now();
        assert_eq!(send(&mut a, "GET /v1/status"), Err(403));
        assert!(a.clients.is_empty());
    }
    #[tokio::test(flavor = "current_thread")]
    async fn real_loopback_client() {
        let listener = std::net::TcpListener::bind(("127.0.0.1", 0)).unwrap();
        listener.set_nonblocking(true).unwrap();
        let port = listener.local_addr().unwrap().port();
        let state = Arc::new(Mutex::new(Access::new()));
        state.lock().unwrap().change("pair", "", None).unwrap();
        let (stop, rx) = oneshot::channel();
        let job = tokio::spawn(serve(listener, port, state.clone(), signals(), rx));
        let client = reqwest::Client::builder()
            .no_proxy()
            .timeout(Duration::from_secs(3))
            .build()
            .unwrap();
        let url = format!("http://127.0.0.1:{port}/v1");
        let token = "a".repeat(64);
        let r = client
            .post(format!("{url}/pair"))
            .header("X-Delight-App", "Test app")
            .bearer_auth(&token)
            .send()
            .await
            .unwrap();
        assert_eq!(r.status(), 202);
        assert!(!r.headers().contains_key("access-control-allow-origin"));
        let id = state
            .lock()
            .unwrap()
            .pending
            .as_ref()
            .unwrap()
            .0
            .id
            .to_string();
        state.lock().unwrap().change("allow", &id, None).unwrap();
        let r = client
            .get(format!("{url}/status"))
            .bearer_auth(&token)
            .send()
            .await
            .unwrap();
        assert_eq!(r.status(), 200);
        assert_eq!(r.json::<Value>().await.unwrap()["gameRunning"], false);
        drop(stop);
        job.await.unwrap();
        assert!(TcpStream::connect(("127.0.0.1", port)).await.is_err());
    }

    #[test]
    fn account_switch_closes_session() {
        let (stop, mut rx) = oneshot::channel();
        let state = Arc::new(Mutex::new(Access::new()));
        *ACTIVE.lock().unwrap() = Some(Server {
            owner: "first".into(),
            port: 1,
            state: state.clone(),
            stop,
        });
        account_changing(Some("first"));
        assert!(ACTIVE.lock().unwrap().is_some());
        account_changing(Some("second"));
        assert!(ACTIVE.lock().unwrap().is_none());
        assert!(matches!(
            rx.try_recv(),
            Err(oneshot::error::TryRecvError::Closed)
        ));
        assert!(!state.lock().unwrap().refresh());
    }
    #[tokio::test(flavor = "current_thread")]
    #[ignore = "requires Node.js 18+"]
    async fn node_example() {
        let listener = std::net::TcpListener::bind(("127.0.0.1", 0)).unwrap();
        listener.set_nonblocking(true).unwrap();
        let port = listener.local_addr().unwrap().port();
        let state = Arc::new(Mutex::new(Access::new()));
        state.lock().unwrap().change("pair", "", None).unwrap();
        let (stop, rx) = oneshot::channel();
        let job = tokio::spawn(serve(listener, port, state.clone(), signals(), rx));
        let sample = include_str!("../../src/components/developer-example.mjs")
            .replace("PORT_NUMBER", &port.to_string());
        let node = tokio::task::spawn_blocking(move || {
            std::process::Command::new("node")
                .args(["--input-type=module", "-e", &sample])
                .output()
                .unwrap()
        });
        let check = async {
            loop {
                if let Some((c, code)) = state.lock().unwrap().pending.as_ref() {
                    break (c.id.to_string(), code.clone());
                }
                tokio::time::sleep(Duration::from_millis(50)).await;
            }
        };
        let (id, code) = tokio::time::timeout(Duration::from_secs(8), check)
            .await
            .unwrap();
        state.lock().unwrap().change("allow", &id, None).unwrap();
        let output = node.await.unwrap();
        assert!(output.status.success());
        let stdout = String::from_utf8(output.stdout).unwrap();
        assert!(stdout.contains(&code) && stdout.contains("gameRunning"));
        drop(stop);
        job.await.unwrap();
    }
}
