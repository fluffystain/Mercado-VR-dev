"""Smoke test for the asset preview page (preview/index.html) with the mock three.js.
Checks it starts, lists the manifest and the five location looks, switches weather,
and that 'Load MX-02' finds the processed plaster maps and runs the validation checks
(the checks use real browser image decoding, so their numbers are real)."""
import asyncio, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import json
from harness import serve_factory, launch
SL = {'MX-01': {'type': 'textures', 'query': 'cobblestone basalt plaza paving', 'fit': 'strong', 'candidates': [
      {'slug': 'test_cobbles', 'name': 'Test Cobbles', 'score': 0.8, 'dimensions_mm': [2000, 2000], 'max_resolution': [4096, 4096], 'thumb': None, 'url': 'https://polyhaven.com/a/test_cobbles'}]}}
INFO = {'slug': 'test_cobbles', 'type': 'textures', 'res': '1k', 'files': {'albedo': 'albedo.jpg', 'normal': 'normal.png', 'arm': 'arm.jpg'}}
from playwright.async_api import async_playwright

async def main():
    base = serve_factory(target='dev')
    async def route(r):
        u = r.request.url.split('?')[0]
        if u.endswith('sourcing/polyhaven/shortlist.json'): return await r.fulfill(body=json.dumps(SL), content_type='application/json')
        if u.endswith('sourcing/polyhaven/approved.json'): return await r.fulfill(status=404, body='')
        if u.endswith('polyhaven-candidates/test_cobbles/info.json'): return await r.fulfill(body=json.dumps(INFO), content_type='application/json')
        if '/polyhaven-candidates/test_cobbles/' in u: return await r.fulfill(body=b'x', content_type='image/jpeg')
        return await base(r)
    async with async_playwright() as p:
        b = await launch(p); pg = await b.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('**/*', route); await pg.goto('http://example.test/preview/index.html?id=MX-02')
        for _ in range(100):
            st = await pg.evaluate("document.getElementById('status').textContent")
            if st.startswith('Loaded') or 'no files' in st or 'Could not' in st: break
            await pg.wait_for_timeout(100)
        await pg.wait_for_timeout(1500)
        info = await pg.evaluate('''({status:document.getElementById('status').textContent,
          ids:document.querySelectorAll('#ids option').length, locs:[...document.querySelectorAll('#loc option')].map(o=>o.value),
          wx:document.querySelectorAll('#wx option').length, spec:document.getElementById('spec').textContent.slice(0,40),
          checks:[...document.querySelectorAll('#checks div')].map(d=>d.className+' '+d.textContent)})''')
        for loc in ['japan', 'london', 'woodland', 'town']:
            await pg.select_option('#loc', loc)
        await pg.select_option('#wx', 'downpour')
        await pg.goto('http://example.test/preview/index.html?compare&a=original&b=neutral')
        for _ in range(60):
            note = await pg.evaluate("document.getElementById('cmpNote').textContent")
            if note: break
            await pg.wait_for_timeout(100)
        cmp_opts = await pg.evaluate("[...document.querySelectorAll('#cmpA option')].map(o=>o.value)")
        await pg.select_option('#cmpB', 'turquoise'); await pg.wait_for_timeout(500)
        note2 = await pg.evaluate("document.getElementById('cmpNote').textContent")
        await pg.goto('http://example.test/preview/index.html?ph=MX-01'); await pg.wait_for_timeout(1500)
        ph_items = await pg.evaluate("document.querySelectorAll('#phGrid .phc').length")
        credit = await pg.evaluate("document.body.innerText.includes('Powered by Poly Haven')")
        await pg.click('#phGrid .phc'); await pg.wait_for_timeout(1200)
        ph_status = await pg.evaluate("document.getElementById('status').textContent"); print("   status:", ph_status)
        popup = []
        pg.context.on('page', lambda np: popup.append(np))
        await pg.evaluate("window.open=(u)=>{window.__opened=u}")
        await pg.click('#phApprove'); opened = await pg.evaluate("window.__opened||''")
        await b.close()
    checks = [('started without errors', not errs), ('165 manifest IDs (149 + 6 plaster colour variants + plain cantera + Qwantani sky + stall body + 2 produce + 5 pack models + pilot shopper)', info['ids'] == 166),
              ('five location looks', info['locs'] == ['mercado', 'japan', 'london', 'woodland', 'town']),
              ('seven weather states', info['wx'] == 7), ('MX-02 spec shown', info['spec'].startswith('MX-02')),
              ('MX-02 loaded', info['status'].startswith('Loaded MX-02')), ('validation ran', len(info['checks']) >= 6),
              ('no failed checks', not any(c.startswith('fail') for c in info['checks'])),
              ('compare: original pink vs neutral + game colour', note.startswith('Left: Original MX-02 pink') and 'Neutral + game colour' in note),
              ('compare offers the six palette colours, neutral and procedural', cmp_opts == ['original', 'ochre', 'terracotta', 'turquoise', 'limestone', 'limewash', 'neutral', 'procedural']),
              ('compare switches a wall', 'Faded turquoise' in note2),
              ('Poly Haven candidates listed, with the credit', ph_items == 1 and credit),
              ('a candidate loads into the side-by-side comparison', 'bespoke (left) vs test_cobbles (right)' in ph_status),
              ('Approve opens a prefilled GitHub issue', 'issues/new?title=%5BPoly%20Haven%5D%20Approve%20MX-01%20%3D%20test_cobbles' in opened and 'MX-01%20%3D%20test_cobbles%20%402k' in opened)]
    for n, g in checks: print(('PASS ' if g else 'FAIL ') + n)
    for c in info['checks']: print('   ', c)
    if errs: print('   errors:', errs[:3])
    sys.exit(0 if all(g for _, g in checks) else 1)
asyncio.run(main())
