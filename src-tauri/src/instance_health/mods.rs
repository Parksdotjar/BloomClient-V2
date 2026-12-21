//! Offline inventory. Read declared metadata only. Never load, unpack or execute a mod.
use super::{safe_dir, safe_file, Context, Finding, Fix};
use serde_json::Value;
use std::{
    cmp::Ordering,
    collections::{BTreeMap, BTreeSet},
    fs::{self, File},
    io::{BufReader, Cursor, Read, Seek, SeekFrom},
    path::Path,
};
use zip::ZipArchive;

const MIB: u64 = 1 << 20;
const FABRIC: &str = "fabric.mod.json";
const QUILT: &str = "quilt.mod.json";
const FORGE: &str = "META-INF/mods.toml";
const NEO: &str = "META-INF/neoforge.mods.toml";
const JARJAR: &str = "META-INF/jarjar/metadata.json";
const MAX_FINDINGS: usize = 64;
type Checked<T> = Result<T, &'static str>;

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
enum Format {
    Fabric,
    Quilt,
    Maven,
}

#[derive(Clone, Copy, Debug, Eq, PartialEq)]
enum Kind {
    Requires,
    Optional,
    Breaks,
    Discouraged,
}

#[derive(Debug)]
struct Rule {
    id: String,
    kind: Kind,
    versions: Vec<String>,
}

#[derive(Debug)]
struct Package {
    id: String,
    version: String,
    format: Format,
    aliases: Vec<(String, String)>,
    rules: Vec<Rule>,
}

#[derive(Default)]
struct Inventory {
    // Embedded libraries can satisfy dependencies but aren't independent copies.
    providers: BTreeMap<String, BTreeSet<String>>,
    roots: BTreeMap<String, Vec<String>>,
    packages: Vec<Package>,
    wrong_loader: Vec<String>,
    partial: bool,
    bytes: u64,
    archives: usize,
    items: usize,
    central_bytes: u64,
}

fn valid_id(s: &str) -> bool {
    !s.is_empty()
        && s.len() <= 64
        && s.bytes()
            .all(|c| c.is_ascii_alphanumeric() || matches!(c, b'_' | b'-'))
}

fn text(s: &str) -> bool {
    !s.is_empty() && s.len() <= 128 && s.bytes().all(|c| c.is_ascii_graphic() || c == b' ')
}

fn array(v: &Value) -> &[Value] {
    v.as_array().map(Vec::as_slice).unwrap_or(&[])
}

fn range(v: &Value) -> Option<Vec<String>> {
    if let Some(s) = v.as_str().filter(|s| text(s)) {
        return Some(vec![s.to_owned()]);
    }
    let a = v.as_array().filter(|v| !v.is_empty() && v.len() <= 32)?;
    a.iter()
        .map(|r| r.as_str().filter(|s| text(s)).map(str::to_owned))
        .collect()
}

fn parse_json(doc: &Value, fmt: Format, partial: &mut bool) -> Option<Vec<Package>> {
    let quilt = fmt == Format::Quilt;
    let (data, side) = if quilt {
        (&doc["quilt_loader"], &doc["minecraft"]["environment"])
    } else {
        (doc, &doc["environment"])
    };
    if side == "server" || array(side).iter().all(|s| s == "server") && !array(side).is_empty() {
        return Some(vec![]);
    }
    let id = data["id"].as_str().filter(|s| valid_id(s))?.to_owned();
    let version = data["version"].as_str().filter(|s| text(s))?.to_owned();
    if array(&data["provides"]).len() > 256 {
        *partial = true;
    }
    if data.get("schemaVersion").is_some_and(|v| v != 1)
        || doc.get("schema_version").is_some_and(|v| v != 1)
    {
        *partial = true;
    }
    let mut aliases = vec![];
    for a in array(&data["provides"]).iter().take(256) {
        let Some(id) = a
            .as_str()
            .or_else(|| a["id"].as_str())
            .and_then(|s| s.rsplit(':').next())
            .filter(|s| valid_id(s))
        else {
            *partial = true;
            continue;
        };
        let alias_version = a["version"]
            .as_str()
            .filter(|s| text(s))
            .unwrap_or(&version);
        aliases.push((id.to_owned(), alias_version.to_owned()));
    }
    let mut rules = vec![];
    for (field, kind) in [
        ("depends", Kind::Requires),
        ("breaks", Kind::Breaks),
        ("conflicts", Kind::Discouraged),
    ] {
        let Some(deps) = data.get(field) else {
            continue;
        };
        if quilt {
            for dep in deps.as_array()? {
                if dep["optional"] == true {
                    continue;
                }
                // Compound alternatives and conditional requirements must not become separate blockers.
                if dep.get("unless").is_some() || dep.is_array() {
                    *partial = true;
                    continue;
                }
                let Some(id) = dep
                    .as_str()
                    .or_else(|| dep["id"].as_str())
                    .filter(|s| valid_id(s))
                else {
                    *partial = true;
                    continue;
                };
                let versions = if dep.get("versions").is_none() {
                    vec!["*".into()]
                } else if let Some(v) = range(&dep["versions"]) {
                    v
                } else {
                    *partial = true;
                    continue;
                };
                rules.push(Rule {
                    id: id.into(),
                    kind,
                    versions,
                });
            }
        } else {
            for (id, expr) in deps.as_object()? {
                if !valid_id(id) {
                    *partial = true;
                    continue;
                }
                let Some(versions) = range(expr) else {
                    *partial = true;
                    continue;
                };
                rules.push(Rule {
                    id: id.clone(),
                    kind,
                    versions,
                });
            }
        }
    }
    Some(vec![Package {
        id,
        version,
        format: fmt,
        aliases,
        rules,
    }])
}

fn parse_forge(doc: &Value, jar_version: Option<&str>, partial: &mut bool) -> Option<Vec<Package>> {
    let mut result = vec![];
    let mut ids = BTreeSet::new();
    let mods = doc["mods"].as_array()?;
    if mods.len() > 128 {
        return None;
    }
    for m in mods {
        let id = m["modId"].as_str().filter(|s| valid_id(s))?.to_owned();
        if !ids.insert(id.clone()) {
            return None;
        }
        let version = match m["version"].as_str() {
            Some("${file.jarVersion}") => jar_version.unwrap_or("?"),
            Some(v) if text(v) => v,
            _ => "1",
        }
        .to_owned();
        let mut rules = vec![];
        for d in array(&doc["dependencies"][&id]) {
            if d["side"] == "SERVER" {
                continue;
            }
            let Some(dep) = d["modId"].as_str().filter(|s| valid_id(s)) else {
                *partial = true;
                continue;
            };
            let kind = match d["type"].as_str() {
                Some("optional") => Kind::Optional,
                Some("incompatible") => Kind::Breaks,
                Some("discouraged") => Kind::Discouraged,
                None if d["mandatory"] == false => Kind::Optional,
                None | Some("required") => Kind::Requires,
                _ => {
                    *partial = true;
                    continue;
                }
            };
            let version = d["versionRange"].as_str().unwrap_or("*");
            if !text(version) {
                *partial = true;
                continue;
            }
            rules.push(Rule {
                id: dep.into(),
                kind,
                versions: vec![version.into()],
            });
        }
        if let Some(java) = doc["features"][&id]["javaVersion"]
            .as_str()
            .filter(|s| text(s))
        {
            rules.push(Rule {
                id: "java".into(),
                kind: Kind::Requires,
                versions: vec![java.into()],
            });
        }
        result.push(Package {
            id,
            version,
            format: Format::Maven,
            aliases: vec![],
            rules,
        });
    }
    Some(result)
}

// Reject oversized or ZIP64 archives before constructing the central-directory index.
fn archive<R: Read + Seek>(mut src: R, central_bytes: &mut u64) -> Checked<ZipArchive<R>> {
    let len = src.seek(SeekFrom::End(0)).map_err(|_| "read")?;
    if len > 256 * MIB {
        return Err("limit");
    }
    let size = len.min(65557) as usize;
    src.seek(SeekFrom::End(-(size as i64)))
        .map_err(|_| "read")?;
    let mut tail = vec![0; size];
    src.read_exact(&mut tail).map_err(|_| "read")?;
    let index = tail
        .windows(4)
        .rposition(|w| w == b"PK\x05\x06")
        .ok_or("archive")?;
    let end = tail.get(index..index + 22).ok_or("archive")?;
    if u16::from_le_bytes([end[10], end[11]]) > 32768
        || u32::from_le_bytes([end[12], end[13], end[14], end[15]]) > 8 * 1024 * 1024
        || index >= 20 && &tail[index - 20..index - 16] == b"PK\x06\x07"
    {
        return Err("limit");
    }
    *central_bytes += u32::from_le_bytes([end[12], end[13], end[14], end[15]]) as u64;
    if *central_bytes > 192 * MIB {
        return Err("limit");
    }
    src.rewind().map_err(|_| "read")?;
    ZipArchive::new(src).map_err(|_| "archive")
}

impl Inventory {
    fn bytes<R: Read + Seek>(
        &mut self,
        zip: &mut ZipArchive<R>,
        name: &str,
        max: u64,
    ) -> Checked<Vec<u8>> {
        let mut f = zip.by_name(name).map_err(|_| "entry")?;
        let limit = max.min((128 * MIB).saturating_sub(self.bytes));
        if f.size() > limit
            || f.compressed_size() > max
            || !matches!(
                f.compression(),
                zip::CompressionMethod::Stored | zip::CompressionMethod::Deflated
            )
        {
            return Err("limit");
        }
        let mut buf = vec![];
        let read = f.by_ref().take(limit + 1).read_to_end(&mut buf);
        self.bytes += buf.len() as u64;
        if buf.len() as u64 > limit {
            return Err("limit");
        }
        if read.is_err() || f.size() != buf.len() as u64 {
            return Err("entry");
        }
        Ok(buf)
    }
    fn parse<R: Read + Seek>(
        &mut self,
        zip: &mut ZipArchive<R>,
        file: &str,
    ) -> Checked<(Vec<Package>, Vec<String>)> {
        let raw = self.bytes(zip, file, 256 * 1024)?;
        let mut children = vec![];
        let mods = if matches!(file, FABRIC | QUILT) {
            let doc: Value = serde_json::from_slice(&raw).map_err(|_| "metadata")?;
            let (fmt, jars) = if file == FABRIC {
                (Format::Fabric, &doc["jars"])
            } else {
                (Format::Quilt, &doc["quilt_loader"]["jars"])
            };
            for v in array(jars) {
                if let Some(s) = v.as_str().or_else(|| v["file"].as_str()) {
                    children.push(s.into())
                }
            }
            parse_json(&doc, fmt, &mut self.partial)
        } else {
            let doc: Value = toml::from_str(std::str::from_utf8(&raw).map_err(|_| "metadata")?)
                .map_err(|_| "metadata")?;
            let manifest = self
                .bytes(zip, "META-INF/MANIFEST.MF", 128 * 1024)
                .ok()
                .and_then(|v| String::from_utf8(v).ok());
            let version = manifest
                .as_deref()
                .and_then(|s| {
                    s.lines()
                        .find_map(|l| l.strip_prefix("Implementation-Version: "))
                })
                .filter(|s| text(s));
            if zip.index_for_name(JARJAR).is_some() {
                if let Some(meta) = self
                    .bytes(zip, JARJAR, 128 * 1024)
                    .ok()
                    .and_then(|v| serde_json::from_slice::<Value>(&v).ok())
                {
                    children.extend(
                        array(&meta["jars"])
                            .iter()
                            .filter_map(|j| j["path"].as_str().map(str::to_owned)),
                    );
                } else {
                    self.partial = true
                }
            }
            parse_forge(&doc, version, &mut self.partial)
        }
        .ok_or("metadata")?;
        Ok((mods, children))
    }

    fn inspect<R: Read + Seek>(
        &mut self,
        src: R,
        loader: &str,
        file: &str,
        depth: u8,
    ) -> Checked<()> {
        self.archives += 1;
        if self.items > 32768 || self.archives > 4096 {
            return Err("limit");
        }
        let mut zip = archive(src, &mut self.central_bytes)?;
        let has = |n: &str| zip.index_for_name(n).is_some();
        let entry = match loader {
            "fabric" if has(FABRIC) => FABRIC,
            "quilt" if has(QUILT) => QUILT,
            "quilt" if has(FABRIC) => FABRIC,
            "neoforge" if has(NEO) => NEO,
            "neoforge" | "forge" if has(FORGE) => FORGE,
            _ => {
                if depth == 0 && [FABRIC, QUILT, NEO, FORGE].iter().any(|n| has(n)) {
                    self.wrong_loader.push(file.into());
                }
                return Ok(());
            }
        };
        let (mods, children) = self.parse(&mut zip, entry)?;
        // A server-only parent does not make its nested libraries available on a client.
        if mods.is_empty() && matches!(entry, FABRIC | QUILT) {
            return Ok(());
        }
        for m in mods {
            self.items += 1 + m.aliases.len() + m.rules.len();
            if self.items > 32768 {
                return Err("limit");
            }
            self.providers
                .entry(m.id.clone())
                .or_default()
                .insert(m.version.clone());
            for (id, v) in &m.aliases {
                self.providers
                    .entry(id.clone())
                    .or_default()
                    .insert(v.clone());
            }
            if depth == 0 {
                let roots = self.roots.entry(m.id.clone()).or_default();
                if roots.last().map(String::as_str) != Some(file) {
                    roots.push(file.to_owned())
                }
                self.packages.push(m);
            }
        }
        if depth >= 3 && !children.is_empty() || children.len() > 256 {
            self.partial = true;
            return Ok(());
        }
        for name in children {
            // Nested paths are archive keys only. Never join these to a filesystem path.
            if !name.ends_with(".jar")
                || name.len() > 512
                || self.archives >= 4096
                || self
                    .bytes(&mut zip, &name, 16 * MIB)
                    .and_then(|bytes| self.inspect(Cursor::new(bytes), loader, file, depth + 1))
                    .is_err()
            {
                self.partial = true;
            }
        }
        Ok(())
    }
}

pub(super) fn root_ids(path: &Path) -> Vec<String> {
    let Some(mut zip) = File::open(path)
        .ok()
        .and_then(|f| archive(BufReader::new(f), &mut 0).ok())
    else {
        return vec![];
    };
    let mut inv = Inventory::default();
    let mut ids = BTreeSet::new();
    for key in [FABRIC, QUILT, FORGE, NEO] {
        if zip.index_for_name(key).is_some() {
            if let Ok((mods, _)) = inv.parse(&mut zip, key) {
                ids.extend(mods.into_iter().map(|m| m.id));
            }
        }
    }
    ids.into_iter().collect()
}

// Fabric supports extra numeric components, zero extension, and an empty prerelease.
// None means the launcher cannot establish the answer. Never guess from a filename.
fn numeric(v: &str) -> Option<Vec<u32>> {
    let mut parts = Vec::new();
    for token in v.split('.') {
        if parts.len() >= 16 || !token.bytes().all(|b| b.is_ascii_digit()) {
            return None;
        }
        parts.push(token.parse().ok()?);
    }
    while parts.last() == Some(&0) {
        parts.pop();
    }
    Some(parts)
}

fn fabric_version(s: &str) -> Option<(Vec<u32>, Option<&str>)> {
    let s = s.split('+').next()?;
    let (number, pre) = s.split_once('-').map_or((s, None), |(a, b)| (a, Some(b)));
    Some((numeric(number)?, pre))
}

fn cmp_pre(a: Option<&str>, b: Option<&str>) -> Option<Ordering> {
    match (a, b) {
        (Some(""), Some("")) | (None, None) => Some(Ordering::Equal),
        (None, _) | (_, Some("")) => Some(Ordering::Greater),
        (_, None) | (Some(""), _) => Some(Ordering::Less),
        (Some(a), Some(b)) => Some(
            semver::Prerelease::new(a)
                .ok()?
                .cmp(&semver::Prerelease::new(b).ok()?),
        ),
    }
}

fn term(version: &str, wanted: &str, quilt: bool) -> Option<bool> {
    if wanted == "*" {
        return Some(true);
    }
    let op = [">=", "<=", "=", "<", ">", "~", "^"]
        .into_iter()
        .find(|op| wanted.starts_with(op))
        .unwrap_or("");
    let value = &wanted[op.len()..];
    if matches!(op, "" | "=") && version == value {
        return Some(true);
    }
    let (v, pre) = fabric_version(version)?;
    if matches!(op, "" | "=") && value.split('.').any(|part| matches!(part, "x" | "X" | "*")) {
        let mut wildcard = false;
        for (i, part) in value.split('.').enumerate() {
            if matches!(part, "x" | "X" | "*") {
                wildcard = true;
                continue;
            }
            if wildcard {
                return None;
            }
            if v.get(i).copied().unwrap_or(0) != part.parse::<u32>().ok()? {
                return Some(false);
            }
        }
        return Some(true);
    }
    let (w, wpre) = fabric_version(value)?;
    let comparison = if v == w {
        cmp_pre(pre, wpre)?
    } else {
        v.cmp(&w)
    };
    let same_major = v.first().copied().unwrap_or(0) == w.first().copied().unwrap_or(0);
    let same_minor = same_major && v.get(1).copied().unwrap_or(0) == w.get(1).copied().unwrap_or(0);
    Some(match op {
        ">=" => comparison.is_ge(),
        "<=" => comparison.is_le(),
        "<" => comparison.is_lt(),
        ">" => comparison.is_gt(),
        "~" => comparison.is_ge() && same_minor,
        "^" => comparison.is_ge() && same_major,
        "" if quilt => comparison.is_ge() && same_major,
        _ => comparison.is_eq(),
    })
}

// Maven's qualifier order differs from SemVer. Only compare plain numeric bounds here.
fn maven(version: &str, wanted: &str) -> Option<bool> {
    if wanted == "*" {
        return Some(true);
    }
    if !wanted.starts_with(['[', '(']) || !wanted.ends_with([']', ')']) {
        return None;
    }
    let body = &wanted[1..wanted.len() - 1];
    let Some((lower, upper)) = body.split_once(',') else {
        if wanted.starts_with('[') && wanted.ends_with(']') {
            return Some(version == body || numeric(version)? == numeric(body)?);
        }
        return None;
    };
    let v = numeric(version)?;
    let (lower, upper) = (lower.trim(), upper.trim());
    if !lower.is_empty() {
        let low = numeric(lower)?;
        if v < low || v == low && wanted.starts_with('(') {
            return Some(false);
        }
    }
    if !upper.is_empty() {
        let high = numeric(upper)?;
        if v > high || v == high && wanted.ends_with(')') {
            return Some(false);
        }
    }
    Some(true)
}

fn matches_range(version: &str, wanted: &str, fmt: Format) -> Option<bool> {
    if fmt == Format::Maven {
        return maven(version, wanted);
    }
    let mut matches = None;
    for t in wanted.split_ascii_whitespace() {
        if !term(version, t, fmt == Format::Quilt)? {
            return Some(false);
        }
        matches = Some(true);
    }
    matches
}

fn evaluate(rule: &Rule, fmt: Format, versions: &BTreeSet<String>) -> Option<bool> {
    // Alternatives are OR within a version, but the answer must agree for
    // every possible candidate until the loader has selected a provider.
    if rule.versions.iter().any(|r| r.trim() == "*") {
        return Some(true);
    }
    let mut result = None;
    for v in versions {
        let mut candidate = Some(false);
        for r in &rule.versions {
            match matches_range(v, r, fmt) {
                Some(true) => {
                    candidate = Some(true);
                    break;
                }
                Some(false) => {}
                None => candidate = None,
            }
        }
        let accepted = candidate?;
        if result.is_some_and(|old| old != accepted) {
            return None;
        }
        result = Some(accepted);
    }
    result
}

fn identical(root: &Path, dir: &Path, first: &str, other: &str, remaining: &mut u64) -> bool {
    fn inner(
        root: &Path,
        dir: &Path,
        first: &str,
        other: &str,
        remaining: &mut u64,
    ) -> Option<bool> {
        let (a, b) = (dir.join(first), dir.join(other));
        if !safe_file(root, &a) || !safe_file(root, &b) {
            return None;
        }
        let mut a = File::open(a).ok()?;
        let mut b = File::open(b).ok()?;
        let mut len = a.metadata().ok()?.len();
        if len == 0 || len > *remaining || len != b.metadata().ok()?.len() {
            return None;
        }
        *remaining -= len;
        let mut left = vec![0; 65536];
        let mut right = vec![0; 65536];
        while len > 0 {
            let size = len.min(left.len() as u64) as usize;
            a.read_exact(&mut left[..size]).ok()?;
            b.read_exact(&mut right[..size]).ok()?;
            if left[..size] != right[..size] {
                return Some(false);
            }
            len -= size as u64;
        }
        Some(a.read(&mut left[..1]).ok()? == 0 && b.read(&mut right[..1]).ok()? == 0)
    }
    inner(root, dir, first, other, remaining) == Some(true)
}

fn label(s: &str) -> String {
    s.chars()
        .filter(|c| !c.is_control() && !matches!(c,'\u{202a}'..='\u{202e}'|'\u{2066}'..='\u{2069}'))
        .take(128)
        .collect()
}
fn limited() -> Finding {
    Finding::new(
        "mod.partial",
        "partial",
        "Some mods could not be verified",
        "An archive, dependency format or directory fell outside the local check.",
        "Review those mods in the loader before making changes.",
    )
}

fn duplicates(inv: &Inventory, root: &Path, dir: &Path, out: &mut Vec<Finding>) {
    let mut remaining = 128 * MIB;
    let mut seen = BTreeSet::new();
    for (id, files) in &inv.roots {
        for other in files.iter().skip(1) {
            if out.len() >= MAX_FINDINGS {
                return;
            }
            let first = &files[0];
            if !seen.insert((first, other)) {
                continue;
            }
            let names = format!("{} and {} both declare {id}.", label(first), label(other));
            if identical(root, dir, first, other, &mut remaining)
                && !dir.join(format!("{other}.disabled")).exists()
            {
                out.push(
                    Finding::new(
                        "mod.duplicate",
                        "warning",
                        format!("Two identical copies of {id}"),
                        names,
                        format!("Keep {} and disable the extra copy.", label(first)),
                    )
                    .fix(Fix::Disable(other.clone(), first.clone())),
                );
            } else {
                out.push(Finding::new(
                    "mod.duplicate",
                    "warning",
                    format!("Multiple copies of {id}"),
                    names,
                    "Keep the version your pack needs and disable the other copy in Mods.",
                ));
            }
        }
    }
}

fn dependencies(inv: &Inventory, loader: &str, out: &mut Vec<Finding>) -> bool {
    let mut incomplete = false;
    let mut seen = BTreeSet::new();
    let mut comparisons = 0usize;
    for m in &inv.packages {
        if !seen.insert(&m.id) || inv.roots[&m.id].len() > 1 {
            continue;
        }
        for rule in &m.rules {
            if out.len() >= MAX_FINDINGS {
                return true;
            }
            let target = &rule.id;
            let package = match m.id.as_str() {
                "bloom_cosmetics" => "Delight Cosmetics & Tweaks",
                id => id,
            };
            let wanted = rule.versions.join(" or ");
            let wanted = label(&wanted);
            let needed = if wanted == "*" {
                target.clone()
            } else {
                format!("{target} {wanted}")
            };
            let Some(candidates) = inv.providers.get(target) else {
                // The loader may not have been downloaded yet.
                if target == "mixinextras" && matches!(loader, "fabric" | "quilt") {
                    continue;
                }
                if rule.kind == Kind::Requires {
                    let mut finding = Finding::new(
                        "mod.missing",
                        if !inv.partial && loader == "fabric" && m.format == Format::Fabric {
                            "error"
                        } else {
                            "warning"
                        },
                        format!("{package} needs {target}"),
                        format!("No provider for {needed} was found among the enabled mods."),
                        "Check disabled mods first. Install a matching release if it’s missing.",
                    );
                    // Hand off only a validated identifier, never an archive-provided URL.
                    if loader == "fabric" && valid_id(target) {
                        finding.dependency = Some(target.clone());
                    }
                    out.push(finding);
                }
                continue;
            };
            comparisons += candidates.len() * rule.versions.len();
            if comparisons > 100_000 {
                return true;
            }
            let Some(satisfied) = evaluate(rule, m.format, candidates) else {
                incomplete = true;
                continue;
            };
            let actual = candidates.first().map(String::as_str).unwrap_or("unknown");
            let certain = !inv.partial && candidates.len() == 1 && loader == "fabric";
            if matches!(rule.kind, Kind::Breaks | Kind::Discouraged) {
                if satisfied {
                    let level =
                        if certain && rule.kind == Kind::Breaks && inv.roots.contains_key(target) {
                            "error"
                        } else {
                            "warning"
                        };
                    out.push(Finding::new(
                        "mod.conflict",
                        level,
                        format!("{package} conflicts with {target}"),
                        format!("{package} declares a conflict with {needed}."),
                        "Choose compatible releases or disable one of the two mods.",
                    ));
                }
            } else if !satisfied {
                let level = if certain
                    && rule.kind == Kind::Requires
                    && (inv.roots.contains_key(target) || target == "minecraft")
                {
                    "error"
                } else {
                    "warning"
                };
                let advice=match target.as_str(){
                    "mixinextras" if loader == "fabric"=>"Check the Fabric Loader version. It supplies MixinExtras.",
                    "minecraft"=>"Choose a release of this mod built for your Minecraft version.",
                    "java"=>"Check the Java runtime selected for this instance.",
                    "fabricloader"|"quilt_loader"|"forge"|"neoforge"=>"Review this instance’s loader version or use an older compatible release of the mod.",
                    _=>"Choose releases of both mods that support one another."
                };
                out.push(Finding::new(
                    "mod.version",
                    level,
                    if target == "mixinextras" && loader == "fabric" {
                        format!("Check Fabric Loader for {package}")
                    } else {
                        format!("{package} needs {needed}")
                    },
                    format!(
                        "Detected {target} {actual}. The declared version range does not match."
                    ),
                    advice,
                ));
            }
        }
    }
    incomplete
}

fn custom_providers(args: &str) -> bool {
    args.split_whitespace().any(|arg| {
        let property = arg
            .trim_matches(['"', '\''])
            .split('=')
            .next()
            .unwrap_or_default();
        matches!(
            property,
            "-Dfabric.addMods"
                | "-Dfabric.modsFolder"
                | "-Dfabric.debug.disableModIds"
                | "-Dfabric.debug.replaceVersion"
                | "-Dfabric.classPathGroups"
                | "-Dfabric.gameVersion"
                | "-Dfabric.gameJarPath"
                | "-Dfabric.gameJarPath.client"
                | "-Dfabric.skipMcProvider"
        ) || arg.trim_matches(['"', '\'']) == "-Dfabric.development=true"
    })
}

// Detect overrides without opening an external path, argument file or linked config.
fn fabric_overrides(root: &Path, args: &str) -> bool {
    let config = root.join("config");
    let present = |path: &Path| !matches!(fs::symlink_metadata(path),Err(e) if e.kind()==std::io::ErrorKind::NotFound);
    custom_providers(args)
        || (present(&config)
            && (!safe_dir(root, &config)
                || present(&config.join("fabric_loader_dependencies.json"))))
}

fn override_notice() -> Finding {
    Finding::new(
        "mod.overrides",
        "partial",
        "Fabric controls dependency checks",
        "Custom loader settings can change which mods or versions are available.",
        "Review Fabric’s launch messages for dependency conflicts.",
    )
}

pub(super) fn scan(ctx: &Context<'_>, out: &mut Vec<Finding>) {
    let loader = ctx.config.loader.to_ascii_lowercase();
    if !matches!(loader.as_str(), "fabric" | "quilt" | "forge" | "neoforge") {
        return;
    }
    let overridden = loader == "fabric" && fabric_overrides(ctx.root, &ctx.config.jvm_arguments);
    let dir = ctx.root.join("mods");
    if matches!(dir.try_exists(), Ok(false)) {
        if overridden {
            out.push(override_notice());
        }
        return;
    }
    if !safe_dir(ctx.root, &dir) {
        out.push(limited());
        return;
    }
    let Ok(entries) = fs::read_dir(&dir) else {
        out.push(limited());
        return;
    };
    let mut inv = Inventory::default();
    let mut files = Vec::new();
    for (i, entry) in entries.enumerate() {
        if i >= 4096 || files.len() >= 1536 {
            inv.partial = true;
            break;
        }
        let Ok(e) = entry else {
            inv.partial = true;
            continue;
        };
        let Ok(name) = e.file_name().into_string() else {
            inv.partial = true;
            continue;
        };
        if name.starts_with('.') || !name.to_ascii_lowercase().ends_with(".jar") {
            continue;
        }
        files.push(name);
    }
    files.sort();
    let mut findings = vec![];
    let mut animation = None;
    for name in files {
        if inv.central_bytes > 192 * MIB
            || inv.bytes >= 128 * MIB
            || inv.archives >= 4096
            || inv.items > 32768
        {
            inv.partial = true;
            break;
        }
        let path = dir.join(&name);
        if !safe_file(ctx.root, &path) {
            inv.partial = true;
            continue;
        }
        if loader == "fabric" && !overridden {
            match crate::cosmetics::animation_bundle(ctx.config, &path) {
                Ok(Some(bytes)) if !bytes.is_empty() => animation = Some(bytes),
                Err(_) => inv.partial = true,
                _ => {}
            }
        }
        let Ok(file) = File::open(path) else {
            inv.partial = true;
            continue;
        };
        if let Err(reason) = inv.inspect(BufReader::new(file), &loader, &name, 0) {
            inv.partial = true;
            if matches!(reason, "archive" | "entry" | "metadata") && findings.len() < MAX_FINDINGS {
                findings.push(Finding::new("mod.archive","warning",format!("Check {}",label(&name)),"The archive or its loader metadata could not be read.","Verify the original download and replace this file from a trusted source if needed."));
            }
        }
    }
    // Read the embedded metadata as a provider only. A real installed
    // library takes precedence and remains subject to version checks.
    if let Some(bytes) = animation {
        if !inv.providers.contains_key("player_animation_library")
            && inv.inspect(Cursor::new(bytes), "fabric", "player-animation-library.jar", 1).is_err()
        {
            inv.partial = true;
        }
    }
    let loader_id = match loader.as_str() {
        "fabric" => "fabricloader",
        "quilt" => {
            inv.providers.entry("fabricloader".into()).or_default();
            "quilt_loader"
        }
        _ => loader.as_str(),
    };
    for (id, v) in [
        ("minecraft", Some(ctx.config.version.clone())),
        ("java", ctx.java.map(|j| j.to_string())),
        (loader_id, ctx.config.loader_version.clone()),
    ] {
        inv.providers
            .insert(id.into(), v.into_iter().filter(|s| text(s)).collect());
    }
    if loader == "fabric" && inv.packages.iter().any(|m| m.rules.iter().any(|r| r.id == "mixinextras")) {
        if let Some(version) = crate::fabric_loader::current_version(ctx.config) {
            crate::pack_compatibility::runtime::add_local_loader_providers(&mut inv.providers, &version);
        }
    }
    duplicates(&inv, ctx.root, &dir, &mut findings);
    let partial = !overridden && dependencies(&inv, &loader, &mut findings);
    if let Some(first) = inv.wrong_loader.first() {
        findings.push(Finding::new("mod.loader","warning","Review mod loader compatibility",if inv.wrong_loader.len()==1 {format!("{} declares a different loader.",label(first))} else {format!("{} and {} other files have metadata for a different loader.",label(first),inv.wrong_loader.len()-1)},"Check for a release built for the selected loader, unless you use a compatibility bridge."));
    }
    if overridden {
        findings.push(override_notice());
    } else if inv.partial || partial || findings.len() >= MAX_FINDINGS {
        findings.push(limited())
    }
    out.extend(findings);
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::io::Write;
    use zip::{write::SimpleFileOptions, ZipWriter};

    fn jar(entries: &[(&str, &[u8])]) -> Vec<u8> {
        let mut z = ZipWriter::new(Cursor::new(vec![]));
        for &(name, bytes) in entries {
            z.start_file(name, SimpleFileOptions::default()).unwrap();
            z.write_all(bytes).unwrap();
        }
        z.finish().unwrap().into_inner()
    }

    #[test]
    fn only_matching_managed_cosmetics_supplies_animation_at_launch() {
        let name = "bloom-cosmetics-26.4.jar";
        let Some(bundle) = crate::cosmetics::published_bundle("26.4", name) else { return };
        let root = std::env::temp_dir().join(uuid::Uuid::new_v4().to_string());
        let mods = root.join("mods");
        fs::create_dir_all(&mods).unwrap();
        let config = serde_json::from_value(serde_json::json!({
            "name":"Demo","id":"demo","version":"26.4","loader":"Fabric","loaderVersion":"0.20.1",
            "memory":4096,"java":"Automatic","directory":root,"jvmArguments":"","mods":true,
            "resourcePacks":true,"shaderPacks":false,"config":true,"customResolution":false,"visible":true,"shortcut":false
        })).unwrap();
        let ctx = Context { data: &root, root: &root, config: &config, java: Some(25) };
        let check = || {
            let mut findings = vec![];
            scan(&ctx, &mut findings);
            findings.retain(|f| f.title.contains("player_animation_library"));
            findings
        };
        fs::write(mods.join(name), bundle).unwrap();
        let needs = br#"{"id":"example","version":"1","depends":{"player_animation_library":">=1.3"}}"#;
        fs::write(mods.join("example.jar"), jar(&[(FABRIC, needs)])).unwrap();
        assert!(check().is_empty());
        assert_eq!(fs::read_dir(&mods).unwrap().count(), 2);
        let other = mods.join("other.jar");
        fs::write(&other, jar(&[(FABRIC, br#"{"id":"player_animation_library","version":"1.0"}"#)])).unwrap();
        assert!(check().iter().any(|f| f.code == "mod.version"));
        fs::remove_file(other).unwrap();
        fs::rename(mods.join(name), mods.join(format!("{name}.disabled"))).unwrap();
        assert!(check().iter().any(|f| f.code == "mod.missing"));
        fs::write(mods.join(name), jar(&[(FABRIC, br#"{"id":"bloom_cosmetics","version":"1"}"#)])).unwrap();
        assert!(check().iter().any(|f| f.code == "mod.missing"));
        let mut pack = config.clone();
        pack.featured_pack = Some(serde_json::from_value(serde_json::json!({
            "edition":"delightfully-optimized", "version":"2.6.2", "mods":[], "defaults":{}
        })).unwrap());
        assert!(!crate::cosmetics::supported(&pack));
        let renderer = mods.join(name);
        assert!(crate::cosmetics::animation_bundle(&pack, &renderer).unwrap().is_none());
        fs::write(&renderer, bundle).unwrap();
        assert!(crate::cosmetics::animation_bundle(&pack, &renderer).unwrap().is_some());
        let mut findings = vec![];
        scan(&Context { config: &pack, ..ctx }, &mut findings);
        assert!(!findings.iter().any(|f| f.title.contains("player_animation_library")));
        fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn custom_authorities_and_ambiguous_candidates_are_not_alerts() {
        assert!(custom_providers(
            r#"-Xmx4G "-Dfabric.addMods=C:/extra mods""#
        ));
        assert!(custom_providers("-Dfabric.modsFolder=elsewhere"));
        assert!(!custom_providers("-Dfabric.addModsExtra=unused -Xmx4G"));
        let mut rule = Rule {
            id: "api".into(),
            kind: Kind::Requires,
            versions: vec![">=2".into()],
        };
        assert_eq!(evaluate(&rule, Format::Fabric, &BTreeSet::new()), None);
        let versions = ["1".into(), "2".into()].into();
        assert_eq!(evaluate(&rule, Format::Fabric, &versions), None);
        rule.versions.push("1".into());
        assert_eq!(evaluate(&rule, Format::Fabric, &versions), Some(true));
        rule.versions.push("*".into());
        assert_eq!(
            evaluate(&rule, Format::Fabric, &BTreeSet::new()),
            Some(true)
        );
    }

    #[test]
    fn server_only_parent_does_not_supply_client_dependencies() {
        let inside = jar(&[(FABRIC, br#"{"id":"foo","version":"2.2"}"#)]);
        let outer=jar(&[(FABRIC,br#"{"id":"server","version":"1","environment":"server","jars":[{"file":"bundle.jar"}]}"#),("bundle.jar",&inside)]);
        let mut inv = Inventory::default();
        inv.inspect(Cursor::new(outer), "fabric", "a.jar", 0)
            .unwrap();
        assert!(inv.providers.is_empty());
    }

    #[test]
    fn fabric_predicates_are_not_cargo_requirements() {
        let check = |v, r| matches_range(v, r, Format::Fabric);
        assert_eq!(check("1.21.1", "1.21"), Some(false));
        assert_eq!(check("1.21.0+local", "1.21"), Some(true));
        assert_eq!(check("1.21.1-rc.2", "1.21.x"), Some(true));
        assert_eq!(check("0.17.2", "^0.15.0"), Some(true));
        assert_eq!(check("0.17.2", "~0.15.0"), Some(false));
        assert_eq!(check("0.17.2", ">=0.15 <0.17"), Some(false));
        assert_eq!(check("1.5-rc.2", ">=1.5-"), Some(true));
        assert_eq!(check("snapshot", ">=1.4"), None);
        assert_eq!(check("snapshot", "snapshot"), Some(true));
        assert_eq!(maven("1.20.4", "[1.20.1, 1.20.4)"), Some(false));
        assert_eq!(maven("51.1.1.4", "[51,)"), Some(true));
        assert_eq!(maven("51-beta", "[51,)"), None);
    }

    #[test]
    fn declared_nested_libraries_supply_aliases_but_never_create_duplicate_repairs() {
        let inside = jar(&[(
            FABRIC,
            br#"{"id":"foo","version":"2.2","provides":["bar"]}"#,
        )]);
        let outside=jar(&[(FABRIC,br#"{"id":"app","version":"1","jars":[{"file":"bundle.jar"}],"depends":{"bar":["1.x","2.x"]},"suggests":{"optional":"*"}}"#),
            ("bundle.jar",&inside)]);
        let mut inv = Inventory::default();
        inv.inspect(Cursor::new(outside), "fabric", "a.jar", 0)
            .unwrap();
        inv.inspect(Cursor::new(inside), "fabric", "foo.jar", 0)
            .unwrap();
        assert_eq!(inv.roots["foo"], vec!["foo.jar"]);
        assert!(inv.providers["bar"].contains("2.2"));
        let mut found = vec![];
        assert!(!dependencies(&inv, "fabric", &mut found));
        assert!(found.is_empty());
    }

    #[test]
    fn mixinextras_is_a_loader_requirement_without_a_mod_download() {
        let mut inv = Inventory::default();
        let app = jar(&[(FABRIC, br#"{"id":"app","version":"1","depends":{"mixinextras":">=0.5.4"}}"#)]);
        inv.inspect(Cursor::new(app), "fabric", "app.jar", 0).unwrap();
        let mut found = Vec::new();
        dependencies(&inv, "fabric", &mut found);
        assert!(found.is_empty());
        inv.providers.insert("mixinextras".into(), ["0.3.5".into()].into());
        dependencies(&inv, "fabric", &mut found);
        assert_eq!(found.len(), 1);
        assert_eq!(found[0].code, "mod.version");
        assert!(found[0].dependency.is_none());
        inv.providers.insert("mixinextras".into(), ["0.5.5".into()].into());
        found.clear();
        dependencies(&inv, "fabric", &mut found);
        assert!(found.is_empty());
    }

    #[test]
    fn dependency_mismatch_declared_break_and_missing_provider_are_distinct() {
        let mut inv = Inventory::default();
        for (file, json) in [
            (
                "a.jar",
                r#"{"id":"app","version":"1","depends":{"minecraft":">=1.21","missing":"*"},"breaks":{"other":"2.x"}}"#,
            ),
            ("b.jar", r#"{"id":"other","version":"2.2"}"#),
            (
                "c.jar",
                r#"{"id":"missing","version":"1","environment":"server"}"#,
            ),
        ] {
            inv.inspect(
                Cursor::new(jar(&[(FABRIC, json.as_bytes())])),
                "fabric",
                file,
                0,
            )
            .unwrap();
        }
        inv.providers
            .insert("minecraft".into(), ["1.20.1".into()].into());
        let mut findings = vec![];
        assert!(!dependencies(&inv, "fabric", &mut findings));
        assert_eq!(findings.len(), 3);
        assert_eq!(
            findings
                .iter()
                .filter_map(|f| f.dependency.as_deref())
                .collect::<Vec<_>>(),
            vec!["missing"]
        );
        for code in ["mod.version", "mod.conflict", "mod.missing"] {
            assert!(findings
                .iter()
                .any(|f| f.code == code && f.level == "error"));
        }
        inv.partial = true;
        findings.clear();
        dependencies(&inv, "fabric", &mut findings);
        assert!(findings.iter().all(|f| f.level == "warning"));
    }

    #[test]
    fn quilt_alternatives_and_forge_server_dependencies_are_not_missing() {
        let mut inv = Inventory::default();
        let q=jar(&[(QUILT,br#"{"quilt_loader":{"id":"app","version":"1","depends":[["first","second"],{"id":"third","unless":"fourth"}]}}"#)]);
        inv.inspect(Cursor::new(q), "quilt", "a.jar", 0).unwrap();
        assert!(inv.partial);
        assert!(inv.packages[0].rules.is_empty());

        let mut inv = Inventory::default();
        let toml = br#"[[mods]]
            modId = "demo"
            version = "2.2"
            [[dependencies.demo]]
            modId = "backend"
            side = "SERVER"
            [[dependencies.demo]]
            modId = "optional"
            type = "optional"
            versionRange = "[15,)"
        "#;
        inv.inspect(Cursor::new(jar(&[(NEO, toml)])), "neoforge", "demo.jar", 0)
            .unwrap();
        let mut found = vec![];
        assert!(!dependencies(&inv, "neoforge", &mut found));
        assert!(found.is_empty());
        inv.providers
            .insert("optional".into(), ["14".into()].into());
        dependencies(&inv, "neoforge", &mut found);
        assert_eq!(found.len(), 1);
    }

    #[test]
    fn archive_limits_fail_without_assuming_corruption() {
        let mut inv = Inventory::default();
        let large = jar(&[(FABRIC, &vec![0; 256 * 1024 + 1])]);
        assert_eq!(
            inv.inspect(Cursor::new(large), "fabric", "large.jar", 0),
            Err("limit")
        );
        assert_eq!(
            inv.inspect(Cursor::new(b"not zip"), "fabric", "broken.jar", 0),
            Err("archive")
        );
    }
}
