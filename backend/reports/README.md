# Launcher reports backend

Phase 1 is implemented locally. See the [plan and sample submission](../../docs/launcher-feedback-phase-1.md). No production grant or live admin session was used.

## Activation and access

Reporting defaults off. The social service requires the account database and DELIGHT_REPORTS_ENABLED=true to initialize the additive tables inside social.sqlite. No grants are seeded. The reports capability stays false until at least one manage grant exists. With the feature off, matching routes return 404. With storage or reviewer setup unavailable they return 503.

The launcher obtains a social bearer through native/player or native/exchange in [social.rs](../../src-tauri/src/social.rs). Both are accepted. Website cookies alone, game grants and cosmetic roles confer no access. Each verified social identity owns its own submissions and retry quota, including when multiple profiles are linked to a website. Only explicit report_grants entries keyed by social_users.id authorize inbox access. The read level allows list and detail. The manage level includes read and permits PATCH. Grant provisioning is outside the HTTP API. Removing a grant clears assignments. Do not log authorization headers, free text or payloads.

Before live activation confirm that the admin app can present the intended session and that the owner approves the reviewer identity and scope. A grant currently applies to every valid launcher session for that identity. If the admin app requires an isolated issuer, adapt authentication before granting access. Confirm retention and backup expiry. No live grant, deployment or admin app changes are included.

## Phase 2 client contract

Use the API base with or without the /minecraft prefix. Check capabilities.reports. POST /v1/reports with application/json and a fresh lowercase UUID requestId per draft. Reuse the identical submission and account after a lost response. On 201 or 200 show reportId. receivedAt is server Unix time in milliseconds. A 409 means the request ID already identifies different content. Preserve the draft and honor Retry-After for 429. Offer Copy report when offline or signed out. Keep unsent content isolated by account. Warn against entering sensitive information. Free text can itself contain private information.

[Validation](validation.mjs) defines field names, enums and limits. Standard requests allow 24 KiB including JSON encoding, five new reports per identity per rolling ten minutes, 30 attempts per IP and 300 overall per minute. Attempt counters are bounded and process-local. Sharing quotas between multiple replicas would require additional work.

## Phase 3 owner inbox

The [Admin patch](../../docs/DelightAdmin-Reports.patch) adds a Reports workspace and routes the content integration through social.handleOwnerReports before content.handle. Admin uses fixed POST paths under /v1/owner/content/reports/ for list, detail and update. List accepts string filters including search (receipt, area or description). Detail accepts reportId and optional cursor. Update accepts reportId and changes with revision. The desktop bridge retains its existing method and path allowlist.

The content service checks owner authorization on each call, including browser origin verification. The authenticated website account must map directly to a social user through account_user_id, with an explicit report_grants row. A linked player, matching name or cosmetic reviewer role alone is insufficient. The UI supports self-assignment and unassignment. A duplicateOf update links to an existing original without merging data. Cycles and chains are rejected. Deletion of either endpoint removes the link. The original Phase 1 bearer routes remain available to granted identities when the feature is enabled. Confirm this scope before provisioning any live grants.

## Phase 1 reviewer contract

- GET /v1/admin/reports accepts status, priority, category, build and exact reportId. Use status=new for the initial inbox. Results contain items and nextCursor. Use cursor and limit (1 to 50, default 25) with unchanged filters.
- GET /v1/admin/reports/{id} returns submission, revision, triage details, events and nextCursor for older events. Render user input as plain text. No reporter identity is exposed.
- PATCH /v1/admin/reports/{id} accepts the expected revision and any supported change. For example, `{"revision":1,"status":"investigating","priority":"normal","note":"Checking first open"}`. Refresh on 409. Assignment accepts a granted reviewer UUID or null. Fixed requires fixBuild. Verification follows fixed. Reopening and closure require reason. No automatic reviewer discovery, public history, attachments or duplicate merging in this initial phase.

## Operations and recovery

Run node --test reports/*.test.mjs and npm test from backend using disposable project-local temporary storage. The tests use a loopback HTTP service, synthetic sessions and real SQLite. The HTTP fixture replicates the server's prefix normalization. The packaged service and external identity providers require separate verification.

The schema installs transactionally on first enabled start. Restarting preserves existing records. Disable by removing the flag and restarting. Keep the tables for recovery and erasure. Re-enable against the same store to resume. A failed migration leaves capability off. Correct the underlying storage problem and restart. Do not delete the social database. Committed report writes and their event records share a transaction. Deletion of the reporter cascades through reports and events, including after interrupted account deletion. Reviewer deletion removes structured reviewer references. Notes are private free text and should omit personal identifiers.

Every five minutes the existing maintenance task removes up to 100 closed reports last updated at least 90 days ago, including when submission is disabled. Open cases require manual review at 180 days. Verified cases must be explicitly closed to enter retention. Backup expiry is an operational decision outside this module.

## Production activation, December 14, 2026

Parks authorized intake. The running v1.3.17 service now advertises reports. Production limits triage to the existing content owner with a direct social identity and explicit manage grant. The production router returns 404 for the legacy /v1/admin/reports paths described above. Preserve that restriction when integrating this module into future deployments. The deployed overlay and the development server differ. Verify the public capability, unauthenticated intake rejection, owner authorization and legacy route closure after each deployment.

Nine isolated backend tests passed. The signed-in native preview showed Submit report. A real receipt and authenticated Admin inbox review remain unverified.
## Shared severity, December 14, 2026

The owner list and detail responses include nullable severity. Manage access and the current revision are required for writes. Use critical, major, minor, cosmetic or null to clear. Priority is independent. Existing reports stay unrated. Changes and the corresponding event commit together. The live service continues to restrict review to the owner route.


## Phase 3 · December 14, 2026

Every new submission requires explicit boolean consent set to true, including plain text. Earlier previews without consent cannot submit. Capability checks carry no draft fields. Submit report confirms the written report and any explicitly attached screenshot. The consent field records this action only. Diagnostics require a separate opt-in that the launcher clears on edit, close, account change or submission attempt. The native bridge consumes shareDiagnostics locally and omits all diagnostic fields unless enabled. The API does not receive that local flag. Reviewers see the same information on the authenticated detail route. The inbox list never includes screenshots or logs.

Use X-Delight-Report 3 for requests with attachments. The extended request limit is 280 KiB including JSON. Optional recent pages use up to five known page keys. Log summaries contain only seven bounded numeric counters. A single image carries at most 192 KiB of deflated RGB scanlines with zero filter bytes, at most one million pixels and 1280 pixels per side. The server decodes with a strict output bound and creates a PNG. Image records share the report transaction, retry digest and deletion cascade. Storage limits are 24 MiB per reporter and 512 MiB overall. The database backup policy still applies. Never include report contents in logs or project notes.

## Phase 4 · December 14, 2026

Optional system fields include cpu, gpu, osVersion, ramGiB, javaMajor and modCount. Validate text character sets and length and require bounded integers. Unknown fields fail validation. Consent to submit the report remains distinct from the local, default-off diagnostics choice.

On a repeated reporter and request ID, the store returns the original receipt when the core fields and decoded screenshot match. Changed diagnostics never overwrite the first accepted copy. Reusing the key for different written content or a different image returns 409. The full UUID remains authoritative. The eight-character prefix is a search aid only.

## Phase 5 · December 14, 2026

Admin displays the stored fixed state as Needs verification, verified as Fixed and closed as Closed. The original transition rules and build requirements remain in force. List rows include the linked original ID and verifiedAt for the current fix cycle. This timestamp comes from the verification event. Notes and closing an already verified report do not change it. Reopening excludes the earlier verification from resolution metrics. The list never includes private note text.

The Admin dashboard uses the complete filtered snapshot. It computes receipt-to-verification medians and suggests groups from matching terms in summaries within each feature and category, retaining explicit duplicate links. Opening a group filters the view without changing any report.

## Phase 6 · December 14, 2026

POST /v1/reports/mine uses the active launcher bearer. The server selects the reporter from that session and rechecks it after reading the bounded request. Reviewer privileges do not grant access to another player’s personal actions. List and updates use pages of 20, ordered by submission time and ID. Only reporter-facing fields are returned. No review notes, reviewer identities, attachments or raw diagnostic payloads are included in these responses.

An alert is due for a verified fix, even after closure, until seen or confirmed. The reporter can mark it seen or use markRead through the latest observed verification timestamp. The worked action confirms a fix. The broken action reopens the report and clears the build. Feedback writes an investigation event and an updated revision. A new verification starts a separate feedback cycle.

Deletion requires the current revision and ownership. Removing attachments deletes stored image pixels and log counts, leaving the report text and other fields. Deleting a report cascades to attachments, events, follow-up state and duplicate links. Recent deletion leaves only reporter and submission time in a separate quota table until the ten-minute rate window expires and maintenance runs. Historical backups follow the existing backup rotation. No immediate deletion from offline backups is implied.
