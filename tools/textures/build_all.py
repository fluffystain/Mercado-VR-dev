#!/usr/bin/env python3
"""Rebuild every processed texture from its recipe (art-src/**/*.recipe.json).
Used by CI before KTX2 encoding, and locally: python3 tools/textures/build_all.py

Recipe kinds (all paths relative to the repo root):
  material (default)  {"id", "source", "prep"?, "material"?, "strength"?, "height"?, "no_fix_seams"?} -> albedo, normal, ORM
                      prep "courses": repair coursed masonry first (tools/textures/fix_courses.py)
  variant             {"kind":"variant", "id", "source", "base"}                    -> delivered colour variant
  derive              {"kind":"derive", "id", "base", "colour", "chroma"?}          -> provisional colour variant
  model               {"kind":"model", "id", "source", "spec", "licence"}         -> validated, optimised GLB + LODs (skipped until the source exists)
  dejoint             {"kind":"dejoint", "id", "base_prefix", "mask", "out_prefix"} -> joint-free stone from masonry
derived            already-committed models (tools/models/derive_props.py); nothing to do here
Any recipe may add "upscale": "x2" (Real-ESRGAN, seam-safe, cached; Lanczos when PyTorch is missing).
Materials are built first, then delivered variants, then derived ones (which need the base albedo).
A delivered variant recipe for an ID replaces its derive recipe."""
import glob, json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
T = os.path.join(ROOT, 'tools/textures')
if '--list-upscale' in sys.argv:   # sources that want AI upscaling (for CI to prepare and cache)
    for p in sorted(glob.glob(os.path.join(ROOT, 'art-src', '**', '*.recipe.json'), recursive=True)):
        r = json.load(open(p))
        if not (r.get('upscale') and r.get('source', '').lower().endswith(('.png', '.jpg', '.jpeg', '.webp'))): continue
        src = os.path.join(ROOT, r['source'])
        if r.get('prep') == 'courses':   # the repaired masonry is what gets upscaled
            subprocess.run([sys.executable, os.path.join(T, 'fix_courses.py'), src], stdout=subprocess.DEVNULL, check=True)
            src = os.path.splitext(src)[0] + 'r1.png'
        print(src)
    sys.exit(0)
recipes = [(p, json.load(open(p))) for p in sorted(glob.glob(os.path.join(ROOT, 'art-src', '**', '*.recipe.json'), recursive=True))]
delivered = {r['id'] for _, r in recipes if r.get('kind') == 'variant'}
order = {'material': 0, 'variant': 1, 'derive': 2, 'dejoint': 3, 'model': 4}
ok = True
def upscaled(src, r):
    """AI-upscaled copy of a source (recipe "upscale": "x2"), or extra args noting the fallback."""
    if not r.get('upscale'): return src, []
    p = subprocess.run([sys.executable, os.path.join(T, 'upscale.py'), 'ensure', src, '--model', r['upscale']], capture_output=True, text=True)
    if p.returncode == 0 and p.stdout.strip(): return p.stdout.strip().splitlines()[-1], ['--upscaled-from', src]
    return src, ['--upscale-note', 'AI upscaling not available in this build; Lanczos used (CI builds use Real-ESRGAN)']

for rp, r in sorted(recipes, key=lambda x: order.get(x[1].get('kind', 'material'), 9)):
    kind = r.get('kind', 'material'); A = lambda k: os.path.join(ROOT, r[k])
    if kind == 'derived': continue  # provenance only: built and committed by tools/models/derive_props.py
    if kind == 'derive' and r['id'] in delivered: print('== skip', r['id'], '(delivered artwork replaces the derived version)'); continue
    if kind == 'material':
        src = A('source')
        if r.get('prep') == 'courses':   # masonry that does not tile: equalise courses, add the edge joint
            ok &= subprocess.run([sys.executable, os.path.join(T, 'fix_courses.py'), src]).returncode == 0
            src = os.path.splitext(src)[0] + 'r1.png'
        src, ux = upscaled(src, r)
        cmd = [sys.executable, os.path.join(T, 'process_texture.py'), r['id'], src] + ux
        if r.get('material'): cmd += ['--material', r['material']]
        if r.get('neutral'): cmd += ['--neutral']
        if r.get('strength'): cmd += ['--strength', str(r['strength'])]
        if r.get('height'): cmd += ['--height', json.dumps(r['height'])]
        if r.get('no_fix_seams'): cmd += ['--no-fix-seams']
        if r.get('neutralise'): cmd += ['--neutralise', json.dumps(r['neutralise'])]
    elif kind == 'variant':
        src, ux = upscaled(A('source'), r)
        cmd = [sys.executable, os.path.join(T, 'variants.py'), 'check', r['id'], src, A('base')] + ux
    elif kind == 'model':
        if not os.path.exists(A('source')): print('== skip', r['id'], '(no model delivered yet:', r['source'] + ')'); continue
        cmd = [sys.executable, os.path.join(ROOT, 'tools/models/process_model.py'), rp]
    elif kind == 'dejoint':
        cmd = [sys.executable, os.path.join(T, 'remove_joints.py'), A('base_prefix'), A('mask'), A('out_prefix')]
    else:
        cmd = [sys.executable, os.path.join(T, 'variants.py'), 'derive', r['id'], A('base'), r['colour'], '--chroma', str(r.get('chroma', 0.5))]
    print('==', kind, r['id'], os.path.relpath(rp, ROOT)); ok &= subprocess.run(cmd).returncode == 0
sys.exit(0 if ok else 1)
