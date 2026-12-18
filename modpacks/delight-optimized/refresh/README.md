# Delightfully Optimized Vulkan packs

These editions ship with Delight Client v1.4.2. Install an updated copy to keep your old instance. Previous archives remain available for repairs. Minecraft 1.21.11 now requires Vulkan 1.2 or newer through VulkanMod. Check any extra mods that require Sodium before upgrading.

| Minecraft | Pack | Files in the mod list | Rendering | Managed graphics settings |
| --- | --- | ---: | --- | ---: |
| 1.21.11 | 2.6.0 | 13 | [VulkanMod 0.6.8](https://modrinth.com/mod/vulkanmod/version/hWKRTXbQ) | 20 game + 31 mod |
| 26.3 | 2.6.1 | 27 | Vulkan, Sodium 0.9.3 | 20 game + 62 mod |
| 26.4 | 2.6.2 | 23 | Vulkan, Sodium 0.9.4 | 21 game + 55 mod |

The counts include dependencies. Use the corresponding catalog and Modrinth index for file names, versions and hashes. All three use Fabric Loader 0.20.1. All three use Delight Optimizations 0.3.0-preview.7. The 1.21.11 pack retains [multiplayer rendering optimizations](pvp/README.md). The two Sodium packs also include the Phase 5 terrain prototype. Avoid mixing renderer stacks across editions.

### Installing and updating

Use **Install updated copy** to keep the previous instance. In Downloads choose the Play button with the installed game and pack versions. It opens that copy and preserves the Home selection. An updated copy has one release suffix even when an older launcher appended several. The 1.21.11, 26.3 and 26.4 packs preserve the external mods, startup settings and rendering backends of 2.5.0, 2.5.1 and 2.5.2 respectively. Keep the earlier archives in their version folders for repairs and exact imports. To rebuild and verify all three packs with the [pinned compiler inputs](source/README.md), run `python -B modpacks/delight-optimized/refresh/packs.py all --verify` from the repository root.

## Video Settings

In **Video Settings** on 26.3 or 26.4, find **Delight Optimizations** in the same left list as Sodium. On 1.21.11 look under **Delight** in VulkanMod. Both renderers provide their own **Quality** and **Details** pages and handle pending changes with **Apply** and **Undo**. Vanilla Video Settings retains a separate fallback screen.

**Details** groups Player Limit, performance indicators and layout. The first slider is Player Limit. The leftmost value is Unlimited, the default. Other positions select 1 through 128 remote players. Try 10 in a busy lobby and use Unlimited before PvP. Other players can still attack you while out of view. With a limit, the world renderer skips preparing excess players, including their equipment and names. The game continues tracking everyone. The cap prioritizes nearby players within the camera view. Minecraft's visibility rules can further reduce the number shown.

In **Details** change **Show FPS** from Off to FPS, Graph or Advanced and Apply. Graph shows the slowest frame in each time slice. Advanced adds Vulkan presentations per second, 99th percentile frame time, heap usage, view size, chunk distance and tracked players. Pick a warning threshold, refresh interval, history length, corner, opacity and text shadow. Coordinates and server ping work independently. Coordinates appear in screenshots when enabled.

**Quality** groups Quality Preset and Restore Settings above Frame Pacing, Dropped Item Distance and XP Orb Distance. The two distance limits reduce draw work without changing pickups. From Potato to Overdrive the item limits are 24, 48, 96, 128 and Unlimited blocks. Orb limits are 16, 32, 64, 96 and Unlimited. Unlimited leaves the game's other visibility rules in effect. Frame Pacing and HUD choices survive preset changes. Choose a preset, then Apply. The first preset saves the current settings. To recover those values, check Restore Settings and Apply. The player limit is independent. Applying a preset can override simultaneous changes to managed options. Apply manual changes separately if you want them to take priority. After applying manual changes to a managed value, the selector shows Custom. Check Reapply Preset and Apply to return to the last tier and keep the original backup. Restore Settings takes priority over pending edits to item and XP distances. Changes to texture filtering, anisotropy or mipmap levels made by presets in a 26.x world are saved for the next launch. Restore before changing versions or removing contributing mods. Restart for options read only at startup.

| Preset | Render / simulation chunks | Entities | Clouds | Particles | Biome blend | Mipmaps |
| --- | --- | ---: | --- | --- | ---: | ---: |
| Potato | 6 / 5 | 50% | Off | Minimal | 0 | 0 |
| Performance | 10 / 5 | 75% | Off | Decreased | 0 | 2 |
| Balanced | 16 / 8 | 100% | Fast | All | 2 | 4 |
| Quality | 24 / 12 | 200% | Fancy | All | 4 | 4 |
| Overdrive | 32 / 16 | 500% | Fancy | All | 7 | 4 |

The profiles also adjust available filtering, shadows, weather range, lighting, animations, fluid detail, chunk scheduling, entity updates, block entities and particles. Low presets intentionally reduce detail. No preset adds terrain LOD. All request unlimited FPS and VSync off. The game can enforce hardware limits. See the [module notes and build instructions](source/README.md) for exact behavior.

## Performance checks

The independent Vulkan presentation implementation draws on the idea in [FPS to the Trash](https://modrinth.com/mod/fps-to-the-trash). Each pack defaults to `updatesPerSecond=auto` in `config/delight-presentation.properties`. The renderer can do work between display updates. Always report render throughput, presentation rate and frame-time percentiles separately. A presentation call does not measure panel scanout.

Use the packaged files on a guarded, muted disposable instance. Verify the graphics backend and driver. Compare the same camera and settings in a Void preset world at 1920 by 1080, HUD on, 70 degree FOV, uncapped and VSync off. Disable the background limiter only for the test profile. Allow 300 ticks at the expected loaded chunk count before recording 18 seconds. Use the first-party setting `off` for a pacing control. A preset change measures the combined cost of many options. Recheck on populated terrain and in motion before making gameplay performance claims.

The in-game checks exercise all five presets, restore, menu closure and texture reload behavior. Earlier Windows trials exited intermittently during 26.x resource loading. Retain startup reliability checks for both games. This preview omits ModernFix. The 2.6.x change prevents a preset from forcing a live texture atlas reload in a 26.x world. The native settings screen still owns manual resource changes. An intermittent Windows 0xc0000005 exit also occurred without ModernFix at 26.3 startup and during a 26.4 texture reload after saving Potato. The latter retained the backup and selected settings on disk. Earlier 26.x runs showed the same type of startup exit before presets existed. No root cause is established.
