#!/usr/bin/env python3
"""Side-by-side comparison of a bespoke material and its Poly Haven candidates, lit like the game
(raking sun and high sun) and shown at the SAME real-world scale, so stone sizes compare fairly.
  compare.py MX-01 --metres 2.5   -> sourcing/polyhaven/compare/MX-01.jpg
The bespoke maps come from public/assets (processed), the candidates from public/polyhaven-candidates."""
import argparse, json, os, sys, numpy as np, cv2
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
S = 420
def lit(alb, nrm, orm, el, az):
    lin = np.where(alb <= .04045, alb / 12.92, ((alb + .055) / 1.055) ** 2.4)
    n = nrm.copy(); n[..., 1] *= -1
    e, a = np.radians(el), np.radians(az); L = np.array([np.cos(e) * np.cos(a), np.cos(e) * np.sin(a), np.sin(e)])
    d = np.clip((n * L).sum(-1), 0, 1) / np.sin(e)
    c = lin * (0.25 * orm[..., :1] + 0.85 * d[..., None]); c = c / (1 + c)
    return (np.clip(c ** (1 / 2.2) * 1.25, 0, 1) * 255).astype(np.uint8)
def load(alb, nrm, orm, reps):
    rd = lambda p: cv2.imread(p) if p and os.path.exists(p) else None
    A, N, O = rd(alb), rd(nrm), rd(orm)
    if A is None: return None
    def tile(m, default):
        if m is None: m = np.full_like(A, default)
        k = max(1, int(np.ceil(reps))); t = np.tile(m, (k, k, 1)); h = int(round(m.shape[0] * reps))
        return cv2.resize(t[:h, :h], (S, S), interpolation=cv2.INTER_AREA)
    a = tile(A, 128)[..., ::-1].astype(np.float32) / 255
    n = tile(N, (255, 128, 128))[..., ::-1].astype(np.float32) / 127.5 - 1; n /= np.linalg.norm(n, axis=2, keepdims=True) + 1e-6
    o = tile(O, (0, 220, 255))[..., ::-1].astype(np.float32) / 255
    return a, n, o
ap = argparse.ArgumentParser(); ap.add_argument('id'); ap.add_argument('--metres', type=float, default=2.5); a = ap.parse_args()
man = {e['id']: e for e in json.load(open(os.path.join(ROOT, 'public/assets/manifest.json')))['assets']}
sl = json.load(open(os.path.join(ROOT, 'sourcing/polyhaven/shortlist.json')))
stem = os.path.join(ROOT, 'public/assets', man[a.id]['file'].split('{')[0])
cols = [('ChatGPT v1 (bespoke)', load(stem + 'albedo.png', stem + 'normal.png', stem + 'orm.png', 1.0))]
for c in sl[a.id]['candidates']:
    d = os.path.join(ROOT, 'public/polyhaven-candidates', c['slug']); info = os.path.join(d, 'info.json')
    if not os.path.exists(info): continue
    f = json.load(open(info))['files']; dim = (c.get('dimensions_mm') or [2000])[0] / 1000
    m = load(*(os.path.join(d, f[k]) if k in f else None for k in ('albedo', 'normal', 'arm')), a.metres / max(dim, .1))
    if m: cols.append((f"{c['name']} ({c['slug']}, {dim:g} m tile, score {c['score']})", m))
rows = []
for el, az in [(16, 135), (60, 200)]:
    rows.append(np.hstack([cv2.copyMakeBorder(lit(*m, el, az)[..., ::-1], 0, 0, 0, 6, cv2.BORDER_CONSTANT, value=(24, 24, 24)) for _, m in cols]))
img = np.vstack([np.full((44, rows[0].shape[1], 3), 24, np.uint8), rows[0], np.full((6, rows[0].shape[1], 3), 24, np.uint8), rows[1]])
for i, (lbl, _) in enumerate(cols):
    cv2.putText(img, lbl[:52], (i * (S + 6) + 6, 28), cv2.FONT_HERSHEY_SIMPLEX, .42, (235, 235, 235), 1, cv2.LINE_AA)
out = os.path.join(ROOT, 'sourcing/polyhaven/compare', a.id + '.jpg'); os.makedirs(os.path.dirname(out), exist_ok=True)
cv2.imwrite(out, img, [cv2.IMWRITE_JPEG_QUALITY, 86]); print(out, f'({len(cols) - 1} candidates, {a.metres} m patch, raking and high sun)')
