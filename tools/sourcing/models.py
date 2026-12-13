#!/usr/bin/env python3
"""Multi-supplier 3D model sourcing (the Poly Haven pipeline's counterpart for other libraries).

Suppliers and how they are used (see docs/research/MODEL_SOURCES.md):
  sketchfab   official Data API v3. Search is public (no key). Downloads need the account owner's free API
              token (GitHub secret SKETCHFAB_TOKEN); only models the author made downloadable under CC0 or
              CC BY are accepted. Sketchfab's API terms: credit Sketchfab and show each model's licence.
  direct      libraries that publish files at stable URLs with a stated licence (vinish.dev birds CC BY 4.0,
              Mint CC0 ...). Registered by hand in sourcing/models/suppliers.json; downloaded and checked here.
  manual-only Fab, CGTrader, TurboSquid, Mixamo: no permitted automated download, or licences that forbid making
              raw files available to end users (a browser game serves its GLBs publicly). Recorded, not fetched.

Commands
  search  [IDS]     Sketchfab search for manifest IDs (or the priority list) -> sourcing/models/candidates.json
  fetch   [--top N] download the top candidates that can be fetched (direct URLs; Sketchfab with a token)
                    into .cache/models, then inspect them (triangles, textures, skeleton, animations, size)
  batches           review batches by priority group -> sourcing/models/batches.json, MODELS.md
  approve SPEC...   lock ID=supplier:key (checksum, licence, credit) in sourcing/models/approved.json and write
                    the credit to public/assets/ATTRIBUTION.json via the model pipeline
Licences: allowed CC0, CC BY (credit); flagged CC BY-SA (share-alike on the model); refused NC, ND, editorial,
store/royalty-free licences without a public-web redistribution right. No purchases, no paid requests."""
import argparse, hashlib, json, os, sys, time, urllib.parse, urllib.request
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'sourcing', 'models'); CACHE = os.path.join(ROOT, '.cache', 'models')
UA = 'Mercado-VR-AssetPipeline/1.0 (+https://github.com/fluffystain/Mercado-VR-dev)'
SKETCHFAB = 'https://api.sketchfab.com/v3'
LICENCES = {   # Sketchfab licence slugs -> our policy
    'cc0': ('CC0 1.0', 'allowed', 'https://creativecommons.org/publicdomain/zero/1.0/'),
    'by': ('CC BY 4.0', 'allowed (credit)', 'https://creativecommons.org/licenses/by/4.0/'),
    'by-sa': ('CC BY-SA 4.0', 'flagged (share-alike on the model)', 'https://creativecommons.org/licenses/by-sa/4.0/'),
    'by-nd': ('CC BY-ND 4.0', 'refused (no derivatives: decimation and LODs are derivatives)', ''),
    'by-nc': ('CC BY-NC 4.0', 'refused (non-commercial)', ''), 'by-nc-sa': ('CC BY-NC-SA 4.0', 'refused (non-commercial)', ''),
    'by-nc-nd': ('CC BY-NC-ND 4.0', 'refused', ''), 'st': ('Sketchfab Standard', 'refused (store licence)', ''),
    'ed': ('Editorial', 'refused (editorial)', '')}
# What to look for first (the art direction's priorities): manifest ID or new slot -> queries, budget
NOUNS = {'SH-BIRD-PIGEON': ('pigeon', 'dove'), 'SH-BIRD-SMALL': ('sparrow', 'robin', 'bird', 'finch', 'starling', 'crow', 'blackbird'),
         'SH-DOG': ('dog', 'labrador', 'retriever', 'terrier', 'shepherd', 'puppy', 'beagle'), 'SH-SQUIRREL': ('squirrel',),
         'SH-59': ('bicycle', 'bike'), 'SH-58': ('car', 'hatchback', 'sedan', 'taxi', 'van'), 'SH-56': ('bench',),
         'SH-55': ('lamp post', 'lamppost', 'street lamp', 'street light', 'streetlight', 'lamp'),
         'SH-57': ('post box', 'postbox', 'mailbox', 'phone box', 'telephone box', 'phone booth', 'bin', 'trash can', 'litter', 'bollard'),
         'NPC-ADULT': ('man', 'woman', 'person', 'people', 'human', 'character', 'male', 'female')}
STYLE_OUT = ('low poly', 'lowpoly', 'low-poly', 'stylized', 'stylised', 'cartoon', 'toon', 'chibi', 'anime', 'pack', 'kit', 'city', 'voxel', 'pixel')
REFUSE_WORDS = ('gun', 'rifle', 'weapon', 'zombie', 'monster', 'horror', 'sci-fi', 'robot', 'soldier', 'fighter', 'download ', ' for pc',
                # third-party characters and franchises (fan uploads are not the uploader's to license), and anything suggestive
                'spider-man', 'spiderman', 'marvel', 'disney', 'pokemon', 'pixar', 'star wars', 'batman', 'superman', 'naruto', 'fortnite',
                'minecraft', 'mario', 'sonic', 'girlfriend', 'sexy', 'nsfw', 'bikini', 'lingerie', 'nude', 'android phone', 'smartphone', 'christmas')
BRANDS = ('suzuki', 'volkswagen', 'vw ', 'maruti', 'toyota', 'ford', 'bmw', 'audi', 'mercedes', 'honda', 'nissan', 'fiat', 'renault', 'peugeot', 'tesla', 'chevrolet')
import re as _re
def relevant(slot, c):
    text = ' '.join([c.get('name') or ''] + (c.get('tags') or [])).lower()
    if any(w in text for w in REFUSE_WORDS): return False
    return any(_re.search(r'\b' + _re.escape(n) + r'\b', text) for n in NOUNS.get(slot, ('',)))
PRIORITY = [
    ('Birds', 'SH-BIRD-PIGEON', ['pigeon rigged animated', 'rock dove pigeon', 'city pigeon'], 8000),
    ('Birds', 'SH-BIRD-SMALL', ['sparrow rigged animated', 'small bird animated'], 6000),
    ('Animals', 'SH-DOG', ['dog rigged animated walk', 'street dog animated', 'labrador animated'], 15000),
    ('Animals', 'SH-SQUIRREL', ['squirrel rigged animated', 'grey squirrel animated'], 8000),
    ('Vehicles', 'SH-59', ['bicycle', 'city bicycle realistic'], 15000),
    ('Vehicles', 'SH-58', ['hatchback car realistic low poly', 'city car game ready'], 25000),
    ('Street furniture', 'SH-56', ['park bench', 'wooden park bench'], 6000),
    ('Street furniture', 'SH-55', ['street lamp post', 'victorian lamp post'], 6000),
    ('Street furniture', 'SH-57', ['red post box', 'phone box', 'litter bin street'], 6000),
    ('People', 'NPC-ADULT', ['realistic man rigged game ready', 'realistic woman rigged game ready', 'casual people rigged animated'], 15000),
]
def now(): return time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
def get(url, headers=None, raw=False, tries=3):
    for n in range(tries):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': UA, **(headers or {})})
            with urllib.request.urlopen(req, timeout=60) as r:
                b = r.read(); return b if raw else json.loads(b)
        except Exception as e:
            if n == tries - 1: raise
            time.sleep(2 + n * 3)
def load(name, default):
    p = os.path.join(OUT, name); return json.load(open(p)) if os.path.exists(p) else default
def save(name, data):
    os.makedirs(OUT, exist_ok=True); json.dump(data, open(os.path.join(OUT, name), 'w'), indent=1, ensure_ascii=False)

def sketchfab_search(q, count=12):
    """Downloadable models only; licence policy applied afterwards (the API filters one licence per call)."""
    out = []
    for lic in ('cc0', 'by'):
        u = f"{SKETCHFAB}/search?type=models&downloadable=true&license={lic}&count={count}&q={urllib.parse.quote(q)}"
        try: res = get(u).get('results', [])
        except Exception as e: print('  search failed', q, lic, e); continue
        for m in res:
            lic_slug = ((m.get('license') or {}).get('slug') or lic)
            name, policy, lurl = LICENCES.get(lic_slug, (lic_slug, 'refused (unknown licence)', ''))
            thumbs = sorted((m.get('thumbnails') or {}).get('images', []), key=lambda t: abs((t.get('width') or 0) - 256))
            arch = m.get('archives') or {}; glb = arch.get('glb') or {}; gltf = arch.get('gltf') or {}
            out.append({'supplier': 'sketchfab', 'key': m['uid'], 'name': m.get('name'), 'url': m.get('viewerUrl'),
                        'creator': (m.get('user') or {}).get('displayName') or (m.get('user') or {}).get('username'),
                        'creator_url': (m.get('user') or {}).get('profileUrl'), 'licence': name, 'licence_url': lurl, 'policy': policy,
                        'attribution': f"\"{m.get('name')}\" by {(m.get('user') or {}).get('displayName')} on Sketchfab ({name})" if lic_slug != 'cc0' else 'none required (CC0); Sketchfab credited as source',
                        'download': 'Sketchfab Download API (free account token)', 'formats': [k for k in arch] or ['gltf', 'glb'],
                        'triangles': m.get('faceCount'), 'vertices': m.get('vertexCount'), 'animations': m.get('animationCount'),
                        'textures': (glb or gltf).get('textureCount'), 'size_bytes': (glb or gltf).get('size'),
                        'thumb': thumbs[0]['url'] if thumbs else None, 'likes': m.get('likeCount'), 'staffpick': bool(m.get('staffpickedAt')),
                        'tags': [t.get('name') for t in (m.get('tags') or []) if isinstance(t, dict)][:20]})
    return out

def score(c, budget):
    s = 0.0
    if c['policy'].startswith('allowed'): s += 1
    if c.get('animations'): s += 0.6
    t = c.get('triangles') or 0
    s += 0.5 if t and t <= budget * 3 else 0.2 if t and t <= budget * 12 else 0      # LODs reduce up to ~12x cleanly
    s += 0.3 if (c.get('textures') or 0) > 0 else 0
    s += min(0.4, (c.get('likes') or 0) / 500) + (0.2 if c.get('staffpick') else 0)
    text = ' '.join([c.get('name') or ''] + (c.get('tags') or [])).lower()
    if any(w in text for w in STYLE_OUT): s -= 0.8          # art direction: realistic, not low-poly or cartoon; single objects, not packs
    if any(w in text for w in ('realistic', 'photogrammetry', 'scan', 'scanned', 'pbr', 'game ready', 'game-ready')): s += 0.4
    return round(s, 3)

def cmd_search(a):
    cands = load('candidates.json', {'generated': None, 'slots': {}})
    sup = load('suppliers.json', {'direct': []})
    for group, slot, queries, budget in PRIORITY:
        if a.ids and slot not in a.ids: continue
        seen, found = set(), []
        for q in queries:
            for c in sketchfab_search(q):
                if c['key'] in seen: continue
                seen.add(c['key']); c['query'] = q; found.append(c)
            time.sleep(1)   # polite: well under the API's limits
        for d in sup['direct']:   # registered direct-download models for this slot
            if d.get('slot') == slot: found.append({**d, 'query': 'registered'})
        found = [c for c in found if c['supplier'] != 'sketchfab' or relevant(slot, c)]
        for c in found:   # real brands: the model may carry badges and trade dress -> flagged, prefer unbadged models
            if any(b in (c.get('name') or '').lower() + ' ' for b in BRANDS): c['policy'] += ' | trademark: real brand (remove badges or prefer a generic model)'
        for c in found: c['score'] = score(c, budget) + (0.5 if c['supplier'] != 'sketchfab' else 0)
        found.sort(key=lambda c: -c['score'])
        cands['slots'][slot] = {'group': group, 'budget_tris': budget, 'queries': queries, 'searched_at': now(),
                                'candidates': [c for c in found if not c['policy'].startswith('refused')][:a.top],
                                'refused': sum(1 for c in found if c['policy'].startswith('refused'))}
        print(f"{slot}: {len(cands['slots'][slot]['candidates'])} candidates ({cands['slots'][slot]['refused']} refused by licence)")
    cands['generated'] = now(); save('candidates.json', cands)

def glb_details(path):
    """Triangles, textures (count, max size), skeleton, animation clips, size: from the GLB itself."""
    sys.path.insert(0, os.path.join(ROOT, 'tools', 'models')); import process_model as pm
    info = pm.analyse(path); ver, g, b = pm.read_glb(path)
    anims = [x.get('name') or f'clip{i}' for i, x in enumerate(g.get('animations', []))]
    return {'triangles': info['triangles'], 'size_m': info['size'], 'bytes': info['bytes'], 'textures': info['textures'],
            'images': info['images'], 'materials': info['materials'], 'skins': info['skins'],
            'bones': sum(len(s.get('joints', [])) for s in g.get('skins', [])), 'animations': anims,
            'has_uv': info['has_uv'], 'extensions': info['extensions'], 'copyright': (g.get('asset') or {}).get('copyright')}

def cmd_fetch(a):
    cands = load('candidates.json', {'slots': {}}); token = os.environ.get('SKETCHFAB_TOKEN')
    os.makedirs(CACHE, exist_ok=True)
    for slot, v in cands['slots'].items():
        for c in [x for i, x in enumerate(v['candidates']) if i < a.top or x['supplier'] != 'sketchfab']:   # direct suppliers always
            if c.get('inspected') and 'triangles' in c['inspected']: continue
            path = os.path.join(CACHE, f"{c['supplier']}_{c['key']}.glb")
            try:
                if not os.path.exists(path):
                    if c['supplier'] == 'sketchfab':
                        if not token: c['inspected'] = {'note': 'not downloaded: add the free SKETCHFAB_TOKEN secret'}; continue
                        dl = get(f"{SKETCHFAB}/models/{c['key']}/download", {'Authorization': f'Token {token}'})
                        if 'glb' not in dl: c['inspected'] = {'note': 'no GLB archive offered (glTF zip only): converted in a later step'}; continue
                        data = get(dl['glb']['url'], raw=True)
                    else: data = get(c['file_url'], raw=True)
                    open(path, 'wb').write(data)
                d = glb_details(path); d['sha256'] = hashlib.sha256(open(path, 'rb').read()).hexdigest(); d['fetched_at'] = now()
                c['inspected'] = d; print(f"{slot} {c['supplier']}:{c['key']}: {d['triangles']:,} tris, {d['textures']} textures, {d['bones']} bones, {len(d['animations'])} clips")
            except Exception as e:
                c['inspected'] = {'note': f'fetch or inspection failed: {e}'}; print(slot, c['key'], 'failed', e)
    save('candidates.json', cands)

def cmd_batches(a):
    cands = load('candidates.json', {'slots': {}}); groups = {}
    for slot, v in cands['slots'].items(): groups.setdefault(v['group'], []).append({'slot': slot, **v})
    save('batches.json', {'generated': now(), 'batches': [{'title': g, 'items': items} for g, items in groups.items()]})
    L = ['# Model candidates from other libraries', '', f'Generated {now()} by tools/sourcing/models.py. Licences: CC0 and CC BY only (CC BY-SA flagged).', '']
    for g, items in groups.items():
        L += [f'## {g}', '', '| Slot | Candidate | Supplier | Creator | Licence | Triangles | Textures | Rig / clips | Size |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- |']
        for it in items:
            for c in it['candidates'][:4]:
                d = c.get('inspected') or {}
                rig = f"{d.get('bones')} bones / {len(d.get('animations') or [])} clips" if 'bones' in d else (f"{c.get('animations') or 0} clips" if c.get('animations') is not None else '?')
                tris = d.get('triangles') or c.get('triangles'); size = d.get('bytes') or c.get('size_bytes')
                L.append(f"| {it['slot']} | [{c['name']}]({c['url']}) | {c['supplier']} | {c.get('creator') or ''} | {c['licence']} | {tris or '?'} | {d.get('textures', c.get('textures', '?'))} | {rig} | {round(size / 1e6, 1) if size else '?'} MB |")
        L.append('')
    open(os.path.join(OUT, 'MODELS.md'), 'w').write('\n'.join(L)); print('batches:', ', '.join(groups))

def cmd_approve(a):
    cands = load('candidates.json', {'slots': {}}); lock = load('approved.json', {})
    for spec in a.specs:
        slot, rest = spec.split('=', 1); sup, key = rest.split(':', 1)
        c = next((x for x in cands['slots'].get(slot, {}).get('candidates', []) if x['supplier'] == sup and x['key'] == key), None)
        if not c: sys.exit(f'{spec}: not a shortlisted candidate')
        if not c['policy'].startswith('allowed') and not a.force: sys.exit(f"{spec}: licence {c['licence']} is {c['policy']}")
        d = c.get('inspected') or {}
        lock[slot] = {'supplier': sup, 'key': key, 'name': c['name'], 'url': c['url'], 'creator': c.get('creator'), 'licence': c['licence'],
                      'licence_url': c.get('licence_url'), 'attribution': c['attribution'], 'sha256': d.get('sha256'), 'file_url': c.get('file_url'),
                      'approved_at': now(), 'approved_by': a.by, 'status': 'approved'}
        print('locked', slot, sup, key, c['licence'])
    save('approved.json', lock)
    # credits for the game (public/assets/ATTRIBUTION.json), alongside the model pipeline's entries
    p = os.path.join(ROOT, 'public/assets/ATTRIBUTION.json'); data = json.load(open(p)) if os.path.exists(p) else {'items': []}
    for slot, L in lock.items():
        if L['licence'].startswith('CC0'): continue
        data['items'] = [x for x in data['items'] if x.get('id') != slot]
        data['items'].append({'id': slot, 'title': L['name'], 'licence': L['licence'], 'licence_url': L['licence_url'], 'author': L['creator'], 'credit': L['attribution'], 'source': L['url']})
    json.dump(data, open(p, 'w'), indent=1)

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); sp = ap.add_subparsers(dest='cmd', required=True)
    s = sp.add_parser('search'); s.add_argument('ids', nargs='*'); s.add_argument('--top', type=int, default=8)
    f = sp.add_parser('fetch'); f.add_argument('--top', type=int, default=3)
    sp.add_parser('batches')
    p = sp.add_parser('approve'); p.add_argument('specs', nargs='+'); p.add_argument('--by', default=os.environ.get('GITHUB_ACTOR', 'local')); p.add_argument('--force', action='store_true')
    a = ap.parse_args(); {'search': cmd_search, 'fetch': cmd_fetch, 'batches': cmd_batches, 'approve': cmd_approve}[a.cmd](a)
if __name__ == '__main__': main()
