# First-party Microsoft authentication

## Product behavior

The desktop client uses Delight's public Microsoft application `d50dc167-73fd-46d8-b9e0-b130f88892ae`, for personal Microsoft accounts. Retain Copy code and Open Microsoft sign-in, opening exactly https://www.microsoft.com/link. Public client flows must be enabled; no client secret, redirect URI or new website application is involved.

Existing accounts, active selection, settings and instances are preserved. Valid Minecraft sessions remain usable. When an older session needs renewal, ask the player to reconnect through Delight. Reconnecting matches the verified Minecraft UUID, updates the account in place and preserves an existing selection. A different verified UUID follows normal account addition. Do not relabel old refresh credentials as Delight credentials or fall back to another application's registration.

## Security and storage contracts

Microsoft/device/Xbox/Minecraft operations stay in Rust. The webview receives only a display code, random attempt ID and fixed verification URI. Native ownership controls the device secret, timing, cancellation and durable commit. New authorization and refresh use the fixed registered application with only XboxLive.signin and offline_access. Legacy refresh remains disabled without separately documented authorization.

Requests use fixed HTTPS endpoints, disabled redirects, bounded response sizes and request/connect timeouts. Errors use allowlisted classifications; provider bodies and credentials are never reflected to the webview. Captured game output redacts known session credentials before forwarding. Entitlements and the verified Java profile are required before accepting a new sign-in. A cancelled or superseded attempt cannot commit later.

Tokens remain in the OS credential store under the established Bloom Client service identity. Legacy singleton, JSON and chunked formats remain readable. The v2 manifest selects one of two bounded token slots and contains token-free profile/provider/revision metadata. Staging cannot overwrite the selected generation; one manifest write commits the credentials. Cleanup follows commit. Revisions reject stale saves, and tombstones/import markers prevent removed accounts from returning. A shared owner serializes account-index and credential operations.

The account index is staged, flushed and atomically replaced. Unreadable existing data is not replaced with an empty list. The keyring and index are separate stores: interruption between commits can leave a stale display name or an unlisted complete credential record. Retrying the verified UUID repairs the index. No cross-store transaction is claimed. Older binaries cannot read migrated v2 credentials; never copy new refresh credentials back into old-provider records as rollback.

## Verification and limits

Native fixtures cover provider binding, pipeline failures, ownership/profile validation, cancellation, expiry, sanitized errors, legacy formats, interrupted writes, stale refresh, account removal, UUID merging and selection persistence. Browser fixtures cover onboarding and Accounts, copy/browser handoff, retry and dismissal, and ignored late completion. A separate opt-in Windows-keyring test uses a synthetic UUID and verifies cleanup.

Before release preparation, Parks confirmed live sign-in in the native client. The explicitly authorized production refresh test passed: two accounts and selection preserved, another account's credentials unchanged, token rotation and secure-store readback successful. Normal launcher close/reopen preserved the account index. Visual restart acceptance and Minecraft launch were not completed. Release-candidate check results and artifact identity are recorded in the owner release record; a successful build is not a gameplay test.

The ignored live test requires explicit owner authorization and the launcher closed. Never enable it in CI or use personal credentials as unattended fixtures. Do not expose tokens in evidence or force expiry by manually editing the keyring.
