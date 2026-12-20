# Instance health and repair

19 December 2026 · Private Windows preview · v1.4.2 source at `5eae79d8c000aca404767714de2f1806605208d1`

## When you press Play

Select the icon beside **Play** to review the instance. Checks stay silent. The badge beside Play uses an icon and a written total such as **6 warnings**. When alerts exist, their count takes priority and the full review shows both groups. Opening and returning use the launcher tab transition. Sections slide in with a short stagger. Updated labels and repair confirmations rise gently. Reduced motion suppresses these effects. Use **Check again** after changing files outside Delight.

| Finding | What it means | What happens |
| --- | --- | --- |
| Alert | Strong evidence that startup will fail. A required Fabric dependency is missing from a fully checked setup, for example. | Play opens the review in the main panel. Review a fix, correct the problem yourself or choose **Play anyway**. |
| Warning | Advice, such as a low memory limit, a duplicate mod or a missing pack. | Play continues directly. You choose when to review it. |
| Previous crash | A recent report contains a recognized clue. It may describe a problem you already fixed. | Shown only inside the review. |
| Unchecked | The scanner lacked reliable evidence, met a limit or found custom overrides. | The affected checks stay inconclusive. You can play. |

A failed or slow check cannot trap the player. The launch action waits at most 3.5 seconds for the local check. Normal account, activity and mandatory pack-update rules remain in effect. Automated launches stay unattended.

## What can change

**Review fix** shows the exact change first. **Apply repair** repeats the check, rejects stale evidence and applies one reviewed change. Delight then checks the instance again.

- Disable an extra byte-identical mod by renaming it to `.jar.disabled`. Both files must still match. Different versions require a choice in Mods. Delight won’t replace an existing destination.
- Switch a missing or incompatible selected Java installation to Automatic, or adjust a memory limit when the system has sufficient space.
- Remove a missing local resource pack from the selection or deduplicate selections. Pack files and unrelated options stay in place.
- Restore a damaged or missing shared game JAR or asset index when local version metadata and Mojang’s live manifest agree. The confirmation identifies the shared impact. Downloads use checked Mojang addresses, sizes and digests. An existing file is backed up. Shared replacements have no one-click undo.
- A missing dependency in a Fabric instance can open **Search Modrinth** with the validated dependency ID and the current Minecraft version. Check disabled mods before installing. Search results require player review.

**Undo last repair** restores the most recent reversible change in this launcher session, if the file still matches. The next reversible repair, including on another instance, replaces that undo. Restarting clears it. Before overwriting files, the launcher stores copies under `health-backups/<instance-id>` in launcher data, with a limit of 64 files and 512 MiB per instance. If full, it asks you to move older backups. It never automatically deletes them.

## Coverage and judgment

- The scanner reads enabled JAR metadata, aliases, nested providers and declared constraints. It distinguishes required dependencies and explicit incompatibilities from softer recommendations, following the [Fabric metadata specification](https://wiki.fabricmc.net/documentation:fabric_mod_json_spec). [Quilt](https://github.com/QuiltMC/rfcs/blob/main/specification/0002-quilt.mod.json.md), [Forge](https://docs.minecraftforge.net/en/latest/gettingstarted/modfiles/) and [NeoForge](https://docs.neoforged.net/docs/gettingstarted/modfiles/) have different dependency formats. Their supported cases are advisory. Custom provider settings, ambiguous versions and unsupported rules reduce confidence.
- It reads the selected runtime’s release metadata without executing Java. Automatic Java selection takes place during launch. It checks memory settings, conflicting JVM heap options, local Minecraft metadata, the client, asset index and a bounded set of installed platform libraries.
- It checks conflicting entries in `options.txt`, selected local resource pack folders and ZIP metadata. It looks for recognized exception patterns in a recent crash report, checks freshness against the latest log timestamp and returns a short explanation. It does not upload logs or show raw report text.
- The check is local and read-only. Each explicit download or catalog search is separate. No universal mod compatibility database, third-party configuration solver, malware verdict or guarantee of a successful launch is implied.

## Implementation and verification

The replacement lives in `src-tauri/src/instance_health/`, `src/components/InstanceHealth.tsx`, `src/components/instance-health.css` and the Play routes in `src/main.tsx`. Native commands accept a registered instance ID and an opaque review token for changes. The main window owns the commands. Updates and enable operations validate incoming mod identities separately from launcher advice.

Verification covers Rust unit and integration tests, a live Mojang asset index recovery in disposable storage, and browser tests of the production UI with fixture commands in OLED, Light and a custom theme. These tests do not exercise a signed-in game launch, a live client JAR replacement or a user’s worlds. Live recovery is opt-in via the ignored Rust test `verifies_asset_recovery_in_a_disposable_installation`.
