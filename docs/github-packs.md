# GitHub Packs

Settings → Integrations → GitHub Packs manages public modpacks for the current Minecraft profile. The source workspace is C:\DelightClient. The website at C:\DelightWebsite keeps its own login and cannot publish on behalf of the player.

Use the existing Settings page for every pack step. The Import from GitHub entry in instance creation opens the dashboard with the repository input focused. Connections, release review and confirmation stay inline. GitHub OAuth opens the system browser and the same Settings page reflects completion.

Your packs lists the player’s published repositories. New releases record their public name, game version and notes locally. Older entries acquire these fields on their next release. Startup checks, notification preferences and the same-major filter apply per player on this device. Manual checks use the selected channel too. Same major searches recent stable tags, scanning up to four pages of 50 for a match. The optional Discord default preselects the connected webhook during release preparation. Changing the webhook clears that default. Review the destination every time.

## Launcher controls

Use the launcher Select for the release channel, webhook and instance pickers, and Toggle for all switches. The same shared controls handle popup placement, motion and keyboard navigation. The icon masks use the bundled GitHub mark from Partner Studio and the [Discord symbol](https://cdn.prod.website-files.com/6257adef93867e50d84d30e2/66e3d80db9971f10a9757c99_Symbol.svg) from [Discord branding](https://discord.com/branding). Both ship locally.

## Connection and completion

PackSteps.tsx owns the signed-out prompt, permission explanation, pairing instructions, install review and publication result. The native start response includes the user code, opaque local handle, interval and expiresIn duration. The provider device credential stays in Rust. The UI derives a deadline once and keeps it across polls. The native monotonic deadline remains authoritative. Do not persist codes, include them in URLs or copy them without a click. Browser sign-in returns to the draft automatically.

Install review uses the exact manifest and prior installed version for updates. The shared mod list supports search above eight files. Exclusions stay visible during filtering. A failed confirmation returns to the prior screen because review tickets are single-use. Publication confirmation shows the release and a copyable repository URL. Discord delivery is reported independently and never retried automatically.

## Publishing

GitHubPacks owns the draft, native requests, sign-in and single-use review ticket. PackPublisher renders New pack, New release and the final review. New pack shows visible, unpublished Fabric instances. New release stays bound to its source. It suggests the next patch version, offers minor and major increments through Select and accepts a custom version. The in-place Preview action shows draft identity and notes without creating a review ticket. The form uses the active GitHub identity and keeps the repository owner prefix read-only. Release notes survive in-page GitHub pairing, webhook setup and returning from review. Back to packs keeps the local draft. Drafts are scoped by player, instance and base version, survive restarts and clear on successful publication or explicit discard. The review uses verified native results, separates unchanged mods from changes and lists exclusions. The final action sits below the destination and privacy details to keep it outside the Review button hit area.

Connect GitHub in your browser using the expiring code from Delight. Only approve Delight Client Packs. The OAuth public_repo scope permits writes across public repositories available to the account. The native publisher limits itself to creating new public repositories for the selected profile and updating the recorded numeric repository and owner. The public device client ID ships in the launcher. Access tokens and Discord webhook URLs use the OS credential store. No application secret or refresh token is saved. Reconnect after expiry. Disconnect removes the local token. Manage GitHub access opens GitHub for remote revocation.

Choose a visible Fabric instance, pick a URL name on first publication, then enter a stable three-part version and release notes. Review detected mods and exclusions. The public manifest includes the pack name, Minecraft and loader versions, release notes and verified Modrinth file records. The publisher omits unknown mods, disabled files and managed cosmetics. Local configs, worlds and credentials are excluded. GitHub saves delight.json in a commit followed by a release tagged vMAJOR.MINOR.PATCH. Only published releases reach subscribers. Each revision checks the existing file SHA before writing. Resume release reads the saved commit and verifies its exact manifest digest and file records. It requires another review, checks for the existing release before retrying creation, and starts with Discord off. A lost file-write response is reconciled only on an exact digest match. If repository creation itself had an ambiguous result, check GitHub before retrying. Never repeat publication just to resend an announcement.

Connections → Discord accepts a Discord channel webhook URL. A GET checks the incoming webhook before saving. Check the destination and confirm the announcement setting on each release. Delivery follows release and tag verification and uses allowed_mentions with no automatic parsing. No automatic retries. Remove disconnects locally. Rotate a compromised URL in Discord.

## Following

Create Instance → Import from GitHub accepts a public https://github.com/owner/repo link. Check the reviewed mod list carefully. Mod files contain executable code. Modrinth hashes identify files but cannot guarantee they are safe. The importer checks origin, paths, size, compatibility, filenames, SHA-1 catalog matches and SHA-512 download hashes. A timed single-use native review ticket binds the exact manifest. No cloning or script execution.

Automatic checks start after 20 seconds and rotate through follows, up to 12 probes per rolling hour per player with a two-second gap. A probe can make more than one provider request. The cache binds results to the instance, repo, installed version and channel. Check shows per-pack results. Review update revalidates the release before showing the install review. Updates verify repository and owner identity and require a newer stable release. Re-entering an already followed URL opens the linked pack and checks for updates. Only first installs create an instance. Update instance keeps the ID, directory, shortcuts, name, settings, worlds and personal files. Unfollow leaves local files intact. Only public Fabric packs using the Delight manifest are supported. A GitHub link alone cannot install a generic repository.

Connection success, link copies, local GitHub disconnects and pack update alerts use the active player’s Dynamic Island queue. The notification carries a provider identifier for the bundled logo. Keep device instructions, errors and publication results on the relevant page.

### Applying an update

Confirmation binds the installed release fingerprint to the reviewed release. The native updater verifies the owned folder and managed files, then downloads changes with up to three workers. Each file must match the reviewed Modrinth URL, size and SHA-512. Unchanged files stay in place. Local changes to managed mods, disabled file collisions, duplicate mods or Fabric dependency conflicts stop the update. A runtime change prepares shared files separately. A Minecraft version change also backs up worlds.

The mod maintenance journal saves originals before activating verified changes. The per-player subscription record is the final commit. Failed activation restores original files and runtime pins. Recovery on the next launch or retry checks whether the subscription already advanced before deciding whether to finish or roll back. Personal files that conflict with recovery must be resolved before continuing.

## Pack pages, artwork and release notes

The display icon belongs to a profile and a numeric GitHub owner and repository. A private override takes precedence over the publisher’s saved artwork for their own account or installed release artwork for followers. Pack Settings allows a personal icon and reset. Editing the linked instance icon uses this same override. Display values stay out of shared instance records, release manifests, public previews and global download history. Followers receive creator changes with the release they approve.

Mod rows use embedded artwork or a known Modrinth project ID. Visible rows batch up to 64 IDs per request. The native lookup accepts only project IDs and trusted catalog image URLs. Missing or unavailable artwork uses the ordinary fallback glyph.

Select the pack name to open Overview, Mods, Releases or Settings. These pages use the launcher segmented control and page entrance. Opening an individual release reads the tagged manifest and validates its files. History is paginated and independent of install and publish tickets. Source and installed instance shortcuts open the actual local instance. Share links use public repository URLs.

Pack appearance is optional during creation. Settings saves later changes locally per publisher. Saving appearance never publishes. A reviewed release carries the public description and re-encoded WebP data in an optional branding field. Icon and banner use center crops at up to 256 × 256 and 1440 × 360, with respective 70 KiB and 230 KiB limits. The native reader checks image type, dimensions and decodability. Empty branding is omitted to preserve unbranded manifest compatibility. Older private previews with strict schemas cannot read branded packs.

The native comparison matches verified Modrinth project IDs, hashes and paths. Ambiguous artifacts remain distinct. Titles derive from verified filenames. Generate changelog uses the current local manifest and prior published version, omits unchanged and excluded files, and limits whole lines to both editor and byte budgets. Creators can append, replace or dismiss the suggestion. No generation service receives the draft.

An unconfirmed Discord post for the latest local release can be reviewed separately on the dashboard or pack page. Review checks the account, current published version and destination. Confirmation consumes its own ticket and only sends the announcement. Check the channel first because an unconfirmed send may already have arrived.

## Reviewing changes

The mod table supports sorting by mod name, version and change. Click a colored count to filter to a single change type, and click it again to clear. Search includes unchanged files, project IDs, versions and filenames. Exclusions stay visible. The shared table header shade tracks the launcher canvas. Version and Published sort the loaded release history. Starring a pack pins it within the player's local list on this device without sending a GitHub request.

## Connection state and feedback

The connection rows reflect the current player's linked GitHub identity and verified Discord webhook. The accent plus opens the existing connection flow. A gear opens settings for a linked service. The state label and dot describe the saved connection, without polling for service availability.

Pass a source to every PackNotice. The launcher queues notifications and errors in the Dynamic Island for the active profile with the matching service logo. Never include a device code, token or webhook URL in a message. Keep validation, the last check, retry buttons and unresolved delivery instructions near the affected control. A successful Discord post needs only one confirmation.

## Checks

Run npm run typecheck, npm run build, cargo check --locked --manifest-path src-tauri/Cargo.toml and cargo test --locked --manifest-path src-tauri/Cargo.toml --lib -- modpack_sharing:: featured_packs::. The ignored device_begin_only smoke test requests an expiring GitHub code without printing it or granting access. Run tests/automations-ui.mjs with GITHUB_PACK_FIXTURE=1, PLAYWRIGHT_MODULE and CHROME_PATH to exercise the launcher with mocked native operations. Set PACK_SOURCE=1 to run the same fixture against local Vite source without packaging. Run node --experimental-strip-types --test tests/pack-updates.test.ts for update scheduling and draft scoping. Before public rollout exercise authenticated publication, repository creation and release retry, Discord delivery, subscriber installation and in-place updates against disposable accounts and packs.
