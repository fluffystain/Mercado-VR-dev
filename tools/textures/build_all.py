#!/usr/bin/env python3
"""Rebuild every processed texture from its recipe (art-src/**/*.recipe.json).
Used by CI before KTX2 encoding, and locally: python3 tools/textures/build_all.py

Recipe kinds (all paths relative to the repo root):
  material (default)  {"id", "source", "material"?, "strength"?, "neutral"?}       -> albedo, normal, ORM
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
        cmd = [sys.executable, os.path.join(T, 'process_texture.py'), r['id'], A('source')]
        if r.get('material'): cmd += ['--material', r['material']]
        if r.get('neutral'): cmd += ['--neutral']
        if r.get('strength'): cmd += ['--strength', str(r['strength'])]
    elif kind == 'variant':
        cmd = [sys.executable, os.path.join(T, 'variants.py'), 'check', r['id'], A('source'), A('base')]
    else:
        cmd = [sys.executable, os.path.join(T, 'variants.py'), 'derive', r['id'], A('base'), r['colour'], '--chroma', str(r.get('chroma', 0.5))]
    print('==', kind, r['id'], os.path.relpath(rp, ROOT)); ok &= subprocess.run(cmd).returncode == 0
sys.exit(0 if ok else 1)
