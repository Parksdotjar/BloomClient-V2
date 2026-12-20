//! Only existing, bounded scalar options in a verified managed directory.
use super::{
    local::ordinary,
    management::{target, Source},
};
use serde::Deserialize;
use serde_json::{Map, Value};
use std::{
    fs,
    io::{Read, Write},
    path::Path,
};

#[derive(Deserialize)]
#[serde(tag = "type", rename_all = "camelCase", deny_unknown_fields)]
pub(super) enum Task {
    Game {
        source: Source,
        expected: Map<String, Value>,
        patch: Map<String, Value>,
    },
}

pub(super) async fn run(task: Task, player: String) -> Result<Value, ()> {
    tauri::async_runtime::spawn_blocking(move || {
        let Task::Game {
            source,
            expected,
            patch,
        } = task;
        let config = target(&crate::bloom_data_dir().map_err(|_| ())?, &source)?;
        if !super::is_current(&player) {
            return Err(());
        }
        apply(Path::new(&config.directory), expected, patch)
    })
    .await
    .map_err(|_| ())?
}

fn valid(key: &str, value: &Value) -> bool {
    let range = |low: f64, high: f64| value.as_f64().is_some_and(|v| (low..=high).contains(&v));
    match key {
        "enableVsync"
        | "entityShadows"
        | "bobView"
        | "autoJump"
        | "toggleCrouch"
        | "toggleSprint"
        | "showSubtitles"
        | "directionalAudio"
        | "invertYMouse"
        | "rawMouseInput"
        | "discrete_mouse_scroll"
        | "darkMojangStudiosBackground"
        | "hideLightningFlashes"
        | "highContrast"
        | "fullscreen"
        | "advancedItemTooltips"
        | "pauseOnLostFocus"
        | "heldItemTooltips" => value.is_boolean(),
        "gamma"
        | "mouseSensitivity"
        | "fovEffectScale"
        | "screenEffectScale"
        | "darknessEffectScale"
        | "damageTiltStrength"
        | "glintSpeed"
        | "glintStrength"
        | "panoramaScrollSpeed"
        | "chatOpacity"
        | "chatScale"
        | "chatWidth"
        | "chatHeightFocused"
        | "chatHeightUnfocused"
        | "textBackgroundOpacity"
        | "soundCategory_master"
        | "soundCategory_music"
        | "soundCategory_record"
        | "soundCategory_weather"
        | "soundCategory_block"
        | "soundCategory_hostile"
        | "soundCategory_neutral"
        | "soundCategory_player"
        | "soundCategory_ambient"
        | "soundCategory_voice" => range(0., 1.),
        "renderDistance" => value.as_i64().is_some_and(|v| (2..=32).contains(&v)),
        "simulationDistance" => value.as_i64().is_some_and(|v| (5..=32).contains(&v)),
        "maxFps" => value.as_i64().is_some_and(|v| (10..=260).contains(&v)),
        "guiScale" => value.as_i64().is_some_and(|v| (0..=6).contains(&v)),
        "particles" => value.as_i64().is_some_and(|v| (0..=2).contains(&v)),
        "mipmapLevels" => value.as_i64().is_some_and(|v| (0..=4).contains(&v)),
        "biomeBlendRadius" => value.as_i64().is_some_and(|v| (0..=7).contains(&v)),
        "fov" => range(-1.0, 1.0),
        "entityDistanceScaling" => range(0.5, 5.0),
        "mouseWheelSensitivity" => range(0.1, 10.0),
        _ => false,
    }
}
fn read(path: &Path) -> Result<String, ()> {
    const LIMIT: u64 = 512 * 1024;
    if ordinary(path, false)?.len() > LIMIT {
        return Err(());
    }
    let mut text = String::new();
    fs::File::open(path)
        .map_err(|_| ())?
        .take(LIMIT + 1)
        .read_to_string(&mut text)
        .map_err(|_| ())?;
    if text.len() > LIMIT as usize || text.contains('\0') {
        return Err(());
    }
    Ok(text)
}
fn apply(dir: &Path, expected: Map<String, Value>, patch: Map<String, Value>) -> Result<Value, ()> {
    ordinary(dir, true)?;
    let path = dir.join("options.txt");
    let original = read(&path)?;
    let mut current = Map::new();
    let mut output = String::with_capacity(original.len());
    let mut seen = std::collections::HashSet::new();
    for line in original.split_inclusive('\n') {
        let body = line.trim_end_matches(['\r', '\n']);
        if body.contains('\r') {
            return Err(());
        }
        if let Some((key, raw)) = body.split_once(':') {
            if !seen.insert(key) {
                return Err(());
            }
            if raw.len() <= 32 {
                if let Ok(v) = serde_json::from_str::<Value>(raw) {
                    if valid(key, &v) {
                        current.insert(key.into(), v);
                    }
                }
            }
            if let Some(next) = patch.get(key) {
                output.push_str(&format!("{key}:{next}{}", &line[body.len()..]));
                continue;
            }
        }
        output.push_str(line);
    }
    if patch.len() != expected.len()
        || !patch.iter().all(|(k, v)| {
            valid(k, v)
                && current
                    .get(k)
                    .zip(expected.get(k))
                    .is_some_and(|(a, b)| a == b || (a.is_number() && a.as_f64() == b.as_f64()))
        })
    {
        return Err(());
    }
    if output != original {
        let tmp = dir.join(format!(".delight-{}.tmp", uuid::Uuid::new_v4()));
        let mut file = fs::File::create_new(&tmp).map_err(|_| ())?;
        let result = (|| {
            file.write_all(output.as_bytes())
                .and_then(|_| file.sync_all())
                .map_err(|_| ())?;
            drop(file);
            if read(&path)? != original {
                return Err(());
            }
            fs::rename(&tmp, &path).map_err(|_| ())
        })();
        if result.is_err() {
            let _ = fs::remove_file(tmp);
        }
        result?;
    }
    current.extend(patch);
    Ok(Value::Object(current))
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;
    fn map(v: Value) -> Map<String, Value> {
        v.as_object().unwrap().clone()
    }
    #[test]
    fn preserves_private_lines_and_rejects_stale_or_unapproved_changes() {
        let dir = Path::new(env!("CARGO_MANIFEST_DIR"))
            .join("target")
            .join(uuid::Uuid::new_v4().to_string());
        fs::create_dir_all(&dir).unwrap();
        let file = dir.join("options.txt");
        let text="lastServer:private:123\r\nrenderDistance:8\r\ngamma:0.5\nkey_key.attack:key.mouse.left\nenableVsync:true";
        fs::write(&file, text).unwrap();
        assert_eq!(
            apply(&dir, Map::new(), Map::new()).unwrap(),
            json!({"renderDistance":8,"gamma":0.5,"enableVsync":true})
        );
        for (k, old, new) in [
            ("renderDistance", json!(7), json!(12)),
            ("gamma", json!(0.5), json!(2)),
            ("purge", json!(false), json!(true)),
            ("lastServer", json!("private:123"), json!("x")),
            ("enableVsync", json!(true), json!("false\nbad:true")),
        ] {
            assert!(apply(&dir, map(json!({(k):old})), map(json!({(k):new}))).is_err());
            assert_eq!(fs::read_to_string(&file).unwrap(), text);
        }
        apply(
            &dir,
            map(json!({"renderDistance":8})),
            map(json!({"renderDistance":16})),
        )
        .unwrap();
        assert_eq!(
            fs::read_to_string(&file).unwrap(),
            text.replace(":8", ":16")
        );
        fs::write(&file, "gamma:0.3\ngamma:0.4").unwrap();
        assert!(apply(&dir, Map::new(), Map::new()).is_err());
        fs::remove_file(file).unwrap();
        fs::remove_dir(dir).unwrap();
    }
}
