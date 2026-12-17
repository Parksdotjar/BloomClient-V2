//! Public pack distribution. Tokens and device codes stay in native memory or the OS keyring.
use super::{create_manifest, write_share_archive, ShareManifest};
use crate::workspace_install::updates::atomic_record;
use base64::{engine::general_purpose::STANDARD, Engine};
use reqwest::blocking::{Client, RequestBuilder};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::{
    collections::BTreeMap,
    fs,
    path::PathBuf,
    sync::Mutex,
    time::{Duration, Instant},
};
#[path = "github_update.rs"]
pub(crate) mod updates;
#[path = "pack_catalog.rs"]
mod catalog;
#[path = "pack_changes.rs"]
mod pack_changes;
use catalog::Branding;
type R<T> = Result<T, String>;
const CLIENT_ID: &str = "Ov23liJRxAX4RtZikizT";
const API: &str = "https://api.github.com";
const VAULT: &str = "Delight Client Packs";
static LOCK: Mutex<()> = Mutex::new(());
static PAIR: Mutex<Option<Pair>> = Mutex::new(None);
static REVIEW: Mutex<Option<Review>> = Mutex::new(None);
struct Pair {
    owner: String,
    id: String,
    device: String,
    next: Instant,
    end: Instant,
    interval: u64,
}
struct Review {
    owner: String,
    id: String,
    created: Instant,
    job: Job,
}
enum Job {
    Publish {
        instance: String,
        repo: String,
        pack: Pack,
        announce: bool,
        account: u64,
        hook_id: String,
    },
    Announce {
        instance: String,
        repo: String,
        pack: Pack,
        hook_id: String,
    },
    Install {
        source: Source,
        old: Option<(String, String)>,
    },
}
#[derive(Serialize, Deserialize, Clone)]
#[serde(rename_all = "camelCase", deny_unknown_fields)]
struct Pack {
    version: String,
    notes: String,
    manifest: ShareManifest,
    #[serde(default, skip_serializing_if = "Branding::empty")]
    branding: Branding,
}
#[derive(Serialize, Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
pub(crate) struct Source {
    repo: String,
    repo_id: u64,
    owner_id: u64,
    pack: Pack,
    release: u64,
}
#[derive(Serialize, Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
struct Publisher {
    #[serde(default)]
    notes: String,
    #[serde(default)]
    game: String,
    #[serde(default)]
    name: String,
    repo: String,
    repo_id: u64,
    account: u64,
    version: String,
    blob: Option<String>,
    #[serde(default)]
    pending: Option<String>,
    #[serde(default)]
    branding: Branding,
    #[serde(default)]
    unconfirmed: bool,
}
#[derive(Default, Serialize, Deserialize)]
struct Library {
    login: Option<String>,
    #[serde(default)]
    hook: Option<String>,
    #[serde(default)]
    appearance: BTreeMap<String, Branding>,
    #[serde(default, skip_serializing_if = "BTreeMap::is_empty")]
    personal_icons: BTreeMap<String, String>,
    publishers: BTreeMap<String, Publisher>,
    following: BTreeMap<String, Source>,
}

// Artwork belongs to the player and repository across local installs.
// Never put private images on the public Pack or Publisher.
fn icon_key(owner: u64, repo: u64) -> String {
    format!("{owner}:{repo}")
}

impl Library {
    fn set_personal_icon(&mut self, instance: &str, creator: bool, icon: Option<String>) -> R<()> {
        let (_, repo, owner) = catalog::linked(self, instance, creator)?;
        let key = icon_key(owner, repo);
        if let Some(value) = icon {
            Branding::validate_icon(&value)?;
            self.personal_icons.insert(key, value);
        } else {
            self.personal_icons.remove(&key);
        }
        Ok(())
    }

    fn view(&self, installed: impl Fn(&str) -> bool) -> Value {
        let publishers: BTreeMap<_, _> = self.publishers.iter().map(|(id, link)| {
            let mut item = json!(link);
            item["iconKey"] = json!(icon_key(link.account, link.repo_id));
            (id, item)
        }).collect();
        let followed: Vec<_> = self.following.iter().filter(|(id, _)| installed(id))
            .map(|(id, s)| json!({
                "instance": id, "repo": s.repo, "version": s.pack.version,
                "name": s.pack.manifest.name, "notes": s.pack.notes,
                "game": s.pack.manifest.minecraft_version, "branding": s.pack.branding,
                "iconKey": icon_key(s.owner_id, s.repo_id)
            })).collect();
        json!({
            "login": self.login, "hook": self.hook, "publishers": publishers,
            "following": followed, "appearance": self.appearance, "personalIcons": self.personal_icons
        })
    }
}

#[derive(Deserialize)]
#[serde(tag = "type", rename_all = "camelCase", deny_unknown_fields)]
pub(crate) enum Request {
    View,
    Start,
    Poll {
        id: String,
    },
    Cancel {
        id: String,
    },
    Disconnect,
    Webhook {
        url: String,
    },
    ForgetHook,
    PersonalIcon {
        instance: String,
        creator: bool,
        icon: Option<String>,
    },
    Branding {
        instance: String,
        branding: Branding,
    },
    History {
        instance: String,
        creator: bool,
        page: u32,
    },
    Mods {
        instance: String,
        creator: bool,
        version: String,
    },
    Changelog {
        instance: String,
    },
    Resume {
        instance: String,
        announce: bool,
    },
    ReviewAnnouncement {
        instance: String,
    },
    Prepare {
        instance: String,
        name: String,
        version: String,
        notes: String,
        announce: bool,
    },
    Import {
        url: String,
    },
    Update {
        instance: String,
        #[serde(default)]
        major: bool,
    },
    Unfollow {
        instance: String,
    },
    Confirm {
        id: String,
    },
    Check {
        instance: String,
        #[serde(default)]
        major: bool,
    },
}
fn owner() -> R<String> {
    crate::read_account_store_checked()?
        .active_id
        .and_then(|s| uuid::Uuid::parse_str(&s).ok())
        .map(|v| v.to_string())
        .ok_or("Sign in to Minecraft first.".into())
}
fn guard(player: &str) -> R<()> {
    if owner()? != player {
        Err("Account changed. Reopen Packs.".into())
    } else {
        Ok(())
    }
}
fn root(player: &str) -> R<PathBuf> {
    let path = crate::bloom_data_dir()?.join("GitHub Packs").join(player);
    fs::create_dir_all(&path).map_err(|_| "Could not open pack preferences.")?;
    Ok(path.join("library.json"))
}
fn library(player: &str) -> R<Library> {
    let path = root(player)?;
    if !path.try_exists().map_err(|_| "Pack library unavailable.")? {
        return Ok(Library::default());
    }
    serde_json::from_reader(fs::File::open(path).map_err(|_| "Pack library unreadable.")?)
        .map_err(|_| "Invalid pack library. Your files were preserved.".into())
}
fn save(player: &str, l: &Library) -> R<()> {
    atomic_record(&root(player)?, l)
}
fn vault(player: &str, k: &str) -> R<keyring::Entry> {
    if !cfg!(any(windows, target_os = "macos")) {
        return Err("This computer has no supported credential store.".into());
    }
    keyring::Entry::new(VAULT, &format!("{player}-{k}"))
        .map_err(|_| "Unlock the system credential store.".into())
}
fn forget(player: &str, k: &str) -> R<()> {
    match vault(player, k)?.delete_credential() {
        Ok(()) | Err(keyring::Error::NoEntry) => Ok(()),
        _ => Err("Unable to remove this credential.".into()),
    }
}
fn token(player: &str) -> R<String> {
    vault(player, "github")?
        .get_password()
        .map_err(|_| "Connect GitHub again.".into())
}
fn client() -> R<Client> {
    Client::builder()
        .https_only(true)
        .redirect(reqwest::redirect::Policy::none())
        .timeout(Duration::from_secs(25))
        .user_agent(concat!("DelightClient/", env!("CARGO_PKG_VERSION")))
        .build()
        .map_err(|_| "Network unavailable.".into())
}
fn send(req: RequestBuilder) -> R<Value> {
    let resp = req
        .header("Accept", "application/json")
        .send()
        .map_err(|_| {
            "No response. Check your connection and verify any pending publication before retrying."
        })?;
    if !resp.status().is_success() {
        return Err(match resp.status().as_u16() {
            401 => "Authorization expired. Reconnect your account.",
            403 | 429 => "Access denied or rate limited. Check permissions or try later.",
            404 => "Repository, release, or connection unavailable.",
            409 | 422 => "Name, version or repository changed. Review your publication.",
            _ => "Provider declined the request.",
        }
        .into());
    }
    crate::bounded_blocking_json(resp, 2 * 1024 * 1024)
        .map_err(|_| "Invalid provider response.".into())
}
fn field<'a>(v: &'a Value, k: &str) -> R<&'a str> {
    v[k].as_str()
        .filter(|s| !s.is_empty())
        .ok_or_else(|| "Missing provider data.".into())
}
fn number(v: &Value, k: &str) -> R<u64> {
    v[k].as_u64()
        .filter(|id| *id > 0)
        .ok_or("Invalid provider identity.".into())
}
fn start(c: &Client, p: &str) -> R<Value> {
    let data = send(
        c.post("https://github.com/login/device/code")
            .form(&[("client_id", CLIENT_ID), ("scope", "public_repo")]),
    )?;
    let interval = number(&data, "interval")?.clamp(5, 60);
    let id = uuid::Uuid::new_v4().to_string();
    let code = field(&data, "user_code")?;
    let expires = number(&data, "expires_in")?.min(900);
    *PAIR.lock().map_err(|_| "Pairing unavailable.")? = Some(Pair {
        owner: p.into(),
        id: id.clone(),
        device: field(&data, "device_code")?.into(),
        next: Instant::now() + Duration::from_secs(interval),
        end: Instant::now() + Duration::from_secs(expires),
        interval,
    });
    Ok(json!({"id":id,"code":code,"interval":interval,"expiresIn":expires}))
}
fn poll(c: &Client, p: &str, id: &str, l: &mut Library) -> R<Value> {
    let mut lock = PAIR.lock().map_err(|_| "Pairing unavailable.")?;
    let pair = lock
        .as_mut()
        .filter(|v| v.owner == p && v.id == id && v.end > Instant::now())
        .ok_or("Pairing expired. Start again.")?;
    if pair.next > Instant::now() {
        return Ok(json!({"interval":pair.interval}));
    }
    let v = send(
        c.post("https://github.com/login/oauth/access_token")
            .form(&[
                ("client_id", CLIENT_ID),
                ("device_code", &pair.device),
                ("grant_type", "urn:ietf:params:oauth:grant-type:device_code"),
            ]),
    )?;
    match v["error"].as_str() {
        Some("slow_down") | Some("authorization_pending") => {
            if v["error"] == "slow_down" {
                pair.interval += 5
            }
            pair.next = Instant::now() + Duration::from_secs(pair.interval);
            return Ok(json!({"interval":pair.interval}));
        }
        Some(_) => return Err("GitHub authorization declined or expired.".into()),
        None => {}
    }
    lock.take();
    let access = field(&v, "access_token")?;
    if v["scope"] != "public_repo" {
        return Err("GitHub did not grant the expected public repository scope.".into());
    }
    let user = send(c.get(format!("{API}/user")).bearer_auth(access))?;
    guard(p)?;
    vault(p, "github")?
        .set_password(access)
        .map_err(|_| "Cannot store GitHub access securely.")?;
    l.login = Some(field(&user, "login")?.into());
    save(p, l)?;
    Ok(json!({"done":true}))
}
fn slug(s: &str) -> bool {
    (1..=100).contains(&s.len())
        && !s.starts_with('.')
        && !s.ends_with('.')
        && s.bytes()
            .all(|b| b.is_ascii_alphanumeric() || b"-_.".contains(&b))
}
fn repository(url: &str) -> R<String> {
    let raw = url
        .trim()
        .strip_prefix("https://github.com/")
        .ok_or("Paste the GitHub repository URL.")?
        .trim_end_matches('/');
    let (user, name) = raw
        .split_once('/')
        .ok_or("Include the owner and pack name.")?;
    if !slug(user) || !slug(name) || user.contains('.') || user.contains('_') {
        return Err("Use a public github.com/owner/pack link.".into());
    }
    Ok(raw.to_string())
}
fn hook_id(url: &str) -> R<String> {
    let (id, key) = url
        .strip_prefix("https://discord.com/api/webhooks/")
        .and_then(|v| v.split_once('/'))
        .ok_or("Paste a Discord channel webhook URL.")?;
    if !(15..=22).contains(&id.len())
        || !id.bytes().all(|b| b.is_ascii_digit())
        || !(30..=200).contains(&key.len())
        || !key
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || b"-_".contains(&b))
    {
        return Err("Invalid Discord webhook.".into());
    }
    Ok(id.into())
}
fn hook(player: &str) -> R<String> {
    let url = vault(player, "discord")?
        .get_password()
        .map_err(|_| "Connect Discord first.")?;
    hook_id(&url)?;
    Ok(url)
}
fn announcement(repo: &str, pack: &Pack) -> Value {
    json!({"allowed_mentions":{"parse":[]},"embeds":[{"title":format!("{} · {}",pack.manifest.name,pack.version),"url":format!("https://github.com/{repo}/releases/tag/v{}",pack.version),"description":pack.notes,"fields":[{"name":"Minecraft","value":pack.manifest.minecraft_version,"inline":true},{"name":"Fabric mods","value":pack.manifest.files.len().to_string(),"inline":true},{"name":"Import in Delight","value":format!("https://github.com/{repo}")}]}]})
}
fn version(v: &str) -> R<semver::Version> {
    let parsed = semver::Version::parse(v).map_err(|_| "Use a release version like 1.0.0.")?;
    if v.len() > 40 || !parsed.pre.is_empty() || !parsed.build.is_empty() {
        return Err("Use a stable version such as 1.0.0.".into());
    }
    Ok(parsed)
}
impl Pack {
    fn validate(&self) -> R<()> {
        self.branding.validate()?;
        let m = &self.manifest;
        version(&self.version)?;
        if self.notes.trim().is_empty()
            || self.notes.len() > 2000
            || m.schema_version != 1
            || m.loader != "fabric"
            || !slug(&m.minecraft_version)
            || !slug(&m.loader_version)
            || m.name.trim().is_empty()
            || m.name.len() > 96
            || m.name.chars().any(char::is_control)
            || m.files.is_empty()
            || m.files.len() > 500
            || !m.missing_mods.is_empty()
        {
            return Err(
                "Use a Fabric pack with 1–500 recognized mods, a short name and release notes."
                    .into(),
            );
        }
        let mut paths = std::collections::HashSet::new();
        let mut size = 0;
        for f in &m.files {
            let path = crate::safe_pack_path(&f.path)?;
            if !f.path.starts_with("mods/")
                || path.components().count() != 2
                || !f.path.ends_with(".jar")
                || !paths.insert(f.path.to_ascii_lowercase())
                || f.env.is_some()
                || f.downloads.len() != 1
                || !f.downloads[0].starts_with("https://cdn.modrinth.com/data/")
                || !crate::allowed_pack_download(&f.downloads[0])
                || !crate::valid_pack_digest(&f.hashes.sha1, 40)
                || !f
                    .hashes
                    .sha512
                    .as_ref()
                    .is_some_and(|v| crate::valid_pack_digest(v, 128))
                || !f
                    .file_size
                    .is_some_and(|n| (1..=crate::PACK_FILE_LIMIT).contains(&n))
            {
                return Err("Invalid mod path, download or checksum.".into());
            }
            size += f.file_size.unwrap();
        }
        if size > crate::PACK_OUTPUT_LIMIT {
            return Err("Pack download is too large.".into());
        }
        Ok(())
    }
    fn files(&self) -> BTreeMap<String, String> {
        self.manifest
            .files
            .iter()
            .map(|f| (f.path.clone(), f.hashes.sha512.clone().unwrap_or_default()))
            .collect()
    }
}
fn check_metadata(c: &Client, repo: &str) -> R<(u64, u64)> {
    repository(&format!("https://github.com/{repo}"))?;
    let m = send(c.get(format!("{API}/repos/{repo}")))?;
    if !field(&m, "full_name")?.eq_ignore_ascii_case(repo) || m["private"] != false {
        return Err("The repository moved or is no longer public.".into());
    }
    Ok((number(&m, "id")?, number(&m["owner"], "id")?))
}
fn latest(c: &Client, repo: &str, prior: Option<&Source>) -> R<Source> {
    let (repo_id, owner_id) = check_metadata(c, repo)?;
    if prior.is_some_and(|v| v.repo_id != repo_id || v.owner_id != owner_id) {
        return Err(
            "Repository ownership changed. Import separately to review the new publisher.".into(),
        );
    }
    let r = send(c.get(format!("{API}/repos/{repo}/releases/latest")))?;
    tagged(c, repo, repo_id, owner_id, &r, None)
}

fn tagged(
    c: &Client,
    repo: &str,
    repo_id: u64,
    owner_id: u64,
    r: &Value,
    prior: Option<&mut Pack>,
) -> R<Source> {
    let tag = field(r, "tag_name")?;
    let v = tag
        .strip_prefix('v')
        .ok_or("This repository needs a Delight release.")?;
    version(v)?;
    let pack = read_pack(c, repo, &format!("refs/tags/{tag}"), prior)?;
    if pack.version != v {
        return Err("Release and manifest versions differ.".into());
    }
    Ok(Source {
        repo: repo.into(),
        repo_id,
        owner_id,
        pack,
        release: number(r, "id")?,
    })
}

fn read_pack(c: &Client, repo: &str, reference: &str, mut prior: Option<&mut Pack>) -> R<Pack> {
    let data = send(
        c.get(format!("{API}/repos/{repo}/contents/delight.json"))
            .query(&[("ref", reference)]),
    )?;
    let bytes = STANDARD
        .decode(field(&data, "content")?.replace('\n', ""))
        .map_err(|_| "Invalid release file.")?;
    let mut pack: Pack = serde_json::from_slice(&bytes)
        .map_err(|_| "This release does not contain a Delight pack.")?;
    pack.validate()?;
    let mut hashes: Vec<_> = pack.manifest.files.iter().map(|f| &f.hashes.sha1).collect();
    if let Some(ref old) = prior {
        hashes.extend(old.manifest.files.iter().map(|f| &f.hashes.sha1));
    }
    hashes.sort_unstable();
    hashes.dedup();
    let versions: std::collections::HashMap<String, crate::ModrinthVersion> =
        crate::bounded_blocking_json(
            c.post("https://api.modrinth.com/v2/version_files")
                .json(&json!({"algorithm":"sha1","hashes":hashes}))
                .send()
                .and_then(|r| r.error_for_status())
                .map_err(|_| "Could not verify this release with Modrinth.")?,
            16 * 1024 * 1024,
        )?;
    for item in &pack.manifest.files {
        let matched = super::resolve_modrinth_file(
            versions
                .get(&item.hashes.sha1)
                .ok_or("A release mod is missing from Modrinth.")?,
            &item.hashes.sha1,
            &pack.manifest.minecraft_version,
        )?;
        if matched.url != item.downloads[0]
            || Some(matched.size) != item.file_size
            || matched.hashes.get("sha512") != item.hashes.sha512.as_ref()
            || item.path != format!("mods/{}", matched.filename)
        {
            return Err("A release mod does not match Modrinth. Installation stopped.".into());
        }
    }
    super::label_files(&mut pack.manifest, &versions);
    if let Some(old) = prior.take() {
        super::label_files(&mut old.manifest, &versions);
    }
    Ok(pack)
}

fn readout(pack: &Pack, repo: &str, prior: Option<&Pack>) -> Value {
    let items = pack_changes::compare(pack, prior);
    json!({"name":pack.manifest.name,"repo":repo,"version":pack.version,"game":pack.manifest.minecraft_version,"loader":pack.manifest.loader_version,"notes":pack.notes,"files":items,"missing":[],"announce":false,"branding":pack.branding})
}
fn review(player: &str, job: Job, prior: Option<&Pack>, missing: Vec<String>) -> R<Value> {
    let id = uuid::Uuid::new_v4().to_string();
    let (pack, repo, announce) = match &job {
        Job::Publish {
            pack,
            repo,
            announce,
            ..
        } => (pack, repo, *announce),
        Job::Announce { pack, repo, .. } => (pack, repo, true),
        Job::Install { source, .. } => (&source.pack, &source.repo, false),
    };
    let mut view = readout(pack, repo, prior);
    view["id"] = json!(id);
    view["announce"] = json!(announce);
    view["missing"] = json!(missing);
    *REVIEW.lock().map_err(|_| "Review unavailable.")? = Some(Review {
        owner: player.into(),
        id,
        created: Instant::now(),
        job,
    });
    Ok(view)
}
fn manifest_bytes(pack: &Pack) -> R<Vec<u8>> {
    let bytes = serde_json::to_vec_pretty(pack).map_err(|_| "Invalid manifest.")?;
    if bytes.len() > 850000 {
        return Err(
            "Release too large. Reduce the banner or remove artwork and review again.".into(),
        );
    }
    Ok(bytes)
}
fn digest(bytes: &[u8]) -> String {
    use sha2::{Digest, Sha256};
    format!("{:x}", Sha256::digest(bytes))
}
fn pending_commit(pending: &str) -> R<(&str, &str)> {
    pending
        .split_once(':')
        .filter(|(hash, commit)| {
            crate::valid_pack_digest(hash, 64) && crate::valid_pack_digest(commit, 40)
        })
        .ok_or_else(|| "Cannot verify the pending release.".into())
}
fn verified_link(c: &Client, l: &Library, id: &str, creator: bool) -> R<(String, u64, u64)> {
    let (repo, rid, uid) = catalog::linked(l, id, creator)?;
    if check_metadata(c, repo)? != (rid, uid) {
        return Err("The repository or its owner changed.".into());
    }
    Ok((repo.to_owned(), rid, uid))
}
fn author(c: &Client, p: &str, account: u64) -> R<()> {
    let user = send(c.get(format!("{API}/user")).bearer_auth(token(p)?))?;
    if number(&user, "id")? != account {
        return Err("Connect the GitHub account that created this pack.".into());
    }
    Ok(())
}
fn local_manifest(app: &tauri::AppHandle, instance: &str) -> R<ShareManifest> {
    crate::instance_actions::validate_id(instance)?;
    let config = crate::load_instance(instance)?;
    if !config.visible || config.id != instance {
        return Err("Select a visible instance.".into());
    }
    let dir = crate::existing_content_folder(&config, "mods", true)?
        .ok_or("Choose an instance with mods.")?;
    for entry in fs::read_dir(dir).map_err(|_| "Cannot read mods.")? {
        if crate::instance_actions::linked(
            &fs::symlink_metadata(entry.map_err(|_| "Cannot read file.")?.path())
                .map_err(|_| "Cannot verify file.")?,
        ) {
            return Err("Linked mod files cannot be published.".into());
        }
    }
    create_manifest(app, instance)
}
fn deliver(
    c: &Client,
    p: &str,
    l: &mut Library,
    instance: &str,
    repo: &str,
    pack: &Pack,
    url: String,
) -> R<bool> {
    guard(p)?;
    let sent = send(
        c.post(format!("{url}?wait=true"))
            .json(&announcement(repo, pack)),
    )
    .is_ok();
    if sent {
        l.publishers
            .get_mut(instance)
            .ok_or("Publisher unavailable.")?
            .unconfirmed = false;
        save(p,l).map_err(|_|"Discord accepted this message but tracking failed. Check the channel before posting again.")?;
    }
    Ok(sent)
}
fn recover_write(c: &Client, key: &str, repo: &str, expected: &str) -> R<(String, String)> {
    let list = send(
        c.get(format!("{API}/repos/{repo}/commits"))
            .bearer_auth(key)
            .query(&[("path", "delight.json"), ("per_page", "1")]),
    )?;
    let commit = field(&list[0], "sha")?;
    if !crate::valid_pack_digest(commit, 40) {
        return Err("Invalid commit.".into());
    }
    let data = send(
        c.get(format!("{API}/repos/{repo}/contents/delight.json"))
            .query(&[("ref", commit)])
            .bearer_auth(key),
    )?;
    let bytes = STANDARD
        .decode(field(&data, "content")?.replace('\n', ""))
        .map_err(|_| "Invalid manifest.")?;
    if digest(&bytes) != expected {
        return Err("Unconfirmed manifest.".into());
    }
    Ok((commit.into(), field(&data, "sha")?.into()))
}

fn publish(
    c: &Client,
    p: &str,
    l: &mut Library,
    instance: &str,
    repo: &str,
    account: u64,
    pack: &Pack,
    announce: bool,
    hook_id_at_review: &str,
) -> R<Value> {
    let key = token(p)?;
    let user = send(c.get(format!("{API}/user")).bearer_auth(&key))?;
    if number(&user, "id")? != account {
        return Err("GitHub account changed.".into());
    }
    let webhook = if announce {
        let url = hook(p)?;
        if hook_id(&url)? != hook_id_at_review {
            return Err("Discord destination changed.".into());
        }
        Some(url)
    } else {
        None
    };
    let bytes = manifest_bytes(pack)?;
    if !l.publishers.contains_key(instance) {
        guard(p)?;
        let m=send(c.post(format!("{API}/user/repos")).bearer_auth(&key).json(&json!({"name":repo.split('/').next_back(),"private":false,"auto_init":true,"description":"Minecraft modpack published with Delight Client"})))?;
        if field(&m, "full_name")? != repo || number(&m["owner"], "id")? != account {
            return Err("Check the new repository on GitHub.".into());
        }
        l.publishers.insert(
            instance.into(),
            Publisher {
                notes: String::new(),
                game: String::new(),
                name: String::new(),
                repo: repo.into(),
                repo_id: number(&m, "id")?,
                account,
                version: String::new(),
                blob: None,
                pending: None,
                branding: pack.branding.clone(),
                unconfirmed: false,
            },
        );
        l.appearance.remove(instance);
        save(p, l)?;
    }
    let mut link = l.publishers[instance].clone();
    if link.repo != repo
        || link.account != account
        || check_metadata(c, repo)? != (link.repo_id, account)
    {
        return Err("The repository or publisher changed. Publishing stopped.".into());
    }
    let tag = format!("v{}", pack.version);
    let path = format!("{API}/repos/{repo}/contents/delight.json");
    let mut body = json!({"message":format!("Publish {tag}"),"content":STANDARD.encode(&bytes)});
    if let Some(blob) = &link.blob {
        body["sha"] = json!(blob)
    }
    // A successful commit can be resumed if creating the release failed.
    let digest = digest(&bytes);
    let resuming = link.pending.is_some();
    if let Some(pending) = link.pending.as_deref() {
        if pending_commit(pending)?.0 != digest {
            return Err(
                "The reviewed release differs from the pending commit. Resume it again.".into(),
            );
        }
    }
    let sha = if let Some(commit) = link
        .pending
        .as_deref()
        .and_then(|s| s.strip_prefix(&format!("{digest}:")))
    {
        commit.to_owned()
    } else {
        guard(p)?;
        let (commit, blob) = match send(c.put(&path).bearer_auth(&key).json(&body)) {
            Ok(committed) => (
                field(&committed["commit"], "sha")?.to_owned(),
                field(&committed["content"], "sha")?.to_owned(),
            ),
            Err(error) => {
                // The PUT may have reached GitHub even when its response was lost.
                // Adopt only an exact byte match on this same linked repository.
                let recovered = recover_write(c, &key, repo, &digest).map_err(|_| error)?;
                guard(p)?;
                recovered
            }
        };
        link.blob = Some(blob);
        link.pending = Some(format!("{digest}:{commit}"));
        l.publishers.insert(instance.into(), link.clone());
        save(p, l)?;
        commit
    };
    guard(p)?;
    // Resolve a lost success response before sending a second write.
    let existing = if resuming {
        let response = c
            .get(format!("{API}/repos/{repo}/releases/tags/{tag}"))
            .bearer_auth(&key)
            .send()
            .map_err(|_| "Cannot check the pending release.")?;
        match response.status().as_u16() {
            404 => None,
            200 => Some(
                crate::bounded_blocking_json::<Value>(response, 2 * 1024 * 1024)
                    .map_err(|_| "Invalid release response.")?,
            ),
            _ => return Err("Cannot verify the pending release. Try again later.".into()),
        }
    } else {
        None
    };
    guard(p)?;
    let release = if let Some(existing) = existing {
        existing
    } else {
        send(c.post(format!("{API}/repos/{repo}/releases")).bearer_auth(&key).json(&json!({
        "tag_name":tag, "target_commitish":sha,"name":format!("{} · {tag}",pack.manifest.name),"body":pack.notes,"make_latest":"true"
    }))).or_else(|_|send(c.get(format!("{API}/repos/{repo}/releases/tags/{tag}")).bearer_auth(&key)))
    .map_err(|_|"Manifest committed. Choose Resume release to verify it and finish publishing.")?
    };
    if release["tag_name"] != tag
        || release["draft"] != false
        || release["prerelease"] != false
        || release["body"] != pack.notes
    {
        return Err("Check the release on GitHub.".into());
    }
    let reference = send(
        c.get(format!("{API}/repos/{repo}/git/ref/tags/{tag}"))
            .bearer_auth(&key),
    )
    .map_err(|_| "Release created. Tag verification unavailable, so Discord was skipped.")?;
    if reference["object"]["sha"] != sha {
        return Err("Release tag points to another commit. Check GitHub before sharing.".into());
    }
    link.notes = pack.notes.clone();
    link.name = pack.manifest.name.clone();
    link.game = pack.manifest.minecraft_version.clone();
    link.version = pack.version.clone();
    link.pending = None;
    link.unconfirmed = announce;
    link.branding = pack.branding.clone();
    l.publishers.insert(instance.into(), link);
    save(p, l).map_err(|_| "Published, but local tracking failed. Check GitHub.")?;
    let sent = webhook
        .map(|url| deliver(c, p, l, instance, repo, pack, url))
        .transpose()?;
    Ok(json!({"repo":repo,"sent":sent}))
}
pub(crate) struct Install {
    player: String,
    source: Source,
}
impl Install {
    pub(crate) fn finish(&self, id: &str) -> R<()> {
        let _lock = LOCK.lock().map_err(|_| "Pack library unavailable.")?;
        let mut l = library(&self.player)?;
        l.following.insert(id.into(), self.source.clone());
        save(&self.player, &l)
    }
}
fn handle(app: tauri::AppHandle, p: &str, req: Request) -> R<Value> {
    use tauri::Manager;
    let _lock = LOCK.lock().map_err(|_| "Publishing unavailable.")?;
    guard(p)?;
    let mut l = library(p)?;
    let c = client()?;
    match req {
        Request::View => return Ok(l.view(|id| crate::load_instance(id).is_ok())),
        Request::PersonalIcon { instance, creator, icon } => {
            l.set_personal_icon(&instance, creator, icon)?;
            guard(p)?;
            save(p, &l)?;
        }
        Request::Start => return start(&c, p),
        Request::Poll { id } => return poll(&c, p, &id, &mut l),
        Request::Cancel { id } => {
            let mut code = PAIR.lock().map_err(|_| "Pairing unavailable.")?;
            if code.as_ref().is_some_and(|v| v.owner == p && v.id == id) {
                code.take();
            }
        }
        Request::Disconnect => {
            forget(p, "github")?;
            l.login = None;
            PAIR.lock().map_err(|_| "Pairing unavailable.")?.take();
            REVIEW.lock().map_err(|_| "Review unavailable.")?.take();
            save(p, &l)?;
        }
        Request::Webhook { url } => {
            let expected = hook_id(&url)?;
            let details = send(c.get(&url))?;
            if details["id"] != expected || details["type"] != 1 {
                return Err("Use an incoming Discord webhook.".into());
            }
            guard(p)?;
            vault(p, "discord")?
                .set_password(&url)
                .map_err(|_| "Cannot save this webhook securely.")?;
            l.hook = Some(format!(
                "{} · {}",
                details["name"].as_str().unwrap_or("Discord"),
                field(&details, "channel_id")?
            ));
            save(p, &l)?;
        }
        Request::ForgetHook => {
            forget(p, "discord")?;
            l.hook = None;
            save(p, &l)?;
        }
        Request::Unfollow { instance } => {
            l.following.remove(&instance);
            save(p, &l)?;
        }
        Request::Branding { instance, branding } => {
            branding.validate()?;
            if let Some(link) = l.publishers.get_mut(&instance) {
                if link.pending.is_some() {
                    return Err("Finish the pending release before changing artwork.".into());
                }
                link.branding = branding;
            } else {
                crate::instance_actions::validate_id(&instance)?;
                let config = crate::load_instance(&instance)?;
                if !config.visible || config.id != instance {
                    return Err("Select a visible instance.".into());
                }
                if branding.empty() {
                    l.appearance.remove(&instance);
                } else {
                    l.appearance.insert(instance, branding);
                }
            }
            guard(p)?;
            save(p, &l)?;
        }
        Request::History {
            instance,
            creator,
            page,
        } => {
            let (repo, _, _) = verified_link(&c, &l, &instance, creator)?;
            return catalog::history(&c, &repo, page);
        }
        Request::Mods {
            instance,
            creator,
            version: v,
        } => {
            version(&v)?;
            let (repo, rid, uid) = verified_link(&c, &l, &instance, creator)?;
            let row = send(c.get(format!("{API}/repos/{repo}/releases/tags/v{v}")))?;
            if row["tag_name"] != format!("v{v}")
                || row["draft"] != false
                || row["prerelease"] != false
            {
                return Err("Release unavailable.".into());
            }
            let source = tagged(&c, &repo, rid, uid, &row, None)?;
            return Ok(readout(&source.pack, &repo, None));
        }
        Request::Changelog { instance } => {
            let mut manifest = local_manifest(&app, &instance)?;
            let missing = std::mem::take(&mut manifest.missing_mods);
            let pack = Pack {
                manifest,
                version: "1.0.0".into(),
                notes: "Draft".into(),
                branding: Branding::default(),
            };
            pack.validate()?;
            let previous = if let Some(link) = l
                .publishers
                .get(&instance)
                .filter(|v| !v.version.is_empty())
            {
                let (repo, _, _) = verified_link(&c, &l, &instance, true)?;
                version(&link.version)?;
                Some(read_pack(
                    &c,
                    &repo,
                    &format!("refs/tags/v{}", link.version),
                    None,
                )?)
            } else {
                None
            };
            let items = pack_changes::compare(&pack, previous.as_ref());
            return Ok(json!({"notes":pack_changes::changelog(&items),"excluded":missing.len()}));
        }
        Request::Resume { instance, announce } => {
            let (repo, _, account) = verified_link(&c, &l, &instance, true)?;
            author(&c, p, account)?;
            let link = &l.publishers[&instance];
            let (expected, commit) =
                pending_commit(link.pending.as_deref().ok_or("No pending release.")?)?;
            let pack = read_pack(&c, &repo, commit, None)?;
            let bytes =
                serde_json::to_vec_pretty(&pack).map_err(|_| "Cannot verify this release.")?;
            if digest(&bytes) != expected {
                return Err("The pending manifest changed. Publication stopped.".into());
            }
            let dest = if announce {
                hook_id(&hook(p)?)?
            } else {
                String::new()
            };
            let prior = if link.version.is_empty() {
                None
            } else {
                version(&link.version)?;
                Some(read_pack(
                    &c,
                    &repo,
                    &format!("refs/tags/v{}", link.version),
                    None,
                )?)
            };
            return review(
                p,
                Job::Publish {
                    instance,
                    repo,
                    pack,
                    announce,
                    account,
                    hook_id: dest,
                },
                prior.as_ref(),
                vec![],
            );
        }
        Request::ReviewAnnouncement { instance } => {
            let (repo, _, account) = verified_link(&c, &l, &instance, true)?;
            author(&c, p, account)?;
            let link = &l.publishers[&instance];
            if !link.unconfirmed {
                return Err("No unconfirmed announcement.".into());
            }
            let source = latest(&c, &repo, None)?;
            if source.pack.version != link.version
                || source.pack.notes != link.notes
                || source.owner_id != account
                || source.repo_id != link.repo_id
            {
                return Err("The published release changed. Check GitHub before posting.".into());
            }
            return review(
                p,
                Job::Announce {
                    instance,
                    repo,
                    pack: source.pack,
                    hook_id: hook_id(&hook(p)?)?,
                },
                None,
                vec![],
            );
        }
        Request::Prepare {
            instance,
            name,
            version: v,
            notes,
            announce,
        } => {
            let actor = send(c.get(format!("{API}/user")).bearer_auth(token(p)?))?;
            let account = number(&actor, "id")?;
            let (repo, prior) = if let Some(link) = l.publishers.get(&instance) {
                if link.pending.is_some() {
                    return Err("Resume the unconfirmed release before starting another.".into());
                }
                if link.account != account {
                    return Err("Connect the GitHub account that created this pack.".into());
                }
                if !link.version.is_empty() && version(&v)? <= version(&link.version)? {
                    return Err("Choose a newer version.".into());
                }
                let previous = if link.version.is_empty() {
                    None
                } else {
                    let s = latest(&c, &link.repo, None)?;
                    if s.pack.version != link.version || s.repo_id != link.repo_id {
                        return Err(
                            "The published pack changed outside Delight. Review it on GitHub."
                                .into(),
                        );
                    }
                    Some(s.pack)
                };
                (link.repo.clone(), previous)
            } else {
                if !slug(&name) {
                    return Err("Use letters, numbers or hyphens for the pack link.".into());
                }
                (format!("{}/{}", field(&actor, "login")?, name), None)
            };
            let mut manifest = local_manifest(&app, &instance)?;
            let missing = std::mem::take(&mut manifest.missing_mods);
            let pack = Pack {
                manifest,
                branding: l
                    .publishers
                    .get(&instance)
                    .map(|x| x.branding.clone())
                    .or_else(|| l.appearance.get(&instance).cloned())
                    .unwrap_or_default(),
                version: v,
                notes,
            };
            pack.validate()?;
            manifest_bytes(&pack)?;
            let dest = if announce {
                hook_id(&hook(p)?)?
            } else {
                String::new()
            };
            return review(
                p,
                Job::Publish {
                    instance,
                    repo,
                    pack,
                    announce,
                    account,
                    hook_id: dest,
                },
                prior.as_ref(),
                missing,
            );
        }
        Request::Import { url } => {
            let repo = repository(&url)?;
            let mut existing = l.following.iter().filter(|(id, link)| {
                link.repo.eq_ignore_ascii_case(&repo) && crate::load_instance(id).is_ok()
            });
            if let Some((id, _)) = existing.next() {
                if existing.next().is_some() {
                    return Err("Choose the instance to update under Followed packs.".into());
                }
                return Ok(json!({"linked": id}));
            }
            return review(
                p,
                Job::Install {
                    source: latest(&c, &repo, None)?,
                    old: None,
                },
                None,
                vec![],
            );
        }
        Request::Check {
            ref instance,
            major,
        }
        | Request::Update {
            ref instance,
            major,
        } => {
            let prior = l.following.get(instance).ok_or("Subscription removed.")?;
            let row = catalog::candidate(&c, prior, major)?;
            let tag = field(&row, "tag_name")?;
            let newer = version(tag.strip_prefix('v').ok_or("Invalid version.")?)?
                > version(&prior.pack.version)?;
            if matches!(req, Request::Check { .. }) {
                return Ok(json!({"available":newer,"tag":tag}));
            }
            if !newer {
                return Err("The available release changed. Check again.".into());
            }
            let (repo, rid, uid) = verified_link(&c, &l, instance, false)?;
            let mut previous = prior.pack.clone();
            let source = tagged(&c, &repo, rid, uid, &row, Some(&mut previous))?;
            return review(
                p,
                Job::Install {
                    source,
                    old: Some((instance.clone(), updates::fingerprint(prior)?)),
                },
                Some(&previous),
                vec![],
            );
        }
        Request::Confirm { id } => {
            let ticket = REVIEW
                .lock()
                .map_err(|_| "Review unavailable.")?
                .take()
                .filter(|t| {
                    t.owner == p && t.id == id && t.created.elapsed() < Duration::from_secs(180)
                })
                .ok_or("Review expired. Review again.")?;
            match ticket.job {
                Job::Publish {
                    instance,
                    repo,
                    pack,
                    announce,
                    account,
                    hook_id,
                } => {
                    return publish(
                        &c, p, &mut l, &instance, &repo, account, &pack, announce, &hook_id,
                    )
                }
                Job::Announce {
                    instance,
                    repo,
                    pack,
                    hook_id: expected,
                } => {
                    let link = l
                        .publishers
                        .get(&instance)
                        .ok_or("Publisher unavailable.")?;
                    if !link.unconfirmed
                        || link.repo != repo
                        || link.version != pack.version
                        || link.notes != pack.notes
                    {
                        return Err("This announcement changed. Review it again.".into());
                    }
                    let url = hook(p)?;
                    if hook_id(&url)? != expected {
                        return Err("Discord destination changed. Review again.".into());
                    }
                    let sent = deliver(&c, p, &mut l, &instance, &repo, &pack, url)?;
                    return Ok(json!({"sent":sent}));
                }
                Job::Install { source, old } => {
                    if let Some((id, reviewed)) = old {
                        let prior = l.following.get(&id).ok_or("Subscription changed.")?;
                        if updates::fingerprint(prior)? != reviewed {
                            return Err("The installed release changed. Review this update again.".into());
                        }
                        updates::start(&app, p, &id, prior.clone(), source)?;
                        return Ok(json!({"instance": id, "updating": true}));
                    }
                    let archive = write_share_archive(
                        &uuid::Uuid::new_v4().to_string(),
                        &source.pack.manifest,
                    )?;
                    let state = app.state::<crate::LauncherState>();
                    let id = crate::import_pack_with_source(
                        app.clone(),
                        &state,
                        crate::featured_packs::Archive::from_path(archive),
                        None,
                        None,
                        None,
                        false,
                        Some(Install {
                            player: p.to_string(),
                            source,
                        }),
                    )?;
                    return Ok(json!({"instance":id}));
                }
            }
        }
    }
    Ok(Value::Null)
}
#[tauri::command]
pub(crate) async fn github_packs(
    app: tauri::AppHandle,
    webview: tauri::WebviewWindow,
    player: String,
    request: Request,
) -> R<Value> {
    if webview.label() != "main" {
        return Err("Open Packs in the launcher.".into());
    }
    let player = uuid::Uuid::parse_str(&player)
        .map_err(|_| "Sign in to Minecraft.")?
        .to_string();
    tauri::async_runtime::spawn_blocking(move || handle(app, &player, request))
        .await
        .map_err(|_| "Pack task interrupted.")?
}
#[cfg(test)]
mod tests {
    use super::*;
    fn pack() -> Pack {
        serde_json::from_value(json!({"version":"1.2.3","notes":"@everyone\nrelease","manifest":{"schemaVersion":1,"name":"Test","loader":"fabric","minecraftVersion":"26.4","loaderVersion":"0.18.1","files":[{"path":"mods/a.jar","hashes":{"sha1":"b".repeat(40),"sha512":"a".repeat(128)},"downloads":["https://cdn.modrinth.com/data/test/versions/fixture/a.jar"],"fileSize":1234}]}})).unwrap()
    }
    #[test]
    fn recovery_matches_only_the_reviewed_manifest() {
        let mut original = pack();
        let bytes = serde_json::to_vec_pretty(&original).unwrap();
        let pending = format!("{}:{}", digest(&bytes), "a".repeat(40));
        let (expected, _) = pending_commit(&pending).unwrap();
        let restored: Pack = serde_json::from_slice(&bytes).unwrap();
        assert_eq!(
            expected,
            digest(&serde_json::to_vec_pretty(&restored).unwrap())
        );
        original.notes.push('!');
        assert_ne!(
            expected,
            digest(&serde_json::to_vec_pretty(&original).unwrap())
        );
        assert!(pending_commit("bad:/branch").is_err());
        assert!(pending_commit(&format!("{}:main", expected)).is_err());
        assert!(String::from_utf8(bytes).unwrap().find("branding").is_none());
    }
    #[test]
    fn personal_artwork_is_local_and_follows_repository_identity() {
        let mut library: Library = serde_json::from_value(json!({
            "publishers":{"origin":{"repo":"creator/Cozy","repoId":1,"account":2,"version":"1.0.0"}},
            "following":{"installed":{"repo":"creator/Cozy","repoId":1,"ownerId":2,"pack":pack(),"release":3}}
        })).unwrap();
        let mut data = std::io::Cursor::new(Vec::new());
        image::DynamicImage::new_rgb8(32, 32)
            .write_to(&mut data, image::ImageFormat::WebP).unwrap();
        let icon = format!("data:image/webp;base64,{}", STANDARD.encode(data.into_inner()));
        assert!(library.set_personal_icon("installed", true, Some(icon.clone())).is_err());
        assert!(library.set_personal_icon("installed", false, Some("https://bad".into())).is_err());
        library.set_personal_icon("installed", false, Some(icon.clone())).unwrap();
        let previous = library.following.remove("installed").unwrap();
        library.following.insert("updated".into(), previous);
        let mut library: Library = serde_json::from_value(json!(library)).unwrap();
        let view = library.view(|_| true);
        assert_eq!(view["publishers"]["origin"]["iconKey"], "2:1");
        assert_eq!(view["following"][0]["iconKey"], "2:1");
        assert_eq!(view["personalIcons"]["2:1"], icon);
        assert!(!json!(library.following).to_string().contains(&icon));
        assert!(!json!(library.publishers).to_string().contains(&icon));
        assert!(Library::default().personal_icons.is_empty());
        library.following.get_mut("updated").unwrap().owner_id = 9;
        assert_eq!(library.view(|_| true)["following"][0]["iconKey"], "9:1");
        library.set_personal_icon("origin", true, None).unwrap();
        assert!(library.personal_icons.is_empty());
    }
    #[test]
    fn legacy_library_and_review_boundaries() {
        let library:Library=serde_json::from_value(json!({"login":null,"publishers":{"one":{"repo":"creator/Cozy","repoId":1,"account":2,"version":"1.0.0","blob":null}},"following":{}})).unwrap();
        assert!(library.publishers["one"].branding.empty());
        assert!(!library.publishers["one"].unconfirmed);
        assert!(catalog::linked(&library, "one", false).is_err());
        assert!(catalog::linked(&library, "one", true).is_ok());
        assert!(serde_json::from_value::<Request>(
            json!({"type":"reviewAnnouncement","instance":"one","url":"override"})
        )
        .is_err());
        assert!(serde_json::from_value::<Request>(
            json!({"type":"resume","instance":"one","announce":false,"commit":"other"})
        )
        .is_err());
        assert!(serde_json::from_value::<Request>(
            json!({"type":"mods","instance":"one","creator":true,"version":"1.0.0"})
        )
        .is_ok());
    }
    #[test]
    fn destinations_are_exact() {
        assert_eq!(
            repository("https://github.com/Parks/pack/").unwrap(),
            "Parks/pack"
        );
        for s in [
            "http://github.com/a/b",
            "https://github.com@outside/a/b",
            "https://github.com/a/..",
            "https://github.com/a/x?y",
            "https://github.com/a/b/c",
            "https://github.com/a/b%2Fz",
        ] {
            assert!(repository(s).is_err())
        }
        let hook = format!(
            "https://discord.com/api/webhooks/12345678901234567/{}",
            "a".repeat(64)
        );
        assert!(hook_id(&hook).is_ok());
        for bad in [
            hook.replace("discord.com", "discord.com.invalid"),
            format!("{hook}?wait=false"),
            hook.replace("https", "http"),
        ] {
            assert!(hook_id(&bad).is_err())
        }
        assert_eq!(
            announcement("Parks/pack", &pack())["allowed_mentions"]["parse"],
            json!([])
        );
    }
    #[test]
    fn manifests_reject_unreviewed_files() {
        let clean = pack();
        clean.validate().unwrap();
        let mut bad = clean.clone();
        bad.manifest.files[0].path = "mods/../a.jar".into();
        assert!(bad.validate().is_err());
        let mut bad = clean.clone();
        bad.manifest.files[0].hashes.sha512 = None;
        assert!(bad.validate().is_err());
        let mut bad = clean.clone();
        bad.manifest.files[0].downloads[0] = "https://github.com/user/unverified.jar".into();
        assert!(bad.validate().is_err());
        let mut bad = clean.clone();
        bad.manifest.files.push(clean.manifest.files[0].clone());
        assert!(bad.validate().is_err());
        let mut bad = clean.clone();
        bad.version = "1.2.3-beta".into();
        assert!(bad.validate().is_err());
    }
    #[test]
    fn review_is_bound_to_the_session_and_hides_secrets() {
        let item = review(
            "fixture",
            Job::Publish {
                instance: "test".into(),
                repo: "user/test".into(),
                account: 1,
                announce: true,
                hook_id: "private-id".into(),
                pack: pack(),
            },
            None,
            vec![],
        )
        .unwrap();
        assert_eq!(item["files"][0]["change"], "added");
        assert!(!item.to_string().contains("private-id"));
        assert!(serde_json::from_value::<Request>(
            json!({"type":"confirm","id":"test","repo":"someone/else"})
        )
        .is_err());
        let staged = REVIEW.lock().unwrap().take().unwrap();
        assert_eq!(staged.owner, "fixture");
        assert_eq!(item["id"], staged.id);
    }
    #[test]
    #[ignore]
    fn device_begin_only() {
        let c = client().unwrap();
        let v = start(&c, "fixture").unwrap();
        assert!(v["code"].as_str().is_some_and(|v| v.len() >= 8));
        assert!(v.get("device_code").is_none());
        PAIR.lock().unwrap().take();
    }
}
