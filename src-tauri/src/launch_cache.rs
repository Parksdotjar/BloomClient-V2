use serde::{Deserialize, Serialize};
use std::{
    path::{Path, PathBuf},
    time::{SystemTime, UNIX_EPOCH},
};

#[derive(Clone, Debug, PartialEq, Serialize, Deserialize)]
pub(super) struct Stamp {
    path: PathBuf,
    size: u64,
    modified: u128,
    directory: bool,
    children: Option<Vec<String>>,
}
impl Stamp {
    pub(super) fn read(path: &Path) -> Option<Self> {
        let metadata = std::fs::metadata(path).ok()?;
        let children = if metadata.is_dir() {
            let mut entries = std::fs::read_dir(path)
                .ok()?
                .map(|entry| {
                    entry
                        .ok()
                        .map(|entry| entry.file_name().to_string_lossy().into_owned())
                })
                .collect::<Option<Vec<_>>>()?;
            entries.sort();
            Some(entries)
        } else {
            None
        };
        Some(Self {
            path: path.to_owned(),
            size: metadata.len(),
            modified: metadata
                .modified()
                .ok()?
                .duration_since(UNIX_EPOCH)
                .ok()?
                .as_nanos(),
            directory: metadata.is_dir(),
            children,
        })
    }
    fn unchanged(&self) -> bool {
        Self::read(&self.path).as_ref() == Some(self)
    }
}
#[derive(Serialize, Deserialize)]
pub(super) struct Receipt {
    version: u8,
    pub(super) version_id: String,
    created: u64,
    files: Vec<Stamp>,
}
pub(super) fn now() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default()
        .as_secs()
}
impl Receipt {
    pub(super) fn capture(version_id: String, paths: Vec<PathBuf>) -> Option<Self> {
        let mut paths = paths;
        paths.sort();
        paths.dedup();
        let files: Option<Vec<_>> = paths.iter().map(|p| Stamp::read(p)).collect();
        Some(Self {
            version: 1,
            version_id,
            created: now(),
            files: files?,
        })
    }
    pub(super) fn valid(&self) -> bool {
        self.valid_files()
            && now() >= self.created
            && now() - self.created < 86400
    }
    /// Immutable, pinned artifacts can reuse their verified receipt until an
    /// input changes. Ordinary Java installation receipts retain their TTL.
    pub(super) fn valid_files(&self) -> bool {
        self.version == 1 && !self.files.is_empty() && self.files.iter().all(Stamp::unchanged)
    }
}
pub(super) fn tree(path: &Path, output: &mut Vec<PathBuf>) -> std::io::Result<()> {
    fn visit(
        path: &Path,
        output: &mut Vec<PathBuf>,
        seen: &mut std::collections::HashSet<PathBuf>,
        depth: usize,
    ) -> std::io::Result<()> {
        if depth > 16 || output.len() > 100_000 || !seen.insert(path.canonicalize()?) {
            return Err(std::io::Error::other(
                "Unbounded or repeated launch-cache directory",
            ));
        }
        output.push(path.to_owned());
        for entry in std::fs::read_dir(path)? {
            let entry = entry?;
            if entry.file_type()?.is_symlink() {
                return Err(std::io::Error::other("Untracked symbolic link"));
            }
            if entry.file_type()?.is_dir() {
                visit(&entry.path(), output, seen, depth + 1)?;
            } else {
                if output.len() > 100_000 {
                    return Err(std::io::Error::other("Too many cache inputs"));
                }
                output.push(entry.path());
            }
        }
        Ok(())
    }
    visit(path, output, &mut std::collections::HashSet::new(), 0)
}
// These profiles are shared by every instance on that version. Rewriting
// equivalent metadata invalidates their file stamps. Compare JSON values
// because map serialization order can change between runs.
pub(super) fn write_shared_profile(
    root: &Path,
    version: &mc_launcher_core::core::version::VersionJson,
) -> Result<PathBuf, String> {
    let id = version.id.as_deref().ok_or("Missing Minecraft profile ID.")?;
    let path = mc_launcher_core::install::client::version_json_path(root, id);
    if let Ok(meta) = std::fs::symlink_metadata(&path) {
        if meta.is_file() && !crate::instance_actions::linked(&meta) && meta.len() <= 4 * 1024 * 1024 {
            let expected = serde_json::to_value(version).map_err(|e| e.to_string())?;
            if std::fs::read(&path).ok()
                .and_then(|bytes| serde_json::from_slice::<serde_json::Value>(&bytes).ok())
                .is_some_and(|existing| existing == expected)
            {
                return Ok(path);
            }
        }
    }
    std::fs::create_dir_all(path.parent().ok_or("Invalid Minecraft profile path.")?)
        .map_err(|e| e.to_string())?;
    crate::instance_ownership::replace_json(&path, version)?;
    Ok(path)
}

pub(super) fn key(config: &super::InstanceConfig, root: &Path) -> String {
    format!(
        "v2:{}:{}:{}:{:?}:{}:{}:{}",
        root.display(),
        config.directory,
        config.version,
        config.loader_version,
        config.loader,
        std::env::consts::OS,
        std::env::consts::ARCH
    )
}
pub(super) fn fresh_session(expires: u64, now: u64) -> bool {
    // Keep still-valid Minecraft sessions through an OAuth application change.
    // Unknown or implausible expiry is validated by the authentication owner.
    expires > now && expires <= now.saturating_add(86400)
}

pub(super) struct AbortTask<T>(pub(super) tauri::async_runtime::JoinHandle<T>);
impl<T> Drop for AbortTask<T> {
    fn drop(&mut self) {
        self.0.abort();
    }
}

pub(super) fn reusable(config: &super::InstanceConfig) -> bool {
    !config.loader.eq_ignore_ascii_case("fabric") || config.loader_version.is_some()
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn receipts_reject_changed_missing_and_added_native_files() {
        let root = std::env::temp_dir().join(format!("bloom-launch-{}", uuid::Uuid::new_v4()));
        std::fs::create_dir(&root).unwrap();
        let file = root.join("native.dll");
        std::fs::write(&file, b"original").unwrap();
        let mut files = Vec::new();
        tree(&root, &mut files).unwrap();
        let receipt = Receipt::capture("test".into(), files).unwrap();
        assert!(receipt.valid());
        std::fs::write(&file, b"changed length").unwrap();
        assert!(!receipt.valid());
        let receipt = Receipt::capture("test".into(), vec![file.clone()]).unwrap();
        std::fs::remove_file(file).unwrap();
        assert!(!receipt.valid());
        let receipt = Receipt::capture("test".into(), vec![root.clone()]).unwrap();
        std::fs::write(root.join("extra.dll"), b"extra").unwrap();
        assert!(!receipt.valid());
        std::fs::remove_dir_all(root).unwrap();
    }
    #[test]
    fn session_expiry_is_conservative() {
        assert!(!fresh_session(0, 1000));
        assert!(!fresh_session(1000, 1000));
        assert!(fresh_session(1120, 1000));
        assert!(fresh_session(2000, 1000));
        assert!(!fresh_session(u64::MAX, 1000));
    }
    #[test]
    fn legacy_accounts_have_unknown_expiry_for_profile_validation() {
        let session: crate::MinecraftSession = serde_json::from_value(serde_json::json!({
            "username":"test", "uuid":"test", "access_token":"dummy", "refresh_token":"dummy", "client_id":"test"
        })).unwrap();
        assert_eq!(session.expires_at, 0);
        assert!(!fresh_session(session.expires_at, now()));
    }
    #[test]
    fn missing_inputs_never_create_a_valid_receipt() {
        let path = std::env::temp_dir().join(format!("bloom-missing-{}", uuid::Uuid::new_v4()));
        assert!(Receipt::capture("test".into(), vec![path]).is_none());
        assert!(!Receipt::capture("empty".into(), vec![]).unwrap().valid());
    }
    #[test]
    fn receipts_expire_and_old_formats_fail_closed() {
        let path = std::env::temp_dir().join(format!("bloom-launch-{}", uuid::Uuid::new_v4()));
        std::fs::write(&path, b"test").unwrap();
        let mut r = Receipt::capture("test".into(), vec![path.clone()]).unwrap();
        r.created = now() - 86401;
        assert!(!r.valid());
        assert!(r.valid_files());
        r.created = now();
        r.version = 0;
        assert!(!r.valid());
        assert!(!r.valid_files());
        std::fs::remove_file(path).unwrap();
    }
}


#[cfg(test)]
#[test]
fn audit_147_same_version_cache_invalidation() {
    use mc_launcher_core::{core::version::VersionJson, install::client::write_version_json};
    let base = std::env::temp_dir();
    let root = base.join(format!("receipt-{}", uuid::Uuid::new_v4()));
    std::fs::create_dir(&root).unwrap();
    let instance = |id: &str| -> crate::InstanceConfig {
        serde_json::from_value(serde_json::json!({
            "id":id, "name":id, "version":"26.3", "directory":root.join(id),
            "loader":"Vanilla", "java":"Automatic", "memory":4096,
            "jvmArguments":"", "mods":true, "resourcePacks":true, "shaderPacks":true,
            "config":true, "customResolution":false, "visible":true, "shortcut":false
        })).unwrap()
    };
    let (a, b) = (instance("A"), instance("B"));
    assert!(reusable(&a) && reusable(&b));
    assert_ne!(key(&a, &root), key(&b, &root));
    let mut version = VersionJson { id: Some(a.version.clone()), ..Default::default() };
    let shared = write_version_json(&root, &version).unwrap();
    let mut fabric = VersionJson {
        id: Some("fabric-loader-0.20.1-26.3".into()),
        inherits_from: version.id.clone(),
        ..Default::default()
    };
    let child = mc_launcher_core::install::loader::write_loader_profile(&root, &fabric).unwrap();
    let capture = || Receipt::capture(a.version.clone(), vec![shared.clone(), child.clone()]).unwrap();
    let receipt_a = capture();
    assert_eq!(write_shared_profile(&root, &version).unwrap(), shared);
    assert_eq!(write_shared_profile(&root, &fabric).unwrap(), child);
    assert!(receipt_a.valid());
    let receipt_b = capture();
    write_shared_profile(&root, &version).unwrap();
    write_shared_profile(&root, &fabric).unwrap();
    assert!(receipt_a.valid() && receipt_b.valid());
    fabric.main_class = Some("net.fabricmc.loader.impl.launch.knot.KnotClient".into());
    write_shared_profile(&root, &fabric).unwrap();
    assert!(!receipt_a.valid() && !receipt_b.valid());
    let current = capture();
    version.main_class = Some("net.minecraft.client.main.Main".into());
    write_shared_profile(&root, &version).unwrap();
    assert!(!current.valid());
    assert_eq!(mc_launcher_core::install::client::read_version_json(&root, &a.version).unwrap(), version);
    std::fs::remove_dir_all(&root).unwrap();
}
