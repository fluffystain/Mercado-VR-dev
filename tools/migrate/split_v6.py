#!/usr/bin/env python3
# HISTORICAL: this one-off migration produced the first fragments. Since Phase 2 the fragments in
# src/ are edited directly; re-running this script would overwrite those edits.
"""One-time migration: split the live single-file game (live-v6.html) into the
layered dev repository without changing any gameplay statement.

What it does
  * Cuts the game module into fragments (*.part.js) grouped by layer:
    src/sim, src/core, src/packs/<pack>, src/platform. src/boot.js loads them in
    the order listed in src/game-files.json and runs them as ONE module, so
    hoisting, top-level await and shared names behave exactly as in the live file.
  * Moves shared look data (sky/rain/grass shaders, weather states) into the real
    ES module src/core/look.js, and each location's sky + weather mix into
    src/packs/<pack>/pack.json, so the game and the asset preview read one source.
  * Adds the Phase 1 seams: draw-list hashing and layout checksums (for parity
    tests), the asset bridge (material slots, model slots) and pack loading.

Run from the repo root:  python3 tools/migrate/split_v6.py
It overwrites src/**/*.part.js, src/core/look.js, src/packs/*/pack.json (look
section only) and index.html. Hand-written modules (boot.js, assets.js) are kept.
"""
import json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
LIVE = os.path.join(ROOT, 'tools', 'migrate', 'live-v6.html')
src = open(LIVE, encoding='utf-8').read()
lines = src.split('\n')
L = lambda a, b: '\n'.join(lines[a - 1:b])          # 1-based inclusive line range

assert lines[166] == '<script type="module">' and lines[2067] == '</script>', 'unexpected live file layout'

PACKS = [  # pack folder, legacy env id, display name, manifest prefix
    ('mercado', 'mercado', 'Mexican marketplace', 'MX'),
    ('japan', 'suburb', 'Japanese shopping district', 'JP'),
    ('london', 'city', 'London city', 'LN'),
    ('woodland', 'woods', 'European woodland walk', 'WD'),
    ('town', 'town', 'British town, residential area and park', 'TN'),
]
ENV2PACK = {e: p for p, e, _, _ in PACKS}

def node_eval(js_expr):
    """Evaluate a JS object literal with Node and return it as Python data."""
    out = subprocess.run(['node', '-e', 'process.stdout.write(JSON.stringify((' + js_expr + ')))'],
                         capture_output=True, text=True, check=True)
    return json.loads(out.stdout)

def take(pattern, text, flags=re.S):
    m = re.search(pattern, text, flags)
    assert m, 'pattern not found: ' + pattern[:60]
    return m

frag = {}   # path -> text, in load order
def put(path, text):
    assert path not in frag, path
    frag[path] = text.rstrip('\n') + '\n'

HDR = ('/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json\n'
       '   and run as one module together with the other fragments: do not import it directly. */\n')

# ---------------- imports and start-up ----------------
put('core/imports.part.js', L(168, 170))
put('platform/startup.part.js', L(171, 178))
put('core/util.part.js', L(179, 188))

# ---------------- environments: one fragment per pack ----------------
env_ranges = {'mercado': (191, 210), 'city': (211, 225), 'woods': (226, 238), 'town': (239, 263), 'suburb': (264, 276)}
looks = {}
put('core/envs.part.js', L(189, 189) + '\nconst ENVS={};')
for env, (a, b) in env_ranges.items():
    t = L(a, b)
    head = ' ' + env + ':{'
    assert t.startswith(head), env
    t = 'ENVS.' + env + '={' + t[len(head):]
    t = t.rstrip()
    if t.endswith('}},'):        # unexpected
        raise SystemExit('bad env tail ' + env)
    if env == 'suburb':
        assert t.endswith('}};'); t = t[:-2] + ';'
    else:
        assert t.endswith('},'), (env, t[-20:]); t = t[:-1] + ';'
    m = take(r'sky:(\{[^{}]*\}),', t)
    looks[env] = {'sky': node_eval(m.group(1))}
    t = t.replace(m.group(0), 'sky:__PACKS.' + ENV2PACK[env] + '.look.sky,', 1)
    put('packs/%s/env.part.js' % ENV2PACK[env], t)
put('core/env-select.part.js', L(277, 282))

# ---------------- core rendering ----------------
put('core/quality.part.js', L(283, 293))
r = L(294, 332)
look = {}
for name in ('skyVS', 'skyFS'):
    m = take(r'const ' + name + r'=`(.*?)`;', r)
    look[name] = m.group(1)
    r = r.replace(m.group(0), 'const %s=__LOOK.%s;' % (name, name), 1)
r += '\nawait __ASSETS.attach(renderer);   // Phase 1 seam: load the assets this pack uses (none yet)'
put('core/renderer.part.js', r)
put('core/materials.part.js', L(333, 407) + '\n__ASSETS.applyMaterialSlots(M);   // Phase 1 seam: replace procedural maps where a pack supplies a material set')
put('core/dev.part.js', open(os.path.join(ROOT, 'tools', 'migrate', 'dev-bridge.js'), encoding='utf-8').read())
b = L(408, 442)
old = 'function put(geo,mt,P,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1,tint=0xffffff){\n'
assert old in b
b = b.replace(old, old + ' if(__VS.suppress)return;__devPut(geo,mt,P,x,y,z,rx,ry,rz,sx,sy,sz,tint);\n', 1)
put('core/batching.part.js', b)
put('sim/collision.part.js', L(443, 457))
put('core/kit/world-pieces.part.js', L(458, 546))
put('core/kit/stalls.part.js', L(547, 663))
put('core/kit/slots.part.js', '''/* Model slots (Phase 1). Each slot wraps a procedural builder. While no pack supplies a model
   for the slot, __slot returns the builder unchanged, so the world is identical to the live game.
   When a model is supplied, the builder still runs (collision, navigation and random numbers are
   untouched) but its geometry is suppressed and the model is placed at the same spot. */
bench=__slot('bench',bench,{x:0,z:1,ry:2});
picnic=__slot('picnic',picnic,{x:0,z:1});
broadTree=__slot('tree.broadleaf',broadTree,{x:0,z:1,s:2});
conifer=__slot('tree.conifer',conifer,{x:0,z:1,s:2});
car=__slot('car',car,{x:0,z:1,ry:2});
lampPost=__slot(a=>'lamp.'+(a[2]||'default'),lampPost,{x:0,z:1});
utilPole=__slot('pole.utility',utilPole,{x:0,z:1});
bike=__slot('bike',bike,{x:0,z:1,ry:2});
stall=__slot(a=>'stall.'+((a[4]&&a[4].style)||'market'),stall,{x:0,z:1,ry:2});''')

# ---------------- location builders ----------------
put('core/builders.part.js', L(664, 664))
put('packs/mercado/build.part.js', L(665, 780))
put('packs/london/build.part.js', L(781, 802))
put('packs/woodland/build.part.js', L(803, 860))
put('packs/japan/build.part.js', L(861, 895))
put('sim/cctv.part.js', L(896, 904) + "\ncctvCam=__slot('cctv',cctvCam,{x:0,y:1,z:2,ry:3});")
put('packs/town/build.part.js', L(905, 1019))
put('core/effects/particles.part.js', L(1020, 1031))
wa = L(1032, 1038)
anchor = 'sightObs=obstacles.filter(o=>o.sight);ogBuild();'
assert anchor in wa
wa = wa.replace(anchor, anchor + '\n__devLayoutCapture();   // Phase 0: layout checksum for parity tests', 1)
put('core/world-assembly.part.js', wa)

# ---------------- simulation, characters, platform ----------------
put('sim/nav.part.js', L(1039, 1068))
put('core/characters/atlas.part.js', L(1069, 1115))
put('core/characters/skinned.part.js', L(1116, 1270))
put('core/sprites.part.js', L(1271, 1280))
put('sim/npc.part.js', L(1281, 1418))
put('sim/fauna.part.js', L(1419, 1447))
put('sim/surveillance.part.js', L(1448, 1509))
put('sim/tasks.part.js', L(1510, 1519))
put('core/audio.part.js', L(1520, 1535))
put('platform/input.part.js', L(1536, 1570))
put('sim/player.part.js', L(1571, 1605))
put('sim/suspicion.part.js', L(1606, 1637))
put('platform/hud.part.js', L(1638, 1677))
put('platform/map.part.js', L(1678, 1696))
put('platform/xr.part.js', L(1697, 1718))
w = L(1719, 1832)
m = take(r'const WSTATES=(\{.*?\});\n', w)
look['WSTATES'] = node_eval(m.group(1))
w = w.replace(m.group(0), 'const WSTATES=__LOOK.WSTATES;\n', 1)
m = take(r'const WSEQ=(\{.*?\});\n', w)
wseq = node_eval(m.group(1))
for env in wseq: looks[env]['weather'] = wseq[env]
w = w.replace(m.group(0), 'const WSEQ=Object.fromEntries(Object.values(__PACKS).map(p=>[p.envId,p.look.weather]));\n', 1)
for name in ('RAIN_VS', 'RAIN_FS', 'GRASS_VS', 'GRASS_FS'):
    m = take(r'const ' + name + r'=`(.*?)`;', w)
    look[name] = m.group(1)
    w = w.replace(m.group(0), 'const %s=__LOOK.%s;' % (name, name), 1)
put('core/weather.part.js', w)
put('platform/xr-assist.part.js', L(1833, 1868))
put('core/ambience.part.js', L(1869, 1953))
put('core/post.part.js', L(1954, 1976))
put('sim/game-flow.part.js', L(1977, 2043))
put('core/loop.part.js', L(2044, 2067))

# ---------------- write fragments ----------------
for path, text in frag.items():
    full = os.path.join(ROOT, 'src', path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    open(full, 'w', encoding='utf-8').write(HDR + text)
json.dump(list(frag.keys()), open(os.path.join(ROOT, 'src', 'game-files.json'), 'w'), indent=1)

# ---------------- look.js (real ES module, shared with the preview) ----------------
J = lambda v: json.dumps(v, ensure_ascii=False)
look_js = ['/* Shared look data: sky, rain and grass shaders and the weather states.',
           '   Used by the game (through src/boot.js) and by the asset preview, so both light',
           '   assets identically. Generated by tools/migrate/split_v6.py from the live game;',
           '   weatherLook() is hand-written and must mirror wxApply() in core/weather.part.js',
           '   (tests/test_look.py checks that). */']
for k in ('skyVS', 'skyFS', 'RAIN_VS', 'RAIN_FS', 'GRASS_VS', 'GRASS_FS', 'WSTATES'):
    look_js.append('export const %s = %s;' % (k, J(look[k])))
look_js.append(open(os.path.join(ROOT, 'tools', 'migrate', 'look-functions.js'), encoding='utf-8').read())
open(os.path.join(ROOT, 'src', 'core', 'look.js'), 'w', encoding='utf-8').write('\n'.join(look_js) + '\n')

# ---------------- pack.json (look section regenerated, the rest kept) ----------------
for pack, env, name, prefix in PACKS:
    p = os.path.join(ROOT, 'src', 'packs', pack, 'pack.json')
    data = json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {}
    data.update({'id': pack, 'envId': env, 'name': name, 'manifestPrefix': prefix, 'look': looks[env]})
    data.setdefault('uses', {'materials': {}, 'models': {}})
    open(p, 'w', encoding='utf-8').write(json.dumps(data, ensure_ascii=False, indent=1) + '\n')

# ---------------- index.html ----------------
html = L(1, 166) + '\n<script type="module" src="./src/boot.js"></script>\n' + '\n'.join(lines[2068:])
open(os.path.join(ROOT, 'index.html'), 'w', encoding='utf-8').write(html)
print('fragments:', len(frag), 'packs:', len(PACKS))
