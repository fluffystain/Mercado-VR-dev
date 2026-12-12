import asyncio
import sys
ENVS=sys.argv[1:] or ['mercado','city','woods','suburb','town']
from playwright.async_api import async_playwright
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from harness import serve_factory,TARGET,CHROME
serve=serve_factory("window.__mercadoReady=true;","window.__mercadoReady=true;window.__dbg={stalls,player,list,E,tryBuy,photoTarget,takePhoto,cams,cctvSees,look,camera};",three_name='three_real.js')
FLOW='''async()=>{let T0=performance.now();performance.now=()=>(T0+=33);const D=window.__dbg;const L=()=>{for(let i=0;i<10;i++)window.__loop();};
 for(const it of D.list){const s=D.stalls.find(q=>q.item===it.type);D.player.pos.set(s.front.x,0,s.front.z);D.player.fwd={x:(s.P.elements[8]*-1),z:(s.P.elements[10]*-1)};if(s.photo){D.player.pos.set(s.front.x-3,0,s.front.z);D.camera.getWorldPosition=v=>v.set(s.front.x-3,1.6,s.front.z);D.camera.getWorldDirection=v=>v.set(1,0,0);const pt=D.photoTarget();window.__pt=!!pt;D.takePhoto(pt||s);}else D.tryBuy();for(let k=0;k<20;k++)L();}
 const done=D.list.filter(i=>i.done).length;const X=D.E.exit;D.player.pos.set((X.x0+Math.min(X.x1,X.x0+1.5))/2,0,(X.z0+X.z1)/2);for(let k=0;k<5;k++)L();
 return 'photoAim:'+window.__pt+' cams:'+D.cams.length+' '+done+' done; end: '+document.getElementById('endT').innerText+' | '+document.getElementById('endP').innerText.slice(0,120).replace(/\\n/g,' ');}'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        for env in ENVS:
            pg=await b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
            route=serve
            await pg.route('**/*',route);await pg.goto('http://example.test/#'+env)
            while not await pg.evaluate('!!window.__mercadoReady'): await pg.wait_for_timeout(100)
            await pg.click('[data-sv="none"]');await pg.click('#playTouch');await pg.wait_for_timeout(100)
            print('==',env,await pg.evaluate("window.__dbg.list.map(i=>i.type+':'+window.__dbg.stalls.find(s=>s.item===i.type).style).join(', ')"))
            print('  ',await pg.evaluate(FLOW),errs[:3]);await pg.close()
        await b.close()
asyncio.run(main())
