import asyncio,sys
from playwright.async_api import async_playwright
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from harness import serve_factory,TARGET,CHROME
serve=serve_factory("window.__mercadoReady=true;","window.__mercadoReady=true;window.__dbg={stalls,player,list,E,mapPanel,vig3d,ctrls,Q,qName,get playing(){return playing},get vrPaused(){return vrPaused},get ended(){return ended},get mode(){return mode},cams,camera,prompt3d,marks,wrist,stalls,list};",three_name='three_real.js')
INIT='''(()=>{const btn=()=>({pressed:false,value:0});const mkGp=()=>({axes:[0,0,0,0],buttons:[btn(),btn(),btn(),btn(),btn(),btn()]});
 const L={handedness:'left',gamepad:mkGp()},Rr={handedness:'right',gamepad:mkGp()};const ev={};
 window.__S={inputSources:[L,Rr],addEventListener:(n,f)=>{ev[n]=f;},end(){ev.end&&ev.end();},updateRenderState(){},requestReferenceSpace:async()=>({})};
 window.__L=L;window.__R=Rr;navigator.xr={isSessionSupported:async()=>true,requestSession:async()=>window.__S};})()'''
STEP='''async()=>{let T0=performance.now();performance.now=()=>(T0+=16);window.__step=n=>{for(let i=0;i<n;i++)window.__loop(T0,null);};}'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        ctx=await b.new_context(user_agent='Mozilla/5.0 (X11; Linux x86_64; Quest 3) AppleWebKit/537.36 (KHTML, like Gecko) OculusBrowser/35.0 SamsungBrowser/4.0 Chrome/126.0 VR Safari/537.36')
        for env in (sys.argv[1:] or ['town','mercado']):
            pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.add_init_script(INIT)
            route=serve
            await pg.route('**/*',route);await pg.goto('http://example.test/#'+env)
            while not await pg.evaluate('!!window.__mercadoReady'): await pg.wait_for_timeout(100)
            D='window.__dbg'
            print('==',env,'quality:',await pg.evaluate(D+'.qName'),'xr button visible:',await pg.evaluate("!document.getElementById('playXR').hidden"))
            await pg.click('[data-sv="pro"]');await pg.click('#playXR');await pg.wait_for_timeout(300);await pg.evaluate(STEP)
            for i,h in enumerate(['left','right']): await pg.evaluate(f"(()=>{{const c=window.__ctrls[{i}];c.__ev.connected&&c.__ev.connected({{data:{{handedness:'{h}'}}}});}})()")
            print('  mode',await pg.evaluate(D+'.mode'),'playing',await pg.evaluate(D+'.playing'),'hands',await pg.evaluate(D+'.ctrls.map(c=>c.userData.hand)'))
            p0=await pg.evaluate(D+'.player.pos.clone()')
            await pg.evaluate("window.__dbg.camera.getWorldDirection=v=>v.set(0,0,-1);window.__dbg.camera.getWorldPosition=v=>v.set(window.__dbg.player.pos.x,1.6,window.__dbg.player.pos.z);window.__L.gamepad.axes=[0,0,0,-1];window.__step(60);")
            p1=await pg.evaluate(D+'.player.pos.clone()');print('  moved',round(((p1['x']-p0['x'])**2+(p1['z']-p0['z'])**2)**.5,2),'m; vignette op',round(await pg.evaluate(D+'.vig3d.material.opacity'),2))
            await pg.evaluate("window.__L.gamepad.axes=[0,0,0,0];window.__step(5)")
            async def press(h,bi):
                await pg.evaluate(f"window.__{h}.gamepad.buttons[{bi}].pressed=true;window.__step(2);window.__{h}.gamepad.buttons[{bi}].pressed=false;window.__step(2);")
            r=await pg.evaluate("(()=>{const D=window.__dbg;const s=D.stalls.find(q=>!q.photo&&D.list.some(i=>i.type===q.item));D.player.pos.set(s.front.x,0,s.front.z);D.player.fwd={x:-(s.P.elements[8]),z:-(s.P.elements[10])};window.__step(10);return {prompt:D.prompt3d.visible,marks:D.marks.length,markVis:D.marks.filter(m=>m.visible).length,wrist:D.wrist.visible};})()");print('  VR assist',r)
            await press('L',4);print('  X -> map panel',await pg.evaluate(D+'.mapPanel.visible'))
            await press('L',4);print('  X -> map hidden',not await pg.evaluate(D+'.mapPanel.visible'))
            await press('L',5);print('  Y -> paused',await pg.evaluate(D+'.vrPaused'),'playing',await pg.evaluate(D+'.playing'))
            await press('L',4);print('  X in pause -> progress (no error)')
            await press('R',4);print('  A -> resume',not await pg.evaluate(D+'.vrPaused'),await pg.evaluate(D+'.playing'))
            await press('R',5);print('  B -> tag attempt ok')
            await pg.evaluate("window.__ctrls[1].__ev.select();window.__step(3)");print('  trigger select ok')
            await press('L',5);await press('R',5);print('  B once -> still paused',await pg.evaluate(D+'.vrPaused'))
            await press('R',5);print('  B twice -> ended',await pg.evaluate(D+'.ended'),'|',(await pg.evaluate("document.getElementById('endT').innerText")))
            await pg.evaluate("window.__S.end()");print('  session end -> mode',await pg.evaluate(D+'.mode'))
            print('  errors',errs[:4]);await pg.close()
        await b.close()
asyncio.run(main())
