# Delight Optimizations

Delight Optimizations is a client-side Fabric mod. Stonecutter shares the coordinate cache across 1.21.11, 26.3 and 26.4. Only the modern targets include the palette mixin. Both switches default to off outside the curated pack.

## Installation

1. Use Fabric Loader 0.20.1 and the matching release JAR from the build instructions below.
2. Copy [the example settings](examples/delight-optimizations.properties) into the instance’s `config` folder. Keep the filename `delight-optimizations.properties`. The example enables both changes. Set either value to `false` to try the other on its own.
3. Restart the game. The game log records an `Applied` line when Fabric transforms each eligible target. When Lithium is installed, Delight leaves section packing and the cube-shape coordinate cache to Lithium. The coordinate-sharing hook in shape mergers can still run. This conservative rule also applies to customized Lithium configurations.

To undo the change, close the game and remove the JAR, or add `disabled=true` to the config and relaunch. JVM switches such as `-Ddelight.optimizations.uniformPalette=true` override the matching file setting. The global `disabled` switch takes priority over both features. Config is read once at startup with an 8 KiB limit. The mod requires only Fabric Loader and the game. No companion launcher, account, server plugin, Fabric API or diagnostic mod is required.

## What the two switches do

| Switch | Game operation | What changes |
| --- | --- | --- |
| `uniformPalette` | Saving a uniform block or biome section | Vanilla prepares one index per entry even when all 4,096 block indices or 64 biome indices are zero. For the exact native single-value case, the mod populates the destination palette once and supplies a private, reusable array of the correct length. The game still writes its own save format under its normal container lock. |
| `cubePointRanges` | Constructing coordinate lists for voxel shapes or their mergers | Common subdivision counts (1–32) reuse immutable instances of the game’s own `CubePointRange` class. Values outside that range still run the original constructor. The coordinates, exceptions and collision calculations come from the game. |

The palette hook intercepts one call to `PalettedContainer.reencodeContents` inside `pack`. It falls back for multi-value palettes, other storage implementations, other section lengths or a nonempty destination. Two private arrays retain 16.25 KiB of element data in total. The shape hooks intercept `new CubePointRange` in `CubeVoxelShape.getCoords` and `DiscreteCubeMerger.<init>`. The pool retains 32 small objects after first use. Mods that depend on reference identity or add mutable fields to shape coordinates need separate compatibility testing.

## Why these paths

In an earlier 16-chunk vanilla flight, the palette re-encoding call inside `pack` accounted for 1,494 sampled allocations with 2.41 GB of estimated allocation weight (8.04% of the recording). That includes multi-value sections, which remain on the vanilla path. The same flight sampled 44 coordinate allocations in `CubeVoxelShape.getCoords` with about 52.8 MB of weight. A separate optimized-stack recording sampled seven in the merger constructor with about 7.3 MB of weight. JFR weights estimate transient allocations over time. They cannot predict resident RAM savings or an FPS gain.

## Build with Stonecutter

Use Gradle 9.8.0 with JDK 25 and a Java 21 toolchain for the legacy target. Each task builds one Minecraft version. The legacy release uses Loom remapping to intermediary names. Use the remapped JAR in versions/1.21.11/build/libs for distribution.

```powershell
gradle -p delight-optimizations :1.21.11:remapJar
gradle -p delight-optimizations :26.3:jar :26.4:jar
python -B modpacks/delight-optimized/1.21.11/build.py
```

The checked-in 26.3 and 26.4 packs keep their original locked JARs. A new mod build requires a separately reviewed pack release before changing those pins.
