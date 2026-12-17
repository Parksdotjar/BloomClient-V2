# Delightfully Optimized

Choose **Add from Delight** and select the pack. The release selector changes the installation target and the displayed dependency list together. File imports get the curated policy only on an exact archive match. Repair uses the original release recorded on the instance.

| Minecraft | Pack | Java | Delight Optimizations | Render / simulation |
| --- | --- | --- | --- | --- |
| [26.4](26.4/catalog.json) | 2.1.0 | 25 | 0.2.0 | 16 / 8 |
| [26.3](catalog.json) | 2.0.0 | 25 | 0.1.0 | 16 / 8 |
| [1.21.11](1.21.11/catalog.json) | 2.1.1 | 21 | 0.2.1 | 12 / 6 |

All three use Fabric Loader 0.20.1. Keep the Minecraft version and pack release ID distinct. Each release ID names one immutable archive. New releases must be registered in the native archive selection and repair logic and the launcher catalog. Keep cross-version installs separate to protect saves.

## Legacy Minecraft

The 1.21.11 OpenGL build uses pinned Modrinth URLs and hashes. The launcher downloads the third-party mods during installation. See the [Stonecutter instructions](../../delight-optimizations/README.md) to produce the first-party JAR and assemble the archive. Gameplay compatibility and performance are unverified.

## Archived releases

The root manifest and lock describe Minecraft 26.3. The 26.4 directory contains the corresponding release files. The source digests on these historical releases refer to their original mod revisions. Keep those digests and the matching binaries together.
