mod catalog;
mod developer;
pub(crate) use developer::{developer_mods,developer_install};
mod local;
mod management;
mod game;
mod mods;
mod profile;
pub(crate) use profile::Plan as SetupPlan;
pub(crate) fn setup_action(cap: u32) -> SetupPlan { profile::recommendation(false, cap) }
pub(crate) fn automation_summary(config: &crate::InstanceConfig) -> Result<Value, String> {
    local::summarize(config, false).map_err(|_| "Could not inspect this instance.".into())
}
pub(crate) fn inspect_action(id: &str) -> Result<Value, String> {
    local::inspect(&crate::bloom_data_dir()?, id).map_err(|_| "Diagnostics require a managed, non-featured instance.".into())
}
pub(crate) use local::{copy_managed, copy_snapshot};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::{sync::Mutex, time::Duration};

#[derive(Default)]
pub(crate) struct Pairing(Mutex<Option<Connection>>);

struct Connection {
    session: String,
    player: String,
    token: String,
    expanded: bool,
    max_fps: u32,
}

#[derive(Deserialize, Serialize)]
#[serde(deny_unknown_fields, rename_all = "camelCase")]
pub(crate) struct LibraryItem {
    name: String,
    minecraft: String,
    loader: String,
    memory_mi_b: u32,
}

#[derive(Deserialize, Serialize)]
#[serde(deny_unknown_fields, rename_all = "camelCase")]
pub(crate) struct Shared {
    library: Vec<LibraryItem>,
    accent: String,
    theme: String,
    preferences: Value,
}

#[derive(Deserialize)]
#[serde(tag = "kind", rename_all = "camelCase", deny_unknown_fields)]
pub(crate) enum Request {
    Connect {
        interactive: bool,
    },
    Verify,
    Search {
        query: String,
        minecraft: String,
        loader: String,
    },
    SearchResult {
        id: String,
        items: Option<Vec<catalog::Match>>,
        summary: Option<local::Summary>,
    },
    Inspect {
        id: String,
    },
    LocalChanges,
    SetVisibility {
        id: String,
        visible: bool,
    },
    ApplyInstance {
        id: String,
    },
    Pause,
    Sync {
        interactive: bool,
        shared: Shared,
    },
    Permission {
        mode: String,
    },
    Consume {
        id: String,
        before: String,
        color: String,
    },
    Disconnect,
}

#[tauri::command]
pub(crate) async fn launcher_connection(
    webview: tauri::Webview,
    launcher: tauri::State<'_, crate::LauncherState>,
    state: tauri::State<'_, Pairing>,
    session: String,
    profile: String,
    request: Request,
) -> Result<Value, &'static str> {
    const FAILED: &str = "The connection expired or was disconnected.";
    if webview.label() != "main" || uuid::Uuid::parse_str(&session).is_err() {
        return Err(FAILED);
    }
    let player = uuid::Uuid::parse_str(&profile)
        .map_err(|_| FAILED)?
        .to_string();
    if !matches!(request, Request::Pause) && !is_current(&player) {
        return Err("Sign in to Minecraft in Delight first.");
    }
    let (action, mut body) = match request {
        Request::Connect { interactive } => {
            ("connect", json!({"protocol":5,"interactive":interactive}))
        }
        local_request @ (Request::Inspect { .. }
        | Request::LocalChanges
        | Request::SetVisibility { .. }) => {
            return tauri::async_runtime::spawn_blocking(move || {
                let root = crate::bloom_data_dir().map_err(|_| ())?;
                if !is_current(&player) {
                    return Err(());
                }
                match local_request {
                    Request::Inspect { id } => inspect_action(&id).map_err(|_| ()),
                    Request::LocalChanges => local::changes(&root, &player, None),
                    Request::SetVisibility { id, visible } => {
                        crate::instance_actions::validate_id(&id).map_err(|_| ())?;
                        let _lease =
                            crate::workspace_install::updates::edit_lease(&id).map_err(|_| ())?;
                        local::changes(&root, &player, Some((&id, visible)))
                    }
                    _ => Err(()),
                }
            })
            .await
            .map_err(|_| FAILED)?
            .map_err(|_| "Unable to verify this instance. Refresh the library and try again.");
        }
        Request::Search {
            query,
            minecraft,
            loader,
        } => {
            let items = catalog::search(&query, &minecraft, &loader)
                .await
                .map_err(|_| "Catalog unavailable")?;
            if !is_current(&player) {
                return Err(FAILED);
            }
            return Ok(json!(items));
        }
        Request::SearchResult { id, items, summary } => (
            "search-result",
            json!({"id":id,"items":items,"summary":summary}),
        ),
        Request::Verify => ("verify", json!({})),
        Request::ApplyInstance { id } => ("begin", json!({"id":id})),
        Request::Pause => ("pause", json!({})),
        Request::Sync {
            shared,
            interactive,
        } => {
            let body = json!({"shared":shared,"interactive":interactive});
            ("sync", body)
        }
        Request::Permission { mode } => ("permission", json!({"mode":mode})),
        Request::Consume { id, before, color } => {
            ("consume", json!({"id":id,"before":before,"color":color}))
        }
        Request::Disconnect => ("disconnect", json!({})),
    };
    let client = reqwest::Client::builder()
        .redirect(reqwest::redirect::Policy::none())
        .timeout(Duration::from_secs(6))
        .build()
        .map_err(|_| FAILED)?;
    let (handle, max_fps, expanded) = if action != "connect" {
        let mut guard = state.0.lock().map_err(|_| FAILED)?;
        let connection = guard
            .as_ref()
            .filter(|c| c.session == session && c.player == player)
            .ok_or(FAILED)?;
        let credentials = (connection.token.clone(), connection.max_fps, connection.expanded);
        if matches!(action, "pause" | "disconnect") {
            *guard = None;
        }
        credentials
    } else {
        (String::new(), 165, false)
    };
    if action == "sync" {
        if expanded {
            body["shared"]["expanded"] = json!(true);
        } else if let Some(prefs) = body["shared"]["preferences"].as_object_mut() {
            for key in ["interfaceFont", "homeLayout", "rightSidebar", "startupBehavior",
                "tray", "dividerStrength", "railHoverBrightness", "buttonPressDuration"] {
                prefs.remove(key);
            }
        }
        body["shared"]["plan"] = json!(setup_action(max_fps));
    }
    let credential = if matches!(action, "connect" | "verify") {
        if action == "verify" {
            body["handle"] = json!(handle);
        }
        let access = crate::social::social_access_token()
            .await
            .map_err(|_| "Sign in to Minecraft in Delight first.")?;
        if !is_current(&player) {
            return Err(FAILED);
        }
        access
    } else {
        handle.clone()
    };
    let req = client
        .post(format!(
            "https://delightproductions.org/mcp/device/{action}"
        ))
        .bearer_auth(credential)
        .json(&body);
    let response = req.send().await.map_err(|_| FAILED)?;
    if !response.status().is_success() {
        return Err(FAILED);
    }
    let value = response.json::<Value>().await.map_err(|_| FAILED)?;
    if action != "pause" && !is_current(&player) {
        return Err(FAILED);
    }
    if action == "begin" {
        let result = async {
            let _reservation = crate::reserve_update_activity(&launcher).map_err(|_| ())?;
            if value["task"]["type"] == "game" {
                if !expanded { return Err(()); }
                let task = serde_json::from_value(value["task"].clone()).map_err(|_| ())?;
                return game::run(task, player).await.map(|report| (true, Value::Null, report));
            }
            if let Ok(task) = serde_json::from_value::<InstanceTask>(value["task"].clone()) {
                perform(task, player).await.map(|ok| (ok, Value::Null, Value::Null))
            } else {
                let task = serde_json::from_value(value["task"].clone()).map_err(|_| ())?;
                management::run(task, player, max_fps).await.map(|(ok, prefs)| (ok, prefs, Value::Null))
            }
        }
        .await;
        let _ = client
            .post("https://delightproductions.org/mcp/device/finish")
            .bearer_auth(handle)
            .json(&json!({"id":body["id"],"ok":result.is_ok(),"game":result.as_ref().ok().map(|r| &r.2)}))
            .send()
            .await;
        return Ok(match result {
            Ok((undoable, preferences, _)) => {
                json!({"ok":true,"undoable":undoable,"preferences":preferences})
            }
            Err(()) => json!({"ok":false}),
        });
    }
    if action == "connect" {
        if value["waiting"] == true {
            return Ok(if value["retry"] == true {
                Value::Bool(false)
            } else {
                Value::Null
            });
        }
        let token = value["token"]
            .as_str()
            .filter(|v| v.len() == 43)
            .ok_or(FAILED)?;
        *state.0.lock().map_err(|_| FAILED)? = Some(Connection {
            session,
            player,
            token: token.to_owned(),
            expanded: value["expanded"] == true,
            // Older protocol 5 services reject the entire sync above 165 FPS.
            max_fps: if value["maxPlanFps"] == profile::MAX_FPS {
                profile::MAX_FPS
            } else {
                165
            },
        });
        return Ok(value["access"].clone());
    }
    Ok(value)
}

fn is_current(player: &str) -> bool {
    crate::read_account_store()
        .active_id
        .and_then(|id| uuid::Uuid::parse_str(&id).ok())
        .is_some_and(|id| id.to_string() == player)
}

#[derive(Deserialize)]
#[serde(deny_unknown_fields, tag = "type", rename_all = "camelCase")]
enum InstanceTask {
    Create {
        name: String,
        minecraft: String,
        loader: String,
        #[serde(rename = "memoryMiB")]
        memory: u32,
    },
    Duplicate {
        name: String,
    },
}

fn valid_name(name: &str) -> bool {
    (1..=48).contains(&name.len())
        && name.trim() == name
        && name.as_bytes()[0].is_ascii_alphanumeric()
        && name
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || b" _-".contains(&b))
}

fn new_instance(
    name: String,
    minecraft: String,
    loader: String,
    memory: u32,
) -> crate::InstanceConfig {
    crate::InstanceConfig {
        id: String::new(),
        name,
        featured_pack: None,
        engine: Default::default(),
        icon: None,
        loader,
        loader_version: None,
        version: minecraft,
        directory: ".minecraft/instances".into(),
        java: "Automatic (Recommended)".into(),
        memory,
        jvm_arguments: String::new(),
        mods: true,
        resource_packs: true,
        shader_packs: true,
        config: true,
        custom_resolution: false,
        visible: true,
        shortcut: false,
    }
}

async fn perform(task: InstanceTask, player: String) -> Result<bool, ()> {
    let config = match task {
        InstanceTask::Create {
            name,
            minecraft,
            loader,
            memory,
        } => {
            if !valid_name(&name)
                || !(1024..=16384).contains(&memory)
                || !matches!(loader.as_str(), "Vanilla" | "Fabric")
            {
                return Err(());
            }
            let releases = crate::get_minecraft_releases().await.map_err(|_| ())?;
            if !releases.iter().any(|r| r["id"] == minecraft) || !is_current(&player) {
                return Err(());
            }
            crate::save_instance(new_instance(name, minecraft, loader, memory))
                .await
                .map_err(|_| ())?
        }
        InstanceTask::Duplicate { name } => {
            if !valid_name(&name) {
                return Err(());
            }
            let owner = player.clone();
            tauri::async_runtime::spawn_blocking(move || {
                let mut items = crate::list_instances_blocking()
                    .map_err(|_| ())?
                    .into_iter()
                    .filter(|i| i.visible && i.name == name);
                let source = items.next().ok_or(())?;
                if items.next().is_some() || source.featured_pack.is_some() || !is_current(&owner) {
                    return Err(());
                }
                crate::instance_actions::validate_id(&source.id).map_err(|_| ())?;
                let _lease =
                    crate::workspace_install::updates::edit_lease(&source.id).map_err(|_| ())?;
                crate::duplicate_instance_in(
                    &crate::bloom_data_dir().map_err(|_| ())?,
                    &source.id,
                    Some(&source),
                )
                .map_err(|_| ())
            })
            .await
            .map_err(|_| ())??
        }
    };
    // A failed receipt must never be reported as a failed creation, which could invite a second copy.
    Ok(tauri::async_runtime::spawn_blocking(move || {
        let root = crate::bloom_data_dir().map_err(|_| ())?;
        local::remember(&root, &player, &config)
    })
    .await
    .is_ok_and(|result| result.is_ok()))
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn remote_actions_have_no_path_or_execution_fields() {
        for name in [
            "", "../world", "C:\\test", "bad/name", "x.org", "-name", " name", "a\nb",
        ] {
            assert!(!valid_name(name))
        }
        assert!(valid_name("Fabric Survival 2"));
        let extra = json!({"type":"create","name":"world","minecraft":"1.21.1","loader":"Fabric","memoryMiB":4096,"directory":"elsewhere"});
        assert!(serde_json::from_value::<InstanceTask>(extra).is_err());
    }
}
