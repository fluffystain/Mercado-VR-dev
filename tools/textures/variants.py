#!/usr/bin/env python3
"""Colour variants of a material that share its normal and ORM maps.

  derive  <variant-ID> <base-albedo.png> <hex> [--chroma 0.5]
      Recolour a processed albedo into another pigment in Lab space. Lightness variation
      (weathering, cracks, trowel marks) is kept exactly; colour variation is scaled by --chroma.
      Used for PROVISIONAL palette colours and the neutral tintable version until artwork arrives.

  check   <variant-ID> <delivered-source.png> <base-source.png>
      Validate a delivered colour variant (an edit of the base artwork). If its surface structure
      matches the base, only the albedo is produced and the base normal/ORM are reused. If not, it
      is processed as an independent material with its own maps (suffix _<key>).

Outputs go to public/assets/<pack>/textures/<stem>albedo_<key>.png, a review image and report.json.
"""
import argparse, json, os, sys, subprocess
import numpy as np, cv2

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MAN = {e['id']: e for e in json.load(open(os.path.join(ROOT, 'public/assets/manifest.json')))['assets']}

def lab(img_bgr_u8):
    return cv2.cvtColor(img_bgr_u8.astype(np.float32) / 255, cv2.COLOR_BGR2LAB)
def from_lab(l):
    return (cv2.cvtColor(l.astype(np.float32), cv2.COLOR_LAB2BGR).clip(0, 1) * 255 + .5).astype(np.uint8)
def hex_lab(h):
    h = h.lstrip('#'); px = np.array([[[int(h[4:6], 16), int(h[2:4], 16), int(h[0:2], 16)]]], np.uint8)
    return lab(px)[0, 0]
def paths(vid):
    e = MAN[vid]
    f = e['file']; stem = f.split('albedo')[0]
    key = e.get('variantKey') or os.path.splitext(f)[0].split('albedo_')[-1]
    return e, stem, key, os.path.join(ROOT, 'public/assets', os.path.splitext(f)[0] + '.png')
def structure(img, size=512):
    g = cv2.cvtColor(cv2.resize(img, (size, size), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY).astype(np.float32)
    hp = g - cv2.GaussianBlur(g, (0, 0), 6)
    return (hp - hp.mean()) / (hp.std() + 1e-6)

def review(vid, base, out, note, extra=None):
    e, stem, key, _ = paths(vid)
    cell = 512
    tiles = [cv2.resize(x, (cell, cell), interpolation=cv2.INTER_AREA) for x in [base, out]]
    tiles.append(cv2.resize(np.tile(out, (2, 2, 1)), (cell, cell), interpolation=cv2.INTER_AREA))
    sheet = np.full((cell + 40, cell * 3, 3), 30, np.uint8)
    for i, (t, lbl) in enumerate(zip(tiles, ['base', f'{key} ({vid})', '2x2 tiling'])):
        sheet[40:, i * cell:(i + 1) * cell] = t
        cv2.putText(sheet, lbl, (i * cell + 10, 28), cv2.FONT_HERSHEY_SIMPLEX, .8, (235, 235, 235), 2)
    rdir = os.path.join(ROOT, 'art-src', os.path.dirname(stem), 'review'); os.makedirs(rdir, exist_ok=True)
    cs = os.path.join(rdir, os.path.basename(stem) + f'variant_{key}.jpg'); cv2.imwrite(cs, sheet, [cv2.IMWRITE_JPEG_QUALITY, 86])
    m = out.reshape(-1, 3).mean(0)[::-1]
    rep = {'id': vid, 'variantOf': e.get('variantOf'), 'key': key, 'note': note, 'mean_srgb': [round(float(v), 1) for v in m],
           'review': os.path.relpath(cs, ROOT)}
    if extra: rep.update(extra)
    json.dump(rep, open(os.path.join(rdir, os.path.basename(stem) + f'variant_{key}.json'), 'w'), indent=1)
    return rep

def derive(a):
    e, stem, key, out_png = paths(a.id)
    base = cv2.imread(a.base)
    if base is None: sys.exit('cannot read ' + a.base)
    L = lab(base); t = hex_lab(a.colour)
    mL, ma, mb = (L[..., i].mean() for i in range(3))
    o = L.copy()
    o[..., 0] = (L[..., 0] - mL) * a.lightness + t[0]
    o[..., 1] = (L[..., 1] - ma) * a.chroma + t[1]
    o[..., 2] = (L[..., 2] - mb) * a.chroma + t[2]
    out = from_lab(o)
    cv2.imwrite(out_png, out)
    rep = review(a.id, base, out, f'PROVISIONAL: derived from {os.path.relpath(a.base, ROOT)} to {a.colour} '
                 f'(lightness x{a.lightness}, chroma x{a.chroma}); shares normal/ORM with {e.get("variantOf")}',
                 {'status': 'provisional', 'sharesMaps': True, 'output': os.path.relpath(out_png, ROOT)})
    print('DERIVED', a.id, key, '->', os.path.relpath(out_png, ROOT), 'mean sRGB', rep['mean_srgb'])

def check(a):
    e, stem, key, out_png = paths(a.id)
    src = cv2.imread(a.source); base_src = cv2.imread(a.base)
    if src is None or base_src is None: sys.exit('cannot read inputs')
    h, w = src.shape[:2]; tw, th = e.get('width', 2048), e.get('height', 2048)
    checks = []
    def c(name, ok, detail, level='fail'): checks.append({'check': name, 'result': 'pass' if ok else level, 'detail': detail})
    c('square', w == h, f'{w}x{h}')
    c('power of two', (w & (w - 1)) == 0, f'{w}x{h}', 'warn')
    c('resolution', w >= tw, f'{w} px vs {tw} px target', 'warn' if w >= tw / 1.7 else 'fail')
    corr = float((structure(src) * structure(base_src)).mean())
    shares = corr >= 0.45
    c('surface structure matches base (can share normal/ORM)', shares, f'correlation {corr:.2f} (>= 0.45 shares maps)', 'warn')
    im = cv2.resize(src, (tw, th), interpolation=cv2.INTER_LANCZOS4 if w < tw else cv2.INTER_AREA)
    if shares:
        cv2.imwrite(out_png, im); note = f'delivered edit of {e.get("variantOf")}; shares its normal/ORM'
    else:
        # independent surface: process with its own maps, then rename to the variant names
        note = 'surface differs from the base: processed as an independent material with its own maps'
        extra = (['--upscaled-from', a.upscaled_from] if a.upscaled_from else []) + (['--upscale-note', a.upscale_note] if a.upscale_note else [])
        subprocess.run([sys.executable, os.path.join(ROOT, 'tools/textures/process_texture.py'), e['variantOf'], a.source, '--material', a.material, '--out-suffix', '_' + key] + extra, check=True)
        im = cv2.imread(out_png)   # the processed albedo (seams repaired, lighting flattened)
    fails = [x for x in checks if x['result'] == 'fail']; warns = [x for x in checks if x['result'] == 'warn']
    verdict = 'Failed' if fails else 'Passed with warnings' if warns else 'Passed'
    m = im.reshape(-1, 3).mean(0)[::-1]
    rep = review(a.id, cv2.resize(base_src, (tw, th)), im, note, {'status': 'delivered', 'sharesMaps': shares, 'ownMaps': not shares, 'checks': checks, 'validation': verdict})
    for x in checks: print(f"{x['result'].upper():5} {x['check']}: {x['detail']}")
    print('VALIDATION', verdict, '| shares normal/ORM' if shares else '| own maps')

ap = argparse.ArgumentParser(); sp = ap.add_subparsers(dest='cmd', required=True)
d = sp.add_parser('derive'); d.add_argument('id'); d.add_argument('base'); d.add_argument('colour')
d.add_argument('--chroma', type=float, default=0.5); d.add_argument('--lightness', type=float, default=1.0)
k = sp.add_parser('check'); k.add_argument('id'); k.add_argument('source'); k.add_argument('base'); k.add_argument('--material', default='plaster')
k.add_argument('--upscaled-from', default=None); k.add_argument('--upscale-note', default=None)
a = ap.parse_args()
derive(a) if a.cmd == 'derive' else check(a)
