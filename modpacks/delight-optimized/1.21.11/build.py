"""Package the remapped Stonecutter artifact with the pinned 1.21.11 Fabric releases."""
import hashlib
import json
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parent
jar = root.parents[2] / "delight-optimizations/versions/1.21.11/build/libs/delight-optimizations-1.21.11-0.2.1.jar"
pins = json.loads((root / "artifacts.lock.json").read_text())
name = "Delightfully Optimized"
version = "2.1.1"
loader = "0.20.1"
summary = "A Fabric performance pack for Minecraft 1.21.11 with OpenGL."
mods = [dict(id="delight-optimizations", name="Delight Optimizations", version="0.2.1",
             filename=jar.name, size=jar.stat().st_size, license="All rights reserved", source=None,
             mechanism="Reuses voxel coordinate ranges. Lithium handles overlapping shape optimizations.")]
files = []
for row in pins:
    url, hashes = row.pop("url"), row.pop("hashes")
    if not url.startswith("https://cdn.modrinth.com/data/") or len(hashes["sha512"]) != 128:
        raise ValueError(row["id"])
    files.append(dict(path="mods/" + row["filename"], hashes=hashes, downloads=[url],
                      fileSize=row["size"], env=dict(client="required", server="unsupported")))
    mods.append(row)
index = dict(formatVersion=1, game="minecraft", versionId=version, name=name, summary=summary,
             files=files, dependencies={"minecraft": "1.21.11", "fabric-loader": loader})
overrides = {
    "config/delight-optimizations.properties": b"cubePointRanges=true\nuniformPalette=false\n",
    "options.txt": b"renderDistance:12\nsimulationDistance:6\n",
    "mods/" + jar.name: jar.read_bytes(),
}
pack = root / "delightfully-optimized.mrpack"
with ZipFile(pack, "w") as archive:
    for path, data in overrides.items():
        archive.writestr(ZipInfo("client-overrides/" + path), data, compress_type=ZIP_DEFLATED)
    archive.writestr(ZipInfo("modrinth.index.json"), json.dumps(index, indent=2), compress_type=ZIP_DEFLATED)
edition = dict(id="delightfully-optimized", label=name, name=name, summary=summary,
               description="Sodium handles terrain rendering, Lithium optimizes simulation, and FerriteCore reduces memory use. Includes Entity Culling, ImmediatelyFast and Dynamic FPS.",
               mods=mods, backend="default", optimizations=dict(cubePointRanges=True, uniformPalette=False),
               archive=dict(filename=pack.name, size=pack.stat().st_size, sha512=hashlib.sha512(pack.read_bytes()).hexdigest()),
               downloadBytes=sum(f["fileSize"] for f in files),
               managedFiles=sorted(list(overrides) + [f["path"] for f in files]))
catalog = dict(version=version, minecraft="1.21.11", java=21, loader=loader,
               defaults=dict(renderDistance=12, simulationDistance=6), editions=[edition])
(root / "catalog.json").write_text(json.dumps(catalog, indent=2) + "\n")
