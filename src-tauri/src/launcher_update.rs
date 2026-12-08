use base64::{engine::general_purpose::STANDARD, Engine};
use minisign_verify::{PublicKey, Signature};
use semver::Version;
use serde_json::{json, Value};
use tauri::Manager;
use tauri_plugin_updater::UpdaterExt;

const WINDOWS_TARGET: &str = "windows-x86_64-nsis";

fn signed_text(value: &str) -> Option<String> {
    String::from_utf8(STANDARD.decode(value).ok()?).ok()
}

fn verify_windows_release(
    installed: &str,
    version: &str,
    url: &str,
    installer_signature: &str,
    manifest: &Value,
    pubkey: &str,
) -> Option<()> {
    let release = Version::parse(version).ok()?;
    if release <= Version::parse(installed).ok()?
        || !release.pre.is_empty()
        || !release.build.is_empty()
    {
        return None;
    }
    let expected_url = format!("https://github.com/Parksdotjar/BloomClient-V2/releases/download/v{version}/Delight.Client_{version}_x64-setup.exe");
    let entry = &manifest["platforms"][WINDOWS_TARGET];
    if url != expected_url
        || entry["url"].as_str()? != url
        || entry["signature"].as_str()? != installer_signature
    {
        return None;
    }
    let commit = entry["commit"].as_str()?;
    if commit.len() != 40
        || !commit.bytes().all(|b| b.is_ascii_hexdigit())
        || installer_signature.is_empty()
        || installer_signature.len() > 8192
        || !installer_signature
            .bytes()
            .all(|b| b.is_ascii_alphanumeric() || b"+/=".contains(&b))
    {
        return None;
    }
    let attestation = entry["versionSignature"].as_str()?;
    if attestation.len() > 8192 {
        return None;
    }
    let envelope = [
        "delight-update-v1",
        version,
        commit,
        WINDOWS_TARGET,
        url,
        installer_signature,
    ]
    .join("\n");
    let key = PublicKey::decode(&signed_text(pubkey)?).ok()?;
    let signature = Signature::decode(&signed_text(attestation)?).ok()?;
    key.verify(envelope.as_bytes(), &signature, true).ok()
}

#[tauri::command]
pub(super) async fn check_launcher_update(
    webview: tauri::Webview,
) -> Result<Option<Value>, String> {
    if cfg!(debug_assertions) {
        return Ok(None);
    }
    let updater = webview
        .updater_builder()
        .timeout(std::time::Duration::from_secs(15))
        .build()
        .map_err(|e| e.to_string())?;
    let Some(update) = updater.check().await.map_err(|e| e.to_string())? else {
        return Ok(None);
    };
    if cfg!(windows) {
        let key = webview
            .config()
            .plugins
            .0
            .get("updater")
            .and_then(|config| config["pubkey"].as_str())
            .ok_or("The updater public key is unavailable.")?;
        verify_windows_release(
            &update.current_version,
            &update.version,
            update.download_url.as_str(),
            &update.signature,
            &update.raw_json,
            key,
        )
        .ok_or("Unable to verify the signed Windows release version.")?;
    }
    let mut metadata = json!({
        "currentVersion": update.current_version, "version": update.version,
        "date": update.raw_json.get("pub_date"), "body": update.body, "rawJson": update.raw_json,
    });
    // Only a verified update receives a resource that the download/install commands can use.
    metadata["rid"] = json!(webview.resources_table().add(update));
    Ok(Some(metadata))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn release_attestation_binds_the_version_and_installer() {
        let fixture: Value = serde_json::from_str(include_str!(
            "../../tests/launcher-update-envelope.fixture.json"
        ))
        .unwrap();
        let entry = &fixture["platforms"][WINDOWS_TARGET];
        let key = fixture["pubkey"].as_str().unwrap();
        let url = entry["url"].as_str().unwrap();
        let signature = entry["signature"].as_str().unwrap();
        let artifact_key = PublicKey::decode(&signed_text(key).unwrap()).unwrap();
        let artifact_signature = Signature::decode(&signed_text(signature).unwrap()).unwrap();
        assert!(artifact_key.verify(b"Delight updater verification fixture\n", &artifact_signature, true).is_ok());
        assert!(artifact_key.verify(b"Changed artifact", &artifact_signature, true).is_err());
        assert!(verify_windows_release("1.9.0", "2.0.0", url, signature, &fixture, key).is_some());
        assert!(verify_windows_release("2.0.0", "2.0.0", url, signature, &fixture, key).is_none());
        assert!(verify_windows_release("2.1.0", "2.0.0", url, signature, &fixture, key).is_none());
        let mut relabeled = fixture.clone();
        let next_url = url.replace("2.0.0", "2.2.0");
        relabeled["platforms"][WINDOWS_TARGET]["url"] = json!(next_url);
        assert!(
            verify_windows_release("2.1.0", "2.2.0", &next_url, signature, &relabeled, key)
                .is_none()
        );
        let mut changed = fixture.clone();
        changed["platforms"][WINDOWS_TARGET]["signature"] = json!("AAAA");
        assert!(verify_windows_release("1.9.0", "2.0.0", url, "AAAA", &changed, key).is_none());
        assert!(
            verify_windows_release("1.9.0", "2.0.0", url, signature, &Value::Null, key).is_none()
        );
    }
}
