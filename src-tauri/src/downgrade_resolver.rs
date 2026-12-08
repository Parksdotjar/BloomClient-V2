//! Resolve a new pack as a set, without changing the installed pack. A failed
//! lookup or bounded search is inconclusive, never permission to omit a mod.
use super::*;
use std::{future::Future, pin::Pin};

type Choices = BTreeMap<String, Arc<ModrinthVersion>>;
const SEARCH_LIMIT: usize = 8192;
const PROJECT_LIMIT: usize = 128;

pub(super) struct Resolution {
    pub choices: Choices,
    pub unavailable: BTreeSet<String>,
}

struct Search<'a> {
    game: &'a str,
    catalog: &'a mut Catalog,
    preferred: Choices,
    disabled: BTreeSet<String>,
    steps: usize,
    limit: usize,
}

impl Search<'_> {
    fn solve<'a>(&'a mut self, roots: BTreeSet<String>, chosen: Choices)
        -> Pin<Box<dyn Future<Output = Result<Option<Choices>, String>> + Send + 'a>> {
        Box::pin(async move {
            self.steps += 1;
            if self.steps > self.limit {
                return Err("Compatibility search could not finish within its safety limit. No mods were excluded; try a smaller pack or another Minecraft version.".into());
            }
            if self.catalog.incomplete {
                return Err("Modrinth could not confirm the full dependency set. Check your connection and retry.".into());
            }
            let mut required = roots.clone();
            let mut pins = BTreeMap::<String, Arc<ModrinthVersion>>::new();
            for version in chosen.values() {
                for dependency in version.dependencies.iter().filter(|d| d.dependency_type == "required") {
                    let pinned = if let Some(id) = &dependency.version_id {
                        match self.catalog.version(id).await {
                            Ok(version) => Some(version),
                            Err(issue) if issue == super::super::super::UNLISTED => return Ok(None),
                            Err(issue) => return Err(issue),
                        }
                    } else { None };
                    let project = dependency.project_id.as_ref()
                        .or_else(|| pinned.as_ref()?.project_id.as_ref())
                        .ok_or("A required dependency has no verifiable project. No mods were excluded.")?;
                    if pinned.as_ref().is_some_and(|v| v.project_id.as_ref() != Some(project)) {
                        return Err("A dependency's project and exact version disagree on Modrinth. No mods were excluded.".into());
                    }
                    if self.disabled.contains(project) && !roots.contains(project) {
                        return Err("A required dependency is disabled in the original pack. Review disabled mods before downgrading; none were enabled or excluded automatically.".into());
                    }
                    required.insert(project.clone());
                    if let Some(pinned) = &pinned {
                        if download_file(&pinned, self.game).is_none() { return Ok(None); }
                        if pins.get(project).is_some_and(|old| old.id != pinned.id) { return Ok(None); }
                        pins.insert(project.clone(), pinned.clone());
                    }
                }
            }
            if required.len() > PROJECT_LIMIT {
                return Err("This dependency graph is too large to verify automatically. No mods were excluded.".into());
            }
            for (project, version) in &chosen {
                if pins.get(project).is_some_and(|pin| pin.id != version.id) { return Ok(None); }
                if chosen.values().any(|other| super::super::super::incompatible(version, other)) {
                    return Ok(None);
                }
            }
            // Visit exact requirements first, then mods with dependencies. This
            // avoids choosing a generic provider before its consumers' pins.
            let next = required.iter().filter(|p| !chosen.contains_key(*p)).max_by_key(|p| (
                pins.contains_key(*p), self.preferred.get(*p).map_or(0, |v| v.dependencies.len()),
            )).cloned();
            let Some(project) = next else { return Ok(Some(chosen)); };
            if let Some(exact) = pins.get(&project) {
                let mut trial = chosen;
                trial.insert(project, exact.clone());
                return self.solve(roots, trial).await;
            }
            // Keep the verified first choice fast; enumerate every other
            // published target release only when that choice cannot resolve.
            let preferred = self.preferred.get(&project).cloned();
            if let Some(version) = preferred.as_ref().filter(|v| download_file(v, self.game).is_some()) {
                let mut trial = chosen.clone();
                trial.insert(project.clone(), version.clone());
                if let Some(solution) = self.solve(roots.clone(), trial).await? { return Ok(Some(solution)); }
            }
            let candidates = match self.catalog.candidates(&project, self.game).await {
                Ok(candidates) => candidates,
                Err(issue) if issue == super::super::super::UNLISTED => return Ok(None),
                Err(issue) => return Err(issue),
            };
            for version in candidates {
                if preferred.as_ref().is_some_and(|v| v.id == version.id) { continue; }
                let mut trial = chosen.clone();
                trial.insert(project.clone(), version);
                if let Some(solution) = self.solve(roots.clone(), trial).await? { return Ok(Some(solution)); }
            }
            Ok(None)
        })
    }
}

pub(super) async fn resolve(
    report: &CompatibilityReport,
    versions: &HashMap<String, ModrinthVersion>,
    catalog: &mut Catalog,
) -> Result<Resolution, String> {
    let preferred: Choices = report.files.iter().filter(|f| f.enabled)
        .filter_map(|f| versions.get(f.fingerprint.as_deref()?))
        .filter_map(|v| Some((v.project_id.clone()?, Arc::new(v.clone())))).collect();
    let mut roots: BTreeSet<_> = preferred.keys().cloned().collect();
    let mut search = Search { game: &report.minecraft_version, catalog, preferred,
        disabled: report.files.iter().filter(|f| !f.enabled).filter_map(|f| f.project_id.clone()).collect(),
        steps: 0, limit: SEARCH_LIMIT };
    let mut unavailable = BTreeSet::new();
    // Only a complete failure for the mod on its own proves that no listed
    // version/dependency combination works. A joint conflict proves no such thing.
    for project in &roots {
        if search.solve(BTreeSet::from([project.clone()]), Choices::new()).await?.is_none() {
            unavailable.insert(project.clone());
        }
    }
    roots.retain(|project| !unavailable.contains(project));
    let choices = search.solve(roots, Choices::new()).await?
        .ok_or("These mods have supported releases individually, but a compatible combination for the whole pack could not be confirmed. No supported mods were excluded.")?;
    Ok(Resolution { choices, unavailable })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn version(project: &str, id: &str, deps: &[(&str, Option<&str>, &str)]) -> Arc<ModrinthVersion> {
        Arc::new(serde_json::from_value(serde_json::json!({
            "id": id, "project_id": project, "version_number": id,
            "version_type": "release", "game_versions": ["1.21.11"], "loaders": ["fabric"],
            "dependencies": deps.iter().map(|(project, version, kind)| serde_json::json!({
                "project_id": project, "version_id": version, "dependency_type": kind
            })).collect::<Vec<_>>(),
            "files": [{"filename": format!("{id}.jar"), "size": 42, "primary": true,
                "url": format!("https://cdn.modrinth.com/data/{project}/{id}.jar"),
                "hashes": {"sha512": format!("{:x}", sha2::Sha512::digest(id.as_bytes()))}}]
        })).unwrap())
    }

    fn catalog(versions: &[Arc<ModrinthVersion>]) -> Catalog {
        let mut catalog = Catalog::default();
        for version in versions {
            let project = version.project_id.clone().unwrap();
            catalog.versions.insert(version.id.clone(), version.clone());
            catalog.alternatives.entry(project).or_default().push(version.clone());
        }
        catalog.alternatives.insert("missing".into(), vec![]);
        catalog
    }

    fn report(roots: &[Arc<ModrinthVersion>]) -> (CompatibilityReport, HashMap<String, ModrinthVersion>) {
        let mut versions = HashMap::new();
        let files = roots.iter().map(|version| {
            let file = download_file(version, "1.21.11").unwrap();
            versions.insert(file.sha512.clone(), version.as_ref().clone());
            CheckedFile { category: "mods", file_name: file.file_name, size: file.size,
                enabled: true, state: FileState::Verified, message: String::new(), can_keep_local: false,
                duplicate_group: None, project_id: version.project_id.clone(), version_id: Some(version.id.clone()),
                fingerprint: Some(file.sha512), mod_id: version.project_id.clone(), mod_name: version.project_id.clone() }
        }).collect();
        (CompatibilityReport { instance_id: "fixture".into(), name: "Fixture".into(), review_token: None,
            minecraft_version: "1.21.11".into(), loader: "Fabric".into(), loader_version: Some("0.18.4".into()),
            files, issues: vec![], excluded_folders: vec![], excluded_local_files: vec![],
            missing_dependencies: vec![], fabric_runtime_verified: false, directory: PathBuf::new() }, versions)
    }

    #[tokio::test]
    async fn iris_pins_sodium_and_rewrites_only_the_planned_copy() {
        let iris = version("iris", "irisLatest", &[("sodium", Some("sodiumRequired"), "required")]);
        let sodium = version("sodium", "sodiumLatest", &[]);
        let required = version("sodium", "sodiumRequired", &[]);
        let mut catalog = catalog(&[iris.clone(), sodium.clone(), required]);
        let (mut effective, mut versions) = report(&[iris, sodium]);
        let original_files: Vec<_> = effective.files.iter().map(|f| f.file_name.clone()).collect();
        let mut selected = Selection::new();
        let mut replacements = BTreeMap::from([("original-sodium.jar".into(), "sodiumLatest.jar".into())]);
        let mut changes = vec![];
        let plan = super::super::downgrade_dependencies(&mut effective, &mut versions, &mut catalog,
            &mut selected, &mut replacements, &mut changes).await;
        assert!(plan.review.issues.is_empty(), "{:?}", plan.review.issues);
        assert_eq!(selected["sodium"].version.id, "sodiumRequired");
        assert_eq!(replacements["original-sodium.jar"], "sodiumRequired.jar");
        assert_eq!(effective.files.len(), original_files.len());
        assert!(changes.iter().all(|change| change.kind != "remove"));
    }

    #[tokio::test]
    async fn tries_older_mod_and_dependency_releases_before_exclusion() {
        let newest = version("root", "newest", &[("missing", None, "required")]);
        let older = version("root", "older", &[("library", None, "required")]);
        let library_new = version("library", "libraryNew", &[("missing", None, "required")]);
        let library_old = version("library", "libraryOld", &[]);
        let mut catalog = catalog(&[newest.clone(), older, library_new, library_old]);
        let (report, versions) = report(&[newest]);
        let result = resolve(&report, &versions, &mut catalog).await.unwrap();
        assert!(result.unavailable.is_empty());
        assert_eq!(result.choices["root"].id, "older");
        assert_eq!(result.choices["library"].id, "libraryOld");
    }

    #[tokio::test]
    async fn backtracks_between_supported_roots_and_transitive_exact_pins() {
        let consumer = version("consumer", "consumer", &[("bridge", None, "required")]);
        let bridge = version("bridge", "bridge", &[("provider", Some("providerOld"), "required")]);
        let provider_new = version("provider", "providerNew", &[]);
        let provider_old = version("provider", "providerOld", &[]);
        let other_new = version("other", "otherNew", &[("provider", Some("providerNew"), "required")]);
        let other_old = version("other", "otherOld", &[("provider", Some("providerOld"), "required")]);
        let mut catalog = catalog(&[consumer.clone(), bridge, provider_new.clone(), provider_old, other_new.clone(), other_old]);
        let (report, versions) = report(&[consumer, provider_new, other_new]);
        let result = resolve(&report, &versions, &mut catalog).await.unwrap();
        assert!(result.unavailable.is_empty());
        assert_eq!(result.choices["provider"].id, "providerOld");
        assert_eq!(result.choices["other"].id, "otherOld");
    }

    #[tokio::test]
    async fn conflicting_supported_mods_are_not_called_unavailable() {
        let a = version("a", "a", &[("provider", Some("providerA"), "required")]);
        let b = version("b", "b", &[("provider", Some("providerB"), "required")]);
        let mut catalog = catalog(&[a.clone(), b.clone(), version("provider", "providerA", &[]), version("provider", "providerB", &[])]);
        let (report, versions) = report(&[a, b]);
        let error = resolve(&report, &versions, &mut catalog).await.err().unwrap();
        assert!(error.contains("supported releases individually"));
    }

    #[tokio::test]
    async fn excludes_only_exhausted_roots_and_keeps_independent_dependencies() {
        let broken = version("broken", "broken", &[("missing", None, "required")]);
        let dependent = version("dependent", "dependent", &[("broken", None, "required")]);
        let good = version("good", "good", &[("shared", None, "required")]);
        let mut catalog = catalog(&[broken.clone(), dependent.clone(), good.clone(), version("shared", "shared", &[])]);
        let (report, versions) = report(&[broken, dependent, good]);
        let result = resolve(&report, &versions, &mut catalog).await.unwrap();
        assert_eq!(result.unavailable, BTreeSet::from(["broken".into(), "dependent".into()]));
        assert_eq!(result.choices.keys().map(String::as_str).collect::<Vec<_>>(), ["good", "shared"]);
    }

    #[tokio::test]
    async fn incompatible_versions_try_alternatives_and_cycles_terminate() {
        let a = version("a", "a", &[("b", None, "required")]);
        let b_new = version("b", "bNew", &[("a", None, "incompatible")]);
        let b_old = version("b", "bOld", &[("a", None, "required")]);
        let mut catalog = catalog(&[a.clone(), b_new, b_old]);
        let (report, versions) = report(&[a]);
        let result = resolve(&report, &versions, &mut catalog).await.unwrap();
        assert_eq!(result.choices["b"].id, "bOld");
    }

    #[tokio::test]
    async fn incomplete_catalog_and_search_limit_are_inconclusive_not_omissions() {
        let root = version("root", "root", &[]);
        let mut catalog = catalog(&[root.clone()]);
        let (report, versions) = report(&[root]);
        catalog.incomplete = true;
        assert!(resolve(&report, &versions, &mut catalog).await.is_err());
        catalog.incomplete = false;
        let mut search = Search { game: "1.21.11", catalog: &mut catalog, preferred: Choices::new(),
            disabled: BTreeSet::new(), steps: 0, limit: 0 };
        assert!(search.solve(BTreeSet::from(["root".into()]), Choices::new()).await.err().unwrap().contains("safety limit"));
    }

    #[tokio::test]
    async fn disabled_dependencies_and_mismatched_project_pins_require_review() {
        let root = version("root", "root", &[("library", Some("libraryPin"), "required")]);
        let library = version("library", "libraryPin", &[]);
        let mut catalog = catalog(&[root.clone(), library.clone()]);
        let (mut report, versions) = report(&[root, library]);
        report.files[1].enabled = false;
        assert!(resolve(&report, &versions, &mut catalog).await.err().unwrap().contains("disabled"));
        report.files.pop();
        catalog.versions.insert("libraryPin".into(), version("wrongProject", "libraryPin", &[]));
        assert!(resolve(&report, &versions, &mut catalog).await.err().unwrap().contains("disagree"));
    }
}
