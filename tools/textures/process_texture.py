#!/usr/bin/env python3
"""Turn one source image into a game-ready PBR texture set, and report on it.

  python3 tools/textures/process_texture.py MX-02 art-src/packs/mercado/textures/mx_plaster_limewash_source_v1.png
          [--material plaster] [--neutral] [--strength 2.0] [--no-fix-seams]

Steps (each is reported in <stem>_report.json and on screen):
  1. Validate against public/assets/manifest.json: size, power of two, alpha, seams, lighting, clipping.
  2. Resize to the manifest size (Lanczos), with a warning when it has to upscale.
  3. Repair seams if the wrap-around edge is clearly worse than the interior (offset + feathered blend).
  4. Flatten baked lighting when low-frequency brightness varies more than 6 %.
  5. Derive a height field (high-passed luminance), then
       normal  - OpenGL convention (green up), as glTF expects, linear
       orm     - R ambient occlusion (cavity), G roughness, B metalness, linear
  6. Optional --neutral: a low-saturation version of the albedo for materials the game tints per
     building (plaster, paint, render, tarp), so streets keep their colour variety.
  7. Writes PNGs next to the runtime path in public/assets/ (the game loads PNG until KTX2 exists)
     and a contact sheet for review. KTX2 is encoded by tools/textures/encode_ktx2.sh (CI or local).
"""
import argparse, json, os, sys
import numpy as np
import cv2

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PRESETS = {   # base roughness, roughness range from height, metalness, normal strength, AO strength
    'plaster': (0.88, 0.10, 0.0, 1.2, 0.9), 'stone': (0.80, 0.15, 0.0, 3.0, 1.0), 'cobble': (0.78, 0.15, 0.0, 4.0, 1.2),
    'brick': (0.85, 0.10, 0.0, 3.5, 1.1), 'wood': (0.70, 0.15, 0.0, 2.5, 0.8), 'metal': (0.45, 0.25, 1.0, 1.5, 0.6),
    'fabric': (0.92, 0.05, 0.0, 1.5, 0.5), 'ground': (0.90, 0.08, 0.0, 3.0, 1.0), 'default': (0.80, 0.10, 0.0, 2.0, 0.8)}

def wrap_blur(img, sigma):
    """Gaussian blur that wraps around the edges, so tiling textures stay seamless."""
    k = int(sigma * 3) + 1
    pad = np.pad(img, ((k, k), (k, k)) + ((0, 0),) * (img.ndim - 2), mode='wrap')
    return cv2.GaussianBlur(pad, (0, 0), sigma)[k:-k, k:-k]

def wrap_op(img, fn, pad=96):
    """Run an image operation with wrap-around padding, so masks and distances tile."""
    padw = ((pad, pad), (pad, pad)) + ((0, 0),) * (img.ndim - 2)
    return fn(np.pad(img, padw, mode='wrap'))[pad:-pad, pad:-pad]

def joint_height(im, cfg, tw):
    """Height for masonry and paving from the stone/joint layout (not from brightness):
    joints are low, stones rise from their edges (rounded cobbles or bevelled ashlar), plus fine detail.
    cfg: rule 'warm' (sandy joints warmer than the stones) or 'bright' (pale mortar lines), delta,
    radius (edge rounding in px at 1024), profile 'dome' or 'bevel', detail (weight of the surface grain),
    detail_blur (px, softens generator micro-patterns), lines (keep only straight joints), min_joint, min_stone."""
    W = 1024
    w = cv2.resize(im, (W, W), interpolation=cv2.INTER_AREA)
    lab = cv2.cvtColor(w, cv2.COLOR_BGR2LAB).astype(np.float32)
    if cfg.get('rule', 'warm') == 'warm':
        score = np.clip((lab[..., 2] - 128) + 0.5 * (lab[..., 1] - 128), 0, 255).astype(np.uint8)
    else:   # bright, low-chroma mortar lines
        chroma = np.hypot(lab[..., 1] - 128, lab[..., 2] - 128)
        score = np.clip(lab[..., 0] * 100 / 255 * 2.55 - chroma * 0.5, 0, 255).astype(np.uint8)
    score = wrap_op(score, lambda x: cv2.medianBlur(x, 5)).astype(np.float32)
    local = wrap_op(score, lambda x: cv2.blur(x, (61, 61)))
    j = ((score - local) > cfg.get('delta', 4)).astype(np.uint8) * 255
    j = wrap_op(j, lambda x: cv2.morphologyEx(cv2.morphologyEx(x, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)), cv2.MORPH_CLOSE, np.ones((7, 7), np.uint8)))
    if cfg.get('lines'):   # ashlar and brick: joints are straight lines, so keep only long thin structures
        L = cfg.get('line_len', 31)
        hl = wrap_op(j, lambda x: cv2.morphologyEx(x, cv2.MORPH_OPEN, np.ones((1, L), np.uint8)))
        vl = wrap_op(j, lambda x: cv2.morphologyEx(x, cv2.MORPH_OPEN, np.ones((L, 1), np.uint8)))
        j = wrap_op(np.maximum(hl, vl), lambda x: cv2.dilate(x, np.ones((3, 3), np.uint8)))
    n, lbl, st, _ = cv2.connectedComponentsWithStats(j, connectivity=8)
    keep = np.isin(lbl, [i for i in range(1, n) if st[i, 4] >= cfg.get('min_joint', 400)]).astype(np.uint8) * 255
    n, lbl, st, _ = cv2.connectedComponentsWithStats(255 - keep, connectivity=4)
    keep[np.isin(lbl, [i for i in range(1, n) if st[i, 4] < cfg.get('min_stone', 300)])] = 255
    dist = wrap_op(255 - keep, lambda x: cv2.distanceTransform(x, cv2.DIST_L2, 5), pad=128)
    r = cfg.get('radius', 26)
    t = np.clip(dist / r, 0, 1)
    shape = 1 - (1 - t) ** 2 if cfg.get('profile', 'dome') == 'dome' else np.sqrt(t)
    shape = wrap_op(shape.astype(np.float32), lambda x: cv2.GaussianBlur(x, (0, 0), 1.2))
    big = cv2.resize(shape, (tw, tw), interpolation=cv2.INTER_CUBIC)
    g = srgb_to_lin(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255)
    if cfg.get('detail_blur'): g = wrap_blur(g, cfg['detail_blur'])   # soften generator micro-patterns
    hp = g - wrap_blur(g, tw / 128); hp = hp / (np.abs(hp).max() + 1e-6)
    stone = cv2.resize((keep == 0).astype(np.float32), (tw, tw), interpolation=cv2.INTER_LINEAR)
    h = big + cfg.get('detail', 0.15) * hp * (0.35 + 0.65 * stone)
    return (h - h.min()) / max(1e-6, h.max() - h.min()), float((keep > 0).mean()), keep

def resize_wrap(img, size, interp):
    """Resize a tiling image without breaking its seams: pad with wrapped pixels, resize, crop."""
    h, w = img.shape[:2]; p = 8; tw, th = size
    big = cv2.resize(np.pad(img, ((p, p), (p, p)) + ((0, 0),) * (img.ndim - 2), mode='wrap'),
                     (round((w + 2 * p) * tw / w), round((h + 2 * p) * th / h)), interpolation=interp)
    oy, ox = round(p * th / h), round(p * tw / w)
    return big[oy:oy + th, ox:ox + tw]

def srgb_to_lin(x): return np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)

def seam_ratio(im):
    f = im.astype(np.float32)
    ih, iv = np.mean(np.abs(np.diff(f, axis=1))), np.mean(np.abs(np.diff(f, axis=0)))
    return float(np.mean(np.abs(f[:, 0] - f[:, -1])) / max(ih, 1e-3)), float(np.mean(np.abs(f[0] - f[-1])) / max(iv, 1e-3))

def make_tileable(im, feather=0.18):
    """Blend the image with a half-offset copy using a soft cross mask centred on the old seams."""
    h, w = im.shape[:2]
    off = np.roll(np.roll(im, w // 2, 1), h // 2, 0).astype(np.float32)
    x = np.abs(np.linspace(-1, 1, w))[None, :]; y = np.abs(np.linspace(-1, 1, h))[:, None]
    edge = np.maximum(x, y)                      # 1 at the borders of the original
    m = np.clip((edge - (1 - feather * 2)) / (feather * 2), 0, 1)[..., None]
    return (im.astype(np.float32) * (1 - m) + off * m).clip(0, 255).astype(np.uint8)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('id'); ap.add_argument('source')
    ap.add_argument('--material', default=None); ap.add_argument('--neutral', action='store_true')
    ap.add_argument('--strength', type=float, default=None); ap.add_argument('--no-fix-seams', action='store_true')
    ap.add_argument('--height', default=None, help='JSON: {"mode":"joints","rule":"warm|bright","delta":4,"radius":26,"profile":"dome|bevel","detail":0.15}')
    ap.add_argument('--neutralise', default=None, help='JSON {"chroma":0.12,"lightness":86}: make the albedo tintable (Lab: colour scaled to chroma x, mean lightness set)')
    ap.add_argument('--normal-src', default=None, help='use this normal map (OpenGL) instead of generating one')
    ap.add_argument('--orm-src', default=None, help='use this ORM/ARM map (R=AO, G=roughness, B=metalness)')
    ap.add_argument('--ao-src', default=None); ap.add_argument('--rough-src', default=None); ap.add_argument('--metal-src', default=None)
    ap.add_argument('--source-label', default=None, help='where the maps came from, for the report')
    ap.add_argument('--upscaled-from', default=None, help='the original source, when the given source is an AI-upscaled copy')
    ap.add_argument('--upscale-note', default=None, help='recorded as a warning, e.g. that AI upscaling was not available')
    ap.add_argument('--out-suffix', default='', help='e.g. _ochre: writes albedo_ochre, normal_ochre, orm_ochre')
    a = ap.parse_args()
    man = {e['id']: e for e in json.load(open(os.path.join(ROOT, 'public/assets/manifest.json')))['assets']}
    if a.id not in man: sys.exit('unknown manifest ID ' + a.id)
    e = man[a.id]
    stem = e['file'].split('{')[0] if '{' in e['file'] else os.path.splitext(e['file'])[0] + '_'
    out_dir = os.path.join(ROOT, 'public/assets', os.path.dirname(stem)); os.makedirs(out_dir, exist_ok=True)
    base = os.path.join(ROOT, 'public/assets', stem)
    mat = a.material or next((k for k in PRESETS if k in e['file'] or k in e['replaces'].lower()), 'default')
    r0, rr, metal, strength, ao_k = PRESETS[mat]
    if a.strength: strength = a.strength

    src = cv2.imread(a.source, cv2.IMREAD_UNCHANGED)
    if src is None: sys.exit('cannot read ' + a.source)
    rep = {'id': a.id, 'source': os.path.relpath(a.upscaled_from or a.source, ROOT), 'material_preset': mat, 'checks': [], 'outputs': []}
    if a.upscaled_from:
        o = cv2.imread(a.upscaled_from, cv2.IMREAD_UNCHANGED)
        rep['steps'] = [f'AI upscaled with Real-ESRGAN from {o.shape[1]}x{o.shape[0]} (seam-safe), cached copy {os.path.relpath(a.source, ROOT)}']
    def check(name, ok, detail, level='fail'):
        rep['checks'].append({'check': name, 'result': 'pass' if ok else level, 'detail': detail})
    h, w = src.shape[:2]
    has_alpha = src.ndim == 3 and src.shape[2] == 4
    want_alpha = e['alpha'].lower().startswith(('yes', 'alpha'))
    im = src[..., :3] if src.ndim == 3 else cv2.cvtColor(src, cv2.COLOR_GRAY2BGR)
    tw, th = e.get('width', w), e.get('height', h)
    check('square/aspect matches manifest', abs(w / h - tw / th) < 0.01, f'{w}x{h} vs {tw}x{th}')
    if a.upscale_note: check('AI upscaling', False, a.upscale_note, 'warn')
    check('power of two', (w & (w - 1)) == 0 and (h & (h - 1)) == 0, f'{w}x{h}', 'warn')
    up = max(tw / w, th / h)
    check('resolution', up <= 1.0, f'source {w}x{h}, target {tw}x{th}' + (f' (upscaled x{up:.2f}: detail will be soft)' if up > 1 else ''), 'warn' if up <= 1.7 else 'fail')
    check('alpha matches manifest', has_alpha == want_alpha or (not want_alpha and has_alpha and src[..., 3].min() == 255),
          f'source alpha {has_alpha}, manifest "{e["alpha"]}"')
    sh, sv = seam_ratio(im)
    seams_ok = sh < 1.6 and sv < 1.6
    check('seamless tiling', seams_ok, f'edge/interior difference L|R {sh:.2f}, T|B {sv:.2f} (1.0 = perfect, < 1.6 passes)')
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32)
    lf = cv2.GaussianBlur(g, (0, 0), w / 8)
    light = (lf.max() - lf.min()) / g.mean()
    check('even lighting (no baked gradient)', light < 0.06, f'low-frequency brightness range {light*100:.1f}%', 'warn')
    check('no clipped highlights or crushed shadows', (g > 250).mean() < 0.005 and (g < 5).mean() < 0.005,
          f'clipped {(g>250).mean()*100:.2f}%, crushed {(g<5).mean()*100:.2f}%', 'warn')
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).reshape(-1, 3).mean(0)
    rep['stats'] = {'mean_hsv_0_255': [round(float(v), 1) for v in hsv], 'mean_luminance': round(float(g.mean()), 1)}

    # --- processing ---
    if not seams_ok and not a.no_fix_seams:
        im = make_tileable(im); rep['steps'] = rep.get('steps', []) + ['seams repaired (offset blend)']
    im = resize_wrap(im, (tw, th), cv2.INTER_LANCZOS4 if up > 1 else cv2.INTER_AREA)
    if up > 1:   # gentle unsharp mask to recover some edge contrast after upscaling
        bl = wrap_blur(im, 1.2); im = cv2.addWeighted(im, 1.35, bl, -0.35, 0)
        rep.setdefault('steps', []).append(f'upscaled x{up:.2f} with Lanczos + unsharp mask (no AI upscale)')
    if light >= 0.06:
        f = im.astype(np.float32); L = wrap_blur(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32), tw / 8)   # wraps, so the flattened map still tiles
        im = (f * (L.mean() / np.maximum(L, 1))[..., None]).clip(0, 255).astype(np.uint8)
        rep.setdefault('steps', []).append('baked lighting flattened')
    if a.neutralise:   # a tintable material: keep lightness variation, remove the colour cast
        nc = json.loads(a.neutralise); L = cv2.cvtColor(im.astype(np.float32) / 255, cv2.COLOR_BGR2LAB)
        before = L[..., 1:].mean((0, 1))
        L[..., 0] = L[..., 0] - L[..., 0].mean() + nc.get('lightness', L[..., 0].mean())
        for c in (1, 2): L[..., c] = (L[..., c] - L[..., c].mean()) * nc.get('chroma', 0.12)
        im = (cv2.cvtColor(L, cv2.COLOR_LAB2BGR).clip(0, 1) * 255 + .5).astype(np.uint8)
        rep.setdefault('steps', []).append(f"neutralised for tinting (colour cast a*{before[0]:.0f} b*{before[1]:.0f} removed, variation x{nc.get('chroma',0.12)})")
    gray = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
    lin = srgb_to_lin(gray)
    os.makedirs(os.path.join(ROOT, 'art-src', os.path.dirname(stem), 'review'), exist_ok=True)
    hcfg = json.loads(a.height) if a.height else None
    if hcfg and hcfg.get('mode') == 'joints':
        height, jfrac, jmask = joint_height(im, hcfg, tw)
        rep.setdefault('steps', []).append(f"height from the stone/joint layout ({hcfg.get('rule','warm')} joints, {jfrac*100:.1f}% of the area)")
        cv2.imwrite(os.path.join(ROOT, 'art-src', os.path.dirname(stem), 'review', os.path.basename(stem) + (a.out_suffix.lstrip('_') + '_' if a.out_suffix else '') + 'joint_mask.png'), jmask)
    else:
        height = lin - wrap_blur(lin, tw / 64)
        height = wrap_blur(height, 0.8)
        height = (height - height.min()) / max(1e-6, height.max() - height.min())
    # normals with wrap-around derivatives so the map tiles too
    dx = (np.roll(height, -1, 1) - np.roll(height, 1, 1)) * strength * (tw / 1024)
    dy = (np.roll(height, -1, 0) - np.roll(height, 1, 0)) * strength * (tw / 1024)
    n = np.dstack([-dx, dy, np.ones_like(height)])          # image y points down; OpenGL green points up
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    normal = ((n * 0.5 + 0.5) * 255).astype(np.uint8)
    tilt = np.degrees(np.arccos(np.clip(n[..., 2], -1, 1)))
    rep.setdefault('stats', {})['normal_tilt_deg'] = {'mean': round(float(tilt.mean()), 1), 'p95': round(float(np.percentile(tilt, 95)), 1)}
    blur = wrap_blur(height, tw / 256)
    ao = np.clip(1 - ao_k * np.maximum(0, blur - height) * 4, 0.35, 1)
    rough = np.clip(r0 + rr * (0.5 - height), 0.05, 1)
    orm = np.dstack([np.full_like(ao, metal), rough, ao])     # BGR order for OpenCV -> R=ao G=rough B=metal
    files = {'albedo': im, 'normal': normal[..., ::-1], 'orm': (orm * 255).astype(np.uint8)}
    # supplied maps (e.g. Poly Haven): used as delivered, resized with the same seam-safe resampling
    def load_map(p, gray=False):
        m = cv2.imread(p, cv2.IMREAD_GRAYSCALE if gray else cv2.IMREAD_COLOR)
        if m is None: sys.exit('cannot read ' + p)
        if m.dtype != np.uint8: m = (m / 257).astype(np.uint8)
        return resize_wrap(m, (tw, th), cv2.INTER_AREA if m.shape[1] >= tw else cv2.INTER_CUBIC)
    if a.normal_src:
        files['normal'] = load_map(a.normal_src)
        nn = files['normal'][..., ::-1].astype(np.float32) / 127.5 - 1; nn /= np.linalg.norm(nn, axis=2, keepdims=True) + 1e-6
        tl = np.degrees(np.arccos(np.clip(nn[..., 2], -1, 1)))
        rep.setdefault('stats', {})['normal_tilt_deg'] = {'mean': round(float(tl.mean()), 1), 'p95': round(float(np.percentile(tl, 95)), 1)}
        rep.setdefault('steps', []).append('normal map supplied (not generated)')
    if a.orm_src:
        files['orm'] = load_map(a.orm_src); rep.setdefault('steps', []).append('ORM supplied (ARM map: R=AO, G=roughness, B=metal)')
    elif a.ao_src or a.rough_src or a.metal_src:
        o = files['orm'].copy()   # BGR order: B=metal, G=rough, R=ao
        if a.ao_src: o[..., 2] = load_map(a.ao_src, True)
        if a.rough_src: o[..., 1] = load_map(a.rough_src, True)
        if a.metal_src: o[..., 0] = load_map(a.metal_src, True)
        files['orm'] = o; rep.setdefault('steps', []).append('ORM assembled from supplied AO/roughness/metal maps')
    if a.source_label: rep['source_label'] = a.source_label
    if a.neutral:
        hsvn = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(np.float32)
        hsvn[..., 1] *= 0.18; hsvn[..., 2] = np.clip(hsvn[..., 2] * (205 / max(1, hsvn[..., 2].mean())), 0, 255)
        files['albedo_neutral'] = cv2.cvtColor(hsvn.astype(np.uint8), cv2.COLOR_HSV2BGR)
    for k, img in files.items():
        p = base + k + a.out_suffix + '.png'; cv2.imwrite(p, img); rep['outputs'].append(os.path.relpath(p, ROOT))
    # contact sheet for review
    cell = 512
    tile = cv2.resize(np.tile(im, (2, 2, 1)), (cell, cell), interpolation=cv2.INTER_AREA)
    offs = cv2.resize(np.roll(np.roll(im, tw // 2, 1), th // 2, 0), (cell, cell), interpolation=cv2.INTER_AREA)
    tiles = [cv2.resize(files[k], (cell, cell), interpolation=cv2.INTER_AREA) for k in ('albedo', 'normal', 'orm')] + [tile, offs]
    if 'albedo_neutral' in files: tiles.append(cv2.resize(files['albedo_neutral'], (cell, cell), interpolation=cv2.INTER_AREA))
    labels = ['albedo', 'normal (OpenGL)', 'ORM', '2x2 tiling', 'half-offset seam check', 'neutral (tintable)']
    sheet = np.full((cell + 40, cell * len(tiles), 3), 30, np.uint8)
    for i, t in enumerate(tiles):
        sheet[40:, i * cell:(i + 1) * cell] = t
        cv2.putText(sheet, labels[i], (i * cell + 10, 28), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (235, 235, 235), 2)
    tag = os.path.basename(stem) + (a.out_suffix.lstrip('_') + '_' if a.out_suffix else '')
    cs = os.path.join(ROOT, 'art-src', os.path.dirname(stem), 'review', tag + 'contact_sheet.jpg')
    os.makedirs(os.path.dirname(cs), exist_ok=True); cv2.imwrite(cs, sheet, [cv2.IMWRITE_JPEG_QUALITY, 88])
    rep['contact_sheet'] = os.path.relpath(cs, ROOT)
    if not seams_ok and not a.no_fix_seams:   # re-check the repaired output: a repaired seam is a warning, not a failure
        rh, rv = seam_ratio(files['albedo'])
        for c in rep['checks']:
            if c['check'] == 'seamless tiling':
                c['detail'] += f'; after repair L|R {rh:.2f}, T|B {rv:.2f}'
                if rh < 1.6 and rv < 1.6: c['result'] = 'warn'; c['check'] = 'seamless tiling (source failed, repaired by the pipeline)'
    fails = [c for c in rep['checks'] if c['result'] == 'fail']; warns = [c for c in rep['checks'] if c['result'] == 'warn']
    rep['validation'] = 'Failed' if fails else ('Passed with warnings' if warns else 'Passed')
    rp = os.path.join(ROOT, 'art-src', os.path.dirname(stem), 'review', tag + 'report.json')
    json.dump(rep, open(rp, 'w'), indent=1)
    for c in rep['checks']: print(f"{c['result'].upper():5} {c['check']}: {c['detail']}")
    for s in rep.get('steps', []): print('STEP ', s)
    print('VALIDATION', rep['validation']); print('outputs', *rep['outputs'], rep['contact_sheet'], sep='\n  ')

if __name__ == '__main__': main()
