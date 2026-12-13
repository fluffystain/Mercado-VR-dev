#!/usr/bin/env python3
"""A synthetic, untextured 'Meshy-like' fountain GLB (dense, no UVs) built to the MX-08 spec, for testing the
model intake and the engine before real artwork exists. Usage: make_test_fountain.py <out.glb> [--segments 96]"""
import json, math, struct, sys
seg = int(sys.argv[sys.argv.index('--segments') + 1]) if '--segments' in sys.argv else 96
out = sys.argv[1]
V, I = [], []
def lathe(profile, n=seg):
    base = len(V)
    for i in range(n + 1):
        a = 2 * math.pi * i / n
        for r, y in profile: V.append((r * math.cos(a), y, r * math.sin(a)))
    m = len(profile)
    for i in range(n):
        for j in range(m - 1):
            a, b, c, d = base + i * m + j, base + (i + 1) * m + j, base + (i + 1) * m + j + 1, base + i * m + j + 1
            I.extend([a, c, b, a, d, c])
def octagon_ring(r_in, r_out, y0, y1, sub=24):
    # octagon with corners on the axes, as a lathe with 8 straight sides (subdivided like a scan)
    prof = [(r_in, y0), (r_in, y1), (r_out, y1), (r_out, y0)]
    base = len(V); n = 8 * sub
    for i in range(n + 1):
        a = 2 * math.pi * i / n; k = math.cos(math.pi / 8) / math.cos((a % (math.pi / 4)) - math.pi / 8)
        for r, y in prof: V.append((r * k * math.cos(a), y, r * k * math.sin(a)))
    for i in range(n):
        for j in range(3):
            a0, b0, c0, d0 = base + i * 4 + j, base + (i + 1) * 4 + j, base + (i + 1) * 4 + j + 1, base + i * 4 + j + 1
            I.extend([a0, c0, b0, a0, d0, c0])
octagon_ring(2.14 / math.cos(math.pi / 8), 2.56 / math.cos(math.pi / 8), 0.0, 0.63)
lathe([(0, 0.0), (0.55, 0.0), (0.55, 0.15), (0.4, 0.26), (0.33, 0.8), (0.27, 1.35), (0.33, 1.5), (0.2, 1.63), (0, 1.63)])
lathe([(0, 1.62), (0.2, 1.62), (0.24, 1.68), (0.95, 1.87), (1.05, 1.95), (1.0, 1.98), (0.22, 1.79), (0, 1.79)])
lathe([(0, 1.75), (0.22, 1.75), (0.2, 2.1), (0.16, 2.3), (0.2, 2.44), (0, 2.44)])
lathe([(0, 2.42), (0.1, 2.42), (0.12, 2.45), (0.46, 2.56), (0.5, 2.62), (0.47, 2.63), (0.11, 2.52), (0, 2.52)])
lathe([(0, 2.6), (0.12, 2.66), (0.12, 2.72), (0.06, 2.77), (0, 2.78)], 32)
pos = b''.join(struct.pack('<3f', *v) for v in V); idx = b''.join(struct.pack('<I', i) for i in I)
pad = lambda b: b + b'\0' * ((4 - len(b) % 4) % 4)
blob = pad(pos) + pad(idx)
lo = [min(v[k] for v in V) for k in range(3)]; hi = [max(v[k] for v in V) for k in range(3)]
g = {'asset': {'version': '2.0', 'generator': 'make_test_fountain.py (synthetic test asset)'}, 'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'mesh': 0, 'name': 'fountain'}],
     'meshes': [{'primitives': [{'attributes': {'POSITION': 0}, 'indices': 1}]}],
     'buffers': [{'byteLength': len(blob)}], 'bufferViews': [{'buffer': 0, 'byteOffset': 0, 'byteLength': len(pos), 'target': 34962}, {'buffer': 0, 'byteOffset': len(pad(pos)), 'byteLength': len(idx), 'target': 34963}],
     'accessors': [{'bufferView': 0, 'componentType': 5126, 'count': len(V), 'type': 'VEC3', 'min': lo, 'max': hi}, {'bufferView': 1, 'componentType': 5125, 'count': len(I), 'type': 'SCALAR'}]}
js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
with open(out, 'wb') as f:
    f.write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(blob))); f.write(struct.pack('<II', len(js), 0x4E4F534A)); f.write(js)
    f.write(struct.pack('<II', len(blob), 0x004E4942)); f.write(blob)
print(out, len(I) // 3, 'triangles', len(V), 'vertices')
