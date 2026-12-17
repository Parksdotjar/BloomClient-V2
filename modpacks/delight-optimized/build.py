"""Build the featured .mrpack files from reviewed inputs. Python 3.11+, standard library."""
import argparse
import hashlib
import io
import json
from pathlib import Path
import re
import urllib.parse
import urllib.request
import zipfile


HERE = Path(__file__).resolve().parent
MOD = HERE.parents[1] / "delight-optimizations"
DIST = HERE / "archives"
UA = "DelightOptimizedPacks/1.0 (+https://github.com/Parksdotjar/BloomClient-V2)"


def json_bytes(value):
    return (json.dumps(value, indent=2, ensure_ascii=False) + "\n").encode()


def fetch(url, limit):
    parsed = urllib.parse.urlsplit(url)
    trusted = {"api.modrinth.com", "cdn.modrinth.com", "piston-meta.mojang.com", "meta.fabricmc.net"}
    if parsed.scheme != "https" or parsed.netloc not in trusted:
        raise ValueError(f"Unexpected origin {parsed.netloc}")
    request = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(request, timeout=40) as response:
        if response.geturl() != url:
            raise ValueError(f"Unexpected redirect for {url}")
        data = response.read(limit + 1)
    if len(data) > limit:
        raise ValueError(f"Download exceeds declared limit for {url}")
    return data


def json_url(url):
    return json.loads(fetch(url, 16 * 1024 * 1024))


def verify_target(lock):
    manifest = json_url("https://piston-meta.mojang.com/mc/game/version_manifest_v2.json")
    entry = next(row for row in manifest["versions"] if row["id"] == lock["minecraft"])
    body = fetch(entry["url"], 4 * 1024 * 1024)
    game = json.loads(body)
    if (entry["type"] != "release" or hashlib.sha1(body).hexdigest() != entry["sha1"]
            or game["id"] != lock["minecraft"] or game["javaVersion"]["majorVersion"] != lock["java"]):
        raise ValueError("Mojang release metadata differs from the pack target")
    fabric = json_url(f"https://meta.fabricmc.net/v2/versions/loader/{game['id']}/{lock['loader']}")
    if fabric["loader"]["version"] != lock["loader"] or not fabric["loader"]["stable"]:
        raise ValueError("Fabric did not report the pinned stable loader")


def verify_upstream(pin, lock):
    version = json_url(f"https://api.modrinth.com/v2/version/{pin['versionId']}")
    primary = [f for f in version["files"] if f["primary"]]
    if (version["version_type"] != "release" or version["project_id"] != pin["projectId"] or version["id"] != pin["versionId"]
            or lock["minecraft"] not in version["game_versions"] or "fabric" not in version["loaders"]
            or version["version_number"] != pin["version"] or len(primary) != 1):
        raise ValueError(f"Version or target mismatch for {pin['filename']}")
    f = primary[0]
    if any(pin[k] != f[k] for k in ("filename", "size", "url", "hashes")):
        raise ValueError(f"Modrinth file changed for {pin['filename']}")
    data = fetch(pin["url"], pin["size"])
    if (len(data) != pin["size"] or any(
            hashlib.new(alg, data).hexdigest() != pin["hashes"][alg] for alg in ("sha1", "sha512"))):
        raise ValueError(f"CDN file failed integrity verification for {pin['filename']}")
    with zipfile.ZipFile(io.BytesIO(data)) as jar:
        fabric = json.loads(jar.read("fabric.mod.json"))
    if fabric["id"] != pin["modId"] or fabric.get("environment", "*") == "server":
        raise ValueError(f"Unexpected Fabric metadata in {pin['filename']}")
    return version["dependencies"]


def source_digest():
    """Identify the actual uncommitted sources, independent of Git checkout line endings."""
    h = hashlib.sha256()
    files = [MOD / name for name in ("build.gradle", "settings.gradle", "LICENSE")]
    files.extend(p for p in (MOD / "src/main").rglob("*") if p.is_file())
    for path in sorted(files, key=lambda p: p.as_posix()):
        data = path.read_bytes().replace(b"\r\n", b"\n")
        h.update(path.relative_to(MOD).as_posix().encode() + b"\0")
        h.update(hashlib.sha256(data).digest())
    return h.hexdigest()


def runtime_jar(lock):
    own = lock["delight"]
    path = MOD / "build/libs" / f"delight-optimizations-{own['version']}.jar"
    if path.is_file():
        if source_digest() != own["sourceSha256"]:
            raise ValueError("Local mod sources differ from the locked release.")
        data = path.read_bytes()
    else:
        # Archived JARs have their own source revision. The live Stonecutter sources
        # build a newer version and must never substitute for this exact binary.
        packed = (DIST / "delightfully-optimized.mrpack").read_bytes()
        expected = json.loads((HERE / "catalog.json").read_bytes())
        if (expected["delightSourceSha256"] != own["sourceSha256"] or
                hashlib.sha512(packed).hexdigest() != expected["editions"][0]["archive"]["sha512"]):
            raise ValueError("Archived pack differs from its release catalog.")
        with zipfile.ZipFile(io.BytesIO(packed)) as archive:
            data = archive.read("client-overrides/mods/" + path.name)
    if hashlib.sha256(data).hexdigest() != own["sha256"]:
        raise ValueError("Delight JAR or its sources changed. Rebuild and review before updating the lock.")
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        m = json.loads(z.read("fabric.mod.json"))
        if (m["id"] != "delight-optimizations" or m["version"] != own["version"]
                or m["depends"]["minecraft"] != lock["minecraft"]):
            raise ValueError("Unexpected first-party mod identity or Minecraft target")
    return path.name, data


def index_file(pin):
    name = pin["filename"]
    if not re.fullmatch(r"[\w.+-]+\.jar", name):
        raise ValueError(f"Invalid JAR filename {name}")
    if urllib.parse.urlsplit(pin["url"]).netloc != "cdn.modrinth.com":
        raise ValueError("Third-party JARs must use the Modrinth CDN")
    return {
        "path": "mods/" + name,
        "hashes": pin["hashes"],
        "fileSize": pin["size"],
        "downloads": [pin["url"]],
        "env": {"client": "required", "server": "unsupported"},
    }


def optimization_properties(switches):
    keys = ("uniformPalette", "cubePointRanges")
    if set(switches) != set(keys) or any(type(switches[key]) is not bool for key in keys):
        raise ValueError("Both Delight optimization switches must be explicit booleans")
    comment = ("# Opt in to both experimental paths on the next launch of this instance."
               if all(switches.values()) else "# Choose the experimental paths to apply on the next launch of this instance.")
    lines = [comment, *(f"{key}={str(switches[key]).lower()}" for key in keys)]
    return ("\n".join(lines) + "\n").encode()


def build(manifest, edition, lock, jar):
    slug = edition["id"]
    if not re.fullmatch(r"[a-z0-9-]+", slug) or edition["backend"] not in ("default", "opengl", "vulkan"):
        raise ValueError("Invalid edition ID or graphics backend")
    slugs = manifest["core"] + edition["mods"]
    pins = [lock["artifacts"][s] for s in slugs]
    if len({p["projectId"] for p in pins}) != len(pins):
        raise ValueError("Duplicate project in edition")
    index = {
        "formatVersion": 1, "game": "minecraft", "versionId": manifest["version"],
        "name": edition["name"], "summary": edition["summary"],
        "files": [index_file(pin) for pin in pins],
        "dependencies": {"minecraft": lock["minecraft"], "fabric-loader": lock["loader"]},
    }
    options = [f"version:{lock['worldDataVersion']}",
               'graphicsPreset:"custom"', "prioritizeChunkUpdates:1", "cloudRange:64",
               "textureFiltering:1", "maxAnisotropyBit:1",
               f"renderDistance:{manifest['defaults']['renderDistance']}",
               f"simulationDistance:{manifest['defaults']['simulationDistance']}"]
    if edition["backend"] != "default":
        options.append(f'preferredGraphicsBackend:"{edition["backend"]}"')
    first_party, data = jar
    overrides = {
        f"mods/{first_party}": data,
        "config/delight-optimizations.properties": optimization_properties(edition["optimizations"]),
        "options.txt": ("\n".join(options) + "\n").encode(),
    }
    entries = {"modrinth.index.json": json_bytes(index)}
    entries.update({"client-overrides/" + name: content for name, content in overrides.items()})
    output = io.BytesIO()
    with zipfile.ZipFile(output, "w") as z:
        for name, content in sorted(entries.items()):
            info = zipfile.ZipInfo(name, (1980, 1, 1, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            z.writestr(info, content, compress_type=zipfile.ZIP_STORED)
    packed = output.getvalue()
    name = f"{slug}.mrpack"
    details = dict(edition)
    details["mods"] = [
        {"name": "Delight Optimizations", "id": "delight-optimizations",
         "version": lock["delight"]["version"], "filename": first_party, "size": len(data),
         "license": "All rights reserved", "source": None,
         "mechanism": ("Reuses immutable voxel coordinate ranges. Lithium owns the overlapping save and shape hooks."
                       if edition["optimizations"]["cubePointRanges"] else
                       "Installed with experimental hooks disabled. Owners can opt in through the instance configuration.")}
    ] + [
        {"name": p["name"], "id": p["modId"], "version": p["version"], "filename": p["filename"],
         "size": p["size"], "license": p["license"], "source": f"https://modrinth.com/mod/{s}/version/{p['versionId']}",
         "mechanism": p["mechanism"]} for s, p in zip(slugs, pins)
    ]
    details["archive"] = {"filename": name, "size": len(packed), "sha512": hashlib.sha512(packed).hexdigest()}
    details["downloadBytes"] = sum(p["size"] for p in pins)
    details["managedFiles"] = sorted(set(overrides) | {f["path"] for f in index["files"]})
    return name, packed, details


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Check existing outputs byte-for-byte without writing")
    parser.add_argument("--verify-upstream", action="store_true", help="Revalidate target, Modrinth requirements and CDN bytes")
    args = parser.parse_args()
    manifest = json.loads((HERE / "editions.json").read_bytes())
    lock = json.loads((HERE / "artifacts.lock.json").read_bytes())
    if any(manifest[k] != lock[k] for k in ("minecraft", "loader")):
        raise ValueError("Pack version constraints differ from the artifact lock")
    jar = runtime_jar(lock)
    catalog = {k: manifest[k] for k in ("version", "minecraft", "loader", "defaults")}
    catalog.update(java=lock["java"], delightSourceSha256=lock["delight"]["sourceSha256"], editions=[])
    outputs = {}
    dependencies = {}
    if args.verify_upstream:
        verify_target(lock)
    for edition in manifest["editions"]:
        pins = [lock["artifacts"][s] for s in manifest["core"] + edition["mods"]]
        if args.verify_upstream:
            projects = {p["projectId"]: p["versionId"] for p in pins}
            for pin in pins:
                key = pin["versionId"]
                if key not in dependencies:
                    dependencies[key] = verify_upstream(pin, lock)
                for dep in dependencies[key]:
                    project, version = dep.get("project_id"), dep.get("version_id")
                    present = project in projects if project else version in projects.values()
                    matches = present and (not version or version in projects.values())
                    if ((dep["dependency_type"] == "required" and not matches)
                            or (dep["dependency_type"] == "incompatible" and matches)):
                        raise ValueError(f"Unsatisfied dependency for {key}: {dep}")
        name, body, detail = build(manifest, edition, lock, jar)
        outputs[DIST / name] = body
        catalog["editions"].append(detail)
    outputs[HERE / "catalog.json"] = json_bytes(catalog)
    for path, body in outputs.items():
        if args.check:
            if path.read_bytes() != body:
                raise SystemExit(f"Artifact differs: {path}")
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(body)
        print(f"{path.relative_to(HERE)}  {len(body):,} bytes")


if __name__ == "__main__":
    main()
