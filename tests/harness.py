"""Test harness: serves either the LIVE single-file game or the DEV build to headless Chrome.

TARGET=live  -> tools/migrate/live-v6.html (the published game), with the same parity
                instrumentation that the dev build has built in.
TARGET=dev   -> this repository (index.html, src/, public/).

three.js is replaced by the mocks in tests/mock (no GPU or network needed); the game logic,
layout, AI and UI all run for real. Run from the repo root:  TARGET=dev python3 tests/test_parity.py
"""
import os, mimetypes
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MOCK = os.path.join(ROOT, 'tests', 'mock')
TARGET = os.environ.get('TARGET', 'dev')
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
READY = 'window.__mercadoReady=true;'

def mock(name): return open(os.path.join(MOCK, name), encoding='utf-8').read()

def live_html():
    """Live game + the dev bridge (parity instrumentation only; asset slots stay off)."""
    s = open(os.path.join(ROOT, 'tools', 'migrate', 'live-v6.html'), encoding='utf-8').read()
    bridge = open(os.path.join(ROOT, 'tools', 'migrate', 'dev-bridge.js'), encoding='utf-8').read()
    a = '/* ---------------- static batching ---------------- */'
    s = s.replace(a, 'const __ASSETS={hasModelSlots(){return false}};\n' + bridge + '\n' + a, 1)
    p = 'function put(geo,mt,P,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1,tint=0xffffff){\n'
    s = s.replace(p, p + ' if(__VS.suppress)return;__devPut(geo,mt,P,x,y,z,rx,ry,rz,sx,sy,sz,tint);\n', 1)
    c = 'sightObs=obstacles.filter(o=>o.sight);ogBuild();'
    s = s.replace(c, c + '\n__devLayoutCapture();', 1)
    return s

def serve_factory(find=READY, repl=READY, three_name='three_real.js', target=None):
    """Returns an async route handler. find/repl is applied to whichever served text contains it
    (tests use it to expose internals as window.__dbg)."""
    three, addon = mock(three_name), mock('addon.js')
    target = target or TARGET
    live = live_html() if target == 'live' else None
    async def route(r):
        u = r.request.url
        if 'three.module.js' in u: return await r.fulfill(body=three, content_type='application/javascript')
        if 'jsdelivr' in u or '/vendor/three/addons/' in u: return await r.fulfill(body=addon, content_type='application/javascript')
        if 'example.test' not in u: return await r.abort()
        path = u.split('example.test/', 1)[1].split('#')[0].split('?')[0] or 'index.html'
        if target == 'live':
            if path != 'index.html': return await r.fulfill(status=404, body='')
            return await r.fulfill(body=live.replace(find, repl, 1), content_type='text/html')
        full = os.path.join(ROOT, path)
        if not os.path.isfile(full): return await r.fulfill(status=404, body='')
        if r.request.method == 'HEAD': return await r.fulfill(status=200, body='')   # existence check only, as a real server answers
        ctype = mimetypes.guess_type(full)[0] or 'application/octet-stream'
        if full.endswith('.js'): ctype = 'application/javascript'
        if ctype.startswith('text') or ctype in ('application/javascript', 'application/json'):
            body = open(full, encoding='utf-8').read()
            if find in body: body = body.replace(find, repl, 1)
            return await r.fulfill(body=body, content_type=ctype)
        return await r.fulfill(body=open(full, 'rb').read(), content_type=ctype)
    return route

async def launch(p, *args):
    return await p.chromium.launch(executable_path=CHROME, args=['--no-sandbox', *args])

async def wait_ready(pg, tries=400):
    for _ in range(tries):
        if await pg.evaluate('!!window.__mercadoReady'): return True
        await pg.wait_for_timeout(100)
    return False
