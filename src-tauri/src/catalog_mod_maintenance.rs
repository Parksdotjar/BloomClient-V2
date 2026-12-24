use super::{
    commit_mod_additions, download_file, incompatible, plan_dependencies_with_pins, protected_mod,
    scan_mods, source_id, stage_mods, Action, Catalog, CheckedFile, CompatibilityReport, Selected,
    Selection, Stage, STALE,
};
use crate::{
    content_downloads, content_transfer, instance_actions, workspace_install,
    workspace_player::PlayerFile, InstanceConfig, ModrinthVersion,
};
use std::{
    collections::{BTreeMap, BTreeSet, HashMap},
    fs,
    io::{Cursor, Read, Seek},
    path::{Path, PathBuf},
    sync::{
        atomic::{AtomicBool, Ordering},
        Arc,
    },
};

fn safe_mod_filename(name: &str) -> bool {
    name.ends_with(".jar")
        && crate::workspace_player::safe_content_name(name, ".jar")
        && !crate::cosmetics::is_managed_file(name)
}

struct LocalMod {
    source: PathBuf,
    file: CheckedFile,
    enable_from: Option<String>,
}

fn local_mod(
    config: &InstanceConfig,
    source: PathBuf,
    enable_from: Option<String>,
) -> Result<LocalMod, String> {
    let name = source
        .file_name()
        .and_then(|name| name.to_str())
        .and_then(|name| {
            if enable_from.is_some() {
                name.strip_suffix(".disabled")
            } else {
                Some(name)
            }
        })
        .filter(|name| safe_mod_filename(name))
        .ok_or("Choose a regular Fabric .jar file with a valid filename.")?
        .to_owned();
    let meta = fs::symlink_metadata(&source).map_err(|_| format!("Could not read {name}."))?;
    if !meta.is_file() || instance_actions::linked(&meta) {
        return Err(format!("{name} must be a regular local file."));
    }
    let file = super::super::inspect_file(config, "mods", &source, name, &meta);
    if file.mod_id.is_none() || file.fingerprint.is_none() {
        return Err(format!(
            "{} is not a readable Fabric client mod.",
            file.file_name
        ));
    }
    Ok(LocalMod {
        source,
        file,
        enable_from,
    })
}

async fn scan(config: &InstanceConfig) -> Result<CompatibilityReport, String> {
    let config = config.clone();
    tauri::async_runtime::spawn_blocking(move || scan_mods(&config))
        .await
        .map_err(|_| "The Mods inventory could not be read.")?
}

fn selected(
    name: String,
    version: Arc<ModrinthVersion>,
    file: PlayerFile,
    enable_from: Option<String>,
) -> Selected {
    Selected {
        action: Action {
            name,
            version: version.version_number.clone(),
            file_name: file.file_name.clone(),
            kind: if enable_from.is_some() {
                "enable"
            } else {
                "install"
            },
            required_by: BTreeSet::new(),
        },
        version,
        file,
        enable_from,
    }
}

fn intended_file(picked: &Selected) -> CheckedFile {
    CheckedFile {
        category: "mods",
        file_name: picked.file.file_name.clone(),
        size: picked.file.size,
        enabled: true,
        state: super::super::FileState::Verified,
        message: String::new(),
        can_keep_local: false,
        duplicate_group: None,
        project_id: picked.file.project_id.clone(),
        version_id: picked.file.version_id.clone(),
        fingerprint: Some(picked.file.sha512.clone()),
        mod_id: None,
        mod_name: Some(picked.action.name.clone()),
    }
}

fn local_version(version: String) -> ModrinthVersion {
    ModrinthVersion {
        id: String::new(),
        project_id: None,
        version_number: version,
        version_type: String::new(),
        game_versions: Vec::new(),
        loaders: Vec::new(),
        date_published: String::new(),
        dependencies: Vec::new(),
        files: Vec::new(),
    }
}

fn reachable(
    report: &CompatibilityReport,
    versions: &HashMap<String, ModrinthVersion>,
    mut names: BTreeSet<String>,
) -> BTreeSet<String> {
    let mut next: Vec<_> = names.iter().cloned().collect();
    while let Some(name) = next.pop() {
        let Some(version) = report
            .files
            .iter()
            .find(|file| file.enabled && file.file_name == name)
            .and_then(|file| super::matched_version(file, versions))
        else {
            continue;
        };
        for dep in version
            .dependencies
            .iter()
            .filter(|dep| dep.dependency_type == "required")
        {
            for file in report.files.iter().filter(|file| {
                file.enabled
                    && super::dependency_matches(
                        dep,
                        file.project_id.as_deref(),
                        file.version_id.as_deref(),
                    )
            }) {
                if names.insert(file.file_name.clone()) {
                    next.push(file.file_name.clone());
                }
            }
        }
    }
    names
}

pub(super) async fn resolve_additions(
    report: &mut CompatibilityReport,
    versions: &HashMap<String, ModrinthVersion>,
    mut selection: Selection,
    direct: BTreeSet<String>,
    catalog: &mut Catalog,
    pins: &[PlayerFile],
) -> Result<Selection, String> {
    super::super::assess(report, versions, &[]);
    let roots = reachable(report, versions, direct.clone());
    for file in report
        .files
        .iter()
        .filter(|file| file.enabled && roots.contains(&file.file_name))
    {
        if file.duplicate_group.is_some() {
            return Err(format!(
                "Choose one enabled version of {} in Mods before installing.",
                file.file_name
            ));
        }
        // Existing dependencies still need their providers, but a conflict
        // between two unchanged files belongs in the separate maintenance review.
        if !direct.contains(&file.file_name) {
            continue;
        }
        if let Some(version) = super::matched_version(file, versions) {
            if let Some(conflict) = report.files.iter().find(|other| {
                other.enabled && other.file_name != file.file_name
                    && super::matched_version(other, versions).is_some_and(|other| {
                        incompatible(version, other) || incompatible(other, version)
                    })
            }) {
                return Err(format!("{} conflicts with {}. Choose compatible versions in Mods.",
                    file.file_name, conflict.file_name));
            }
        }
    }
    report
        .missing_dependencies
        .retain(|dep| dep.required_by.iter().any(|name| roots.contains(name)));
    let plan = plan_dependencies_with_pins(report, versions, catalog, pins, true).await;
    if let Some(issue) = plan.review.issues.first() {
        return Err(issue.clone());
    }
    if let Some(dependency) = plan
        .selection
        .values()
        .find(|dep| dep.enable_from.is_some())
    {
        return Err(format!(
            "Enable {} in Mods first. You chose to keep that dependency disabled.",
            dependency.action.name
        ));
    }
    for (project, dep) in plan.selection {
        if selection.insert(project, dep).is_some() {
            return Err(
                "The mods require conflicting releases. Review the installed versions.".into(),
            );
        }
    }
    if selection
        .values()
        .any(|item| protected_mod(pins, &item.file.file_name, item.file.project_id.as_deref()))
    {
        return Err(
            "This file is pinned to the installed pack release. Update it with the pack.".into(),
        );
    }
    Ok(selection)
}

fn apply_additions(
    config: &InstanceConfig,
    report: &CompatibilityReport,
    selection: &Selection,
    replacements: &BTreeMap<String, String>,
    local_sources: &BTreeMap<String, PathBuf>,
    cancel: &AtomicBool,
    on_file: impl FnMut(usize, u64),
) -> Result<(), String> {
    if selection.is_empty() {
        return Ok(());
    }
    let stage = stage_mods(
        config,
        report,
        selection,
        replacements,
        local_sources,
        cancel,
        on_file,
    )?;
    if cancel.load(Ordering::SeqCst) {
        return Err("__cancelled__".into());
    }
    let current = crate::load_instance(&config.id)?;
    if replacements.is_empty() {
        commit_mod_additions(&current, report, selection, &stage)
    } else {
        super::maintenance::commit_updates(&current, report, selection, replacements, &stage).map(|_| ())
    }
}

// The renderer can suggest a filename, but cannot authorize removing a
// different project. Staging also checks the downloaded Fabric ID against it.
fn replacement_target(
    files: &[CheckedFile],
    project: &str,
    reviewed: &content_downloads::ReviewedFile,
    pins: &[PlayerFile],
) -> Result<Option<String>, String> {
    let Some(name) = reviewed.replace_file.as_deref() else { return Ok(None) };
    let old = files.iter().find(|f| f.file_name == name && f.enabled).ok_or(STALE)?;
    if old.mod_id.is_none() || old.fingerprint.is_none() || old.duplicate_group.is_some()
        || old.project_id.as_deref().is_some_and(|id| id != project)
        || files.iter().any(|f| f.enabled && f.file_name != name &&
            (f.project_id.as_deref() == Some(project) || f.mod_id == old.mod_id))
    {
        return Err("Review the installed versions in Mods before replacing this file.".into());
    }
    if protected_mod(pins, name, Some(project)) || crate::cosmetics::is_managed_file(name) {
        return Err("This version is managed. Use its normal update or repair action.".into());
    }
    if old.version_id.as_deref() == Some(&reviewed.version_id)
        || reviewed.sha512.as_ref().is_some_and(|hash| old.fingerprint.as_ref().is_some_and(|h| h.eq_ignore_ascii_case(hash)))
    {
        return Err("Already installed.".into());
    }
    Ok(Some(name.to_owned()))
}

pub(crate) fn install_catalog(
    app: &tauri::AppHandle,
    task: &content_downloads::ContentDownload,
    config: &InstanceConfig,
    cancel: &AtomicBool,
) -> Result<Option<String>, String> {
    let _edit = workspace_install::updates::edit_lease(&config.id)?;
    let pins = workspace_install::updates::mod_maintenance_pins(config)?;
    content_downloads::progress(
        app,
        &task.id,
        3,
        "Checking required dependencies".into(),
        0,
        0,
        0,
    );
    let result = tauri::async_runtime::block_on(async {
        let mut working = scan(config).await?;
        let mut versions = super::super::lookup_versions(&working.files).await?;
        let physical = working.clone();
        super::super::assess(&mut working, &versions, &[]);
        let mut catalog = Catalog::default();
        let project = task.project_id.as_str();
        if !source_id(project) {
            return Err("This mod has an invalid catalog identifier.".into());
        }
        let mut selection = Selection::new();
        let title = catalog.title(project).await;
        let mut replacements = BTreeMap::new();
        if let Some(reviewed) = &task.reviewed {
            let mut reviewed = reviewed.clone();
            if reviewed.replace_file.is_none() {
                if let Some(existing) = working.files.iter().find(|file|
                    file.enabled && file.project_id.as_deref() == Some(project)
                    && file.version_id.as_ref() != Some(&reviewed.version_id))
                {
                    reviewed.replace_file = Some(existing.file_name.clone());
                    replacement_target(&working.files, project, &reviewed, &pins)?;
                    if !review_change(config, existing, &reviewed.name, reviewed.sha512.as_deref(),
                        &mut |q| crate::file_choice::ask(app, cancel, q))? {
                        return Ok(None);
                    }
                }
            }
            if let Some(old) = replacement_target(&working.files, project, &reviewed, &pins)? {
                working.files.retain(|f| f.file_name != old);
                replacements.insert(old, reviewed.name.clone());
            }
        }
        let root_name = if let Some(current) = working
            .files
            .iter()
            .find(|file| file.enabled && file.project_id.as_deref() == Some(project))
        {
            if task.reviewed.as_ref().is_some_and(|r| current.version_id.as_ref() != Some(&r.version_id)) {
                return Err("A different version is installed. Refresh Mods and confirm the replacement.".into());
            }
            current.file_name.clone()
        } else {
            let version = if let Some(reviewed) = &task.reviewed {
                catalog.version(&reviewed.version_id).await?
            } else {
                catalog.compatible(project, &config.version).await?
                    .ok_or_else(|| format!("{title} has no compatible Fabric release for Minecraft {}.", config.version))?
            };
            if version.project_id.as_deref() != Some(project) { return Err("Catalog project changed.".into()); }
            let file = download_file(&version, &config.version)
                .ok_or_else(|| format!("{title} has no verified mod download."))?;
            if let Some(reviewed) = &task.reviewed {
                reviewed.verify(&version.id, &file.file_name, file.size, &file.sha512)?;
            }
            if working.files.iter().any(|existing| {
                existing.file_name.eq_ignore_ascii_case(&file.file_name)
                    || (!existing.enabled && existing.project_id.as_deref() == Some(project))
            }) {
                return Err(format!(
                    "A copy of {title} is already in Mods. Enable or review that file first."
                ));
            }
            let root = selected(title.clone(), version.clone(), file, None);
            let name = root.file.file_name.clone();
            versions.insert(root.file.sha512.clone(), version.as_ref().clone());
            working.files.push(intended_file(&root));
            selection.insert(project.to_owned(), root);
            name
        };
        let selection = resolve_additions(
            &mut working,
            &versions,
            selection,
            BTreeSet::from([root_name]),
            &mut catalog,
            &pins,
        )
        .await?;
        Ok::<_, String>(Some((physical, selection, title, replacements)))
    })?;
    let Some((physical, selection, title, replacements)) = result else { return Ok(None); };
    let only_reviewed = selection.len() == 1 && selection.get(&task.project_id).is_some_and(|item|
        task.reviewed.as_ref().and_then(|file| file.sha512.as_deref()).is_some_and(|hash| hash.eq_ignore_ascii_case(&item.file.sha512)));
    if !selection.is_empty() && !only_reviewed {
        let files = selection.values().map(|item| format!("{}  ({})", item.file.file_name, item.version.id)).collect::<Vec<_>>().join("\n");
        crate::confirm_catalog_files(&title, &files)?;
    }
    let total = selection.values().map(|item| item.file.size).sum();
    apply_additions(
        config,
        &physical,
        &selection,
        &replacements,
        &BTreeMap::new(),
        cancel,
        |done, bytes| {
            let progress = 8 + (done * 88 / selection.len().max(1)) as u8;
            content_downloads::progress(
                app,
                &task.id,
                progress,
                format!("Installing {title}"),
                bytes,
                total,
                0,
            );
        },
    )?;
    Ok(Some(title))
}

type Ask<'a> = &'a mut dyn FnMut(crate::file_choice::Question) -> Result<crate::file_choice::Choice, String>;

fn review_change(config: &InstanceConfig, existing: &CheckedFile, incoming: &str,
    fingerprint: Option<&str>, ask: Ask<'_>) -> Result<bool, String> {
    use crate::file_choice::{Choice, File, Question};
    let describe = |source: &str, hash: Option<&str>| hash.and_then(|h| h.get(..10))
        .map_or_else(|| source.to_owned(), |prefix| format!("{source} · {prefix}"));
    let question = Question {
        instance: config.name.clone(), item: "mod".into(),
        current: vec![File { name: existing.file_name.clone(), detail: describe("Installed", existing.fingerprint.as_deref()) }],
        incoming: File { name: incoming.into(), detail: describe("New file", fingerprint) },
        note: "Keep your installed version or replace it. Delight will check dependencies before applying changes.".into()
    };
    match ask(question)? {
        Choice::Keep { index: 0 } => Ok(false),
        Choice::Replace => Ok(true),
        _ => Err("__cancelled__".into()),
    }
}

pub(crate) fn install_batch(app: &tauri::AppHandle, config: &InstanceConfig, paths: Vec<PathBuf>) -> Result<Vec<String>, String> {
    if paths.len() <= 1 { return install_local(config, paths, None); }
    let mut local: Vec<LocalMod> = Vec::new();
    let mut ask = |q| crate::file_choice::ask(app, &AtomicBool::new(false), q);
    for path in paths {
        let next = local_mod(config, path, None)?;
        if let Some(first) = local.iter_mut().find(|file| file.file.mod_id == next.file.mod_id) {
            if first.file.fingerprint != next.file.fingerprint {
                use crate::file_choice::{Choice, File, Question};
                let label = |item: &LocalMod| File {
                    name: item.file.file_name.clone(),
                    detail: format!("Selected file · {}", item.file.fingerprint.as_deref().and_then(|s| s.get(..10)).unwrap_or("Local")),
                };
                match ask(Question {
                    instance: config.name.clone(), item: "mod".into(),
                    current: vec![label(first)], incoming: label(&next),
                    note: "The files you dropped include two versions. Only one can be added to Mods.".into()
                })? {
                    Choice::Keep { index: 0 } => {}
                    Choice::Replace => *first = next,
                    _ => return Err("__cancelled__".into()),
                }
            }
        } else { local.push(next); }
    }
    install_local_mods(config, local, false, Some(&mut ask))
}

pub(crate) fn install_local(
    config: &InstanceConfig,
    paths: Vec<PathBuf>,
    enable_from: Option<String>,
) -> Result<Vec<String>, String> {
    let local = paths
        .into_iter()
        .map(|path| local_mod(config, path, enable_from.clone()))
        .collect::<Result<Vec<_>, _>>()?;
    install_local_mods(config, local, false, None)
}

pub(crate) fn replace_local(config: &InstanceConfig, path: PathBuf) -> Result<Vec<String>, String> {
    install_local_mods(config, vec![local_mod(config, path, None)?], true, None)
}

pub(crate) fn install_local_verified(
    app: &tauri::AppHandle,
    config: &InstanceConfig,
    path: PathBuf,
    expected_sha512: &str,
) -> Result<bool, String> {
    let local = local_mod(config, path, None)?;
    if local.file.fingerprint.as_deref() != Some(expected_sha512) {
        return Err("The source mod changed. Review the file and try again.".into());
    }
    install_local_mods(config, vec![local], false, Some(&mut |q| crate::file_choice::ask(app, &AtomicBool::new(false), q))).map(|names| !names.is_empty())
}

fn install_local_mods(
    config: &InstanceConfig,
    local: Vec<LocalMod>,
    allow_replace: bool,
    mut ask: Option<Ask<'_>>,
) -> Result<Vec<String>, String> {
    let _edit = workspace_install::updates::edit_lease(&config.id)?;
    let pins = workspace_install::updates::mod_maintenance_pins(config)?;
    let (physical, selection, sources, names, replacements) = tauri::async_runtime::block_on(async {
        let physical = scan(config).await?;
        let mut working = physical.clone();
        let mut direct = BTreeSet::new();
        let mut replacements = BTreeMap::new();
        for item in &local {
            let filename = &item.file.file_name;
            if item.enable_from.is_none() && working.files.iter().any(|file| file.fingerprint == item.file.fingerprint) {
                continue;
            }
            let existing: Vec<_> = working.files.iter()
                .filter(|file| file.enabled && file.mod_id == item.file.mod_id)
                .collect();
            if !existing.is_empty() {
                if existing.len() != 1 || !physical.files.iter().any(|file| file.file_name == existing[0].file_name) {
                    return Err("Choose one enabled version in Mods before installing this file.".into());
                }
                if item.enable_from.is_some() || (local.len() != 1 && ask.is_none()) {
                    return Err("A version is already enabled. Import the replacement by itself or use Update all.".into());
                }
                let old = existing[0].file_name.clone();
                if protected_mod(&pins, &old, None) || crate::cosmetics::is_managed_file(&old) {
                    return Err("This version is managed. Use its normal update or repair action.".into());
                }
                if !allow_replace {
                    let Some(prompt) = ask.as_deref_mut() else {
                        return Err(format!("Replace installed mod: {} is already enabled.", old));
                    };
                    if !review_change(config, existing[0], filename, item.file.fingerprint.as_deref(), prompt)? {
                        continue;
                    }
                }
                replacements.insert(old.clone(), filename.clone());
                working.files.retain(|file| file.file_name != old);
            } else if allow_replace {
                return Err("The mod to replace changed. Drop the file again.".into());
            }
            if let Some(copy) = working
                .files
                .iter()
                .find(|file| file.file_name.eq_ignore_ascii_case(filename))
            {
                if item.enable_from.is_none() && copy.fingerprint == item.file.fingerprint {
                    continue;
                }
                return Err(format!("A file named {filename} already exists in Mods."));
            }
            if !direct.insert(filename.clone()) {
                return Err(format!("Select a single file named {filename}."));
            }
            working
                .files
                .retain(|file| Some(&file.file_name) != item.enable_from.as_ref());
            working.files.push(item.file.clone());
        }
        if direct.is_empty() {
            return Ok((physical, Selection::new(), BTreeMap::new(), Vec::new(), replacements));
        }
        let versions = match super::super::lookup_versions(&working.files).await {
            Ok(versions) => versions,
            // Explicit local installs can still proceed if the staged Fabric
            // metadata verifies their requirements against local files.
            Err(_) if pins.is_empty() => HashMap::new(),
            Err(error) => return Err(error),
        };
        super::super::assess(&mut working, &versions, &[]);
        let mut selection = Selection::new();
        let mut sources = BTreeMap::new();
        for item in local
            .iter()
            .filter(|item| direct.contains(&item.file.file_name))
        {
            let file = working
                .files
                .iter()
                .find(|file| file.file_name == item.file.file_name)
                .ok_or(STALE)?;
            let sha512 = file.fingerprint.as_ref().ok_or(STALE)?;
            let version = versions.get(sha512);
            if version.is_some() && file.project_id.is_none() {
                return Err(format!("{} {}", file.file_name, file.message));
            }
            let meta = content_transfer::manifest(&item.source, "mods")?.ok_or(STALE)?;
            let title = file
                .mod_name
                .clone()
                .unwrap_or_else(|| file.file_name.clone());
            let player_file = PlayerFile {
                category: "mods".into(),
                file_name: file.file_name.clone(),
                enabled: true,
                size: file.size,
                source: if version.is_some() {
                    "modrinth"
                } else {
                    "local"
                }
                .into(),
                sha512: sha512.clone(),
                project_id: file.project_id.clone(),
                version_id: file.version_id.clone(),
                download_url: None,
            };
            let version = version.cloned().unwrap_or_else(|| {
                local_version(meta["version"].as_str().unwrap_or("Local file").into())
            });
            let key = player_file
                .project_id
                .clone()
                .unwrap_or_else(|| format!("local:{}", file.file_name));
            if selection
                .insert(
                    key,
                    selected(
                        title,
                        Arc::new(version),
                        player_file,
                        item.enable_from.clone(),
                    ),
                )
                .is_some()
            {
                return Err(format!("Select one version of {}.", file.file_name));
            }
            if item.enable_from.is_none() {
                sources.insert(file.file_name.clone(), item.source.clone());
            }
        }
        let names = direct.iter().cloned().collect();
        let selection = resolve_additions(
            &mut working,
            &versions,
            selection,
            direct,
            &mut Catalog::default(),
            &pins,
        )
        .await?;
        Ok::<_, String>((physical, selection, sources, names, replacements))
    })?;
    apply_additions(
        config, &physical, &selection, &replacements, &sources,
        &AtomicBool::new(false), |_, _| {},
    )?;
    Ok(names)
}

// An archive owns the versions it ships. Complete required dependencies
// without moving or upgrading the files it selected.
pub(crate) fn complete_pack_import(
    config: &InstanceConfig,
    cancel: &AtomicBool,
) -> Result<(), String> {
    let (physical, selection, remaining) = tauri::async_runtime::block_on(async {
        let physical = scan(config).await?;
        let mut working = physical.clone();
        let versions = super::super::lookup_versions(&working.files).await?;
        super::super::assess(&mut working, &versions, &[]);
        let plan =
            plan_dependencies_with_pins(&working, &versions, &mut Catalog::default(), &[], true).await;
        if let Some(item) = plan
            .selection
            .values()
            .find(|item| item.enable_from.is_some())
        {
            return Err(format!(
                "{} is disabled. Review dependencies in Mods.",
                item.action.name
            ));
        }
        Ok::<_, String>((
            physical,
            plan.selection,
            plan.review.issues.into_iter().next(),
        ))
    })?;
    // This new instance has no published record to reload yet. Use its private
    // install directory and the same inventory and file checks as Add Mods.
    if !selection.is_empty() {
        let stage = stage_mods(
            config, &physical, &selection, &BTreeMap::new(), &BTreeMap::new(), cancel, |_, _| {},
        )?;
        if cancel.load(Ordering::SeqCst) {
            return Err("__cancelled__".into());
        }
        commit_mod_additions(config, &physical, &selection, &stage)?;
    }
    remaining.map_or(Ok(()), Err)
}

const NESTED_JAR_BUDGET: u64 = 128 * 1024 * 1024;

pub(crate) fn collect_providers(
    input: impl Read + Seek,
    providers: &mut BTreeMap<String, BTreeSet<String>>,
    budget: &mut u64,
    depth: usize,
) {
    let Ok(mut archive) = zip::ZipArchive::new(input) else {
        return;
    };
    let meta = {
        let Ok(entry) = archive.by_name("fabric.mod.json") else {
            return;
        };
        if entry.size() > 256 * 1024 {
            return;
        }
        let mut bytes = Vec::new();
        if entry.take(256 * 1024 + 1).read_to_end(&mut bytes).is_err() || bytes.len() > 256 * 1024 {
            return;
        }
        let Ok(meta) = content_transfer::parse_fabric_metadata(&bytes) else {
            return;
        };
        meta
    };
    if meta["environment"] == "server" {
        return;
    }
    let version = meta["version"].as_str().unwrap_or_default();
    if let Some(id) = super::fabric_primary_id(&meta) {
        providers
            .entry(id.to_owned())
            .or_default()
            .insert(version.to_owned());
    }
    if let Some(aliases) = meta["provides"].as_array() {
        for alias in aliases.iter().filter_map(serde_json::Value::as_str) {
            providers
                .entry(alias.to_owned())
                .or_default()
                .insert(version.to_owned());
        }
    }
    if depth == 4 {
        return;
    }
    if let Some(jars) = meta["jars"].as_array() {
        for name in jars.iter().filter_map(|entry| entry["file"].as_str()) {
            let Ok(entry) = archive.by_name(name) else {
                continue;
            };
            let size = entry.size();
            if size > *budget || size > 32 * 1024 * 1024 {
                *budget = 0;
                return;
            }
            *budget -= size;
            let mut bytes = Vec::new();
            if entry.take(size + 1).read_to_end(&mut bytes).is_ok() && bytes.len() as u64 == size {
                collect_providers(Cursor::new(bytes), providers, budget, depth + 1);
            }
        }
    }
}

fn numeric_version(value: &str) -> Option<Vec<u32>> {
    let value = value.split_once('+').map_or(value, |(version, _)| version);
    let mut parts = value
        .split('.')
        .map(str::parse)
        .collect::<Result<Vec<u32>, _>>()
        .ok()?;
    while parts.last() == Some(&0) {
        parts.pop();
    }
    Some(parts)
}

fn fabric_semver(value: &str) -> Option<(semver::Version, bool)> {
    if let Ok(version) = semver::Version::parse(value) {
        return Some((version, false));
    }
    let split = value.find(['-', '+']).unwrap_or(value.len());
    let (core, suffix) = value.split_at(split);
    let parts = core.split('.').count();
    if !(1..=3).contains(&parts) {
        return None;
    }
    let empty_prerelease = suffix == "-";
    let suffix = if empty_prerelease { "-0" } else { suffix };
    let padded = format!("{core}{}{suffix}", ".0".repeat(3 - parts));
    Some((semver::Version::parse(&padded).ok()?, empty_prerelease))
}

fn compare_versions(actual: &str, expected: &str) -> Option<std::cmp::Ordering> {
    if let (Some((actual, empty_actual)), Some((expected, empty_expected))) =
        (fabric_semver(actual), fabric_semver(expected))
    {
        return Some(actual.cmp_precedence(&expected).then_with(|| empty_expected.cmp(&empty_actual)));
    }
    Some(numeric_version(actual)?.cmp(&numeric_version(expected)?))
}

// When Fabric has a predicate we don't understand, verify the provider's
// presence and leave the specialized version comparison to Fabric Loader.
fn version_term(version: &str, term: &str) -> Option<bool> {
    if term == "*" {
        return Some(true);
    }
    for (operator, expected) in [">=", "<=", ">", "<", "="]
        .into_iter()
        .filter_map(|operator| term.strip_prefix(operator).map(|value| (operator, value)))
    {
        if operator == "=" {
            return if version == expected {
                Some(true)
            } else {
                Some(compare_versions(version, expected)?.is_eq())
            };
        }
        let order = compare_versions(version, expected)?;
        return Some(match operator {
            ">=" => !order.is_lt(),
            "<=" => !order.is_gt(),
            ">" => order.is_gt(),
            _ => order.is_lt(),
        });
    }
    if let Some(prefix) = term.strip_suffix(".x").or_else(|| term.strip_suffix(".*")) {
        let base = prefix
            .split('.')
            .map(str::parse)
            .collect::<Result<Vec<u32>, _>>()
            .ok()?;
        let mut actual = numeric_version(version)?;
        actual.resize(actual.len().max(base.len()), 0);
        return Some(actual.starts_with(&base));
    }
    if let Some(value) = term.strip_prefix('~').or_else(|| term.strip_prefix('^')) {
        // Fabric ranges compare the full lower bound, including an empty prerelease
        // such as ~26.3-, then constrain the numeric major or minor components.
        let lower_bound = compare_versions(version, value)?;
        let components = |text: &str| numeric_version(text.split(['-', '+']).next()?);
        let actual = components(version)?;
        let expected = components(value)?;
        let width = if term.starts_with('~') { 2 } else { 1 };
        return Some(!lower_bound.is_lt()
            && (0..width).all(|index| actual.get(index).unwrap_or(&0) == expected.get(index).unwrap_or(&0)));
    }
    if version == term {
        return Some(true);
    }
    Some(compare_versions(version, term)?.is_eq())
}

pub(crate) fn version_matches(version: &str, predicate: &serde_json::Value, unknown_matches: bool) -> bool {
    let matches = |text: &str| {
        text.split_whitespace()
            .all(|term| version_term(version, term).unwrap_or(unknown_matches))
    };
    match predicate {
        serde_json::Value::String(value) => matches(value),
        serde_json::Value::Array(values) => values
            .iter()
            .filter_map(serde_json::Value::as_str)
            .any(matches),
        _ => unknown_matches,
    }
}

type Providers = BTreeMap<String, BTreeSet<String>>;

pub(crate) fn has_provider(
    providers: &Providers,
    id: &str,
    predicate: &serde_json::Value,
    unknown_matches: bool,
) -> bool {
    providers.get(id).is_some_and(|versions| {
        versions
            .iter()
            .any(|version| version_matches(version, predicate, unknown_matches))
    })
}

pub(super) struct StagedIssue {
    pub(super) files: BTreeSet<String>,
    pub(super) message: String,
}

impl From<&str> for StagedIssue {
    fn from(message: &str) -> Self {
        Self { files: BTreeSet::new(), message: message.into() }
    }
}

fn merge_providers(target: &mut Providers, source: &Providers) {
    for (id, versions) in source {
        target.entry(id.clone()).or_default().extend(versions.iter().cloned());
    }
}

pub(super) fn check_staged_fabric_requirements(
    config: &InstanceConfig,
    report: &CompatibilityReport,
    stage: &Stage,
    selection: &Selection,
    replacements: &BTreeMap<String, String>,
) -> Result<(), StagedIssue> {
    let mut providers = BTreeMap::<_, BTreeSet<_>>::new();
    providers.insert("minecraft".into(), BTreeSet::from([config.version.clone()]));
    if let Some(version) = &report.loader_version {
        providers.insert("fabricloader".into(), BTreeSet::from([version.clone()]));
        // An official Fabric Loader can itself be a nested provider.
        super::super::runtime::add_loader_providers(&mut providers, version);
    }
    let mut budget = NESTED_JAR_BUDGET;
    let mods = Path::new(&config.directory).join("mods");
    let installed: Vec<_> = report
        .files
        .iter()
        .filter(|file| {
            file.category == "mods"
                && file.enabled
                && (file.mod_id.is_some() || file.state == super::super::FileState::Managed)
        })
        .collect();
    let mut replaced = BTreeMap::new();
    for file in &installed {
        if let Ok(input) = fs::File::open(mods.join(&file.file_name)) {
            let destination = match replacements.get(&file.file_name) {
                Some(next) => replaced.entry(next.clone()).or_insert_with(Providers::new),
                None => &mut providers,
            };
            collect_providers(input, destination, &mut budget, 0);
        }
    }
    let mut previous = providers.clone();
    for removed in replaced.values() {
        merge_providers(&mut previous, removed);
    }
    let mut incoming = BTreeMap::new();
    for picked in selection.values() {
        let path = stage.0.join(&picked.file.file_name);
        let input = fs::File::open(path).map_err(|_| STALE)?;
        let mut declared = Providers::new();
        collect_providers(input, &mut declared, &mut budget, 0);
        merge_providers(&mut providers, &declared);
        incoming.insert(picked.file.file_name.clone(), declared);
    }
    for picked in selection.values() {
        let path = stage.0.join(&picked.file.file_name);
        let meta = content_transfer::manifest(&path, "mods").map_err(|error| StagedIssue { files: BTreeSet::new(), message: error })?.ok_or(STALE)?;
        if let Some(required) = meta["depends"].as_object() {
            for (id, predicate) in required {
                if id == "java" || (id == "fabricloader" && report.loader_version.is_none()) {
                    continue;
                }
                if !has_provider(&providers, id, predicate, true) {
                    let name = &picked.action.name;
                    if budget == 0 && !providers.contains_key(id) {
                        return Err(StagedIssue::from("Could not verify every bundled Fabric dependency."));
                    }
                    return Err(StagedIssue {
                        files: BTreeSet::from([picked.file.file_name.clone()]),
                        message: if id == "mixinextras" {
                            format!("Check Fabric Loader for {name}. Its bundled MixinExtras could not be verified.")
                        } else {
                            format!("{name} needs a compatible {id}.")
                        },
                    });
                }
            }
        }
        if let Some(breaks) = meta["breaks"].as_object() {
            if let Some(id) = breaks.iter().find_map(|(id, predicate)| {
                has_provider(&providers, id, predicate, false).then_some(id)
            }) {
                return Err(StagedIssue {
                    files: BTreeSet::from([picked.file.file_name.clone()]),
                    message: format!("{} conflicts with {id}.", picked.action.name),
                });
            }
        }
    }
    for file in installed
        .into_iter()
        .filter(|file| !replacements.contains_key(&file.file_name))
    {
        let Ok(Some(meta)) = content_transfer::manifest(&mods.join(&file.file_name), "mods") else {
            continue;
        };
        if let Some(dependencies) = meta["depends"].as_object() {
            if let Some((id, predicate)) = dependencies.iter().find(|(id, predicate)| {
                has_provider(&previous, id, predicate, true)
                    && !has_provider(&providers, id, predicate, true)
            }) {
                return Err(StagedIssue {
                    files: replaced.iter().filter(|(_, declared)| has_provider(declared, id, predicate, true))
                        .map(|(name, _)| name.clone()).collect(),
                    message: format!("{} still needs its installed {id} version.", file.mod_name.as_deref().unwrap_or(&file.file_name)),
                });
            }
        }
        if let Some(breaks) = meta["breaks"].as_object() {
            if let Some((id, predicate)) = breaks.iter().find(|(id, predicate)| {
                !has_provider(&previous, id, predicate, false)
                    && has_provider(&providers, id, predicate, false)
            }) {
                return Err(StagedIssue {
                    files: incoming.iter().filter(|(_, declared)| has_provider(declared, id, predicate, false))
                        .map(|(name, _)| name.clone()).collect(),
                    message: {
                        let name = file.mod_name.as_deref().unwrap_or(&file.file_name);
                        if config.featured_pack.as_ref().is_some_and(|pack|
                            protected_mod(&pack.mods, &file.file_name, file.project_id.as_deref()))
                        {
                            format!("{name} blocks {id}. This pack requires {name}. Use a different instance or a compatible release.")
                        } else {
                            format!("{name} ({}) blocks {id}. Review the two versions in Mods.", file.file_name)
                        }
                    },
                });
            }
        }
    }
    Ok(())
}

#[cfg(test)]
mod catalog_replace_tests {
    use super::*;

    #[test]
    fn replacement_requires_one_matching_enabled_source() {
        let old = CheckedFile {
            category: "mods", file_name: "old.jar".into(), enabled: true, size: 10,
            state: super::super::super::FileState::Verified, message: String::new(),
            can_keep_local: false, duplicate_group: None, mod_name: None,
            mod_id: Some("example".into()), project_id: Some("project".into()),
            version_id: Some("v1".into()), fingerprint: Some("ab".repeat(64)),
        };
        let review = content_downloads::ReviewedFile {
            version_id: "v2".into(), name: "new.jar".into(), size: 20,
            sha512: Some("cd".repeat(64)), replace_file: Some("old.jar".into()),
        };
        let check = |files: &[CheckedFile]| replacement_target(files, "project", &review, &[]);
        assert_eq!(check(&[old.clone()]).unwrap().as_deref(), Some("old.jar"));
        assert!(check(&[]).is_err());
        assert!(check(&[CheckedFile { enabled: false, ..old.clone() }]).is_err());
        assert!(check(&[CheckedFile { project_id: Some("other".into()), ..old.clone() }]).is_err());
        assert!(check(&[CheckedFile { version_id: Some("v2".into()), ..old.clone() }]).is_err());
        assert!(check(&[old.clone(), CheckedFile { file_name: "copy.jar".into(), ..old }]).is_err());
    }
}
