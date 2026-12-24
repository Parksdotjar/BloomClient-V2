//! Local, read-only diagnostics. A repair is authorized by one exact reviewed finding.
use crate::{InstanceConfig, LauncherState};
use serde::Serialize;

use std::{
    fs,
    path::{Component, Path, PathBuf},
    sync::Mutex,
};
mod evidence;
mod guards;
mod mods;
mod mojang;
mod repairs;
mod runtime;
pub(crate) use guards::{verify_enable, verify_mod_changes, verify_restore, verify_staged_mods};

type ResultOf<T> = Result<T, String>;
static SCAN: Mutex<()> = Mutex::new(());
struct Context<'a> {
    data: &'a Path,
    root: &'a Path,
    config: &'a InstanceConfig,
    java: Option<u32>,
}
#[derive(Clone, Debug, PartialEq, Eq)]
enum Fix {
    Disable(String, String),
    Unselect(String),
    AutoJava,
    Memory(u32),
    Client,
    Index,
}
fn hidden_char(c: char) -> bool {
    c.is_control()
        || matches!(c,'\u{061c}'|'\u{200b}'..='\u{200f}'|'\u{202a}'..='\u{202e}'|'\u{2066}'..='\u{2069}'|'\u{feff}')
}
impl Fix {
    fn label(&self) -> String {
        match self {
            Self::Disable(file, keep) => format!("Disable {file} by adding .disabled. Keep {keep} enabled."),
            Self::Unselect(key) if key.is_empty() => "Keep the first selection of each resource pack in options.txt.".into(),
            Self::Unselect(key) => format!("Remove {key} from the selected packs in options.txt. Keep every pack file."),
            Self::AutoJava => "Switch this instance to automatic Java selection.".into(),
            Self::Memory(n) => format!("Set this instance’s memory limit to {n} MB."),
            Self::Client => "Download a verified replacement game JAR from Mojang. This affects every instance using this version.".into(),
            Self::Index => "Download a verified asset index from Mojang. This affects every instance using this index.".into(),
        }
    }
}
#[derive(Serialize, Debug)]
struct Finding {
    code: String,
    level: String,
    title: String,
    detail: String,
    advice: String,
    #[serde(skip)]
    fix: Option<Fix>,
    #[serde(skip_serializing_if = "Option::is_none")]
    repair: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    token: Option<String>,
    #[serde(skip_serializing_if = "Option::is_none")]
    dependency: Option<String>,
}
impl Finding {
    fn new(
        code: &str,
        level: &str,
        title: impl Into<String>,
        detail: impl Into<String>,
        advice: impl Into<String>,
    ) -> Self {
        Self {
            code: code.into(),
            level: level.into(),
            title: title.into(),
            detail: detail.into(),
            advice: advice.into(),
            fix: None,
            repair: None,
            token: None,
            dependency: None,
        }
    }
    fn fix(mut self, f: Fix) -> Self {
        self.fix = Some(f);
        self
    }
}
#[derive(Serialize)]
pub(crate) struct Report {
    findings: Vec<Finding>,
    undo: Option<String>,
}
fn safe_dir(root: &Path, path: &Path) -> bool {
    safe(root, path, true)
}
fn safe_file(root: &Path, path: &Path) -> bool {
    safe(root, path, false)
}
fn safe(root: &Path, path: &Path, dir: bool) -> bool {
    if !path.starts_with(root) || !root.is_absolute() {
        return false;
    }
    let mut cursor = PathBuf::new();
    for c in path.components() {
        cursor.push(c);
        match c {
            Component::Prefix(_) | Component::RootDir => continue,
            Component::Normal(s) if !s.to_string_lossy().contains(':') => {}
            _ => return false,
        }
        if !cursor.starts_with(root) {
            continue;
        }
        let Ok(m) = fs::symlink_metadata(&cursor) else {
            return false;
        };
        if crate::instance_actions::linked(&m)
            || if cursor == path && !dir {
                !m.is_file()
            } else {
                !m.is_dir()
            }
        {
            return false;
        }
    }
    true
}
fn verified(data: &Path, id: &str) -> ResultOf<InstanceConfig> {
    crate::instance_actions::validate_id(id)?;
    let path = data.join("instances").join(format!("{id}.json"));
    if !safe_file(data, &path) || fs::metadata(&path).map_or(true, |m| m.len() > 8 * 1024 * 1024) {
        return Err("Check the instance settings file.".into());
    }
    let config = crate::load_instance_from(data, id)?;
    let root = Path::new(&config.directory);
    if config.id != id || !safe_dir(root, root) {
        return Err("The original instance folder is unavailable.".into());
    }
    crate::instance_ownership::verify_automation(
        data,
        &crate::platform::game_directory()?.join("instances"),
        id,
        root,
    )
    .map_err(|_| "Open the original instance folder to verify its location.")?;
    Ok(config)
}

fn inspect(ctx: &mut Context<'_>) -> Report {
    let mut out = Vec::new();
    ctx.java = runtime::scan(ctx, &mut out);
    mods::scan(ctx, &mut out);
    evidence::scan(ctx, &mut out);
    out.sort_by_key(|f| match f.level.as_str() {
        "error" => 0,
        "warning" => 1,
        "info" => 2,
        _ => 3,
    });
    if out.len() > 100 {
        out.truncate(99);
        out.push(Finding::new(
            "scan.limit",
            "partial",
            "Additional findings omitted",
            "This report is limited to 100 entries.",
            "Resolve the first items and check again.",
        ));
    }
    for f in &mut out {
        for (field, limit) in [
            (&mut f.title, 160),
            (&mut f.detail, 600),
            (&mut f.advice, 400),
        ] {
            *field = field
                .chars()
                .filter(|c| !hidden_char(*c))
                .take(limit)
                .collect();
        }
        if let Some(fix) = f.fix.as_ref() {
            if let Ok(token) = repairs::token(ctx, fix) {
                f.repair = Some(fix.label());
                f.token = Some(token);
            }
        }
    }
    Report {
        findings: out,
        undo: repairs::available(ctx),
    }
}

fn run(id: &str, action: Option<&str>) -> ResultOf<Report> {
    let _guard = SCAN
        .lock()
        .map_err(|_| "Restart Delight to check this instance.")?;
    let data = crate::bloom_data_dir()?;
    let config = verified(&data, id)?;
    let mut ctx = Context {
        data: &data,
        root: Path::new(&config.directory),
        config: &config,
        java: None,
    };
    if let Some(token) = action {
        if token.starts_with("undo-") {
            repairs::undo(&ctx, token)?;
        } else {
            let report = inspect(&mut ctx);
            let fix = report
                .findings
                .into_iter()
                .find(|f| f.token.as_deref() == Some(token))
                .and_then(|f| f.fix)
                .ok_or("This issue changed. Check again before repairing.")?;
            repairs::apply(&ctx, &fix, token)?;
        }
        let updated = verified(&data, id)?;
        return Ok(inspect(&mut Context {
            data: &data,
            root: Path::new(&updated.directory),
            config: &updated,
            java: None,
        }));
    }
    Ok(inspect(&mut ctx))
}
#[tauri::command]
pub(crate) async fn instance_health(
    window: tauri::WebviewWindow,
    instance_id: String,
) -> ResultOf<Report> {
    if window.label() != "main" {
        return Err("Open the main launcher.".into());
    }
    tauri::async_runtime::spawn_blocking(move || run(&instance_id, None))
        .await
        .map_err(|_| "The check stopped. Please retry.")?
}
#[tauri::command]
pub(crate) async fn repair_instance_health(
    window: tauri::WebviewWindow,
    state: tauri::State<'_, LauncherState>,
    instance_id: String,
    token: String,
) -> ResultOf<Report> {
    if window.label() != "main" || token.is_empty() || token.len() > 80 {
        return Err("Review a repair in the main launcher.".into());
    }
    crate::instance_actions::validate_id(&instance_id)?;
    let reservation = crate::reserve_update_activity(&state)?;
    tauri::async_runtime::spawn_blocking(move || {
        let _reservation = reservation;
        let _lease = crate::workspace_install::updates::edit_lease(&instance_id)?;
        run(&instance_id, Some(&token))
    })
    .await
    .map_err(|_| "Repair stopped. Check again before retrying.")?
}

#[cfg(test)]
mod integration {
    use super::*;
    use std::io::Write;
    #[test]
    fn instance_repairs_are_reviewed_reversible_and_scoped() {
        let data = std::env::temp_dir().join(uuid::Uuid::new_v4().to_string());
        let root = data.join("demo");
        let mods = root.join("mods");
        fs::create_dir_all(&mods).unwrap();
        fs::create_dir_all(data.join("instances")).unwrap();
        let config:InstanceConfig=serde_json::from_value(serde_json::json!({
     "name":"Demo","id":"demo","version":"1.21.1","loader":"Fabric","memory":512,"java":"Automatic","directory":root,
     "jvmArguments":"","mods":true,"resourcePacks":true,"shaderPacks":false,"config":true,"customResolution":false,"visible":true,"shortcut":false
   })).unwrap();
        let cp = data.join("instances/demo.json");
        let original = serde_json::to_vec(&config).unwrap();
        fs::write(&cp, &original).unwrap();
        let mut c = Context {
            data: &data,
            root: &root,
            config: &config,
            java: None,
        };
        assert!(repairs::token(&c, &Fix::Unselect("file/foo\u{202e}zip".into())).is_err());
        let fix = Fix::Memory(2048);
        let key = repairs::token(&c, &fix).unwrap();
        assert!(repairs::apply(&c, &fix, "not-reviewed").is_err());
        assert_eq!(fs::read(&cp).unwrap(), original);
        repairs::apply(&c, &fix, &key).unwrap();
        assert_eq!(
            crate::load_instance_from(&data, "demo").unwrap().memory,
            2048
        );
        let undo = repairs::available(&c).unwrap();
        assert!(repairs::undo(&c, "wrong-token").is_err());
        repairs::undo(&c, &undo).unwrap();
        assert!(repairs::undo(&c, &undo).is_err());
        assert_eq!(fs::read(&cp).unwrap(), original);
        let opts = root.join("options.txt");
        let baseline = b"resourcePacks:[\"vanilla\",\"file/gone.zip\"]\r\nmusic:0.5\r\n";
        fs::write(&opts, baseline).unwrap();
        fs::create_dir(root.join("resourcepacks")).unwrap();
        let pack = Fix::Unselect("file/gone.zip".into());
        let key = repairs::token(&c, &pack).unwrap();
        fs::write(root.join("resourcepacks/gone.zip"), "returned").unwrap();
        assert!(repairs::apply(&c, &pack, &key).is_err());
        fs::remove_file(root.join("resourcepacks/gone.zip")).unwrap();
        repairs::apply(&c, &pack, &key).unwrap();
        assert_eq!(
            fs::read(&opts).unwrap(),
            b"resourcePacks:[\"vanilla\"]\r\nmusic:0.5\r\n"
        );
        fs::write(&opts, b"edited").unwrap();
        assert!(repairs::available(&c).is_none());
        let mut jar = zip::ZipWriter::new(fs::File::create(mods.join("a.jar")).unwrap());
        jar.start_file("fabric.mod.json", zip::write::SimpleFileOptions::default())
            .unwrap();
        jar.write_all(br#"{"schemaVersion":1,"id":"fixture","version":"1.0.0","depends":{"required":"*","minecraft":"1.19.4"}}"#).unwrap();
        drop(jar.finish().unwrap());
        fs::copy(mods.join("a.jar"), mods.join("b.jar")).unwrap();
        let report = inspect(&mut c);
        let duplicate = report
            .findings
            .iter()
            .find(|f| f.code == "mod.duplicate")
            .unwrap();
        let fix = duplicate.fix.as_ref().unwrap();
        let key = duplicate.token.as_deref().unwrap();
        fs::rename(mods.join("a.jar"), mods.join("held")).unwrap();
        assert!(repairs::apply(&c, fix, key).is_err());
        fs::rename(mods.join("held"), mods.join("a.jar")).unwrap();
        repairs::apply(&c, fix, key).unwrap();
        assert!(mods.join("b.jar.disabled").exists() && mods.join("a.jar").exists());
        let report = inspect(&mut c);
        assert!(report
            .findings
            .iter()
            .any(|f| f.code == "mod.version" && f.level == "error"));
        assert!(!report.findings.iter().any(|f| f.code == "mod.duplicate"));
        repairs::undo(&c, report.undo.as_ref().unwrap()).unwrap();
        assert!(mods.join("b.jar").exists());
        assert!(!safe_file(&root, &root.join("../instances/demo.json")));
        assert!(verified(&data, "../escape").is_err());
        fs::remove_dir_all(data).unwrap();
    }
}
