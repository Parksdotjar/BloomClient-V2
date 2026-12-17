use super::*;
use graph::*;
use std::io::Write;
fn routine() -> Routine {
    serde_json::from_value(json!({"id":uid(),"revision":1,"name":"Safe copy","instance":"one","world":"Garden","enabled":true,
 "nodes":[{"id":1,"kind":"closed","x":0,"y":0,"next":2},{"id":2,"kind":"backup","x":200,"y":0}]})).unwrap()
}
struct Temp(PathBuf);
impl Temp {
    fn new() -> Self {
        let p = std::env::temp_dir().join(uid());
        fs::create_dir(&p).unwrap();
        Self(p)
    }
}
impl Drop for Temp {
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.0);
    }
}
#[test]
fn validation_guards_caller_and_edges() {
    let mut r = routine();
    r.validate().unwrap();
    r.nodes[1].next = Some(1);
    assert!(r.validate().is_err());
    r.nodes[1].next = None;
    r.nodes[0].kind = Kind::Started;
    assert!(r.validate().is_err());
    r.nodes[0].kind = Kind::Closed;
    r.nodes[0].next = None;
    assert!(r.validate().is_err());
    r.nodes[0].next = Some(2);
    r.world = "../private".into();
    assert!(r.validate().is_err());
    assert!(serde_json::from_value::<Request>(
        json!({"type":"approve","ticket":uid(),"admin":true})
    )
    .is_err());
    assert!(serde_json::from_value::<Kind>(json!("shell")).is_err());
}
#[test]
fn event_scope_and_interval() {
    let mut r = routine();
    let mut e = Event::new(Kind::Closed, "two".into());
    assert!(!r.listens(&e));
    e.instance = "one".into();
    assert!(r.listens(&e));
    e.kind = Kind::Crashed;
    assert!(!r.listens(&e));
    r.nodes[0].kind = Kind::Every;
    r.nodes[0].amount = 15;
    e.kind = Kind::Every;
    e.minutes = 14;
    assert!(!r.listens(&e));
    e.minutes = 30;
    assert!(r.listens(&e));
    r.enabled = false;
    assert!(!r.listens(&e));
    r.enabled = true;
    r.since = e.at + 1;
    assert!(!r.listens(&e));
}
#[test]
fn interrupted_runs_never_automatically_replay() {
    let tmp = Temp::new();
    let mut s = Store::load(&tmp.0).unwrap();
    s.record(Receipt {
        key: "session".into(),
        rule: uid(),
        name: "Test".into(),
        at: now(),
        status: "Running".into(),
        details: vec![],
        trigger: Kind::Closed,
        minutes: 1,
    });
    s.save(&tmp.0).unwrap();
    assert_eq!(
        Store::read_library(&tmp.0, false).unwrap().activity[0].status,
        "Running"
    );
    let s = Store::load(&tmp.0).unwrap();
    assert_eq!(s.activity[0].status, "Interrupted");
    assert_eq!(s.activity[0].key, "session");
    fs::write(tmp.0.join("library.json"), "{}").unwrap();
    assert!(Store::load(&tmp.0).is_err())
}
#[test]
fn backup_lock_integrity_dedup_restore_and_cancel() {
    let tmp = Temp::new();
    let dir = tmp.0.join("game");
    let path = dir.join("saves/Garden");
    fs::create_dir_all(path.join("region")).unwrap();
    let mut c:InstanceConfig=serde_json::from_value(json!({"id":"one","name":"Game","version":"26.4","directory":dir,"loader":"Fabric","java":"Automatic","memory":2048,"jvmArguments":"","mods":true,"resourcePacks":true,"shaderPacks":true,"config":true,"customResolution":false,"visible":true,"shortcut":false})).unwrap();
    let bytes =
        fastnbt::to_bytes(&json!({"Data":{"LevelName":"Garden","Version":{"Name":"26.4"}}}))
            .unwrap();
    let mut zip = flate2::write::GzEncoder::new(Vec::new(), flate2::Compression::default());
    zip.write_all(&bytes).unwrap();
    fs::write(path.join("level.dat"), zip.finish().unwrap()).unwrap();
    fs::write(path.join("region/r.mca"), "original").unwrap();
    let mut db = Store::load(&tmp.0).unwrap();
    assert!(snapshot::space(&tmp.0, u64::MAX).is_err());
    let r = routine();
    let ok = || Ok(());
    assert!(snapshot::backup(&tmp.0, &c, &r, &mut db, &ok).is_err());
    assert!(!path.join("session.lock").exists());
    let lock = fs::File::create(path.join("session.lock")).unwrap();
    lock.lock().unwrap();
    assert!(snapshot::backup(&tmp.0, &c, &r, &mut db, &ok).is_err());
    drop(lock);
    assert!(snapshot::backup(&tmp.0, &c, &r, &mut db, &|| Err("stop".into())).is_err());
    for _ in 0..2 {
        snapshot::backup(&tmp.0, &c, &r, &mut db, &ok).unwrap();
    }
    assert_eq!(db.snapshots.len(), 1);
    let s = &db.snapshots[0];
    fs::write(path.join("region/r.mca"), "newer").unwrap();
    s.restore(&tmp.0, &c, &ok).unwrap();
    let restored = fs::read_dir(dir.join("saves"))
        .unwrap()
        .flatten()
        .find(|e| e.file_name().to_string_lossy().starts_with("Restored-"))
        .unwrap()
        .path();
    assert_eq!(
        fs::read(restored.join("region/r.mca")).unwrap(),
        b"original"
    );
    assert!(!restored.join("session.lock").exists());
    assert_eq!(fs::read(path.join("region/r.mca")).unwrap(), b"newer");
    c.version = "26.3".into();
    assert!(s.restore(&tmp.0, &c, &ok).is_err());
    c.version = "26.4".into();
    fs::write(tmp.0.join(&s.id).join("region/r.mca"), "modified").unwrap();
    assert!(s.restore(&tmp.0, &c, &ok).is_err());
    assert!(snapshot::remove(&tmp.0, s, &ok).is_err());
}

#[test]
#[ignore = "requires disposable game/saves/Garden in the preview"]
fn preview_roundtrip() {
    let preview = Path::new(env!("CARGO_MANIFEST_DIR"))
        .parent()
        .unwrap()
        .join(".automation-fixture");
    let dir = preview.join("game");
    let c:InstanceConfig=serde_json::from_value(json!({"id":"one","name":"Game","version":"26.4","directory":dir,"loader":"Fabric","java":"Automatic","memory":2048,"jvmArguments":"","mods":true,"resourcePacks":true,"shaderPacks":true,"config":true,"customResolution":false,"visible":true,"shortcut":false})).unwrap();
    let home = Temp::new();
    let mut db = Store::load(&home.0).unwrap();
    let start = Instant::now();
    snapshot::backup(&home.0, &c, &routine(), &mut db, &|| Ok(())).unwrap();
    db.save(&home.0).unwrap();
    let mut db = Store::load(&home.0).unwrap();
    snapshot::backup(&home.0, &c, &routine(), &mut db, &|| Ok(())).unwrap();
    assert_eq!(db.snapshots.len(), 1);
    println!(
        "{} bytes, {} in {:?}",
        db.snapshots[0].bytes,
        db.snapshots[0].restore(&home.0, &c, &|| Ok(())).unwrap(),
        start.elapsed()
    );
}

#[test]
fn approval_scope_survives_restart_but_not_instance_replacement() {
    let tmp = Temp::new();
    let dir = &tmp.0;
    let mut c:InstanceConfig=serde_json::from_value(json!({"id":"one","name":"Game","version":"26.4","directory":dir,"loader":"Fabric","java":"Automatic","memory":2048,"jvmArguments":"","mods":true,"resourcePacks":true,"shaderPacks":true,"config":true,"customResolution":false,"visible":true,"shortcut":false})).unwrap();
    let marker = dir.join(crate::instance_ownership::MARKER_FILE);
    let legacy = binding(&c).unwrap();
    fs::write(&marker, b"fixture").unwrap();
    let mut db = Store::load(dir).unwrap();
    let r = routine();
    db.rules.push(r.clone());
    db.bindings.insert(r.id.clone(), binding(&c).unwrap());
    db.paused = true;
    db.save(dir).unwrap();
    let saved = Store::load(dir).unwrap();
    assert!(saved.paused);
    assert!(saved.rule(&r.id, r.revision + 1).is_err());
    assert!(saved.rule(&uid(), r.revision).is_err());
    let approved = &saved.bindings[&r.id];
    assert_ne!(*approved, legacy);
    assert_eq!(*approved, binding(&c).unwrap());
    c.version = "26.3".into();
    assert_ne!(*approved, binding(&c).unwrap());
    c.version = "26.4".into();
    fs::write(marker, b"replacement").unwrap();
    assert_ne!(*approved, binding(&c).unwrap());
}

#[test]
fn only_clean_exits_match_the_backup_trigger() {
    let r = routine();
    let mut event = Event::new(Kind::Started, r.instance.clone());
    for k in [
        Kind::Started,
        Kind::Ready,
        Kind::Every,
        Kind::Crashed,
        Kind::Failed,
        Kind::Opened,
    ] {
        event.kind = k;
        assert!(!r.listens(&event));
    }
    event.kind = Kind::Closed;
    assert!(r.listens(&event));
    let mut joined = r.clone();
    joined.nodes[1].alt = Some(3);
    joined.nodes[1].next = Some(3);
    joined.nodes.push(
        serde_json::from_value(json!({"id":3,"kind":"note","text":"Done","x":600,"y":0})).unwrap(),
    );
    assert!(joined.validate().is_err());
    joined.nodes[1].alt = None;
    joined.validate().unwrap();
    joined.nodes[1].next = None;
    assert!(joined.validate().is_err());
}

#[test]
fn dry_run_follows_exactly_one_branch_and_only_reads_conditions() {
    let mut r = routine();
    r.nodes[1].next = Some(3);
    r.nodes[1].alt = Some(4);
    for (id, text) in [
        (3, "Saved {world} on {instance} · {minutes} · {result}"),
        (4, "Failed · {result}"),
    ] {
        r.nodes.push(
            serde_json::from_value(json!({"id":id,"kind":"notify","text":text,"x":0,"y":0}))
                .unwrap(),
        );
    }
    r.validate().unwrap();
    let simulate = |rule: &Routine, fail| {
        actions::preview(rule, "Meadow", "26.4", 42, fail, |node, _| {
            assert_eq!(node.kind, Kind::Backup);
            Ok((true, "Verified backup of Garden.".into()))
        })
        .unwrap()
    };
    let ok = simulate(&r, false);
    assert_eq!(ok.len(), 2);
    assert_eq!(
        ok[1]["detail"],
        "Saved Garden on Meadow · 42 · Verified backup of Garden."
    );
    let error = simulate(&r, true);
    assert_eq!(error.len(), 2);
    assert_eq!(error[0]["error"], true);
    assert!(error[1]["detail"]
        .as_str()
        .unwrap()
        .starts_with("Failed · The world is in use"));
    r.nodes.pop();
    r.nodes[1].alt = None;
    let unhandled = simulate(&r, true);
    assert_eq!(unhandled.len(), 1);
    assert_eq!(unhandled[0]["error"], true);
    r.nodes[1].kind = Kind::HasBackup;
    let skipped = actions::preview(&r, "Meadow", "26.4", 1, true, |_, _| {
        Ok((false, "No".into()))
    })
    .unwrap();
    assert_eq!(skipped.len(), 1);
    assert_eq!(skipped[0]["error"], false);
}

#[test]
#[ignore = "read-only inspection of explicitly supplied launcher library roots"]
fn inspect_local_library() {
    let root = PathBuf::from(std::env::var_os("DELIGHT_READ_LIBRARY").unwrap());
    let default = PathBuf::from(std::env::var_os("DELIGHT_READ_INSTANCES").unwrap());
    let mut count = 0;
    let mut worlds = 0;
    for f in fs::read_dir(root.join("instances")).unwrap().flatten() {
        if f.path().extension().is_none_or(|s| s != "json") {
            continue;
        }
        let c: InstanceConfig = serde_json::from_reader(fs::File::open(f.path()).unwrap()).unwrap();
        if !c.visible {
            continue;
        }
        let row = library_row(&root, &default, &c);
        assert!(row["warning"].is_null(), "{}", row["warning"]);
        let current = target_at(&root, &default, &c.id).unwrap();
        assert_eq!(binding(&current).unwrap(), binding(&c).unwrap());
        let summary = crate::launcher_connection::automation_summary(&current).unwrap();
        assert!(summary["summary"]["mods"].is_number());
        actions::preview_shots(&current, 0).unwrap();
        let saves = Path::new(&c.directory).join("saves");
        let expected = fs::read_dir(saves)
            .into_iter()
            .flatten()
            .flatten()
            .filter(|e| e.path().join("level.dat").is_file())
            .count();
        assert_eq!(row["worlds"].as_array().unwrap().len(), expected);
        for name in row["worlds"].as_array().unwrap() {
            let p = snapshot::world(&c, name.as_str().unwrap()).unwrap();
            snapshot::estimate(&p).unwrap();
        }
        count += 1;
        worlds += expected;
    }
    println!("Read-only verified {count} visible instances, {worlds} worlds");
    assert!(count > 0);
}

#[test]
fn legacy_folders_do_not_gain_delete_access_or_bypass_partial_ownership() {
    use crate::instance_ownership::{verify, verify_automation, MARKER_FILE};
    let tmp = Temp::new();
    let data = &tmp.0;
    let root = data.join("games");
    let child = root.join("legacy");
    let other = data.join("other/legacy");
    fs::create_dir_all(&child).unwrap();
    fs::create_dir_all(&other).unwrap();
    assert!(verify_automation(data, &root, "legacy", &child).is_ok());
    assert!(verify(data, "legacy", &child).is_err());
    assert!(!child.join(MARKER_FILE).exists());
    assert!(verify_automation(data, &root, "legacy", &other).is_err());
    assert!(verify_automation(data, &root, "wrong", &child).is_err());
    fs::write(child.join(MARKER_FILE), "invalid").unwrap();
    assert!(verify_automation(data, &root, "legacy", &child).is_err());
    let second = root.join("second");
    fs::create_dir(&second).unwrap();
    fs::create_dir(data.join("instance-ownership")).unwrap();
    fs::write(data.join("instance-ownership/second.json"), "invalid").unwrap();
    assert!(verify_automation(data, &root, "second", &second).is_err());
}

#[test]
fn launcher_scope_and_key_routing() {
    let mut r = routine();
    r.instance.clear();
    r.world.clear();
    r.nodes[0].kind = Kind::Hotkey;
    r.nodes[0].text = "Ctrl+Shift+8".into();
    assert!(r.validate().is_err());
    r.nodes[1].kind = Kind::Accent;
    r.nodes[1].text = "#aBc123".into();
    r.validate().unwrap();
    let mut e = Event::new(Kind::Hotkey, String::new());
    e.value = "Ctrl+8".into();
    assert!(!r.listens(&e));
    e.value = r.nodes[0].text.clone();
    assert!(r.listens(&e));
    r.nodes[1].text = "url(garbage)".into();
    assert!(r.validate().is_err());
    r.nodes[1].kind = Kind::OpenPage;
    r.nodes[1].text = "https://example.org".into();
    assert!(r.validate().is_err());
    r.nodes[1].text = "downloads".into();
    r.validate().unwrap();
    r.nodes[0].text = "A".into();
    assert!(r.validate().is_err());
    r.nodes[0].kind = Kind::Daily;
    r.nodes[0].text = "24:01".into();
    assert!(r.validate().is_err());
    r.nodes[0].text = "23:59".into();
    r.validate().unwrap();
}
#[test]
fn update_branches_in_preview_never_contact_launcher() {
    let mut r:Routine=serde_json::from_value(json!({"id":"","revision":0,"name":"Check","instance":"","world":"","enabled":true,
 "nodes":[{"id":1,"kind":"opened","x":0,"y":0,"next":2},{"id":2,"kind":"checkAll","x":1,"y":1,"next":3,"alt":5},
 {"id":3,"kind":"hasUpdates","x":2,"y":2,"next":4},{"id":4,"kind":"notify","text":"Found {result}","seconds":60,"priority":3,"x":3,"y":3},
 {"id":5,"kind":"note","text":"Failed {result}","x":4,"y":4}]})).unwrap();
    r.validate().unwrap();
    let dry =
        |fail| actions::preview(&r, "Launcher", "", 0, fail, |_, _| panic!("no effects")).unwrap();
    assert_eq!(dry(false)[2]["detail"], "Found 1 update available (sample)");
    assert_eq!(dry(true)[1]["kind"], "note");
    assert_eq!(r.nodes[4].priority, 1);
    r.nodes[3].priority = 4;
    assert!(r.validate().is_err());
    r.nodes[3].priority = 1;
    r.nodes[3].seconds = 61;
    assert!(r.validate().is_err());
}

#[test]
#[ignore = "requires Node 22.6+ to load the editor catalog"]
fn editor_catalog_matches_native_graph() {
    let result=std::process::Command::new("node").current_dir(Path::new(env!("CARGO_MANIFEST_DIR")).parent().unwrap())
    .args(["--experimental-strip-types","--input-type=module","-e",r#"
        import {kinds, category, block, draft,targeted} from './src/components/automation-catalog.ts';
        const ref=crypto.randomUUID();const values={weather:'Any change,10,10',weatherChanged:'Rain,10,10',mcpTool:JSON.stringify({port:3001,tool:'demo',args:{}}),solar:'Sunrise,40,-75',runRoutine:ref,sound:ref,folderImage:ref,setVariable:'count',getVariable:'count',theme:'a'.repeat(32),modNamed:'sodium',worldNamed:'Garden',hotkey:'Ctrl+Shift+8',contains:'abc',equals:'abc',versionIs:'26.4',note:'done'};
        const rows=kinds.map(kind=>{
          const type=category(kind);
          const flow=draft({id:'one',worlds:['Garden']});
          if(kind==='serverStatus'){flow.nodes[0].next=2;flow.nodes.push({...block(2,kind,0,0),instanceInput:3},{...block(3,'instanceValue',0,0),text:'one',playInput:4},{...block(4,'serverValue',0,0),text:'a'.repeat(64)});return [kind,type,flow]}if(kind==='worldValue'||kind==='serverValue'||kind==='launchGame'){
            const source=block(4,kind==='launchGame'?'worldValue':kind,0,0);
            source.text='a'.repeat(64);
            flow.nodes[0].next=2;
            flow.nodes.push({...block(2,'launchGame',0,0),instanceInput:3},{...block(3,'instanceValue',0,0),text:'one',playInput:4},source);
            return [kind,type,flow]
          }
          if(type===7){
const item=block(3,kind,0,0);
const action=block(2,'openPage',300,0);
action.text='view';if(kind==='instanceValue'){item.text='one';action.instanceInput=3}else{const instance=block(4,'instanceValue',0,200);instance.text='one';instance.pageInput=3;flow.nodes.push(instance);action.instanceInput=4}
flow.nodes[0].next=2;flow.nodes.push(action,item);
return [kind,type,flow]
}
const chain=type===0?[kind,'note']:type===1?['manual',kind,'note']:['manual',kind];
          flow.nodes=chain.map((key,i)=>{
            const item=block(i+1,key,0,0);
            if(values[key])item.text=values[key];
            if(i+1<chain.length)item.next=i+2;
            return item;
          });
          if(["toggle","random","weighted","cycle","parallel","radial"].includes(kind)){flow.nodes[1].next=3;flow.nodes[1].alt=4;flow.nodes.push({...block(3,"note",0,0),text:"a"},{...block(4,"note",0,0),text:"b"})}if(targeted.includes(kind)){flow.nodes[1].instanceInput=4;flow.nodes.push({...block(4,'instanceValue',0,0),text:'one'})}return [kind,type,flow];
        });
        console.log(JSON.stringify(rows));
    "#]).output().unwrap();
    assert!(
        result.status.success(),
        "{}",
        String::from_utf8_lossy(&result.stderr)
    );
    let cases: Vec<(Kind, usize, Routine)> = serde_json::from_slice(&result.stdout).unwrap();
    assert!(!cases.is_empty());
    for (kind, category, rule) in &cases {
        assert_eq!(kind.trigger(), *category == 0, "{kind:?}");
        assert_eq!(kind.condition(), *category == 1, "{kind:?}");
        rule.validate().unwrap_or_else(|e| panic!("{kind:?}: {e}"));
    }
    println!("Validated {} editor blocks", cases.len());
}

#[test]
fn typed_inputs_share_data_without_activating_steps() {
    let mut r: Routine = serde_json::from_value(
        json!({"id":"","name":"Pages","revision":0,"enabled":true,"instance":"","world":"","nodes":[
        {"id":1,"kind":"hotkey","text":"Ctrl+8","x":0,"y":0,"next":2},
        {"id":2,"kind":"openPage","instanceInput":3,"pageInput":4,"x":0,"y":0,"next":5},
        {"id":3,"kind":"instanceValue","text":"one","x":0,"y":0},
        {"id":4,"kind":"pageValue","text":"instance:mods","x":0,"y":0},
        {"id":5,"kind":"openPage","instanceInput":3,"text":"settings","x":0,"y":0}
        ]}),
    )
    .unwrap();
    r.validate().unwrap();
    assert_eq!(
        r.resolve(&r.nodes[1]).unwrap(),
        (Kind::OpenInstance, "mods", "one")
    );
    let path = actions::preview(&r, "Launcher", "", 0, false, |_, _| panic!()).unwrap();
    assert_eq!(path.len(), 2);
    assert_eq!(path[0]["detail"], "mods");
    r.nodes[1].instance_input = Some(4);
    assert!(r.validate().is_err());
    r.nodes[1].instance_input = None;
    assert!(r.validate().is_err());
    r.nodes[3].text = "home".into();
    r.validate().unwrap();
    r.nodes[3].text = "https://example.org".into();
    assert!(r.validate().is_err());
    r.nodes[3].text = "home".into();
    r.nodes[2].next = Some(2);
    assert!(r.validate().is_err());
    r.nodes[2].next = None;
    r.nodes[0].next = Some(3);
    assert!(r.validate().is_err());
}

#[test]
fn instance_owns_its_page() {
    let mut r:Routine=serde_json::from_value(json!({"id":"","name":"Nested","revision":0,"instance":"","world":"","enabled":true,"nodes":[
    {"id":1,"kind":"hotkey","text":"Ctrl+8","next":2,"x":0,"y":0},
    {"id":2,"kind":"openPage","text":"view","instanceInput":3,"next":5,"x":0,"y":0},
    {"id":3,"kind":"instanceValue","text":"one","pageInput":4,"x":0,"y":0},
    {"id":4,"kind":"pageValue","text":"instance:mods","x":0,"y":0},
    {"id":5,"kind":"checkMods","instanceInput":3,"x":0,"y":0}
    ]})).unwrap();
    r.validate().unwrap();
    assert_eq!(
        r.resolve(&r.nodes[1]).unwrap(),
        (Kind::OpenInstance, "mods", "one")
    );
    assert_eq!(
        r.resolve(&r.nodes[4]).unwrap(),
        (Kind::CheckMods, "", "one")
    );
    let path = actions::preview(&r, "Launcher", "", 0, false, |_, _| panic!()).unwrap();
    assert_eq!(path[0]["detail"], "mods");
    r.nodes[1].page_input = Some(4);
    assert!(r.validate().is_err());
    r.nodes[1].page_input = None;
    r.nodes[2].page_input = Some(3);
    assert!(r.validate().is_err());
    r.nodes[2].page_input = Some(4);
    r.nodes[3].text = "downloads".into();
    assert!(r.validate().is_err());
    r.nodes[3].text = "instance:settings".into();
    r.validate().unwrap();
    assert_eq!(
        r.resolve(&r.nodes[1]).unwrap(),
        (Kind::OpenInstance, "settings", "one")
    );
}

#[test]
fn direct_play_pins_instance_and_destination() {
    let tmp = Temp::new();
    let dir = tmp.0.join("game");
    let path = dir.join("saves/Garden");
    fs::create_dir_all(&path).unwrap();
    let mut c:InstanceConfig=serde_json::from_value(json!({"id":"one","name":"Game","version":"26.4","directory":dir,"loader":"Fabric","java":"Automatic","memory":2048,"jvmArguments":"","mods":true,"resourcePacks":true,"shaderPacks":true,"config":true,"customResolution":false,"visible":true,"shortcut":false})).unwrap();
    let bytes =
        fastnbt::to_bytes(&json!({"Data":{"LevelName":"The Garden","Version":{"Name":"26.4"}}}))
            .unwrap();
    let mut zip = flate2::write::GzEncoder::new(Vec::new(), flate2::Compression::default());
    zip.write_all(&bytes).unwrap();
    fs::write(path.join("level.dat"), zip.finish().unwrap()).unwrap();
    let key = play::world_key(&c, "Garden").unwrap();
    let mut r: Routine = serde_json::from_value(
        json!({"id":"","name":"Play","revision":0,"instance":"","world":"","enabled":true,"nodes":[
          {"id":1,"kind":"hotkey","text":"Ctrl+9","next":2,"x":0,"y":0},
          {"id":2,"kind":"launchGame","instanceInput":3,"x":0,"y":0},
          {"id":3,"kind":"instanceValue","text":"one","playInput":4,"x":0,"y":0},
          {"id":4,"kind":"worldValue","text":key,"x":0,"y":0}
        ]}),
    )
    .unwrap();
    r.validate().unwrap();
    let item = r.play_source(&r.nodes[1]).unwrap();
    let world = play::resolve(&c, item).unwrap();
    assert_eq!(world.target, "Garden");
    assert_eq!(world.kind, crate::portal::Kind::World);
    c.id = "two".into();
    assert!(play::resolve(&c, item).is_err());
    c.id = "one".into();
    c.version = "1.19.4".into();
    assert!(play::resolve(&c, item).is_err());
    c.version = "26.4".into();
    fs::rename(&path, dir.join("saves/Renamed")).unwrap();
    assert!(play::resolve(&c, item).is_err());
    r.nodes[0].kind = Kind::Closed;
    assert!(r.validate().is_err());
    r.nodes[0].kind = Kind::Hotkey;
    r.nodes[2].play_input = None;
    assert!(r.validate().is_err());
    r.nodes[2].play_input = Some(4);
    let servers =
        fastnbt::to_bytes(&json!({"servers":[{"name":"Test","ip":"play.example.org:24444"}]}))
            .unwrap();
    fs::write(dir.join("servers.dat"), servers).unwrap();
    r.nodes[3].kind = Kind::ServerValue;
    r.nodes[3].text = crate::portal::automation_servers(&c)
        .unwrap()
        .into_iter()
        .find(|(_, name, _)| name == "Test")
        .unwrap()
        .0;
    r.validate().unwrap();
    let server = play::resolve(&c, &r.nodes[3]).unwrap();
    assert_eq!(server.target, "play.example.org:24444");
    assert_eq!(server.kind, crate::portal::Kind::Server);
    fs::remove_file(dir.join("servers.dat")).unwrap();
    assert!(play::resolve(&c, &r.nodes[3]).is_err());
}

#[test]
fn launcher_timer_is_independent_of_game_minutes_and_constrained_to_local_images() {
    let mut r = routine();
    r.instance.clear();
    r.world.clear();
    r.nodes[0].kind = Kind::Interval;
    r.nodes[0].amount = 5;
    r.nodes[1].kind = Kind::Wallpaper;
    r.nodes[1].text = "Next".into();
    r.validate().unwrap();
    let mut e = Event::new(Kind::Every, String::new());
    e.minutes = 5;
    assert!(!r.listens(&e));
    e.kind = Kind::Interval;
    e.value = "4".into();
    assert!(!r.listens(&e));
    e.value = "5".into();
    assert!(r.listens(&e));
    r.nodes[0].amount = 0;
    assert!(r.validate().is_err());
    r.nodes[0].amount = 5;
    for value in ["Image 9", "https://example.invalid", "../file.png"] {
        r.nodes[1].text = value.into();
        assert!(r.validate().is_err());
    }
}

#[test]
fn theme_switches_only_for_its_instance_or_keybind() {
    let mut r = routine();
    r.world.clear();
    r.nodes[0].kind = Kind::Started;
    r.nodes[1].kind = Kind::Theme;
    r.nodes[1].text = "a".repeat(32);
    r.validate().unwrap();
    assert!(r.listens(&Event::new(Kind::Started, "one".into())));
    assert!(!r.listens(&Event::new(Kind::Started, "two".into())));
    r.instance.clear();
    r.nodes[0].kind = Kind::Hotkey;
    r.nodes[0].text = "Ctrl+Shift+8".into();
    r.validate().unwrap();
    let mut e = Event::new(Kind::Hotkey, String::new());
    e.value = "Ctrl+Shift+8".into();
    assert!(r.listens(&e));
    for v in ["", "../wallpaper", "theme:v1:other", "A"] {
        r.nodes[1].text = v.into();
        assert!(r.validate().is_err());
    }
}

#[test]
fn branch_contracts_and_parallel_preview() {
    let mut r:Routine=serde_json::from_value(json!({"id":uid(),"name":"Paths","revision":1,"enabled":true,"instance":"","world":"","nodes":[
 {"id":1,"kind":"hotkey","text":"Ctrl+8","x":0,"y":0,"next":2},
 {"id":2,"kind":"parallel","next":3,"alt":4,"third":5,"fourth":6,"x":0,"y":0},
 {"id":3,"kind":"note","text":"one","x":0,"y":0},
 {"id":4,"kind":"note","text":"two","x":0,"y":0},
 {"id":5,"kind":"note","text":"three","x":0,"y":0},
 {"id":6,"kind":"note","text":"four","x":0,"y":0}]})).unwrap();
    r.validate().unwrap();
    let p = actions::preview(&r, "", "", 0, false, |_, _| panic!("unexpected read")).unwrap();
    assert_eq!(p.len(), 5);
    assert_eq!(p[4]["detail"], "four");
    r.nodes[1].kind = Kind::Cycle;
    for i in 0..12 {
        assert_eq!(logic::route(&r.nodes[1], i), i as usize % 4)
    }
    r.nodes[1].kind = Kind::Weighted;
    r.nodes[1].text = "0,0,0,0".into();
    assert!(r.validate().is_err());
    r.nodes[1].text = "40,30,20,10".into();
    r.validate().unwrap();
    for _ in 0..100 {
        assert!(logic::route(&r.nodes[1], 0) < 4)
    }
    r.nodes[1].fourth = Some(2);
    assert!(r.validate().is_err());
    r.nodes[1].fourth = Some(6);
    r.nodes[1].kind = Kind::Toggle;
    assert!(r.validate().is_err());
}
#[test]
fn variables_and_called_revision_survive_reload() {
    let root = Temp::new();
    let mut db = Store {
        version: 1,
        ..Default::default()
    };
    let mut r = routine();
    r.nodes[0].kind = Kind::Manual;
    r.nodes[1].kind = Kind::SetVariable;
    r.nodes[1].text = "color".into();
    r.validate().unwrap();
    logic::variable(&mut db, &r.nodes[1], "red").unwrap();
    let mut call = r.nodes[1].clone();
    call.kind = Kind::RunRoutine;
    call.text = r.id.clone();
    call.amount = r.revision;
    db.rules.push(r.clone());
    db.positions.insert(logic::position(&r, &call), 1);
    db.save(&root.0).unwrap();
    let mut db = Store::load(&root.0).unwrap();
    assert_eq!(db.positions[&logic::position(&r, &call)], 1);
    r.nodes[1].kind = Kind::GetVariable;
    assert_eq!(logic::variable(&mut db, &r.nodes[1], "").unwrap(), "red");
    assert!(logic::child(&db, &call).is_ok());
    db.rules[0].revision += 1;
    assert!(logic::child(&db, &call).is_err());
    db.rules[0].revision -= 1;
    db.rules[0].nodes[1] = call.clone();
    assert!(logic::child(&db, &call).is_err());
    assert!(!logic::solar("Sunset,90,190"));
    assert!(logic::solar("Sunrise,-35,151"));
}

#[test]
fn grants_follow_arguments_and_weather_ownership() {
    let mut r = routine();
    r.instance.clear();
    r.world.clear();
    r.nodes[0].kind = Kind::WeatherChanged;
    r.nodes[0].text = "Rain,40,-75".into();
    r.nodes[1].kind = Kind::McpTool;
    r.nodes[1].text = json!({"port":3210,"tool":"sample","args":{"id":7}}).to_string();
    r.validate().unwrap();
    assert_eq!(providers::grants(&r), vec![1, 2]);
    let approved = providers::bind(&r);
    let mut event = Event::new(Kind::WeatherChanged, String::new());
    assert!(!r.listens(&event));
    event.id = format!("{}:{}:test", r.id, r.revision);
    assert!(r.listens(&event));
    r.revision += 1;
    assert!(!r.listens(&event));
    r.nodes[1].text = json!({"port":3210,"tool":"sample","args":{"id":8}}).to_string();
    assert_ne!(providers::bind(&r), approved);
    r.nodes[0].breakpoint = true;
    assert!(r.validate().is_err());
    r.nodes[0].breakpoint = false;
    r.nodes[0].text = "Rain,91,-75".into();
    assert!(r.validate().is_err());
}
