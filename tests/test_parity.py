"""Phase 0/1 gate: the dev build must build every location exactly as the live game does.

For each location it loads the LIVE file and the DEV build and compares:
  drawHash / drawCount  - every static-geometry call (shape, material, position, tint)
  layoutChecksum        - walkable shapes, obstacles, stalls and spots, seats, CCTV, exits
  crowd / stalls / list - spawned NPCs, stall count, the shopping list
and writes the layout to data/locations/<pack>.json (the reference for later phases).
Exit code 1 if anything differs.  Run: python3 tests/test_parity.py
"""
import asyncio, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import serve_factory, launch, wait_ready, ROOT, READY
from playwright.async_api import async_playwright
ENVS = {'mercado': 'mercado', 'suburb': 'japan', 'city': 'london', 'woods': 'woodland', 'town': 'town'}
EXPOSE = READY + 'window.__dbg={chars,stalls,list,M,get qName(){return qName}};'
Q = '''(()=>{const d=window.__mercadoDev,D=window.__dbg;return {drawHash:d.drawHash.toString(16),drawCount:d.drawCount,layoutChecksum:d.layoutChecksum,
 chars:D.chars.length,stalls:D.stalls.length,list:D.list.map(i=>i.type).join(','),crowd:D.chars.map(c=>c.role+':'+c.pos.x.toFixed(2)+','+c.pos.z.toFixed(2)).join(';').length+'/'+D.chars.reduce((h,c)=>(h*31+Math.round(c.pos.x*100)+Math.round(c.pos.z*7))|0,7),materials:Object.keys(D.M).sort(),layout:d.layout};})()'''

async def snapshot(p, env, target):
    b = await launch(p); pg = await b.new_page(); errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.add_init_script('(()=>{let s=12345;Math.random=()=>{s=(s*1103515245+12345)>>>0;return (s>>>8)/16777216;};})()')
    await pg.route('**/*', serve_factory(READY, EXPOSE, 'three_real.js', target))
    await pg.goto('http://example.test/#' + env)
    ok = await wait_ready(pg)
    out = await pg.evaluate(Q) if ok else {'error': 'not ready'}
    out['errors'] = errs[:3]; await b.close(); return out

async def main():
    fails = 0
    os.makedirs(os.path.join(ROOT, 'data', 'locations'), exist_ok=True)
    async with async_playwright() as p:
        for env, pack in ENVS.items():
            live, dev = await snapshot(p, env, 'live'), await snapshot(p, env, 'dev')
            keys = ['drawHash', 'drawCount', 'layoutChecksum', 'chars', 'stalls', 'list', 'crowd']
            same = all(live.get(k) == dev.get(k) for k in keys) and not live['errors'] and not dev['errors']
            fails += not same
            print(f"{'PASS' if same else 'FAIL'} {pack:9} draws {dev.get('drawCount')} hash {dev.get('drawHash')} layout {dev.get('layoutChecksum')} chars {dev.get('chars')} stalls {dev.get('stalls')}")
            if not same:
                for k in keys:
                    if live.get(k) != dev.get(k): print('   ', k, 'live', live.get(k), 'dev', dev.get(k))
                print('    errors live', live['errors'], 'dev', dev['errors'])
            if dev.get('layout'):
                rec = {'pack': pack, 'envId': env, 'checksum': dev['layoutChecksum'], 'source': 'exported from the live game (v6) by tests/test_parity.py',
                       'materialSlots': dev['materials'], 'layout': dev['layout']}
                json.dump(rec, open(os.path.join(ROOT, 'data', 'locations', pack + '.json'), 'w'), separators=(',', ':'))
    print('parity:', 'ALL PASS' if not fails else f'{fails} FAILED')
    sys.exit(1 if fails else 0)
asyncio.run(main())
