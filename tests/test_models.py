"""Model intake (tools/models/process_model.py) against the MX-08 fountain spec: a fountain built to spec passes;
the common export mistakes fail (centimetres, Z up, too tall, too wide); CC BY credit is written. Offline."""
import importlib.util, json, os, shutil, struct, subprocess, sys, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
spec_ = importlib.util.spec_from_file_location('pm', os.path.join(ROOT, 'tools/models/process_model.py'))
pm = importlib.util.module_from_spec(spec_); spec_.loader.exec_module(pm)
SPEC = json.load(open(os.path.join(ROOT, 'art-src/packs/mercado/models/mx_fountain.spec.json')))
tmp = tempfile.mkdtemp(); good = os.path.join(tmp, 'f.glb')
subprocess.run([sys.executable, os.path.join(ROOT, 'tools/models/make_test_fountain.py'), good], check=True, stdout=subprocess.DEVNULL)

def variant(name, f):   # rewrite the positions of the test GLB
    raw = open(good, 'rb').read(); jl = struct.unpack('<I', raw[12:16])[0]; g = json.loads(raw[20:20 + jl]); off = 20 + jl + 8
    acc = g['accessors'][0]; n = acc['count']; pos = [struct.unpack_from('<3f', raw, off + i * 12) for i in range(n)]
    pos = [f(*p) for p in pos]; blob = bytearray(raw[off:]); [struct.pack_into('<3f', blob, i * 12, *p) for i, p in enumerate(pos)]
    acc['min'] = [min(p[k] for p in pos) for k in range(3)]; acc['max'] = [max(p[k] for p in pos) for k in range(3)]
    js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
    out = os.path.join(tmp, name + '.glb')
    with open(out, 'wb') as fh:
        fh.write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(blob))); fh.write(struct.pack('<II', len(js), 0x4E4F534A)); fh.write(js)
        fh.write(struct.pack('<II', len(blob), 0x004E4942)); fh.write(bytes(blob))
    return out

def verdict(p):
    c = pm.validate(pm.analyse(p), SPEC); return ('fail' if any(x['result'] == 'fail' for x in c) else 'ok'), [x['check'] for x in c if x['result'] == 'fail']
checks = []
v, f = verdict(good); checks.append(('fountain built to spec passes', v == 'ok'))
cm = variant('cm', lambda x, y, z: (x * 100, y * 100, z * 100)); v, f = verdict(cm); checks.append(('centimetre / normalised export passes (rescaled to spec)', v == 'ok' and abs(pm.scale_for(pm.analyse(cm), SPEC) - .01) < 1e-3))
out = os.path.join(tmp, 'rescaled.glb'); pm.rescale_glb(cm, out, pm.scale_for(pm.analyse(cm), SPEC)); h = pm.analyse(out)['size'][1]
checks.append(('rescaled GLB is at the spec height', abs(h - SPEC['dimensions']['height_target']) < .01))
v, f = verdict(variant('zup', lambda x, y, z: (x, -z, y))); checks.append(('Z-up export fails', v == 'fail'))
v, f = verdict(variant('tall', lambda x, y, z: (x, y * 1.4, z))); checks.append(('stretched proportions fail (basin too small at spec height)', v == 'fail' and any('basin' in x for x in f)))
v, f = verdict(variant('wide', lambda x, y, z: (x * 1.2, y, z * 1.2))); checks.append(('too wide fails on footprint', v == 'fail' and any('footprint' in x or 'benches' in x for x in f)))
v, f = verdict(variant('off', lambda x, y, z: (x + 1.5, y + .4, z))); checks.append(('off-centre / floating is only a warning (pipeline recentres)', v == 'ok'))
# attribution into a scratch copy of the public folder
pm.ROOT = tmp; os.makedirs(os.path.join(tmp, 'public/assets'), exist_ok=True); os.makedirs(os.path.join(tmp, 'docs'), exist_ok=True)
rec = json.load(open(os.path.join(ROOT, 'art-src/packs/mercado/models/mx_fountain.recipe.json')))
pm.attribution(rec, [os.path.join(tmp, 'public/assets/packs/mercado/models/mx_fountain.glb')])
a = json.load(open(os.path.join(tmp, 'public/assets/ATTRIBUTION.json')))
checks.append(('CC BY 4.0 credit to Meshy recorded', a['items'][0]['credit'] == 'Model created with Meshy – CC BY 4.0 License' and a['items'][0]['licence'] == 'CC BY 4.0'))
checks.append(('credit listed in docs/ATTRIBUTION.md', 'Meshy' in open(os.path.join(tmp, 'docs/ATTRIBUTION.md')).read()))
rec2 = dict(rec, licence={'type': 'CC0'}); os.remove(os.path.join(tmp, 'public/assets/ATTRIBUTION.json')); pm.attribution(rec2, [])
checks.append(('CC0 needs no credit entry', not os.path.exists(os.path.join(tmp, 'public/assets/ATTRIBUTION.json'))))
shutil.rmtree(tmp)
for n, ok in checks: print('PASS' if ok else 'FAIL', n)
print('models:', 'ALL PASS' if all(ok for _, ok in checks) else 'FAILED'); sys.exit(0 if all(ok for _, ok in checks) else 1)
