#!/usr/bin/env python3
"""Quick lit preview of a processed material (no GPU): albedo x (ambient + sun . normal) x AO,
under a raking and a high sun, at 1024. Writes art-src/.../review/<stem>relit.jpg.
Usage: relight.py <public/assets/.../stem_>   (e.g. public/assets/packs/mercado/textures/mx_cobble_basalt_)"""
import sys, os, numpy as np, cv2
stem = sys.argv[1]; S = 1024
alb = cv2.resize(cv2.imread(stem + 'albedo.png'), (S, S), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
nrm = cv2.resize(cv2.imread(stem + 'normal.png'), (S, S), interpolation=cv2.INTER_AREA)[..., ::-1].astype(np.float32) / 255 * 2 - 1
orm = cv2.resize(cv2.imread(stem + 'orm.png'), (S, S), interpolation=cv2.INTER_AREA)[..., ::-1].astype(np.float32) / 255
nrm[..., 1] *= -1   # OpenGL green-up -> image rows go down
lin = np.where(alb <= .04045, alb / 12.92, ((alb + .055) / 1.055) ** 2.4)
out = []
for el, az in [(18, 135), (60, 200)]:
    e, a = np.radians(el), np.radians(az)
    L = np.array([np.cos(e) * np.cos(a), np.cos(e) * np.sin(a), np.sin(e)])
    d = np.clip((nrm * L).sum(-1), 0, 1) / np.sin(e)
    c = lin * (0.25 * orm[..., :1] + 0.85 * d[..., None])
    c = c / (1 + c)   # simple tone map
    out.append((np.clip(c ** (1 / 2.2) * 1.25, 0, 1) * 255).astype(np.uint8))
img = np.hstack(out); rev = stem.replace('public/assets/', 'art-src/')
p = os.path.join(os.path.dirname(rev), 'review', os.path.basename(stem) + 'relit.jpg')
cv2.imwrite(p, img, [cv2.IMWRITE_JPEG_QUALITY, 85]); print(p)
