# Pack downgrades

Local implementation, December 8, 2026. Entry: **instance → actions beside Play → Downgrade pack**. A larger Partner-confirmation-style modal retains the instance page behind a blurred backdrop. The player chooses an older Minecraft release, reviews unavailable mods, and selects **I agree** or **Cancel**. The original instance and its worlds stay unchanged; installation publishes a separate local instance. Fabric is currently supported.

## Compatibility contract

The initial implementation picked one target file per mod and then omitted consumers whose dependency versions disagreed with those choices. Parks rejected this after Iris was incorrectly excluded. All mods must receive the same compatibility search, including alternative mod releases and their transitive dependencies.

`src-tauri/src/downgrade_resolver.rs` searches the Modrinth target-release graph. It prefers the verified initial candidate, then tries other published Fabric releases when needed. It propagates exact version requirements, checks declared incompatibilities, and backtracks across shared providers and consumers. A missing source-channel match triggers a check of all target channels. Required dependencies use the solved choices during staging rather than independently selecting the newest file again.

A mod may be listed for omission only after its own available release/dependency combinations have been exhausted. If individually supported mods cannot coexist as a pack, confirmation is blocked; none is arbitrarily declared unavailable. Network failures, malformed dependency identities, disabled dependencies needing approval, and search limits are inconclusive and block confirmation. They are not evidence that a mod cannot be downgraded.

This is a search of published, verifiable Modrinth metadata, not a claim of impossibility across every external source or proof of gameplay compatibility. The bounded search allows 8,192 states and 128 projects; exceeding either requires review without automatic exclusions. Optional dependencies are not silently made required. Disabled mods remain disabled. Actual downloaded hashes, source identity and Fabric manifests remain subject to the existing staging checks.

## Owners and preservation

- `minecraft_mod_update.rs`: target review, binding the confirmation token to a fresh plan, staging, copy publication, and preservation of the original instance/worlds.
- `downgrade_resolver.rs`: alternate release and dependency-set search, including distinction between confirmed unavailable roots and unresolved pack conflicts.
- `pack_dependencies.rs`: cached catalog candidates and existing dependency download planner; ordinary in-place repair still refuses silently replacing installed providers.
- `MinecraftModUpdate.tsx`, `mod-maintenance.css`, and the instance page in `main.tsx`: modal, target selection, missing-mod review, consent and busy states.

Apply rebuilds the plan and checks its token before downloading. A changed catalog or source inventory requires another review. Downloads are staged and verified before publication. Original account/session storage is outside these paths. Curated source pins are cleared only on the new local copy. No newer worlds are copied into older Minecraft.

## Verification

Focused fixtures cover Iris/Sodium exact requirements, older root releases, older dependency releases, transitive exact requirements, backtracking between roots, incompatibilities, cycles, truly unavailable dependency chains, shared dependencies, conflicting supported roots, network/search uncertainty, disabled dependencies and project identity mismatches. The isolated filesystem test verifies copy publication, source/world preservation and cancellation cleanup.

The real Fabulously Optimized 26.3 → 1.21.11 read-only preview returned 63 changes and zero blockers, retaining Iris 1.10.8 with Sodium 0.8.14. No actual pack installation or Minecraft launch was performed by this verification. UI fixtures previously passed OLED and compact Light, including modal sizing, blur, Cancel/Escape, focus restoration, stale preview rejection and confirm-to-copy routing.

Native test candidate preparation does not authorize publication, a version bump, or changes to the installed launcher. User acceptance and live downgraded-pack gameplay remain separate checks.

Final local checks: all 210 native tests passed (10 opt-in tests ignored); typecheck, production frontend build, locked Cargo check and optimized native build passed. The updated native candidate was reopened on the existing profile for user testing.

## Local mods: explicit owner correction

Unsupported local mods without a catalog match are non-blocking omissions during a downgrade. Name each file/mod, state that Delight cannot downgrade it automatically, and tell the player to find and add a target-compatible version themselves. I agree consents to leaving these files out of the new copy; originals remain untouched. Verifiably compatible local files may remain. This supersedes treating local-mod uncertainty as a blocker; it does not weaken network, catalog identity, dependency or staging validation.

Verified the reported Delightfully Optimized instance read-only: 21 source mod files, 20 changes, zero blockers and a confirmation token. Chunkline, Delight Insights and Delight Optimizations are named local omissions with manual-install instructions; Iris/Sodium remain compatible. Nine focused native tests and OLED/Light renderer regressions passed, including original local-JAR preservation and enabled consent.
