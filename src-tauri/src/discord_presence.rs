//! One Discord session for built-in labels and explicitly approved automation text.
use serde_json::{json, Value};
use std::{
    io::{self, Error},
    time::{Duration, SystemTime, UNIX_EPOCH},
};
use tokio::{
    io::{AsyncRead, AsyncReadExt, AsyncWrite, AsyncWriteExt},
    sync::watch,
    time::{sleep, timeout, Instant},
};

const APP: &str = "1582505452883939460";
const WAIT: Duration = Duration::from_secs(3);
fn now() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_secs()
}

struct Override {
    player: String,
    rule: String,
    details: String,
    id: String,
    acknowledged: watch::Sender<bool>,
}

#[derive(Default)]
struct Activity {
    custom: Option<Override>,
    enabled: bool,
    orefall: bool,
    launcher_start: u64,
    game: Option<(String, &'static str, u64)>,
}
impl Activity {
    fn active(&self) -> bool {
        self.enabled || self.custom.is_some()
    }
    fn payload(&self) -> Value {
        if let Some(custom) = &self.custom {
            return json!({"details":custom.details,"type":0});
        }
        if !self.enabled {
            return Value::Null;
        }
        let (details, start) = match &self.game {
            Some((_, label, start)) => (*label, *start),
            None if self.orefall => ("Playing Orefall", self.launcher_start),
            None => ("In the Launcher", self.launcher_start),
        };
        let mut data = json!({"type":0,"details":details,"timestamps":{"start":start},
   "assets":{"large_image":"delight","large_text":"Delight Client"},
   "buttons":[{"label":"Download Delight","url":"https://delightproductions.org/projects/delight-launcher/"}]});
        if let Some((v, _, _)) = &self.game {
            if v.len() <= 16
                && (2..=3).contains(&v.split('.').count())
                && v.split('.')
                    .all(|n| (1..=3).contains(&n.len()) && n.bytes().all(|b| b.is_ascii_digit()))
            {
                data["state"] = json!(format!("Minecraft {v}"));
            }
        }
        data
    }
}
pub struct Presence(watch::Sender<Activity>);
impl Default for Presence {
    fn default() -> Self {
        let (tx, rx) = watch::channel(Activity::default());
        tauri::async_runtime::spawn(worker(rx));
        Self(tx)
    }
}
#[tauri::command]
pub fn configure_discord_presence(state: tauri::State<'_, Presence>, enabled: bool, orefall: bool, player: Option<String>) {
    state.0.send_if_modified(|a| {
        let changed = a.custom.as_ref().is_some_and(|c| {
            player.as_deref().and_then(|id| uuid::Uuid::parse_str(id).ok())
                .is_none_or(|id| id.to_string() != c.player)
        });
        if changed { a.custom = None; }
        if !changed && (a.enabled, a.orefall) == (enabled, orefall) {
            return false;
        }
        a.enabled = enabled;
        a.orefall = orefall;
        a.launcher_start = now();
        true
    });
}
pub struct Game<'a>(&'a watch::Sender<Activity>);
impl Presence {
    pub(crate) fn clear_custom(&self, player: &str, rule: Option<&str>) {
        self.0.send_if_modified(|a| {
            if a.custom.as_ref().is_some_and(|c| c.player == player && rule.is_none_or(|id| c.rule == id)) {
                a.custom = None;
                return true;
            }
            false
        });
    }

    #[cfg(windows)]
    pub(crate) async fn set_custom(&self, player: &str, rule: &str, details: &str) -> Result<String, String> {
        let (acknowledged, mut ack) = watch::channel(false);
        let id = uuid::Uuid::new_v4().to_string();
        self.0.send_modify(|a| a.custom = Some(Override {
            player: player.into(), rule: rule.into(), details: details.into(), id: id.clone(), acknowledged,
        }));
        if timeout(Duration::from_secs(7), ack.wait_for(|sent| *sent)).await.is_ok_and(|result| result.is_ok()) {
            return Ok("Discord presence set".into());
        }
        // A failed request must not publish later on a reconnect.
        self.0.send_if_modified(|a| {
            if a.custom.as_ref().is_some_and(|c| c.id == id) {
                a.custom = None;
                return true;
            }
            false
        });
        Err("Discord did not confirm the activity. Check Discord Desktop.".into())
    }

    pub fn launch(&self, version: &str) -> Game<'_> {
        self.0
            .send_modify(|a| a.game = Some((version.into(), "Launching Minecraft", now())));
        Game(&self.0)
    }
}
impl Game<'_> {
    pub fn ready(&self) {
        self.0.send_if_modified(|a| {
            if let Some((_, label, _)) = &mut a.game {
                if *label == "Launching Minecraft" {
                    *label = "Playing Minecraft";
                    return true;
                }
            }
            false
        });
    }
    pub fn mode(&self, label: &'static str) {
        self.0.send_if_modified(|a| {
            let Some((_, current, _)) = &mut a.game else {
                return false;
            };
            if *current == label {
                return false;
            }
            *current = label;
            true
        });
    }
    pub fn log(&self, line: &str) {
        let Some((prefix, message)) = line.split_once("]: ") else {
            return;
        };
        if !prefix.ends_with("[Render thread/INFO")
            && !prefix.ends_with("[Client thread/INFO")
            && !prefix.ends_with("[Server thread/INFO")
        {
            return;
        }
        if message.starts_with("Starting integrated minecraft server version ") {
            self.mode("Playing Singleplayer")
        } else if message.starts_with("Connecting to ") {
            self.mode("Playing Multiplayer")
        } else if message == "Stopping server"
            || message.starts_with("Disconnected from ")
            || message.starts_with("Failed to connect to ")
            || message.starts_with("Lost connection: ")
            || message.starts_with("Client disconnected with reason: ")
        {
            self.mode("Playing Minecraft")
        }
    }
}
impl Drop for Game<'_> {
    fn drop(&mut self) {
        self.0.send_modify(|a| {
            a.game = None;
            a.launcher_start = now()
        });
    }
}

async fn send(w: &mut (impl AsyncWrite + Unpin), op: u32, data: Value) -> io::Result<()> {
    let bytes = serde_json::to_vec(&data)?;
    timeout(WAIT, async {
        w.write_u32_le(op).await?;
        w.write_u32_le(bytes.len() as u32).await?;
        w.write_all(&bytes).await
    })
    .await?
}
async fn frame(r: &mut (impl AsyncRead + Unpin)) -> io::Result<(u32, Value)> {
    let op = r.read_u32_le().await?;
    let size = r.read_u32_le().await?;
    if size > 65536 || !matches!(op, 1 | 3 | 4) {
        return Err(Error::other("Invalid Discord frame"));
    }
    let mut bytes = vec![0; size as usize];
    r.read_exact(&mut bytes).await?;
    Ok((op, serde_json::from_slice(&bytes)?))
}
pub(crate) async fn handshake(stream: &mut (impl AsyncRead + AsyncWrite + Unpin)) -> io::Result<Value> {
    send(stream, 0, json!({"v":1,"client_id":APP})).await?;
    let (op, hello) = timeout(WAIT, frame(stream)).await??;
    if op != 1 || hello["evt"] != "READY" {
        return Err(Error::other("Discord unavailable"));
    }
    Ok(hello)
}

async fn session(
    stream: impl AsyncRead + AsyncWrite + Unpin,
    rx: &mut watch::Receiver<Activity>,
) -> io::Result<()> {
    let mut stream = stream;
    handshake(&mut stream).await?;
    let (mut r, mut w) = tokio::io::split(stream);
    let mut next = Instant::now();
    let mut dirty = true;
    let mut previous_custom: Option<String> = None;
    loop {
        // Keep partial reads alive when an activity change wins the select.
        let incoming = frame(&mut r);
        tokio::pin!(incoming);
        loop {
            tokio::select! {
             result=&mut incoming=>{
              match result?{
               (3,v)=>send(&mut w,4,v).await?,
               (1,v) if v["cmd"]=="SET_ACTIVITY" && v["evt"]!="ERROR"=>{
                   if let Some(custom) = &rx.borrow().custom {
                       if v["nonce"].as_str() == Some(custom.id.as_str()) {
                           custom.acknowledged.send_replace(true);
                       }
                   }
               }
               (_,v) if v["evt"]=="ERROR"=>return Err(Error::other("Discord rejected activity")),
               _=>{}
              }
              break
             }
             change=rx.changed()=>{
              if change.is_err(){return Ok(())}
              let state = rx.borrow();
              let custom = state.custom.as_ref().map(|c| c.id.as_str());
              dirty = custom.is_none() || custom != previous_custom.as_deref();
              if !state.active() || (custom.is_none() && previous_custom.is_some()) { next=Instant::now() }
             }
             _=tokio::time::sleep_until(next),if dirty=>{
              let activity = {
                  let state = rx.borrow_and_update();
                  previous_custom = state.custom.as_ref().map(|c| c.id.clone());
                  state.payload()
              };
              let nonce = previous_custom.clone().unwrap_or_else(|| uuid::Uuid::new_v4().to_string());
              let clear=activity.is_null();
              send(&mut w,1,json!({"cmd":"SET_ACTIVITY","args":{"pid":std::process::id(),"activity":activity},"nonce":nonce})).await?;
              if clear{return Ok(())}
              dirty=false;next=Instant::now()+Duration::from_secs(5);
             }
            }
        }
    }
}
#[cfg(windows)]
async fn connect() -> io::Result<tokio::net::windows::named_pipe::NamedPipeClient> {
    for n in 0..10 {
        if let Ok(pipe) = tokio::net::windows::named_pipe::ClientOptions::new()
            .open(format!(r"\\.\pipe\discord-ipc-{n}"))
        {
            return Ok(pipe);
        }
    }
    Err(Error::other("Discord unavailable"))
}
#[cfg(unix)]
async fn connect() -> io::Result<tokio::net::UnixStream> {
    let dirs = ["XDG_RUNTIME_DIR", "TMPDIR", "TMP", "TEMP"]
        .into_iter()
        .filter_map(std::env::var_os)
        .map(std::path::PathBuf::from)
        .chain([std::path::PathBuf::from("/tmp")]);
    for dir in dirs.filter(|p| p.is_absolute()) {
        for n in 0..10 {
            if let Ok(socket) =
                tokio::net::UnixStream::connect(dir.join(format!("discord-ipc-{n}"))).await
            {
                return Ok(socket);
            }
        }
    }
    Err(Error::other("Discord unavailable"))
}
async fn worker(mut rx: watch::Receiver<Activity>) {
    let mut delay = 2;
    while rx.wait_for(|a| a.active()).await.is_ok() {
        if let Ok(Ok(stream)) = timeout(WAIT, connect()).await {
            if !rx.borrow().active() {
                continue;
            }
            if session(stream, &mut rx).await.is_ok() {
                delay = 2;
                continue;
            }
        }
        tokio::select! {
         _=sleep(Duration::from_secs(delay))=>delay=(delay*2).min(30),
         _=rx.wait_for(|a|!a.active())=>delay=2,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[cfg(windows)]
    #[tokio::test(flavor = "current_thread")]
    async fn reviewed_status_wins_until_the_owning_routine_is_cleared() {
        let (tx, mut rx) = watch::channel(Activity { enabled: true, ..Default::default() });
        let state = Presence(tx);
        let (client, mut server) = tokio::io::duplex(4096);
        let task = tokio::spawn(async move { session(client, &mut rx).await });
        let set = state.set_custom("profile", "rule", "Building a world");
        let desktop = async {
            assert_eq!(server.read_u32_le().await.unwrap(), 0);
            let mut buf = vec![0; server.read_u32_le().await.unwrap() as usize];
            server.read_exact(&mut buf).await.unwrap();
            send(&mut server, 1, json!({"evt":"READY"})).await.unwrap();
            let (_, msg) = frame(&mut server).await.unwrap();
            assert_eq!(msg["args"]["activity"]["details"], "Building a world");
            send(&mut server, 1, json!({"cmd":"SET_ACTIVITY","nonce":msg["nonce"]})).await.unwrap();
        };
        let (result, _) = tokio::join!(set, desktop);
        assert!(result.is_ok());
        let game = state.launch("26.4");
        game.ready();
        state.clear_custom("other", None);
        state.clear_custom("profile", Some("other"));
        assert_eq!(state.0.borrow().payload()["details"], "Building a world");
        state.clear_custom("profile", Some("rule"));
        let (_, msg) = timeout(WAIT, frame(&mut server)).await.unwrap().unwrap();
        assert_eq!(msg["args"]["activity"]["details"], "Playing Minecraft");
        state.0.send_modify(|a| a.enabled = false);
        assert!(frame(&mut server).await.unwrap().1["args"]["activity"].is_null());
        task.await.unwrap().unwrap();
    }
    #[test]
    fn game_overrides_launcher_and_filters_private_data() {
        let (tx, rx) = watch::channel(Activity::default());
        let state = Presence(tx);
        assert!(rx.borrow().payload().is_null());
        state.0.send_modify(|a| {
            a.enabled = true;
            a.orefall = true
        });
        let game = state.launch("1.21.11");
        assert_eq!(rx.borrow().payload()["state"], "Minecraft 1.21.11");
        game.ready();
        game.log("[19:20:12] [Render thread/INFO]: [CHAT] Connecting to private.example");
        assert_eq!(rx.borrow().payload()["details"], "Playing Minecraft");
        game.log("[19:20:12] [Render thread/INFO]: Connecting to private.example, 25565");
        let data = rx.borrow().payload();
        assert_eq!(data["details"], "Playing Multiplayer");
        assert!(!data.to_string().contains("private.example"));
        game.log(
            "[19:20:13] [Server thread/INFO]: Starting integrated minecraft server version 1.21.11",
        );
        game.ready();
        assert_eq!(rx.borrow().payload()["details"], "Playing Singleplayer");
        game.log("[19:20:14] [Server thread/INFO]: Stopping server");
        assert_eq!(rx.borrow().payload()["details"], "Playing Minecraft");
        drop(game);
        assert_eq!(rx.borrow().payload()["details"], "Playing Orefall");
        let _game = state.launch("private pack");
        assert!(rx.borrow().payload()["state"].is_null());
    }
    #[tokio::test(flavor = "current_thread")]
    async fn desktop_handshake_ping_and_opt_out() {
        let (tx, mut rx) = watch::channel(Activity {
            enabled: true,
            launcher_start: 42,
            ..Default::default()
        });
        let (client, mut server) = tokio::io::duplex(4096);
        let task = tokio::spawn(async move { session(client, &mut rx).await });
        timeout(Duration::from_secs(2),async {
   assert_eq!(server.read_u32_le().await.unwrap(),0);
   let mut buf=vec![0;server.read_u32_le().await.unwrap() as usize];
   server.read_exact(&mut buf).await.unwrap();
   assert_eq!(serde_json::from_slice::<Value>(&buf).unwrap(),json!({"client_id":APP,"v":1}));
   send(&mut server,1,json!({"evt":"READY"})).await.unwrap();
   let (_,msg)=frame(&mut server).await.unwrap();
   assert_eq!(msg["cmd"],"SET_ACTIVITY");
   let data=&msg["args"]["activity"];
   assert_eq!(data["assets"]["large_image"],"delight");
   assert_eq!(data["buttons"][0],json!({"label":"Download Delight","url":"https://delightproductions.org/projects/delight-launcher/"}));
   assert_eq!(data["timestamps"]["start"],42);
   send(&mut server,3,json!({"test":42})).await.unwrap();
   assert_eq!(frame(&mut server).await.unwrap(),(4,json!({"test":42})));
   tx.send_modify(|a|a.enabled=false);
   assert_eq!(frame(&mut server).await.unwrap().1["args"]["activity"],Value::Null);
   task.await.unwrap().unwrap();
  }).await.unwrap();
    }
}
