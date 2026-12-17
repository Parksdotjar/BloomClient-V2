//! Display-only mod comparison. Installation still uses the reviewed paths and hashes.
use super::super::ShareFile;
use super::{json, Pack, Value};
use std::collections::BTreeMap;

struct Entry<'a> {
    file: &'a ShareFile,
    project: Option<&'a str>,
    title: String,
}

// Older subscriptions store verified CDN addresses, but no display metadata.
fn previous_project(file: &ShareFile) -> Option<&str> {
    let path = file
        .downloads
        .first()?
        .strip_prefix("https://cdn.modrinth.com/data/")?;
    let (id, rest) = path.split_once("/versions/")?;
    let (version, name) = rest.split_once('/')?;
    (crate::valid_modrinth_project_id(id) && !version.is_empty() && !name.is_empty()).then_some(id)
}

fn display_name(file: &ShareFile) -> String {
    let filename = file.path.strip_prefix("mods/").unwrap_or(&file.path);
    let stem = filename.strip_suffix(".jar").unwrap_or(filename);
    let base = file
        .catalog_version
        .as_deref()
        .and_then(|version| stem.strip_suffix(version))
        .filter(|s| s.ends_with(['-', '_', ' ']))
        .unwrap_or(stem);
    let mut parts = Vec::new();
    for part in base.split(['-', '_', ' ']).filter(|s| !s.is_empty()) {
        let token = part.trim_start_matches(['v', 'V']);
        if !parts.is_empty()
            && token.starts_with(|c: char| c.is_ascii_digit())
            && token.contains('.')
        {
            break;
        }
        if part.eq_ignore_ascii_case("api") {
            parts.push("API".to_owned());
        } else {
            let mut chars = part.chars();
            if let Some(first) = chars.next() {
                parts.push(format!("{}{}", first.to_uppercase(), chars.as_str()));
            }
        }
    }
    if parts.len() > 1
        && parts
            .last()
            .is_some_and(|p| p.eq_ignore_ascii_case("fabric"))
    {
        parts.pop();
    }
    if parts.is_empty() {
        filename.to_owned()
    } else {
        parts.join(" ")
    }
}

fn entries(pack: &Pack, previous: bool) -> Vec<Entry<'_>> {
    let mut files: Vec<_> = pack
        .manifest
        .files
        .iter()
        .map(|file| Entry {
            file,
            title: display_name(file),
            project: file.catalog_project.as_deref().or_else(|| {
                if previous {
                    previous_project(file)
                } else {
                    None
                }
            }),
        })
        .collect();
    files.sort_by(|a, b| a.file.path.cmp(&b.file.path));
    files
}

fn describe(before: Option<&Entry>, after: Option<&Entry>) -> Value {
    let change = match (before, after) {
        (Some(old), Some(new))
            if old.file.path == new.file.path
                && old.file.hashes.sha512 == new.file.hashes.sha512 =>
        {
            "unchanged"
        }
        (Some(_), Some(_)) => "changed",
        (None, _) => "added",
        (_, None) => "removed",
    };
    let item = after.or(before).expect("comparison row has a file");
    let mut row = json!({"name":item.file.path, "title":item.title, "change":change});
    if let Some(project) = item.project {
        row["projectId"] = json!(project);
    }
    if let Some(version) = before.and_then(|old| old.file.catalog_version.as_ref()) {
        row["beforeVersion"] = json!(version);
    }
    if let Some(version) = after.and_then(|new| new.file.catalog_version.as_ref()) {
        row["afterVersion"] = json!(version);
    }
    row
}

pub(super) fn compare(pack: &Pack, prior: Option<&Pack>) -> Vec<Value> {
    let old = prior.map(|p| entries(p, true)).unwrap_or_default();
    let new = entries(pack, false);
    let mut paired = vec![None; new.len()];
    let mut used = vec![false; old.len()];

    // Match stable paths first, except when a different project took over the path.
    let paths: BTreeMap<_, _> = old
        .iter()
        .enumerate()
        .map(|(i, e)| (&e.file.path, i))
        .collect();
    for (i, entry) in new.iter().enumerate() {
        if let Some(&j) = paths.get(&entry.file.path) {
            if !matches!((entry.project, old[j].project), (Some(a), Some(b)) if a != b) {
                paired[i] = Some(j);
                used[j] = true;
            }
        }
    }
    // Jar names often contain a version. Pair renamed files by project and variant,
    // then by project alone. Never guess between multiple remaining artifacts.
    for by_variant in [true, false] {
        let mut groups = BTreeMap::<_, (Vec<usize>, Vec<usize>)>::new();
        for (i, entry) in new.iter().enumerate() {
            if let Some(id) = entry.project.filter(|_| paired[i].is_none()) {
                groups
                    .entry((id, by_variant.then_some(&entry.title)))
                    .or_default()
                    .0
                    .push(i);
            }
        }
        for (j, entry) in old.iter().enumerate() {
            if let Some(id) = entry.project.filter(|_| !used[j]) {
                groups
                    .entry((id, by_variant.then_some(&entry.title)))
                    .or_default()
                    .1
                    .push(j);
            }
        }
        for (after, before) in groups.values() {
            if let ([i], [j]) = (after.as_slice(), before.as_slice()) {
                paired[*i] = Some(*j);
                used[*j] = true;
            }
        }
    }
    new.iter()
        .zip(paired)
        .map(|(item, j)| describe(j.map(|index| &old[index]), Some(item)))
        .chain(
            old.iter()
                .zip(used)
                .filter(|(_, taken)| !taken)
                .map(|(item, _)| describe(Some(item), None)),
        )
        .collect()
}

// Keep catalog text on a single line without Markdown links or mentions.
fn plain(value: &Value) -> String {
    value
        .as_str()
        .unwrap_or_default()
        .chars()
        .map(|c| {
            if c.is_alphanumeric() || ".+-_()".contains(c) {
                c
            } else {
                ' '
            }
        })
        .collect::<String>()
        .split_whitespace()
        .collect::<Vec<_>>()
        .join(" ")
}

pub(super) fn changelog(items: &[Value]) -> String {
    let mut lines = Vec::new();
    for (kind, action) in [
        ("changed", "Updated"),
        ("added", "Added"),
        ("removed", "Removed"),
    ] {
        for row in items.iter().filter(|row| row["change"] == kind) {
            let name = plain(&row["title"]);
            let from = plain(&row["beforeVersion"]);
            let to = plain(&row["afterVersion"]);
            let detail = match kind {
                "removed" => from,
                "changed" if !from.is_empty() && !to.is_empty() && from != to => {
                    format!("{from} → {to}")
                }
                _ => to,
            };
            let mut line = format!("- {action} {name}");
            if !detail.is_empty() {
                line.push_str(&format!(" ({detail})"));
            }
            lines.push(line);
        }
    }
    if lines.is_empty() {
        return "No changes to the mod list.".to_owned();
    }
    // The editor limits UTF-16 code units. Native manifests also limit UTF-8 bytes.
    let mut notes = String::new();
    for (i, line) in lines.iter().enumerate() {
        let more = lines.len() - i;
        let join = if i == 0 { "" } else { "\n" };
        let candidate = format!("{notes}{join}{line}");
        let reserve = if more > 1 { 32 } else { 0 };
        if candidate.len() + reserve > 2000 || candidate.encode_utf16().count() + reserve > 1600 {
            notes.push_str(&format!(
                "{join}… and {more} more mod change{}",
                if more == 1 { "" } else { "s" }
            ));
            break;
        }
        notes = candidate;
    }
    notes
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::modpack_sharing::label_files;

    fn pack(names: &[&str], version: &str) -> Pack {
        let mut pack: Pack = serde_json::from_value(json!({
            "version": "1.0.0", "notes": "manual notes",
            "manifest": {"schemaVersion":1, "name":"Example", "loader":"fabric",
                "minecraftVersion":"26.4", "loaderVersion":"0.18.1", "files":[]}
        }))
        .unwrap();
        let mut versions = std::collections::HashMap::new();
        for (i, name) in names.iter().enumerate() {
            let sha1 = format!("{i:040x}");
            let hashes = json!({"sha1":sha1, "sha512":format!("{i:0128x}")});
            let url = format!("https://cdn.modrinth.com/data/demo/versions/abc/{name}");
            pack.manifest.files.push(
                serde_json::from_value(json!({
                    "path":format!("mods/{name}"), "hashes":hashes, "downloads":[url],
                    "fileSize":123, "catalogProject":"forged", "catalogVersion":"forged"
                }))
                .unwrap(),
            );
            versions.insert(sha1, serde_json::from_value(json!({
                "id":"abc", "project_id":"demo", "version_number":version, "version_type":"release",
                "game_versions":["26.4"], "loaders":["fabric"],
                "files":[{"filename":name, "hashes":hashes,"url":url, "size":123, "primary":true}]
            })).unwrap());
        }
        let wire = serde_json::to_value(&pack).unwrap();
        assert!(pack
            .manifest
            .files
            .iter()
            .all(|f| f.catalog_project.is_none() && f.catalog_version.is_none()));
        label_files(&mut pack.manifest, &versions);
        assert_eq!(serde_json::to_value(&pack).unwrap(), wire);
        pack
    }

    #[test]
    fn renamed_jars_use_catalog_identity_and_show_the_version_change() {
        let old = pack(&["fabric-api-1.0.jar"], "1.0");
        let current = pack(&["fabric-api-2.0.jar"], "2.0");
        let rows = compare(&current, Some(&old));
        assert_eq!(rows.len(), 1);
        assert_eq!(rows[0]["projectId"], "demo");
        assert_eq!(rows[0]["name"], "mods/fabric-api-2.0.jar");
        assert_eq!(changelog(&rows), "- Updated Fabric API (1.0 → 2.0)");
        // The previous installed version may predate the display fields.
        let restored = serde_json::from_value(serde_json::to_value(old).unwrap()).unwrap();
        let rows = compare(&current, Some(&restored));
        assert_eq!(rows[0]["change"], "changed");
        assert!(rows[0].get("beforeVersion").is_none());
    }

    #[test]
    fn multiple_artifacts_never_collapse_into_a_single_change() {
        let old = pack(&["a-1.0.jar", "b-1.0.jar", "c-1.0.jar"], "1.0");
        let current = pack(&["a-2.0.jar", "d-2.0.jar", "e-2.0.jar"], "2.0");
        let rows = compare(&current, Some(&old));
        assert_eq!(
            rows.iter()
                .map(|r| r["change"].as_str().unwrap())
                .collect::<Vec<_>>(),
            ["changed", "added", "added", "removed", "removed"]
        );
        assert_eq!(rows[0]["title"], "A");
    }

    #[test]
    fn file_replacements_and_project_swaps_are_visible() {
        let old = pack(&["a.jar", "b.jar"], "1.0");
        let mut current = old.clone();
        current.manifest.files[1].hashes.sha512 = Some("d".repeat(128));
        let rows = compare(&current, Some(&old));
        assert_eq!(rows[0]["change"], "unchanged");
        assert_eq!(changelog(&rows), "- Updated B (1.0)");
        current.manifest.files[1].catalog_project = Some("another".into());
        let rows = compare(&current, Some(&old));
        assert_eq!(rows[1]["change"], "added");
        assert_eq!(rows[2]["change"], "removed");
    }

    #[test]
    fn generated_notes_limit_whole_lines_and_exclude_private_names() {
        let mut current = pack(&["a.jar"], "1.0");
        current.manifest.missing_mods.push("private.jar".into());
        let notes = changelog(&compare(&current, None));
        assert_eq!(notes, "- Added A (1.0)");
        for title in ["Example", "テスト", "𝒯𝒆𝓈𝓉"] {
            let rows = vec![
                json!({"change":"added", "title":title, "afterVersion":"1.0 @everyone\n#Title"});
                500
            ];
            let notes = changelog(&rows);
            assert!(notes.len() <= 2000 && notes.encode_utf16().count() <= 1600);
            assert!(notes.ends_with("more mod changes"));
            assert!(!notes.contains(['@', '#']));
        }
    }
}
