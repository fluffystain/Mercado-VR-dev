#!/usr/bin/env python3
"""AI upscaling of tiling source artwork with Real-ESRGAN (RRDBNet), seam-safe.

  upscale.py ensure <source.png> [--model x2]     -> prints the path of the upscaled image (cached)
  upscale.py run <source.png>... [--model x2]     -> upscale now (needs PyTorch)

The source is wrap-padded before inference and cropped afterwards, so a tileable image stays tileable.
Results are cached in .cache/upscaled/<sha256 of source>-<model>.png, so a source is upscaled once.
`ensure` exits with code 3 when there is no cached result and PyTorch is not installed: the caller then
falls back to Lanczos (the texture pipeline records that as a warning).

Model weights: Real-ESRGAN by Xintao Wang et al. (BSD-3-Clause), downloaded from the official GitHub
releases on first use and cached in .cache/models/. The network definition below follows the published
RRDBNet architecture so that no extra packages are needed beyond torch.
"""
import argparse, hashlib, os, sys, urllib.request
import numpy as np, cv2

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CACHE = os.environ.get('UPSCALE_CACHE', os.path.join(ROOT, '.cache', 'upscaled'))
MODELS = os.environ.get('MODEL_CACHE', os.path.join(ROOT, '.cache', 'models'))
WEIGHTS = {
    'x2': ('https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.1/RealESRGAN_x2plus.pth', 2),
    'x4': ('https://github.com/xinntao/Real-ESRGAN/releases/download/v0.1.0/RealESRGAN_x4plus.pth', 4),
}
UA = 'Mercado-VR-AssetPipeline/1.0 (+https://github.com/fluffystain/Mercado-VR-dev)'

def sha256(p):
    h = hashlib.sha256()
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''): h.update(b)
    return h.hexdigest()

def cached_path(src, model): return os.path.join(CACHE, f'{sha256(src)[:20]}-realesrgan-{model}.png')

def build_net(scale):
    import torch, torch.nn as nn, torch.nn.functional as F
    class RDB(nn.Module):
        def __init__(s, nf=64, gc=32):
            super().__init__()
            s.conv1 = nn.Conv2d(nf, gc, 3, 1, 1); s.conv2 = nn.Conv2d(nf + gc, gc, 3, 1, 1)
            s.conv3 = nn.Conv2d(nf + 2 * gc, gc, 3, 1, 1); s.conv4 = nn.Conv2d(nf + 3 * gc, gc, 3, 1, 1)
            s.conv5 = nn.Conv2d(nf + 4 * gc, nf, 3, 1, 1); s.lrelu = nn.LeakyReLU(0.2, True)
        def forward(s, x):
            x1 = s.lrelu(s.conv1(x)); x2 = s.lrelu(s.conv2(torch.cat((x, x1), 1)))
            x3 = s.lrelu(s.conv3(torch.cat((x, x1, x2), 1))); x4 = s.lrelu(s.conv4(torch.cat((x, x1, x2, x3), 1)))
            return s.conv5(torch.cat((x, x1, x2, x3, x4), 1)) * 0.2 + x
    class RRDB(nn.Module):
        def __init__(s, nf=64, gc=32):
            super().__init__(); s.rdb1, s.rdb2, s.rdb3 = RDB(nf, gc), RDB(nf, gc), RDB(nf, gc)
        def forward(s, x): return s.rdb3(s.rdb2(s.rdb1(x))) * 0.2 + x
    class RRDBNet(nn.Module):
        def __init__(s, scale, nf=64, nb=23, gc=32):
            super().__init__(); s.scale = scale
            cin = 3 * (4 if scale == 2 else 16 if scale == 1 else 1)
            s.conv_first = nn.Conv2d(cin, nf, 3, 1, 1); s.body = nn.Sequential(*[RRDB(nf, gc) for _ in range(nb)])
            s.conv_body = nn.Conv2d(nf, nf, 3, 1, 1); s.conv_up1 = nn.Conv2d(nf, nf, 3, 1, 1); s.conv_up2 = nn.Conv2d(nf, nf, 3, 1, 1)
            s.conv_hr = nn.Conv2d(nf, nf, 3, 1, 1); s.conv_last = nn.Conv2d(nf, 3, 3, 1, 1); s.lrelu = nn.LeakyReLU(0.2, True)
        def forward(s, x):
            if s.scale == 2: x = F.pixel_unshuffle(x, 2)
            elif s.scale == 1: x = F.pixel_unshuffle(x, 4)
            f = s.conv_first(x); f = f + s.conv_body(s.body(f))
            f = s.lrelu(s.conv_up1(F.interpolate(f, scale_factor=2, mode='nearest')))
            f = s.lrelu(s.conv_up2(F.interpolate(f, scale_factor=2, mode='nearest')))
            return s.conv_last(s.lrelu(s.conv_hr(f)))
    return RRDBNet(scale)

def load_model(model):
    import torch
    url, scale = WEIGHTS[model]
    os.makedirs(MODELS, exist_ok=True); wp = os.path.join(MODELS, os.path.basename(url))
    if not os.path.exists(wp):
        print('downloading', url, file=sys.stderr)
        req = urllib.request.Request(url, headers={'User-Agent': UA})
        with urllib.request.urlopen(req, timeout=300) as r, open(wp + '.part', 'wb') as f: f.write(r.read())
        os.replace(wp + '.part', wp)
    print('weights', os.path.basename(wp), 'sha256', sha256(wp)[:16], file=sys.stderr)
    sd = torch.load(wp, map_location='cpu'); sd = sd.get('params_ema', sd.get('params', sd))
    net = build_net(scale); net.load_state_dict(sd, strict=True); net.eval()
    torch.set_num_threads(max(1, os.cpu_count() or 1))
    return net, scale

def upscale(img_bgr, net, scale, tile=256, overlap=16, wrap=24):
    import torch
    h, w = img_bgr.shape[:2]
    pad = np.pad(img_bgr, ((wrap, wrap), (wrap, wrap), (0, 0)), mode='wrap')          # seam-safe
    ph, pw = pad.shape[:2]; eh, ew = (-ph) % 4, (-pw) % 4                             # pixel-unshuffle needs even sizes
    pad = np.pad(pad, ((0, eh), (0, ew), (0, 0)), mode='edge')
    x = torch.from_numpy(pad[..., ::-1].astype(np.float32) / 255).permute(2, 0, 1)[None]
    H, W = x.shape[2:]; out = torch.zeros(1, 3, H * scale, W * scale)
    with torch.no_grad():
        for y0 in range(0, H, tile):
            for x0 in range(0, W, tile):
                ya, xa = max(0, y0 - overlap), max(0, x0 - overlap)
                yb, xb = min(H, y0 + tile + overlap), min(W, x0 + tile + overlap)
                ya -= ya % 2; xa -= xa % 2; yb += (yb - ya) % 2; xb += (xb - xa) % 2   # keep tiles even
                o = net(x[:, :, ya:yb, xa:xb]).clamp(0, 1)
                ty, tx = (y0 - ya) * scale, (x0 - xa) * scale
                th, tw = (min(H, y0 + tile) - y0) * scale, (min(W, x0 + tile) - x0) * scale
                out[:, :, y0 * scale:y0 * scale + th, x0 * scale:x0 * scale + tw] = o[:, :, ty:ty + th, tx:tx + tw]
    res = (out[0].permute(1, 2, 0).numpy()[..., ::-1] * 255 + .5).clip(0, 255).astype(np.uint8)
    return res[wrap * scale:(wrap + h) * scale, wrap * scale:(wrap + w) * scale]

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('cmd', choices=['ensure', 'run']); ap.add_argument('sources', nargs='+')
    ap.add_argument('--model', default='x2'); a = ap.parse_args()
    os.makedirs(CACHE, exist_ok=True)
    todo = [s for s in a.sources if not os.path.exists(cached_path(s, a.model))]
    if a.cmd == 'ensure' and not todo:
        for s in a.sources: print(cached_path(s, a.model))
        return
    try:
        import torch  # noqa: F401
    except ImportError:
        print('AI upscaling unavailable here (no PyTorch); the pipeline falls back to Lanczos', file=sys.stderr); sys.exit(3)
    net, scale = load_model(a.model)
    for s in todo:
        img = cv2.imread(s); out = upscale(img, net, scale)
        cv2.imwrite(cached_path(s, a.model), out)
        print(f'upscaled {os.path.relpath(s, ROOT)} {img.shape[1]} -> {out.shape[1]} px', file=sys.stderr)
    for s in a.sources: print(cached_path(s, a.model))

if __name__ == '__main__': main()
