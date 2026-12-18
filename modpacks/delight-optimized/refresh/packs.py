"""Reproduce the three private Vulkan packs using pinned archives and the module build."""
from pathlib import Path
import argparse
import importlib.util
import io
import json
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('modules', ROOT / 'source/build.py')
modules = importlib.util.module_from_spec(spec)
spec.loader.exec_module(modules)
ARCHIVE = 'delightfully-optimized.mrpack'
PINS = json.loads((ROOT / 'releases.json').read_bytes())


def assemble(game, generated):
    pin = PINS[game]
    old = ROOT / game / pin['base']
    catalog = json.loads(modules.checked(old / 'catalog.json', pin['catalogSha256']).read_bytes())
    edition, = catalog['editions']
    mod, = (m for m in edition['mods'] if m['id'] == 'delight-optimizations')
    raw = modules.checked(old / ARCHIVE, edition['archive']['sha512'], 'sha512').read_bytes()
    files = modules.entries(raw)
    index = json.loads(files['modrinth.index.json'])
    modules.require(index['versionId'] == catalog['version'] == pin['base']
                    and index['dependencies']['minecraft'] == catalog['minecraft'] == game
                    and index['name'] == edition['name'] == 'Delightfully Optimized', 'Incorrect base pack')
    filename = f'delight-optimizations-{game}-{modules.VERSION}.jar'
    previous = 'mods/' + mod['filename']
    jar = generated['mods/' + filename]
    before = modules.entries(files.pop('client-overrides/' + previous))
    after = modules.entries(jar)
    for name, data in before.items():
        if name in ('fabric.mod.json', modules.PRESENT) or name.startswith('org/delight/presentation/'):
            continue
        modules.require(after[name] == data, 'Unexpected base change to ' + name)
    for path, data in generated.items():
        key = 'client-overrides/' + path
        if path == 'mods/' + filename:
            files[key] = data
        else:
            modules.require(files[key] == data, 'Unexpected change to ' + path)
    index['versionId'] = catalog['version'] = pin['version']
    index['summary'] = 'Fabric Vulkan performance pack with native Quality and Details pages and an optional frame-time display.'
    files['modrinth.index.json'] = modules.pretty(index)
    managed = edition['managedFiles']
    managed[managed.index(previous)] = 'mods/' + filename
    managed.sort()
    mod.update(version=modules.VERSION, filename=filename, size=len(jar),
               mechanism='Adds Quality and Details pages with five presets, Restore, a player render limit, FPS graph, item and XP distances, '
                         'frame pacing and cached voxel coordinate ranges.'
                         + (' Optimizes nameplates, held items, scoreboards and translucent sorting.'
                            if game == '1.21.11' else ''))
    modules.require(managed == sorted([f['path'] for f in index['files']] +
                    [n.removeprefix('client-overrides/') for n in files if n.startswith('client-overrides/')]),
                    'Managed paths differ from archive')
    stream = io.BytesIO()
    with zipfile.ZipFile(stream, 'w') as archive:
        for name, data in sorted(files.items()):
            entry = zipfile.ZipInfo(name, (2026, 12, 18, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            archive.writestr(entry, data)
    pack = stream.getvalue()
    modules.require(modules.entries(pack) == files, 'Archive round trip failed')
    edition['archive'].update(size=len(pack), sha512=modules.digest(pack, 'sha512'))
    return {ARCHIVE: pack, 'catalog.json': (json.dumps(catalog, indent=2, ensure_ascii=False) + '\n').encode(),
            filename: jar}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', choices=['all', *PINS], nargs='?', default='all')
    parser.add_argument('--out', type=Path, default=modules.PROJECT / '.work/optimized-packs')
    parser.add_argument('--jdk', type=Path)
    parser.add_argument('--inputs', type=Path)
    parser.add_argument('--verify', action='store_true')
    args = parser.parse_args()
    args.out = args.out.resolve()
    modules.require(args.out.is_relative_to(modules.PROJECT) and not args.out.is_relative_to(modules.PACK),
                    'Use a build folder inside the project and outside the pack tree')
    args.jdk = (args.jdk or next((modules.LOOM / 'jdks').glob('*25*'))).resolve()
    if args.inputs:
        args.inputs = args.inputs.resolve()
    args.check_inputs = False
    args.out.mkdir(parents=True, exist_ok=True)
    for game in PINS if args.game == 'all' else [args.game]:
        with tempfile.TemporaryDirectory(dir=args.out) as tmp:
            generated = modules.build(game, args, Path(tmp))
            for name, data in assemble(game, generated).items():
                if args.verify and name in (ARCHIVE, 'catalog.json'):
                    modules.checked(ROOT / game / name, modules.digest(data))
                (args.out / game / name).write_bytes(data)
                print(game, modules.digest(data), name)


if __name__ == '__main__':
    main()
