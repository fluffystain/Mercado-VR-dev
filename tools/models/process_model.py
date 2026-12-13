#!/usr/bin/env python3
"""Intake for bespoke 3D models (Meshy, other generators, modellers): validate, optimise, attribute.

  process_model.py <recipe.json> [--no-optimise]

Recipe (art-src/.../<name>.recipe.json, kind "model"):
  { "kind": "model", "id": "MX-08", "source": "art-src/packs/mercado/models/mx_fountain_meshy_source_v1.glb",
    "spec": "art-src/packs/mercado/models/mx_fountain.spec.json",
    "licence": {"type": "CC BY 4.0", "author": "Meshy (meshy.ai)", "url": "https://creativecommons.org/licenses/by/4.0/",
                "credit": "Fountain model created with Meshy (meshy.ai), CC BY 4.0. Modified: optimised, LODs, materials applied in the engine.",
                "tool": "Meshy 6 Lite image-to-3D (free plan)", "generated": "2026-12-14"} }

Validation (pure Python, no dependencies): glTF 2.0 binary, triangles, bounding box in metres, origin and
up axis, footprint and height against the spec, collision clearance, materials, textures, UVs, normals,
skins/animations/cameras/lights, Draco. Writes art-src/.../review/<name>_model_report.json.

Optimisation (needs Node and @gltf-transform/cli, run in CI): weld, dedup, prune, centre-free transform
bake, simplify to the LOD targets in the spec (meshoptimizer), meshopt compression. Outputs
public/assets/<manifest file stem>{,_lod1,_lod2}.glb. Without Node it copies the validated source as LOD0.

Attribution: every model with a licence that requires credit is recorded in public/assets/ATTRIBUTION.json
(shown in the game's credits) and docs/ATTRIBUTION.md.
"""
import argparse, json, math, os, shutil, struct, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
COMP = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}
NCOMP = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}

def read_glb(path):
    b = open(path, 'rb').read()
    magic, ver, length = struct.unpack('<III', b[:12])
    if magic != 0x46546C67: raise ValueError('not a GLB (binary glTF) file')
    off, js, binc = 12, None, b''
    while off < len(b):
        cl, ct = struct.unpack('<II', b[off:off + 8]); chunk = b[off + 8:off + 8 + cl]
        if ct == 0x4E4F534A: js = json.loads(chunk)
        elif ct == 0x004E4942: binc = chunk
        off += 8 + cl
    return ver, js, binc

def mat_mul(a, b): return [sum(a[r + 4 * k] * b[k + 4 * c] for k in range(4)) for c in range(4) for r in range(4)]   # column-major
def node_matrix(n):
    if 'matrix' in n: return n['matrix']
    t = n.get('translation', [0, 0, 0]); q = n.get('rotation', [0, 0, 0, 1]); s = n.get('scale', [1, 1, 1])
    x, y, z, w = q
    r = [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w), 0, 2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w), 0,
         2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y), 0, 0, 0, 0, 1]
    for c in range(3):
        for rr in range(3): r[c * 4 + rr] *= s[c]
    r[12], r[13], r[14] = t; return r
def xform(m, p): return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]]

def positions(g, binc, acc_i):
    a = g['accessors'][acc_i]; bv = g['bufferViews'][a['bufferView']]
    off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); stride = bv.get('byteStride') or 12
    for i in range(a['count']):
        yield struct.unpack_from('<3f', binc, off + i * stride)

def analyse(path):
    ver, g, binc = read_glb(path)
    info = {'file': os.path.relpath(path, ROOT), 'bytes': os.path.getsize(path), 'gltf_version': g.get('asset', {}).get('version'),
            'generator': g.get('asset', {}).get('generator'), 'material_names': [m.get('name') for m in g.get('materials', [])], 'meshes': len(g.get('meshes', [])), 'materials': len(g.get('materials', [])),
            'textures': len(g.get('textures', [])), 'images': len(g.get('images', [])), 'skins': len(g.get('skins', [])),
            'animations': len(g.get('animations', [])), 'cameras': len(g.get('cameras', [])),
            'extensions': g.get('extensionsUsed', []), 'triangles': 0, 'vertices': 0, 'has_normals': True, 'has_uv': True,
            'has_vertex_colours': False, 'node_transforms': False}
    lo, hi = [1e9] * 3, [-1e9] * 3
    scene = g.get('scenes', [{}])[g.get('scene', 0)] if g.get('scenes') else {'nodes': list(range(len(g.get('nodes', []))))}
    def walk(ni, parent):
        n = g['nodes'][ni]; m = mat_mul(parent, node_matrix(n))
        if any(k in n for k in ('matrix', 'translation', 'rotation', 'scale')): info['node_transforms'] = True
        if 'mesh' in n:
            for p in g['meshes'][n['mesh']]['primitives']:
                at = p['attributes']; mode = p.get('mode', 4)
                if 'NORMAL' not in at: info['has_normals'] = False
                if 'TEXCOORD_0' not in at: info['has_uv'] = False
                if 'COLOR_0' in at: info['has_vertex_colours'] = True
                cnt = g['accessors'][p['indices']]['count'] if 'indices' in p else g['accessors'][at['POSITION']]['count']
                if mode == 4: info['triangles'] += cnt // 3
                info['vertices'] += g['accessors'][at['POSITION']]['count']
                if 'KHR_draco_mesh_compression' in p.get('extensions', {}) or 'EXT_meshopt_compression' in info['extensions']:
                    a = g['accessors'][at['POSITION']]
                    for c in (a['min'], a['max']):
                        w = xform(m, c); lo[:] = [min(lo[k], w[k]) for k in range(3)]; hi[:] = [max(hi[k], w[k]) for k in range(3)]
                    continue
                for v in positions(g, binc, at['POSITION']):
                    w = xform(m, v)
                    for k in range(3): lo[k] = min(lo[k], w[k]); hi[k] = max(hi[k], w[k])
        for c in n.get('children', []): walk(c, m)
    I = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]
    for ni in scene.get('nodes', []): walk(ni, I)
    info['bbox_min'] = [round(v, 4) for v in lo]; info['bbox_max'] = [round(v, 4) for v in hi]
    info['size'] = [round(hi[k] - lo[k], 4) for k in range(3)]
    info['footprint_radius'] = None
    # radial extent and a height profile (for water levels), from the vertices
    rmax, prof = 0.0, {}
    for ni in scene.get('nodes', []):
        pass
    try:
        for mi, mesh in enumerate(g.get('meshes', [])):
            for p in mesh['primitives']:
                if 'KHR_draco_mesh_compression' in p.get('extensions', {}) or 'EXT_meshopt_compression' in info['extensions'] or 'KHR_mesh_quantization' in info['extensions']: raise StopIteration   # compressed: bbox from accessor bounds only
                for v in positions(g, binc, p['attributes']['POSITION']):
                    r = math.hypot(v[0] - (lo[0] + hi[0]) / 2, v[2] - (lo[2] + hi[2]) / 2); rmax = max(rmax, r)
                    b = round(r * 10) / 10; prof[b] = max(prof.get(b, -1e9), v[1])
        info['footprint_radius'] = round(rmax, 3)
        info['height_profile'] = {f'{k:.1f}': round(v - lo[1], 3) for k, v in sorted(prof.items())}
    except StopIteration:
        pass
    info['textures_max_px'] = None
    return info

def scale_for(info, spec):
    D = spec['dimensions']; sy = info['size'][1]
    if 'height_min' not in D: return 1.0
    return 1.0 if D['height_min'] <= sy <= D['height_max'] or sy <= 0 else D['height_target'] / sy

def rescale_glb(src, dst, k):
    """Wrap the scene in a node scaled by k (no vertex data touched)."""
    ver, g, binc = read_glb(src)
    sc = g['scenes'][g.get('scene', 0)]; g.setdefault('nodes', []).append({'name': 'scale_to_spec', 'scale': [k, k, k], 'children': sc['nodes']}); sc['nodes'] = [len(g['nodes']) - 1]
    js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4); binc += b'\0' * ((4 - len(binc) % 4) % 4)
    with open(dst, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + (8 + len(binc) if binc else 0))); f.write(struct.pack('<II', len(js), 0x4E4F534A)); f.write(js)
        if binc: f.write(struct.pack('<II', len(binc), 0x004E4942)); f.write(binc)

def validate(info, spec, accept=None):
    C = []
    accept = accept or {}
    def c(name, ok, detail, level='fail'):
        res = 'pass' if ok else level
        if not ok and name in accept: res, detail = 'warn', detail + ' | ACCEPTED: ' + accept[name]
        C.append({'check': name, 'result': res, 'detail': detail})
    c('glTF 2.0 binary', info['gltf_version'] == '2.0', f"version {info['gltf_version']}, generator {info['generator']}")
    c('no Draco compression', 'KHR_draco_mesh_compression' not in info['extensions'], 'Draco is decoded by our pipeline only in CI; export without it', 'warn')
    t = info['triangles']; L = spec['triangles']
    c('triangles within the intake limit', t <= L['source_max'], f"{t:,} (intake limit {L['source_max']:,}; the pipeline makes LODs of {L['lod0_target']:,} / {L['lod1_target']:,} / {L['lod2_target']:,})")
    sx, sy, sz = info['size']; D = spec['dimensions']
    if 'basin' not in D: return validate_prop(C, c, info, spec)
    c('Y is up', 0.25 * max(sx, sz) < sy < max(sx, sz) * 1.5, f'size {sx:.2f} x {sy:.2f} x {sz:.2f} (x, y, z); a fountain is about half as tall as it is wide. If Z is up, re-export with +Y up')
    k = scale_for(info, spec)
    c('scale', True, 'already at the spec height' if k == 1 else f'rescaled x{k:.4g} to the spec height of {D["height_target"]} m (Meshy exports are normalised, so this is expected)')
    W, R = max(sx, sz) * k, (info.get('footprint_radius') or 0) * k
    c('proportions: footprint fits the collision square', W <= D['footprint_max'], f"{W:.2f} m across at {sy * k:.2f} m tall (collision square {D['collision_square']} m, max {D['footprint_max']} m incl. octagon corners)")
    if info.get('footprint_radius') is not None:
        c('proportions: nothing reaches the benches', R <= D['clear_radius'], f"furthest point {R:.2f} m from the centre (benches at 5 m; keep within {D['clear_radius']} m)")
    c('proportions: basin not too small', W >= D['basin']['across_flats_outer'] * 0.85, f"{W:.2f} m across (spec basin {D['basin']['across_flats_outer']} m across the flats); the engine's water is sized for the spec basin")
    cx, cz = (info['bbox_min'][0] + info['bbox_max'][0]) / 2, (info['bbox_min'][2] + info['bbox_max'][2]) / 2
    c('origin at the centre of the basin', abs(cx) < 0.1 and abs(cz) < 0.1, f'bounding-box centre at x {cx:.2f}, z {cz:.2f} (pipeline recentres if needed)', 'warn')
    c('base on the ground (y = 0)', abs(info['bbox_min'][1]) < 0.05, f"lowest point y {info['bbox_min'][1]:.3f} (pipeline moves it to 0 if needed)", 'warn')
    c('no skins, animations, cameras or lights', not (info['skins'] or info['animations'] or info['cameras']), f"skins {info['skins']}, animations {info['animations']}, cameras {info['cameras']}")
    c('normals present', info['has_normals'], 'normals are generated by the pipeline if missing', 'warn')
    c('UVs (optional)', True, 'present' if info['has_uv'] else 'none: fine, the engine applies the stone with triplanar mapping')
    c('materials', info['materials'] <= 4, f"{info['materials']} materials, {info['textures']} textures (untextured is expected; the engine assigns cantera stone)", 'warn')
    return C

def validate_prop(C, c, info, spec):
    """Props built to the game's own coordinates (stall bodies): size and bounds checked against the spec, origin kept."""
    D = spec['dimensions']; sx, sy, sz = info['size']; W, H, Dp = D['size']; tol = D.get('tolerance', .05)
    c('Y is up', abs(sy - H) <= H * tol, f'height {sy:.3f} m (spec {H} m)')
    c('footprint matches the spec', abs(sx - W) <= W * tol and abs(sz - Dp) <= Dp * tol, f'{sx:.3f} x {sz:.3f} m (spec {W} x {Dp} m)')
    (x0, x1), (z0, z1) = D['bounds_x'], D['bounds_z']; e = .02
    c('inside the spec bounds (game coordinates)', info['bbox_min'][0] >= x0 - e and info['bbox_max'][0] <= x1 + e and info['bbox_min'][2] >= z0 - e and info['bbox_max'][2] <= z1 + e,
      f"x {info['bbox_min'][0]:.2f}..{info['bbox_max'][0]:.2f}, z {info['bbox_min'][2]:.2f}..{info['bbox_max'][2]:.2f} (spec x {x0}..{x1}, z {z0}..{z1}); the origin is the game's stall origin and is kept")
    c('base on the ground (y = 0)', abs(info['bbox_min'][1]) < 0.02, f"lowest point y {info['bbox_min'][1]:.3f}")
    c('scale', True, 'metres, no rescale (props are never rescaled)')
    c('no skins, animations, cameras or lights', not (info['skins'] or info['animations'] or info['cameras']), f"skins {info['skins']}, animations {info['animations']}, cameras {info['cameras']}")
    c('named material groups', set(D.get('materials', [])) <= set(info.get('material_names', [])), f"found {info.get('material_names')}, expected {D.get('materials')}")
    c('normals present', info['has_normals'], 'flat/creased normals are generated by the engine if missing', 'warn')
    c('triangles within the intake limit', info['triangles'] <= spec['triangles']['source_max'], f"{info['triangles']:,} (intake limit {spec['triangles']['source_max']:,}; LOD0 is simplified to {spec['triangles']['lod0_target']:,}, max {spec['triangles']['lod0_max']:,})" + ('' if info['triangles'] <= spec['triangles']['lod0_max'] else ' | source is above the LOD0 maximum, LOD0 is made by simplification'))
    return C

def attribution(recipe, out_files):
    L = recipe.get('licence') or {}
    if not L or L.get('type', '').upper() in ('CC0', 'CC0 1.0', 'BESPOKE', 'GENERATED FOR THIS PROJECT'): return
    p = os.path.join(ROOT, 'public/assets/ATTRIBUTION.json')
    data = json.load(open(p)) if os.path.exists(p) else {'notes': 'Assets that require credit. Shown in the game credits and in docs/ATTRIBUTION.md.', 'items': []}
    data['items'] = [x for x in data['items'] if x.get('id') != recipe['id']]
    data['items'].append({'id': recipe['id'], 'title': recipe.get('title', recipe['id']), 'licence': L.get('type'), 'licence_url': L.get('url'),
                          'author': L.get('author'), 'tool': L.get('tool'), 'credit': L.get('credit'), 'source': recipe['source'],
                          'files': [os.path.relpath(f, os.path.join(ROOT, 'public/assets')) for f in out_files], 'generated': L.get('generated')})
    data['items'].sort(key=lambda x: x['id']); json.dump(data, open(p, 'w'), indent=1)
    md = ['# Attribution', '', 'Assets in the El Mercado development build that require credit.', '', '| ID | Asset | Licence | Credit |', '| --- | --- | --- | --- |']
    for x in data['items']: md.append(f"| {x['id']} | {x['title']} | [{x['licence']}]({x['licence_url']}) | {x['credit']} |")
    open(os.path.join(ROOT, 'docs/ATTRIBUTION.md'), 'w').write('\n'.join(md) + '\n')

def optimise(src, out_stem, spec, recenter):
    """gltf-transform (CI): weld, dedup, prune, simplify to the LOD targets, meshopt compression."""
    npx = shutil.which('npx')
    outs = []
    os.makedirs(os.path.dirname(out_stem), exist_ok=True)
    def fallback(why):
        for n in ('_lod1', '_lod2'):
            if os.path.exists(out_stem + n + '.glb'): os.remove(out_stem + n + '.glb')
        shutil.copy(src, out_stem + '.glb'); return [out_stem + '.glb'], f'copied as LOD0 only ({why}; optimisation and LODs run in CI)'
    if not npx: return fallback('no Node')
    try: return _gltf_transform(npx, src, out_stem, spec, recenter)
    except (subprocess.CalledProcessError, OSError) as e:
        if os.environ.get('CI'): raise
        return fallback('gltf-transform unavailable')

def _gltf_transform(npx, src, out_stem, spec, recenter):
    outs = []
    tmp = out_stem + '.tmp.glb'
    def run(*a): subprocess.run([npx, '--yes', '@gltf-transform/cli@4', *a], check=True, stdout=subprocess.DEVNULL)
    run('weld', src, tmp); run('dedup', tmp, tmp); run('prune', tmp, tmp)
    if recenter: run('center', tmp, tmp, '--pivot', 'below')
    tris = analyse(tmp)['triangles']; L = spec['triangles']
    for name, target in (('', L['lod0_target']), ('_lod1', L['lod1_target']), ('_lod2', L['lod2_target'])):
        out = out_stem + name + '.glb'; ratio = min(1.0, target / max(1, tris))
        err = (L.get('simplify_error') or {}).get(name or 'lod0', 0.01 if name == '' else 0.03)
        if ratio < 0.999: run('simplify', tmp, out, '--ratio', f'{ratio:.5f}', '--error', str(err))
        else: shutil.copy(tmp, out)
        run('meshopt', out, out); outs.append(out)
    os.remove(tmp)
    return outs, 'weld, dedup, prune, simplify (meshoptimizer), meshopt compression'

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('recipe'); ap.add_argument('--no-optimise', action='store_true'); a = ap.parse_args()
    r = json.load(open(a.recipe)); src = os.path.join(ROOT, r['source']); spec = json.load(open(os.path.join(ROOT, r['spec'])))
    man = {e['id']: e for e in json.load(open(os.path.join(ROOT, 'public/assets/manifest.json')))['assets']}
    info = analyse(src); checks = validate(info, spec, r.get('accept'))
    try:   # geometry defects (numpy): holes, fragments, degenerate and non-manifold triangles
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import inspect_mesh as im
        g = im.inspect(src, scale_for(info, spec)); info['geometry'] = {k: v for k, v in g.items() if k != 'radial_section'}; info['radial_section'] = g['radial_section']
        checks.append({'check': 'closed surface (no holes)', 'result': 'pass' if g['open_edges'] == 0 else 'warn', 'detail': f"{g['open_edges']} open edges in {len(g['holes'])} holes"})
        checks.append({'check': 'no floating fragments', 'result': 'pass' if g['small_parts_triangles'] <= 0.005 * g['triangles'] else 'warn', 'detail': f"{g['parts']} part(s); {g['small_parts_triangles']:,} triangles outside the main part"})
        checks.append({'check': 'no degenerate or non-manifold triangles', 'result': 'pass' if g['degenerate_triangles'] + g['non_manifold_edges'] <= 0.001 * g['triangles'] else 'warn', 'detail': f"{g['degenerate_triangles']} degenerate triangles, {g['non_manifold_edges']} non-manifold edges"})
    except ImportError as e:
        checks.append({'check': 'geometry inspection', 'result': 'warn', 'detail': f'skipped ({e})'})
    verdict = 'Failed' if any(x['result'] == 'fail' for x in checks) else 'Passed with warnings' if any(x['result'] == 'warn' for x in checks) else 'Passed'
    out_stem = os.path.join(ROOT, 'public/assets', os.path.splitext(man[r['id']]['file'])[0])
    k = 1.0 if spec.get('keep_origin') else scale_for(info, spec); work = src
    if verdict != 'Failed' and k != 1:
        work = out_stem + '.scaled.glb'; os.makedirs(os.path.dirname(work), exist_ok=True); rescale_glb(src, work, k)
    outs, how = ([], 'not run') if (a.no_optimise or verdict == 'Failed') else optimise(work, out_stem, spec, recenter=not spec.get('keep_origin'))
    if work != src and os.path.exists(work): os.remove(work)
    lods = [dict(file=os.path.relpath(o, ROOT), **{k: v for k, v in analyse(o).items() if k in ('triangles', 'bytes', 'size')}) for o in outs if o.endswith('.glb')]
    T = spec['triangles']
    for o, mx in zip(lods, (T['lod0_max'], T['lod1_max'], T['lod2_max'])):
        if 'LODs run in CI' in how: break
        ok = o['triangles'] <= mx; soft = T.get('lod_budget') == 'warn'; checks.append({'check': f"{os.path.basename(o['file'])} within budget", 'result': 'pass' if ok else ('warn' if soft else 'fail'), 'detail': f"{o['triangles']:,} triangles (max {mx:,})" + ('' if ok or not soft else ' | OVER BUDGET, warning only for this prop (optimiser limits); tighten before relying on it')})
        if not ok and not soft: verdict = 'Failed'
    rep = {'id': r['id'], 'validation': verdict, 'source': info, 'checks': checks, 'optimisation': how, 'outputs': lods, 'licence': r.get('licence')}
    rd = os.path.join(os.path.dirname(src), 'review'); os.makedirs(rd, exist_ok=True)
    json.dump(rep, open(os.path.join(rd, os.path.splitext(os.path.basename(src))[0] + '_model_report.json'), 'w'), indent=1)
    if outs: attribution(r, outs)
    for x in checks: print(f"{x['result'].upper():5} {x['check']}: {x['detail']}")
    for o in lods: print(f"OUT   {o['file']}: {o['triangles']:,} triangles, {o['bytes'] // 1024} KB")
    print('VALIDATION', verdict)
    sys.exit(1 if verdict == 'Failed' else 0)

if __name__ == '__main__': main()
