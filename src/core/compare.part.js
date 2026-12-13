/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- comparison mode (development build) ----------------
   For before/after screenshots from identical viewpoints:
     ?compare               fixed camera presets (from the pack's look.cameras), frozen crowd, fixed weather
     &cam=<name|index>      start at a preset           [ and ] (or the on-screen buttons) step through them
     &wx=<state>            fair, clear, cloudy, overcast, rain, downpour, mist ... (default: fair)
     &hud=0                 hide the HUD                 H toggles it
     &menu=0                hide the start menu (screenshots without starting a run)
     &gfx=original          start with the original graphics    G toggles original / remastered
   Random numbers are seeded in boot.js when ?compare is present, so the crowd, stalls and shopping
   list are the same on every load. The crowd walks for a moment to settle, then freezes. */
const __CMP=(()=>{
 const P=new URLSearchParams(location.search);const on=P.has('compare');
 const cams=((__PACKS[Object.keys(__PACKS).find(k=>__PACKS[k].envId===ENV_ID)]||{}).look||{}).cameras||[];
 let ci=0,settle=1.2,frozen=false,hud=P.get('hud')!=='0';
 const want=P.get('cam');if(want!=null){const n=cams.findIndex(c=>c.name===want);ci=n>=0?n:Math.min(cams.length-1,Math.max(0,+want||0));}
 const C={on,cams,get index(){return ci;},get frozen(){return frozen;}};
 C.tick=dt=>{if(!on)return dt;if(!frozen){settle-=dt;if(settle<=0)frozen=true;}return dt;};
 C.charDt=dt=>on&&frozen?0:dt;
 C.camera=()=>{if(!on||!cams.length)return;const c=cams[ci];player.pos.x=c.pos[0];player.pos.z=c.pos[2];rig.position.x=c.pos[0];rig.position.z=c.pos[2];
  look.yaw=c.yaw;look.pitch=c.pitch||0;};
 C.eye=()=>on&&cams.length&&cams[ci].pos[1]!=null?cams[ci].pos[1]:PH;
 C.go=k=>{if(!cams.length)return;ci=(ci+k+cams.length)%cams.length;label();};
 C.setHud=v=>{hud=v;document.body.classList.toggle('cmp-nohud',!hud);};
 function label(){const el=document.getElementById('cmpLabel');if(el&&cams.length)el.textContent=`${cams[ci].name} · ${WX.state} · ${__GFX.mode}`;}
 C.label=label;
 if(on){
  const st=document.createElement('style');st.textContent='body.cmp-nohud #hud,body.cmp-nohud #touchUI,body.cmp-nohud .toast,body.cmp-nohud #minimap{display:none!important}'+
   '#cmpBar{position:fixed;left:50%;bottom:10px;transform:translateX(-50%);z-index:70;display:flex;gap:6px;align-items:center;background:rgba(15,16,20,.78);color:#fff;font:600 12px system-ui;padding:6px 8px;border-radius:12px}'+
   'body.playing #cmpBar{left:auto;right:10px;transform:none;bottom:calc(max(10px,env(safe-area-inset-bottom)) + 64px)}'+
   '#cmpBar button{background:#2a2e36;color:#ffc93c;border:0;border-radius:8px;padding:7px 10px;font:600 12px system-ui}';
  document.head.appendChild(st);
  const bar=document.createElement('div');bar.id='cmpBar';bar.innerHTML='<button id="cmpPrev">◀</button><span id="cmpLabel"></span><button id="cmpNext">▶</button><button id="cmpGfx">G</button><button id="cmpHud">HUD</button>';
  document.body.appendChild(bar);
  const stop=e=>{e.stopPropagation();e.preventDefault();};
  for(const [id,f] of [['cmpPrev',()=>C.go(-1)],['cmpNext',()=>C.go(1)],['cmpGfx',()=>__GFX.toggle()],['cmpHud',()=>C.setHud(!hud)]]){const b=document.getElementById(id);b.addEventListener('pointerdown',stop);b.addEventListener('click',e=>{stop(e);f();});}
  addEventListener('keydown',e=>{if(e.code==='BracketLeft')C.go(-1);else if(e.code==='BracketRight')C.go(1);else if(e.code==='KeyH')C.setHud(!hud);});
  C.setHud(hud);
  // weather: fixed state, no changes
  const ws=P.get('wx')||'fair';if(WSTATES[ws]){wxSet(ws,true);WX.next=1e9;WX.envDirty=true;wxApply(true);}
  wxMode='fixed';
  if(P.get('menu')==='0'){const m=document.getElementById('menu');if(m)m.style.display='none';}   // clean renders without starting a run
  label();
 }
 return C;})();
window.__compare=__CMP;
__CMP.debug=()=>({state:WX.state,wet:WX.wet,rain:WX.r,cloud:WX.c,puddles:!!(puddles&&puddles.visible),puddleOpacity:puddles?puddles.material.opacity:null,rainVisible:!!(rainFX&&rainFX.visible),fx:!!(window.__fx&&window.__fx.on),gfx:__GFX.mode,
 cobble:M.cobble?{type:M.cobble.type,key:M.cobble.customProgramCacheKey?M.cobble.customProgramCacheKey():null,rough:M.cobble.roughness,ao:!!M.cobble.aoMap}:null,puddleCount:puddles?puddles.count:0});
