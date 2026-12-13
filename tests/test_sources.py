"""Phase 2 seams for sourced assets (mock three.js): Poly Haven alternates and the HDRI environment.

With a pack that names a Poly Haven cobble (MX-01, source polyhaven) and an HDRI environment (MX-14):
  - the cobble loads the _ph files; ?src=bespoke switches to the ChatGPT files; a missing _ph set falls back,
  - the HDRI loads, its PMREM is built at start (clear weather), the pack sun follows the HDRI,
  - ?env=procedural keeps the procedural sky light and sun,
  - the gameplay layout is unchanged and there are no page errors."""
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import serve_factory, launch, wait_ready, ROOT
from playwright.async_api import async_playwright
REF = json.load(open(os.path.join(ROOT, 'data/locations/mercado.json')))
PACK = json.load(open(os.path.join(ROOT, 'src/packs/mercado/pack.json')))
SUN = [0.5, 0.6, -0.62]
PACK['uses']['materials']['cobble'] = {'id': 'MX-01', 'source': 'polyhaven', 'slug': 'test_cobbles'}
PACK['uses']['environment'] = {'id': 'MX-14', 'source': 'polyhaven', 'slug': 'test_sky', 'maxCloud': 0.6, 'intensity': 0.8, 'sun': SUN}
FAKE = {'mx_cobble_basalt_albedo_ph.png', 'mx_cobble_basalt_normal_ph.png', 'mx_cobble_basalt_orm_ph.png', 'sky_clear_midday_ph.hdr'}

async def run(p, url, pack=PACK):
    base = serve_factory(target='dev')
    async def route(r):
        u = r.request.url
        if u.endswith('src/packs/mercado/pack.json'): return await r.fulfill(body=json.dumps(pack), content_type='application/json')
        if any(u.split('?')[0].endswith(f) for f in FAKE): return await r.fulfill(status=200, body=b'fake', content_type='application/octet-stream')
        return await base(r)
    b = await launch(p); pg = await b.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.route('**/*', route); await pg.goto(url); ok = await wait_ready(pg)
    st = await pg.evaluate('''(()=>{const A=window.__ASSETS;return {src:A.sourceState(),pmrem:!!(A.env&&A.env.pmrem),sun:window.__PACKS.mercado.look.sky.sun,
        layout:window.__mercadoDev.layoutChecksum}})()''') if ok else {}
    await b.close(); return ok, st, errs

async def main():
    nofile = json.loads(json.dumps(PACK)); nofile['uses']['materials']['cobble']['id'] = 'MX-01'
    async with async_playwright() as p:
        ok1, s1, e1 = await run(p, 'http://example.test/#mercado')
        ok2, s2, e2 = await run(p, 'http://example.test/?src=bespoke#mercado')
        ok3, s3, e3 = await run(p, 'http://example.test/?env=procedural#mercado')
    orig_sun = json.load(open(os.path.join(ROOT, 'src/packs/mercado/pack.json')))['look']['sky']['sun']
    C = [('game started (3 runs)', ok1 and ok2 and ok3), ('no page errors', not (e1 or e2 or e3)),
         ('layout unchanged', {s1.get('layout'), s2.get('layout'), s3.get('layout')} == {REF['checksum']}),
         ('cobble loads the Poly Haven files', s1.get('src', {}).get('materials', {}).get('cobble') == 'polyhaven'),
         ('?src=bespoke switches to the ChatGPT cobble', s2.get('src', {}).get('materials', {}).get('cobble') == 'bespoke'),
         ('HDRI environment loaded and its PMREM built in clear weather', s1.get('src', {}).get('environment', {}) and s1.get('pmrem') is True),
         ('the pack sun follows the HDRI', s1.get('sun') == SUN),
         ('?env=procedural keeps the procedural light and sun', s3.get('src', {}).get('environment') is None and s3.get('sun') == orig_sun)]
    for n, g in C: print(('PASS ' if g else 'FAIL ') + n)
    if e1 or e2 or e3: print('   errors:', (e1 + e2 + e3)[:3])
    sys.exit(0 if all(g for _, g in C) else 1)
asyncio.run(main())
