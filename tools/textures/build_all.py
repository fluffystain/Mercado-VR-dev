#!/usr/bin/env python3
"""Rebuild every processed texture from its recipe (art-src/**/*.recipe.json).
Used by CI before KTX2 encoding, and locally: python3 tools/textures/build_all.py

Recipe kinds (all paths relative to the repo root):
  material (default)  {"id", "source", "prep"?, "material"?, "strength"?, "height"?, "no_fix_seams"?} -> albedo, normal, ORM
                      prep "courses": repair coursed masonry first (tools/textures/fix_courses.py)
  variant             {"kind":"variant", "id", "source", "base"}                    -> delivered colour variant
  derive              {"kind":"derive", "id", "base", "colour", "chroma"?}          -> provisional colour variant
Materials are built first, then delivered variants, then derived ones (which need the base albedo).
A delivered variant recipe for an ID replaces its derive recipe."""
import glob, json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
T = os.path.join(ROOT, 'tools/textures')
recipes = [(p, json.load(open(p))) for p in sorted(glob.glob(os.path.join(ROOT, 'art-src', '**', '*.recipe.json'), recursive=True))]
delivered = {r['id'] for _, r in recipes if r.get('kind') == 'variant'}
order = {'material': 0, 'variant': 1, 'derive': 2}
ok = True
for rp, r in sorted(recipes, key=lambda x: order[x[1].get('kind', 'material')]):
    kind = r.get('kind', 'material'); A = lambda k: os.path.join(ROOT, r[k])
    if kind == 'derive' and r['id'] in delivered: print('== skip', r['id'], '(delivered artwork replaces the derived version)'); continue
    if kind == 'material':
        src = A('source')
        if r.get('prep') == 'courses':   # masonry that does not tile: equalise courses, add the edge joint
            ok &= subprocess.run([sys.executable, os.path.join(T, 'fix_courses.py'), src]).returncode == 0
            src = os.path.splitext(src)[0] + 'r1.png'
        cmd = [sys.executable, os.path.join(T, 'process_texture.py'), r['id'], src]
        if r.get('material'): cmd += ['--material', r['material']]
        if r.get('neutral'): cmd += ['--neutral']
        if r.get('strength'): cmd += ['--strength', str(r['strength'])]
        if r.get('height'): cmd += ['--height', json.dumps(r['height'])]
        if r.get('no_fix_seams'): cmd += ['--no-fix-seams']
        if r.get('neutralise'): cmd += ['--neutralise', json.dumps(r['neutralise'])]
    elif kind == 'variant':
        cmd = [sys.executable, os.path.join(T, 'variants.py'), 'check', r['id'], A('source'), A('base')]
    else:
        cmd = [sys.executable, os.path.join(T, 'variants.py'), 'derive', r['id'], A('base'), r['colour'], '--chroma', str(r.get('chroma', 0.5))]
    print('==', kind, r['id'], os.path.relpath(rp, ROOT)); ok &= subprocess.run(cmd).returncode == 0
sys.exit(0 if ok else 1)
