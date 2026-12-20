use super::*;
use sha2::{Digest, Sha256};
use std::io::{Read, Write};
use uuid::Uuid;

const CHANGED: &str = "The files changed. Check again before making changes.";
const WRITE: &str = "Couldn’t save safely. Check available space and file access.";
static LAST: Mutex<Option<Receipt>> = Mutex::new(None);
struct Receipt {
    id: String,
    root: PathBuf,
    token: String,
    fix: Fix,
    after: String,
    before: Option<Vec<u8>>,
}

fn location(ctx: &Context<'_>, fix: &Fix) -> ResultOf<PathBuf> {
    let path = match fix {
        Fix::AutoJava | Fix::Memory(_) => ctx
            .data
            .join("instances")
            .join(format!("{}.json", ctx.config.id)),
        Fix::Unselect(_) => ctx.root.join("options.txt"),
        Fix::Disable(name, _) => {
            if name.len() > 240
                || !name.to_ascii_lowercase().ends_with(".jar")
                || name.contains(['/', '\\', ':'])
                || name.chars().any(char::is_control)
                || crate::cosmetics::is_managed_file(name)
                || crate::workspace_install::updates::mod_maintenance_pins(ctx.config)?
                    .iter()
                    .any(|pin| {
                        pin.file_name
                            .trim_end_matches(".disabled")
                            .eq_ignore_ascii_case(name)
                    })
            {
                return Err("This file is managed by the launcher.".into());
            }
            ctx.root.join("mods").join(name)
        }
        Fix::Client | Fix::Index => mojang::destination(ctx, fix)?,
    };
    let parent = path.parent().ok_or(CHANGED)?;
    if !safe_dir(base(ctx, fix), parent) {
        return Err(CHANGED.into());
    }
    Ok(path)
}
fn base<'a>(ctx: &Context<'a>, fix: &Fix) -> &'a Path {
    match fix {
        Fix::Disable(..) | Fix::Unselect(_) => ctx.root,
        _ => ctx.data,
    }
}
fn absent(path: &Path) -> bool {
    matches!(fs::symlink_metadata(path),Err(e) if e.kind()==std::io::ErrorKind::NotFound)
}
fn read(base: &Path, path: &Path, limit: u64) -> ResultOf<Vec<u8>> {
    if !safe_file(base, path) {
        return Err(CHANGED.into());
    }
    let mut buf = Vec::new();
    fs::File::open(path)
        .map_err(|_| CHANGED)?
        .take(limit + 1)
        .read_to_end(&mut buf)
        .map_err(|_| CHANGED)?;
    if buf.len() as u64 > limit {
        return Err("File exceeds the safe repair limit.".into());
    }
    Ok(buf)
}
fn hash(base: &Path, path: &Path) -> ResultOf<String> {
    if !safe_file(base, path) {
        return Err(CHANGED.into());
    }
    let mut sha = Sha256::new();
    let limit = 128 << 20;
    if std::io::copy(
        &mut fs::File::open(path).map_err(|_| CHANGED)?.take(limit + 1),
        &mut sha,
    )
    .map_err(|_| CHANGED)?
        > limit
    {
        return Err(CHANGED.into());
    }
    Ok(format!("{:x}", sha.finalize()))
}
fn disabled(path: &Path) -> PathBuf {
    let mut s = path.as_os_str().to_owned();
    s.push(".disabled");
    PathBuf::from(s)
}

// A destination can appear after review or while the source is being hashed.
// Let the filesystem reject a collision in the move itself, in either direction.
fn move_without_replacing(from: &Path, to: &Path) -> ResultOf<()> {
    if from.parent() != to.parent() {
        return Err(CHANGED.into());
    }
    #[cfg(windows)]
    {
        use std::os::windows::ffi::OsStrExt;
        use windows::{core::PCWSTR, Win32::Storage::FileSystem::MoveFileW};
        let wide = |path: &Path| -> ResultOf<Vec<u16>> {
            let mut units: Vec<u16> = path.as_os_str().encode_wide().collect();
            if units.contains(&0) {
                return Err(CHANGED.into());
            }
            units.push(0);
            Ok(units)
        };
        let from = wide(from)?;
        let to = wide(to)?;
        // SAFETY: Both buffers are NUL-terminated and live through this synchronous call.
        unsafe { MoveFileW(PCWSTR(from.as_ptr()), PCWSTR(to.as_ptr())) }
            .map_err(|_| WRITE.to_string())
    }
    #[cfg(any(
        target_os = "linux",
        target_os = "android",
        target_vendor = "apple",
        target_os = "redox"
    ))]
    {
        use rustix::fs::{renameat_with, RenameFlags, CWD};
        renameat_with(CWD, from, CWD, to, RenameFlags::NOREPLACE).map_err(|_| WRITE.to_string())
    }
    #[cfg(not(any(
        windows,
        target_os = "linux",
        target_os = "android",
        target_vendor = "apple",
        target_os = "redox"
    )))]
    {
        // Do not emulate an exclusive move with a separate existence check.
        Err(WRITE.into())
    }
}

pub(super) fn token(ctx: &Context<'_>, fix: &Fix) -> ResultOf<String> {
    if fix.label().chars().any(hidden_char) {
        return Err(CHANGED.into());
    }
    let p = location(ctx, fix)?;
    if matches!(fix, Fix::Disable(..)) && !absent(&disabled(&p)) {
        return Err(CHANGED.into());
    }
    let digest = if matches!(fix, Fix::Client | Fix::Index) && absent(&p) {
        "missing".into()
    } else {
        hash(base(ctx, fix), &p)?
    };
    let mut h = Sha256::new();
    h.update(serde_json::to_vec(ctx.config).map_err(|_| CHANGED)?);
    h.update(format!("{fix:?}:{p:?}:{digest}"));
    Ok(format!("{:x}", h.finalize()))
}
fn create(p: &Path, bytes: &[u8]) -> ResultOf<()> {
    let mut f = fs::OpenOptions::new()
        .create_new(true)
        .write(true)
        .open(p)
        .map_err(|_| WRITE)?;
    if f.write_all(bytes).and_then(|_| f.sync_all()).is_err() {
        drop(f);
        let _ = fs::remove_file(p);
        return Err(WRITE.into());
    }
    Ok(())
}
fn commit(root: &Path, path: &Path, expected: Option<&str>, bytes: &[u8]) -> ResultOf<()> {
    let tmp = path.with_extension(format!("{}.tmp", Uuid::new_v4()));
    if !safe_dir(root, path.parent().ok_or(CHANGED)?) {
        return Err(CHANGED.into());
    }
    create(&tmp, bytes)?;
    let result = (|| {
        if let Some(digest) = expected {
            if hash(root, path)? != digest {
                return Err(CHANGED.into());
            }
            fs::rename(&tmp, path).map_err(|_| WRITE.to_string())
        } else {
            fs::hard_link(&tmp, path).map_err(|_| WRITE.to_string())
        }
    })();
    if result.is_err() || expected.is_none() {
        let _ = fs::remove_file(&tmp);
    }
    result
}
fn archive(ctx: &Context<'_>, fix: &Fix, bytes: &[u8]) -> ResultOf<()> {
    let root = ctx.data.join("health-backups");
    if absent(&root) {
        fs::create_dir(&root).map_err(|_| WRITE)?
    }
    if !safe_dir(ctx.data, &root) {
        return Err(WRITE.into());
    }
    let dir = root.join(&ctx.config.id);
    if absent(&dir) {
        fs::create_dir(&dir).map_err(|_| WRITE)?
    }
    if !safe_dir(ctx.data, &dir) {
        return Err(WRITE.into());
    }
    let kind = match fix {
        Fix::Unselect(_) => "options.txt".to_string(),
        Fix::Memory(_) | Fix::AutoJava => "instance.json".to_string(),
        Fix::Client | Fix::Index => {
            let target = mojang::destination(ctx, fix)?;
            let file = target.file_name().and_then(|n| n.to_str()).ok_or(CHANGED)?;
            format!("minecraft-{file}")
        }
        Fix::Disable(..) => return Err(CHANGED.into()),
    };
    // Never evict the player's existing backups automatically.
    let mut used = bytes.len() as u64;
    for (index, entry) in fs::read_dir(&dir).map_err(|_| WRITE)?.enumerate() {
        let path = entry.map_err(|_| WRITE)?.path();
        if !safe_file(ctx.data, &path) {
            return Err(WRITE.into());
        }
        used = used.saturating_add(fs::metadata(path).map_err(|_| WRITE)?.len());
        if index >= 63 || used > 512 << 20 {
            return Err("Backup space is full. Move older files from this instance’s health-backups folder to safe storage first.".into());
        }
    }
    create(&dir.join(format!("{kind}-{}.bak", Uuid::new_v4())), bytes)
}
fn rewrite(before: &[u8], fix: &Fix) -> ResultOf<Vec<u8>> {
    match fix {
        Fix::Unselect(name) => evidence::clean_options(before, name),
        Fix::Memory(_) | Fix::AutoJava => {
            let mut data: serde_json::Value =
                serde_json::from_slice(before).map_err(|_| CHANGED)?;
            let obj = data.as_object_mut().ok_or(CHANGED)?;
            match fix {
                Fix::Memory(n) if (1024..=16384).contains(n) => {
                    obj.insert("memory".into(), (*n).into());
                }
                Fix::AutoJava => {
                    obj.insert("java".into(), "Automatic (Recommended)".into());
                }
                _ => return Err(CHANGED.into()),
            }
            serde_json::to_vec_pretty(&data).map_err(|_| CHANGED.into())
        }
        _ => Err(CHANGED.into()),
    }
}
pub(super) fn apply(ctx: &Context<'_>, fix: &Fix, review: &str) -> ResultOf<()> {
    let p = location(ctx, fix)?;
    let root = base(ctx, fix);
    let game = matches!(fix, Fix::Client | Fix::Index);
    let mut receipt = LAST.lock().map_err(|_| WRITE)?;
    let (before, after) = if let Fix::Disable(_, keep) = fix {
        let digest = hash(root, &p)?;
        if token(ctx, fix)? != review || hash(root, &ctx.root.join("mods").join(keep))? != digest {
            return Err(CHANGED.into());
        }
        move_without_replacing(&p, &disabled(&p))?;
        (None, digest)
    } else {
        let previous = if game && absent(&p) {
            None
        } else {
            Some(read(root, &p, if game { 128 << 20 } else { 8 << 20 })?)
        };
        let bytes = if game {
            mojang::replacement(ctx, fix)?
        } else {
            rewrite(previous.as_deref().ok_or(CHANGED)?, fix)?
        };
        if let Fix::Unselect(key) = fix {
            if !key.is_empty() {
                let name = key.strip_prefix("file/").ok_or(CHANGED)?;
                let folder = ctx.root.join("resourcepacks");
                if (!absent(&folder) && !safe_dir(ctx.root, &folder)) || !absent(&folder.join(name))
                {
                    return Err(CHANGED.into());
                }
            }
        }
        if p != location(ctx, fix)? || token(ctx, fix)? != review {
            return Err(CHANGED.into());
        }
        let expected = previous
            .as_ref()
            .map(|b| format!("{:x}", Sha256::digest(b)));
        if let Some(old) = &previous {
            archive(ctx, fix, old)?
        }
        commit(root, &p, expected.as_deref(), &bytes)?;
        (previous, format!("{:x}", Sha256::digest(&bytes)))
    };
    if !game {
        *receipt = Some(Receipt {
            id: ctx.config.id.clone(),
            root: ctx.root.into(),
            fix: fix.clone(),
            token: format!("undo-{}", Uuid::new_v4()),
            before,
            after,
        });
    }
    Ok(())
}
impl Receipt {
    fn current(&self, ctx: &Context<'_>) -> ResultOf<PathBuf> {
        if self.id != ctx.config.id || self.root != ctx.root {
            return Err(CHANGED.into());
        }
        let p = location(ctx, &self.fix)?;
        let check = if self.before.is_none() {
            if !absent(&p) {
                return Err(CHANGED.into());
            }
            disabled(&p)
        } else {
            p.clone()
        };
        if hash(base(ctx, &self.fix), &check)? != self.after {
            return Err(CHANGED.into());
        }
        Ok(p)
    }
}
pub(super) fn available(ctx: &Context<'_>) -> Option<String> {
    let guard = LAST.lock().ok()?;
    let r = guard.as_ref()?;
    r.current(ctx).ok()?;
    Some(r.token.clone())
}
pub(super) fn undo(ctx: &Context<'_>, key: &str) -> ResultOf<()> {
    let mut guard = LAST.lock().map_err(|_| WRITE)?;
    let r = guard.as_ref().filter(|r| r.token == key).ok_or(CHANGED)?;
    let p = r.current(ctx)?;
    if let Some(bytes) = &r.before {
        commit(base(ctx, &r.fix), &p, Some(&r.after), bytes)?
    } else {
        move_without_replacing(&disabled(&p), &p)?
    }
    *guard = None;
    Ok(())
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn preserve_unknown_settings() {
        let before = br#"{"memory":1024,"name":"Survival","future":true}"#;
        let changed = rewrite(before, &Fix::Memory(4096)).unwrap();
        let v: serde_json::Value = serde_json::from_slice(&changed).unwrap();
        assert_eq!(v["memory"], 4096);
        assert_eq!(v["future"], true);
        assert_eq!(v["name"], "Survival");
        assert!(rewrite(before, &Fix::Memory(0)).is_err());
    }
    #[test]
    fn disabling_and_restoring_never_replace_an_existing_file() {
        let root = std::env::temp_dir().join(Uuid::new_v4().to_string());
        fs::create_dir(&root).unwrap();
        let enabled = root.join("test.jar");
        let held = disabled(&enabled);
        fs::write(&enabled, b"enabled").unwrap();
        fs::write(&held, b"held").unwrap();
        assert!(move_without_replacing(&enabled, &held).is_err());
        assert!(move_without_replacing(&held, &enabled).is_err());
        assert_eq!(fs::read(&enabled).unwrap(), b"enabled");
        assert_eq!(fs::read(&held).unwrap(), b"held");
        fs::remove_file(&held).unwrap();
        move_without_replacing(&enabled, &held).unwrap();
        assert!(absent(&enabled));
        move_without_replacing(&held, &enabled).unwrap();
        assert!(absent(&held));
        assert_eq!(fs::read(&enabled).unwrap(), b"enabled");
        fs::remove_file(enabled).unwrap();
        fs::remove_dir(root).unwrap();
    }
    #[test]
    fn never_overwrite_newer_data() {
        let root = std::env::temp_dir().join(Uuid::new_v4().to_string());
        fs::create_dir(&root).unwrap();
        let p = root.join("options.txt");
        commit(&root, &p, None, b"first").unwrap();
        let digest = hash(&root, &p).unwrap();
        fs::write(&p, b"second").unwrap();
        assert!(commit(&root, &p, Some(&digest), b"lost").is_err());
        assert!(commit(&root, &p, None, b"lost").is_err());
        assert_eq!(fs::read(&p).unwrap(), b"second");
        fs::remove_file(&p).unwrap();
        fs::remove_dir(&root).unwrap();
    }
}
