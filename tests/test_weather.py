import asyncio,sys
from playwright.async_api import async_playwright
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from harness import serve_factory,TARGET,CHROME
serve=serve_factory("window.__mercadoReady=true;","window.__mercadoReady=true;window.__dbg={WX,wxUpdate,chars,player,stalls,AMB,get AC(){return AC},list,blobs,puddles,rainFX,grassFX,get playing(){return playing}};",three_name='three_real.js')
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
        for env,wx in [('town','rain'),('mercado','rain'),('suburb','auto'),('woods','clear')]:
            pg=await b.new_page();errs=[];warns=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:warns.append(m.text) if m.type in('warning','error') else None)
            await pg.add_init_script(f"localStorage.setItem('mercadoWx','{wx}')")
            route=serve
            await pg.route('**/*',route);await pg.goto('http://example.test/#'+env)
            while not await pg.evaluate('!!window.__mercadoReady'): await pg.wait_for_timeout(100)
            await pg.click('[data-sv="team"]');await pg.click('#playTouch');await pg.wait_for_timeout(200)
            r=await pg.evaluate('''async()=>{let T0=performance.now();performance.now=()=>(T0+=33);const D=window.__dbg;const L=n=>{for(let i=0;i<n;i++)window.__loop(T0);};
 L(200);const W=D.WX;const out={state:W.state,rain:+W.r.toFixed(2),wet:+W.wet.toFixed(2),grass:!!D.grassFX,puddles:D.puddles?D.puddles.count:null,blobs:D.blobs?D.blobs.count:null,audio:!!D.AC,amb:D.AMB.on};
 const ch=D.chars;out.umbOpen=ch.filter(c=>c.umb&&c.umb.visible).length;out.rainy=ch.filter(c=>c.rainy).length;out.kinds=ch.reduce((m,c)=>{m[c.wk]=(m[c.wk]||0)+1;return m;},{});
 const walkers=ch.filter(c=>c.state==='walk'&&c.vAct!==undefined);out.walkV=walkers.length?+(walkers.reduce((a,c)=>a+c.vAct,0)/walkers.length).toFixed(2):null;out.walkSpd=walkers.length?+(walkers.reduce((a,c)=>a+c.walkSpd,0)/walkers.length).toFixed(2):null;
 // weather change cadence over 30 simulated minutes
 const st=[W.state];let changes=0,last=W.state,times=[],tt=0;for(let i=0;i<1800;i++){D.wxUpdate(1);tt++;if(W.to&&W.t<0.05&&W.state!==last){changes++;times.push(tt);last=W.state;}}out.changes30min=changes;out.changeTimes=times;
 // push through a standing NPC
 const c=ch.find(q=>q.role==='shopper'&&q.state!=='gone'&&!q.sitting);if(c){c.state='talk';c.timer=99;c.path=null;const p=D.player.pos;p.set(c.pos.x-1.2,0,c.pos.z);const x0=p.x;for(let i=0;i<120;i++){p.x+=0.04;L(1);}out.pushedPast=+(p.x-x0).toFixed(2);}
 return out;}''')
            print('==',env,wx,r);print('   errors',errs[:3],'warn',[w for w in warns if 'Unrecognized' not in w][:4]);await pg.close()
        await b.close()
asyncio.run(main())
