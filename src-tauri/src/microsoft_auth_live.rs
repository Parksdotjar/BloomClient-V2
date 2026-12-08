//! Explicitly opted-in acceptance checks. Never run against real credentials in CI.
use super::*;

fn permit_live_check() {
    assert!(
        std::env::var("DELIGHT_AUTH_LIVE_VERIFY").as_deref()
            == Ok("launcher-closed-owner-authorized"),
        "Live verification requires explicit owner authorization and a closed launcher"
    );
    assert!(
        std::env::var_os("BLOOM_DEV_DATA_DIR").is_none(),
        "Use the normal profile for this acceptance check"
    );
}

#[tokio::test]
#[ignore = "Owner-authorized real Microsoft refresh; close the launcher first"]
async fn refresh_active_account_preserves_all_saved_accounts() {
    permit_live_check();
    let before = read_account_store_checked().expect("Read existing account index");
    let active = before
        .active_id
        .as_deref()
        .expect("An account must already be selected");
    let sessions: Vec<_> = before
        .accounts
        .iter()
        .map(|account| (account.id.clone(), load_account_session(&account.id)))
        .collect();
    let original = sessions
        .iter()
        .find(|(id, _)| id == active)
        .and_then(|(_, session)| session.clone())
        .expect("Selected account must be readable");
    assert!(
        microsoft_auth::provider(&original).ok() == Some(microsoft_auth::AuthProvider::DelightV1),
        "Only refresh the owner's first-party account"
    );
    let refreshed = refresh_minecraft_session(&original)
        .await
        .expect("First-party refresh must succeed");
    assert!(
        microsoft_auth::same_uuid(&original.uuid, &refreshed.uuid),
        "Refresh must preserve identity"
    );
    assert!(refreshed.client_id == microsoft_auth::DELIGHT_CLIENT_ID);
    assert!(refreshed.expires_at > launch_cache::now());
    assert!(
        refreshed.credential_revision != original.credential_revision,
        "Refreshed credentials must be durably committed"
    );
    assert!(
        load_account_session(active).as_ref() == Some(&refreshed),
        "Readback must match the committed session"
    );
    let after = read_account_store_checked().expect("Read account index after refresh");
    assert!(
        before.active_id == after.active_id,
        "Selected account must not change"
    );
    let identities = |store: &MinecraftAccountStore| {
        store
            .accounts
            .iter()
            .map(|a| (a.id.clone(), a.name.clone()))
            .collect::<Vec<_>>()
    };
    assert!(
        identities(&before) == identities(&after),
        "Account list/order/names must not change"
    );
    for (id, session) in &sessions {
        if id != active {
            assert!(
                load_account_session(id).as_ref() == session.as_ref(),
                "Other saved credentials must remain byte-for-byte unchanged"
            );
        }
    }
    assert!(
        saved_session().as_ref() == Some(&refreshed),
        "Startup reader must restore the refreshed selection"
    );
    println!("Live refresh passed: {} accounts preserved; selection unchanged; first-party provider; durable readback; other sessions unchanged; refresh token rotated={}", before.accounts.len(), refreshed.refresh_token != original.refresh_token);
}
