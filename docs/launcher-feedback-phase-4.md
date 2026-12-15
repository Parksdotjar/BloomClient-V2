# Phase 4 launcher responsiveness baseline

December 13, 2026 · [Feedback plan](launcher-feedback.md) · [Renderer benchmark](../tests/launcher-feedback-baseline.mjs)

## Findings

The highest-confidence navigation problem is lost installed-list state. All 16 measured returns reset the actual 160 px scroll offset to zero. All seven keyboard Add / Back reversals cleared the installed query. The final destination was correct and the hidden catalog was inert. Prioritize restoring the installed query, page, revealed rows and scroll together, then repeat the same checks. See [BLOOM-048](../BUGS.md#bloom-048--back-from-add-mods-resets-installed-state).

The report draft survived Escape and tab changes. Escape returned focus to the trigger. With normal motion, the description received focus on all three first opens and missed focus on all six warm reopens. The three motion variants each passed their warm focus check. Track [BLOOM-049](../BUGS.md#bloom-049--reopening-feedback-misses-keyboard-focus) separately from first-open loading time.

## Normal motion

Median milliseconds from click dispatch. Three cold observations and six warm observations per action. The last two columns show total gaps over 25 ms and worst gap in ms, each as cold / warm.

| Action | Cold cue | Cold usable | Warm cue | Warm usable | Gaps | Worst gap |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Mods → Add mods | 24 | 90 | 23 | 68 | 0 / 0 | 22 / 12 |
| Back to installed | 15 | 64 | 13 | 63 | 3 / 0 | 75 / 9 |
| Mods → Instance settings | 20 | 20 | 7 | 7 | 2 / 0 | 159 / 8 |
| Instance settings → Mods | 9 | 9 | 8 | 8 | 0 / 0 | 9 / 9 |
| Report a bug from Mods | 6 | 324 | 7 | 7 | 1 / 0 | 28 / 6 |

A separate first run with 600 ms added to the catalog request produced a 23 ms cue and usable rows at 696 ms. No sample lacked both lists during normal or delayed Add / Back. The first Settings visit had a 159 ms callback gap during observation. Repeat with a native trace before assigning a cause.

## Motion checks

Each cell gives cue / usable in ms for one pass. These spot checks establish behavior and have no statistical precision.

| Mode | State | Add | Back | Settings | Mods | Report |
| --- | --- | --- | --- | --- | --- | --- |
| Reduced motion | Cold | 18 / 25 | 8 / 8 | 20 / 20 | 8 / 8 | 6 / 319 |
| Reduced motion | Warm | 15 / 15 | 7 / 7 | 6 / 6 | 8 / 8 | 6 / 6 |
| Animations off | Cold | 19 / 27 | 10 / 10 | 18 / 18 | 8 / 8 | 6 / 318 |
| Animations off | Warm | 14 / 14 | 7 / 7 | 6 / 6 | 8 / 8 | 5 / 5 |
| Ultra | Cold | 31 / 38 | 21 / 21 | 23 / 23 | 10 / 10 | 6 / 321 |
| Ultra | Warm | 36 / 36 | 19 / 19 | 8 / 8 | 9 / 9 | 7 / 7 |

Each motion variant had two cold Add samples without visible rows. A loading indicator can still be present. No warm Add or Back sample lacked both lists. Only Ultra Add exceeded 25 ms in these variants, once per pass. Keyboard tab reversal finished on Mods in every context.

## Reproduction and limits

- Windows, i5-13450HX, 15.7 GiB usable RAM, Intel UHD and RTX 5050 Laptop adapters. Active adapter unverified. Headless Chrome 158.0.8127.108 at 1280 × 800, OLED theme. Local v1.3.8 production renderer from the working tree at 7c21d0227, entry index-DAFpEBY3.js, SHA-256 01FB1627F909BD0BA653E7DBEDB861676A5250ED0A0B8469665764D0AC63A02F.
- Run npm run build with an isolated Vite output directory. Set CLIENT_TEST_DIST to that directory, PLAYWRIGHT_MODULE to a Playwright module file URL and CHROME_PATH to Chrome. Run node tests/launcher-feedback-baseline.mjs. Output columns are profile/state/route, count, median cue, median usable, gap count, maximum gap, row-less samples and individual returned offsets or focus results.
- Each context opens Instances, waits for rows and fonts and settles for 500 ms. Cold means first use of that action in a fresh browser context. Warm repeats the sequence twice in normal mode and once per motion variant. Back follows Add. Mods follows Settings. The report panel is the concrete panel tested. Browser startup, the unspecified planner and other panels are outside this sample.
- Loopback Vite preview with synthetic native responses, one Fabric instance, 80 installed items, 20 catalog items and reporting unavailable. No live accounts, submissions or production changes.
- The first animation callback observing the incoming toolbar label, active tab or visible panel counts as the cue. Usable requires a hit-tested row in the active layer above 49% opacity, the settings name input, the Mods action with installed rows, or the description field. Keyboard focus is measured separately. A visible loading fallback can provide the first cue.
- Sampling continues for at least 350 ms and 280 ms after usability. Callback gaps include the initial click-to-frame interval. They flag possible stalls. Physical dropped frames and display presentation times were unavailable. Row visibility checks cover the two Mods layers only. Browser instrumentation, lazy loading and loopback timing affect these values. Remeasure in packaged WebView2 before making native performance claims.
