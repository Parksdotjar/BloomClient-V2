//! All paths here are descendants of a verified instance or the player's private library.
use super::*;
use sha2::{Digest, Sha256};
use std::{
    fs::File,
    io::{Read, Write},
};

pub(super) const GIB: u64 = 1 << 30;
pub(super) fn ordinary(path: &Path, dir: bool) -> R<fs::Metadata> {
    let m = fs::symlink_metadata(path).map_err(|_| "A required file or folder is missing.")?;
    if crate::instance_actions::linked(&m) || (if dir { !m.is_dir() } else { !m.is_file() }) {
        return Err("Linked or special files cannot be used.".into());
    }
    Ok(m)
}
pub(super) fn folder(p: &Path) -> R<()> {
    if !p.try_exists().map_err(|_| "Cannot check storage.")? {
        fs::create_dir(p).map_err(|_| "Cannot create local storage.")?;
    }
    ordinary(p, true).map(|_| ())
}
pub(super) fn name(s: &str) -> R<()> {
    if s.trim().is_empty()
        || s.len() > 255
        || s.ends_with(['.', ' '])
        || s.chars().any(|c| c.is_control() || "/\\:".contains(c))
        || Path::new(s).components().count() != 1
    {
        return Err("Unsafe file name.".into());
    }
    Ok(())
}
pub(super) fn read(p: &Path) -> R<File> {
    let m = ordinary(p, false)?;
    let mut o = fs::OpenOptions::new();
    o.read(true);
    #[cfg(windows)]
    {
        use std::os::windows::fs::OpenOptionsExt;
        o.custom_flags(0x00200000);
    }
    let f = o.open(p).map_err(|_| "File is unavailable.")?;
    let actual = f.metadata().map_err(|_| "File changed.")?;
    if !actual.is_file() || crate::instance_actions::linked(&actual) || m.len() != actual.len() {
        return Err("File changed during access.".into());
    }
    Ok(f)
}
pub(super) fn world(c: &InstanceConfig, w: &str) -> R<PathBuf> {
    name(w)?;
    let saves = Path::new(&c.directory).join("saves");
    ordinary(&saves, true)?;
    let path = saves.join(w);
    ordinary(&path, true)?;
    ordinary(&path.join("level.dat"), false)?;
    crate::portal::check_backup_world(&path, &c.version)?;
    Ok(path)
}
pub(super) fn space(p: &Path, amount: u64) -> R<()> {
    #[cfg(windows)]
    {
        use windows::{core::HSTRING, Win32::Storage::FileSystem::GetDiskFreeSpaceExW};
        let mut available = 0;
        unsafe {
            GetDiskFreeSpaceExW(
                &HSTRING::from(p.as_os_str()),
                Some(&mut available),
                None,
                None,
            )
        }
        .map_err(|_| "Cannot confirm free disk space.")?;
        if available < amount.saturating_add(512 << 20) {
            return Err("Free up disk space. Delight reserves at least 512 MiB.".into());
        }
    }
    #[cfg(unix)]
    {
        let stat = rustix::fs::statvfs(p).map_err(|_| "Cannot check disk space.")?;
        if (stat.f_bavail as u64).saturating_mul(stat.f_frsize as u64)
            < amount.saturating_add(512 << 20)
        {
            return Err("Free up disk space.".into());
        }
    }
    Ok(())
}
#[derive(PartialEq, Debug)]
struct Entry {
    path: PathBuf,
    dir: bool,
    size: u64,
    modified: std::time::SystemTime,
}
fn scan(root: &Path, check: &dyn Fn() -> R<()>) -> R<Vec<Entry>> {
    let mut entries = vec![];
    let mut queue = vec![PathBuf::new()];
    let mut total = 0u64;
    while let Some(base) = queue.pop() {
        check()?;
        let dir = root.join(&base);
        ordinary(&dir, true)?;
        for item in fs::read_dir(dir).map_err(|_| "Cannot list world files.")? {
            let item = item.map_err(|_| "Cannot read a world entry.")?;
            let leaf = item.file_name();
            name(leaf.to_str().ok_or("Invalid world filename.")?)?;
            if base.as_os_str().is_empty() && leaf == "session.lock" {
                continue;
            }
            let rel = base.join(leaf);
            if entries.len() >= 100_000 || rel.components().count() > 48 {
                return Err("World exceeds the local file count or depth limit.".into());
            }
            let is_dir = item.file_type().map_err(|_| "File unavailable.")?.is_dir();
            let m = ordinary(&item.path(), is_dir)?;
            if is_dir {
                queue.push(rel.clone())
            } else {
                total = total.saturating_add(m.len());
            }
            if total > 10 * GIB {
                return Err("World exceeds the 10 GiB snapshot limit.".into());
            }
            entries.push(Entry {
                path: rel,
                dir: is_dir,
                size: if is_dir { 0 } else { m.len() },
                modified: m.modified().map_err(|_| "Cannot check file time.")?,
            });
        }
    }
    entries.sort_by(|a, b| a.path.cmp(&b.path));
    Ok(entries)
}
pub(super) fn estimate(path: &Path) -> R<u64> {
    Ok(scan(path, &|| Ok(()))?.iter().map(|e| e.size).sum())
}
fn digest(root: &Path, to: Option<&Path>, check: &dyn Fn() -> R<()>) -> R<(String, u64)> {
    let files = scan(root, check)?;
    let mut hash = Sha256::new();
    let mut total = 0;
    let mut buf = vec![0u8; 256 * 1024];
    for e in &files {
        check()?;
        hash.update(e.path.as_os_str().as_encoded_bytes());
        hash.update([0, e.dir as u8]);
        hash.update(e.size.to_le_bytes());
        let path = root.join(&e.path);
        if e.dir {
            if let Some(dst) = to {
                fs::create_dir(dst.join(&e.path)).map_err(|_| "Cannot copy world folder.")?;
            }
            continue;
        }
        let mut src = read(&path)?;
        let mut out = to
            .map(|p| File::create_new(p.join(&e.path)))
            .transpose()
            .map_err(|_| "Cannot create snapshot file.")?;
        let mut left = e.size;
        while left > 0 {
            check()?;
            let n = left.min(buf.len() as u64) as usize;
            src.read_exact(&mut buf[..n])
                .map_err(|_| "World changed while reading.")?;
            hash.update(&buf[..n]);
            if let Some(f) = &mut out {
                f.write_all(&buf[..n])
                    .map_err(|_| "Cannot write snapshot. Check disk space.")?;
            }
            left -= n as u64;
        }
        if let Some(f) = out {
            f.sync_all().map_err(|_| "Snapshot could not be saved.")?;
        }
        total += e.size;
    }
    if files != scan(root, check)? {
        return Err("World changed. Close Minecraft and retry.".into());
    }
    Ok((format!("{:x}", hash.finalize()), total))
}
struct Stage(PathBuf);
impl Drop for Stage {
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.0);
    }
}
fn publish(from: &Path, to: &Path, expected: &str, check: &dyn Fn() -> R<()>) -> R<()> {
    let parent = to.parent().ok_or("Missing destination.")?;
    ordinary(parent, true)?;
    let stage = Stage(parent.join(format!(".delight-{}.partial", uid())));
    fs::create_dir(&stage.0).map_err(|_| "Cannot stage copy.")?;
    if digest(from, Some(&stage.0), check)?.0 != expected
        || digest(&stage.0, None, check)?.0 != expected
    {
        return Err("Verification failed. The original is unchanged.".into());
    }
    check()?;
    if to.try_exists().map_err(|_| "Cannot check destination.")? {
        return Err("Destination already exists.".into());
    }
    fs::rename(&stage.0, to).map_err(|_| "Cannot finish verified copy.".into())
}
impl Snapshot {
    fn path(&self, home: &Path) -> R<PathBuf> {
        valid_id(&self.id)?;
        let p = home.join(&self.id);
        ordinary(&p, true)?;
        Ok(p)
    }
    pub(super) fn verify(&self, home: &Path, check: &dyn Fn() -> R<()>) -> R<()> {
        let p = self.path(home)?;
        if p.join("session.lock").symlink_metadata().is_ok()
            || digest(&p, None, check)? != (self.hash.clone(), self.bytes)
        {
            return Err("This snapshot changed. No files were restored or removed.".into());
        }
        Ok(())
    }
    pub(super) fn restore(
        &self,
        home: &Path,
        c: &InstanceConfig,
        check: &dyn Fn() -> R<()>,
    ) -> R<String> {
        if c.id != self.instance || c.version != self.version {
            return Err("Restore in the same Minecraft version and instance.".into());
        }
        self.verify(home, check)?;
        let src = self.path(home)?;
        crate::portal::check_backup_world(&src, &c.version)?;
        let saves = Path::new(&c.directory).join("saves");
        folder(&saves)?;
        space(&saves, self.bytes)?;
        let label = format!("Restored-{}", &uid()[..10]);
        publish(&src, &saves.join(&label), &self.hash, check)?;
        Ok(format!(
            "Restored as {label}. Minecraft keeps the original display name."
        ))
    }
}
pub(super) fn backup(
    home: &Path,
    c: &InstanceConfig,
    r: &Routine,
    db: &mut Store,
    check: &dyn Fn() -> R<()>,
) -> R<String> {
    let src = world(c, &r.world)?;
    let lock = src.join("session.lock");
    if lock.try_exists().map_err(|_| "Cannot check world lock.")? {
        ordinary(&lock, false)?;
    }
    let mut opts = fs::OpenOptions::new();
    opts.read(true).write(true);
    #[cfg(windows)]
    {
        use std::os::windows::fs::OpenOptionsExt;
        opts.custom_flags(0x00200000);
    }
    let guard = opts
        .open(&lock)
        .map_err(|_| "Cannot open world lock. Play and close the world first.")?;
    if crate::instance_actions::linked(&guard.metadata().map_err(|_| "Invalid world lock.")?) {
        return Err("Invalid world lock.".into());
    }
    guard
        .try_lock()
        .map_err(|_| "This world is in use. Close it before backing up.")?;
    let (hash, bytes) = digest(&src, None, check)?;
    if let Some(prev) = db
        .snapshots
        .iter()
        .rev()
        .find(|s| s.instance == c.id && s.world == r.world && s.version == c.version)
    {
        if prev.hash == hash && prev.verify(home, check).is_ok() {
            return Ok("No changes since the last verified backup.".into());
        }
    }
    if db.snapshots.len() >= 100
        || db
            .snapshots
            .iter()
            .map(|s| s.bytes)
            .fold(bytes, u64::saturating_add)
            > 20 * GIB
    {
        return Err(
            "Backup storage is full (100 copies or 20 GiB). Remove a verified copy first.".into(),
        );
    }
    space(home, bytes)?;
    let s = Snapshot {
        id: uid(),
        instance: c.id.clone(),
        world: r.world.clone(),
        version: c.version.clone(),
        hash,
        bytes,
        at: now(),
    };
    publish(&src, &home.join(&s.id), &s.hash, check)?;
    db.snapshots.push(s);
    Ok(format!(
        "Verified {} MiB backup of {}.",
        bytes.div_ceil(1 << 20),
        r.world
    ))
}
pub(super) fn remove(home: &Path, s: &Snapshot, check: &dyn Fn() -> R<()>) -> R<()> {
    s.verify(home, check)?;
    check()?;
    fs::remove_dir_all(s.path(home)?).map_err(|_| "Could not remove this snapshot.".into())
}
