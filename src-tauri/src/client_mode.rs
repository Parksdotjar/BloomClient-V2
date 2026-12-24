use sha2::{Digest, Sha256};
use std::{
    borrow::Cow,
    collections::HashMap,
    io::{Read, Write},
    path::{Path, PathBuf},
    sync::{
        atomic::{AtomicU8, Ordering},
        Arc, LazyLock, Mutex, OnceLock,
    },
    time::Duration,
};
use tauri::{
    http::{Request, Response},
    Manager,
};

#[derive(serde::Deserialize)]
struct Manifest {
    digest: String,
    size: usize,
    files: HashMap<String, (usize, usize)>,
}
static SPEC: LazyLock<Option<Manifest>> = LazyLock::new(|| {
    let raw = include_str!(concat!(env!("OUT_DIR"), "/client-mode.json"));
    if raw.is_empty() {
        None
    } else {
        Some(serde_json::from_str(raw).expect("invalid Client manifest"))
    }
});
static READY: OnceLock<Vec<u8>> = OnceLock::new();
static TASK: Mutex<Option<(String, Arc<AtomicU8>)>> = Mutex::new(None);
const CANCEL: u8 = 2;
const COMMIT: u8 = 3;
const FAILED: &str = "Client mode couldn’t download. Check your connection and retry.";
const STORAGE: &str = "Couldn’t save Client mode. Check free space and try again.";

impl Manifest {
    fn asset(&self) -> String {
        format!("Delight.Client.Mode-{}.bin", self.digest)
    }
    fn valid(&self, bytes: &[u8]) -> bool {
        bytes.len() == self.size && format!("{:x}", Sha256::digest(bytes)) == self.digest
    }
    fn read(&self, dir: &Path) -> Option<Vec<u8>> {
        let f = std::fs::File::open(dir.join(self.asset())).ok()?;
        let mut bytes = Vec::new();
        f.take(self.size as u64 + 1).read_to_end(&mut bytes).ok()?;
        self.valid(&bytes).then_some(bytes)
    }
    fn store(&self, dir: &Path, bytes: &[u8]) -> Result<(), &'static str> {
        if !self.valid(bytes) {
            return Err("Client mode verification failed. Please retry.");
        }
        std::fs::create_dir_all(dir).map_err(|_| STORAGE)?;
        let final_path = dir.join(self.asset());
        let tmp = dir.join(format!("{}.{}.part", self.asset(), std::process::id()));
        let mut f = std::fs::File::create_new(&tmp).map_err(|_| STORAGE)?;
        let result = f.write_all(bytes).and_then(|_| f.sync_all());
        drop(f);
        if result
            .and_then(|_| std::fs::rename(&tmp, final_path))
            .is_err()
        {
            let _ = std::fs::remove_file(tmp);
            return Err(STORAGE);
        }
        Ok(())
    }
}
fn directory(app: &tauri::AppHandle) -> Result<std::path::PathBuf, &'static str> {
    app.path()
        .app_local_data_dir()
        .map(|path| path.join("client-mode"))
        .map_err(|_| STORAGE)
}
#[tauri::command]
pub(crate) async fn client_mode_ready(app: tauri::AppHandle) -> bool {
    if READY.get().is_some() {
        return true;
    }
    let (Some(spec), Ok(dir)) = (SPEC.as_ref(), directory(&app)) else {
        return false;
    };
    tauri::async_runtime::spawn_blocking(move || {
        if let Some(bytes) = spec.read(&dir) {
            let _ = READY.set(bytes);
            true
        } else {
            false
        }
    })
    .await
    .unwrap_or(false)
}

pub(crate) fn resource(request: Request<Vec<u8>>, response: &mut Response<Cow<'static, [u8]>>) {
    let path = request.uri().path();
    let Some((start, end)) = SPEC.as_ref().and_then(|s| s.files.get(path)).copied() else {
        return;
    };
    let headers = response.headers_mut();
    headers.remove("content-length");
    headers.insert("cache-control", "no-store".parse().unwrap());
    headers.insert(
        "content-type",
        if path.ends_with(".js") {
            "text/javascript"
        } else if path.ends_with(".css") {
            "text/css"
        } else {
            "image/webp"
        }
        .parse()
        .unwrap(),
    );
    if let Some(data) = READY.get().and_then(|b| b.get(start..end)) {
        *response.body_mut() = Cow::Borrowed(data);
    } else {
        *response.status_mut() = tauri::http::StatusCode::NOT_FOUND;
        *response.body_mut() = Cow::Borrowed(&[]);
    }
}

#[tauri::command]
pub(crate) fn client_mode_control(id: String, action: String) -> bool {
    let guard = TASK.lock().unwrap();
    let Some((job, state)) = guard.as_ref() else {
        return false;
    };
    if job != &id {
        return false;
    }
    let next = match action.as_str() {
        "pause" => 1,
        "resume" => 0,
        "cancel" => CANCEL,
        _ => return false,
    };
    state
        .try_update(Ordering::SeqCst, Ordering::SeqCst, |s| {
            (s < CANCEL).then_some(next)
        })
        .is_ok()
}

async fn gate(state: &AtomicU8) -> Result<(), &'static str> {
    while state.load(Ordering::SeqCst) == 1 {
        tokio::time::sleep(Duration::from_millis(60)).await
    }
    if state.load(Ordering::SeqCst) == CANCEL {
        Err("Cancelled")
    } else {
        Ok(())
    }
}
async fn fetch(
    spec: &Manifest,
    url: &str,
    state: &AtomicU8,
    progress: impl Fn(u32),
) -> Result<Vec<u8>, &'static str> {
    gate(state).await?;
    let client = reqwest::Client::builder()
        .connect_timeout(Duration::from_secs(12))
        .read_timeout(Duration::from_secs(30))
        .user_agent("Delight-Client-Mode")
        .build()
        .map_err(|_| FAILED)?;
    let mut response = client
        .get(url)
        .send()
        .await
        .and_then(|r| r.error_for_status())
        .map_err(|_| FAILED)?;
    if response
        .content_length()
        .is_some_and(|n| n != spec.size as u64)
    {
        return Err(FAILED);
    }
    let mut bytes = Vec::with_capacity(spec.size);
    let mut previous = 0;
    loop {
        gate(state).await?;
        let Some(chunk) = response.chunk().await.map_err(|_| FAILED)? else {
            break;
        };
        if chunk.len() > spec.size - bytes.len() {
            return Err(FAILED);
        }
        bytes.extend_from_slice(&chunk);
        let percent = (99 * bytes.len() / spec.size) as u32;
        if percent != previous {
            progress(percent);
            previous = percent;
        }
    }
    gate(state).await?;
    if !spec.valid(&bytes) {
        return Err("Client mode verification failed. Please retry.");
    }
    Ok(bytes)
}

// v1.5.0 and v1.5.1 stored complete packages without a separate install flag.
// An old digest proves only that a transfer finished. Never serve those bytes.
fn previous_install(dir: &Path, spec: &Manifest) -> Option<PathBuf> {
    const LIMIT: u64 = 32 * 1024 * 1024;
    std::fs::read_dir(dir).ok()?.flatten().find_map(|entry| {
        let name = entry.file_name();
        let digest = name
            .to_str()?
            .strip_prefix("Delight.Client.Mode-")?
            .strip_suffix(".bin")?;
        if digest == spec.digest
            || digest.len() != 64
            || !digest.bytes().all(|c| c.is_ascii_hexdigit())
            || !entry.file_type().ok()?.is_file()
        {
            return None;
        }
        let file = std::fs::File::open(entry.path()).ok()?;
        let size = file.metadata().ok()?.len();
        if !(1..=LIMIT).contains(&size) {
            return None;
        }
        let mut hash = Sha256::new();
        let n = std::io::copy(&mut file.take(LIMIT + 1), &mut hash).ok()?;
        (n == size && format!("{:x}", hash.finalize()) == digest).then(|| entry.path())
    })
}

#[tauri::command]
pub(crate) async fn client_mode_update(app: tauri::AppHandle) -> Result<(), String> {
    if READY.get().is_some() {
        return Ok(());
    }
    let Some(spec) = SPEC.as_ref() else {
        return Ok(());
    };
    let dir = directory(&app)?;
    let previous = tauri::async_runtime::spawn_blocking(move || {
        if let Some(bytes) = spec.read(&dir) {
            let _ = READY.set(bytes);
            None
        } else {
            previous_install(&dir, spec)
        }
    })
    .await
    .map_err(|_| STORAGE)?;
    if let Some(old) = previous {
        install(&app, "automatic".into(), None).await?;
        // Only retire the verified predecessor after the new file is committed.
        let _ = std::fs::remove_file(old);
    }
    Ok(())
}

#[tauri::command]
pub(crate) async fn client_mode_install(
    app: tauri::AppHandle,
    id: String,
    progress: tauri::ipc::Channel<u32>,
) -> Result<(), String> {
    install(&app, id, Some(progress)).await
}

async fn install(
    app: &tauri::AppHandle,
    id: String,
    progress: Option<tauri::ipc::Channel<u32>>,
) -> Result<(), String> {
    let spec = SPEC.as_ref().ok_or(FAILED)?;
    let dir = directory(app)?;
    let state = Arc::new(AtomicU8::new(0));
    {
        let mut task = TASK.lock().unwrap();
        if task.is_some() {
            return Err("A download is already running.".into());
        }
        if READY.get().is_some() {
            return Ok(());
        }
        *task = Some((id, state.clone()));
    }
    let url = format!(
        "https://github.com/Parksdotjar/BloomClient-V2/releases/download/v{}/{}",
        app.package_info().version,
        spec.asset()
    );
    let result = async {
        let transfer = fetch(spec, &url, &state, |n| {
            if let Some(channel) = &progress {
                let _ = channel.send(n);
            }
        });
        let bytes = tokio::select! {
            result = transfer => result?,
            _ = async {
                if progress.is_none() {
                    tokio::time::sleep(Duration::from_secs(45)).await;
                    return;
                }
                while state.load(Ordering::SeqCst) != CANCEL {
                    tokio::time::sleep(Duration::from_millis(60)).await;
                }
            } => return Err(if progress.is_none() { FAILED } else { "Cancelled" }),
        };
        loop {
            gate(&state).await?;
            if state
                .compare_exchange(0, COMMIT, Ordering::SeqCst, Ordering::SeqCst)
                .is_ok()
            {
                break;
            }
        }
        tauri::async_runtime::spawn_blocking(move || {
            spec.store(&dir, &bytes)?;
            let _ = READY.set(bytes);
            Ok::<_, &'static str>(())
        })
        .await
        .map_err(|_| STORAGE)?
    }
    .await;
    *TASK.lock().unwrap() = None;
    result.map_err(String::from)
}
#[cfg(test)]
mod tests {
    use super::*;
    use std::net::TcpListener;
    #[test]
    fn upgrade_requires_completed_package() {
        let dir = std::env::temp_dir().join(format!("client-upgrade-{}", std::process::id()));
        let manifest = |data: &[u8]| Manifest {
            size: data.len(),
            digest: format!("{:x}", Sha256::digest(data)),
            files: HashMap::new(),
        };
        let old = manifest(b"previous");
        let new = manifest(b"replacement");
        assert!(previous_install(&dir, &new).is_none());
        std::fs::create_dir(&dir).unwrap();
        let part = dir.join(format!("{}.1.part", old.asset()));
        std::fs::write(&part, b"previous").unwrap();
        let path = dir.join(old.asset());
        std::fs::write(&path, b"damaged").unwrap();
        assert!(previous_install(&dir, &new).is_none());
        old.store(&dir, b"previous").unwrap();
        assert!(previous_install(&dir, &old).is_none());
        assert_eq!(previous_install(&dir, &new), Some(path.clone()));
        assert!(new.store(&dir, b"damaged").is_err());
        assert!(old.read(&dir).is_some());
        new.store(&dir, b"replacement").unwrap();
        assert!(new.read(&dir).is_some());
        for f in [path, part, dir.join(new.asset())] {
            std::fs::remove_file(f).unwrap();
        }
        std::fs::remove_dir(dir).unwrap();
    }
    #[tokio::test]
    async fn local_transfer_and_verified_reopen() {
        let Some(spec) = SPEC.as_ref() else { return };
        let bytes = std::fs::read(
            Path::new(env!("CARGO_MANIFEST_DIR"))
                .join("../client-mode-dist")
                .join(spec.asset()),
        )
        .unwrap();
        let listener = TcpListener::bind("127.0.0.1:0").unwrap();
        let url = format!("http://{}/test", listener.local_addr().unwrap());
        let server = std::thread::spawn(move || {
            let (mut c, _) = listener.accept().unwrap();
            let mut buf = [0; 2048];
            c.read(&mut buf).unwrap();
            write!(
                c,
                "HTTP/1.1 200 OK\r\nContent-Length: {}\r\nConnection: close\r\n\r\n",
                bytes.len()
            )
            .unwrap();
            c.write_all(&bytes).unwrap();
        });
        let state = AtomicU8::new(0);
        let data = fetch(spec, &url, &state, |_| {}).await.unwrap();
        server.join().unwrap();
        let dir = std::env::temp_dir().join(format!("mode-test-{}", std::process::id()));
        assert!(spec.read(&dir).is_none());
        spec.store(&dir, &data).unwrap();
        assert_eq!(spec.read(&dir).unwrap().len(), data.len());
        assert!(spec.store(&dir, &data[..data.len() - 1]).is_err());
        let mut altered = data.clone();
        altered[0] ^= 1;
        std::fs::write(dir.join(spec.asset()), altered).unwrap();
        assert!(spec.read(&dir).is_none());
        std::fs::remove_file(dir.join(spec.asset())).unwrap();
        std::fs::remove_dir(&dir).unwrap();
        for (path, (a, b)) in &spec.files {
            assert!(*b > *a && *b <= data.len());
            assert_eq!(
                std::fs::metadata(format!("../dist{}", path)).unwrap().len(),
                0
            );
        }
        let request = || {
            Request::builder()
                .uri(spec.files.keys().next().unwrap().as_str())
                .body(vec![])
                .unwrap()
        };
        let mut response = Response::new(Cow::Borrowed(&[] as &[u8]));
        resource(request(), &mut response);
        assert_eq!(response.status(), 404);
        READY.set(data).unwrap();
        let mut response = Response::new(Cow::Borrowed(&[] as &[u8]));
        resource(request(), &mut response);
        assert!(!response.body().is_empty());
    }
    #[tokio::test]
    async fn pause_resume_cancel() {
        let state = AtomicU8::new(1);
        assert!(
            tokio::time::timeout(Duration::from_millis(20), gate(&state))
                .await
                .is_err()
        );
        state.store(0, Ordering::SeqCst);
        gate(&state).await.unwrap();
        state.store(CANCEL, Ordering::SeqCst);
        assert_eq!(gate(&state).await, Err("Cancelled"));
    }
}
