//! A graph stores opaque destination keys. Resolve them against the selected
//! instance on review and again for a one-use launch request.
use super::*;
use crate::portal::{self, Target};
use graph::Node;
use sha2::{Digest, Sha256};

pub(super) fn world_key(c: &InstanceConfig, folder: &str) -> R<String> {
    snapshot::name(folder)?;
    let meta = snapshot::ordinary(&Path::new(&c.directory).join("saves").join(folder), true)?;
    let mut h = Sha256::new();
    h.update(c.id.as_bytes());
    h.update(b"\0world\0");
    h.update(folder.as_bytes());
    #[cfg(windows)]
    {
        use std::os::windows::fs::MetadataExt;
        h.update(meta.creation_time().to_le_bytes());
    }
    #[cfg(unix)]
    {
        use std::os::unix::fs::MetadataExt;
        h.update(meta.dev().to_le_bytes());
        h.update(meta.ino().to_le_bytes());
    }
    Ok(format!("{:x}", h.finalize()))
}

pub(super) fn resolve(c: &InstanceConfig, source: &Node) -> R<Target> {
    let target = match source.kind {
        Kind::WorldValue => {
            let saves = Path::new(&c.directory).join("saves");
            snapshot::ordinary(&saves, true)?;
            let folder = fs::read_dir(saves)
                .map_err(|_| "Cannot read saved worlds.")?
                .flatten()
                .filter_map(|entry| entry.file_name().into_string().ok())
                .find(|v| world_key(c, v).as_ref().ok() == Some(&source.text))
                .ok_or("World moved or belongs to another instance. Choose it again.")?;
            snapshot::world(c, &folder)?;
            Target {
                kind: portal::Kind::World,
                target: folder,
            }
        }
        Kind::ServerValue => {
            let (_, _, address) = portal::automation_servers(c)?
                .into_iter()
                .find(|(key, _, _)| key == &source.text)
                .ok_or(
                    "Server changed or belongs to another instance. Choose a saved server again.",
                )?;
            Target {
                kind: portal::Kind::Server,
                target: address,
            }
        }
        _ => return Err("Choose a world or saved server.".into()),
    };
    portal::validate_target(c, &target)?;
    Ok(target)
}

pub(super) fn destination(r: &Routine, n: &Node) -> R<(String, Target)> {
    let (_, _, id) = r.resolve(n)?;
    let c = target(id)?;
    Ok((c.name.clone(), resolve(&c, r.play_source(n)?)?))
}
pub(super) fn check(r: &Routine) -> R<()> {
    for n in r.nodes.iter().filter(|n| n.kind == Kind::LaunchGame) {
        destination(r, n)?;
    }
    Ok(())
}
