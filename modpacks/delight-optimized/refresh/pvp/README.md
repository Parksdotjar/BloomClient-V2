# Multiplayer rendering in Delightfully Optimized 1.21.11

Pack 2.6.0 carries forward the optimizations from [2.2.3](../1.21.11/2.2.3/catalog.json), with Fabric Loader 0.20.1, VulkanMod 0.6.8+1.21.11 and Delight Optimizations 0.3.0-preview.7. The optional [Player Limit](../source/README.md#player-limit) is separate and defaults to Unlimited. The measurements below describe the earlier 2.2.3 payload.

## Scope

The following optimizations target client rendering costs common to busy practice lobbies, Crystal, mace and SMP. There are no multiplayer packet handlers, server address checks or combat, hit detection, input or visibility changes. The mod has no test agents. Check server rules before use. This work is independent of Minemen.

* **Player names.** Retain private snapshots of small literal text trees only on exact structural equality. Minecraft still resolves the language-specific visual order. Use a bounded cache of up to 512 prepared text passes for unchanged glyph indices, code points, styles, coordinates, color, background and shadow. Preserve both passes with live transforms, light, display mode and output buffers. Obfuscated glyphs, custom fonts, oversized or unsupported names use the regular font draw path. The table clears at font and world changes. No entity or GPU command buffer is cached.
* **Sidebar.** Record the original two background fills and up to 31 text calls for the current scoreboard. Replay only during the same HUD tick with matching objective, font revision, language, dimensions and background colors. Score, objective and team callbacks invalidate the entry immediately. The game chooses the current objective and visibility. Nonstandard layouts fall through. Use `-Ddelight.sidebarCache=false` for a targeted diagnostic.
* **Translucency.** For the two stock sort strategies at the index writer only, calculate every current distance using the original arithmetic. Order by descending Float.compare semantics, breaking ties by original index. Reuse a previous order only after proving the complete current permutation is sorted. The per-thread workspace retains at most 16 bounded orders and one scratch array. Unrecognized strategies and counts outside 16 through 4,096 use vanilla.
* **Held items.** For the four hand contexts and known compatible vertex writers, hoist uniform per-quad light, tint and face-normal work, reading the same four positions and UVs. Preserve overlay and glint forwarding. The renderer continues to own the buffer writes. Other display contexts and unsupported consumers fall back.

## Build

Run from the root of the v1.4.1 source preview with the [base refresh source](../source/README.md) and pinned dependencies available. Keep temporary files and output under the project. Use the same JDK 25 and matching 1.21.11 intermediary input to reproduce the JAR targeting Java 21.

```powershell
$builder = 'modpacks/delight-optimized/refresh/pvp/build.py'
python -B $builder --out '.work/optimized-pvp'
python -B $builder --out '.work/optimized-pvp' --verify
```

The output under `1.21.11` contains the standalone JAR, pack and catalog. Verification also compares the full pack and catalog to the embedded inputs in refresh/1.21.11. Keep the previous catalog and archive under refresh/1.21.11/2.2.3 and preserve all earlier versions.

For a portable compiler classpath, supply the base builder's flat `--inputs` directory and `--jdk` root. The builder checks original pack and dependency hashes, compiles the adapters, compares existing class and resource files byte for byte, runs the pacing tests, exercises the real game text classes and compares 8,100 orderings to the game's own sorter. The tests stay out of the product.

## Local results

On an RTX 5050 Laptop GPU and Core i5-13450HX, the matched 1080p runs used a fixed camera, a visible HUD and automatic pacing. Warmup lasted at least 300 ticks before each 18-second recording. The synthetic 60-player scene improved from 660 to 708 rendered FPS at the starting 12 chunks in one pair. Two pairs at six chunks on Potato averaged 695 to 756 rendered FPS. Two Crystal and mace pairs on Potato averaged 1,678 to 2,205 rendered FPS. Successful presentation calls stayed near 164 per second. These are short local comparisons. Live matches, input latency and long sessions remain open.

## Evaluation

Use a muted guarded local test instance with actual Vulkan submissions, the same game and API versions, renderer options, assets, camera and loaded chunk count on both sides. Record render intervals separately from successful present calls. Check team updates, score changes, background and name visibility, skin layers, armor, enchanted weapons, translucent overlap, resource reloads and world changes. Use a versioned, separate instance for trials. Preserve the preceding release for rollback. Tests with synthetic player entities establish rendering behavior only. Server latency, real-server compatibility and other machines need separate validation.
