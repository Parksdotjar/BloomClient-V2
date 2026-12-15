# Phase 1 - Private launcher reports backend

December 13, 2026 | Implemented and locally verified | Live admin identity pending | [Feedback roadmap](launcher-feedback.md)

**Exit goal** - A signed-in tester submits a text report, retries after a lost response and receives the same receipt. An authorized reviewer can find the report after a server restart, update it and inspect the change history. Another launcher account cannot read it.

Phase 2 owns the title-bar dropdown. Phase 3 owns the dedicated Reports tab. Defer uploads, logs, action history, public status, notifications, duplicate grouping and analytics. Do not collect data on navigation. Do not expose a live endpoint during local development.

## 1. Confirm identity and boundaries first

- [x] Trace the actual launcher sign-in paths. Reuse the verified launcher bearer session in [social/api.mjs](../backend/social/api.mjs) for intake. Resolve the stable account ID server-side. Check expiry, revocation and pending deletion again before committing. Reject game-only grants and caller-supplied account IDs. Confirm which sign-ins can obtain this session. For unsupported or offline sessions, Phase 2 offers Copy report.
- [ ] Confirm the admin app's session issuer and reviewer identity with Parks before connecting it. Require explicit server-side reports.read and reports.manage permissions. Manage requires read. Start with owner-only grants. A role label, cosmetic access or possession of a report ID grants nothing. Default to deny when no authority is configured. Use injected test identities locally.
- [x] Exercise synthetic launcher and reviewer sessions in HTTP tests before building UI. Document which authenticated accounts can report a sign-in failure. Anonymous submission remains a separate decision.

## 2. Add the smallest durable store

- [x] Create backend/reports/ with validation, store, controller and focused tests. Follow the [statistics store](../backend/statistics/store.mjs) structure, with independent tables and no dependency on playtime consent. Use the social service's SQLite connection and an additive, transactional schema migration. Test first install, repeat startup and upgrade with existing data.
- [x] reports stores a random receipt UUID, reporter account ID, client request UUID, normalized payload digest, validated submission fields, server timestamps, status, priority, optional assignee, optional fix build and revision. Unique key on account plus request UUID. Index status plus creation time and ID for stable pagination. Keep separate indexes only where measured.
- [x] report_events stores report ID, event ID, server timestamp, reviewer ID when applicable, change type, changed values and optional private note. Cascade deletion from reports. Create the initial New event with the report. Update state and append history in one transaction. No second copy of the description in history.
- [x] Integrate with both [account deletion](../backend/auth/auth.mjs) and [purge coordination](../backend/server.mjs). Remove submissions, notes and retry records on reporter deletion. Clear assignment and reviewer references on reviewer deletion. Test retries and interrupted deletion. Proposed retention is 90 days after closure, with open cases reviewed at 180 days. Decide backup expiry before enabling real intake.

## 3. Implement the HTTP contract

Mount the reports handler before the GET-only fallback in [server.mjs](../backend/server.mjs). Honor the existing optional /minecraft prefix. Use no-store JSON responses. Keep the capability off until storage and both authorities are ready. Avoid altering unrelated service availability.

| Method and route | Caller | Result |
| --- | --- | --- |
| POST /v1/reports | Launcher | 201 with reportId and receivedAt after commit. Identical replay returns 200 with the original receipt. Changed payload under the same key returns 409. |
| GET /v1/admin/reports | Read | Newest first, 25 per page, maximum 50. Opaque cursor, filters for status, category, build and priority, exact receipt lookup. Summaries only. |
| GET /v1/admin/reports/{id} | Read | Full submission, triage fields, revision and paginated private history. |
| PATCH /v1/admin/reports/{id} | Manage | Allowlisted triage fields and optional private note. Require expected revision. Return 409 on stale edits. Never mutate the original submission. |

Example request body for POST /v1/reports

~~~json
{
  "requestId": "b18df8eb-c803-4abd-aac0-bdb1b714c7f7",
  "category": "bug",
  "area": "instances.mods",
  "action": "back_to_installed",
  "description": "The installed list went blank for a second when I came back.",
  "frequency": "sometimes",
  "clientVersion": "0.0.0-test",
  "platform": "windows"
}
~~~

- [x] Require requestId, category and trimmed description (1-2,000 characters). Accept bug, performance, visual, suggestion or other. Optional steps and expected result each allow 1,000 characters. Frequency accepts once, sometimes or always. Use known area, action and platform codes and bounded version strings for launcher, game and loader. Treat metadata as unverified. Reject unknown fields, nested diagnostics and attachments.
- [x] Start New with no assigned priority. Allow Investigating, Planned, In progress, Fixed, Verified and Closed. Require a fix build for Fixed and Verified, verification after Fixed, and a reason for closure or reopening. Only reviewers set priority and assignment. Verify assignees have review access.
- [x] Protect against simultaneous retries using the unique constraint inside the transaction. Replays do not create another event or consume the new-report quota. Do not give launcher users a read endpoint in this phase.

## 4. Bound resource use and protect privacy

- [x] Proposed limits for a single server are 24 KiB per JSON body enforced while streaming, 5 new reports per account per 10 minutes, 30 intake attempts per IP per minute and a global intake ceiling of 300 attempts per minute. Reuse [client-ip.mjs](../backend/client-ip.mjs) for bounded attempt counters. Enforce account quotas from committed records. Apply a separate admin request budget.
- [x] Reject malformed data (400), missing session (401), insufficient scope (403), missing record after authorization (404), oversized body (413), unsupported media (415), excess requests (429 with Retry-After) and unavailable storage (503). Return stable error codes. Do not echo raw exceptions.
- [x] Do not attach raw IPs, headers, tokens or automatic logs. Free text is private and can include user-entered sensitive data. Keep descriptions, notes and identity out of operational logs. Treat free text as private and render it as plain text. Use bound SQL parameters. Warn users before submission to omit sensitive information.

## 5. Verification and handoff

- [x] Test missing, expired, revoked, game-only and wrong-scope sessions, role revocation, forged identity, account switching and deletion races. Verify that a read-only reviewer cannot write and a player cannot enumerate receipts.
- [x] Test malformed and oversized streamed requests, Unicode limits, burst limits, concurrent retries, stale edits, transaction rollback, restart, stable pagination, expiry and deletion. Verify that a disabled service leaves other routes functional.
- [x] Run a local end-to-end HTTP test with temporary SQLite data and synthetic identities. Verify exactly one receipt and one creation event after a retry. Test both URL prefixes. Record fixture evidence separately from actual admin app authentication.
- [x] Register reports tests in [backend/package.json](../backend/package.json). From backend, run node --test reports/*.test.mjs and npm test. Review the task diff, document migration, configuration, recovery and disablement, and save a sanitized API example for Phases 2 and 3. No deployment or production data changes.

## Local result - December 13, 2026

[Backend setup and recovery](../backend/reports/README.md) and [HTTP coverage](../backend/reports/http.test.mjs) document the implemented contract. The reports capability defaults off. Access uses a social bearer and explicit report_grants rows in social.sqlite. No grant was created outside temporary test databases.

Windows, Node 24.21.0. The focused node --test reports/*.test.mjs run passed 8/8. The backend npm test run passed 152/152. node --check server.mjs passed. A dropped HTTP response followed by restart and retry produced one stored report, one creation event and the same receipt ID. Both native sign-in paths were traced in source. Fixtures used synthetic bearer sessions and the real social handler with disposable SQLite. Production identity providers, the admin app and the Docker image were not exercised.

Next local task is Phase 2. Build the launcher dropdown against the capability and receipt contract. Before live activation confirm admin session isolation, reviewer identity and backup expiry with Parks. A granted identity currently has reviewer access from every valid launcher session for that identity. Keep intake off until those decisions are verified.