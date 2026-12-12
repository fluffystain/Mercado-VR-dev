#!/usr/bin/env python3
"""Rebuild every processed texture from its recipe (art-src/**/*.recipe.json).
Used by CI before KTX2 encoding, and locally: python3 tools/textures/build_all.py"""
import glob, json, os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ok = True
for rp in sorted(glob.glob(os.path.join(ROOT, 'art-src', '**', '*.recipe.json'), recursive=True)):
    r = json.load(open(rp))
    cmd = [sys.executable, os.path.join(ROOT, 'tools/textures/process_texture.py'), r['id'], os.path.join(ROOT, r['source'])]
    if r.get('material'): cmd += ['--material', r['material']]
    if r.get('neutral'): cmd += ['--neutral']
    if r.get('strength'): cmd += ['--strength', str(r['strength'])]
    print('==', r['id'], os.path.relpath(rp, ROOT)); res = subprocess.run(cmd)
    ok &= res.returncode == 0
sys.exit(0 if ok else 1)
