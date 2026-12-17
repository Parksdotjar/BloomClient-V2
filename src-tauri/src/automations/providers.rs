//! Closed provider adapters. No arbitrary URLs, credentials or remote commands in a routine.
use super::*;
use graph::{Kind::*, Node};
use reqwest::blocking::Client;
use sha2::{Digest, Sha256};
use std::io::{Read, Write};
use std::net::{TcpStream, ToSocketAddrs};

pub(super) fn external(k: Kind) -> bool {
    matches!(
        k,
        McpTool | DiscordStatus | DiscordClear | Weather | WeatherChanged | Spotify | ServerStatus
    )
}
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
struct Tool {
    port: u16,
    tool: String,
    args: Value,
}
fn tool(text: &str) -> R<Tool> {
    let t: Tool =
        serde_json::from_str(text).map_err(|_| "Enter a local port, MCP tool and JSON object.")?;
    if t.port < 1024
        || !t.args.is_object()
        || t.tool.is_empty()
        || t.tool.len() > 100
        || !t
            .tool
            .bytes()
            .all(|c| c.is_ascii_alphanumeric() || b"_-.".contains(&c))
    {
        return Err("Check the MCP port, tool name and arguments.".into());
    }
    Ok(t)
}
fn location(text: &str) -> R<(&str, &str, &str)> {
    let v = text.split(',').collect::<Vec<_>>();
    if v.len() != 3
        || !matches!(
            v[0],
            "Any change" | "Clear" | "Cloudy" | "Rain" | "Snow" | "Fog" | "Storm"
        )
        || !v[1].parse::<f64>().is_ok_and(|x| x.abs() <= 90.)
        || !v[2].parse::<f64>().is_ok_and(|x| x.abs() <= 180.)
    {
        return Err("Choose weather and enter latitude and longitude.".into());
    }
    Ok((v[0], v[1], v[2]))
}
pub(super) fn validate(r: &Routine, n: &Node) -> R<()> {
    match n.kind {
        McpTool => {
            tool(&n.text)?;
        }
        Weather | WeatherChanged => {
            location(&n.text)?;
        }
        ServerStatus => {
            if r.play_source(n)?.kind != ServerValue
                || !matches!(
                    n.text.as_str(),
                    "Summary" | "Players" | "Capacity" | "Online"
                )
            {
                return Err(
                    "Connect a saved Server through Instance and select a status field.".into(),
                );
            }
        }
        Spotify
            if !matches!(
                n.text.as_str(),
                "Current track" | "Artist" | "Play" | "Pause" | "Next" | "Previous"
            ) =>
        {
            return Err("Choose a Spotify action.".into())
        }
        DiscordStatus if !(2..=128).contains(&n.text.trim().len()) => {
            return Err("Enter 2–128 bytes of public Discord text.".into())
        }
        _ => {}
    }
    Ok(())
}
pub(super) fn grants(r: &Routine) -> Vec<u32> {
    r.nodes
        .iter()
        .filter(|n| external(n.kind))
        .map(|n| n.id)
        .collect()
}
pub(super) fn bind(r: &Routine) -> String {
    if grants(r).is_empty() {
        return String::new();
    }
    let mut hash = Sha256::new();
    for n in &r.nodes {
        hash.update(
            json!([
                n.id,
                n.kind,
                n.text,
                n.next,
                n.alt,
                n.third,
                n.fourth,
                n.instance_input,
                n.play_input,
                n.page_input,
                n.amount
            ])
            .to_string(),
        )
    }
    format!("|providers-v1:{:x}", hash.finalize())
}
fn client(local: bool) -> R<Client> {
    let mut b = Client::builder()
        .timeout(Duration::from_secs(10))
        .connect_timeout(Duration::from_secs(4))
        .redirect(reqwest::redirect::Policy::none());
    if local {
        b = b.no_proxy()
    }
    b.build()
        .map_err(|_| "Provider transport unavailable.".into())
}
fn clean(s: &str) -> String {
    s.chars().filter(|c| !c.is_control()).take(512).collect()
}
fn mcp_call(t: Tool, check: &dyn Fn() -> R<()>) -> R<String> {
    let client = client(true)?;
    let url = format!("http://127.0.0.1:{}/mcp", t.port);
    let mut session = None;
    let mut send = |body: Value| -> R<Value> {
        check()?;
        let mut req = client
            .post(&url)
            .header("Accept", "application/json, text/event-stream")
            .json(&body);
        if body["method"] != "initialize" {
            req = req.header("MCP-Protocol-Version", "2025-06-18");
        }
        if let Some(ref id) = session {
            req = req.header("Mcp-Session-Id", id)
        }
        let response = req
            .send()
            .and_then(|r| r.error_for_status())
            .map_err(|_| "MCP request failed. Check the local server and tool permissions.")?;
        if response.status().is_redirection() {
            return Err("MCP redirects are blocked.".into());
        }
        if body["method"] == "initialize" {
            session = response.headers().get("mcp-session-id").cloned()
        }
        if body.get("id").is_none() {
            return Ok(Value::Null);
        }
        let stream = response
            .headers()
            .get("content-type")
            .and_then(|v| v.to_str().ok())
            .is_some_and(|s| s.starts_with("text/event-stream"));
        let reader = std::io::BufReader::new(response.take(512 * 1024));
        let value: Value = if stream {
            use std::io::BufRead;
            reader
                .lines()
                .map_while(Result::ok)
                .filter_map(|line| {
                    serde_json::from_str::<Value>(line.strip_prefix("data:")?.trim()).ok()
                })
                .find(|v| v["id"] == body["id"])
                .ok_or("No matching MCP reply.")?
        } else {
            serde_json::from_reader(reader).map_err(|_| "Invalid MCP response.")?
        };
        if value["id"] != body["id"] || value["jsonrpc"] != "2.0" || value.get("error").is_some() {
            return Err("MCP rejected this request.".into());
        }
        Ok(value["result"].clone())
    };
    let init = send(
        json!({"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"Delight","version":env!("CARGO_PKG_VERSION")}}}),
    )?;
    if init["protocolVersion"] != "2025-06-18" || !init["capabilities"]["tools"].is_object() {
        return Err("This server does not offer the supported MCP tools protocol.".into());
    }
    send(json!({"jsonrpc":"2.0","method":"notifications/initialized"}))?;
    let result = send(
        json!({"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":t.tool,"arguments":t.args}}),
    )?;
    if result["isError"] == true {
        return Err("The MCP tool reported a failure.".into());
    }
    if let Some(text) = result["content"]
        .as_array()
        .and_then(|parts| parts.iter().find_map(|v| v["text"].as_str()))
    {
        return Ok(clean(text));
    }
    if !result["structuredContent"].is_null() {
        return Ok(clean(&result["structuredContent"].to_string()));
    }
    if result["content"].is_array() {
        return Ok("Tool completed.".into());
    }
    Err("Missing MCP tool result.".into())
}
fn weather(text: &str) -> R<(String, String)> {
    let (_, lat, lon) = location(text)?;
    let resp = client(false)?
        .get("https://api.open-meteo.com/v1/forecast")
        .query(&[
            ("latitude", lat),
            ("longitude", lon),
            ("current", "temperature_2m,weather_code"),
        ])
        .send()
        .and_then(|r| r.error_for_status())
        .map_err(|_| "Open-Meteo unavailable.")?;
    let data: Value =
        serde_json::from_reader(resp.take(65536)).map_err(|_| "Invalid weather data.")?;
    let code = data["current"]["weather_code"]
        .as_i64()
        .ok_or("Weather code unavailable.")?;
    let temp = data["current"]["temperature_2m"]
        .as_f64()
        .ok_or("Temperature unavailable.")?;
    let label = match code {
        0 | 1 => "Clear",
        2 | 3 => "Cloudy",
        45 | 48 => "Fog",
        71..=77 | 85 | 86 => "Snow",
        95..=99 => "Storm",
        51..=67 | 80..=82 => "Rain",
        _ => return Err("Unknown weather code.".into()),
    };
    Ok((label.into(), format!("{label} · {temp:.1} °C")))
}
fn var(mut x: u32, v: &mut Vec<u8>) {
    while x >= 128 {
        v.push(x as u8 | 128);
        x >>= 7
    }
    v.push(x as u8)
}
fn number(s: &mut impl Read) -> R<usize> {
    let mut n = 0usize;
    for i in 0..5 {
        let mut b = [0];
        s.read_exact(&mut b)
            .map_err(|_| "Incomplete server response.")?;
        n |= ((b[0] & 127) as usize) << (7 * i);
        if b[0] < 128 {
            return Ok(n);
        }
    }
    Err("Invalid status packet.".into())
}
fn ping(address: &str) -> R<(u64, u64)> {
    let parsed =
        url::Url::parse(&format!("http://{address}")).map_err(|_| "Invalid saved address.")?;
    let host = parsed
        .host_str()
        .ok_or("No server host.")?
        .trim_matches(['[', ']']);
    let port = if address.ends_with(":80") {
        80
    } else {
        parsed.port().unwrap_or(25565)
    };
    let addresses = (host, port)
        .to_socket_addrs()
        .map_err(|_| "Could not resolve the saved server.")?;
    let t = Duration::from_secs(3);
    let mut stream = addresses
        .take(3)
        .find_map(|a| TcpStream::connect_timeout(&a, t).ok())
        .ok_or("Server did not respond.")?;
    stream
        .set_read_timeout(Some(t))
        .map_err(|_| "Socket error.")?;
    stream
        .set_write_timeout(Some(t))
        .map_err(|_| "Socket error.")?;
    let mut hello = vec![0];
    var(u32::MAX, &mut hello);
    var(host.len() as u32, &mut hello);
    hello.extend(host.as_bytes());
    hello.extend(port.to_be_bytes());
    hello.push(1);
    let mut req = vec![];
    var(hello.len() as u32, &mut req);
    req.extend(hello);
    req.extend([1, 0]);
    stream
        .write_all(&req)
        .map_err(|_| "Unable to request server status.")?;
    let size = number(&mut stream)?;
    if size > 1024 * 1024 || number(&mut stream)? != 0 {
        return Err("Invalid server status packet.".into());
    }
    let len = number(&mut stream)?;
    if len > size {
        return Err("Invalid server status size.".into());
    }
    let data: Value = serde_json::from_reader(stream.take(len as u64))
        .map_err(|_| "Unreadable server status.")?;
    Ok((
        data["players"]["online"]
            .as_u64()
            .ok_or("Player count unavailable.")?,
        data["players"]["max"]
            .as_u64()
            .ok_or("Capacity unavailable.")?,
    ))
}
pub(super) fn address(r: &Routine, n: &Node) -> R<String> {
    let c = target(r.resolve(n)?.2)?;
    let source = r.play_source(n)?;
    crate::portal::automation_servers(&c)?
        .into_iter()
        .find(|(id, _, _)| id == &source.text)
        .map(|(_, _, address)| address)
        .ok_or("Saved server changed. Select it again.".into())
}

#[cfg(windows)]
async fn spotify(action: &str) -> R<String> {
    use windows::Media::Control::GlobalSystemMediaTransportControlsSessionManager as Manager;
    let err = |_| "Windows media controls unavailable.".to_string();
    let manager = Manager::RequestAsync().map_err(err)?.await.map_err(err)?;
    let session = manager
        .GetSessions()
        .map_err(err)?
        .into_iter()
        .find(|s| {
            s.SourceAppUserModelId().is_ok_and(|v| {
                let id = v.to_string().to_lowercase();
                id == "spotify"
                    || id == "spotify.exe"
                    || id.starts_with("spotifyab.spotifymusic_")
                    || id.ends_with("\\spotify.exe")
            })
        })
        .ok_or("Start playback in Spotify for Windows first.")?;
    let action_op = match action {
        "Play" => session.TryPlayAsync(),
        "Pause" => session.TryPauseAsync(),
        "Next" => session.TrySkipNextAsync(),
        "Previous" => session.TrySkipPreviousAsync(),
        _ => {
            let media = session
                .TryGetMediaPropertiesAsync()
                .map_err(err)?
                .await
                .map_err(err)?;
            let artist = media.Artist().map_err(err)?.to_string();
            let title = media.Title().map_err(err)?.to_string();
            let text = if action == "Artist" {
                artist
            } else if artist.is_empty() {
                title
            } else {
                format!("{title} · {artist}")
            };
            if text.trim().is_empty() {
                return Err("Spotify has no track information.".into());
            }
            return Ok(clean(&text));
        }
    };
    if !action_op.map_err(err)?.await.map_err(err)? {
        return Err("Spotify declined playback control.".into());
    }
    Ok(format!("Spotify · {action}"))
}
pub(super) fn execute(ctx: &actions::Context<'_>, n: &Node) -> R<String> {
    (ctx.check)()?;
    match n.kind {
        McpTool => mcp_call(tool(&n.text)?, ctx.check),
        Weather => Ok(weather(&n.text)?.1),
        ServerStatus => {
            let addr = address(ctx.rule, n)?;
            match ping(&addr) {
                Ok((online, max)) => Ok(match n.text.as_str() {
                    "Online" => "true".into(),
                    "Players" => online.to_string(),
                    "Capacity" => max.to_string(),
                    _ => format!("Online · {online}/{max} players"),
                }),
                Err(e) if n.text == "Online" && e == "Server did not respond." => {
                    Ok("false".into())
                }
                Err(e) => Err(e),
            }
        }
        #[cfg(windows)]
        Spotify => tauri::async_runtime::block_on(async {
            tokio::time::timeout(Duration::from_secs(8), spotify(&n.text))
                .await.map_err(|_| "Desktop provider timed out.")?
        }),
        #[cfg(windows)]
        DiscordStatus | DiscordClear => {
            let presence = ctx.app.state::<crate::discord_presence::Presence>();
            if n.kind == DiscordClear {
                presence.clear_custom(ctx.player, None);
                return Ok("Discord automation status cleared".into());
            }
            let result = tauri::async_runtime::block_on(
                presence.set_custom(ctx.player, &ctx.rule.id, &n.text)
            );
            if let Err(error) = (ctx.check)() {
                presence.clear_custom(ctx.player, Some(&ctx.rule.id));
                return Err(error);
            }
            result
        }
        _ => Err("This desktop integration requires Windows.".into()),
    }
}
#[derive(Default)]
struct Forecast {
    checked: u64,
    condition: String,
}
static FORECASTS: std::sync::OnceLock<Mutex<std::collections::HashMap<String, Forecast>>> =
    std::sync::OnceLock::new();
pub(super) fn poll(app: &tauri::AppHandle, player: &str) -> R<()> {
    let dir = home(player, false)?;
    let db = Store::read_library(&dir, false)?;
    if db.paused {
        return Ok(());
    }
    let epoch = EPOCH.load(Ordering::Acquire);
    for rule in db
        .rules
        .iter()
        .filter(|r| r.enabled && r.nodes[0].kind == WeatherChanged)
    {
        let text = &rule.nodes[0].text;
        let cache = FORECASTS.get_or_init(Default::default);
        let key = format!("{player}:{}:{}", rule.id, rule.revision);
        {
            let mut map = cache.lock().map_err(|_| "Weather cache unavailable.")?;
            map.retain(|_, v| now().saturating_sub(v.checked) < 86400000);
            let record = map.entry(key.clone()).or_default();
            if now().saturating_sub(record.checked) < 900000 {
                continue;
            }
            record.checked = now();
        }
        guard(player, &dir, epoch)?;
        if db.bindings.get(&rule.id) != Some(&fingerprint(&scope(&rule.instance)?, rule)?) {
            continue;
        }
        let Ok((condition, summary)) = weather(text) else {
            notice(app, "Open-Meteo unavailable. Retrying in 15 minutes.", true);
            continue;
        };
        guard(player, &dir, epoch)?;
        let old = std::mem::replace(
            &mut cache
                .lock()
                .map_err(|_| "Weather cache unavailable.")?
                .entry(key)
                .or_default()
                .condition,
            condition.clone(),
        );
        let wanted = location(text)?.0;
        if !old.is_empty() && old != condition && (wanted == "Any change" || wanted == condition) {
            let mut event = Event::new(WeatherChanged, rule.instance.clone());
            event.id = format!("{}:{}", rule.id, rule.revision);
            event.value = summary;
            // A fresh occurrence gets a distinct receipt. Only the approved watcher is eligible.
            event.id.push_str(&format!(":{}", uid()));
            dispatch(app, player.to_string(), event);
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::net::TcpListener;
    #[test]
    fn saved_java_server_protocol() {
        let listener = TcpListener::bind(("127.0.0.1", 0)).unwrap();
        let address = listener.local_addr().unwrap();
        let worker = std::thread::spawn(move || {
            let (mut client, _) = listener.accept().unwrap();
            let len = number(&mut client).unwrap();
            let mut request = vec![0; len + 2];
            client.read_exact(&mut request).unwrap();
            assert_eq!(&request[len - 1..], &[1, 1, 0]);
            let data = br#"{"players":{"online":7,"max":42}}"#;
            let mut packet = vec![0];
            var(data.len() as u32, &mut packet);
            packet.extend(data);
            let mut bytes = vec![];
            var(packet.len() as u32, &mut bytes);
            bytes.extend(packet);
            client.write_all(&bytes).unwrap();
        });
        assert_eq!(ping(&address.to_string()).unwrap(), (7, 42));
        worker.join().unwrap()
    }
    #[test]
    fn mcp_session_and_permissions() {
        use std::io::BufRead;
        let listener = TcpListener::bind(("127.0.0.1", 0)).unwrap();
        let port = listener.local_addr().unwrap().port();
        let worker = std::thread::spawn(move || {
            for i in 0..3 {
                let (mut stream, _) = listener.accept().unwrap();
                let mut reader = std::io::BufReader::new(&stream);
                let mut header = String::new();
                while !header.ends_with("\r\n\r\n") {
                    assert!(reader.read_line(&mut header).unwrap() > 0)
                }
                let header = header.to_ascii_lowercase();
                let size = header
                    .lines()
                    .find_map(|l| l.strip_prefix("content-length: "))
                    .unwrap()
                    .parse::<usize>()
                    .unwrap();
                let mut data = vec![0; size];
                reader.read_exact(&mut data).unwrap();
                let body: Value = serde_json::from_slice(&data).unwrap();
                if i > 0 {
                    assert!(header.contains("mcp-session-id: abc"))
                }
                let (status,content)=match i{
 0=>("200 OK",json!({"id":1,"jsonrpc":"2.0","result":{"capabilities":{"tools":{}},"protocolVersion":"2025-06-18"}}).to_string()),
 1=>{assert_eq!(body["method"],"notifications/initialized");("202 Accepted",String::new())},
 _=>{assert_eq!(body["params"],json!({"name":"sample","arguments":{"id":7}}));("200 OK",json!({"id":2,"jsonrpc":"2.0","result":{"content":[{"text":"success"}]}}).to_string())}
 };
                write!(stream,"HTTP/1.1 {status}\r\nContent-Type: application/json\r\nMcp-Session-Id: abc\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{content}",content.len()).unwrap();
            }
        });
        let text = json!({"port":port,"tool":"sample","args":{"id":7}}).to_string();
        assert_eq!(
            mcp_call(tool(&text).unwrap(), &|| Ok(())).unwrap(),
            "success"
        );
        worker.join().unwrap();
        assert!(tool(r#"{"port":443,"tool":"x","args":{}}"#).is_err());
        assert!(
            tool(r#"{"port":3000,"tool":"x","args":{},"url":"https://example.invalid"}"#).is_err()
        );
    }
    #[test]
    #[ignore]
    fn weather_read() {
        assert!(weather("Any change,52.52,13.41").is_ok())
    }
    #[cfg(windows)]
    #[test]
    #[ignore]
    fn desktop_readonly() {
        tauri::async_runtime::block_on(async {
            println!(
                "Spotify media read available: {}",
                tokio::time::timeout(Duration::from_secs(6), spotify("Current track"))
                    .await
                    .is_ok_and(|v| v.is_ok())
            );
            let mut pipe = (0..10)
                .find_map(|i| {
                    tokio::net::windows::named_pipe::ClientOptions::new()
                        .open(format!(r"\\.\pipe\discord-ipc-{i}"))
                        .ok()
                })
                .expect("Discord unavailable");
            let reply = crate::discord_presence::handshake(&mut pipe).await.unwrap();
            assert_eq!(reply["evt"], "READY")
        });
    }
}
