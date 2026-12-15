# Delight Client | Interaction polish handoff

December 14, 2026 · Desktop launcher · Local progress through Phase 8

## What Parks wants

I want switching tabs, opening a panel and going back to feel as good as Add mods. When I click, I should see the launcher respond immediately. I should know where I came from and where to click next. If I change my mind halfway through, it should keep up with me.

That is the design intent in plain language. Keep the existing visual identity and page structure. Preserve compact grayscale surfaces, theme colors, restrained rounding, familiar icons and open spacing. Avoid extra decoration, gradients, glow, sounds, bouncing controls and motion that makes a frequent task take longer.

## Start with the reference

Run **Instances → Mods → Add mods → Back to installed** on a cold open, a repeat visit and a rapid reversal. Watch the same sequence with animations disabled. Record it before editing.

1. The right edge of the action stays put. Its label fades as the width adapts, and the plus turns into a back arrow. The next click lands in a predictable place.
2. The launcher acknowledges the click and starts fetching immediately. On a slow first open the installed rows stay readable until the catalog has results, an empty state or an error. The filter drawer stays closed during that wait.
3. Once ready, the drawer and lists travel together. Rows keep their widths and vertical positions. Back reverses the movement. Narrow windows use the existing stacked fade.
4. Carry that coordination to other screens. Reserve sideways travel for a real change in depth or a moving panel. A simple tab switch can feel complete with an immediate selection change and a brief content fade.

Inspect [ContentToolbar](../src/components/ContentToolbar.tsx), [ToolbarIconSwap](../src/components/ConnectedToolbar.tsx), [toolbar styling](../src/components/content-toolbar.css) and [launcher state](../src/main.tsx). Search for openCatalog, closeCatalog, waitingForCatalogEntry and primaryNavigation. Preserve the December 6 cold-open fix. The reference is already implemented.

## First implementation pass

Start with **Home → Instances → Downloads → Home**, then repeat while the first destination is still loading. Compare that with one Settings section switch. Identify which delay comes from work on the main thread, mounting, data loading or a visual transition. Pick the most disruptive reproducible problem and fix it end to end. If the route already behaves well, record that and continue to the next one.

- Keep the window frame, rail, title controls and Dynamic Island stationary. Acknowledge the new selection on the next available paint. Update just the content that changed.
- Start data work on input. Never wait on a fade or timer before routing. Keep safe same-account content visible during refresh. When there is no usable content, reserve the final layout and show truthful loading, empty or error states.
- If B is still loading when the user switches from A to B to C, C owns selection, focus and content. A late B response must never take over. Back should respond during the transition.
- Restore scroll, filters and selection when returning to the same task. Respect intentional resets such as changing categories. Clear private state on account changes.
- Use the current component timings and motion preferences first. Limit movement to the smallest meaningful region. Prefer opacity and transforms. Measure a changing label only when its size changes. Avoid remounting the whole page, stacking invisible copies or running idle animation loops.

Show the first pass with a short before/after capture and matched measurements. Extend a shared pattern only when another real screen needs it.

## Remaining surfaces

| Surface | What a good interaction looks like |
| --- | --- |
| Instance tabs and Settings | The selected state follows the click. Stable headings and toolbars stay in place. Keyboard navigation keeps focus visible. |
| Planner or workspace panel | Confirm what Parks means by Planner before changing that surface. Open from its control, reverse on dismissal and return keyboard focus. Continue independent work if the label is unclear. |
| Locker, Portal, Alula and Screenshots | Preserve useful content during refresh. Keep heavy previews and image work out of unrelated tab changes. Stop hidden work. |
| Friends, accounts, partners and Studio | Refresh changed values in place without replaying the entrance. Never show another account’s cached data. |
| Menus, dialogs and quick actions | Show press feedback immediately. Prevent duplicate actions, preserve input on failure and confirm success only after the operation succeeds. |
| Home account flyout | Phase 6 fixed the picker intercepting account rows. Browser checks passed at 1060 × 670 including the report dropdown. Native check pending. |

## Verification and handoff

Use the same build settings, hardware, window size, data and warm-up before and after each change. Measure input to first visible response separately from input to usable content. Compare frame times, blank frames, layout shifts, repeated fetches and retained work after leaving. Report unavailable measurements honestly. A faster-looking transition can still delay input.

| Flow and conditions | Before | After | Evidence or remaining gap |
| --- | --- | --- | --- |
| Add mods and Back, cold and warm | Add 90/68 ms, Back 64/63 ms | Add 90/74 ms, Back 70/65 ms | [Phase 5 browser measurements](launcher-feedback.md#phase-5---december-13-2026). Scroll restored. Native capture pending |
| Home, Instances and Downloads, rapid switch | Lost Summit | Restored Summit | [Phase 6](launcher-feedback.md#phase-6---december-13-2026) verified all four motion modes. [Phase 7](launcher-feedback.md#phase-7---december-13-2026) reduced the median worst cold callback gap from 176 to 68 ms. [Phase 8](launcher-feedback.md#phase-8---december-13-2026) measured 70 ms in an isolated WebView2 host. Next vary Light and motion independently |
| Appearance → Background | 7 ms | 8 ms | Single first pass. Other panels remain separate |
| Report panel, first focused field | 319 ms | 24 ms | Median of three WebView2 pairs. Rapid dismissal and stale checks covered by the browser regression |

Check dark and light themes, narrow and normal windows, mouse and keyboard, Escape, rapid reversal, slow data, failure and retry. Outgoing controls must be inert. Reduce motion, animations off and Ultra must preserve functionality without travel or delayed input. Distinguish browser fixtures from native WebView evidence.

Read AGENTS.md, [contribution guidance](../CONTRIBUTING.md), [workflow](../COLLABORATION_WORKFLOW.md), [design rules](../DESIGN_RULES.md), [approved patterns](../GOOD_DESIGNS.md) and [UI history](../UI_CHANGE_HISTORY.md). Inspect status and relevant diffs in C:\DelightClient. Preserve existing work and use an appropriate feature branch, never main. Keep launcher work separate from the in-game menu.

For implementation, run npm run typecheck, npm run build and cargo check --locked --manifest-path src-tauri/Cargo.toml. Select relevant renderer tests from [sidebar input](../tests/sidebar-press-ui.mjs), [performance routes](../tests/performance-routes-ui.mjs), [catalog drawer](../tests/catalog-filter-drawer-ui.mjs), [connected toolbars](../tests/connected-toolbars-ui.mjs) and [reporting](../tests/launcher-reports-ui.mjs). Add focused regression coverage for the behavior changed. Review the complete task diff and record evidence, limitations and the next flow here.

## Existing work to preserve

The [feedback roadmap](launcher-feedback.md) records local verification of the reports backend, launcher dropdown and Admin tab. Production reporting remains disabled. Preserve the circular feedback button, Dynamic Island colors, divider and account-scoped drafts. Do not reapply the Admin patch, enable production reporting or wait for live reports to begin polish. No publishing, commits, version changes or Release Manager work is part of this handoff.
