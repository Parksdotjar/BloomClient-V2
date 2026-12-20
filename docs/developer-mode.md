# Developer Mode and local API

Windows · v1.4.3 · Settings → Integrations → Developer

Developer Mode lets a program on this computer ask Delight to do something you choose. For example, a Stream Deck integration could request a backup of your Survival world. You choose the world in Delight. The program sends a request, Delight shows what it would do, and **Allow once** starts that backup. The launcher includes a small Node.js program for testing the same workflow.

Choose Overview, Playground, Activity or Documentation at the top. Longer lists scroll below these controls so you can always reach Emergency stop during an active session. Open an endpoint in Documentation to see a response example and try it in Playground.

## Try it without connecting anything

Open **Settings → Integrations → Developer → Playground**. Keep the Local API off. Choose **Sample**, select Back up a world and send the request. A 202 response with `pending` means an app would need your approval. Nothing is backed up. Switch to **No access** and try again to see a 403 refusal. Each simulation starts fresh and uses a disposable app. Checking a result uses a sample backup request.

**Live status** reads the current launcher flags once through the launcher while the API is running. It does not test a socket or issue credentials.

## Connect an app

1. Open **Settings → Integrations → Developer** and turn on **Local API**. Choose **Show connection details** only if you need the address. 127.0.0.1 points back to this computer. The port changes between sessions. Leave the switch off when you don’t need it.
2. Choose **Pair app**. Start the connection in your app within 60 seconds. The app supplies its own name. Only proceed if you trust the program and its eight-character code matches Delight.
3. Choose whether to share **Live status** and **Include instance list**. You can turn both off. Select **Allow for session**.
4. Open **Permissions** beside that app. Every action starts **Off**. Choose one target for each action you want to allow and save. The app can now ask for those actions. It cannot choose another target.
5. Review requests here within 60 seconds. Check the app, action and destination. Choose **Allow once** or **Deny request**. The latest outcome appears on the app’s row.

| Permission | What it allows |
| --- | --- |
| Live status | Read the launcher version, whether Minecraft is running and whether content is installing. |
| Instance list | Read a snapshot of visible names, versions and loaders. Saving with this enabled refreshes the snapshot. |
| Event subscriptions | Read future game and install notifications. Enable each separately. |
| Launch Minecraft | Request one instance. Normal launcher checks, enabled mods and launch routines still apply. |
| Install a mod | Request one pinned Fabric mod for one managed instance. Delight verifies the release from Modrinth. Install required dependencies first. Existing mods cannot be replaced or removed. |
| Back up a world | Request a verified local copy of one world while Minecraft is closed. An unchanged backup can be reused. Find it under Automations → Backups. |
| Run a routine | Request a particular saved revision of an enabled manual routine. Eligible steps include local conditions, notes, notifications and appearance changes. Linked routines, external services, game launches and backups cannot be invoked through this permission. |

If a target changes, open Permissions and select it again. Saving cancels unanswered requests. **Revoke** disconnects one app. **Emergency stop** ends the whole session from any section. Stopping the API, changing accounts, signing out, quitting the launcher or reaching the one-hour limit disconnects every app. Closing Settings keeps the session active. Revocation cannot undo completed work, recall shared data or reliably interrupt an action already underway.

## Review activity

Overview shows remaining session time, each app’s last request, count and permissions. Activity keeps up to 100 entries for the current session, including pairing, permission changes, action reviews, results and rejected requests. Repeated entries within ten seconds are grouped. Choose **Needs attention** to narrow the list. Entries omit request bodies, authorization headers and raw URLs. Some connections may close before request handling. Stopping clears the session log.

## Try the example

Node.js runs JavaScript on your computer. The included example acts as a small connected app. With Node.js 18 or newer, start the API, open **Documentation**, expand **Node.js example** and save the copied code as `delight.mjs`. Review it before running it. Copy a fresh example when the local port changes.

Choose **Pair app**, then run one command in the folder where you saved the file.

| Command | Result |
| --- | --- |
| `node delight.mjs` | Print this app’s permissions and any shared live status, then exit. |
| `node delight.mjs backup` | Wait for a world selection and request its backup. |
| `node delight.mjs launch` | Request a Minecraft launch. |
| `node delight.mjs install` | Request the chosen mod installation. |
| `node delight.mjs events` | Enable individual events after pairing. Poll every three seconds until Ctrl+C or disconnect. |
| `node delight.mjs run` | Request the selected routine. |

Each example run generates a fresh key. For an action, set the matching permission within 90 seconds of pairing. To try the flow without making changes, deny the request and check that the example prints `denied`. Revoke the example entry when finished.

## API reference

`v1` means the first version of the API. GET reads information. POST asks Delight to pair or perform an action. Use a native HTTP/1.1 client directly against the displayed `http://127.0.0.1:PORT` with exact Host and port, one request per connection, no body or query string, and no proxies, redirects, cookies or browser headers. Generate a fresh 32-byte random secret with a cryptographically secure generator. Send it as 64 hex characters in `Authorization: Bearer <key>`. Keep it in process memory and out of URLs, logs and shell history. Discard it on disconnect or expiry.

| Request | Response |
| --- | --- |
| POST /v1/pair | Send X-Delight-App with 1–40 ASCII letters, digits, spaces, underscores, periods or hyphens. HTTP 202 returns a code to compare. |
| GET /v1/access | Check approval, read scopes, event subscriptions and allowed action names. Target names stay in Delight. Retry a pairing 401 once per second for up to one minute. |
| GET /v1/status | Read version, gameRunning and installingContent. |
| GET /v1/instances | Read an instances array containing name, version and loader. |
| GET /v1/events | Read this app’s subscribed events since the optional decimal X-Delight-After cursor. |
| POST /v1/actions/launch | Request the bound instance. |
| POST /v1/actions/install | Request the bound mod and instance. |
| POST /v1/actions/backup | Request the bound world. |
| POST /v1/actions/run | Request the bound routine. |
| GET /v1/result | Read this app’s receipt for the supplied request ID. |

Event subscriptions start off. Choose any of `gameStarted` (process started), `gameClosed` (successful exit), `gameCrashed` (unsuccessful exit after readiness), `launchFailed` (unsuccessful exit before readiness) and `contentInstalled` (completed queued content or Developer API mod install). These are launcher-wide signals. The app receives only an id, event type and Unix time in milliseconds. Poll with 0 initially and then the returned cursor. A gap indicates missing events. Each app keeps up to 64 events. Changing subscriptions clears its queue. Reconnect with cursor 0 after pairing again.

For each new action, generate a fresh lowercase UUID v4 and send it in `X-Delight-Request`. Use the same ID for retries and result checks. A 202 means the request is pending. A duplicate returns the existing receipt. Poll for `action` and `state`. Pending and running are temporary. Terminal outcomes are started, completed, skipped, denied, expired, cancelled or failed. Started means launch was accepted. Minecraft may still be loading.

Expect 400 for invalid input, 401 for unknown credentials, 403 for forbidden requests, 404 for unknown receipts or routes, 409 for conflicts and 429 for rate limits. Allow one outstanding action per app, at least ten seconds between new requests and at most 64 requests for actions per paired app. Up to eight apps may pair. The server caps requests at 4 KiB, 32 headers, two seconds, 12 concurrent handlers and 24 connections per second across the session. Busy connections may close. Instance snapshots are limited to 500 instances and 128 KiB.

Loopback HTTP assumes a trusted operating system. Pair only trusted apps. No file paths, download URLs, launcher commands, purge operations or arbitrary scripts are accepted as action arguments. App names are self-reported. Display app and instance names as plain text.
