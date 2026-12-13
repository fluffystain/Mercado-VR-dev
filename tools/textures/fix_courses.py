#!/usr/bin/env python3
"""Repair coursed masonry so it tiles: detect the horizontal mortar joints, give every course the same
height, and add the joint missing at the top/bottom edge (copied from a real joint of the image).
Writes <source stem>r1.png next to the source and prints what it did. The source is never changed.
Usage: fix_courses.py <source.png> [--courses N]"""
import argparse, os, numpy as np, cv2
ap = argparse.ArgumentParser(); ap.add_argument('source'); ap.add_argument('--courses', type=int, default=None); a = ap.parse_args()
b = cv2.imread(a.source); H, W = b.shape[:2]
g = cv2.cvtColor(b, cv2.COLOR_BGR2GRAY).astype(np.float32)
prof = cv2.GaussianBlur(g.mean(1)[:, None], (0, 0), 2)[:, 0]
thr = prof.mean() + 1.2 * prof.std()
peaks = [y for y in range(2, H - 2) if prof[y] > thr and prof[y] == prof[max(0, y - 12):y + 13].max()]
J = []
for y in peaks:
    if not J or y - J[-1] > 40: J.append(y)
# joint half-width: where the profile falls back to the course level
jw = int(np.median([max(3, sum(prof[y - k] > (prof[y] + np.median(prof)) / 2 for k in range(0, 12))) for y in J]))
peak = np.mean([prof[y] for y in J]); base = np.median(prof); mid = base + 0.6 * (peak - base)
top_j, bot_j = prof[:jw + 1].max() > mid, prof[-jw - 1:].max() > mid
edge_ok = top_j and bot_j            # a full joint at the wrap shows as half a joint on each edge
print('joints at', J, '| half-width', jw, 'px | joint half at top:', top_j, 'bottom:', bot_j)
bounds = [0] + J + [H]
segs = [e - s for s, e in zip(bounds[:-1], bounds[1:])]
m = float(np.median(segs[1:-1]))
split = abs((segs[0] + segs[-1]) - m) < 0.3 * m      # the edge segments are two halves of one course
n = a.courses or (len(segs) - 1 if split else len(segs))
uneven = max(abs(x - m) for x in (segs if not split else segs[1:-1])) > 0.12 * m or (not split and min(segs[0], segs[-1]) < 0.85 * m)
if edge_ok and not uneven: print('nothing to repair'); raise SystemExit
target = H / n
rows = []
for i, seg_h in enumerate(segs):
    s0 = bounds[i]; seg = b[s0:s0 + seg_h]
    want = target * seg_h / (segs[0] + segs[-1]) if split and i in (0, len(segs) - 1) else target
    rows.append(cv2.resize(seg, (W, max(1, int(round(want)))), interpolation=cv2.INTER_CUBIC))
print(f'course heights before: {segs} (median {m:.0f}); {"split" if split else "whole"} edge courses')
out = np.vstack(rows)
out = cv2.resize(out, (W, H), interpolation=cv2.INTER_CUBIC) if out.shape[0] != H else out
# new joint positions and the joint strip to paste at the wrap (taken from the middle joint)
g2 = cv2.GaussianBlur(cv2.cvtColor(out, cv2.COLOR_BGR2GRAY).astype(np.float32).mean(1)[:, None], (0, 0), 1)[:, 0]
near = int(round(H / n * (n // 2)))                     # a joint lies here after equalising the courses
src_y = near - 15 + int(np.argmax(g2[near - 15:near + 16]))
strip = out[src_y - jw - 2: src_y + jw + 3].astype(np.float32)          # joint plus a little stone each side
k = strip.shape[0]; half = k // 2
alpha = np.clip(1 - np.abs(np.arange(k) - half) / (half + .5), 0, 1) ** .5   # soft edges
o = out.astype(np.float32)
# lower half of the joint at the top rows, upper half at the bottom rows: continuous across the wrap
top, bot = strip[half:], strip[:half]
at, ab = alpha[half:, None, None], alpha[:half, None, None]
o[:top.shape[0]] = o[:top.shape[0]] * (1 - at) + top * at
o[H - bot.shape[0]:] = o[H - bot.shape[0]:] * (1 - ab) + bot * ab
res = o.clip(0, 255).astype(np.uint8)
dst = os.path.splitext(a.source)[0] + 'r1.png'
cv2.imwrite(dst, res)
print(f'{n} courses of {H / n:.0f} px; joint added at the tile edge; wrote {dst}')
