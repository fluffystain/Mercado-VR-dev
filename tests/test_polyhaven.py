"""Offline test of tools/polyhaven/ph.py against a fake Poly Haven API (no network).

Runs the whole flow in a temporary copy of the repo: audit, shortlist, candidates, approve (with wiring),
materialise, register, report. Checks the User-Agent on every request, that a repeated shortlist makes no
API calls (cache), that a corrupted download is refused (MD5), that supplied Poly Haven maps are used
instead of regenerated ones, that the HDR sun direction is right, and that models are packed into valid GLBs."""
import hashlib, http.server, json, math, os, shutil, struct, subprocess, sys, tempfile, threading, urllib.parse
import numpy as np, cv2

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA_SEEN, HITS = [], []

def make_files(d, base):
    os.makedirs(d, exist_ok=True); F = {}
    def put(name, data):
        open(os.path.join(d, name), 'wb').write(data); F[name] = {'url': f'{base}/dl/{name}', 'md5': hashlib.md5(data).hexdigest(), 'size': len(data)}
    rng = np.random.default_rng(1)
    for res, n in (('1k', 256), ('2k', 512)):
        alb = (rng.random((n, n, 3)) * 60 + 80).astype(np.uint8)
        put(f'cob_diff_{res}.jpg', cv2.imencode('.jpg', alb)[1].tobytes())
        nor = np.full((n, n, 3), (255, 128, 128), np.uint8)          # BGR: flat normal (128,128,255)
        put(f'cob_nor_gl_{res}.png', cv2.imencode('.png', nor)[1].tobytes())
        arm = np.dstack([np.zeros((n, n)), np.full((n, n), 200), np.full((n, n), 230)]).astype(np.uint8)   # BGR: metal 0, rough 200, ao 230
        put(f'cob_arm_{res}.jpg', cv2.imencode('.jpg', arm)[1].tobytes())
        put(f'cob_disp_{res}.png', cv2.imencode('.png', np.full((n, n), 128, np.uint8))[1].tobytes())
        # HDR with a sun at azimuth 90 deg (u = 0.75), elevation 30 deg (v = 0.5 + 30/180)
        W, H = (512, 256) if res == '1k' else (1024, 512)
        hdr = np.full((H, W, 3), 0.3, np.float32)
        u, v = 0.75, 0.5 + 30 / 180; x, y = int(u * W), int((1 - v) * H)
        cv2.circle(hdr, (x, y), max(2, W // 200), (5000, 5000, 5000), -1)
        ok, buf = cv2.imencode('.hdr', hdr); put(f'sky_{res}.hdr', buf.tobytes())
    # glTF model: one triangle + one texture
    pos = struct.pack('<9f', 0, 0, 0, 1, 0, 0, 0, 1, 0); put('bench.bin', pos)
    put('bench_diff.jpg', cv2.imencode('.jpg', np.full((8, 8, 3), 90, np.uint8))[1].tobytes())
    gl = {'asset': {'version': '2.0'}, 'buffers': [{'uri': 'bench.bin', 'byteLength': 36}], 'bufferViews': [{'buffer': 0, 'byteOffset': 0, 'byteLength': 36}],
          'accessors': [{'bufferView': 0, 'componentType': 5126, 'count': 3, 'type': 'VEC3', 'min': [0, 0, 0], 'max': [1, 1, 0]}],
          'images': [{'uri': 'textures/bench_diff.jpg'}], 'textures': [{'source': 0}], 'materials': [{'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}}}],
          'meshes': [{'primitives': [{'attributes': {'POSITION': 0}, 'material': 0}]}], 'nodes': [{'mesh': 0}], 'scenes': [{'nodes': [0]}], 'scene': 0}
    put('bench.gltf', json.dumps(gl).encode())
    return F

def api_data(F):
    tex = lambda k, res: {'jpg' if k != 'nor' and k != 'disp' else 'png': F[f'cob_{ {"diff":"diff","nor":"nor_gl","arm":"arm","disp":"disp"}[k] }_{res}.{"png" if k in ("nor","disp") else "jpg"}']}
    files_cob = {'Diffuse': {r: tex('diff', r) for r in ('1k', '2k')}, 'nor_gl': {r: tex('nor', r) for r in ('1k', '2k')},
                 'arm': {r: tex('arm', r) for r in ('1k', '2k')}, 'Displacement': {r: tex('disp', r) for r in ('1k', '2k')}}
    files_sky = {'hdri': {r: {'hdr': F[f'sky_{r}.hdr']} for r in ('1k', '2k')}}
    files_bench = {'gltf': {'1k': {'gltf': dict(F['bench.gltf'], include={'bench.bin': F['bench.bin'], 'textures/bench_diff.jpg': F['bench_diff.jpg']})}}}
    meta = lambda name, cats, tags, mr: {'name': name, 'categories': cats, 'tags': tags, 'max_resolution': mr, 'authors': {'Test': 'All'}, 'dimensions': [2000, 2000],
                                         'thumbnail_url': F['cob_diff_1k.jpg']['url']}
    return {
        '/assets?type=textures': {'basalt_cobbles': meta('Basalt Cobbles', ['floor', 'cobblestone'], ['cobblestone', 'basalt', 'plaza', 'paving'], [4096, 4096]),
                                  'red_brick': meta('Red Brick', ['wall', 'brick'], ['brick', 'red'], [4096, 4096])},
        '/assets?type=hdris': {'clear_noon': meta('Clear Noon', ['skies', 'clear', 'midday'], ['sunny', 'clear', 'midday'], [8192, 4096])},
        '/assets?type=models': {'park_bench': meta('Park Bench', ['furniture', 'seating'], ['bench', 'wooden', 'park'], [2048, 2048])},
        '/search': None, '/files/basalt_cobbles': files_cob, '/files/clear_noon': files_sky, '/files/park_bench': files_bench}

class H(http.server.BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        UA_SEEN.append(self.headers.get('User-Agent')); HITS.append(self.path)
        u = urllib.parse.urlparse(self.path); q = urllib.parse.parse_qs(u.query)
        if u.path.startswith('/dl/'):
            name = u.path[4:]; data = open(os.path.join(self.server.d, name), 'rb').read()
            if name == self.server.corrupt: data = data[:-1] + b'X'
            self.send_response(200); self.end_headers(); self.wfile.write(data); return
        if u.path == '/search':
            t = q.get('t', [''])[0]; qq = q.get('q', [''])[0].lower()
            pool = {'textures': [('basalt_cobbles', 0.82 if 'cobble' in qq else 0.3), ('red_brick', 0.4 if 'brick' in qq else 0.2)],
                    'hdris': [('clear_noon', 0.78)], 'models': [('park_bench', 0.7 if 'bench' in qq else 0.2)]}[t]
            body = {'query': qq, 'results': [{'slug': s, 'score': sc} for s, sc in pool]}
        else:
            key = u.path + (('?type=' + q['type'][0]) if 'type' in q else '')
            body = self.server.data.get(key)
            if body is None: self.send_response(404); self.end_headers(); return
        b = json.dumps(body).encode(); self.send_response(200); self.send_header('Content-Type', 'application/json'); self.end_headers(); self.wfile.write(b)

def main():
    tmp = tempfile.mkdtemp(prefix='phtest-'); repo = os.path.join(tmp, 'repo')
    for d in ('tools', 'src/packs'): shutil.copytree(os.path.join(ROOT, d), os.path.join(repo, d))
    os.makedirs(os.path.join(repo, 'public/assets')); shutil.copy(os.path.join(ROOT, 'public/assets/manifest.json'), os.path.join(repo, 'public/assets/manifest.json'))
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); base = f'http://127.0.0.1:{srv.server_port}'
    srv.d = os.path.join(tmp, 'files'); srv.corrupt = None; srv.data = api_data(make_files(srv.d, base))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    env = dict(os.environ, PH_API=base, PH_CACHE=os.path.join(tmp, 'cache'))
    ph = lambda *a, ok=True: subprocess.run([sys.executable, os.path.join(repo, 'tools/polyhaven/ph.py'), *a], env=env, capture_output=True, text=True, cwd=repo)
    C = []
    r = ph('audit'); audit = json.load(open(os.path.join(repo, 'sourcing/polyhaven/audit.json')))
    C.append(('audit covers the 158 entries (149 + the alternative sky MX-14-QN + MX-24 + MX-11A/B + MX-25..29)', len(audit) == 158 and r.returncode == 0))
    C.append(('MX-01 is a texture search, MX-14 an HDRI search, MX-02 bespoke', next(x for x in audit if x['id'] == 'MX-01')['ph_type'] == 'textures'
              and next(x for x in audit if x['id'] == 'MX-14')['ph_type'] == 'hdris' and next(x for x in audit if x['id'] == 'MX-02')['bespoke_kept']))
    r = ph('shortlist', 'MX-01', 'MX-14', 'SH-56'); sl = json.load(open(os.path.join(repo, 'sourcing/polyhaven/shortlist.json')))
    C.append(('shortlist ranks the right candidates', sl['MX-01']['candidates'][0]['slug'] == 'basalt_cobbles' and sl['MX-14']['candidates'][0]['slug'] == 'clear_noon'
              and sl['SH-56']['candidates'][0]['slug'] == 'park_bench'))
    C.append(('fit grades recorded', sl['MX-01']['fit'] in ('strong', 'possible')))
    n0 = len(HITS); ph('shortlist', 'MX-01', 'MX-14', 'SH-56')
    C.append(('repeat shortlist uses the cache (no new requests)', len(HITS) == n0))
    C.append(('every request sent the Mercado-VR-AssetPipeline User-Agent', UA_SEEN and all(u and u.startswith('Mercado-VR-AssetPipeline/') for u in UA_SEEN)))
    r = ph('candidates', 'MX-01', 'MX-14', 'SH-56', '--top', '1')
    cd = os.path.join(repo, 'public/polyhaven-candidates')
    C.append(('candidate maps for the preview (1k)', all(os.path.exists(os.path.join(cd, p)) for p in ('basalt_cobbles/albedo.jpg', 'basalt_cobbles/normal.png', 'basalt_cobbles/arm.jpg', 'clear_noon/hdr.hdr', 'park_bench/model.glb'))))
    # MD5: corrupt one 2k file on the server, with an empty cache for it
    srv.corrupt = 'cob_arm_2k.jpg'; r = ph('approve', 'MX-01=basalt_cobbles@2k'); srv.corrupt = None
    C.append(('a corrupted download is refused (MD5)', r.returncode != 0 and 'MD5 mismatch' in (r.stderr + r.stdout)))
    r = ph('approve', 'MX-01=basalt_cobbles@2k', 'MX-14=clear_noon@2k', 'SH-56=park_bench@1k', '--provisional')
    lock = json.load(open(os.path.join(repo, 'sourcing/polyhaven/approved.json')))
    C.append(('approvals locked with checksums', all(f.get('md5') and f.get('sha256') for L in lock.values() for f in L['files'].values()) and set(lock) == {'MX-01', 'MX-14', 'SH-56'}))
    r2 = ph('approve', 'MX-02=red_brick@2k')
    C.append(('bespoke MX-02 cannot be replaced', r2.returncode != 0 and 'bespoke' in (r2.stderr + r2.stdout)))
    n1 = len(HITS); r = ph('materialise', '--wire')
    C.append(('materialise uses cached files (no downloads)', not any(h.startswith('/dl/') for h in HITS[n1:]) and r.returncode == 0))
    tx = os.path.join(repo, 'public/assets/packs/mercado/textures/mx_cobble_basalt_')
    C.append(('MX-01 processed with Poly Haven maps (suffix _ph)', all(os.path.exists(tx + k + '_ph.png') for k in ('albedo', 'normal', 'orm'))))
    nrm = cv2.imread(tx + 'normal_ph.png'); orm = cv2.imread(tx + 'orm_ph.png')
    C.append(('normal and ARM used as supplied, not regenerated', nrm is not None and abs(int(nrm[..., 0].mean()) - 255) < 3 and abs(int(orm[..., 2].mean()) - 230) < 6 and abs(int(orm[..., 1].mean()) - 200) < 6))
    rep = json.load(open(os.path.join(repo, 'art-src/packs/mercado/textures/review/mx_cobble_basalt_ph_report.json')))
    C.append(('report names the Poly Haven source', 'Poly Haven basalt_cobbles' in rep.get('source_label', '')))
    sun = json.load(open(os.path.join(repo, 'public/assets/packs/mercado/hdri/sky_clear_midday_ph.json')))
    C.append(('HDR sun found at elevation 30, azimuth 90', abs(sun['elevation_deg'] - 30) < 3 and abs(sun['azimuth_deg'] - 90) < 3))
    C.append(('HDR copied with its 1k build', os.path.exists(os.path.join(repo, 'public/assets/packs/mercado/hdri/sky_clear_midday_ph.hdr')) and os.path.exists(os.path.join(repo, 'public/assets/packs/mercado/hdri/sky_clear_midday_ph.1k.hdr'))))
    glb = open(os.path.join(repo, 'public/assets/' + next(e['file'] for e in json.load(open(os.path.join(repo, 'public/assets/manifest.json')))['assets'] if e['id'] == 'SH-56').replace('.glb', '_ph.glb')), 'rb').read()
    magic, ver, length = struct.unpack('<III', glb[:12]); jl = struct.unpack('<I', glb[12:16])[0]; gj = json.loads(glb[20:20 + jl])
    C.append(('model packed into a valid GLB with embedded texture', magic == 0x46546C67 and ver == 2 and length == len(glb) and 'bufferView' in gj['images'][0] and gj['buffers'][0]['byteLength'] > 36))
    P = json.load(open(os.path.join(repo, 'src/packs/mercado/pack.json')))
    penv = P['uses'].get('environment', {}); cob = P['uses']['materials'].get('cobble', {})
    C.append(('MX-14 wired as the environment with sun and intensity', penv.get('source') == 'polyhaven' and len(penv.get('sun', [])) == 3 and penv.get('intensity')))
    C.append(('MX-01 wired as a Poly Haven alternate, status provisional', cob.get('source') == 'polyhaven' and cob.get('status') == 'provisional'))
    ph('register'); ph('report')
    reg = open(os.path.join(repo, 'sourcing/polyhaven/register.csv')).read()
    C.append(('register rows with URL, licence, checksums and status', 'https://polyhaven.com/a/basalt_cobbles' in reg and 'CC0' in reg and 'provisional' in reg and 'sha256' in reg.splitlines()[0]))
    C.append(('thumbnails stored for the preview', any(f.startswith('basalt_cobbles') for f in os.listdir(os.path.join(repo, 'sourcing/polyhaven/thumbs')))))
    C.append(('report written', os.path.exists(os.path.join(repo, 'sourcing/polyhaven/REPORT.md'))))
    srv.shutdown()
    for n, g in C: print(('PASS ' if g else 'FAIL ') + n)
    if not all(g for _, g in C): print(r.stdout[-1500:], r.stderr[-1500:])
    shutil.rmtree(tmp, ignore_errors=True)
    sys.exit(0 if all(g for _, g in C) else 1)

main()
