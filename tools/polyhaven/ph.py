#!/usr/bin/env python3
"""Poly Haven sourcing for El Mercado (CC0 materials, HDRIs and models).

Commands (run from the repo root; network access to api.polyhaven.com is needed for all but audit/report):
  audit                       classify every manifest entry: textures / hdris / models / not suitable
  shortlist [IDS]             search the catalogue, score candidates, save sourcing/polyhaven/shortlist.json
                              and their thumbnails (sourcing/polyhaven/thumbs/)
  candidates [IDS] [--res 1k] download candidate maps for the asset preview (public/polyhaven-candidates/)
  approve ID=slug[@2k] ...    lock an approval (exact files and checksums) in sourcing/polyhaven/approved.json
  materialise                 fetch every approved asset at its locked checksums and process it into
                              public/assets (validation, ORM from Poly Haven's ARM map, HDR sun, GLB packing)
  register                    write sourcing/polyhaven/register.csv (IDs, URLs, licence, sizes, checksums, status)
  report                      write sourcing/polyhaven/REPORT.md (coverage of the manifest)

API terms followed: every request sends the unique User-Agent below; responses are cached on disk
(.cache/polyhaven, metadata for 12 hours, files forever, verified by MD5) so nothing is requested twice;
search calls are throttled below the documented 150 per minute. Assets are CC0 and are hosted with the
game, so the published game never calls the API. The preview's candidate browser, which shows live
catalogue content, carries a "Powered by Poly Haven" credit.
"""
import argparse, csv, hashlib, json, os, re, shutil, subprocess, sys, time, urllib.parse, urllib.request
from datetime import datetime, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
API = os.environ.get('PH_API', 'https://api.polyhaven.com').rstrip('/')
UA = 'Mercado-VR-AssetPipeline/1.0 (+https://github.com/fluffystain/Mercado-VR-dev)'
CACHE = os.environ.get('PH_CACHE', os.path.join(ROOT, '.cache', 'polyhaven'))
OUT = os.path.join(ROOT, 'sourcing', 'polyhaven')
CAND = os.path.join(ROOT, 'public', 'polyhaven-candidates')
META_TTL = 12 * 3600
LICENCE = 'CC0 1.0 (public domain)'
TYPE_NAMES = {0: 'hdris', 1: 'textures', 2: 'models'}
MAP_ALIASES = {   # our role -> Poly Haven map keys (first found wins)
    'albedo': ['Diffuse', 'diffuse', 'diff', 'Color', 'col'], 'normal': ['nor_gl', 'Normal', 'nor'],
    'arm': ['arm', 'ARM'], 'rough': ['Rough', 'rough', 'roughness'], 'ao': ['AO', 'ao'],
    'metal': ['Metal', 'metal'], 'displacement': ['Displacement', 'disp', 'Height'],
}
FORMAT_PREF = {'albedo': ['jpg', 'png'], 'normal': ['png', 'jpg'], 'arm': ['jpg', 'png'], 'rough': ['jpg', 'png'],
               'ao': ['jpg', 'png'], 'metal': ['jpg', 'png'], 'displacement': ['png', 'jpg']}

# ---------------------------------------------------------------- HTTP with cache
_last = [0.0]
def _req(url, binary=False):
    for attempt in range(5):
        wait = 0.45 - (time.time() - _last[0])            # ~130 requests a minute at most
        if wait > 0: time.sleep(wait)
        _last[0] = time.time()
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=120) as r:
                return r.read() if binary else json.loads(r.read().decode('utf-8'))
        except urllib.error.HTTPError as e:
            if e.code in (429, 503):
                time.sleep(float(e.headers.get('Retry-After') or 5 * (attempt + 1))); continue
            raise
        except urllib.error.URLError:
            time.sleep(3 * (attempt + 1))
    raise RuntimeError('giving up on ' + url)

def api(path, ttl=META_TTL, **params):
    q = ('?' + urllib.parse.urlencode(params)) if params else ''
    key = hashlib.sha1((path + q).encode()).hexdigest()[:16]
    cf = os.path.join(CACHE, 'meta', re.sub(r'[^a-z0-9]+', '_', path.lower()).strip('_')[:40] + '-' + key + '.json')
    if os.path.exists(cf) and time.time() - os.path.getmtime(cf) < ttl:
        return json.load(open(cf))
    data = _req(API + path + q)
    os.makedirs(os.path.dirname(cf), exist_ok=True); json.dump(data, open(cf, 'w'))
    return data

def digest(p, algo):
    h = hashlib.new(algo)
    with open(p, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''): h.update(b)
    return h.hexdigest()

def download(url, md5=None, sub=''):
    """Download once into the cache, verified by MD5. Returns {path, size, md5, sha256}."""
    dest = os.path.join(CACHE, 'files', sub, urllib.parse.urlparse(url).path.lstrip('/'))
    if not (os.path.exists(dest) and (not md5 or digest(dest, 'md5') == md5)):
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        data = _req(url, binary=True)
        if md5 and hashlib.md5(data).hexdigest() != md5: raise RuntimeError(f'MD5 mismatch for {url}')
        open(dest + '.part', 'wb').write(data); os.replace(dest + '.part', dest)
    return {'path': dest, 'size': os.path.getsize(dest), 'md5': digest(dest, 'md5'), 'sha256': digest(dest, 'sha256')}

# ---------------------------------------------------------------- manifest and audit
def manifest():
    return [e for e in json.load(open(os.path.join(ROOT, 'public/assets/manifest.json')))['assets'] if not e.get('variantOf')]

STOP = {'with', 'and', 'the', 'for', 'from', 'of', 'a', 'an', 'in', 'on', 'its', 'some', 'very', 'slightly', 'seen', 'above'}
BOILER = re.compile(r'^(seamless tileable texture|orthographic[^,]*|flat even lighting|no shadows|no highlights|no perspective|no text|photographic detail|'
                    r'game-ready[^,]*|low poly[^,]*|pbr[^,]*|real-world scale[^,]*|centred[^,]*|clean topology[^,]*|square 1:1)$', re.I)
QUERY_OVERRIDES = {   # hand-tuned searches for the pilot; others are derived from the manifest prompt
    'MX-01': ['cobblestone basalt plaza paving', 'rounded river stone cobbles', 'medieval cobblestone uneven street', 'pebble stone path mortar', 'volcanic rock cobbles'], 'MX-03': 'green stone blocks wall ashlar', 'MX-04': 'terracotta floor tiles',
    'MX-14': 'clear sky sunny midday', 'SH-31': 'partly cloudy sky', 'SH-32': 'overcast sky', 'SH-33': 'misty morning fog',
    'SH-75': 'clear sky temperate', 'JP-09': 'golden hour sunset sky', 'SH-03': 'fabric canvas woven',
    'SH-05': 'paving slabs stone', 'SH-06': 'asphalt road', 'SH-07': 'slate roof tiles', 'SH-08': 'forest floor leaves',
    'SH-09': 'dirt path packed earth', 'SH-10': 'bark oak', 'SH-11': 'wood planks timber', 'SH-04': 'corrugated metal',
}
def classify(e):
    """-> (type or None, reason). Rules from the manifest's category, format and source."""
    cat, f, src = e['category'], e['file'].lower(), e['source'].lower()
    if cat == 'Material (tileable PBR)': return 'textures', 'tileable PBR material: Poly Haven textures come with colour, normal, ARM and displacement'
    if cat == 'Sky and lighting' and f.endswith('.hdr'): return 'hdris', 'HDR lighting: only a real HDRI can provide this; Poly Haven is the manifest\'s named source'
    if cat == 'Sky and lighting': return None, 'stylised sky layer or backdrop: not an HDRI asset (could be cut from an approved HDRI later)'
    if cat in ('Prop', 'Landmark', 'Vegetation model', 'Vegetation') and f.endswith(('.glb', '.gltf')):
        if 'none' in e['replaces'].lower() and cat != 'Prop': return None, 'nothing to replace'
        return 'models', '3D model: Poly Haven has a curated CC0 model library; suitability decided by the shortlist score'
    if cat == 'Vegetation' and 'grass' not in e['replaces'].lower():   # art direction: real trees and plants instead of leaf cards
        return 'models', 'vegetation: a CC0 tree or plant model replaces the leaf cards (dense: goes through the model pipeline LODs)'
    if cat == 'Decal': return None, 'decal with transparency: Poly Haven textures are opaque tiling materials'
    return None, {'Character': 'characters are bespoke (rigged, regional clothing)', 'Interface': 'interface art', 'Signage': 'bespoke lettering',
                  'Trim sheet / facade atlas': 'bespoke atlas', 'Building kit': 'bespoke modular kit', 'Goods atlas': 'bespoke atlas',
                  'Colour grade': 'colour grading LUT', 'Particles and effects': 'shader effect', 'Animal / vehicle': 'procedural animation',
                  'Shared system': 'engine system', 'Vegetation': 'alpha cards / shader grass'}.get(cat, 'not a Poly Haven asset type')

def query_for(e):
    """One query, or several joined with ' | ' (each is searched; a candidate keeps its best score)."""
    if e['id'] in QUERY_OVERRIDES:
        q = QUERY_OVERRIDES[e['id']]; return ' | '.join(q) if isinstance(q, list) else q
    p = re.split(r',\s*cinematic stylised realism', e.get('prompt', ''), flags=re.I)[0]
    if 'no branding,' in p: p = p.split('no branding,', 1)[1]   # model prompts: drop the shared studio-reference preamble
    clean = lambda t: ' '.join(w for w in re.sub(r"[^a-zA-Z0-9 \-]", ' ', t).split() if w.lower() not in STOP)[:100]
    if e['category'] in ('Prop', 'Landmark', 'Vegetation model', 'Vegetation'):
        head, _, tail = p.partition(':')
        head = re.sub(r'^\s*(a |an )?set of \w+\s+', '', head.strip(), flags=re.I)
        qs = [clean(' '.join(head.split()[:8]))]
        if tail: qs += [clean(' '.join(x.split()[:7])) for x in re.split(r'[,;]', tail)[:2] if x.strip()]
        return ' | '.join(dict.fromkeys(q for q in qs if q))
    parts = [x.strip() for x in p.split(',') if x.strip() and not BOILER.match(x.strip())]
    return clean(' '.join(' '.join(parts[:2]).split()[:10])) or clean(e['replaces'])

def cmd_audit(a):
    rows = []
    for e in manifest():
        t, why = classify(e)
        rows.append({'id': e['id'], 'pack': e['pack'], 'category': e['category'], 'replaces': e['replaces'], 'ph_type': t,
                     'query': query_for(e) if t else None, 'reason': why,
                     'bespoke_kept': e['id'] in BESPOKE})
    os.makedirs(OUT, exist_ok=True); json.dump(rows, open(os.path.join(OUT, 'audit.json'), 'w'), indent=1)
    n = sum(1 for r in rows if r['ph_type'])
    print(f'audit: {len(rows)} entries, {n} worth searching on Poly Haven')

BESPOKE = {'MX-02', 'MX-08'}   # bespoke artwork that Poly Haven must never replace (palette variants are excluded from the audit)

# ---------------------------------------------------------------- shortlist
def catalogue(t):
    return api('/assets', type=t)

def tokens(s): return set(w for w in re.findall(r'[a-z]+', s.lower()) if len(w) > 2)

def score_candidate(e, q, slug, meta, search_score):
    words = tokens(q) | tokens(e['replaces'])
    tags = tokens(' '.join(meta.get('tags', []) + meta.get('categories', []) + [meta.get('name', '')]))
    overlap = len(words & tags) / max(1, len(words))
    res_ok = 1.0
    if e.get('width') and meta.get('max_resolution'):
        res_ok = 1.0 if max(meta['max_resolution']) >= e['width'] else 0.5
    s = 0.65 * (search_score if search_score is not None else 0.0) + 0.25 * overlap + 0.10 * res_ok
    return round(s, 3), round(overlap, 2)

def stem(w):
    w = w.lower()
    for suf in ('ies', 'es', 's'):
        if len(w) > 4 and w.endswith(suf): return w[:-len(suf)] + ('y' if suf == 'ies' else '')
    return w
def fit_of(query, t, cands, strong=0.62, possible=0.45):
    """Fit grade. A candidate only counts if its name, tags or categories contain one of the object
    nouns of the first query (stemmed): free-text similarity alone matched vans to crates."""
    head = {stem(w) for w in tokens(query.split(' | ')[0]) if w not in STOP}
    def hit(c): return bool(head & {stem(w) for w in tokens(' '.join([c.get('name') or ''] + c.get('tags', []) + c.get('categories', [])))})
    ok = [c for c in cands if hit(c)]
    for c in cands: c['noun_match'] = hit(c)
    if t == 'models': strong, possible = 0.58, 0.5
    best = max((c['score'] for c in ok), default=0)
    return 'strong' if best >= strong else 'possible' if best >= possible else 'none'

def search(q, t, limit=20):
    try:
        r = api('/search', q=q, t=t, limit=limit)
        res = r.get('results') if isinstance(r, dict) else r
        if isinstance(r, dict) and 'data' in r and not res: res = r['data'].get('results')
        return [(x['slug'], float(x.get('score', 0))) for x in (res or [])]
    except Exception as ex:   # fall back to keyword matching over the catalogue
        print('  search unavailable (' + str(ex)[:60] + '): keyword fallback', file=sys.stderr)
        cat = catalogue(t); words = tokens(q)
        sc = [(slug, len(words & tokens(' '.join(m.get('tags', []) + m.get('categories', []) + [m.get('name', '')]))) / max(1, len(words)))
              for slug, m in cat.items()]
        return sorted([x for x in sc if x[1] > 0], key=lambda x: -x[1])[:limit]

def thumb(slug, meta):
    url = meta.get('thumbnail_url') or f'https://cdn.polyhaven.com/asset_img/thumbs/{slug}.png?width=256&height=256'
    ext = os.path.splitext(urllib.parse.urlparse(url).path)[1] or '.png'
    dest = os.path.join(OUT, 'thumbs', slug + ext)
    if not os.path.exists(dest):
        try:
            os.makedirs(os.path.dirname(dest), exist_ok=True); open(dest, 'wb').write(_req(url, binary=True))
        except Exception as ex: print('  thumbnail failed', slug, ex, file=sys.stderr); return None
    return os.path.relpath(dest, ROOT)

def cmd_shortlist(a):
    audit = {r['id']: r for r in json.load(open(os.path.join(OUT, 'audit.json')))} if os.path.exists(os.path.join(OUT, 'audit.json')) else None
    if audit is None: cmd_audit(a); audit = {r['id']: r for r in json.load(open(os.path.join(OUT, 'audit.json')))}
    man = {e['id']: e for e in manifest()}
    ids = [i for i in (a.ids or [r for r in audit if audit[r]['ph_type']]) if audit.get(i, {}).get('ph_type')]
    path = os.path.join(OUT, 'shortlist.json')
    sl = json.load(open(path)) if os.path.exists(path) else {}
    cats = {}
    for i in ids:
        e, r = man[i], audit[i]; t = r['ph_type']
        cats.setdefault(t, catalogue(t))
        best = {}
        for q in r['query'].split(' | '):
            for slug, ss in search(q, t):
                best[slug] = max(best.get(slug, 0), ss)
        found = sorted(best.items(), key=lambda x: -x[1])
        cands = []
        for slug, ss in found:
            meta = cats[t].get(slug)
            if not meta: continue
            sc, ov = score_candidate(e, r['query'], slug, meta, ss)
            cands.append({'slug': slug, 'name': meta.get('name'), 'score': sc, 'search_score': round(ss, 3), 'tag_overlap': ov,
                          'categories': meta.get('categories', []), 'tags': meta.get('tags', [])[:12], 'dimensions_mm': meta.get('dimensions'),
                          'max_resolution': meta.get('max_resolution'), 'authors': list((meta.get('authors') or {}).keys()),
                          'url': f'https://polyhaven.com/a/{slug}', 'licence': LICENCE})
        cands.sort(key=lambda c: -c['score']); cands = cands[:a.top]
        for c in cands: c['thumb'] = thumb(c['slug'], cats[t][c['slug']])
        best = cands[0]['score'] if cands else 0
        sl[i] = {'type': t, 'query': r['query'], 'shortlisted_at': now(), 'candidates': cands,
                 'fit': fit_of(r['query'], t, cands, a.strong, a.possible)}
        print(f"{i:7} {t:8} '{r['query']}' -> " + (', '.join(f"{c['slug']} {c['score']}" for c in cands[:3]) or 'no match') + f"  [{sl[i]['fit']}]")
    os.makedirs(OUT, exist_ok=True); json.dump(sl, open(path, 'w'), indent=1)

# ---------------------------------------------------------------- files
def pick_texture_files(files, res):
    out = {}
    for role, keys in MAP_ALIASES.items():
        k = next((k for k in keys if k in files), None)
        if not k: continue
        by_res = files[k]; r = res if res in by_res else sorted(by_res, key=lambda x: int(re.sub(r'\D', '', x) or 0))[-1]
        fmt = next((f for f in FORMAT_PREF[role] if f in by_res[r]), None)
        if fmt: out[role] = dict(by_res[r][fmt], key=k, res=r, format=fmt)
    return out

def pick_files(slug, t, res):
    files = api('/files/' + slug)
    if t == 'textures': return pick_texture_files(files, res)
    if t == 'hdris':
        h = files.get('hdri', {}); out = {}
        for r in dict.fromkeys([res, '1k']):
            if r in h and 'hdr' in h[r]: out['hdr' if r == res else 'hdr_1k'] = dict(h[r]['hdr'], res=r, format='hdr')
        return out
    if t == 'models':
        g = files.get('gltf', {}); r = res if res in g else (sorted(g)[0] if g else None)
        if not r: return {}
        m = g[r]['gltf']; return {'gltf': dict(m, res=r, format='gltf')}
    return {}

def fetch_all(slug, picked):
    got = {}
    for role, f in picked.items():
        d = download(f['url'], f.get('md5'), sub=slug)
        got[role] = dict(url=f['url'], md5=d['md5'], sha256=d['sha256'], size=d['size'], res=f.get('res'), format=f.get('format'), path=d['path'])
        for rel, inc in (f.get('include') or {}).items():   # glTF buffers and textures
            di = download(inc['url'], inc.get('md5'), sub=slug)
            got.setdefault('_include', {})[rel] = dict(url=inc['url'], md5=di['md5'], sha256=di['sha256'], size=di['size'], path=di['path'])
    return got

def cmd_candidates(a):
    """Download candidate maps for the preview. Without IDs: the review queue (IDs sent for review by the
    pilot or candidates tasks, minus approved ones), so Pages builds never download the whole catalogue."""
    sl = json.load(open(os.path.join(OUT, 'shortlist.json')))
    qp = os.path.join(OUT, 'review.json'); queue = json.load(open(qp)) if os.path.exists(qp) else []
    if a.ids:
        queue = sorted(set(queue) | set(a.ids)); json.dump(queue, open(qp, 'w'), indent=1)
    _, lock = lockfile()
    for i in a.ids or [q for q in queue if lock.get(q, {}).get('status') not in ('approved',)]:
        if i not in sl: continue
        t = sl[i]['type']
        for c in sl[i]['candidates'][:a.top]:
            try:
                got = fetch_all(c['slug'], pick_files(c['slug'], t, a.res))
            except Exception as ex:
                print('  candidate failed', c['slug'], ex, file=sys.stderr); continue
            d = os.path.join(CAND, c['slug']); os.makedirs(d, exist_ok=True)
            info = {'slug': c['slug'], 'type': t, 'res': a.res, 'files': {}}
            for role, g in got.items():
                if role == '_include': continue
                if t == 'models':
                    glb = os.path.join(d, 'model.glb'); pack_glb(g['path'], got.get('_include', {}), glb); info['files']['glb'] = 'model.glb'
                else:
                    name = role + os.path.splitext(g['path'])[1]; shutil.copy(g['path'], os.path.join(d, name)); info['files'][role] = name
            json.dump(info, open(os.path.join(d, 'info.json'), 'w'), indent=1)
            print(f'  candidate {i} {c["slug"]} {a.res}: {", ".join(info["files"])}')

# ---------------------------------------------------------------- approvals and processing
def lockfile():
    p = os.path.join(OUT, 'approved.json'); return p, (json.load(open(p)) if os.path.exists(p) else {})

def cmd_approve(a):
    p, lock = lockfile(); man = {e['id']: e for e in manifest()}
    sl = json.load(open(os.path.join(OUT, 'shortlist.json'))) if os.path.exists(os.path.join(OUT, 'shortlist.json')) else {}
    for spec in a.specs:
        m = re.match(r'^\s*([A-Z]{2}-\d\d(?:-[A-Z0-9]+)?)\s*=\s*([a-z0-9_\-]+)\s*(?:@\s*(\dk))?\s*(provisional)?\s*$', spec)
        if not m: sys.exit(f'bad approval "{spec}": use ID=slug@2k')
        i, slug, res, prov = m.group(1), m.group(2), m.group(3) or '2k', bool(m.group(4)) or a.provisional
        if a.alternate: prov = False
        if i in BESPOKE and not a.force: sys.exit(f'{i} is bespoke artwork and is kept: approve as an alternate with --force')
        t = (sl.get(i) or {}).get('type') or classify(man[i])[0]
        if not t: sys.exit(f'{i} is not a Poly Haven asset type')
        got = fetch_all(slug, pick_files(slug, t, res))
        lock[i] = {'slug': slug, 'type': t, 'res': res, 'source_url': f'https://polyhaven.com/a/{slug}', 'api': f'{API}/files/{slug}',
                   'licence': LICENCE, 'approved_at': now(), 'approved_by': a.by,
                   'status': 'alternate' if a.alternate else 'provisional' if prov else 'approved',
                   'files': {r: {k: v for k, v in g.items() if k != 'path'} for r, g in got.items() if r != '_include'},
                   'include': {r: {k: v for k, v in g.items() if k != 'path'} for r, g in got.get('_include', {}).items()}}
        print(f'locked {i} = {slug} @{res} ({lock[i]["status"]}): ' + ', '.join(f'{r} {g["size"]//1024} KB' for r, g in lock[i]['files'].items()))
    os.makedirs(OUT, exist_ok=True); json.dump(lock, open(p, 'w'), indent=1)
    if a.wire: wire(lock)

SLOTS = {   # how an approved asset reaches the game: pack + slot (others are processed and wait for a seam)
    'MX-01': ('mercado', 'materials', 'cobble'), 'MX-03': ('mercado', 'materials', 'stone'), 'SH-03': ('mercado', 'materials', 'tarp'),
    'MX-14': ('mercado', 'environment', None),
    'MX-14-QN': ('mercado', 'environment-alt', 'qwantani'),   # alternative sky: ?sky=qwantani
}
def wire(lock):
    """Point the game slots at approved Poly Haven assets. Bespoke assets stay available (?src=bespoke)."""
    for i, L in lock.items():
        if i not in SLOTS: continue
        pk, kind, slot = SLOTS[i]; pp = os.path.join(ROOT, 'src/packs', pk, 'pack.json'); P = json.load(open(pp))
        u = P.setdefault('uses', {})
        if kind == 'environment-alt':
            sun = sidecar(i); env = u.setdefault('environment', {'id': 'MX-14', 'maxCloud': 0.6})
            alt = {'id': i, 'source': 'polyhaven', 'slug': L['slug'], 'status': L['status']}
            if sun: alt['sun'] = sun['sun']; alt['intensity'] = sun['intensity']
            env.setdefault('alternates', {})[slot] = alt
            json.dump(P, open(pp, 'w'), indent=1, ensure_ascii=False); print(f'wired {i} into {pk} environment.alternates.{slot}'); continue
        if kind == 'environment':
            env = u.get('environment') or {'id': i, 'maxCloud': 0.6}
            sun = sidecar(i)
            env.update({'id': i, 'source': 'polyhaven', 'slug': L['slug'], 'status': L['status']})
            if sun: env['sun'] = sun['sun']; env['intensity'] = sun['intensity']
            u['environment'] = env
        else:
            spec = u.setdefault('materials', {}).get(slot) or {'id': i}
            if isinstance(spec, str): spec = {'id': spec}
            if L['status'] == 'alternate':   # offered for comparison (?src=polyhaven); the bespoke asset stays the default
                spec['alternate'] = {'source': 'polyhaven', 'slug': L['slug']}
            else:
                spec.update({'id': i, 'source': 'polyhaven', 'slug': L['slug'], 'status': L['status']}); spec.pop('alternate', None)
            spec.pop('awaiting', None)
            u['materials'][slot] = spec
        json.dump(P, open(pp, 'w'), indent=1, ensure_ascii=False)
        print(f'wired {i} into {pk} {kind}{"." + slot if slot else ""}')

def out_stem(e, suffix='_ph'):
    f = e['file']
    if '{' in f: return os.path.join(ROOT, 'public/assets', f.split('{')[0]), suffix   # material: <stem><map><suffix>.png
    base, ext = os.path.splitext(f); return os.path.join(ROOT, 'public/assets', base + suffix + ext), ''

def sidecar(i):
    e = {x['id']: x for x in manifest()}[i]; p, _ = out_stem(e); j = os.path.splitext(p)[0] + '.json'
    return json.load(open(j)) if os.path.exists(j) else None

def hdr_sun(path):
    """Sun direction (three.js equirect convention), elevation, and an intensity scale that brings the sky
    (sun masked) to the brightness of the game's procedural sky environment."""
    import numpy as np, cv2
    im = cv2.imread(path, cv2.IMREAD_ANYDEPTH | cv2.IMREAD_COLOR)
    if im is None: return None
    H, W = im.shape[:2]; L = (0.2126 * im[..., 2] + 0.7152 * im[..., 1] + 0.0722 * im[..., 0]).astype('float32')
    Lb = cv2.GaussianBlur(L, (0, 0), max(1.0, W / 512))
    y, x = divmod(int(Lb[: H // 2].argmax()), W)                 # brightest point of the upper hemisphere
    u, v = (x + .5) / W, 1 - (y + .5) / H
    az, el = (u - .5) * 2 * np.pi, (v - .5) * np.pi
    sun = [float(np.cos(el) * np.cos(az)), float(np.sin(el)), float(np.cos(el) * np.sin(az))]
    sky = L[: H // 2].copy(); sky[Lb[: H // 2] > np.percentile(Lb[: H // 2], 99.5)] = np.nan
    mean = float(np.nanmean(sky)); scale = round(0.55 / mean, 3) if mean > 0 else 1.0
    return {'sun': [round(c, 4) for c in sun], 'elevation_deg': round(float(np.degrees(el)), 1), 'azimuth_deg': round(float(np.degrees(az)), 1),
            'sky_mean': round(mean, 4), 'intensity': scale}

def pack_glb(gltf_path, include, out):
    """glTF + separate buffers/images -> one GLB (binary glTF), so the game loads a single file."""
    import struct
    g = json.load(open(gltf_path)); base = os.path.dirname(gltf_path)
    local = {urllib.parse.unquote(rel): v['path'] for rel, v in include.items()}
    read = lambda uri: open(local.get(urllib.parse.unquote(uri)) or os.path.join(base, urllib.parse.unquote(uri)), 'rb').read()
    blob = bytearray(); offsets = []
    def align():
        while len(blob) % 4: blob.append(0)
    for b in g.get('buffers', []):                     # 1. all buffers back to back
        align(); offsets.append(len(blob)); blob.extend(read(b['uri']) if 'uri' in b else b'')
    views = g.setdefault('bufferViews', [])
    for v in views:                                    # 2. views now point into the single buffer
        v['byteOffset'] = v.get('byteOffset', 0) + offsets[v.get('buffer', 0)]; v['buffer'] = 0
    for img in g.get('images', []):                    # 3. images embedded as buffer views
        if 'uri' in img:
            uri = img.pop('uri'); data = read(uri); align()
            views.append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(data)}); blob.extend(data)
            img['bufferView'] = len(views) - 1; img['mimeType'] = 'image/png' if uri.lower().endswith('.png') else 'image/jpeg'
    align(); g['buffers'] = [{'byteLength': len(blob)}]
    js = json.dumps(g, separators=(',', ':')).encode(); js += b' ' * ((4 - len(js) % 4) % 4)
    with open(out, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(blob)))
        f.write(struct.pack('<II', len(js), 0x4E4F534A)); f.write(js)
        f.write(struct.pack('<II', len(blob), 0x004E4942)); f.write(bytes(blob))

def cmd_materialise(a):
    _, lock = lockfile(); man = {e['id']: e for e in manifest()}
    for i, L in lock.items():
        e = man[i]
        # fetch at the locked checksums (cached; a changed upstream file is refused)
        got = {r: download(f['url'], f['md5'], sub=L['slug']) for r, f in L['files'].items()}
        inc = {r: download(f['url'], f['md5'], sub=L['slug']) for r, f in (L.get('include') or {}).items()}
        out, suffix = out_stem(e)
        if L['type'] == 'textures':
            cmd = [sys.executable, os.path.join(ROOT, 'tools/textures/process_texture.py'), i, got['albedo']['path'], '--out-suffix', suffix,
                   '--source-label', f"Poly Haven {L['slug']} ({L['res']}, {L['licence']})", '--no-fix-seams']
            if 'normal' in got: cmd += ['--normal-src', got['normal']['path']]
            if 'arm' in got: cmd += ['--orm-src', got['arm']['path']]
            else:
                for r in ('ao', 'rough', 'metal'):
                    if r in got: cmd += [f'--{r}-src', got[r]['path']]
            subprocess.run(cmd, check=True)
        elif L['type'] == 'hdris':
            os.makedirs(os.path.dirname(out), exist_ok=True); shutil.copy(got['hdr']['path'], out)
            if 'hdr_1k' in got: shutil.copy(got['hdr_1k']['path'], out.replace('.hdr', '.1k.hdr'))
            info = hdr_sun(got['hdr']['path']) or {}
            info.update(slug=L['slug'], licence=L['licence'], source_url=L['source_url'])
            json.dump(info, open(os.path.splitext(out)[0] + '.json', 'w'), indent=1)
            print(f'{i}: HDR {L["slug"]} -> {os.path.relpath(out, ROOT)}; sun elevation {info.get("elevation_deg")} deg, intensity x{info.get("intensity")}')
        elif L['type'] == 'models':
            os.makedirs(os.path.dirname(out), exist_ok=True); pack_glb(got['gltf']['path'], inc, out)
            print(f'{i}: model {L["slug"]} -> {os.path.relpath(out, ROOT)} ({os.path.getsize(out)//1024} KB)')
    if a.wire: wire(lock)

# ---------------------------------------------------------------- register and report
def now(): return datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')

def cmd_register(a):
    _, lock = lockfile()
    sl = json.load(open(os.path.join(OUT, 'shortlist.json'))) if os.path.exists(os.path.join(OUT, 'shortlist.json')) else {}
    rows = []
    for i, s in sl.items():
        for rank, c in enumerate(s['candidates'], 1):
            L = lock.get(i) if lock.get(i, {}).get('slug') == c['slug'] else None
            cand_dir = os.path.join(CAND, c['slug'])
            status = (L['status'] if L else 'candidate fetched (1k)' if os.path.exists(os.path.join(cand_dir, 'info.json')) else 'shortlisted')
            files = (L or {}).get('files', {})
            rows.append({'manifest_id': i, 'rank': rank, 'ph_slug': c['slug'], 'ph_type': s['type'], 'name': c['name'], 'score': c['score'],
                         'fit': s['fit'], 'source_url': c['url'], 'licence': LICENCE, 'resolution': (L or {}).get('res', ''),
                         'files': '; '.join(f"{r}:{os.path.basename(urllib.parse.urlparse(f['url']).path)}" for r, f in files.items()),
                         'bytes': sum(f['size'] for f in files.values()) or '', 'md5': '; '.join(f"{r}:{f['md5']}" for r, f in files.items()),
                         'sha256': '; '.join(f"{r}:{f['sha256'][:16]}" for r, f in files.items()), 'status': status,
                         'approved_at': (L or {}).get('approved_at', '')})
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, 'register.csv'), 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()) if rows else ['manifest_id']); w.writeheader(); w.writerows(rows)
    print(f'register: {len(rows)} rows')

def cmd_report(a):
    audit = json.load(open(os.path.join(OUT, 'audit.json')))
    sl = json.load(open(os.path.join(OUT, 'shortlist.json'))) if os.path.exists(os.path.join(OUT, 'shortlist.json')) else {}
    for i, v in sl.items(): v['fit'] = fit_of(v['query'], v['type'], v['candidates'])   # current grading rules
    json.dump(sl, open(os.path.join(OUT, 'shortlist.json'), 'w'), indent=1)
    _, lock = lockfile()
    by = lambda f: [r for r in audit if f(r)]
    eligible = by(lambda r: r['ph_type']); strong = [r for r in eligible if sl.get(r['id'], {}).get('fit') == 'strong']
    possible = [r for r in eligible if sl.get(r['id'], {}).get('fit') == 'possible']; none = [r for r in eligible if sl.get(r['id'], {}).get('fit') == 'none']
    unsearched = [r for r in eligible if r['id'] not in sl]
    L = [f'# Poly Haven coverage of the asset manifest', '', f'Generated {now()} by tools/polyhaven/ph.py.', '',
         '| | Entries |', '| --- | --- |', f'| Manifest entries audited | {len(audit)} |', f'| Poly Haven asset type (textures, HDRIs, models) | {len(eligible)} |',
         f'| Strong match found | {len(strong)} |', f'| Possible match (needs an artistic look) | {len(possible)} |',
         f'| Searched, no suitable match | {len(none)} |', f'| Not yet searched | {len(unsearched)} |', f'| Not a Poly Haven asset type | {len(audit) - len(eligible)} |',
         f'| Approved so far | {len(lock)} |', '', '## By type', '', '| Type | Eligible | Strong | Possible | None |', '| --- | --- | --- | --- | --- |']
    for t in ('textures', 'hdris', 'models'):
        el = [r for r in eligible if r['ph_type'] == t]
        L.append(f"| {t} | {len(el)} | {sum(1 for r in el if r in strong)} | {sum(1 for r in el if r in possible)} | {sum(1 for r in el if r in none)} |")
    L += ['', '## Entries', '', '| ID | Replaces | Type | Fit | Best candidate | Score |', '| --- | --- | --- | --- | --- | --- |']
    for r in eligible:
        s = sl.get(r['id']); c = (s or {}).get('candidates', [{}])[0] if s and s.get('candidates') else {}
        L.append(f"| {r['id']} | {r['replaces'][:40]} | {r['ph_type']} | {(s or {}).get('fit', 'not searched')} | {c.get('name', '')} | {c.get('score', '')} |")
    L += ['', '## Not Poly Haven assets', '', '| Reason | Entries |', '| --- | --- |']
    reasons = {}
    for r in audit:
        if not r['ph_type']: reasons.setdefault(r['reason'], []).append(r['id'])
    for k, v in sorted(reasons.items(), key=lambda x: -len(x[1])): L.append(f'| {k} | {len(v)} |')
    open(os.path.join(OUT, 'REPORT.md'), 'w').write('\n'.join(L) + '\n')
    print(f'report: {len(eligible)} eligible, {len(strong)} strong, {len(possible)} possible, {len(none)} none, {len(unsearched)} not searched')

BATCH_PRIORITY = [   # the order a reviewer sees, per the art direction: vegetation first, then furniture, ground, architecture, skies
    ('Trees and vegetation', ('MX-12', 'MX-13', 'WD-02', 'SH-27', 'SH-28', 'SH-29', 'SH-30', 'TN-11', 'LN-05', 'SH-10')),
    ('Benches and street furniture', ('SH-56', 'SH-55', 'SH-57', 'SH-53', 'TN-16', 'SH-61', 'SH-11', 'SH-54', 'MX-22', 'WD-04')),
    ('Ground materials', ('SH-08', 'SH-09', 'SH-05', 'SH-06', 'TN-04', 'MX-04')),
    ('Architectural materials', ('LN-01', 'LN-02', 'TN-01', 'TN-02', 'TN-03', 'JP-01', 'JP-02', 'JP-03', 'SH-07', 'SH-04')),
    ('Skies (HDRI)', ('MX-14', 'JP-09', 'SH-31', 'SH-32', 'SH-33', 'SH-75')),
]
LOCATIONS = [('mercado', 'Mexican market', 'MX'), ('london', 'London high street', 'LN'), ('woodland', 'Woodland walk', 'WD'),
             ('japan', 'Japanese suburb', 'JP'), ('town', 'Market town', 'TN'), ('shared', 'Shared (used in several locations)', 'SH')]
def cmd_batches(a):
    """Group the strongest shortlisted candidates into one approval batch per location (sourcing/polyhaven/batches.json,
    BATCHES.md); the preview's batch page turns a batch into one approval issue. Also queues them for candidate downloads."""
    sl = json.load(open(os.path.join(OUT, 'shortlist.json'))); _, lock = lockfile(); man = {e['id']: e for e in manifest()}
    rank = {i: (gi, k) for gi, (_, ids) in enumerate(BATCH_PRIORITY) for k, i in enumerate(ids)}
    group = {i: g for g, ids in BATCH_PRIORITY for i in ids}
    out = {'generated': now(), 'note': 'Top candidates per asset, strong and possible fits only; bespoke artwork and approved assets are left out.', 'batches': []}
    for pack, title, pre in LOCATIONS:
        items = []
        for i, v in sl.items():
            if not i.startswith(pre + '-') or i in BESPOKE or lock.get(i, {}).get('status') == 'approved' or v.get('fit') == 'none': continue
            if i not in group and not a.all: continue
            e = man.get(i, {}); cands = [c for c in v['candidates'] if c.get('noun_match', True)][:3] or v['candidates'][:2]
            items.append({'id': i, 'group': group.get(i, 'Other props'), 'replaces': e.get('replaces', ''), 'usedBy': e.get('usedBy', ''), 'type': v['type'], 'fit': v.get('fit'),
                          'alternate_default': i in lock or i in BESPOKE, 'query': v['query'],
                          'candidates': [{k: c.get(k) for k in ('slug', 'name', 'score', 'thumb', 'url', 'dimensions_mm', 'authors', 'categories')} for c in cands]})
        items.sort(key=lambda x: (rank.get(x['id'], (9, 0)), -(x['candidates'][0]['score'] if x['candidates'] else 0)))
        if items: out['batches'].append({'location': pack, 'title': title, 'items': items,
                                         'approve_lines': [f"{x['id']} = {x['candidates'][0]['slug']} @2k" for x in items if x['candidates']]})
    json.dump(out, open(os.path.join(OUT, 'batches.json'), 'w'), indent=1)
    L = ['# Poly Haven approval batches', '', f"Generated {out['generated']}. Review on the preview's batch page (preview/batches.html): untick or switch candidates, then one button opens the approval issue for the whole batch.", '']
    for b in out['batches']:
        L += [f"## {b['title']} ({len(b['items'])} assets)", '', '| ID | Group | Replaces | Top candidate | Fit | Alternatives |', '| --- | --- | --- | --- | --- | --- |']
        for x in b['items']:
            c = x['candidates']; L.append(f"| {x['id']} | {x['group']} | {x['replaces'][:45]} | [{c[0]['name']}]({c[0]['url']}) ({c[0]['score']:.2f}) | {x['fit']} | " + ', '.join(f"[{y['name']}]({y['url']})" for y in c[1:]) + ' |')
        L.append('')
    open(os.path.join(OUT, 'BATCHES.md'), 'w').write('\n'.join(L))
    qp = os.path.join(OUT, 'review.json'); q = set(json.load(open(qp))) if os.path.exists(qp) else set()
    q |= {x['id'] for b in out['batches'] for x in b['items'] if x['type'] == 'textures'}   # textures preview in 3D; models and skies by thumbnail
    json.dump(sorted(q), open(qp, 'w'), indent=1)
    for b in out['batches']: print(f"{b['title']}: {len(b['items'])} -> " + ', '.join(x['id'] for x in b['items']))

def cmd_pick(a):
    """Print approval specs for the top shortlisted candidate of each ID (used by the pilot workflow)."""
    sl = json.load(open(os.path.join(OUT, 'shortlist.json')))
    print(' '.join(f"{i}={sl[i]['candidates'][0]['slug']}@{a.res}" for i in a.ids if sl.get(i, {}).get('candidates')))

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); sp = ap.add_subparsers(dest='cmd', required=True)
    sp.add_parser('audit')
    b = sp.add_parser('batches'); b.add_argument('--all', action='store_true', help='include props outside the priority groups')
    s = sp.add_parser('shortlist'); s.add_argument('ids', nargs='*'); s.add_argument('--top', type=int, default=6)
    s.add_argument('--strong', type=float, default=0.62); s.add_argument('--possible', type=float, default=0.45)
    c = sp.add_parser('candidates'); c.add_argument('ids', nargs='*'); c.add_argument('--res', default='1k'); c.add_argument('--top', type=int, default=4)
    p = sp.add_parser('approve'); p.add_argument('specs', nargs='+'); p.add_argument('--by', default=os.environ.get('GITHUB_ACTOR', 'local'))
    p.add_argument('--alternate', action='store_true', help='process and offer it (?src=polyhaven) but keep the bespoke asset as the default')
    p.add_argument('--provisional', action='store_true'); p.add_argument('--force', action='store_true'); p.add_argument('--wire', action='store_true')
    m = sp.add_parser('materialise'); m.add_argument('--wire', action='store_true')
    sp.add_parser('register'); sp.add_parser('report')
    k = sp.add_parser('pick'); k.add_argument('ids', nargs='+'); k.add_argument('--res', default='2k')
    a = ap.parse_args()
    {'audit': cmd_audit, 'shortlist': cmd_shortlist, 'candidates': cmd_candidates, 'approve': cmd_approve, 'materialise': cmd_materialise,
     'register': cmd_register, 'report': cmd_report, 'pick': cmd_pick, 'batches': cmd_batches}[a.cmd](a)

if __name__ == '__main__': main()
