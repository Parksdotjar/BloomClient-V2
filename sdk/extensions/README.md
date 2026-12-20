# Delight extension SDK

Local preview 0.2.0 · APIs 1 and 2 · Windows preview on v1.4.2

## Try the page example

In **Settings → Integrations → Extensions**, review **Server Book**. Enable **Run an interactive sidebar page** and choose **Install and enable**. Select the globe in the extension group of the left rail. Add a few addresses, choose favorites and filter the list. **Manage** in the filter shows a trash icon for each address. The gear returns to Extensions. Developer Mode and the Local API can stay off. This is an offline address book. It does not ping, join or administer servers.

## Build a custom page

Use Node.js 24 or newer for the page compiler. No npm install is needed. Copy [examples/servers.ts](examples/servers.ts), change the unique ID in the first line, then run from this directory.

```sh
node cli.mjs build examples/servers.ts my-page.json
node cli.mjs check my-page.json
```

The output must be a new file. Import it using the **Import JSON** upload icon in Extensions. Repeat with a new filename to update a package. An existing ID requires explicit replacement and clears the saved page data. The launcher takes a snapshot and never watches your source files.

Here is a complete counter. Save as `examples/counter.ts` and use the build command with that filename.

```ts
// @delight {"id":"example.counter","name":"Build Counter","version":"1.0.0","icon":"stack"}
import type {UI, Input, Node} from "@delight/sdk";

function render(ui:UI, state:{count?:number}, event:Input):Node[] {
  state.count ??= 0;
  if(event.id==="add") state.count++;
  if(event.id==="reset") state.count=0;
  return [
    ui.section("Today's builds"),
    ui.metric("Completed",String(state.count)),
    ui.button("add","Complete a build"),
    ui.button("reset","Reset")
  ];
}
```

The first line must start with `// @delight ` followed by the metadata object. Choose `globe`, `stack`, `puzzle`, `cube` or `star`. Use one self-contained file with a top-level **render** function. Plain JavaScript and erasable TypeScript syntax work. Type-only imports disappear during the build. Runtime imports, external packages, JSX, DOM and asynchronous callbacks are unsupported. The compiler strips types and validates the package. It does not run scripts or type-check your source. For type checking, run TypeScript from your own development environment.

```sh
tsc --noEmit --strict --target es2022 --module nodenext examples/servers.ts
```

### Rendering and state

Each render is a fresh isolated evaluation. On first open the event is `{id:"", value:""}`. Buttons and row actions send true, toggles send booleans, menus send the selected string and inputs send text on submission. Mutate the supplied state object and return a list of controls. State commits after a valid response. Keep state JSON-compatible and within 8,192 serialized characters. Closing a page terminates its worker. Local state remains on this profile until removal or replacement. Disabling preserves it. Do not enter credentials or other secrets. Local publishers are unverified.

| Factory | Purpose |
| --- | --- |
| `ui.section(title, description?)` | Heading and supporting text |
| `ui.text(text)` | Plain text |
| `ui.metric(label, value)` | Label with string value |
| `ui.progress(label, percent)` | Value from 0 to 100 |
| `ui.button(id, label)` | Action |
| `ui.toggle(id, label, enabled)` | Launcher switch |
| `ui.select(id, label, value, options)` | Launcher dropdown with up to 12 distinct options |
| `ui.input(id, label, value, submitLabel?)` | One text field, up to 96 characters |
| `ui.row(id, label, detail, action)` | List item with one action |

Use one to 48 controls. Interactive IDs start with a letter, have at most 48 characters and allow letters, digits, periods, underscores and hyphens. Each ID must be unique in a frame. Labels are plain text, up to 160 characters. Do not send HTML, styles, links or additional attributes.

### Execution limits

API 2 accepts one page per extension, up to 32 KiB of JSON and 24,000 characters of source. There is no ambient launcher, filesystem, credential, DOM, network or native command API. QuickJS runs inside WebAssembly on a dedicated worker. Each evaluation has a 4 MiB QuickJS allocation limit, a 192 KiB stack limit and a 100 ms interrupt deadline. A separate wall clock watchdog terminates a stuck worker. Those engine limits do not cap the entire browser process. A page that fails on initial open and two retries in the same visit is disabled. The CLI simulator shows approval information only for pages. Test actual page logic in the private launcher preview.

## API 1 notices and instance summaries

Open Settings → Integrations → Extensions. Choose the **Review** chevron next to Instance Info. Open **Edit JSON**, change the ID to `example.my-info`, then change the text. The sample updates as you type. Turn on **Show instance details** and choose **Install and enable**. Open an instance to see your line above its tabs. To share your draft, choose **Copy JSON** in the editor and save the text as a UTF-8 JSON file. Do not distribute a script to players.

For a file-based workflow, use Node.js 24 or later from this directory. There are no dependencies to install.

```sh
node cli.mjs init example.json
node cli.mjs check example.json
node cli.mjs simulate example.json
```

Edit the file, run check again and use **Import JSON** in the launcher. Import takes a snapshot. Reimport to replace an extension with the same ID. A replacement requires new permissions. Change the ID to keep both versions. The launcher never watches a folder or runs a build command.

## Package format

```json
{
  "api": 1,
  "id": "example.break-time",
  "name": "Break Time",
  "version": "1.0.0",
  "rules": [
    {
      "event": "session.after",
      "minutes": 45,
      "text": "You’ve played for {minutes} minutes. Time to stretch?"
    }
  ]
}
```

The ID is a lowercase dotted name. Use a short name and a three-part numeric version. API 1 accepts up to four distinct rules, one per event. Only the keys shown in the examples are accepted. Keep the entire file within 8 KiB and each message within 80 characters. Avoid markup, control characters, duplicate JSON keys and extra braces. Review the parsed output before approving it. Local publishers are unverified. An ID is a label, not evidence of identity.

| Event | Available fields | Effect |
| --- | --- | --- |
| `instance.summary` | `{version}`, `{loader}`, `{memoryMB}` | A line in the instance header |
| `session.start` | None | Island notice on first observation of a running game |
| `session.after` | `{minutes}` | One notice after the specified integer `minutes` from 1 through 720 |
| `session.end` | `{minutes}` | Island notice when the observed game closes |

Time is measured from the first running signal this launcher observes for the profile. An already running game can start a new observation on launcher restart or account change. Reminders depend on the launcher staying open and may arrive late after suspension. Enabling an overdue reminder may deliver it immediately. An already displayed or queued notice may finish after disabling. No game history is stored by this feature.

## Author in JavaScript or TypeScript

Import this directory as a local package in your own project or use a relative import. The private package provides types in `index.d.mts`. [Focus](examples/focus.mts) demonstrates the typed API. Authoring code runs in your own Node environment. Only its JSON output belongs in Delight.

```js
import {defineExtension, simulate} from "./index.mjs";
const plan = defineExtension({
  api: 1, id: "example.hello", name: "Hello", version: "1.0.0",
  rules: [{event: "session.start", text: "Enjoy your session!"}]
});
console.log(simulate(plan));
console.log(JSON.stringify(plan, null, 2));
```

Use `parsePackage(source)` to check a JSON string, `defineExtension(object)` for an authoring object and `simulate(plan)` for sample output. The simulator uses fictional data. Only run authoring code you trust.

## Player controls

Each profile stores up to eight extensions on this device. Approval is per event. Editing JSON, importing a file or replacing a package clears the draft’s grants. **Manage** changes permissions, the switch disables a whole extension, **Disable all** stops every extension for that profile and **Remove** clears the local copy after confirmation. The source file is left alone. These controls are separate from Local API sessions.

The launcher interprets approved templates using a fixed set of values. API 1 has no script execution. API 2 uses the isolated runtime described above. Local storage is part of the launcher’s trust boundary. Do not keep secrets in extensions. This preview does not provide signing, marketplace distribution or remote code loading.
