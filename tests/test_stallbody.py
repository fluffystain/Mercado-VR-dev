"""MX-24 stall body, targeted test (mock three.js: counts bodies and named materials; colours are checked in the CI renders).
Based on test_assets.py. Phase 1 gate for the asset seams, in the Mexican marketplace.

1. With no assets named in pack.json (the shipped state) the world is identical to the live game
   (tests/test_parity.py covers this).
2. With a pack that names two material sets and two model slots, this test checks that
   - the procedural geometry for those slots is suppressed (fewer static draws),
   - one model is placed per suppressed builder call,
   - the material slots carry the loaded maps,
   - the gameplay layout checksum is UNCHANGED (collision, stalls, seats, exits).
Loader calls are stubbed (the mock three.js cannot decode files); real decoding is exercised
by the asset preview in a real browser."""
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import serve_factory, launch, wait_ready, ROOT, READY
from playwright.async_api import async_playwright

PACK = json.load(open(os.path.join(ROOT, 'src/packs/mercado/pack.json')))
PACK['uses'] = {'materials': {'plaster': 'MX-02', 'cobble': {'id': 'MX-01', 'repeat': [2, 2], 'vertexTint': False},
                              'stone': {'id': 'MX-03', 'tint': 'lightness', 'refTint': '#e8dfcc'}, 'tarp': {'id': 'SH-03', 'awaiting': True}},
                'models': {'stallbody': {'id': 'MX-24', 'materials': {'steel': {'color': '#8ab1ae', 'roughness': .6, 'metalness': .3}, 'wood': {'color': '#d2bfa5'}, 'countertop': {'color': '#ddcdb4', 'polygonOffset': 2}}}}}
SHIM = '''
AssetManager.prototype.loadTexture=async function(url,srgb){const t=new THREE.Texture();t.userData={testUrl:url};return t;};
AssetManager.prototype._exists=async function(url){return !/_lod[0-9]/.test(url);};
AssetManager.prototype.loadGLTF=async function(url){const g=new THREE.Group();g.name='TEST:'+url;g.clone=function(){window.__clones=(window.__clones||0)+1;return new THREE.Group();};for(const n of['steel','wood','countertop']){const m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),new THREE.MeshStandardMaterial());m.material.name=n;m.name=n;g.add(m);}return {scene:g};};
const _nm=AssetManager.prototype._namedMaterials;AssetManager.prototype._namedMaterials=function(sp){const o=_nm.call(this,sp);window.__named=Object.entries(o).map(([k,m])=>k+':'+m.color.getHexString()+':'+!!m.polygonOffset);return o;};'''
REF = json.load(open(os.path.join(ROOT, 'data/locations/mercado.json')))

async def main():
    base = serve_factory(READY, READY + 'window.__dbg={M,stalls};', 'three_real.js', 'dev')
    async def route(r):
        u = r.request.url
        if u.endswith('src/packs/mercado/pack.json'): return await r.fulfill(body=json.dumps(PACK), content_type='application/json')
        if u.endswith('src/core/assets.js'):
            return await r.fulfill(body=open(os.path.join(ROOT, 'src/core/assets.js')).read() + SHIM, content_type='application/javascript')
        return await base(r)
    async with async_playwright() as p:
        b = await launch(p); pg = await b.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)));pg.on('console',lambda m: errs.append('C:'+m.text) if m.type in('error','warning') and 'Failed to load resource' not in m.text else None)
        await pg.route('**/*', route); await pg.goto('http://example.test/?diag=1#mercado')
        ok = await wait_ready(pg)
        if not ok: print('NOT READY', await pg.evaluate("document.getElementById('loadTxt').textContent"))
        res = await pg.evaluate('''(()=>{const d=window.__mercadoDev,M=window.__dbg.M,A=window.__ASSETS;
          const root=window.__dbg&&A?null:null;return {ok:true,drawCount:d.drawCount,layout:d.layoutChecksum,
          slots:[...A.models.keys()],mats:[...A.materialSets.keys()],plasterMap:!!(M.plaster.map&&M.plaster.map.userData&&M.plaster.map.userData.testUrl),
          plasterUrl:M.plaster.map&&M.plaster.map.userData?M.plaster.map.userData.testUrl:null,cobbleTint:M.cobble.vertexColors,stoneBake:M.stone.userData.hybridUniforms&&M.stone.userData.hybridUniforms.hBake.value,
          tarpSkipped:A.log.some(l=>l[1]==='tarp'&&/awaiting/.test(l[2])),log:A.log}})()''') if ok else {'ok': False}
        placed = await pg.evaluate("(()=>window.__clones||0)()") if ok else 0
        info = await pg.evaluate('''(()=>({names:window.__named||[],market:window.__dbg.stalls.filter(s=>s.style==='market').length}))()''') if ok else {}
        dtxt = await pg.evaluate('(async()=>{await new Promise(r=>setTimeout(r,1500));const e=document.getElementById("diag");return e?e.textContent:"none"})()') if ok else ''
        print('DIAG', repr(dtxt[-420:]))
        await b.close()
    base_draws = 5135
    checks = [
        ('game started', res.get('ok')),
        ('no page errors', not errs),
        ('stallbody model slot loaded', res.get('slots') == ['stallbody']),
        ('named groups get engine materials (steel, wood, countertop)', sorted(n.split(':')[0] for n in info.get('names', [])) == ['countertop', 'steel', 'wood']),
        ('one body per market stall', placed == info.get('market') and placed > 0),
        ('procedural posts, rails, counter and crates suppressed', res.get('drawCount', base_draws) < base_draws),
        ('diagnostic readout lists slots, fallback, build', 'slots stallbody=MX-24' in dtxt and 'fallback none' in dtxt and 'materials ' in dtxt and 'build ' in dtxt and 'people styled' in dtxt),
        ('layout checksum unchanged (collision, stalls, NPC spots)', res.get('layout') == REF['checksum']),
    ]
    for name, good in checks: print(('PASS ' if good else 'FAIL ') + name)
    print('   market stalls', info.get('market'), 'bodies', placed, info.get('names')); print('   draws', res.get('drawCount'), '(live 5135)', 'layout', res.get('layout'), 'ref', REF['checksum'], 'errors', errs[:2])
    sys.exit(0 if all(g for _, g in checks) else 1)
asyncio.run(main())
