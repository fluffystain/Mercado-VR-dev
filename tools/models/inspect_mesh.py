#!/usr/bin/env python3
"""Geometry inspection of a GLB (numpy): connected parts, open edges (holes), non-manifold edges,
degenerate triangles and a radial section (outer/inner surface heights per radius) to find bowls and rims.
Usage: inspect_mesh.py <file.glb> [--scale k] [--json out.json]"""
import json, struct, sys, numpy as np
sys.path.insert(0, __import__('os').path.dirname(__file__)); import process_model as pm
def load(path):
    ver, g, b = pm.read_glb(path); P, F = [], []; base = 0
    for mesh in g['meshes']:
        for p in mesh['primitives']:
            a = g['accessors'][p['attributes']['POSITION']]; bv = g['bufferViews'][a['bufferView']]
            off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride') or 12
            v = np.frombuffer(b, np.uint8, a['count'] * st, off).reshape(-1, st)[:, :12].copy().view('<f4').reshape(-1, 3)
            ia = g['accessors'][p['indices']]; ib = g['bufferViews'][ia['bufferView']]
            dt = {5121: '<u1', 5123: '<u2', 5125: '<u4'}[ia['componentType']]
            idx = np.frombuffer(b, dt, ia['count'], ib.get('byteOffset', 0) + ia.get('byteOffset', 0)).astype(np.int64).reshape(-1, 3)
            P.append(v); F.append(idx + base); base += len(v)
    return np.vstack(P).astype(np.float64), np.vstack(F)
def main():
    path = sys.argv[1]; k = float(sys.argv[sys.argv.index('--scale') + 1]) if '--scale' in sys.argv else 1.0
    out = inspect(path, k)
    if '--json' in sys.argv: json.dump(out, open(sys.argv[sys.argv.index('--json') + 1], 'w'), indent=1)
    print(json.dumps({k: v for k, v in out.items() if k != 'radial_section'}, indent=1))
    for p in out['radial_section'][::2]: print(f"r {p['r']:.2f}: " + '  '.join(f'{a:.2f}-{b:.2f}' for a, b in p['spans']))
def inspect(path, k=1.0):
    V, F = load(path); V = V * k; V[:, 1] -= V[:, 1].min(); c = (V.max(0) + V.min(0)) / 2; V[:, 0] -= c[0]; V[:, 2] -= c[2]
    # weld coincident vertices (Meshy splits vertices along normal seams)
    q = np.round(V / 1e-5).astype(np.int64); _, inv = np.unique(q, axis=0, return_inverse=True); inv = inv.ravel(); F2 = inv[F]
    a, b_, c_ = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]; area = np.linalg.norm(np.cross(b_ - a, c_ - a), axis=1) / 2
    degen = int(((F2[:, 0] == F2[:, 1]) | (F2[:, 1] == F2[:, 2]) | (F2[:, 0] == F2[:, 2]) | (area < 1e-12)).sum())
    E = np.sort(np.vstack([F2[:, [0, 1]], F2[:, [1, 2]], F2[:, [2, 0]]]), axis=1)
    ue, cnt = np.unique(E, axis=0, return_counts=True)
    boundary = ue[cnt == 1]; nonman = int((cnt > 2).sum())
    # connected components (union-find over faces via vertices)
    n = inv.max() + 1
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    _, roots = connected_components(coo_matrix((np.ones(len(ue)), (ue[:, 0], ue[:, 1])), shape=(n, n)), directed=False)
    froot = roots[F2[:, 0]]
    ur, fc = np.unique(froot, return_counts=True); order = np.argsort(-fc)
    Vw = np.zeros((n, 3)); Vw[inv] = V
    parts = []
    for i in order[:12]:
        vs = np.unique(F2[froot == ur[i]].ravel()); p = Vw[vs]
        parts.append({'triangles': int(fc[i]), 'min': p.min(0).round(3).tolist(), 'max': p.max(0).round(3).tolist()})
    # boundary loops: size and position of each hole
    holes = []
    if len(boundary):
        adj = {}
        for e0, e1 in boundary: adj.setdefault(e0, []).append(e1); adj.setdefault(e1, []).append(e0)
        seen = set()
        for s in adj:
            if s in seen: continue
            stack, comp = [s], []
            while stack:
                x = stack.pop()
                if x in seen: continue
                seen.add(x); comp.append(x); stack.extend(adj[x])
            p = Vw[comp]; holes.append({'edges': len(comp), 'centre': p.mean(0).round(3).tolist(), 'extent': (p.max(0) - p.min(0)).round(3).tolist()})
        holes.sort(key=lambda h: -max(h['extent']))
    # radial section: for each radius band, the heights where surface exists (top of material)
    r = np.hypot(Vw[:, 0], Vw[:, 2]); y = Vw[:, 1]; prof = []
    for r0 in np.arange(0, r.max() + .05, .05):
        m = (r >= r0) & (r < r0 + .05)
        if m.sum() < 5: continue
        ys = np.sort(y[m]); gaps = np.diff(ys); big = np.where(gaps > .08)[0]
        spans = []; s0 = ys[0]
        for gi in big: spans.append([round(float(s0), 2), round(float(ys[gi]), 2)]); s0 = ys[gi + 1]
        spans.append([round(float(s0), 2), round(float(ys[-1]), 2)]); prof.append({'r': round(float(r0), 2), 'spans': spans})
    out = {'triangles': len(F), 'vertices': len(V), 'welded_vertices': int(n), 'size': (V.max(0) - V.min(0)).round(3).tolist(),
           'degenerate_triangles': degen, 'open_edges': int(len(boundary)), 'non_manifold_edges': nonman,
           'parts': len(ur), 'largest_parts': parts, 'holes': holes[:15], 'small_parts_triangles': int(fc[order[1:]].sum()) if len(ur) > 1 else 0,
           'radial_section': prof}
    return out
if __name__ == '__main__': main()
