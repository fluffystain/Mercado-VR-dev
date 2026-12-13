#!/usr/bin/env python3
"""Labelled contact sheets from tests/render.py screenshots: one sheet per camera, columns = look/sky, rows = weather.
Usage: contact_sheet.py <shots dir> <out dir>"""
import glob, os, sys, cv2, numpy as np
src, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True)
shots = sorted(glob.glob(os.path.join(src, '*.png')))
groups = {}
for p in shots:
    parts = os.path.basename(p)[:-4].split('_'); env, rest = parts[0], parts[1:]
    gi = next(i for i, x in enumerate(rest) if x in ('fair', 'clear', 'cloudy', 'overcast', 'rain', 'downpour', 'mist', 'drizzle'))
    cam, wx, look = '_'.join(rest[:gi]), rest[gi], '_'.join(rest[gi + 1:])
    groups.setdefault((env, cam), {}).setdefault(wx, {})[look] = p
for (env, cam), rows in groups.items():
    looks = sorted({l for r in rows.values() for l in r}, key=lambda l: (l != 'original', l))
    tiles = []
    for wx in rows:
        row = []
        for l in looks:
            im = cv2.imread(rows[wx][l]) if l in rows[wx] else np.zeros((932, 430, 3), np.uint8)
            im = cv2.resize(im, (430, int(im.shape[0] * 430 / im.shape[1])))
            cv2.rectangle(im, (0, 0), (430, 30), (20, 20, 20), -1); cv2.putText(im, f'{wx} | {l}', (8, 21), cv2.FONT_HERSHEY_SIMPLEX, .6, (60, 200, 255), 2, cv2.LINE_AA)
            row.append(im)
        h = max(i.shape[0] for i in row); tiles.append(np.hstack([np.pad(i, ((0, h - i.shape[0]), (0, 0), (0, 0))) for i in row]))
    w = max(t.shape[1] for t in tiles); sheet = np.vstack([np.pad(t, ((0, 0), (0, w - t.shape[1]), (0, 0))) for t in tiles])
    cv2.imwrite(os.path.join(out, f'{env}_{cam}.jpg'), sheet, [cv2.IMWRITE_JPEG_QUALITY, 82]); print('sheet', env, cam, len(rows), 'x', len(looks))
