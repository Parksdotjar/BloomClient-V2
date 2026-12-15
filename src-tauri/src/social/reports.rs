use super::*;
use serde_json::{json, Value};

#[derive(serde::Deserialize, serde::Serialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
pub struct Submission {
    request_id: Uuid,
    consent: bool,
    #[serde(default, skip_serializing)]
    share_diagnostics: bool,
    #[serde(skip_serializing_if = "Option::is_none")]
    system: Option<ReportSystem>,
    category: String,
    area: String,
    description: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    action: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    frequency: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    steps: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    expected: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    game_version: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    loader: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    theme: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    performance_mode: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    recent: Option<Vec<String>>,
    #[serde(skip_serializing_if = "Option::is_none")]
    log_summary: Option<LogSummary>,
    #[serde(skip_serializing_if = "Option::is_none")]
    screenshot: Option<Screenshot>,
}

#[derive(serde::Deserialize, serde::Serialize)]
#[serde(deny_unknown_fields)]
struct LogSummary {
    warnings: u32, errors: u32, crashes: u32, memory: u32, network: u32, graphics: u32, mods: u32,
}

#[derive(serde::Deserialize, serde::Serialize)]
#[serde(deny_unknown_fields)]
struct Screenshot {
    width: u32, height: u32, pixels: String,
}

fn reply(status: &str) -> Value {
    json!({"status":status,"platform":std::env::consts::OS,"clientVersion":env!("CARGO_PKG_VERSION")})
}

fn report_response(response: reqwest::blocking::Response) -> Result<Value, String> {
    match response.status().as_u16() {
        200 | 201 => {
            #[derive(Deserialize)]
            #[serde(rename_all = "camelCase")]
            struct Receipt {
                report_id: Uuid,
                received_at: u64,
            }
            let receipt: Receipt = crate::bounded_blocking_json(response, 4096)?;
            Ok(
                json!({"status":"sent","reportId":receipt.report_id,"receivedAt":receipt.received_at}),
            )
        }
        401 | 403 => Ok(reply("signed_out")),
        404 | 503 => Ok(reply("unavailable")),
        400 | 409 | 413 | 415 => Ok(reply("invalid")),
        429 => {
            let seconds = response
                .headers()
                .get("retry-after")
                .and_then(|h| h.to_str().ok())
                .and_then(|s| s.parse::<u32>().ok())
                .unwrap_or(60);
            Ok(json!({"status":"limited","retryAfter":seconds.clamp(1,3600)}))
        }
        _ => Ok(reply("offline")),
    }
}

fn report_body(mut report: Submission) -> Result<Value, String> {
    if !report.consent {
        return Err("consent required".into());
    }
    let share = report.share_diagnostics;
    if !share {
        report.system = None;
        report.game_version = None;
        report.loader = None;
        report.theme = None;
        report.performance_mode = None;
        report.recent = None;
        report.log_summary = None;
    }
    let mut body = serde_json::to_value(report).map_err(|_| "invalid")?;
    if share {
        body["platform"] = json!(std::env::consts::OS);
        body["clientVersion"] = json!(env!("CARGO_PKG_VERSION"));
    }
    Ok(body)
}

fn run(player: String, report: Option<Submission>) -> Result<Value, String> {
    if active_profile().as_ref() != Some(&player) || selected_player().as_ref() != Some(&player) {
        return Ok(reply("signed_out"));
    }
    let client = http_client()?;
    let base = social_endpoint()
        .strip_suffix("/social")
        .ok_or("invalid endpoint")?;
    let Some(report) = report else {
        if !load_tokens().is_some_and(|t| t.refresh_expires_at > timestamp()) {
            return Ok(reply("signed_out"));
        }
        let response = client
            .get(format!("{base}/capabilities"))
            .header(reqwest::header::USER_AGENT, "Delight-Reports")
            .timeout(Duration::from_secs(6))
            .send()
            .map_err(|_| "offline")?;
        if !response.status().is_success() {
            return Ok(reply("offline"));
        }
        let capabilities: Value = crate::bounded_blocking_json(response, 16384)?;
        return Ok(reply(if capabilities["capabilities"]["reports"] == true {
            "ready"
        } else {
            "unavailable"
        }));
    };
    let Ok(body) = report_body(report) else {
        return Ok(reply("invalid"));
    };
    if body.to_string().len() > 280 * 1024 {
        return Ok(reply("invalid"));
    }
    let name = profile_secret("tokens");
    let Ok(tokens) = current_tokens() else {
        return Ok(reply("signed_out"));
    };
    let response = authenticated_response(
        tokens,
        |current| {
            if selected_player().as_ref() != Some(&player)
                || !load_tokens().is_some_and(|saved| saved.access_token == current.access_token)
            {
                return Err("account changed".into());
            }
            client
                .post(format!("{base}/reports"))
                .header(reqwest::header::USER_AGENT, "Delight-Reports")
                .header("x-delight-report", "3")
                .bearer_auth(&current.access_token)
                .json(&body)
                .send()
                .map_err(|_| "offline".into())
        },
        |old| refresh_rejected_tokens(&name, old),
    )?;
    report_response(response)
}

// A missing report only checks availability. Never send draft fields on open.
#[tauri::command]
pub async fn launcher_report(player: String, report: Option<Submission>) -> Value {
    let Ok(player) = Uuid::parse_str(&player) else {
        return reply("signed_out");
    };
    #[cfg(windows)]
    if crate::account_purge::pending() {
        return reply("signed_out");
    }
    player_task(move || run(player.to_string(), report))
        .await
        .ok()
        .and_then(Result::ok)
        .unwrap_or_else(|| reply("offline"))
}

#[derive(serde::Deserialize, serde::Serialize)]
#[serde(tag = "action", rename_all = "camelCase", rename_all_fields = "camelCase", deny_unknown_fields)]
pub enum PersonalRequest {
    Alerts,
    MarkRead { through: u64 },
    List { #[serde(skip_serializing_if = "Option::is_none")] cursor: Option<Uuid> },
    Updates { #[serde(skip_serializing_if = "Option::is_none")] cursor: Option<Uuid> },
    Seen { report_id: Uuid, revision: u64 },
    Worked { report_id: Uuid, revision: u64 },
    Broken { report_id: Uuid, revision: u64 },
    RemoveAttachments { report_id: Uuid, revision: u64 },
    Delete { report_id: Uuid, revision: u64 },
}

fn personal_request(player: String, request: PersonalRequest) -> Result<Value, String> {
    let selected = || active_profile().as_ref() == Some(&player) && selected_player().as_ref() == Some(&player);
    if !selected() || !load_tokens().is_some_and(|t| t.refresh_expires_at > timestamp()) {
        return Ok(json!({"status":"signed_out"}));
    }
    let name = profile_secret("tokens");
    let Ok(tokens) = current_tokens() else { return Ok(json!({"status":"signed_out"})); };
    let client = http_client()?;
    let base = social_endpoint().strip_suffix("/social").ok_or("invalid endpoint")?;
    let response = authenticated_response(tokens, |current| {
        if !selected() || !load_tokens().is_some_and(|t| t.access_token == current.access_token) {
            return Err("account changed".into());
        }
        client.post(format!("{base}/reports/mine"))
            .header(reqwest::header::USER_AGENT,"Delight-Reports")
            .timeout(Duration::from_secs(10))
            .bearer_auth(&current.access_token)
            .json(&request).send().map_err(|_| "offline".into())
    }, |old| refresh_rejected_tokens(&name, old))?;
    if !selected() { return Err("account changed".into()); }
    let status = match response.status().as_u16() {
        200 => {
            let data: Value = crate::bounded_blocking_json(response, 320 * 1024)?;
            return Ok(json!({"status":"ready","data":data}));
        }
        401 | 403 => "signed_out",
        404 | 409 => "changed",
        429 => "limited",
        _ => "unavailable",
    };
    Ok(json!({"status":status}))
}

#[tauri::command]
pub async fn my_reports(player: String, request: PersonalRequest) -> Value {
    let Ok(player) = Uuid::parse_str(&player) else { return json!({"status":"signed_out"}); };
    #[cfg(windows)]
    if crate::account_purge::pending() { return json!({"status":"signed_out"}); }
    player_task(move || personal_request(player.to_string(), request))
        .await.ok().and_then(Result::ok).unwrap_or_else(||json!({"status":"offline"}))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn report_diagnostics_require_separate_opt_in() {
        let base = json!({
            "requestId": Uuid::new_v4(), "consent": true, "category": "bug",
            "area": "home", "description": "Example"
        });
        let mut draft = base.clone();
        draft["system"] = json!({"cpu":"Example","ramGiB":16});
        draft["gameVersion"] = json!("1.21");
        draft["theme"] = json!("light");
        draft["performanceMode"] = json!("standard");
        draft["loader"] = json!("Fabric");
        draft["recent"] = json!(["home"]);
        draft["logSummary"] = json!({"warnings":1,"errors":0,"crashes":0,"memory":0,"network":0,"graphics":0,"mods":0});
        let build = |draft: &Value| report_body(serde_json::from_value(draft.clone()).unwrap());
        assert_eq!(build(&draft).unwrap(), base);
        draft["shareDiagnostics"] = json!(false);
        assert_eq!(build(&draft).unwrap(), base);
        draft["shareDiagnostics"] = json!(true);
        let body = build(&draft).unwrap();
        assert_eq!(body["system"]["ramGiB"], 16);
        assert_eq!(body["platform"], std::env::consts::OS);
        assert_eq!(body["clientVersion"], env!("CARGO_PKG_VERSION"));
        assert_eq!(body["logSummary"]["warnings"], 1);
        assert!(body.get("shareDiagnostics").is_none());
        draft["consent"] = json!(false);
        assert!(build(&draft).is_err());
    }
}

#[derive(Default, serde::Deserialize, serde::Serialize)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct ReportSystem {
    #[serde(skip_serializing_if = "Option::is_none")]
    cpu: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    gpu: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    os_version: Option<String>,
    #[serde(rename = "ramGiB", skip_serializing_if = "Option::is_none")]
    ram_gib: Option<u32>,
    #[serde(skip_serializing_if = "Option::is_none")]
    java_major: Option<u8>,
    #[serde(skip_serializing_if = "Option::is_none")]
    mod_count: Option<u32>,
}

// Only read the release manifest for a configured or cached JVM. Never run Java for a report.
fn instance_java(config: &crate::InstanceConfig) -> Option<u8> {
    let path = if config.java.to_ascii_lowercase().starts_with("automatic") || config.java.is_empty() {
        let root = crate::bloom_data_dir().ok()?.join("minecraft");
        let launcher = mc_launcher_core::launcher::Launcher::new(&root);
        let required = launcher.load_version(&config.version).ok()?.java_version?.major_version;
        crate::cached_selected_java(config, required.max(8) as u32)?
    } else {
        std::path::PathBuf::from(config.java.rsplit(" — ").next()?)
    };
    let manifest = path.parent()?.parent()?.join("release");
    let meta = manifest.symlink_metadata().ok()?;
    if !meta.is_file() || meta.len() > 65536 { return None; }
    let raw = std::fs::read_to_string(manifest).ok()?;
    let version = raw.lines().find_map(|line| line.strip_prefix("JAVA_VERSION="))?.trim_matches('"');
    version.strip_prefix("1.").unwrap_or(version).split(['.', '-', '+']).next()?.parse().ok()
}

#[tauri::command]
pub async fn report_system_preview(instance_id: Option<String>) -> Result<Value, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let mut sys = sysinfo::System::new();
        sys.refresh_memory();
        sys.refresh_cpu_all();
        let mut info = ReportSystem {
            cpu: sys.cpus().first().map(|cpu| cpu.brand().trim().to_owned()),
            os_version: sysinfo::System::long_os_version(),
            ram_gib: Some(((sys.total_memory() + (1 << 29)) >> 30) as u32),
            ..Default::default()
        };
        if let Some(config) = instance_id.filter(|id| !id.is_empty() && id.len() <= 128 &&
            id.bytes().all(|c| c.is_ascii_alphanumeric() || c == b'-' || c == b'_'))
            .and_then(|id| crate::load_instance(&id).ok()) {
            info.java_major = instance_java(&config);
            if let Ok(root) = crate::readable_instance_root(&config, true) {
                let mods = root.join("mods");
                info.mod_count = match mods.symlink_metadata() {
                    Ok(meta) if meta.is_dir() && !crate::instance_actions::linked(&meta) =>
                        std::fs::read_dir(mods).ok().map(|entries| entries.flatten().filter(|entry|
                            entry.file_type().is_ok_and(|t| t.is_file()) &&
                            entry.path().extension().is_some_and(|e| e.eq_ignore_ascii_case("jar"))
                        ).take(100001).count() as u32),
                    Err(e) if e.kind() == std::io::ErrorKind::NotFound => Some(0),
                    _ => None,
                };
            }
        }
        json!(info)
    }).await.map_err(|_| "System preview unavailable".to_owned())
}

// A renderer cannot supply a path. Consume only a recent OS drop from the same window.
#[derive(Default)]
pub struct ReportDrop(std::sync::Mutex<Option<(std::time::Instant, std::path::PathBuf, String)>>);

pub fn remember_drop(window: &tauri::Window, event: &tauri::WindowEvent) {
    use tauri::{Manager, Emitter};
    if let tauri::WindowEvent::DragDrop(tauri::DragDropEvent::Drop {paths, position, ..}) = event {
        let state = window.state::<ReportDrop>();
        let Ok(mut slot) = state.0.lock() else { return };
        *slot = None;
        if let [path] = paths.as_slice() {
            if !matches!(path.extension().and_then(|v| v.to_str()).unwrap_or("").to_ascii_lowercase().as_str(), "jpg"|"jpeg"|"png"|"webp") { return; }
            *slot = Some((std::time::Instant::now(), path.clone(), window.label().to_owned()));
            drop(slot);
            let _ = window.emit_to(window.label(), "report-image-drop", (position.x, position.y));
        }
    }
}

#[tauri::command]
pub async fn take_report_drop(window: tauri::Window, state: tauri::State<'_, ReportDrop>) -> Result<tauri::ipc::Response, ()> {
    let (at,path,label) = state.0.lock().map_err(|_| ())?.take().ok_or(())?;
    if label != window.label() || at.elapsed().as_secs() >= 3 { return Err(()); }
    tauri::async_runtime::spawn_blocking(move || {
        use std::io::Read;
        let meta = path.symlink_metadata().map_err(|_| ())?;
        let limit = 12*1024*1024;
        if !meta.is_file() || meta.len() > limit || crate::instance_actions::linked(&meta) { return Err(()); }
        let mut bytes = Vec::new();
        std::fs::File::open(path).map_err(|_| ())?.take(limit+1).read_to_end(&mut bytes).map_err(|_| ())?;
        if bytes.len() as u64 > limit { return Err(()); }
        Ok(tauri::ipc::Response::new(bytes))
    }).await.map_err(|_| ())?
}
