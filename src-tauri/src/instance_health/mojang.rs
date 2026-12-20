//! Resolve a shared file from Mojang's live manifest, never an instance URL.
//! This module cannot commit files. The caller owns snapshots and the edit lock.
use super::{runtime, Context, Fix, ResultOf};
use reqwest::blocking::Client;
use serde::Deserialize;
use sha1::{Digest, Sha1};
use std::{
    fs,
    io::{self, Read},
    path::PathBuf,
    time::Duration,
};

const MANIFEST: &str = "https://piston-meta.mojang.com/mc/game/version_manifest_v2.json";
const META_LIMIT: u64 = 4 * 1024 * 1024;
const CLIENT_LIMIT: u64 = 96 * 1024 * 1024;
const INDEX_LIMIT: u64 = 8 * 1024 * 1024;
const MISMATCH: &str = "Minecraft metadata changed. Refresh the installation before repairing.";
const UNVERIFIED: &str = "Mojang’s download could not be verified. No file was replaced.";
const UNAVAILABLE: &str = "Could not reach Mojang. Check your connection and try again.";
const UNSAFE: &str = "The shared game file cannot be safely replaced.";

#[derive(Deserialize)]
struct Manifest {
    versions: Vec<Entry>,
}
#[derive(Deserialize)]
struct Entry {
    id: String,
    sha1: String,
    url: String,
}

#[derive(Deserialize)]
#[serde(rename_all = "camelCase")]
struct Metadata {
    id: String,
    jar: Option<String>,
    downloads: Option<Downloads>,
    asset_index: Option<Object>,
}
#[derive(Deserialize)]
struct Downloads {
    client: Option<Object>,
}
#[derive(Deserialize)]
struct Object {
    id: Option<String>,
    sha1: String,
    size: u64,
    url: Option<String>,
}

// Keep just the identity when crossing the local metadata boundary.
#[derive(Debug, PartialEq, Eq)]
struct Identity {
    id: String,
    hash: String,
    size: u64,
}

fn valid_hash(s: &str) -> bool {
    s.len() == 40 && s.bytes().all(|b| b.is_ascii_hexdigit())
}

fn extract(
    bytes: &[u8],
    version: &str,
    fix: &Fix,
    official: bool,
) -> ResultOf<(Identity, Option<String>)> {
    let metadata: Metadata = serde_json::from_slice(bytes).map_err(|_| MISMATCH)?;
    if metadata.id != version
        || !runtime::id(version)
        || metadata.jar.as_deref().is_some_and(|j| j != version)
    {
        return Err(MISMATCH.into());
    }
    let (id, obj, limit) = match fix {
        Fix::Client => (
            version.to_owned(),
            metadata.downloads.and_then(|d| d.client).ok_or(MISMATCH)?,
            CLIENT_LIMIT,
        ),
        Fix::Index => {
            let obj = metadata.asset_index.ok_or(MISMATCH)?;
            let id = obj.id.clone().filter(|s| runtime::id(s)).ok_or(MISMATCH)?;
            (id, obj, INDEX_LIMIT)
        }
        _ => return Err(UNSAFE.into()),
    };
    if obj.size == 0 || obj.size > limit || !valid_hash(&obj.sha1) {
        return Err(MISMATCH.into());
    }
    let ident = Identity {
        id,
        hash: obj.sha1.to_ascii_lowercase(),
        size: obj.size,
    };
    Ok((ident, if official { obj.url } else { None }))
}

fn local(ctx: &Context<'_>, fix: &Fix) -> ResultOf<Identity> {
    let v = &ctx.config.version;
    if !runtime::id(v) {
        return Err(UNSAFE.into());
    }
    let path = ctx
        .data
        .join("minecraft/versions")
        .join(v)
        .join(format!("{v}.json"));
    let bytes = runtime::small_file(ctx.data, &path, META_LIMIT).ok_or(MISMATCH)?;
    Ok(extract(&bytes, v, fix, false)?.0)
}

pub(super) fn destination(ctx: &Context<'_>, fix: &Fix) -> ResultOf<PathBuf> {
    let obj = local(ctx, fix)?;
    let mc = ctx.data.join("minecraft");
    let path = match fix {
        Fix::Client => mc
            .join("versions")
            .join(&obj.id)
            .join(format!("{}.jar", obj.id)),
        Fix::Index => mc.join("assets/indexes").join(format!("{}.json", obj.id)),
        _ => return Err(UNSAFE.into()),
    };
    if !path.parent().is_some_and(|p| super::safe_dir(ctx.data, p))
        || !(super::safe_file(ctx.data, &path)
            || fs::symlink_metadata(&path).is_err_and(|e| e.kind() == io::ErrorKind::NotFound))
    {
        return Err(UNSAFE.into());
    }
    Ok(path)
}

// Exact URL matches also reject credentials, nonstandard ports, redirects,
// queries, fragments, encoded separators, and arbitrary paths on an allowed host.
fn official_url(url: &str, id: &str, hash: &str, client: bool) -> ResultOf<String> {
    if !runtime::id(id) || !valid_hash(hash) {
        return Err(UNVERIFIED.into());
    }
    let (allowed, route) = if client {
        (
            ["piston-data.mojang.com", "launcher.mojang.com"],
            format!("/v1/objects/{hash}/client.jar"),
        )
    } else {
        (
            ["piston-meta.mojang.com", "launchermeta.mojang.com"],
            format!("/v1/packages/{hash}/{id}.json"),
        )
    };
    allowed
        .into_iter()
        .map(|host| format!("https://{host}{route}"))
        .find(|s| s == url)
        .ok_or_else(|| UNVERIFIED.into())
}

fn fetch(http: &Client, url: &str, limit: u64) -> ResultOf<Vec<u8>> {
    let response = http.get(url).send().map_err(|_| UNAVAILABLE)?;
    if response.status() != reqwest::StatusCode::OK
        || response.content_length().is_some_and(|n| n > limit)
    {
        return Err(UNVERIFIED.into());
    }
    let mut bytes = Vec::new();
    response
        .take(limit + 1)
        .read_to_end(&mut bytes)
        .map_err(|_| UNAVAILABLE)?;
    if bytes.len() as u64 > limit {
        return Err(UNVERIFIED.into());
    }
    Ok(bytes)
}

fn verify(bytes: &[u8], hash: &str, expected: Option<u64>) -> ResultOf<()> {
    if expected.is_some_and(|size| bytes.len() as u64 != size)
        || !format!("{:x}", Sha1::digest(bytes)).eq_ignore_ascii_case(hash)
    {
        return Err(UNVERIFIED.into());
    }
    Ok(())
}

fn resolve(
    version: &str,
    fix: &Fix,
    requested: &Identity,
    mut get: impl FnMut(&str, u64) -> ResultOf<Vec<u8>>,
) -> ResultOf<Vec<u8>> {
    let manifest: Manifest =
        serde_json::from_slice(&get(MANIFEST, META_LIMIT)?).map_err(|_| UNVERIFIED)?;
    let entry = manifest
        .versions
        .into_iter()
        .find(|e| e.id == version)
        .ok_or(MISMATCH)?;
    let url = official_url(&entry.url, version, &entry.sha1, false)?;
    let bytes = get(&url, META_LIMIT)?;
    verify(&bytes, &entry.sha1, None)?;
    let (obj, url) = extract(&bytes, version, fix, true)?;
    if &obj != requested {
        return Err(MISMATCH.into());
    }
    let url = official_url(
        url.as_deref().ok_or(UNVERIFIED)?,
        &obj.id,
        &obj.hash,
        matches!(fix, Fix::Client),
    )?;
    let bytes = get(&url, obj.size)?;
    verify(&bytes, &obj.hash, Some(obj.size))?;
    Ok(bytes)
}

pub(super) fn replacement(ctx: &Context<'_>, fix: &Fix) -> ResultOf<Vec<u8>> {
    let requested = local(ctx, fix)?;
    let http = Client::builder()
        .https_only(true)
        .redirect(reqwest::redirect::Policy::none())
        .connect_timeout(Duration::from_secs(8))
        .timeout(Duration::from_secs(60))
        .user_agent("DelightLauncher/InstanceHealth")
        .build()
        .map_err(|_| UNAVAILABLE)?;
    let bytes = resolve(&ctx.config.version, fix, &requested, |url, limit| {
        fetch(&http, url, limit)
    })?;
    if local(ctx, fix)? != requested {
        return Err(MISMATCH.into());
    }
    Ok(bytes)
}

#[cfg(test)]
mod tests {
    use super::*;
    use serde_json::json;

    #[test]
    fn official_paths_only() {
        let hash = "a".repeat(40);
        let url = format!("https://piston-data.mojang.com/v1/objects/{hash}/client.jar");
        assert!(official_url(&url, "1.21.1", &hash, true).is_ok());
        for bad in [
            url.replace("https:", "http:"),
            url.replace(".com/", ".com.example/"),
            url.replace("/objects/", "/other/"),
            format!("{url}?test"),
        ] {
            assert!(official_url(&bad, "1.21.1", &hash, true).is_err())
        }
        assert!(official_url(&url, "../index", &hash, true).is_err());
        let meta = format!("https://launchermeta.mojang.com/v1/packages/{hash}/1.8.json");
        assert!(official_url(&meta, "1.8", &hash, false).is_ok());
    }

    #[test]
    fn local_urls_never_used_and_both_payloads_are_verified() {
        let file = b"test";
        let hash = format!("{:x}", Sha1::digest(file));
        let client_url = format!("https://piston-data.mojang.com/v1/objects/{hash}/client.jar");
        let metadata =
            json!({"id":"1.21.1","downloads":{"client":{"sha1":hash,"size":4,"url":client_url}}});
        let meta = metadata.to_string();
        let mh = format!("{:x}", Sha1::digest(meta.as_bytes()));
        let meta_url = format!("https://piston-meta.mojang.com/v1/packages/{mh}/1.21.1.json");
        let manifest = json!({"versions":[{"id":"1.21.1","sha1":mh,"url":meta_url}]}).to_string();
        let (mut local, url) = extract(
            meta.replace(&client_url, "http://untrusted.invalid")
                .as_bytes(),
            "1.21.1",
            &Fix::Client,
            false,
        )
        .unwrap();
        assert!(url.is_none());
        let check = |expected: &Identity, doc: &str, artifact: &[u8]| {
            resolve("1.21.1", &Fix::Client, expected, |path, _| {
                if path == MANIFEST {
                    Ok(manifest.as_bytes().to_vec())
                } else if path == meta_url {
                    Ok(doc.as_bytes().to_vec())
                } else if path == client_url {
                    Ok(artifact.to_vec())
                } else {
                    panic!("unexpected request")
                }
            })
        };
        assert_eq!(check(&local, &meta, file).unwrap(), file);
        assert!(check(&local, &meta, b"nope").is_err());
        assert!(check(&local, &format!("{meta} "), file).is_err());
        local.size += 1;
        assert!(check(&local, &meta, file).is_err());
    }

    #[test]
    fn index_id_and_length_are_bounded() {
        for (id, size) in [("../other", 1), ("17", 0), ("17", INDEX_LIMIT + 1)] {
            let data =
                json!({"id":"1.21.1","assetIndex":{"id":id,"sha1":"b".repeat(40),"size":size}});
            assert!(extract(data.to_string().as_bytes(), "1.21.1", &Fix::Index, false).is_err());
        }
    }
}

// Explicit live compatibility check. All inputs are public. The private test
// directory stands in for the launcher state, including a damaged asset index.
#[cfg(test)]
#[test]
#[ignore = "requires a live Mojang connection"]
fn verifies_asset_recovery_in_a_disposable_installation() {
    let version = "1.21.1";
    let http = Client::builder()
        .https_only(true)
        .redirect(reqwest::redirect::Policy::none())
        .timeout(Duration::from_secs(25))
        .build()
        .unwrap();
    let manifest: Manifest =
        serde_json::from_slice(&fetch(&http, MANIFEST, META_LIMIT).unwrap()).unwrap();
    let entry = manifest.versions.iter().find(|e| e.id == version).unwrap();
    let url = official_url(&entry.url, version, &entry.sha1, false).unwrap();
    let bytes = fetch(&http, &url, META_LIMIT).unwrap();
    verify(&bytes, &entry.sha1, None).unwrap();
    let data = std::env::temp_dir().join(uuid::Uuid::new_v4().to_string());
    let base = data.join("minecraft/versions").join(version);
    fs::create_dir_all(&base).unwrap();
    fs::create_dir_all(data.join("minecraft/assets/indexes")).unwrap();
    fs::write(base.join(format!("{version}.json")), &bytes).unwrap();
    let config:crate::InstanceConfig=serde_json::from_value(serde_json::json!({
        "name":"Test","id":"test","version":version,"loader":"Vanilla","memory":4096,"java":"Automatic","directory":data,
        "jvmArguments":"","mods":false,"resourcePacks":true,"shaderPacks":false,"config":true,"customResolution":false,"visible":true,"shortcut":false
    })).unwrap();
    let mut ctx = Context {
        data: &data,
        root: &data,
        config: &config,
        java: None,
    };
    let path = destination(&ctx, &Fix::Index).unwrap();
    fs::write(&path, b"bad").unwrap();
    let report = super::inspect(&mut ctx);
    let token = report
        .findings
        .iter()
        .find(|f| f.fix == Some(Fix::Index))
        .and_then(|f| f.token.as_deref())
        .unwrap();
    super::repairs::apply(&ctx, &Fix::Index, token).unwrap();
    let restored = fs::read(&path).unwrap();
    let identity = local(&ctx, &Fix::Index).unwrap();
    verify(&restored, &identity.hash, Some(identity.size)).unwrap();
    assert!(!super::inspect(&mut ctx)
        .findings
        .iter()
        .any(|f| f.fix == Some(Fix::Index)));
    assert_eq!(
        fs::read(
            fs::read_dir(data.join("health-backups/test"))
                .unwrap()
                .next()
                .unwrap()
                .unwrap()
                .path()
        )
        .unwrap(),
        b"bad"
    );
    fs::remove_dir_all(data).unwrap();
}
