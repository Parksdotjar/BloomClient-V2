# Auras and Equipped look

Prepared against Delight Client v1.5.2 (db5ac3081b5d6e6e9b5a096f163213e252b2bad7). The two approved Draft 01 projects are Snow Aura and Waffle Flurry. Regenerate with `node scripts/compile-auras.mjs "<projects root>" .` and verify with `node scripts/delight-wings.mjs check`. Keep the catalog, packed revisions and thumbnails together.

Auras have their own claim, ownership, saved settings and equipment under /v1/auras. The existing model service handles the package lifecycle. Two tints and density, size, spread, opacity, speed and sway travel with the selected revision. Hide the local world effect in first person. Keep previews and eligible nearby players visible. Back and Wings retain their existing shared equipment behavior.

Both Equipped look screens reserve top center for Hat and bottom center for Skin, including empty slots. The left column holds Shoulder buddy, Back and Wings. The right column holds Delight cloak, Minecraft cape and Aura. Shop groups by category and dims the entire owned tile beneath a centered rounded white check.

## Validation and rollout

Run `node tests/delight-wings.integration.mjs` and repeat with `--auras` for independent local SQLite and HTTP checks. Run `node tests/auras-ui.mjs` with Playwright available, optionally setting PLAYWRIGHT_MODULE, CHROME_PATH and AURA_SKIN. The UI fixture uses simulated account data. Run typecheck, build, locked Cargo check and the JDK 25 chiseledBuild before packaging. Verify both revisions in all five game jars.

For an authorized release, integrate the scoped changes, deploy the compatible service and schema, stage and publish both matching revisions through the normal catalog workflow, and bundle the updated renderer jars with the launcher. Verify signed-in claim and settings persistence plus visibility from another player on the release build. Local testing does not activate production offers.
