# Delightfully Optimized

One Fabric modpack for Minecraft 26.3, Fabric Loader 0.20.1 and Java 25. Install it from the launcher’s Modrinth modpack list or import [the archive](archives/delightfully-optimized.mrpack) into a fresh instance.

The [catalog](catalog.json) lists the exact mods, versions and licenses. Default render distance is 16 chunks, simulation distance is 8, and Minecraft selects the graphics backend. The first-party mod enables both optimization switches and defers overlapping hooks to Lithium.

Rebuild the first-party JAR with JDK 25 and Gradle 9.6 using the [mod build instructions](../../delight-optimizations/README.md). From the repository root run:

```powershell
python -B modpacks/delight-optimized/build.py --verify-upstream
python -B modpacks/delight-optimized/build.py --check
```
