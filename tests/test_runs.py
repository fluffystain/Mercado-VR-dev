import asyncio,time,sys
from playwright.async_api import async_playwright
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from harness import serve_factory,TARGET,CHROME
serve=serve_factory("window.__mercadoReady=true;","window.__mercadoReady=true;window.__dbg={endGame,team,stats,chars,stalls,get drone(){return drone},list,E};",three_name='three.js')
async def one(p,env,sv):
    b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox']);pg=await b.new_page(viewport={'width':800,'height':600})
    errs=[];pg.on('pageerror',lambda e:errs.append('PAGEERR '+str(e)))
    pg.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'Failed to load' not in m.text else None)
    route=serve
    await pg.route('**/*',route);t=time.time();await pg.goto('http://example.test/#'+env)
    for i in range(300):
        if await pg.evaluate('!!window.__mercadoReady'): break
        await pg.wait_for_timeout(100)
    lt=round(time.time()-t,1)
    if not await pg.evaluate('!!window.__mercadoReady'):
        print('==',env,'NOT READY',await pg.evaluate("document.getElementById('loadTxt')?.textContent"),errs[:5]);await b.close();return
    await pg.click(f'[data-sv="{sv}"]');await pg.click('#playTouch');await pg.wait_for_timeout(200)
    await pg.keyboard.down('KeyW');await pg.evaluate("for(let i=0;i<250;i++)window.__loop()");await pg.keyboard.up('KeyW')
    await pg.keyboard.press('KeyT');await pg.keyboard.press('KeyE');await pg.evaluate("for(let i=0;i<150;i++)window.__loop()")
    peek=''
    if sv in('none','amateur','team'):
        await pg.keyboard.press('KeyP');await pg.click('#peekYes');peek=(await pg.evaluate("document.getElementById('peekRes').innerText"))[:160].replace('\n',' | ');await pg.click('#peekNo')
        await pg.evaluate("for(let i=0;i<30;i++)window.__loop()")
    await pg.click('#pausebtn');await pg.click('#endRun')
    res=(await pg.evaluate("document.getElementById('endT').innerText+' :: '+document.getElementById('endP').innerText"))[:260].replace('\n',' | ')
    info=await pg.evaluate("({chars:window.__dbg.chars.length,stalls:window.__dbg.stalls.length,noV:window.__dbg.stalls.filter(s=>s.noVendor).length,team:window.__dbg.team.length,title:document.getElementById('title').textContent,list:window.__dbg.list.map(i=>i.es).join(', ')})")
    print('==',env,sv,'load',lt,'s',info);print('  peek:',peek);print('  end:',res);print('  errors',errs[:6]);await b.close()
async def main():
    async with async_playwright() as p:
        for env,sv in [('mercado','team'),('city','pro'),('woods','amateur'),('suburb','none'),('city','unknown'),('woods','pro'),('suburb','team'),('town','pro'),('town','amateur'),('town','team')]: await one(p,env,sv)
asyncio.run(main())
