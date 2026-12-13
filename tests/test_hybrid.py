"""Phase 2 gate: the hybrid material system in the Mexican marketplace (mock three.js).

Checks that
  - the plaster surfaces are split between regional pre-coloured variants, tinted neutral and the church hero,
  - pre-coloured variants ignore the building hue (bake on) so nothing is tinted twice, neutral ones do not,
  - all four looks switch at run time on the same geometry (palette, original, neutral, procedural),
  - the Low tier starts neutral, loads only the neutral albedo and asks for the 1K builds first,
  - ?look=original is honoured, the VR tier keeps the palette,
  - the gameplay layout is unchanged in every case and there are no page errors."""
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import serve_factory, launch, wait_ready, ROOT
from playwright.async_api import async_playwright
REF = json.load(open(os.path.join(ROOT, 'data/locations/mercado.json')))

async def run(p, url, tier=None):
    route = serve_factory(target='dev'); b = await launch(p); pg = await b.new_page(); errs = []; reqs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('request', lambda r: reqs.append(r.url) if '/textures/' in r.url else None)
    if tier: await pg.add_init_script(f"try{{localStorage.setItem('mercadoQ','{tier}')}}catch(e){{}}")
    await pg.route('**/*', route); await pg.goto(url)
    ok = await wait_ready(pg)
    first = await pg.evaluate('window.__mercadoLook?window.__mercadoLook.state()[0].albedos:null') if ok else None
    if ok: await pg.evaluate('window.__mercadoLook && window.__mercadoLook.ready')
    st = await pg.evaluate('window.__mercadoLook?window.__mercadoLook.state():null') if ok else None
    if st: st[0]['firstAlbedos'] = first
    lay = await pg.evaluate('window.__mercadoDev.layoutChecksum') if ok else None
    looks = {}
    if ok and tier is None and 'look=' not in url:
        for m in ['original', 'neutral', 'procedural', 'palette']:
            await pg.evaluate(f"window.__mercadoLook.set('{m}')")
            looks[m] = await pg.evaluate('window.__mercadoLook.state()[0]')
    await b.close()
    return ok, (st or [None])[0], lay, looks, errs, reqs

def mats(s): return {m['name']: m for m in s['materials']}

async def main():
    async with async_playwright() as p:
        ok, s, lay, looks, errs, reqs = await run(p, 'http://example.test/#mercado')
        ok2, sl, lay2, _, errs2, reqs2 = await run(p, 'http://example.test/#mercado', tier='low')
        ok3, so, lay3, _, errs3, _ = await run(p, 'http://example.test/?look=original#mercado')
        ok4, sv, lay4, _, errs4, reqs4 = await run(p, 'http://example.test/#mercado', tier='vr')
    keys = ['coral', 'ochre', 'terracotta', 'turquoise', 'limestone', 'limewash']
    M = mats(s) if s else {}
    C = []
    C.append(('game started (default, low, ?look=original, vr)', ok and ok2 and ok3 and ok4))
    C.append(('no page errors', not (errs or errs2 or errs3 or errs4)))
    C.append(('layout unchanged in every case', {lay, lay2, lay3, lay4} == {REF['checksum']}))
    C.append(('default look is palette with all regional albedos + neutral', s and s['mode'] == 'palette' and set(keys + ['neutral']) <= set(s['albedos'])))
    C.append(('surfaces split between regional, tinted and hero', s and s['counts'].get('tinted', 0) > 0 and s['counts'].get('hero:church', 0) > 0 and sum(s['counts'].get(k, 0) for k in keys) > 0))
    C.append(('regional variants are baked (no double tint)', all(M.get('plaster@' + k, {}).get('bake') == 1 for k in keys)))
    C.append(('each variant shows its own albedo', all(M.get('plaster@' + k, {}).get('shows') == k for k in keys)))
    nm = {k: (M.get('plaster@' + k, {}).get('normal') or '') for k in keys}
    C.append(('delivered ochre and turquoise use their own normal maps, the rest share MX-02\'s',
              nm['ochre'].startswith('mx_plaster_limewash_normal_ochre') and nm['turquoise'].startswith('mx_plaster_limewash_normal_turquoise')
              and all(nm[k].startswith('mx_plaster_limewash_normal.') for k in ('coral', 'terracotta', 'limestone', 'limewash'))))
    C.append(('coral variant is the original MX-02 file', M.get('plaster@coral', {}).get('map') == 'MX-02'))
    C.append(('tinted surfaces show the neutral albedo', M.get('plaster', {}).get('map') == 'MX-02-N'))
    C.append(('church hero uses the ochre fallback, baked', M.get('plaster@hero:church', {}).get('shows') == 'ochre' and M.get('plaster@hero:church', {}).get('bake') == 1))
    lo, ln, lp = (mats(looks.get(m, {'materials': []})) for m in ('original', 'neutral', 'procedural'))
    C.append(('look original: every regional surface shows MX-02 pink, baked', all(lo.get('plaster@' + k, {}).get('map') == 'MX-02' and lo['plaster@' + k]['bake'] == 1 for k in keys)))
    C.append(('look neutral: everything neutral and tinted (bake off)', all(ln.get('plaster@' + k, {}).get('map') == 'MX-02-N' and ln['plaster@' + k]['bake'] == 0 for k in keys)))
    C.append(('look procedural: generated textures back, bake off', all(lp.get('plaster@' + k, {}).get('shows') == 'procedural' and lp['plaster@' + k]['bake'] == 0 for k in keys)))
    C.append(('look palette restored', looks.get('palette', {}).get('mode') == 'palette'))
    C.append(('progressive: the game starts on the neutral albedo before regional colours load', s and s['firstAlbedos'] is not None and 'neutral' in s['firstAlbedos']))
    C.append(('Low tier starts neutral and loads only the neutral albedo', sl and sl['mode'] == 'neutral' and sl['albedos'] == ['neutral']))
    C.append(('Low tier asks for 1K builds first', any(u.endswith('.1k.ktx2') for u in reqs2) and not any(u.endswith('.1k.ktx2') for u in reqs)))
    C.append(('VR tier keeps the palette at 1K', sv and sv['mode'] == 'palette' and sv['lowRes'] and any(u.endswith('.1k.ktx2') for u in reqs4)))
    C.append(('?look=original honoured', so and so['mode'] == 'original'))
    for n, g in C: print(('PASS ' if g else 'FAIL ') + n)
    if s: print('   surfaces per variant:', s['counts'])
    if errs or errs2 or errs3 or errs4: print('   errors:', (errs + errs2 + errs3 + errs4)[:3])
    sys.exit(0 if all(g for _, g in C) else 1)
asyncio.run(main())
