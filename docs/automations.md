# Local automations

Private preview on v1.4.0 (6ace61f), 16 December 2026. Phase 0–7 implementation and verification notes.

## Entry and interaction

Settings → Integrations → Automations opens an account-specific workspace. The Partner Studio confirmation component has independent per-player remember keys. Remembering only bypasses the window prompt. The picker mirrors the visible launcher library on the current device and refreshes on window focus. The world Back up shortcut preselects a manual checkpoint. Switching players tears down stale windows. A frameless native window places drag space and window controls inside the routine list and editor action rows.

New starts with a single editable trigger. The gallery has been retired. Saved routines and direct world backups remain available. Ctrl+Space (Settings → Shortcuts), right click or Add node opens a focused compact search. Use arrows and Enter or expand a colored category. One focus border belongs to the entire search field. A trigger choice replaces the root. Drag a header to move, drag sockets to connect, double-click a wire to unlink or use the output button to disconnect or add an attached step. Drop either end of a connection on blank canvas to open the focused picker. New steps use the default input or Then/Yes output. On a connected socket, insertion preserves the downstream path. Escape cancels without changing the graph. Block dropdowns stay within their category. MovingGraph owns transient node measurements and drag positions, and the rule receives the final position on release. The intersection grid scales and fades from the center once, follows the viewport and respects reduced motion. The minimap hides at narrow sizes.

## Phase 4 · Logic

Connect outputs A and B first. Random chooses uniformly from connected outputs. Weighted random divides each positive weight by the total connected weight. For a four-way split try 40, 30, 20 and 10. Cycle advances through up to four outputs. Toggle alternates A and B. Positions persist for saved runs by routine and block, including Run now on an unchanged saved routine. Saving an edit resets its positions. Drafts have no durable cursor.

Parallel uses cooperative scheduling. Each branch keeps its own previous result and update count. A Delay yields to sibling steps until its wake time. File operations, native calls and UI effects share the existing serialized worker. A long operation can postpone another routine. Delay accepts 1–60 seconds, with 60 seconds total per graph. Cancellation and account changes stop pending work. Branch sockets route flow and do not double as failure paths. Each ordinary action retains On error.

Compose text → Save variable stores up to 512 characters under a short alphanumeric or underscore name. Read variable supplies the saved text as {result}. The limit is 128 names per local account. These are plain local values and activity may contain their contents. Keep credentials out of them. Parallel branches share saved values, so avoid relying on an ordering between branches.

Run automation pins an enabled manual routine by ID and revision. Changes require reselection. Child calls, file-writing backups and archives, launches, radial menus and delays are excluded from child routines. Parent and child steps count toward a 96-step budget. The child receives the calling result, has its own receipt and returns its name on success. Review and execution resolve the same revision. The existing 24-node limit applies separately to each tree.

Dry run follows an illustrative random route, previews the current cycle position, follows A for a radial menu and visits parallel paths in port order. A linked routine is identified by name. The child does not run. Simulated delay is immediate and dry-run variables are discarded. Real scheduling can produce a different interleaving.

## Phase 5 · Personalization

- Launcher keybind → Radial menu presents two to four choices in the main launcher. Click a choice or press its number. Escape or inactivity dismisses it. Use a keybind or manual trigger.
- Sunrise or sunset takes signed decimal latitude and longitude. West and south are negative. Solar events are approximate, calculated offline and checked while Delight runs. There is no catch-up after the event minute. Polar days can lack the selected event.
- Play custom sound accepts a local clip up to 8 MB and 30 seconds. Set volume per node. The host media policy may require a launcher interaction before playback.
- Shuffle wallpaper folder can use a linked directory when the host supports directory handles. It reads current PNG, JPEG and WebP files in the selected directory, up to 256 supported pictures within the first 2,000 entries. Reconnect if permission expires. Copy folder imports a snapshot up to 256 MB and 256 pictures. Neither mode accepts arbitrary paths from the graph. Media belongs to the local account. Removing shared media may break other routines referencing it.
- Match instance icon uses a connected Instance and samples a dominant color from a local PNG, JPEG or WebP icon. Remember appearance replaces one private return snapshot. Restore appearance applies it. Pair Minecraft starts → Remember appearance → Theme with Any game exit → Restore appearance on the same instance.
- Show widget writes text or {result} into one of four persistent Home slots. Update the same slot to replace it. Dismiss on Home or use Remove widget.

## Saved launcher themes

In Settings → Appearance → Saved themes, use Save current theme. A named snapshot includes both color palettes, accent, font, icons, size, spacing, motion, snowfall, Now Playing visibility, Home layout, sidebar choice, background controls and copies of active artwork with crop information. Existing partial presets are labeled Legacy. Apply one, adjust the remaining settings and save under a new name to use it in a routine.

Add Theme from Appearance. Connect Launcher keybind → Theme or Minecraft starts → Theme. Choose the instance on the trigger and the saved look on Theme. Changes persist after the game closes. To switch back, use Any game exit for that instance with another Theme action. Set color mode continues to change only Dark, Light or System.

Themes live in the existing local images database under an account namespace. The active launcher appearance is a device preference. Only visual settings are copied. The performance mode, shortcuts, account, Java options and instance settings are independent. A single IndexedDB transaction saves metadata and active artwork. Switching writes active pictures together and applies the allowlisted settings through the same launcher code from either entry point. The graph holds an opaque ID. Removing a theme keeps the current appearance and breaks links to the removed ID, even if the same name is reused. Dry runs check availability and display the name without applying the theme.

## Creative routines

Launcher timer → Change background image (Next) → Match accent to wallpaper (Dominant) makes a local slideshow. Launcher keybind → Change background image (Image 2) jumps to one picture. The eight numbered slots belong to the current account on this device. Pick several files from one slot to fill it and then the remaining empty slots in numerical order. Replacing or removing a picture affects every routine using that slot immediately. PNG, WebP and JPEG files are capped at 32 MB and 32 megapixels each. Album files and thumbnails stay in IndexedDB. Only slot labels and modes enter the graph. The applied wallpaper is copied into the launcher's ordinary device-wide wallpaper setting. Removing an album entry leaves the current wallpaper in place.

Next, Previous and Shuffle need at least two populated slots and skip empty ones. Shuffle avoids the last automated selection. Match accent reads the saved wallpaper after writes complete. Other Appearance actions cycle a palette, toggle snowfall or Now Playing, select a sidebar, change character motion, switch Home layouts, and control wallpaper blur, dimming and framing. Existing performance and visibility settings still apply. Dry run describes the requested modes without applying changes.

Launcher timer uses 1–1440 minutes while Delight is running for that player. Active routines sharing an interval share its clock. The launcher checks every 15 seconds, skips missed repeats on resume and resets when the last subscription goes away. The game timer still counts play minutes separately.

## Direct play and instance tools

Connect a World or Server output to Play on Instance, the Instance output to Launch Minecraft, and Launcher keybind to Active on Launch Minecraft. Run manually also works. Direct play accepts one launch per routine. Select saved worlds and servers from that instance, including saved Portal bookmarks. Review and execution recheck the selected instance and destination. A moved world or changed address may require a new selection. The main window claims a one-use ticket and requests the normal Quick Play path. Success means a launch request was accepted. It does not confirm that the world loaded or that a server accepted the player.

The 25 additional tools are grouped by role.

- Actions — Open settings section, Open download queue or history, Open Portal section, Set launcher theme, Browse mods for instance.
- Conditions — Minecraft is running, Launcher is idle, Update count at least, Has saved servers, Enabled mod filename contains, World name contains, Screenshot count at least, Backup count at least, Has a crash report, Screenshot within minutes.
- Local data — List saved servers, Latest screenshot name, Latest crash report name, List disabled mods, Count enabled mods, Count saved worlds, Count instance backups, Last backup age, Measure mods folder, Measure screenshot storage.

## Ownership and contracts

- src/main.tsx owns launcher navigation, preferences and local notifications. src/automations.tsx is an independent Vite entry. AutomationCanvas and automation-catalog describe authoring. No editor code runs in the Minecraft process.
- src-tauri/src/automations/window.rs creates a fixed local page. social/partner.rs restricts this window to its automation request and its own window controls. The event capability allows listening and unlistening. The launcher alone opens the editor. No website, credential or new server is required for local operations.
- lib.rs observes process spawn, first renderer or sound signal, elapsed minutes, and exit after releasing launch state. Ready is a startup signal. Exit covers the tracked process, never a guess at the last world. Explicit cancellation, pre-spawn failures, external sessions, offline schedules and in-world events are unsupported.
- launcher_connection supplies shared setup recommendations and managed-instance inspection. MCP policy, device and player binding, setup, instance management, inventory and read operations retain the existing pairing and approval path. Local setup uses a 240 FPS cap. Existing mod maintenance stays in its own launcher service. No inherited MCP, Alula or plugin permissions.
- graph.rs validates one trigger and up to 23 descendants, no loops, joins or unconnected blocks. actions.rs implements conditions and actions. Conditions take Yes or No. Failed actions can follow On error and retain failed status. Dry run evaluates allowed reads with simulated minutes and current state. The main button assumes success. Choose Failed dry run from its arrow to follow the first reachable On error connection. Without an error link the first reached action fails. If a condition skips all actions the preview says so. Messages use the same replacement rules as execution. Inventory, packs, setup, storage, log summaries and world sizes use current local data. Copy and archive actions report source size and candidate counts, and verification shows existing snapshot metadata. Failure messages and elapsed minutes are simulated. Neither mode grants approval, writes world data or posts notifications. Run now uses zero minutes and skips the trigger.
- mod.rs owns active-player checks, a one-use three-minute approval for the reviewed definition, instance identity binding, cancellation generation, serialized writers, activity and deduplication. Saving replaces a reviewed revision. Pause all stops queued work and blocks manual runs. Cancel is cooperative. Completed writes remain. Interrupted activity is marked on reload without replay.
- Each local player has a version 1 library under Automations, capped at 64 routines and 120 recent receipts. Snapshots are uncompressed, checked against the Minecraft version and protected by the world lock. SHA-256 verification precedes publication. Restore creates a new Restored-* folder with the original in-game name. Limits are 10 GiB per world, 100 snapshots or 20 GiB total per player, and 2 GiB for the separate PNG archive. Deletion is manual. Never grant scripts, arbitrary paths, URLs or tokens to a block.

## Launcher integration

The main window registers listeners before signaling launch once per process. Only the active player can supply events or acknowledge a pending step. The native worker validates the reviewed graph, routes events, and uses one short-lived ticket per launcher action. No generic invoke or command node exists. The automation window has no access to the signal command.

Launcher keybinds use Ctrl or Alt plus a letter or digit, optionally with Shift. Record one or reuse an existing combination. Each enabled routine with that combination runs independently while the main window has focus. Launcher shortcuts take precedence. Typing, recording, modal dialogs and held keys are excluded. Keybinds have one Active output and no instance setting. Add Instance and Page from Values in the node picker. Connect the keybind to Active on Open page. Connect the Instance output to the action’s Instance input. Connect Page to the Instance node and choose Mods or another section there. The instance defaults to Overview without a connected page. For a launcher destination such as Downloads, leave Instance unwired and select the destination on Open page. A mod check can reuse an Instance and ignores its page.

Data links use instanceInput and pageInput source IDs on the receiving block. A value can supply several actions and never starts execution. Previously saved direct page wires remain readable. When all navigation actions sharing an instance use the same explicit page, the editor moves that wire to the instance on edit. Mixed legacy destinations stay explicit. The native validator checks unique IDs, reachable control paths, typed references and compatible destinations. Approval binds the identity and version of every referenced instance. Dry runs resolve the same destinations without navigation. Existing game events and file steps retain their shared scope. When needed, the first dependent step exposes that selection on a launcher-triggered flow. Accent changes persist in Appearance.

Daily uses local time while the launcher is running. UTC blocks are labeled. Online and offline follow connectivity events. The news trigger records the first observed top story per player on this device. Only subscribed users poll every 15 minutes. A changed top URL supplies the headline through {result}. Latest Minecraft headline reads the current first story on demand.

Check instance and Check all use the existing queued mod maintenance service. Check all includes visible instances present when the step begins. Delight opens shares per-instance startup requests with the built-in sweep. Manual scans bypass the startup cache and invalidate its entry. Updates available and Everything up to date use the numeric count returned by a complete check. Incomplete scans take On error. Cancelling stops subsequent scans, while an in-flight read may finish. Dry runs use sample news and one sample update and never change pages, settings or installed content.

Notification nodes specify 1–60 seconds and four queue priorities. Existing nodes with zero duration inherit the 3.2 second default. Waiting messages sort by priority and retain arrival order within each level. The visible message stays in place and expansion pauses dismissal. Errors outrank urgent automation messages. Server announcements keep their existing display rules.

## Library boundaries

The active Minecraft UUID scopes rules, snapshots, archives and run history. The launcher library itself belongs to the local OS user and storage location. Profiles sharing that location see the same visible instance records. Never infer save ownership from a world name or hide a valid instance based on MCP management eligibility. The picker retains unavailable rows with a folder warning. World display names come from bounded level.dat parsing. Folder names remain the identifiers and changing instances clears stale world selections.

For local automation only, accept older folders without either ownership record if the directory is an ordinary exact-ID child of the standard instance root or an approved custom root. Bind to folder identity and version at review. Reject incomplete or conflicting marker pairs and unapproved roots. Never create markers or grant instance deletion rights through this path. Local diagnostics reuse bounded counters and issue categories. MCP still requires managed access and never receives this fallback.

The optional inspect_local_library test accepts DELIGHT_READ_LIBRARY and DELIGHT_READ_INSTANCES for an explicitly chosen read-only fixture or local library. It checks visible records, world counts, metadata and availability without printing names or running effects.

## Phase 6 · Integrations

Add nodes through Ctrl + Space. Use {result} on a following notification or widget. Review shows the account and steps. Each provider step requires its own checkbox for each approval. The native approval ticket covers the reviewed graph and expires in three minutes. Saving stores a per-account binding including the provider settings and links. Editing and importing require fresh approval. Dry runs never contact providers. Provider routines cannot be called indirectly as child routines.

- MCP tool calls a trusted local Streamable HTTP server on 127.0.0.1, port 1024–65535, path /mcp, protocol 2025-06-18. Enter a tool name and a JSON object. Only use a port controlled by a trusted process. The port cannot authenticate a replacement process. No redirects, remote hosts, OAuth, stdio or credentials are supported. Arguments are literal and stored in plain text. Keep secrets out. The existing inbound Delight MCP service has independent permissions.
- Set Discord presence sends the reviewed text through the same Windows desktop session as automatic Discord Rich Presence. Success requires a matching Discord acknowledgement. Custom text takes priority until cleared or the owning routine is disabled, edited or removed. Switching players clears the previous override. Clear Discord presence resumes automatic activity if enabled and otherwise clears the activity. Automatic game status omits world names and server addresses.
- Spotify uses a Spotify Windows media session for Current track, Artist, Play, Pause, Next and Previous. Start playback in the desktop app to make its session available.
- Current weather sends coordinates to Open-Meteo for a condition and temperature. Weather changes records a baseline and checks every 15 minutes while enabled and open. It fires on a category change or entry into the selected category. Data from [Open-Meteo](https://open-meteo.com/).
- Server status takes a saved Server attached to Instance. Connect Instance to the status block. Query Java Edition online state, players, capacity or a summary over TCP. Use an explicit port for nonstandard ports. No DNS SRV lookup or game login.

## Phase 7 · Editing and review

Click a header, then Shift-click to extend selection. Use Ctrl C, V and D to copy, paste and duplicate within the editor. Copies preserve internal connections and omit the trigger. Undo or redo up to 80 changes with Ctrl Z and Ctrl Y. Ctrl G opens grouping. Name the group, collapse, drag its header to reposition members, then expand to edit individual connections.

Inspect a selected block for configured values, links, the latest execution detail and breakpoints. Pauses happen before the step when the Automations window is open. Continue, Step or Stop controls the serialized runner. Closing the window during a pause or waiting two minutes aborts that run. The native process checks the owning profile and one-time resume token.

Export creates a new JSON file in delight.automation/1 format. It contains plain-text block settings and local references. No grants, imported media contents or login data are added. Import accepts files up to 256 KiB and validates the graph natively before opening a disabled draft. Review private settings and reselect missing local resources before enabling.

## Verification and follow-up

Run node --experimental-strip-types tests/automation-solar.mjs, npm run typecheck and npm run build, then node tests/automations-ui.mjs with PLAYWRIGHT_MODULE and CHROME_PATH configured. Run cargo test --locked --manifest-path src-tauri/Cargo.toml --lib -- automations:: launcher_connection::. To check the editor-to-native format with Node 22.6 or newer, run cargo test --locked --manifest-path src-tauri/Cargo.toml --lib -- automations::tests::editor_catalog_matches_native_graph --ignored. For the ignored preview_roundtrip test use a disposable .automation-fixture/game/saves/Garden with a valid session.lock and level.dat. The test writes a new restored world to that fixture.

Before public release verify account switches and close behavior on packaged Windows, power loss during publication, orphaned staging folders, matched startup and gameplay costs, and a timed first-use test. The local store assumes a trusted OS user. A new external caller requires its own versioned policy, authenticated consent, revocation, migration and replay handling. Keep future cloud transfers and credentials outside this local graph.
