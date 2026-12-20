use super::*;

#[tauri::command]
pub(crate) fn developer_playground(
    window: tauri::WebviewWindow,
    state: tauri::State<'_, crate::LauncherState>,
    player: String,
    path: String,
    mode: String,
) -> Result<Value, String> {
    if window.label() != "main" {
        return Err("Use the main launcher.".into());
    }
    match mode.as_str() {
        "sample" | "restricted" => simulate(&path, mode == "sample"),
        "live" if path == "/v1/status" => {
            let guard = ACTIVE.lock().map_err(|_| "Session unavailable.")?;
            let server = guard
                .as_ref()
                .filter(|s| {
                    !s.stop.is_closed() && crate::microsoft_auth::same_uuid(&s.owner, &player)
                })
                .ok_or("Start the local API first.")?;
            let mut a = server.state.lock().map_err(|_| "Session unavailable.")?;
            if !a.refresh() {
                return Err("Session ended.".into());
            }
            a.history.record("Playground", "Read status", "Allowed");
            Ok(
                json!({"status":200,"body":status_view(&Signals{notify:None,playing:state.game_running.clone(),installing:state.content_install_active.clone()})}),
            )
        }
        _ => Err("Only status is available live.".into()),
    }
}

// No listener, account store, real targets, notifications or execution capability.
fn simulate(path: &str, allowed: bool) -> Result<Value, String> {
    let method = match path {
        "/v1/pair"
        | "/v1/actions/launch"
        | "/v1/actions/backup"
        | "/v1/actions/install"
        | "/v1/actions/run" => "POST",
        "/v1/status" | "/v1/access" | "/v1/instances" | "/v1/events" | "/v1/result" => "GET",
        _ => return Err("Unknown example.".into()),
    };
    let signals = Signals {
        notify: None,
        playing: Arc::new(AtomicBool::new(true)),
        installing: Arc::new(AtomicBool::new(false)),
    };
    let mut a = Access::new();
    let request = Uuid::new_v4();
    let key = format!("{}{}", Uuid::new_v4().simple(), Uuid::new_v4().simple());
    let send = |a: &mut Access, m: &str, p: &str| {
        let extra = if p == "/v1/pair" {
            "X-Delight-App: Sample\r\n".into()
        } else if p.starts_with("/v1/actions/") || p == "/v1/result" {
            format!("X-Delight-Request: {request}\r\n")
        } else {
            String::new()
        };
        route(format!("{m} {p} HTTP/1.1\r\nHost: 127.0.0.1:1\r\nAuthorization: Bearer {key}\r\n{extra}\r\n").as_bytes(),1,a,&signals)
    };
    if allowed || path != "/v1/pair" {
        a.change("pair", "", None)?;
    }
    if path != "/v1/pair" {
        send(&mut a, "POST", "/v1/pair").map_err(|_| "Sample unavailable.")?;
        let id = a
            .pending
            .as_ref()
            .ok_or("Sample unavailable.")?
            .0
            .id
            .to_string();
        a.change(
            "allow",
            &id,
            allowed.then(
                || json!({"instances":[{"name":"Example","version":"1.21.1","loader":"Fabric"}]}),
            ),
        )?;
        a.clients[0].grants = actions::sample(allowed);
        if path == "/v1/result" && allowed {
            send(&mut a, "POST", "/v1/actions/backup").map_err(|_| "Sample unavailable.")?;
        }
    }
    let (status,body)=send(&mut a,method,path).unwrap_or_else(|code|(code,json!({"error":match code{403=>"Forbidden",404=>"Not found",409=>"Request conflict",_=>"Request rejected"}})));
    Ok(json!({"status":status,"body":body}))
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn isolated_examples_enforce_scopes() {
        for kind in ["launch", "install", "backup", "run"] {
            let path = format!("/v1/actions/{kind}");
            assert_eq!(simulate(&path, true).unwrap()["body"]["state"], "pending");
            assert_eq!(simulate(&path, false).unwrap()["status"], 403);
        }
        for path in ["/v1/status", "/v1/instances", "/v1/events"] {
            assert_eq!(simulate(path, true).unwrap()["status"], 200);
            assert_eq!(simulate(path, false).unwrap()["status"], 403);
        }
        assert_eq!(
            simulate("/v1/result", true).unwrap()["body"]["action"],
            "backup"
        );
        assert!(simulate("/v1/status\r\n", true).is_err());
        assert_eq!(simulate("/v1/pair", false).unwrap()["status"], 409);
    }
}
