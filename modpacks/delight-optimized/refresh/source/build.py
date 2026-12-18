"""Offline build for the first-party Delightfully Optimized preview modules."""
from __future__ import annotations

import argparse
import hashlib
import io
import json
import os
from pathlib import Path
import struct
import subprocess
import tempfile
import zipfile

HERE = Path(__file__).resolve().parent
PACK = HERE.parents[1]
PROJECT = HERE.parents[3]
REPO = next((p for p in PROJECT.parents if (p / '.git').exists()), PROJECT)
if (PROJECT / '.git').exists():
    REPO = PROJECT
LAB = PROJECT / 'voidlab'
LOOM = REPO / '.work/delight-ui/step-04/gradle-user-home'
PINS = json.loads((HERE / 'inputs.json').read_bytes())
LOADER = '7c7f9831e9f27b303d5d08decb5f4258a9f03296'
INTERMEDIARY = 'f92e61d801094766920a308cdd9d2e424b9dee37c85891cd6810540cc275feed'
EXTRAS = '5da883dc4bfb16e4ceca3f16d8c4ad937bdfb1ce337ed5ba15472d4d81dd6242'
LWJGL = '7881df91f2bb9534b36aee63a0db06405c60c1e59d35e92029487dcab226962f'
PVP_MODULES = ('sidebar', 'crowd', 'quads', 'items')
VERSION = '0.3.0-preview.7'
PRESENT = 'delight-presentation.mixins.json'
INIT = 'org.delight.presentation.Pacing'


def require(condition, message):
    if not condition:
        raise ValueError(message)


def digest(data, algorithm='sha256'):
    return hashlib.new(algorithm, data).hexdigest()


def checked(path, expected, algorithm='sha256'):
    require(digest(path.read_bytes(), algorithm) == expected, f'Hash mismatch for {path}')
    return path


def entries(data):
    with zipfile.ZipFile(io.BytesIO(data)) as jar:
        require(len(set(jar.namelist())) == len(jar.namelist()), 'Duplicate file in JAR')
        return {name: jar.read(name) for name in jar.namelist()}


def base_mod(game):
    pins = PINS[game]
    with zipfile.ZipFile(PACK / pins['baseArchive']) as pack:
        original = pack.read(pins['baseEntry'])
    require(digest(original) == pins['baseSha256'], 'Incorrect original Delight Optimizations')
    return entries(original)


def dependencies(game, inputs, temp):
    """Use a portable directory of pinned JARs or the original local lab caches."""
    pins = PINS[game]
    legacy = game == '1.21.11'
    if inputs:
        paths = {name: inputs / (name + '.jar') for name in pins['classpath']}
        renderer = inputs / pins['renderer']
    else:
        listing = LAB / ('legacy/cp.txt' if legacy else game + '.txt')
        paths = {Path(s).stem: Path(s) for s in listing.read_text().strip().split(os.pathsep)}
        if legacy:
            cache = LOOM / 'caches/fabric-loom/minecraftMaven/net/minecraft/minecraft-merged-intermediary'
            paths['intermediary'] = next(path for path in cache.glob('1.21.11-*yarn*/*.jar')
                                         if digest(path.read_bytes()) == INTERMEDIARY)
        renderer = LAB / ('research' if legacy else 'base') / game / 'mods' / pins['renderer']
    cp = [checked(paths[key], INTERMEDIARY) if key == 'intermediary'
          else checked(paths[key], key, 'sha1') for key in pins['classpath']]
    checked(renderer, pins['rendererSha256'])
    with zipfile.ZipFile(renderer) as jar:
        mod = json.loads(jar.read('fabric.mod.json'))
        require(mod['id'] == ('vulkanmod' if legacy else 'sodium'), 'Wrong renderer')
    nested = [(paths[LOADER], 'mixinextras-fabric-0.5.5.jar', EXTRAS)]
    if legacy:
        nested.append((renderer, 'lwjgl-vulkan-3.3.3.jar', LWJGL))
    for parent, name, checksum in nested:
        with zipfile.ZipFile(parent) as jar:
            raw = jar.read('META-INF/jars/' + name)
        require(digest(raw) == checksum, 'Unexpected embedded dependency ' + name)
        (temp / name).write_bytes(raw)
        cp.append(temp / name)
    return cp, renderer, mod['version']


def pretty(meta):
    return (json.dumps(meta, indent=2, sort_keys=True, ensure_ascii=False) + '\n').encode()


def optimized(game, renderer_version, base, classes, mixins, version):
    """Keep existing classes, plugin, assets and mixins from the exact rollback archive."""
    meta = json.loads(base['fabric.mod.json'])
    require(meta['id'] == 'delight-optimizations' and meta['depends']['minecraft'] == game,
            'Unexpected base mod')
    settings = json.loads(mixins.read_bytes())
    additions = {file.relative_to(classes).as_posix(): file.read_bytes()
                 for file in classes.rglob('*.class')}
    require(all(name.startswith('org/delight/presentation/') for name in additions),
            'Unexpected compiler output')
    require(INIT.replace('.', '/') + '.class' in additions, 'Missing client initializer')
    for mixin in settings['client']:
        name = (settings['package'] + '.' + mixin).replace('.', '/') + '.class'
        require(name in additions, 'Missing mixin ' + name)
    additions[PRESENT] = pretty(settings)
    require(not (base.keys() & additions.keys()), 'Base file would be overwritten')
    meta['version'] = version
    meta['mixins'].append(PRESENT)
    meta.setdefault('entrypoints', {}).setdefault('client', []).append(INIT)
    if game == '1.21.11':
        meta['depends']['vulkanmod'] = '=' + renderer_version
    else:
        meta['entrypoints']['sodium:config_api_user'] = ['org.delight.presentation.SodiumOptions']
    # Reproduce any other declared metadata differences from the approved mod build.
    meta.update(PINS[game].get('metadataChanges', {}))
    renderer_id = 'vulkanmod' if game == '1.21.11' else 'sodium'
    require(meta['depends'].get(renderer_id, '=' + renderer_version) == '=' + renderer_version,
            'Wrong renderer version in mod metadata')
    require(meta['version'] == version and meta['id'] == 'delight-optimizations', 'Wrong mod version')
    files = {**base, **additions, 'fabric.mod.json': pretty(meta)}
    buffer = io.BytesIO()
    with zipfile.ZipFile(buffer, 'w') as jar:
        for name in sorted(files, key=lambda n: (n != 'META-INF/MANIFEST.MF', n)):
            entry = zipfile.ZipInfo(name, (2026, 12, 17, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = (0o40755 if name.endswith('/') else 0o100644) << 16
            jar.writestr(entry, files[name])
    require(entries(buffer.getvalue()) == files, 'Packaged JAR changed')
    return buffer.getvalue()


def historical_times(raw):
    """Restore the original 26.4 Phase 5 JDK jar's four ZIP times, without editing payloads."""
    image = bytearray(raw)
    with zipfile.ZipFile(io.BytesIO(raw)) as jar:
        pos = jar.start_dir
        for entry in jar.infolist():
            require(image[pos:pos + 4] == b'PK\x01\x02', 'Unexpected ZIP layout')
            hour, minute, second = {
                'META-INF/': (19, 54, 12),
                'META-INF/MANIFEST.MF': (19, 54, 12),
                'fabric.mod.json': (19, 51, 30),
                'adaptive.mixins.json': (17, 55, 6),
            }.get(entry.filename, (19, 54, 10))
            value = (hour << 11) | (minute << 5) | (second // 2)
            for offset in (entry.header_offset + 10, pos + 12):
                struct.pack_into('<H', image, offset, value)
            pos += 46 + sum(struct.unpack_from('<HHH', image, pos + 28))
    require(entries(raw) == entries(image), 'Unexpected change to archive payload')
    return bytes(image)


def execute(jdk, temp, tool, *args):
    flag = '-J' if tool != 'java' else ''
    subprocess.run([jdk / 'bin' / tool, flag + '-XX:-UsePerfData',
                    flag + '-Djava.io.tmpdir=' + str(temp), *args], cwd=temp, check=True,
                   env={**os.environ, 'TEMP': str(temp), 'TMP': str(temp)})


def compile_module(jdk, temp, module, release, cp, sources):
    classes = temp / module
    classes.mkdir()
    execute(jdk, temp, 'javac', '--release', str(release), '-proc:none', '-encoding', 'UTF-8',
            '-cp', os.pathsep.join(map(str, cp)), '-d', classes, *sorted(sources))
    return classes


def tests(jdk, temp, module, release, cp, package):
    files = list((HERE / module / 'test').rglob('*Test.java'))
    require(files, 'Test sources missing')
    classes = compile_module(jdk, temp, module + '-test', release, cp, files)
    for test in sorted(files):
        execute(jdk, temp, 'java', '-Xmx512m', '-cp', os.pathsep.join(map(str, [classes, *cp])),
                package + '.' + test.stem)


def build(game, args, temp):
    legacy = game == '1.21.11'
    release = 21 if legacy else 25
    variant = game if legacy else '26.x'
    cp, renderer, renderer_version = dependencies(game, args.inputs, temp)
    base = base_mod(game)
    files = {}
    for subdir in ('common', variant):
        for config in (HERE / 'config' / subdir).glob('*.properties'):
            files['config/' + config.name] = config.read_bytes()
    require(len(files) == 2, 'Missing configuration')
    if args.check_inputs:
        print(game, 'verified base, renderer, dependencies and config files')
        return

    src = HERE / 'presentation'
    # Common logic, shared 26.x sources, then any game-specific overrides.
    roots = [src / 'common', *([] if legacy else [src / variant]), src / game]
    sources = {f.relative_to(folder): f for folder in roots for f in folder.rglob('*.java')}
    mixins = next(folder / PRESENT for folder in reversed(roots) if (folder / PRESENT).is_file())
    java = list(sources.values())
    fixtures = []
    version = VERSION
    if legacy:
        config = json.loads(mixins.read_bytes())
        for module in PVP_MODULES:
            folder = HERE.parent / 'pvp' / module
            config['client'].extend(json.loads((folder / 'mixins.json').read_bytes()))
            for path in folder.glob('*.java'):
                (fixtures if path.name.endswith('Test.java') else java).append(path)
        mixins = temp / 'mixins.json'
        mixins.write_bytes(pretty(config))

    classes = compile_module(args.jdk, temp, 'presentation', release, cp + [renderer], java)
    name = f'mods/delight-optimizations-{game}-{version}.jar'
    files[name] = optimized(game, renderer_version, base, classes, mixins, version)
    testcp = [classes, renderer, *cp]
    tests(args.jdk, temp, 'presentation', release, testcp, 'org.delight.presentation')
    if legacy:
        require(fixtures, 'Missing PvP tests')
        compiled = compile_module(args.jdk, temp, 'pvp-tests', release, testcp, fixtures)
        for test in sorted(fixtures):
            execute(args.jdk, temp, 'java', '-ea', '-cp', os.pathsep.join(map(str, [compiled, *testcp])),
                    'org.delight.presentation.' + test.stem)

    if not legacy:
        src = HERE / 'terrain'
        meta = json.loads((src / game / 'fabric.mod.json').read_bytes())
        require(meta['depends']['sodium'] == '=' + renderer_version, 'Unexpected Sodium version')
        java = (src / 'common').glob('*.java')
        classes = compile_module(args.jdk, temp, 'terrain', release, cp + [renderer], java)
        jar = temp / f'delight-adaptive-culling-{game}-prototype.5.jar'
        execute(args.jdk, temp, 'jar', '--create', '--date=2026-12-17T00:00:00Z', '--file', jar,
                '-C', src / game, 'fabric.mod.json', '-C', src / 'common', 'adaptive.mixins.json',
                '-C', classes, '.')
        raw = jar.read_bytes()
        files['mods/' + jar.name] = historical_times(raw) if game == '26.4' else raw
        tests(args.jdk, temp, 'terrain', release, [jar, renderer, *cp], 'org.delight.culling')

    if args.verify:
        with zipfile.ZipFile(HERE.parent / game / 'delightfully-optimized.mrpack') as package:
            for name, data in files.items():
                expected = package.read('client-overrides/' + name)
                require(data == expected, f'Bundled {name} differs from rebuild for {game}')
    for name, data in files.items():
        dest = args.out / game / 'client-overrides' / name
        dest.parent.mkdir(exist_ok=True, parents=True)
        dest.write_bytes(data)
        print(game, digest(data), name)
    return files


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('game', choices=['all', *PINS], nargs='?', default='all')
    parser.add_argument('--jdk', type=Path, help='Temurin JDK 25 root')
    parser.add_argument('--inputs', type=Path, help='Flat directory of the locked compiler inputs')
    parser.add_argument('--out', type=Path, default=PROJECT / '.work/optimized-refresh')
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument('--check-inputs', action='store_true', help='No compiler or tests')
    mode.add_argument('--verify', action='store_true', help='Require byte equality with embedded files')
    args = parser.parse_args()
    args.out = args.out.resolve()
    require(args.out.is_relative_to(PROJECT) and not args.out.is_relative_to(PACK),
            'Use a build folder in the project outside the pack tree')
    args.out.mkdir(parents=True, exist_ok=True)
    if args.inputs:
        args.inputs = args.inputs.resolve()
    if not args.check_inputs:
        if args.jdk is None:
            args.jdk = next((LOOM / 'jdks').glob('*25*'), None)
        require(args.jdk is not None and (args.jdk / 'bin').is_dir(), 'Specify --jdk')
        args.jdk = args.jdk.resolve()
    for game in PINS if args.game == 'all' else [args.game]:
        with tempfile.TemporaryDirectory(dir=args.out) as tmp:
            build(game, args, Path(tmp))
