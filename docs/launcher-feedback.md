# Delight Client feedback and responsiveness

## Current submission flow · December 14, 2026

The three steps are Report, Optional details and Review. After five seconds, Submit report confirms the written report and any screenshot chosen on Review. Reports are linked to the signed-in account. Share diagnostics is independent and off by default. Editing, reopening or retrying clears it. Without opt-in both the launcher and native transport omit OS, client and game versions, loader, theme, performance mode, recent pages and log counts. The preview can show the exact optional fields before opt-in. Opening the diagnostics disclosure or opting in builds a local preview of the CPU model, launcher GPU, rounded memory and OS version. Reports opened from an instance can also show Java major from its configured or cached runtime manifest and a count of mod JARs. Omit unavailable values. Never upload instance IDs, paths, file names or unselected diagnostics. See [the backend contract](../backend/reports/README.md) for limits and retention.


On Review, choose, paste or drop one screenshot. Click it and drag a selection to crop or black out pixels. Each applied edit replaces both the preview and compressed payload. Submission is disabled during editing. Replacing or editing the image clears diagnostics consent and restarts the five-second review. Only the latest image goes into the report.

The success screen copies the first eight characters of the report UUID for inbox search. Retries of a retained draft keep the same request ID when only diagnostics change. If the original was accepted the first copy stays intact. A lost receipt is recovered without replacing the original. Editing the written report or image creates a new submission. These safeguards apply to the retained draft, not a newly composed report after a restart.

## My reports · December 14, 2026

Settings → Accounts owns My reports. The title-bar form stays focused on new submissions. Open View reports for the active account, or follow the notification bell to New fixes. The launcher checks for verified fixes after sign-in, while visible every five minutes, when the window becomes visible again and when opening notifications. Only a count and latest timestamp are used for alerts. No private history is persisted in device-wide notification storage.

A submitted build is still awaiting verification. Once verified, It worked records confirmation while Still happening requires confirmation to reopen for investigation. Mark as read dismisses the alert without reporting a result. Remove attachments removes the screenshot and log summary together. Delete report removes the whole report from the live service. Both require a separate confirmation. See the backend contract for retention and backups.

December 13, 2026 · Launcher proposal · Start with reporting

Use this page to track what feels rough, which interaction to improve next and how to verify the change. Keep confirmed engineering findings in [BUGS.md](../BUGS.md). Keep private submissions out of Git.

## 1. Let people report the moment they noticed

Place **Report a bug** in the top-right title bar, after the optional Expand sidebar control and immediately before a short vertical divider and Minimize. Keep Maximize and Close unchanged. Center the feedback bubble in a circle using the compact Dynamic Island height, background and contrasting ink. Keep its tooltip and accessible label. Match the existing 44 px button width and center the 1 px divider between the icons with equal gaps on both sides. Keep it outside the drag region and the window control group.

Expand the form downward from the button, aligned to its right edge. Keep the launcher visible and interactive outside the panel. Animate a short reveal and fade, reverse on dismissal and honor reduced motion. Constrain the panel to the window with internal scrolling when necessary. Reuse the same trigger to close it. No extra navigation, sidebar button or intermediate menu.

### Example after returning from the catalog

| Control | What the player sees |
| --- | --- |
| Type | Bug (default) · Feels slow or awkward · Suggestion |
| Where | Instances / Mods / Back to installed · Change |
| What happened? | “The arrow flipped right away but the list went blank for a second.” |
| How often? | Once · Sometimes · Every time |
| Actions | Cancel · Submit report |

With Bug selected, only the description needs typing. Offer optional steps and expected result for bugs. For rough interactions ask **What felt off?** with choices for late response, jump or flicker, lost position, unclear action and Other. For suggestions ask **What were you trying to do?** Skip ratings and automatic surveys.

Prefill an editable page and section. Keep only the latest relevant action in memory as an allowlisted label, clear it on unrelated navigation and omit it when uncertain. Show the launcher version and platform before sending. Never collect typed search text, instance names, paths, chat, account details, raw logs or automatic screenshots. Start text-only. Treat attachments as a separate opt-in feature with preview and removal.

Preserve filters, scroll and selection. Focus the description on open. Escape returns focus to the trigger. Clicking outside closes the panel without stealing focus from the clicked control. Preserve unsent text in memory for the same session and account until sent or discarded. Clear it on account change. On failure keep the draft and offer Retry and Copy report. Show a receipt ID only after storage succeeds.

### Admin app - Reports

Give **Reports** its own full tab in the admin app. Open to New, newest first. Show the report ID, short description, area, version, time and status in a searchable list. Filter by type, status and build. Selecting a row opens the full submission beside the list with controls for priority, assignment, duplicate linking, internal notes and status. Preserve the filters and selection while reviewing. Show loading, empty and failed states separately.

A successful submission appears in New with the same ID shown to the player. Verify with an authorized reviewer after refresh and confirm ordinary launcher accounts cannot read the queue or edit reports.

Use a private Delight backend inbox. Keep free text restricted to authorized reviewers. Validate category, length and context on the server, limit submissions and use a request ID to make retries safe. Require sign-in for submission. Confirm live reviewer access and backup expiry before activation. Keep Copy report available offline.

Group reports by area, action and build. Link duplicates to a single issue while retaining frequency and affected versions. Prioritize blocked tasks and repeatable regressions, then recurring friction. Track **New, Investigating, Planned, In progress, Fixed, Verified and Closed**. Record the reproduction steps, owner, fix build and verification result. Route suggestions to a separate list. Link only sanitized, confirmed issues to the engineering ledger.

First end-to-end check: report a Mods transition, simulate a lost response, retry, verify one private record and one matching receipt, then close and confirm the same list position. Check keyboard navigation, small windows, signed-out behavior and account changes.

### Phase 2 implementation - December 13, 2026

[ReportButton](../src/components/ReportButton.tsx) owns the trigger and dismissal. [ReportPanel](../src/components/ReportPanel.tsx) mounts on first use. Phase 8 bundles its code with the launcher. The panel is account-keyed. Escape, outside click and navigation retain an unsent draft. Explicit discard, account changes and acknowledged success clear it. Never persist the text in browser storage. The title bar measures the additional control and divider together. While open, the form must remain above the Home instance picker for both painting and pointer input.

The launcher offers Bug, Performance, Visual issue, Suggestion and Other. Location uses an editable allowlisted area. The Mods page can additionally supply Add mods or Back to installed. Users can remove that action. The latest action is scoped to the current page. No screenshot, custom instance name, search query, logs or interaction trail is attached automatically.

The [native command](../src-tauri/src/social/reports.rs) uses the active player's social credentials and a fixed service origin. Opening checks capability without transmitting draft content. Only Submit report sends a POST. Retry checks availability and requires another explicit submission. An unchanged retry reuses the same request UUID. A valid service receipt is required before success. Signed-out and unavailable states offer Copy report. Keep the backend disabled until the reviewer identity and retention arrangements in the [backend notes](../backend/reports/README.md) are verified.

The [renderer test](../tests/launcher-reports-ui.mjs) runs against a Vite production preview with synthetic native responses. It covers spacing, light and OLED themes, reduced motion, keyboard focus, outside dismissal, small windows, copying, retries, receipt display, disabled service, account switching and the Mods return path. It validates the serialized draft with the backend validator. The test uses CLIENT_TEST_DIST for an isolated build and PLAYWRIGHT_MODULE and CHROME_PATH for the local browser tools. Live submission and a packaged WebView session remain unverified.

Separate observation during the Home fixture at 1060 by 670: the Home instance picker can also intercept the existing Switch account flyout. Account isolation was tested by switching from Instances. Phase 6 reproduced and fixed this overlap.

### Phase 3 - December 13, 2026

The [Delight Admin patch](DelightAdmin-Reports.patch) adds the inbox, filters, detail, priority, status, self-assignment, duplicate links, notes, history, integration hook and browser test. See the [owner authorization contract](../backend/reports/README.md). The separate Admin checkout denied writes. No production grant, deployment or account changes were made.

The local verification build overlaid only the proposed files on the existing Admin sources. TypeScript and Vite passed. The browser test used the actual content authorization logic, synthetic website sessions and disposable SQLite over loopback. It covered a successful edit, search, conflicting updates, read-only and denied access, and a narrow viewport. All 153 backend tests passed. The integration script was tested twice against disposable server source. No packaged Windows or real owner session test was run.

### Phase 3 local verification - December 13, 2026

Applied the patch once without staging in C:\Users\urloc\OneDrive\Desktop\DelightAdmin after git apply --check --no-index passed. The checkout now owns the implementation and expanded tests/reports-ui.mjs. The patch is a historical handoff. Do not reapply it.

Admin npm run build and cargo check --locked --manifest-path src-tauri/Cargo.toml passed. Running scripts/integrate-backend.mjs twice on a disposable backend copy produced one owner hook before the content handler and identical server source. The Client build, launcher renderer test and all 153 backend tests passed.

Run node tests/reports-ui.mjs in Admin after building. Set CLIENT_BACKEND to C:\DelightClient\backend, CONTENT_API to C:\DelightWebsite\server\content\api.mjs, ADMIN_DIST to Admin's dist, PLAYWRIGHT_MODULE to Playwright's index.mjs path or file URL, and CHROME_PATH to Chrome. Use a project-local TEMP and TMP. The test uses only loopback, synthetic identities and disposable SQLite. It submits through HTTP, drops a receipt after storage and verifies one matching inbox record on retry. It checks player denial, native session exchange and owner detail, browser triage, conflict recovery, duplicate links, narrow layout, read-only and denied sessions and disabled reporting. The launcher renderer uses synthetic native responses separately.

Keep production reporting disabled. Packaged WebView2 and live owner verification remain open. Confirm reviewer identity, bearer scope, retention and backup expiry before any separately authorized activation.

### Phase 4 - December 13, 2026

[Local baseline and reproduction](launcher-feedback-phase-4.md) covers 80 renderer measurements. The baseline reproduced installed state loss and missed focus on animated reopen. Phase 5 resolved both in the [bug ledger](../BUGS.md). Production reporting remains disabled.

### Phase 5 - December 13, 2026

Fixed BLOOM-048 and BLOOM-049 locally. Back restores the installed query, page, revealed rows and scroll before paint. A new installed search resets pagination. The feedback panel becomes visible immediately for layout focus and delays hiding only on close. No timer moves focus later.

The [matched benchmark](../tests/launcher-feedback-baseline.mjs) repeated all 80 observations on the [Phase 4 setup](launcher-feedback-phase-4.md) with local v1.3.8 entry index-CCRpgFOk.js. All 16 measured returns kept 160 px, all seven keyboard reversals retained search and all seven extra page-two checks kept the same row and 540 px offset after changing catalog search. All six warm animated opens focused the draft, up from zero. Escape returned focus to the trigger. The delayed catalog took 708 ms with no row-less samples.

| Normal motion | Cold cue / usable ms | Warm cue / usable ms | Cold / warm gaps over 25 ms |
| --- | --- | --- | --- |
| Add mods | 24 / 90 | 24 / 74 | 1 / 0 |
| Back | 19 / 70 | 15 / 65 | 3 / 0 |
| Instance settings | 21 / 21 | 7 / 7 | 1 / 0 |
| Mods | 10 / 10 | 9 / 9 | 0 / 0 |
| Report | 6 / 324 | 13 / 13 | 1 / 0 |

These are correctness fixes. Warm report usability moved from 7 to 13 ms and cold Back from 64 to 70 ms in this small sample. Cold Settings still showed a 158 ms callback gap. Reduced motion, animations off and Ultra each had two initial Add samples without visible rows, as before. No native frame or packaged WebView2 measurements. Reporting remains disabled in production.

### Phase 6 - December 13, 2026

The [navigation test](../tests/launcher-navigation-ui.mjs) reproduced two issues on the Phase 5 renderer. Returning to Instances selected the first entry regardless of the current selection. The closed Home picker drew above both account choices at 1060 × 670. The launcher now uses the existing selected instance fallback and raises the picker only while expanded. There is no new persisted state. Production reporting stays disabled.

The same Windows machine and browser as [Phase 4](launcher-feedback-phase-4.md) ran local v1.3.8 builds index-CCRpgFOk.js and index-B88tznTe.js. Each used two synthetic Fabric instances with 25 mods each, blocked external requests and 500 ms settling on Home. At 1280 × 800, the first animation callback with the selected navigation state also had a hit-tested destination control in each measured route. Numbers below are click-to-callback milliseconds, one first pass and two repeats in normal motion. Settings measures Appearance → Background after opening Settings.

| Route | Before first | After first | Before repeats | After repeats |
| --- | ---: | ---: | --- | --- |
| Home → Instances | 41 | 41 | 7, 8 | 8, 8 |
| Instances → Downloads | 7 | 8 | 3, 3 | 3, 3 |
| Downloads → Home | 4 | 4 | 3, 3 | 3, 3 |
| Settings → Background | 7 | 8 | 6, 6 | 5, 6 |

The repeated run included reduced motion in Light, animations off and Ultra. All four modes restored Summit after returning from Home, where all previously returned to Meadow. Holding the second inventory response until after Downloads and Home confirmed Home retained keyboard focus and selection. Each instance was read once. A fresh failed load recovered with one retry. The title bar, main navigation and report trigger kept their measured bounds on Instances and Downloads. No empty main text samples appeared during timed routes. At 1060 × 670 each account row passed three pointer probes instead of one, and selecting the synthetic account left the picker closed. Report and picker opening and Escape were checked independently.

The largest normal first-Instances callback interval was 180 ms before and 170 ms after within 300 ms of dispatch. It occurred after the initial response, with immediate fixture data. No comparable gap appeared on repeats. This is a follow-up for profiling, not a measured speedup. Display frames, native WebView2 and retained memory remain unmeasured. Local captures are in .work/reports-phase6 as before/after-return.png and before/after-flyout.png. Set NAV_CAPTURE to an existing output directory, CLIENT_TEST_DIST to the build, PLAYWRIGHT_MODULE and CHROME_PATH as in Phase 4 and run node tests/launcher-navigation-ui.mjs. PHASE6_BEFORE=1 records the original failures for comparison only.

Typecheck, build, locked Rust check, navigation, launcher reports, Pixel Play and performance routes passed. Two assertions failed on both original and updated builds. Pixel Play now checks the active theme colors after actual theme initialization. Signed-out Locker checks its sign-in state without requiring a skin renderer. No deployment or account changes.

### Phase 7 - December 13, 2026

A cold Home → Instances visit showed a pause after the first usable row. In one trace, Chrome dispatched the click in 40 ms, then spent 53 and 120 ms on two GPU-process raster tasks. Normal motion, animations off and reduced motion all reproduced the pause in fresh browser processes. Cancelling the page fade or removing the bottom mask did not resolve it. A diagnostic software-raster run had a 40 ms maximum gap. No browser or product GPU settings were changed permanently.

Replacing the rounded CSS dashes with a single SVG stroke brought a diagnostic run to 119 ms. Removing the enabled switch gradient as well brought another to 68 ms. [ContentToolbar](../src/components/ContentToolbar.tsx) now uses a noninteractive SVG rectangle sized by CSS, with the existing neutral-to-red transition and right anchor. [Installed Mods switches](../src/components/toggle-feedback.css) use the same accent without the gradient. Their thumb, rim and focus behavior are unchanged. No preloading, delayed navigation or additional animation loop.

| Measurement in ms | Phase 6 | Phase 7 |
| --- | ---: | ---: |
| Median largest interval on first entry | 176 | 68 |
| First-entry maximum intervals, in run order | 177, 176, 174, 180, 175 | 68, 64, 62, 70, 75 |
| Median first selection cue and hit-tested row | 40 | 40 |
| Median return to usable row | 9 | 9 |
| Animations off, one first-entry maximum | 173 | 73 |
| Light with reduced motion, one first-entry maximum | 157 | 118 |
| Ultra, one first-entry maximum | 140 | 42 |

**Reproduction.** Windows, i5-13450HX, 15.7 GiB usable RAM, RTX 5050 Laptop GPU, driver 32.0.16.2101, ANGLE D3D11, headless Chrome 158.0.8127.108, 1280 × 800, local v1.3.8 builds index-B88tznTe.js and index-x7FIFIgT.js. Run [launcher-navigation-ui.mjs](../tests/launcher-navigation-ui.mjs) with PROFILE_INSTANCES=1 and the Phase 6 dist and browser variables. Alternate the two builds in separate Chrome processes for five normal OLED pairs, then one pair each with NAV_MODE off, reduced and ultra. The fixture uses two instances, 25 synthetic mods and 500 ms settling on Home before each of two visits. Each sample reports destination, cue, usable row, largest callback interval including the initial click and blank text count over 300 ms. Separate browser contexts can share GPU caches, which explains why the earlier single-browser motion checks could miss the gap.

All 16 processes used the same GPU, retained shell bounds and made one inventory request across two visits. No empty main text samples. The 61% improvement concerns callback spacing. Display frame drops, memory, packaged WebView2 and integrated graphics remain unmeasured. Next verify the remaining gap on native hardware, particularly Light with reduced motion. Captures and paired results are local under .work/reports-phase7. Typecheck, production renderer build, locked Rust check, catalog drawer and navigation tests passed. Reporting stays disabled in production.

### Phase 8 - December 13, 2026

The downloaded interaction handoff predates the local evidence. [Phase 1](launcher-feedback-phase-1.md) established the private API. Phases 2 and 3 added the launcher form and Admin inbox. [Phase 4](launcher-feedback-phase-4.md) measured the reference flow. Phase 5 restored Mods state and feedback focus. Phase 6 covered rapid primary navigation, Settings and the Home overlap. Phase 7 reduced first-Instances raster cost. The attachment supplied no numbered Phase 8. This pass followed up the WebView2 gap and the repeatable first-open report delay from Phase 4. The attached copy was left unchanged.

**Implementation.** [ReportButton](../src/components/ReportButton.tsx) imports the small form with the launcher entry. Mounting and the availability check still begin only on explicit open. The first open no longer swaps an Opening report placeholder for a second layout. The account key, draft lifetime, opt-in submission and disabled-service copy path are unchanged. Entry size went from 946.64 to 954.19 kB, or 289.06 to 291.57 kB gzip. No production reporting changes.

**Matched WebView2 measurements.** Windows, i5-13450HX, 15.7 GiB usable RAM, WebView2 158.0.4370.61, ANGLE D3D11 on NVIDIA RTX 5050 Laptop GPU, driver 32.0.16.2101. Separate disposable WinForms WebView2 hosts loaded local v1.3.8 production renderer builds index-x7FIFIgT.js and index-Dpd3T96o.js over loopback. The [navigation fixture](../tests/launcher-navigation-ui.mjs) used 1280 × 800, two synthetic Fabric instances, 25 mods, a 500 ms settle on Home, two Instances visits, then two report opens with Escape. All native operations were synthetic. Times are animation callbacks from click dispatch. Usability requires the description field to be visible, hit-tested and focused. The original cue was only the placeholder. There were no empty main-text samples, changes to the three measured shell bounds, repeated inventory fetches or submissions. The service fixture received one capability check per open.

| WebView2 observation in ms | Phase 7 | Phase 8 |
| --- | ---: | ---: |
| OLED first report cue, median | 10 | 24 |
| OLED first usable report field, three runs | 318, 324, 319 | 24, 24, 24 |
| OLED warm usable field, median | 12 | 14 |
| Light with reduced motion, first usable field | 316 | 22 |
| Animations off, first usable field | 316 | 22 |
| Ultra, first usable field | 317 | 24 |
| OLED first Instances maximum callback interval, median | 67 | 70 |
| Light with reduced motion, first Instances maximum interval | 120 | 130 |

The first usable field improved by 295 ms at the median. Cold Instances still has a gap. The non-default modes each have one pair and Light and reduced motion varied together. Test Light and motion independently next. A process-local low-power preference still selected NVIDIA. Integrated GPU, packaged Tauri, actual display frame times, retained memory and live submissions remain unverified.

**Checks.** The [report regression](../tests/launcher-reports-ui.mjs) failed on Phase 7 and passed here. It requires first-frame focus even with a held check, exercises rapid keyboard dismissal and reopen, and releases an outdated check after the current one. Navigation, report retry and account switching, signed-out copy, performance routes, catalog drawer, TypeScript, Vite and locked Rust checks passed. Use PROFILE_INSTANCES=1 and PROFILE_REPORT=1 with the Phase 7 runner. The local WebView2 adapter and profile log are in .work/reports-phase8 with LocalView.cs, wv.mjs and webview.log. Separate screenshots before.png and after.png were requested at 126 and 146 ms after click respectively. The first host required its safety timeout after page close, so subsequent runs terminate only the owned host.

## 2. Make navigation feel immediate

Start the next launcher pass with the [interaction polish handoff](launcher-polish-handoff.md).

Use **Add mods ↔ Back to installed** as the reference. The button keeps its right edge, expands or contracts, swaps fading labels and turns its icon. The drawer and rows move together once ready. The user gets immediate acknowledgment while useful content stays visible. Preserve the December 6 first-open fix in [UI history](../UI_CHANGE_HISTORY.md).

| Surface to review | Desired behavior |
| --- | --- |
| Home, Instances, Downloads, Locker, Portal, Alula, Screenshots and Settings | Select immediately. Keep the frame still and briefly fade only changed content. |
| Instance tabs and Settings sections | Move the selection cue directly to the chosen tab. Preserve relevant scroll and filters on Back. |
| Planner or workspace panel | Confirm which surface is meant. Open from its control, reverse on close and restore focus without a second layout jump. |
| Catalog, detail panels and nested Back actions | Keep the initiating control anchored. Reverse direction on return. Retain the last useful view during loading. |
| Friends, account, partner and Studio panels | Keep cached content stable. Fade only changed values after refresh. |
| Dialogs and quick actions | Acknowledge the press immediately. Show pending state for slow work and confirmation only on success. |

Reuse [launcher motion rules](../DESIGN_RULES.md) and [approved patterns](../GOOD_DESIGNS.md). Never delay input or fetching for animation. Rapid switches end at the last chosen destination. Outgoing content cannot accept clicks or focus. Respect Reduce motion, animations off and Ultra. Avoid full-page animation loops and hidden rendering work.

## Review queue

[Phase 1 implementation plan](launcher-feedback-phase-1.md) covers storage, permissions, API routes and acceptance tests.

| Order | Work | Status |
| --- | --- | --- |
| 1 | Build the private reports API, then the launcher form and admin tab | Phase 3 verified locally in Admin. Production disabled |
| 2 | Establish cold and warm baselines for Add mods, tab changes and panel opening | [Phase 4 local baseline](launcher-feedback-phase-4.md) complete. Native measurements pending |
| 3 | Rank reported interactions, improve one flow at a time and compare with baseline | Phase 8 verified first report open in WebView2. Next separate Light theme and motion effects on cold Instances |

For each change record the route, action, build, hardware, motion setting, cold or warm state, time to first visible response and time to usable content. Check rapid reversal, slow loading, keyboard focus and reduced motion. Record dropped frames, blank frames and lost state separately. A smoother fade can still hide a slower interaction.

Implementation starting points are [launcher state](../src/main.tsx), [DesktopTitleBar](../src/components/DesktopTitleBar.tsx) and [window control sizing](../src/components/desktop-redesign.css). Update this plan as decisions are made.
