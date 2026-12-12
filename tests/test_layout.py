import asyncio
import sys
ENVS=sys.argv[1:] or ['mercado','city','woods','suburb','town']
from playwright.async_api import async_playwright
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from harness import serve_factory,TARGET,CHROME
serve=serve_factory("window.__mercadoReady=true;","window.__mercadoReady=true;window.__dbg={stalls,findPath,blocked,cellOf,walkable,E,seats,obstacles,randomPlazaPoint,chars};",three_name='three_real.js')
CHK='''(()=>{const D=window.__dbg,E=D.E,out=[];const free=(x,z)=>{const c=D.cellOf(x,z);return !D.blocked(c[0],c[1]);};
 const reach=(x,z)=>{const p=D.findPath(E.start.x,E.start.z,x,z);const l=p[p.length-1];return Math.hypot(l.x-x,l.z-z)<1.0&&p.length>0;};
 if(!free(E.start.x,E.start.z))out.push('START BLOCKED');
 const ex=E.exitMarker;if(!reach(ex.x,ex.z))out.push('EXIT UNREACHABLE');
 for(const s of D.stalls){for(const sp of s.spots){if(!free(sp.p.x,sp.p.z))out.push('spot blocked '+s.type+' '+sp.p.x.toFixed(1)+','+sp.p.z.toFixed(1));else if(!reach(sp.p.x,sp.p.z))out.push('spot unreachable '+s.type);}
  const f=s.front;if(!D.walkable(f.x,f.z,0))out.push('front not walkable '+s.type+' '+f.x.toFixed(1)+','+f.z.toFixed(1));}
 for(const st of D.seats){if(!free(st.ap.x,st.ap.z))out.push('seat approach blocked '+st.ap.x.toFixed(1)+','+st.ap.z.toFixed(1));}
 for(const e of E.npcExits){if(!reach(e.x,e.z))out.push('npc exit unreachable '+e.x+','+e.z);}
 for(const p of E.patrol){if(!free(p[0],p[1]))out.push('patrol pt blocked '+p);}
 for(const t of E.crowd.talk){if(!free(t[0],t[1]))out.push('talk spot blocked '+t);}
 const X=E.exitPost;if(!free((X.x0+X.x1)/2,(X.z0+X.z1)/2))out.push('exitPost blocked');
 if(E.lookSpot&&!free(E.lookSpot.x,E.lookSpot.z))out.push('lookSpot blocked');
 let fr=0,tot=0;for(let k=0;k<200;k++){const p=D.randomPlazaPoint();tot++;if(reach(p.x,p.z))fr++;}out.push('random reachable '+fr+'/'+tot);
 return out;})()'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=CHROME,args=['--no-sandbox'])
        for env in ENVS:
            pg=await b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
            route=serve
            await pg.route('**/*',route);await pg.goto('http://example.test/#'+env)
            for i in range(300):
                if await pg.evaluate('!!window.__mercadoReady'): break
                await pg.wait_for_timeout(100)
            r=await pg.evaluate(CHK) if await pg.evaluate('!!window.__mercadoReady') else ['NOT READY']
            print('==',env,errs[:3]);[print('  ',x) for x in r];await pg.close()
        await b.close()
asyncio.run(main())
