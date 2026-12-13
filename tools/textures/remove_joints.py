#!/usr/bin/env python3
"""Plain stone from a coursed-masonry material set: the mortar joints are filled with stone transferred from
shifted copies of the same texture (wrap-around, so it still tiles), identically in albedo, normal and ORM.
Gives a joint-free version of the same stone for carved parts (MX-03 -> MX-03-P).
Usage: remove_joints.py <base prefix> <joint_mask.png> <out prefix>
  e.g. public/assets/packs/mercado/textures/mx_cantera_stone  art-src/.../review/mx_cantera_stone_joint_mask.png
       public/assets/packs/mercado/textures/mx_cantera_plain"""
import sys, numpy as np, cv2
base, mask, out = sys.argv[1:4]
maps = {k: cv2.imread(f'{base}_{k}.png', cv2.IMREAD_UNCHANGED) for k in ('albedo', 'normal', 'orm')}
a = maps['albedo'][..., :3]; H, W = a.shape[:2]
m = cv2.imread(mask, cv2.IMREAD_GRAYSCALE); m = cv2.resize(m, (W, H), interpolation=cv2.INTER_NEAREST)
m = (m > 127).astype(np.uint8) * 255
L = cv2.cvtColor(a, cv2.COLOR_BGR2LAB)[..., 0].astype(np.float32); loc = cv2.GaussianBlur(L, (0, 0), 25)
near = cv2.dilate(m, np.ones((31, 31), np.uint8)) > 0
m[(L > loc + 14) & near] = 255                       # bright mortar the joint mask missed
m = cv2.dilate(m, np.ones((11, 11), np.uint8))
# where each hole pixel takes its stone from (same source for every map)
sy, sx = np.mgrid[0:H, 0:W]; hole = m > 0
for dy, dx in [(0, 140), (140, 0), (0, -170), (-170, 0), (90, 230), (-230, 90), (61, 317), (-311, -57)]:
    srcy, srcx = (sy - dy) % H, (sx - dx) % W
    take = hole & ~(m[srcy, srcx] > 0); sy = np.where(take, srcy, sy); sx = np.where(take, srcx, sx); hole &= ~take
soft = cv2.GaussianBlur((m > 0).astype(np.float32), (0, 0), 2)[..., None]
for k, img in maps.items():
    r = img[sy, sx]
    if hole.any(): r = cv2.inpaint(r[..., :3] if r.shape[2] > 3 else r, hole.astype(np.uint8) * 255, 5, cv2.INPAINT_TELEA)
    pad = 16; rp = np.pad(r, ((pad, pad), (pad, pad), (0, 0)), mode='wrap')
    e = cv2.GaussianBlur(rp, (0, 0), 1.5)[pad:-pad, pad:-pad].astype(np.float32)
    r = np.clip(r * (1 - soft * .35) + e * soft * .35, 0, 255).astype(np.uint8)
    if k == 'normal':   # renormalise the blended normals
        n = r.astype(np.float32)[..., ::-1] / 127.5 - 1; n /= np.linalg.norm(n, axis=2, keepdims=True) + 1e-6
        r = ((n + 1) * 127.5).clip(0, 255).astype(np.uint8)[..., ::-1]
    cv2.imwrite(f'{out}_{k}.png', r)
print(out, f'{(m > 0).mean() * 100:.1f}% of the area refilled, {hole.mean() * 100:.2f}% inpainted')
