use super::*;
use crate::instance_ownership;
use std::{fs, path::Path};

#[test]
fn unknown_settings_and_paths_cannot_be_native_tasks() {
    for t in [
        json!({"type":"edit","source":{"name":"One","minecraft":"1.21.1","loader":"Fabric","memoryMiB":4096},"directory":"any"}),
        json!({"type":"mods","action":"install","url":"https://example.invalid"}),
        json!({"type":"delete","name":"World"}),
    ] {
        assert!(serde_json::from_value::<Task>(t).is_err())
    }
}
#[tokio::test]
#[ignore = "Downloads public pinned Fabric jars into disposable test libraries. Never executes them."]
async fn real_performance_setup() {
    let projects = [
        "fabric-api",
        "sodium",
        "lithium",
        "ferrite-core",
        "immediatelyfast",
        "entityculling",
        "dynamic-fps",
    ]
    .map(str::to_owned);
    let game = "1.21.1";
    let bundle = mods::fetch(game, &projects).await.unwrap();
    crate::fabric_loader::available(game).await.unwrap();
    assert!(crate::get_minecraft_releases()
        .await
        .unwrap()
        .iter()
        .any(|v| v["id"] == game));
    let base = Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("target")
        .join(format!("adaptive-test-{}", uuid::Uuid::new_v4()));
    let root = base.join("data");
    let library = base.join("library");
    fs::create_dir_all(root.join("instances")).unwrap();
    fs::create_dir(&library).unwrap();
    instance_ownership::approve_selected_root_at(&root, &library).unwrap();
    let plan = profile::Plan {
        tier: "performance".into(),
        graphics: "dedicated".into(),
        memory: 3072,
        render: 16,
        simulation: 8,
        fps: 180,
        workers: 5,
    };
    let mut draft = new_instance("Starter".into(), game.into(), "Fabric".into(), plan.memory);
    draft.directory = library.to_string_lossy().into_owned();
    let mut corrupted = bundle.clone();
    corrupted.get_mut("sodium").unwrap()[0] ^= 1;
    assert!(create(&root, draft.clone(), &plan, &projects, &corrupted).is_err());
    assert!(!library.join("starter").exists());
    let config = create(&root, draft, &plan, &projects, &bundle).unwrap();
    assert_eq!(mods::inventory(&config).unwrap().len(), projects.len());
    let options = fs::read_to_string(Path::new(&config.directory).join("options.txt")).unwrap();
    assert_eq!(
        options,
        "renderDistance:16\nsimulationDistance:8\nmaxFps:180\nenableVsync:false\n"
    );
    let config = update(&root, config, Some("Renamed".into()), Some(4096)).unwrap();
    let current = local::managed(&root, &config.id).unwrap();
    assert_eq!(current.name, "Renamed");
    assert_eq!(current.memory, 4096);
    let act = |a, k| mods::apply(&config, a, &[String::from(k)], &bundle);
    assert!(act("remove", "fabric-api").is_err());
    act("disable", "lithium").unwrap();
    assert!(mods::inventory(&config)
        .unwrap()
        .iter()
        .any(|m| m["id"] == "lithium" && m["enabled"] == false));
    act("enable", "lithium").unwrap();
    act("update", "lithium").unwrap();
    act("remove", "lithium").unwrap();
    assert_eq!(mods::inventory(&config).unwrap().len(), projects.len() - 1);
    // Exercise a real replacement as well as the already-current update above.
    let old=crate::bloom_http_client().unwrap()
        .get("https://cdn.modrinth.com/data/gvQqBUqZ/versions/XQJtuOTA/lithium-fabric-0.15.3%2Bmc1.21.1.jar")
        .timeout(std::time::Duration::from_secs(12))
        .send().await.unwrap().error_for_status().unwrap().bytes().await.unwrap();
    let old_path = Path::new(&config.directory).join("mods/previous-lithium.jar");
    fs::write(&old_path, old).unwrap();
    act("update", "lithium").unwrap();
    assert!(!old_path.exists());
    assert_eq!(mods::inventory(&config).unwrap().len(), projects.len());
    act("remove", "lithium").unwrap();
    act("install", "lithium").unwrap();
    assert!(act("install", "../other").is_err());
    let player = uuid::Uuid::new_v4().to_string();
    local::remember(&root, &player, &config).unwrap();
    local::changes(&root, &player, Some((&config.id, false))).unwrap();
    assert!(!local::managed(&root, &config.id).unwrap().visible);
    local::changes(&root, &player, Some((&config.id, true))).unwrap();
    assert!(local::managed(&root, &config.id).unwrap().visible);
    fs::remove_dir_all(base).unwrap();
}
