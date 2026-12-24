//! OS-keyring transactions. Tokens are staged in the inactive slot; one small
//! manifest is the commit point for tokens, provider metadata and profile.
use super::MinecraftSession;
use serde::{Deserialize, Serialize};

const LIMIT: usize = 32;
const STORAGE_ERROR: &str = "The system credential store could not read or save this account securely. Your saved account has been kept.";

pub(super) trait Secrets {
    fn get(&self, key: &str) -> Result<Option<String>, String>;
    fn set(&self, key: &str, value: &str) -> Result<(), String>;
    fn delete(&self, key: &str) -> Result<(), String>;
}

pub(super) struct Keyring;
impl Secrets for Keyring {
    fn get(&self, key: &str) -> Result<Option<String>, String> {
        let entry = keyring::Entry::new("Bloom Client", key).map_err(|_| STORAGE_ERROR)?;
        match entry.get_password() {
            Ok(value) => Ok(Some(value)),
            Err(keyring::Error::NoEntry) => Ok(None),
            Err(_) => Err(STORAGE_ERROR.into()),
        }
    }
    fn set(&self, key: &str, value: &str) -> Result<(), String> {
        keyring::Entry::new("Bloom Client", key)
            .and_then(|entry| entry.set_password(value))
            .map_err(|_| STORAGE_ERROR.into())
    }
    fn delete(&self, key: &str) -> Result<(), String> {
        let entry = keyring::Entry::new("Bloom Client", key).map_err(|_| STORAGE_ERROR)?;
        match entry.delete_credential() {
            Ok(()) | Err(keyring::Error::NoEntry) => Ok(()),
            Err(_) => Err(STORAGE_ERROR.into()),
        }
    }
}

#[derive(Serialize, Deserialize)]
struct Manifest {
    version: u8,
    slot: u8,
    session: Option<MinecraftSession>,
}

pub(super) fn account_credential_name(uuid: &str) -> String {
    format!(
        "minecraft-account-{}",
        uuid.chars()
            .filter(|c| c.is_ascii_alphanumeric())
            .collect::<String>()
    )
}

pub(super) fn split_credential_secret(value: &str) -> Vec<String> {
    value
        .chars()
        .collect::<Vec<_>>()
        .chunks(1200)
        .map(|chunk| chunk.iter().collect())
        .collect()
}

// Only structural damage is repairable after a new, verified sign-in.
// Inaccessible storage and records belonging to other identities fail closed.
#[derive(Debug)]
enum ReadError {
    Damaged,
    Unavailable(String),
}

impl From<String> for ReadError {
    fn from(message: String) -> Self { Self::Unavailable(message) }
}

impl From<ReadError> for String {
    fn from(error: ReadError) -> Self {
        match error {
            ReadError::Damaged => "The saved account is incomplete. Reconnect your Microsoft account.".into(),
            ReadError::Unavailable(message) => message,
        }
    }
}

fn manifest(store: &impl Secrets, key: &str) -> Result<Option<Manifest>, ReadError> {
    store
        .get(&format!("{key}-v2"))?
        .map(|value| {
            let manifest: Manifest = serde_json::from_str(&value).map_err(|_| ReadError::Damaged)?;
            if manifest.version != 2 {
                return Err(ReadError::Unavailable(STORAGE_ERROR.into()));
            }
            if manifest.slot > 1 { return Err(ReadError::Damaged); }
            Ok(manifest)
        })
        .transpose()
}

fn read_chunks(store: &impl Secrets, prefix: &str) -> Result<String, ReadError> {
    let count = store
        .get(&format!("{prefix}-count"))?
        .ok_or(ReadError::Damaged)?
        .parse::<usize>()
        .map_err(|_| ReadError::Damaged)?;
    if count > LIMIT {
        return Err(ReadError::Damaged);
    }
    let mut result = String::new();
    for index in 0..count {
        let chunk = store
            .get(&format!("{prefix}-{index}"))?
            .ok_or(ReadError::Damaged)?;
        if chunk.chars().count() > 1200 {
            return Err(ReadError::Damaged);
        }
        result.push_str(&chunk);
    }
    Ok(result)
}

fn write_chunks(store: &impl Secrets, prefix: &str, value: &str) -> Result<(), String> {
    let chunks = split_credential_secret(value);
    if chunks.len() > LIMIT {
        return Err("The authentication credential exceeds the secure storage limit.".into());
    }
    for (index, chunk) in chunks.iter().enumerate() {
        store.set(&format!("{prefix}-{index}"), chunk)?;
    }
    store.set(&format!("{prefix}-count"), &chunks.len().to_string())?;
    for index in chunks.len()..LIMIT {
        store.delete(&format!("{prefix}-{index}"))?;
    }
    Ok(())
}

pub(super) fn load(store: &impl Secrets, uuid: &str) -> Result<Option<MinecraftSession>, String> {
    read_session(store, uuid).map_err(String::from)
}

fn read_session(store: &impl Secrets, uuid: &str) -> Result<Option<MinecraftSession>, ReadError> {
    let key = account_credential_name(uuid);
    let mut session = if let Some(manifest) = manifest(store, &key)? {
        // A damaged or removed v2 entry never falls back to stale credentials.
        let Some(mut session) = manifest.session else {
            return Ok(None);
        };
        session.access_token = read_chunks(store, &format!("{key}-v2-{}-access", manifest.slot))?;
        session.refresh_token = read_chunks(store, &format!("{key}-v2-{}-refresh", manifest.slot))?;
        session
    } else if let Some(value) = store.get(&format!("{key}-profile"))? {
        let mut session: MinecraftSession =
            serde_json::from_str(&value).map_err(|_| ReadError::Damaged)?;
        session.access_token = read_chunks(store, &format!("{key}-access"))?;
        session.refresh_token = read_chunks(store, &format!("{key}-refresh"))?;
        session
    } else if let Some(value) = store.get(&key)? {
        serde_json::from_str(&value).map_err(|_| ReadError::Damaged)?
    } else {
        return Ok(None);
    };
    if !super::microsoft_auth::same_uuid(&session.uuid, uuid) {
        return Err(ReadError::Unavailable(STORAGE_ERROR.into()));
    }
    session.auth_provider = Some(super::microsoft_auth::provider(&session)?);
    Ok(Some(session))
}

pub(super) fn save(
    store: &impl Secrets,
    session: &MinecraftSession,
    replace: bool,
) -> Result<MinecraftSession, String> {
    let key = account_credential_name(&session.uuid);
    let verified = replace && super::microsoft_auth::provider(session)? == super::microsoft_auth::AuthProvider::DelightV1;
    let previous = match read_session(store, &session.uuid) {
        Err(ReadError::Damaged) if verified => None,
        result => result?,
    };
    if !replace
        && previous.as_ref().map(|old| &old.credential_revision)
            != Some(&session.credential_revision)
    {
        return Err("The saved account changed during authentication. Try again.".into());
    }
    let slot = match manifest(store, &key) {
        Ok(Some(old)) => 1 - old.slot,
        Ok(None) => 0,
        // When the manifest cannot name an active slot, prefer unused space.
        Err(ReadError::Damaged) if verified => u8::from(store.get(&format!("{key}-v2-0-access-count"))?.is_some()),
        Err(error) => return Err(error.into()),
    };
    let mut next = session.clone();
    next.auth_provider = Some(super::microsoft_auth::provider(session)?);
    next.credential_revision = Some(uuid::Uuid::new_v4().to_string());
    write_chunks(
        store,
        &format!("{key}-v2-{slot}-access"),
        &next.access_token,
    )?;
    write_chunks(
        store,
        &format!("{key}-v2-{slot}-refresh"),
        &next.refresh_token,
    )?;
    let mut profile = next.clone();
    profile.access_token.clear();
    profile.refresh_token.clear();
    let value = serde_json::to_string(&Manifest {
        version: 2,
        slot,
        session: Some(profile),
    })
    .map_err(|_| STORAGE_ERROR)?;
    // This single OS credential write is the only commit point. Prior slots and
    // legacy data stay intact through every fallible staging operation.
    store.set(&format!("{key}-v2"), &value)?;
    // Cleanup is best effort after commit; a cleanup failure cannot turn a
    // successful transaction into a reported failed sign-in.
    let _ = delete_legacy(store, &key);
    // Once the new manifest is committed, retire the previous slot's secrets.
    // An interrupted cleanup cannot affect the selected generation.
    for kind in ["access", "refresh"] {
        let _ = delete_chunks(store, &format!("{key}-v2-{}-{kind}", 1 - slot));
    }
    Ok(next)
}

fn delete_chunks(store: &impl Secrets, prefix: &str) -> Result<(), String> {
    for index in 0..LIMIT {
        store.delete(&format!("{prefix}-{index}"))?;
    }
    store.delete(&format!("{prefix}-count"))
}

fn delete_legacy(store: &impl Secrets, key: &str) -> Result<(), String> {
    store.delete(key)?;
    store.delete(&format!("{key}-profile"))?;
    for kind in ["access", "refresh"] {
        delete_chunks(store, &format!("{key}-{kind}"))?;
    }
    Ok(())
}

pub(super) fn remove(store: &impl Secrets, uuid: &str) -> Result<(), String> {
    let key = account_credential_name(uuid);
    // Tombstone first: interrupted cleanup must never resurrect older tokens.
    store.set(
        &format!("{key}-v2"),
        r#"{"version":2,"slot":0,"session":null}"#,
    )?;
    delete_legacy(store, &key)?;
    for slot in 0..2 {
        for kind in ["access", "refresh"] {
            delete_chunks(store, &format!("{key}-v2-{slot}-{kind}"))?;
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::cell::{Cell, RefCell};
    use std::collections::HashMap;
    #[derive(Default)]
    struct Memory {
        entries: RefCell<HashMap<String, String>>,
        fail_at: Cell<Option<usize>>,
        writes: Cell<usize>,
        fail_read: Cell<bool>,
    }
    impl Secrets for Memory {
        fn get(&self, key: &str) -> Result<Option<String>, String> {
            if self.fail_read.get() { return Err("fixture storage unavailable".into()); }
            Ok(self.entries.borrow().get(key).cloned())
        }
        fn set(&self, key: &str, value: &str) -> Result<(), String> {
            let writes = self.writes.get();
            self.writes.set(writes + 1);
            if self.fail_at.get() == Some(writes) {
                return Err("injected write interruption".into());
            }
            self.entries.borrow_mut().insert(key.into(), value.into());
            Ok(())
        }
        fn delete(&self, key: &str) -> Result<(), String> {
            self.entries.borrow_mut().remove(key);
            Ok(())
        }
    }
    fn session(client: &str) -> MinecraftSession {
        serde_json::from_value(serde_json::json!({"username":"Fixture", "uuid":"00112233445566778899aabbccddeeff", "access_token":"fixture-access", "refresh_token":"fixture-refresh", "client_id":client, "expires_at":12345})).unwrap()
    }
    #[test]
    fn every_interrupted_write_preserves_the_previous_complete_credentials() {
        for legacy in [true, false] {
            for failure in 0..9 {
                let memory = Memory::default();
                let old = session(super::super::microsoft_auth::PRISM_CLIENT_ID);
                if legacy {
                    memory
                        .set(
                            &account_credential_name(&old.uuid),
                            &serde_json::to_string(&old).unwrap(),
                        )
                        .unwrap();
                } else {
                    save(&memory, &old, true).unwrap();
                }
                let mut new = session(super::super::microsoft_auth::DELIGHT_CLIENT_ID);
                new.access_token = "n".repeat(3000);
                new.refresh_token = "r".repeat(2401);
                memory.writes.set(0);
                memory.fail_at.set(Some(failure));
                let result = save(&memory, &new, true);
                let loaded = load(&memory, &old.uuid).unwrap().unwrap();
                if result.is_err() {
                    assert_eq!(loaded.client_id, old.client_id);
                    assert_eq!(loaded.access_token, old.access_token);
                    assert_eq!(loaded.refresh_token, old.refresh_token);
                } else {
                    assert_eq!(loaded.client_id, new.client_id);
                    assert_eq!(loaded.access_token, new.access_token);
                }
            }
        }
    }
    #[test]
    fn restart_reuses_provider_and_stale_refresh_cannot_undo_migration_or_removal() {
        let memory = Memory::default();
        let old = save(
            &memory,
            &session(super::super::microsoft_auth::PRISM_CLIENT_ID),
            true,
        )
        .unwrap();
        let new = save(
            &memory,
            &session(super::super::microsoft_auth::DELIGHT_CLIENT_ID),
            true,
        )
        .unwrap();
        assert!(save(&memory, &old, false).is_err());
        let loaded = load(&memory, &new.uuid).unwrap().unwrap();
        assert_eq!(loaded.credential_revision, new.credential_revision);
        assert_eq!(
            loaded.auth_provider,
            Some(super::super::microsoft_auth::AuthProvider::DelightV1)
        );
        remove(&memory, &new.uuid).unwrap();
        assert!(load(&memory, &new.uuid).unwrap().is_none());
        assert!(save(&memory, &loaded, false).is_err());
        assert!(save(
            &memory,
            &session(super::super::microsoft_auth::DELIGHT_CLIENT_ID),
            true
        )
        .is_ok());
    }
    #[test]
    fn corrupt_manifest_never_falls_back_to_legacy() {
        let memory = Memory::default();
        let old = session(super::super::microsoft_auth::PRISM_CLIENT_ID);
        let key = account_credential_name(&old.uuid);
        memory
            .set(&key, &serde_json::to_string(&old).unwrap())
            .unwrap();
        memory.set(&format!("{key}-v2"), "broken").unwrap();
        assert!(load(&memory, &old.uuid).is_err());
    }

    #[test]
    fn chunked_legacy_accounts_load_without_writes_or_provider_changes() {
        let memory = Memory::default();
        let old = session(super::super::microsoft_auth::PRISM_CLIENT_ID);
        let key = account_credential_name(&old.uuid);
        let mut profile = old.clone();
        profile.access_token.clear();
        profile.refresh_token.clear();
        memory
            .set(
                &format!("{key}-profile"),
                &serde_json::to_string(&profile).unwrap(),
            )
            .unwrap();
        write_chunks(&memory, &format!("{key}-access"), &old.access_token).unwrap();
        write_chunks(&memory, &format!("{key}-refresh"), &old.refresh_token).unwrap();
        let before = memory.entries.borrow().clone();
        for _ in 0..2 {
            let loaded = load(&memory, &old.uuid).unwrap().unwrap();
            assert_eq!(loaded.client_id, old.client_id);
            assert_eq!(loaded.expires_at, old.expires_at);
            assert_eq!(loaded.access_token, old.access_token);
            assert_eq!(
                loaded.auth_provider,
                Some(super::super::microsoft_auth::AuthProvider::LegacyPrism)
            );
        }
        assert_eq!(*memory.entries.borrow(), before);
    }

    #[test]
    fn separate_uuids_remain_independent_and_removed_accounts_can_be_readded() {
        let memory = Memory::default();
        let legacy = session(super::super::microsoft_auth::PRISM_CLIENT_ID);
        let mut delight = session(super::super::microsoft_auth::DELIGHT_CLIENT_ID);
        delight.uuid = "ffffffffffffffffffffffffffffffff".into();
        save(&memory, &legacy, true).unwrap();
        save(&memory, &delight, true).unwrap();
        remove(&memory, &delight.uuid).unwrap();
        assert_eq!(
            load(&memory, &legacy.uuid).unwrap().unwrap().client_id,
            legacy.client_id
        );
        assert!(load(&memory, &delight.uuid).unwrap().is_none());
        save(&memory, &delight, true).unwrap();
        assert_eq!(
            load(&memory, &delight.uuid).unwrap().unwrap().client_id,
            delight.client_id
        );
    }

    #[cfg(windows)]
    #[test]
    #[ignore = "Explicit smoke test: writes and removes only a random synthetic account in Windows Credential Manager"]
    fn windows_keyring_transaction_smoke() {
        struct Cleanup(String);
        impl Drop for Cleanup {
            fn drop(&mut self) {
                let _ = remove(&Keyring, &self.0);
                let _ = Keyring.delete(&format!("{}-v2", account_credential_name(&self.0)));
            }
        }
        let id = uuid::Uuid::new_v4().simple().to_string();
        // Confirm that this random test identity has no preexisting record.
        assert!(load(&Keyring, &id).unwrap().is_none());
        let cleanup = Cleanup(id.clone());
        let mut legacy = session(super::super::microsoft_auth::PRISM_CLIENT_ID);
        legacy.uuid = id.clone();
        legacy.access_token = "synthetic-native-access-".repeat(150);
        let old = save(&Keyring, &legacy, true).unwrap();
        assert_eq!(
            load(&Keyring, &id).unwrap().unwrap().access_token,
            legacy.access_token
        );
        let mut delight = session(super::super::microsoft_auth::DELIGHT_CLIENT_ID);
        delight.uuid = id.clone();
        delight.refresh_token = "synthetic-native-refresh-".repeat(150);
        save(&Keyring, &delight, true).unwrap();
        assert!(save(&Keyring, &old, false).is_err());
        let current = load(&Keyring, &id).unwrap().unwrap();
        assert_eq!(current.client_id, delight.client_id);
        assert_eq!(current.refresh_token, delight.refresh_token);
        remove(&Keyring, &id).unwrap();
        assert!(load(&Keyring, &id).unwrap().is_none());
        drop(cleanup);
        for slot in 0..2 {
            for kind in ["access", "refresh"] {
                let prefix = format!("{}-v2-{slot}-{kind}", account_credential_name(&id));
                assert!(Keyring.get(&format!("{prefix}-count")).unwrap().is_none());
                for index in 0..LIMIT {
                    assert!(Keyring.get(&format!("{prefix}-{index}")).unwrap().is_none());
                }
            }
        }
        assert!(Keyring
            .get(&format!("{}-v2", account_credential_name(&id)))
            .unwrap()
            .is_none());
    }

    #[test]
    fn reconnect_preserves_credentials_when_the_store_is_unavailable() {
        let memory = Memory::default();
        let old = session(super::super::microsoft_auth::DELIGHT_CLIENT_ID);
        save(&memory, &old, true).unwrap();
        let original = memory.entries.borrow().clone();
        memory.fail_read.set(true);
        assert!(save(&memory, &old, true).is_err());
        assert_eq!(*memory.entries.borrow(), original);
    }

    fn audit_reconnect_damaged_entry(break_manifest: bool) {
        let memory = Memory::default();
        let mut old = session(super::super::microsoft_auth::DELIGHT_CLIENT_ID);
        old.refresh_token = "x".repeat(2401);
        let saved = save(&memory, &old, true).unwrap();
        let mut other = session(super::super::microsoft_auth::DELIGHT_CLIENT_ID);
        other.uuid = "11112222333344445555666677778888".into();
        let untouched = save(&memory, &other, true).unwrap();
        let key = account_credential_name(&old.uuid);
        let slot = manifest(&memory, &key).unwrap().unwrap().slot;
        if break_manifest {
            memory.set(&format!("{key}-v2"), "{").unwrap();
        } else {
            memory.delete(&format!("{key}-v2-{slot}-refresh-1")).unwrap();
        }
        assert!(load(&memory, &old.uuid).is_err());
        assert!(save(&memory, &saved, false).is_err());

        // Model the replacement path after a successful fresh Microsoft proof.
        let mut fresh = session(super::super::microsoft_auth::DELIGHT_CLIENT_ID);
        fresh.username = "ReconnectedFixture".into();
        let original = memory.entries.borrow().clone();
        memory.fail_at.set(Some(memory.writes.get() + 1));
        assert!(save(&memory, &fresh, true).is_err());
        assert!(load(&memory, &fresh.uuid).is_err());
        assert!(original.iter().all(|(key, value)| memory.entries.borrow().get(key) == Some(value)));
        memory.fail_at.set(None);
        let result = save(&memory, &fresh, true);
        assert!(load(&memory, &other.uuid).unwrap().unwrap() == untouched);
        let restored = result.expect("fresh sign-in should repair this account");
        assert!(restored.credential_revision != saved.credential_revision);
        assert!(restored.username == fresh.username);
        assert!(restored.refresh_token == fresh.refresh_token);
        assert!(load(&memory, &fresh.uuid).unwrap().unwrap() == restored);
    }

    #[test]
    fn audit_reconnect_after_missing_chunk() {
        audit_reconnect_damaged_entry(false);
    }

    #[test]
    fn audit_reconnect_after_truncated_manifest() {
        audit_reconnect_damaged_entry(true);
    }
}
