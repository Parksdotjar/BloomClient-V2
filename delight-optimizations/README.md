# Delight Optimizations

A standalone client-side Fabric mod for Minecraft Java **26.3** and Java **25**. It targets allocation during chunk saves and voxel-shape calculations. Both experiments are off on first install.

## Try it in a test instance

The `build/distributions/delight-optimizations-0.1.0-test-instance.zip` bundle contains the JAR and the opt-in config together. Extract it into a **test instance’s game directory** (the directory containing `mods` and `config`) to try both experiments. To choose the switches manually, use the following steps.

1. Use a Minecraft 26.3 instance with Fabric Loader 0.20.1. Put `build/libs/delight-optimizations-0.1.0.jar` into that instance’s `mods` folder.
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

## Build from a clean checkout on Windows x64

Install JDK 25, Gradle 9.6, and PowerShell 7. Install a Minecraft 26.3 instance with Fabric Loader 0.20.1 in Delight Client. This supplies the official Minecraft client, game libraries, and Fabric libraries. The build uses these as compile-time dependencies. Only Delight's own classes, assets, metadata, and license enter its JAR.

From the repository root, run the following block. When prompted, enter the launcher's shared Minecraft directory containing the `libraries` and `versions` folders. The block reads Mojang's metadata for this exact release and checks the installed JARs against the game metadata and Fabric's Maven checksums. It writes the Gradle input into the module's build directory.

```powershell
$ErrorActionPreference = 'Stop'
$cache = (Resolve-Path (Read-Host 'Shared Minecraft directory')).Path
$metadata = Invoke-RestMethod 'https://piston-meta.mojang.com/mc/game/version_manifest_v2.json'
$release = $metadata.versions | Where-Object { $_.id -eq '26.3' -and $_.type -eq 'release' }
$build = (New-Item -ItemType Directory -Force 'delight-optimizations/build/platform').FullName
$versionFile = Join-Path $build '26.3.json'
Invoke-WebRequest $release.url -OutFile $versionFile
function VerifiedJar($path, $hash) {
    if ((Get-FileHash -LiteralPath $path -Algorithm SHA1).Hash -ine $hash) { throw "Checksum mismatch in $path" }
    (Resolve-Path -LiteralPath $path).Path
}
$null = VerifiedJar $versionFile $release.sha1
$game = Get-Content $versionFile -Raw | ConvertFrom-Json
$vanilla = @(
    VerifiedJar (Join-Path $cache 'versions/26.3/26.3.jar') $game.downloads.client.sha1
    foreach ($library in $game.libraries) {
        $file = $library.downloads.artifact
        if (!$file) { continue }
        $path = Join-Path $cache "libraries/$($file.path)"
        if (Test-Path -LiteralPath $path -PathType Leaf) { VerifiedJar $path $file.sha1 }
    }
)
$fabric = Invoke-RestMethod 'https://meta.fabricmc.net/v2/versions/loader/26.3/0.20.1/profile/json'
$loader = foreach ($library in $fabric.libraries) {
    $group, $name, $version = $library.name.Split(':')
    $relative = "$($group.Replace('.', '/'))/$name/$version/$name-$version.jar"
    $checksum = (Invoke-RestMethod "https://maven.fabricmc.net/$relative.sha1").Trim().Split(' ')[0]
    VerifiedJar (Join-Path $cache "libraries/$relative") $checksum
}
$platform = Join-Path $build 'platform.json'
@{ game = $game; vanillaClasspath = $vanilla; fabricClasspath = @($loader) } |
    ConvertTo-Json -Depth 60 | Set-Content $platform -Encoding utf8NoBOM
gradle -p delight-optimizations "-PlabPlatform=$platform" build --offline
```

The release JAR is `delight-optimizations/build/libs/delight-optimizations-0.1.0.jar`. Use `python -B modpacks/delight-optimized/build.py --check` to compare it and the pack against the release lock.

The build executes Java parity tests for the native palette encoder and voxel coordinates as well as settings precedence and malformed files. Run the isolated coordinate-allocation check with `gradle -p delight-optimizations "-PlabPlatform=$platform" runCubePointRangesTest --offline --args="--measure-allocations"`. This counts thread-allocated bytes when a million results must remain observable. JVM escape analysis and actual hit rates can make the effect smaller in gameplay.
