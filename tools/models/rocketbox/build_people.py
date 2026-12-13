#!/usr/bin/env python3
"""Build the MX-30 people from Microsoft Rocketbox (MIT): one small GLB (two levels of detail) and one WebP
texture atlas per person, plus shared idle and walk clips. Needs a Rocketbox checkout, three.js r160 and
Playwright.  usage: build_people.py ROCKETBOX_DIR THREE_DIR [CHROME]"""
import base64, functools, http.server, json, os, shutil, sys, tempfile, threading
from PIL import Image
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
OUT = os.path.join(ROOT, 'public/assets/packs/mercado/people')
RB, THREE = sys.argv[1], sys.argv[2]
CHROME = sys.argv[3] if len(sys.argv) > 3 else None
# id, folder, sex, groups the game may draw from, what the person is wearing (used in the game's descriptions)
PEOPLE = [
 ('f01','Adults/Female_Adult_01','f',['trousers'],'a pink blouse and jeans'),
 ('f02','Adults/Female_Adult_02','f',['skirt'],'a white blouse and denim skirt'),
 ('f03','Adults/Female_Adult_03','f',['trousers'],'a purple top and black trousers'),
 ('f05','Adults/Female_Adult_05','f',['trousers'],'a pink jacket and jeans'),
 ('f08','Adults/Female_Adult_08','f',['trousers'],'a grey t-shirt and jeans'),
 ('f09','Adults/Female_Adult_09','f',['trousers','old'],'a brown cardigan and dark trousers'),
 ('f11','Adults/Female_Adult_11','f',['skirt'],'a brown dress'),
 ('f15','Adults/Female_Adult_15','f',['skirt'],'a blue blouse and dark skirt'),
 ('m02','Adults/Male_Adult_02','m',['casual'],'a cream sweater and dark trousers'),
 ('m05','Adults/Male_Adult_05','m',['casual','old'],'a tan waistcoat over a green shirt'),
 ('m06','Adults/Male_Adult_06','m',['casual'],'a red top and jeans'),
 ('m07','Adults/Male_Adult_07','m',['casual'],'a dark jacket and jeans'),
 ('m08','Adults/Male_Adult_08','m',['casual','shirt'],'a light blue shirt and dark trousers'),
 ('m09','Adults/Male_Adult_09','m',['casual'],'a dark t-shirt and jeans'),
 ('m11','Adults/Male_Adult_11','m',['casual','polo'],'a black polo shirt and jeans'),
 ('m14','Adults/Male_Adult_14','m',['casual','old','khaki'],'a grey shirt and chinos'),
 ('b01','Professions/Business_Male_01','m',['suit'],'a dark suit and red tie'),
 ('p01','Professions/Police_Male_01','m',['police'],'police uniform'),
]
ANIM = {'f': ('f_idle_neutral_01', 'f_walk_neutral_01'), 'm': ('m_idle_neutral_01', 'm_walk_neutral_01')}
# atlas regions in pixels (x, y from the top, width, height)
AW, AH = 1024, 614
REGION = {'body': (0, 0, 614, 614), 'head': (614, 0, 410, 410), 'opacity': (614, 410, 205, 204)}

work = tempfile.mkdtemp(prefix='people-')
os.makedirs(OUT, exist_ok=True)
for pid, folder, sex, groups, desc in PEOPLE:
    d = os.path.join(RB, 'Assets/Avatars', folder); name = folder.split('/')[-1]
    shutil.copy(os.path.join(d, 'Export', name + '.fbx'), os.path.join(work, pid + '.fbx'))
    atlas = Image.new('RGBA', (AW, AH), (0, 0, 0, 0))
    for f in os.listdir(os.path.join(d, 'Textures')):
        for key, (x, y, w, h) in REGION.items():
            if f.endswith(f'_{key}_color.tga') or (key == 'opacity' and f.endswith('_equipment_color.tga')):
                im = Image.open(os.path.join(d, 'Textures', f)).convert('RGBA' if key == 'opacity' else 'RGB').resize((w, h), Image.LANCZOS)
                atlas.paste(im.convert('RGBA'), (x, y))
    atlas.save(os.path.join(OUT, pid + '.webp'), quality=82, method=5)
for sex, (idle, walk) in ANIM.items():
    for kind, stem, suffix in (('idle', idle, 'static'), ('walk', walk, 'xy')):
        shutil.copy(os.path.join(RB, f'Assets/Animations/all_animations_max_motextr_{suffix}', stem + '.max.fbx'), os.path.join(work, f'{sex}_{kind}.fbx'))

class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(s, p):
        p = p.split('?')[0]
        if p.startswith('/t/'): return os.path.join(THREE, p[3:])
        if p == '/c/convert.html': return os.path.join(HERE, 'convert.html')
        return os.path.join(work, p[3:])
    def log_message(s, *a): pass
H.extensions_map = {**H.extensions_map, '.js': 'text/javascript'}
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
meta = {'licence': 'Microsoft Rocketbox, MIT, Copyright (c) 2020 Microsoft', 'clips': {}, 'people': []}
with sync_playwright() as p:
    b = p.chromium.launch(**({'executable_path': CHROME} if CHROME else {}), args=['--no-sandbox'])
    pg = b.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(f'http://127.0.0.1:{srv.server_port}/c/convert.html'); pg.wait_for_function('window.__ready', timeout=60000)
    for sex in ANIM:
        r = pg.evaluate(f"window.__clips('{sex}')")
        json.dump(r['clips'], open(os.path.join(OUT, f'clips_{sex}.json'), 'w'), separators=(',', ':'))
        meta['clips'][sex] = {'file': f'clips_{sex}.json', 'walkSpeed': r['walkSpeed'], 'hip': r['hip']}
    for pid, folder, sex, groups, desc in PEOPLE:
        r = pg.evaluate(f"window.__person('{pid}',{json.dumps(REGION)},{AW},{AH})")
        open(os.path.join(OUT, pid + '.glb'), 'wb').write(base64.b64decode(r.pop('glb')))
        print(pid, r, flush=True)
        meta['people'].append({'id': pid, 'sex': sex, 'groups': groups, 'desc': desc, 'source': folder, **{k: r[k] for k in ('height', 'hip', 'headTop', 'faceZ', 'bellyZ', 'chestZ', 'tris')}})
    b.close()
json.dump(meta, open(os.path.join(OUT, 'people.json'), 'w'), indent=1)
with open(os.path.join(OUT, 'LICENSE.txt'), 'w') as f: f.write(open(os.path.join(ROOT, 'art-src/packs/mercado/models/rocketbox/LICENSE.md')).read())
shutil.rmtree(work); print('errors', errs[:5])
