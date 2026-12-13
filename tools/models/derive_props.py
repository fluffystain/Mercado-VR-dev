#!/usr/bin/env python3
"""Game-ready LODs for the ChatGPT programmatic pack (bench, mango, watermelon, corn, pigeon).

The sources are built from named primitives (boxes, rods, ellipsoids), so each LOD is rebuilt from those
primitives at a chosen tessellation instead of being decimated: shapes and colours survive, corn kernels become
a bumped, two-tone cob surface, and each output has one draw call per material (per body part for the pigeon).
Colours are stored as vertex colours (linear); the engine supplies the PBR material (pack.json).

  python3 tools/models/derive_props.py            rebuild the outputs whose source or this script changed
Needs numpy only. Outputs are small and committed under public/assets (no CI step needed).
"""
import hashlib, json, math, os, struct
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'art-src/packs/mercado/models')
OUT = os.path.join(ROOT, 'public/assets/packs/mercado/models')
# name -> (source file, output stem)
ASSETS = {'bench': ('mx_park_bench_v1.glb', 'mx_park_bench'), 'mango': ('mx_mango_display_v1.glb', 'mx_mango_display'),
          'watermelon': ('mx_watermelon_display_v1.glb', 'mx_watermelon_display'), 'corn': ('mx_corn_display_v1.glb', 'mx_corn_display'),
          'pigeon': ('mx_pigeon_modular_v1.glb', 'mx_pigeon')}

# ---------------------------------------------------------------- source reading
def read(path):
    b = open(path, 'rb').read(); n = struct.unpack_from('<I', b, 12)[0]
    g = json.loads(b[20:20 + n]); binc = b[28 + n:]
    def arr(i):
        a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; off = v.get('byteOffset', 0) + a.get('byteOffset', 0)
        dt = {5126: '<f4', 5125: '<u4', 5123: '<u2', 5121: 'u1'}[a['componentType']]; k = {'SCALAR': 1, 'VEC3': 3}[a['type']]
        return np.frombuffer(binc, dt, a['count'] * k, off).reshape(-1, k)
    parts = []
    for nd in g['nodes']:
        if 'mesh' not in nd: continue
        M = np.array(nd.get('matrix', np.eye(4).ravel()), float).reshape(4, 4).T
        p = g['meshes'][nd['mesh']]['primitives'][0]
        mt = g['materials'][p['material']]
        parts.append({'name': nd['name'], 'mat': mt['name'], 'M': M, 'v': arr(p['attributes']['POSITION']).astype(float),
                      'f': arr(p['indices']).astype(int).reshape(-1, 3),
                      'c': np.array(mt['pbrMetallicRoughness'].get('baseColorFactor', [1, 1, 1, 1])[:3], float)})
    return parts

def lin(rgb):   # sRGB 0-255 -> linear
    c = np.array(rgb, float) / 255
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)

def srgb_fix(c):
    """The generator wrote sRGB palette values into baseColorFactor (which glTF reads as linear)."""
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)

def shade(name, v):   # a stable per-piece brightness, +-v
    h = int(hashlib.md5(name.encode()).hexdigest()[:8], 16) / 0xffffffff
    return 1 + (h * 2 - 1) * v

# ---------------------------------------------------------------- primitives: (verts, faces, colours per vertex), flat or smooth
def apply(M, v): return v @ M[:3, :3].T + M[:3, 3]

def flat(v, f, c):
    """Unindexed triangles with face normals. c is (3,) or per face (n,3)."""
    t = v[f].reshape(-1, 3); n = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    n /= np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]
    cc = np.broadcast_to(c, (len(f), 3)) if np.ndim(c) == 1 else c
    return t, np.repeat(n, 3, 0), np.repeat(cc, 3, 0)

def smooth(v, f, c):
    """Indexed mesh with averaged normals, expanded to triangles. c per vertex, per face or (3,)."""
    n = np.zeros_like(v); fn = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]])
    for k in range(3): np.add.at(n, f[:, k], fn)
    n /= np.maximum(np.linalg.norm(n, axis=1), 1e-12)[:, None]
    if np.ndim(c) == 1: col = np.tile(c, (len(f) * 3, 1))
    elif len(c) == len(v): col = c[f].reshape(-1, 3)
    else: col = np.repeat(c, 3, 0)
    return v[f].reshape(-1, 3), n[f].reshape(-1, 3), col

def sphere(nu, nv):
    """Unit sphere, poles on +-y, nu around, nv rings of faces."""
    V = [[0, -1, 0]]
    for j in range(1, nv):
        a = -math.pi / 2 + math.pi * j / nv
        V += [[math.cos(a) * math.sin(2 * math.pi * i / nu), math.sin(a), math.cos(a) * math.cos(2 * math.pi * i / nu)] for i in range(nu)]
    V.append([0, 1, 0]); top = len(V) - 1; F = []
    r = lambda j, i: 1 + (j - 1) * nu + i % nu
    for i in range(nu): F.append([0, r(1, i + 1), r(1, i)]); F.append([top, r(nv - 1, i), r(nv - 1, i + 1)])
    for j in range(1, nv - 1):
        for i in range(nu): F.append([r(j, i), r(j, i + 1), r(j + 1, i + 1)]); F.append([r(j, i), r(j + 1, i + 1), r(j + 1, i)])
    return np.array(V, float), np.array(F, int)

def ellipsoid(part, nu, nv, col):
    lo, hi = part['v'].min(0), part['v'].max(0)
    v, f = sphere(nu, nv); v = v * (hi - lo) / 2 + (hi + lo) / 2
    return smooth(apply(part['M'], v), f, col)

def rod(part, k, col):
    lo, hi = part['v'].min(0), part['v'].max(0); r = (hi[0] - lo[0]) / 2
    a = np.arange(k) * 2 * math.pi / k; ring = np.c_[np.cos(a) * r, np.sin(a) * r]
    v = np.vstack([np.c_[ring, np.full(k, lo[2])], np.c_[ring, np.full(k, hi[2])], [[0, 0, lo[2]], [0, 0, hi[2]]]])
    f = []
    for i in range(k):
        j = (i + 1) % k
        f += [[i, j, k + j], [i, k + j, k + i], [2 * k, j, i], [2 * k + 1, k + i, k + j]]
    return flat(apply(part['M'], v), np.array(f), col)

def box(part, col): return flat(apply(part['M'], part['v']), part['f'], col)

# ---------------------------------------------------------------- per-asset builders: lod -> {material: [chunks]}
def put(out, mat, chunk): out.setdefault(mat, []).append(chunk)

def crate(out, parts, lod):
    for p in parts:
        if p['mat'] != 'wood': continue
        if lod == 2 and p['name'].endswith('0') and not p['name'].startswith('wood__base'):   # one taller board per side
            lo, hi = p['v'].min(0), p['v'].max(0); v = p['v'].copy(); v[:, 1] = np.where(v[:, 1] > (lo[1] + hi[1]) / 2, hi[1] + .065, lo[1])
            put(out, 'wood', box({**p, 'v': v}, lin([150, 100, 55]) * shade(p['name'], .2)))
        elif lod < 2 or p['name'].startswith('wood__base'):
            put(out, 'wood', box(p, lin([150, 100, 55]) * shade(p['name'], .22)))

def bench(parts, lod):
    out = {}
    for p in parts:
        n = p['name']
        if p['mat'] == 'wood':
            put(out, 'wood', box(p, lin([132, 88, 52]) * shade(n, .2)))
        else:
            c = lin([46, 54, 50]) * shade(n, .1)
            if 'foot' in n:
                if lod < 2: put(out, 'metal', box(p, c))
            else:
                if lod == 2 and 'arm' in n and int(n[-1]) % 2: continue
                q = p
                if lod == 2 and 'arm' in n:   # stretch the kept segments to close the gaps
                    v = p['v'].copy(); v[:, 2] *= 2.1; q = {**p, 'v': v}
                put(out, 'metal', rod(q, (10, 6, 4)[lod], c))
    return out

def mango(parts, lod):
    out = {}; crate(out, parts, lod)
    nu, nv = ((12, 8), (7, 5), (5, 3))[lod]
    for p in parts:
        if p['mat'] != 'fruit': continue
        lo, hi = p['v'].min(0), p['v'].max(0); v, f = sphere(nu, nv); u = v.copy()
        v[:, 0] += .16 * u[:, 1] ** 2 - .07                 # the kidney curve
        k = 1 - .14 * np.clip(u[:, 1], 0, 1) ** 2; v[:, 0] *= k; v[:, 2] *= k   # narrower shoulder
        v = v * (hi - lo) / 2 + (hi + lo) / 2
        base = srgb_fix(p['c']); red = lin([196, 62, 34]); green = lin([128, 150, 46])
        blush = np.clip((u[:, 0] * .8 + u[:, 1] * .9) - .05, 0, 1)[:, None]
        g = np.clip(-u[:, 1] - .35, 0, 1)[:, None]
        col = base * (1 - blush) + red * blush; col = col * (1 - g) + green * g
        put(out, 'fruit', smooth(apply(p['M'], v), f, col))
    return out

def watermelon(parts, lod):
    out = {}; crate(out, parts, lod)
    nu, nv = ((36, 12), (27, 8), (10, 6))[lod]
    dark, light = lin([32, 78, 30]), lin([108, 150, 58])
    for i in ('0', '1'):
        halves = [p for p in parts if p['name'].startswith('rind') and p['name'].endswith('__' + i)]
        lo = np.min([apply(p['M'], p['v']).min(0) for p in halves], 0); hi = np.max([apply(p['M'], p['v']).max(0) for p in halves], 0)
        # long axis along z, poles at the two ends, stripes running end to end
        v, f = sphere(nu, nv); v = v[:, [0, 2, 1]]; f = f[:, [0, 2, 1]]
        fc = v[f].mean(1); ang = np.arctan2(fc[:, 1], fc[:, 0])
        if lod < 2:
            s = np.sin(ang * 9 + 1.3 * np.sin(fc[:, 2] * 9 + int(i) * 2))
            col = np.where((s > .25)[:, None], light, dark)
        else:
            col = np.tile((dark * 2 + light) / 3, (len(f), 1))
        col = col * (1 + .25 * np.clip(-fc[:, 1] - .7, 0, 1)[:, None])
        put(out, 'fruit', smooth(v * (hi - lo) / 2 + (hi + lo) / 2, f, col))
    return out

def cob(p, lod, ix):
    """A kernelled cob: rows along z, columns around; LOD0 raises each kernel's centre."""
    lo, hi = p['v'].min(0), p['v'].max(0); c = apply(p['M'], np.array([(lo + hi) / 2]))[0]
    rad, ln = (hi[0] - lo[0]) / 2 + .001, hi[2] - lo[2]
    cols, rows = ((10, 10), (8, 5), (6, 3))[lod]
    gold, deep = lin([246, 196, 58]), lin([196, 138, 30])
    def pt(a, t, k=1.0):
        r = rad * k * max(0, 1 - abs(2 * t - 1) ** 3.2) ** .5 * (1 - .18 * t)
        return c + [r * math.cos(a), r * math.sin(a), (t - .5) * ln]
    V, F, C = [], [], []
    def tri(a, b, d, col): n = len(V); V.extend([a, b, d]); F.append([n, n + 1, n + 2]); C.append(col)
    for j in range(rows):
        t0, t1 = .02 + .96 * j / rows, .02 + .96 * (j + 1) / rows
        for i in range(cols):
            a0 = 2 * math.pi * (i + (j % 2) * .5) / cols; a1 = a0 + 2 * math.pi / cols
            q = [pt(a0, t0), pt(a1, t0), pt(a1, t1), pt(a0, t1)]
            jit = shade(f'k{ix}-{i}-{j}', .16)
            if lod == 0:
                m = pt((a0 + a1) / 2, (t0 + t1) / 2, 1.14)
                for k in range(4): tri(q[k], q[(k + 1) % 4], m, (gold if k in (1, 2) else deep * 1.2) * jit)
            else:
                col = (gold if (i + j) % 2 else deep * 1.25) * jit
                tri(q[0], q[1], q[2], col); tri(q[0], q[2], q[3], col)
    for t, flip in ((.02, True), (.98, False)):
        for i in range(cols):
            a0 = 2 * math.pi * i / cols; a1 = a0 + 2 * math.pi / cols; e = [pt(a0, t), pt(a1, t), c + [0, 0, (t - .5) * ln]]
            tri(*(e[::-1] if flip else e), deep)
    return flat(np.array(V), np.array(F), np.array(C))

def corn(parts, lod):
    out = {}; crate(out, parts, lod)
    for ix, p in enumerate(p for p in parts if p['mat'] == 'cob'): put(out, 'fruit', cob(p, lod, ix))
    nu, nv = ((8, 5), (5, 3), (4, 2))[lod]
    for p in parts:
        if p['mat'] == 'husk': put(out, 'fruit', ellipsoid(p, nu, nv, lin([112, 146, 54]) * shade(p['name'], .2)))
    return out

PIGEON_SCALE = .7
PIVOTS = {'body': (0, .13, 0), 'head': (0, .205, .06), 'wingL': (-.055, .195, .035), 'wingR': (.055, .195, .035),
          'legL': (-.035, .09, 0), 'legR': (.035, .09, 0)}

def pigeon(parts, lod):
    res = ((14, 9), (9, 6), (6, 4))[lod]; tiny = ((8, 5), (5, 4), (4, 2))[lod]
    groups = {}
    for p in parts:
        n = p['name']; kind, rest = n.split('_', 1) if '_' in n else (n, '')
        side = 'L' if '_L_' in n else 'R' if '_R_' in n else ''
        key = ('head' if kind in ('neck', 'head', 'beak', 'cere', 'eye', 'pupil') else
               'wing' + side if kind in ('wing', 'wingbar') else 'leg' + side if kind in ('leg', 'toe') else 'body')
        if lod == 2 and kind in ('pupil', 'cere', 'toe') and not n.endswith('__0'): continue
        out = groups.setdefault(key, {})
        col = srgb_fix(p['c'])
        if kind == 'beak': put(out, 'feather', flat(apply(p['M'], p['v']), p['f'], col))
        elif kind in ('leg', 'toe'): put(out, 'feather', rod(p, (6, 4, 3)[lod], col))
        elif kind in ('body', 'neck', 'head'):
            lo, hi = p['v'].min(0), p['v'].max(0); v, f = sphere(*res); u = v.copy(); v = v * (hi - lo) / 2 + (hi + lo) / 2
            w = apply(p['M'], v)
            if kind == 'neck':   # iridescence: green to violet
                k = np.clip(u[:, 1] * .9 + .5, 0, 1)[:, None]; cc = lin([108, 74, 122]) * (1 - k) + lin([52, 116, 94]) * k
            elif kind == 'body':   # pale rump, darker belly
                cc = np.tile(col, (len(v), 1)); r = np.clip(-u[:, 2] * 1.6 - .5, 0, 1)[:, None] * np.clip(u[:, 1] + .6, 0, 1)[:, None]
                cc = cc * (1 - r) + lin([206, 210, 216]) * r; cc *= (1 - .18 * np.clip(-u[:, 1], 0, 1))[:, None]
            else: cc = col
            put(out, 'feather', smooth(w, f, cc))
        else: put(out, 'feather', ellipsoid(p, *tiny, col))
    nodes = []
    for key in ('body', 'head', 'wingL', 'wingR', 'legL', 'legR'):
        piv = np.array(PIVOTS[key]); chunks = groups[key]['feather']
        nodes.append((key, piv * PIGEON_SCALE, [((c[0] - piv) * PIGEON_SCALE, c[1], c[2]) for c in chunks]))
    for side, s in (('L', -1), ('R', 1)):   # open wings for flight (the source has folded wings only); origin = shoulder
        out_ = np.array([[0, 0, .05], [s * .09, 0, .045], [s * .17, 0, .012], [s * .235, 0, -.06], [s * .15, 0, -.07], [s * .07, 0, -.085], [0, 0, -.075]])
        tris = [(0, 1, 5), (0, 5, 6), (1, 2, 4), (1, 4, 5), (2, 3, 4)]
        cols = [lin([128, 137, 146]), lin([128, 137, 146]), lin([104, 112, 124]), lin([52, 56, 66]), lin([40, 44, 52])]
        chunks = []
        for t, c in zip(tris, cols):
            tri = np.array([t]) if s > 0 else np.array([t[::-1]])
            chunks.append(flat(out_ * 1.0, tri, c)); chunks.append(flat(out_ - [0, .002, 0], tri[:, ::-1], c * .85))
        piv = np.array(PIVOTS['wing' + side])
        nodes.append(('spread' + side, piv * PIGEON_SCALE, [(c[0] * PIGEON_SCALE, c[1], c[2]) for c in chunks]))
    return nodes

# ---------------------------------------------------------------- GLB writing
def write(path, nodes, extra=None):
    """nodes: [(name, translation or None, [(pos, nor, col)], material)] -> GLB."""
    g = {'asset': {'version': '2.0', 'generator': 'Mercado derive_props.py'}, 'scene': 0, 'scenes': [{'nodes': []}], 'nodes': [], 'meshes': [],
         'materials': [], 'accessors': [], 'bufferViews': []}
    binc = bytearray(); mats = {}; tris = 0
    def acc(a):
        a = np.ascontiguousarray(a, '<f4'); g['bufferViews'].append({'buffer': 0, 'byteOffset': len(binc), 'byteLength': a.nbytes, 'target': 34962}); binc.extend(a.tobytes())
        g['accessors'].append({'bufferView': len(g['bufferViews']) - 1, 'componentType': 5126, 'count': len(a), 'type': 'VEC3', 'min': a.min(0).tolist(), 'max': a.max(0).tolist()})
        return len(g['accessors']) - 1
    for name, tr, chunks, mat in nodes:
        if mat not in mats:
            mats[mat] = len(g['materials']); g['materials'].append({'name': mat, 'pbrMetallicRoughness': {'baseColorFactor': [1, 1, 1, 1], 'metallicFactor': 0, 'roughnessFactor': .8}})
        P, N, C = (np.vstack([c[k] for c in chunks]) for k in range(3)); tris += len(P) // 3
        g['meshes'].append({'name': name, 'primitives': [{'attributes': {'POSITION': acc(P), 'NORMAL': acc(N), 'COLOR_0': acc(np.clip(C, 0, 1))}, 'material': mats[mat]}]})
        node = {'name': name, 'mesh': len(g['meshes']) - 1}
        if tr is not None: node['translation'] = [round(float(v), 5) for v in tr]
        g['scenes'][0]['nodes'].append(len(g['nodes'])); g['nodes'].append(node)
    g['buffers'] = [{'byteLength': len(binc)}]
    js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
    with open(path, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, 28 + len(js) + len(binc))); f.write(struct.pack('<II', len(js), 0x4E4F534A)); f.write(js)
        f.write(struct.pack('<II', len(binc), 0x004E4942)); f.write(bytes(binc))
    return tris

def main():
    os.makedirs(OUT, exist_ok=True); rp = os.path.join(SRC, 'review/derived_props_report.json')
    old = json.load(open(rp)) if os.path.exists(rp) else {}; rep = {}
    me = hashlib.sha256(open(os.path.abspath(__file__), 'rb').read()).hexdigest()[:16]
    build = {'bench': bench, 'mango': mango, 'watermelon': watermelon, 'corn': corn, 'pigeon': pigeon}
    for key, (src, stem) in ASSETS.items():
        raw = open(os.path.join(SRC, src), 'rb').read(); h = hashlib.sha256(raw).hexdigest()
        files = [os.path.join(OUT, stem + s + '.glb') for s in ('', '_lod1', '_lod2')]
        if old.get(key, {}).get('source_sha256') == h and old[key].get('recipe') == me and all(map(os.path.exists, files)):
            rep[key] = old[key]; print('cached', key); continue
        parts = read(os.path.join(SRC, src)); lods = []
        for lod, path in enumerate(files):
            out = build[key](parts, lod)
            nodes = [(n, t, c, 'feather') for n, t, c in out] if key == 'pigeon' else [(m, None, c, m) for m, c in sorted(out.items())]
            lods.append({'file': os.path.relpath(path, ROOT), 'triangles': write(path, nodes), 'bytes': os.path.getsize(path), 'draws': len(nodes)})
        P = np.vstack([apply(p['M'], p['v']) for p in parts])
        rep[key] = {'source': src, 'source_sha256': h, 'recipe': me, 'source_triangles': int(sum(len(p['f']) for p in parts)),
                    'source_size_m': (P.max(0) - P.min(0)).round(3).tolist(), 'base_y': round(float(P[:, 1].min()), 3), 'lods': lods}
        print(key, rep[key]['source_triangles'], '->', [l['triangles'] for l in lods], rep[key]['source_size_m'])
    os.makedirs(os.path.dirname(rp), exist_ok=True); json.dump(rep, open(rp, 'w'), indent=1)

if __name__ == '__main__': main()
