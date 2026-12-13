"""Real renders of the game (three.js r160, WebGL in headless Chrome via SwiftShader) for visual checks.

  python3 tests/render.py --env mercado --cams 0,1,2 --wx fair,downpour --gfx remastered,original --out /tmp/shots
     [--quality high] [--size 430x932] [--hud 0] [--target dev|live]

Needs a local copy of three.js r160 (THREE_DIR, default /home/claude/mrdoob/three.js; in CI it is cloned).
Uses comparison mode (?compare): fixed camera presets, seeded crowd, fixed weather, so shots are repeatable."""
import argparse, asyncio, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import serve_factory, CHROME, ROOT
from playwright.async_api import async_playwright

THREE = os.environ.get('THREE_DIR', '/home/claude/mrdoob/three.js')
CT = {'.js': 'application/javascript', '.wasm': 'application/wasm'}

def make_route(target):
    base = serve_factory("window.__mercadoReady=true;", "window.__mercadoReady=true;", target=target)
    async def route(r):
        u = r.request.url.split('?')[0]
        if 'three@0.160.0' in u or 'cdn.jsdelivr.net/npm/three' in u:
            rel = u.split('/three@0.160.0/')[-1] if '/three@0.160.0/' in u else u.split('/npm/three/')[-1]
            p = os.path.join(THREE, rel)
            if os.path.isfile(p): return await r.fulfill(path=p, content_type=CT.get(os.path.splitext(p)[1], 'application/octet-stream'))
            return await r.fulfill(status=404, body='')
        if '/vendor/three/' in u:   # the real library hosted with the game (the base route would serve the test mock)
            p = os.path.join(ROOT, u.split('example.test/', 1)[1])
            if os.path.isfile(p): return await r.fulfill(path=p, content_type=CT.get(os.path.splitext(p)[1], 'application/octet-stream'))
        if 'fonts.googleapis' in u or 'fonts.gstatic' in u: return await r.fulfill(status=200, body='', content_type='text/css')
        return await base(r)
    return route

async def shoot(p, a, env, cam, wx, gfx):
    b = await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    w, h = map(int, a.size.split('x'))
    pg = await b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1)
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
    if a.quality: await pg.add_init_script(f"try{{localStorage.setItem('mercadoQ','{a.quality}')}}catch(e){{}}")
    await pg.route('**/*', make_route(a.target))
    q = f'?compare&cam={cam}&wx={wx}&gfx={gfx}&hud={a.hud}' + ('' if a.play else '&menu=0') + (f'&light={a.light}' if a.light else '') + (f'&sky={a.sky}' if a.sky else '') + (f'&{a.extra}' if a.extra else '')
    await pg.goto(f'http://example.test/{q}#{env}')
    t = time.time()
    while time.time() - t < 240 and not await pg.evaluate('!!window.__mercadoReady'): await pg.wait_for_timeout(250)
    if a.play:
        await pg.evaluate("(()=>{const b=document.getElementById('playTouch')||document.getElementById('playCB');if(b)b.click();})()")
        await pg.wait_for_timeout(1500)
    await pg.wait_for_timeout(a.wait)          # let textures stream in and the crowd settle (comparison mode freezes it)
    path = os.path.join(a.out, f'{env}_{cam}_{wx}_{gfx}' + (f'_{a.tag}' if a.tag else '') + '.png')
    await pg.screenshot(path=path)
    await b.close()
    print(path, ('ERRORS: ' + ' | '.join(errs[:3])) if errs else '')
    return path

async def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--env', default='mercado'); ap.add_argument('--cams', default='0'); ap.add_argument('--wx', default='fair')
    ap.add_argument('--gfx', default='remastered'); ap.add_argument('--out', default='/tmp/shots'); ap.add_argument('--quality', default='medium')
    ap.add_argument('--size', default='430x932'); ap.add_argument('--hud', default='0'); ap.add_argument('--target', default='dev')
    ap.add_argument('--light', default=''); ap.add_argument('--sky', default=''); ap.add_argument('--extra', default='', help='extra query, e.g. fountain=meshy'); ap.add_argument('--tag', default='')
    ap.add_argument('--wait', type=int, default=9000); ap.add_argument('--play', action='store_true')
    a = ap.parse_args(); os.makedirs(a.out, exist_ok=True)
    async with async_playwright() as p:
        for cam in a.cams.split(','):
            for wx in a.wx.split(','):
                for gfx in a.gfx.split(','):
                    await shoot(p, a, a.env, cam, wx, gfx)
if __name__ == '__main__': asyncio.run(main())
