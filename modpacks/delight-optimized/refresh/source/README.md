# Delightfully Optimized first-party modules

This source accompanies the Delightfully Optimized packs in Delight Client v1.4.2. Each target uses Fabric Loader 0.20.1. The JARs have separate responsibilities and install together where supported.

| Minecraft | Java target | Renderer | Modules |
| --- | --- | --- | --- |
| 1.21.11 | 21 | VulkanMod 0.6.8+1.21.11 | Delight Optimizations 0.3.0-preview.7 |
| 26.3 | 25 | Vulkan and Sodium 0.9.3+mc26.3 | Delight Optimizations 0.3.0-preview.7 and Adaptive Culling 0.1.0-prototype.5 |
| 26.4 | 25 | Vulkan and Sodium 0.9.4+mc26.4 | Delight Optimizations 0.3.0-preview.7 and Adaptive Culling 0.1.0-prototype.5 |

## Module boundaries

For 1.21.11, this builder compiles [the multiplayer rendering sources](../pvp/README.md) into the same JAR and runs the additional nameplate and geometry checks. Use the linked packaging instructions to reproduce the complete 2.6.0 pack and catalog. The 26.x builds do not use the 1.21.11 hooks.

The presentation build extends the exact first-party JAR in each archived release pack. `inputs.json` pins the archive entry and SHA-256. Keep those original archives in place for existing installations. The original mod's [Stonecutter project](../../../../delight-optimizations/README.md) owns the shape and palette implementations. This build preserves those classes, the compatibility plugin, assets and existing mixins. Only Fabric metadata changes and new presentation files are added. Both original optimization settings stay in `config/<variant>/delight-optimizations.properties`.

The shared `presentation/common` client initializer reads `config/delight-presentation.properties` at launch. The pack supplies `updatesPerSecond=auto`. Use `off` for normal presentation or an integer from 30 through 1000. The JVM property `-Ddelight.presentation=off` overrides the file for comparison. The deadline controls display updates during active, uncapped, VSync-off play. Rendered FPS and successful display submissions must be measured separately.

* The 26.x hook leaves offscreen rendering intact and can skip acquiring an image for a redundant display update.
* The 1.21.11 hook uses the pinned VulkanMod backend and a separate full-size target for each frame in flight. It keeps the backend's submission, fence and cleanup paths. The extra color and depth storage consumes GPU memory. Target size and frame count are bounded in `SwapPacing.java`. Unsupported configurations follow normal presentation.
* The Phase 5 terrain module uses the same `terrain/common` Java and mixin files on 26.3 and 26.4. It tests opaque coverage, camera travel and mesh changes before filtering draw commands. The workload budget can bypass culling. It does not change render distance or introduce LOD meshes. Each target has its own Fabric dependency metadata. This module requires Sodium and excludes Iris and Nvidium. Leave it out of the VulkanMod pack.

## Performance display

Quality and Details share an instance file, `config/delight-details.properties`. The initializer reads it once. Apply validates and saves changes before publishing the new values. The Frame Pacing toggle gates the existing Vulkan policy. A disabled JVM or file policy still takes precedence. Frame pacing, HUD choices and Player Limit are independent of presets.

With Show FPS enabled, `FrameMetrics` samples intervals between completed gameplay render calls with a monotonic clock. Both adapters cache at most 32 shaped strings and their widths per HUD, invalidated on a language change. The hooks run at the VulkanMod submission boundary on 1.21.11 and the return of Minecraft.renderFrame on 26.x. The counter uses the actual elapsed time, with refresh intervals from 100 to 2000 ms. Turning off Show FPS stops sampling even when coordinates or server ping are enabled separately.

Graph keeps the maximum interval in each of 72 time slices over 1 to 10 seconds. Advanced estimates the 99th percentile using a bounded histogram over each refresh interval. Presents counts successful VulkanMod queue presentations or completed engine surface present calls per second. These numbers measure client work. Monitor scanout and GPU execution time require separate instrumentation. Heap is Java memory in use and its limit. Players counts tracked remote players and shows the configured cap where applicable. F1 and the debug overlay suppress the panel.

## Player Limit

Open Video Settings and choose Details under Delight Optimizations (Delight on VulkanMod). Slide to the desired limit, then Apply. The file `config/delight-players.properties` accepts `maxPlayers=0` for Unlimited (default) or a number from 1 through 128. Invalid values fall back to Unlimited. The GUI changes the live value after a successful write. There is no disk access during rendering.

`PlayerRenderLimit` hooks the entity iterable before world render-state extraction in LevelRenderer on 1.21.11 and LevelExtractor on 26.x. Unlimited returns the original iterable without a player scan. A cap ranks remote players by camera frustum, distance and entity ID. The render thread reuses a bounded primitive heap and ID set. It retains no player references. Local and camera entities and non-players pass through. Vanilla and installed renderers can still cull the selected players. Entities behind walls or invisible players can occupy slots.

The excluded players skip per-frame avatar extraction and submission. No shared skins or world entities are deleted. Server tracking, entity updates, interaction and collisions continue. Use Unlimited for combat. Test on a crowded synthetic scene with moving players, count render states before and after limit changes, and confirm that switching back to Unlimited restores everyone.

## In-game graphics presets

Choose Quality, change Quality Preset and use Apply. Check Restore Settings and use Apply to restore the original snapshot. The first change records the player's previous values in the instance's `config/delight-quality-restore.json`. Further changes keep that original restore point. Restore reapplies it, checks the result and removes the backup after success. Keep the file if a change fails. A snapshot is specific to its Minecraft version and contributing mods.

| Control | Potato | Performance | Balanced | Quality | Overdrive |
| --- | --- | --- | --- | --- | --- |
| Render distance, chunks | 6 | 10 | 16 | 24 | 32 |
| Simulation distance, chunks | 5 | 5 | 8 | 12 | 16 |
| Dropped item limit, blocks | 24 | 48 | 96 | 128 | Unlimited |
| XP orb limit, blocks | 16 | 32 | 64 | 96 | Unlimited |
| Entity distance | 50% | 75% | 100% | 200% | 500% |
| Clouds | Off | Off | Fast | Fancy | Fancy |
| Cloud range | 2 | 8 | 32 | 64 | 128 |
| Weather radius | 3 | 4 | 6 | 8 | 10 |
| Particles | Minimal | Decreased | All | All | All |
| Biome blend radius | 0 | 0 | 2 | 4 | 7 |
| Mipmap levels | 0 | 2 | 4 | 4 | 4 |
| Texture filtering | None | None | RGSS | Anisotropic | Anisotropic |
| Anisotropy if active | 2x | 2x | 4x | 4x | 8x |
| Chunk fade, seconds | 0 | 0 | 0.25 | 0.5 | 0.75 |
| Prioritize updates | None | None | Player affected | Player affected | Nearby |
| Ambient occlusion, cutout leaves, entity shadows | Off | Off | On | On | On |
| Improved fog, 26.4 only | Off | Off | Off | On | On |
| Improved transparency | Off | Off | Off | Off | On |

The selected tier in the snapshot is the last explicit choice. The renderer compares the applied game settings, mod settings and both range limits against that tier when it refreshes option bindings. A mismatch displays Custom. Reapply Preset reapplies the last choice without replacing the original backup. Ordinary preset changes accept explicit simultaneous range overrides. Restore and Reapply take precedence over the pending range sliders. The HUD, player limit and pacing controls remain independent.

The first preset operation with an older snapshot adds the two range values from the current configuration to the original settings. Upgrading alone leaves existing graphics settings untouched. Limits filter dropped items and XP orbs before render-state preparation. The game continues to simulate pickups. Unlimited removes the extra cutoff.

Every preset selects Custom graphics, unlimited FPS and VSync off. The game can cap render distance at 16 with a small heap. GPU workarounds can select RGSS or leave improved transparency disabled. These profiles deliberately change rendering quality. They leave backend, window mode, controls, accessibility, audio, FOV and UI scale alone.

`GameSettings.java` handles the vanilla controls. It uses the public option setters for their callbacks. The only direct value write restores the original preset label without replaying vanilla defaults onto other controls. The vanilla screen reloads changed texture settings on exit. In a 26.x world the preset screen saves new mipmap, filtering and anisotropy values and shows a restart notice in place of requesting a resource reload. Outside the world the original deferred refresh remains available. The 1.21.11 VulkanMod path is unchanged. `Presets.java` owns the backup and rollback. `ModSettings.java` binds the installed mods and owns their tier values. Restart Minecraft to pick up changes to startup-only options.

### Renderer integration

In 26.3 and 26.4, Fabric registers `SodiumOptions` as a `sodium:config_api_user` entrypoint. Its native enum, checkbox and integer rows participate in the same option tree as the other mods. Sodium and Reese's draw the controls and handle focus, tooltips, navigation, Apply, Undo and resets. A shared storage handler runs after all changed bindings save, applies the selected preset or restore request, saves the player limit and display settings and refreshes affected controls. The video screen mixin compares final texture choices with the opening values, so returning to the original choices suppresses the restart notice. A manual Sodium resource reload clears the comparison state.

In 1.21.11, `VulkanVideoPresets` adds a per-screen `ModSettingsEntry` with two native option pages. `VulkanOptions` supplies grouped sliders, selectors and toggles and commits the draft at Apply. A refresh pulls changed values from the backing options. Both renderer adapters compile against the pins in `inputs.json`. Vanilla Video Settings keeps its native fallback for direct access outside the replacement menus.

## Reproduce the preview

Use Python 3.11 or later and the same Temurin JDK 25.0.5.1 on Windows. The compiler uses `--release 21` for the intermediary 1.21.11 sources. No Gradle download, game launch, launcher build or installation is performed by this script. Run the following from the verified project export with its existing lab inputs.

```powershell
$builder = "modpacks/delight-optimized/refresh/source/build.py"
python $builder all --check-inputs
python $builder all --verify
```

For a single target, replace `all` with `1.21.11`, `26.3` or `26.4`. The default output is `.work/optimized-refresh/<game>/client-overrides` inside that project. The script compiles production code and tests separately. It runs `PlayerSelectionTest` and `PacingTest` for every selected target and the four terrain tests on each 26.x target. With `--verify`, every generated JAR and first-party properties file must be byte-identical to the corresponding member of `refresh/<game>/delightfully-optimized.mrpack`. Omit this flag to build a changed candidate. Preserve the original source line endings and JDK version when comparing hashes. The historical 26.4 terrain JAR used per-entry times. The build restores those timestamps after creating the archive and checks that the payload is unchanged.

### Inputs

The default local recipe reads `voidlab/legacy/cp.txt`, `voidlab/26.3.txt` and `voidlab/26.4.txt`. It takes VulkanMod from `voidlab/research/1.21.11/mods` and Sodium from `voidlab/base/<game>/mods`. The compiler and merged intermediary JAR are discovered in the project's `.work/delight-ui/step-04/gradle-user-home` cache. The 1.21.11 build uses the Fabric Loom merged intermediary artifact from Yarn 1.21.11+build.6. The original obfuscated client cannot substitute for this artifact.

For a checkout without the lab, prepare a flat, local directory of compiler dependencies from the matching game and Fabric caches. Supply each SHA-1 entry in `inputs.json` as `<sha1>.jar`, the matching merged intermediary as `intermediary.jar` and the exact renderer filenames named by the lock. The renderer downloads and SHA-512s are in the corresponding pack's `modrinth.index.json`. Supply the JDK root explicitly when needed.

```powershell
python $builder 1.21.11 --inputs .work/optimized-inputs --jdk .work/jdk-25 --verify
```

These dependencies are compiler inputs only. The build verifies them, extracts the embedded MixinExtras and LWJGL Vulkan compile libraries into temporary storage and excludes them from the new JARs. The source handoff contains no game, renderer or third-party binaries.

## Integration checks

An archive match verifies the build contents. Before promoting any change, check mixin application and the actual renderer in the isolated game log. Compare pacing on and off with the same world, camera, resolution and settings. Exercise focus changes, menus, resize, VSync, frame limits and shutdown. Try each preset, restart, switch tiers again and restore a previously customized profile. Check for unchanged unrelated options, no outstanding restore file after success and no duplicate texture reload. Check terrain in a populated world during walking, sprinting, turns and flight at 16 and 32 chunks. An empty Void preset alone cannot establish terrain correctness or a gameplay FPS gain.
