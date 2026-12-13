/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- graphics panel and diagnostics (development build) ----------------
   A touch button (◐) opens a panel to compare the graphics without a keyboard:
     Original / Remastered, weather (fixed), sky (HDRI options, reloads), comparison cameras,
     and a diagnostics overlay: frame rate, frame time, draw calls, triangles, quality tier,
     pixel ratio, shadow map, post-processing, graphics mode, sky and model LODs.   ?diag=1 opens it at start.
   Figures come from the browser's own renderer counters; they are a guide, not a device measurement.
   In the Quest headset (immersive VR) DOM panels are not visible: use the flat browser view to inspect. */
const __DEV=(()=>{
 const P=new URLSearchParams(location.search),D={};
 const css=document.createElement('style');css.textContent=
  '#devBtn{position:fixed;z-index:72;right:10px;top:64%;width:44px;height:44px;border-radius:50%;border:2px solid rgba(255,255,255,.7);background:rgba(0,0,0,.55);color:#ffc93c;font:20px system-ui;display:none}'+
  'body.playing #devBtn,body.devmenu #devBtn{display:block}body.xr #devBtn,body.cb #devBtn{display:none!important}'+
  '#devPanel{position:fixed;z-index:73;right:62px;top:50%;transform:translateY(-50%);width:min(290px,76vw);max-height:80vh;overflow:auto;background:rgba(14,15,19,.92);color:#fff;font:600 12px system-ui;border-radius:14px;padding:10px;display:none}'+
  '#devPanel.on{display:block}#devPanel h4{margin:8px 0 5px;font:700 11px system-ui;letter-spacing:.8px;color:#ffc93c;text-transform:uppercase}'+
  '#devPanel .r{display:flex;flex-wrap:wrap;gap:5px}#devPanel button{flex:1 1 auto;min-height:36px;background:#2a2e36;color:#fff;border:0;border-radius:8px;padding:6px 8px;font:600 12px system-ui}'+
  '#devPanel button.sel{background:#ffc93c;color:#111}'+
  '#diag{position:fixed;z-index:71;left:50%;transform:translateX(-50%);top:max(64px,calc(env(safe-area-inset-top) + 58px));background:rgba(0,0,0,.66);color:#d8ffd0;font:11px/1.35 ui-monospace,Menlo,monospace;padding:6px 9px;border-radius:8px;white-space:pre;pointer-events:none;display:none}#diag.on{display:block}';
 document.head.appendChild(css);
 const btn=document.createElement('button');btn.id='devBtn';btn.setAttribute('aria-label','Graphics panel');btn.textContent='◐';
 const pan=document.createElement('div');pan.id='devPanel';const dg=document.createElement('div');dg.id='diag';
 document.body.append(btn,pan,dg);
 const stop=e=>{e.stopPropagation();};
 for(const el of [btn,pan])for(const ev of ['pointerdown','touchstart','mousedown'])el.addEventListener(ev,stop,{passive:true});
 const env=(__ASSETS.pack&&__ASSETS.pack.uses&&__ASSETS.pack.uses.environment)||null,alts=env&&env.alternates?Object.keys(env.alternates):[];
 const cur=P.get('sky')||(P.get('env')==='procedural'?'procedural':'default');
 const reload=(k,v)=>{const u=new URL(location.href);if(v==null)u.searchParams.delete(k);else u.searchParams.set(k,v);location.href=u.toString();};
 function draw(){
  const g=__GFX.remastered,ws=WX.state,b=(l,on,f)=>`<button class="${on?'sel':''}" data-f="${f}">${l}</button>`;
  let h='<h4>Graphics</h4><div class="r">'+b('Original',!g,'g0')+b('Remastered',g,'g1')+'</div>';
  h+='<h4>Weather (held)</h4><div class="r">'+['fair','cloudy','rain','downpour'].filter(s=>WSTATES[s]).map(s=>b(s,ws===s,'w:'+s)).join('')+b('auto',wxMode==='auto','w:auto')+'</div>';
  if(env)h+='<h4>Sky (reloads)</h4><div class="r">'+b(env.slug?env.slug.split('_')[0]:'HDRI',cur==='default','s:default')+alts.map(a=>b(a,cur===a,'s:'+a)).join('')+b('procedural',cur==='procedural','s:procedural')+'</div>';
  h+='<h4>Comparison</h4><div class="r">'+(__CMP.on?b('◀ camera',0,'c:-1')+b('camera ▶',0,'c:1')+b('exit',0,'cx'):b('Comparison mode',0,'c:on'))+'</div>';
  h+='<h4>Diagnostics</h4><div class="r">'+b(D.diag?'Hide stats':'Show stats',D.diag,'d')+'</div>';
  pan.innerHTML=h;}
 pan.addEventListener('click',e=>{const f=e.target&&e.target.dataset&&e.target.dataset.f;if(!f)return;e.stopPropagation();
  if(f==='g0')__GFX.set(false);else if(f==='g1')__GFX.set(true);
  else if(f.startsWith('w:')){const s=f.slice(2);if(s==='auto'){wxMode='auto';}else{wxMode='fixed';wxSet(s,true);WX.next=1e9;WX.envDirty=true;wxApply(true);}}
  else if(f.startsWith('s:')){const s=f.slice(2);if(s==='procedural'){const u=new URL(location.href);u.searchParams.delete('sky');u.searchParams.set('env','procedural');location.href=u;return;}
   const u=new URL(location.href);u.searchParams.delete('env');if(s==='default')u.searchParams.delete('sky');else u.searchParams.set('sky',s);location.href=u;return;}
  else if(f==='c:on')reload('compare','');else if(f==='cx')reload('compare',null);else if(f.startsWith('c:'))__CMP.go(+f.slice(2));
  else if(f==='d')D.setDiag(!D.diag);
  draw();if(__CMP.label)__CMP.label();});
 btn.addEventListener('click',e=>{e.stopPropagation();pan.classList.toggle('on');if(pan.classList.contains('on'))draw();});
 // diagnostics: counters accumulated over half a second (post-processing renders several passes per frame)
 let frames=0,last=performance.now(),acc={calls:0,tris:0},worst=0,prevT=last;
 D.diag=false;
 D.setDiag=v=>{D.diag=v;dg.classList.toggle('on',v);renderer.info.autoReset=!v;if(v)renderer.info.reset();};
 function lods(){const m={};if(typeof __slotRoot!=='undefined')__slotRoot.traverse(x=>{if(x.isLOD){const k=x.name.replace('slot:','')||'?',e=m[k]||(m[k]=[0,0,0,0]);e[0]++;e[1+Math.min(2,x.getCurrentLevel())]++;}});return Object.entries(m).map(([k,e])=>k+' x'+e[0]+' (L0 '+e[1]+', L1 '+e[2]+', L2 '+e[3]+')').join('; ');}
 /* asset readout (optional, ?diag=1): which model slots loaded, LODs in use, fallbacks, people/pigeon upgrades, build commit */
 let build='dev';fetch('build.json',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{if(j&&j.commit)build=j.commit.slice(0,7);}).catch(()=>{});
 function assets(){const A=window.__ASSETS;if(!A)return'';const want=Object.keys((A.pack&&A.pack.uses&&A.pack.uses.models)||{}),have=[...A.models.keys()],miss=want.filter(k=>!have.includes(k));
  const mw=Object.keys((A.pack&&A.pack.uses&&A.pack.uses.materials)||{}),mh=[...A.materialSets.keys()],mm=mw.filter(k=>!mh.includes(k)&&!(A.hybrids&&A.hybrids.has(k))),slots=have.map(k=>{const o=A.slotOptions(k)||{};return k+'='+(o.id||'?');}).join(' ');
  const warns=A.log.filter(l=>l[0]==='warn'||/procedural kept|no model file/.test(l[2])).map(l=>l[1]+': '+l[2].slice(0,40));
  const ppl=typeof chars!=='undefined'?chars.filter(c=>c._ps!==undefined).length+'/'+chars.length:'-',pg=typeof pigeons!=='undefined'&&pigeons.length?(pigeons[0].rig?'MX-29 model':pigeons[0].g.children[0].geometry.attributes.color?'procedural (new mesh)':'procedural (old mesh)')+' x'+pigeons.length:'-';
  return `build ${build}   tier ${A.lowRes?'low (LOD1+2 only)':'full'}\nslots ${slots||'none'}\nmaterials ${mh.join(',')||'none'}${mm.length?'   missing '+mm.join(',')+' (flat colour)':''}\nfallback ${miss.length?miss.join(',')+' (procedural)':'none'}${warns.length?'   warn '+warns.slice(0,2).join(' | '):''}\npeople styled ${ppl}   pigeons ${pg}\nrealistic people ${globalThis.__people?globalThis.__people.dressed+'/'+chars.length:'off'}`;}
 D.sample=()=>{const i=renderer.info.render;acc.calls+=i.calls;acc.tris+=i.triangles;renderer.info.reset();};
 (function tick(t){requestAnimationFrame(tick);if(!D.diag)return;frames++;worst=Math.max(worst,t-prevT);prevT=t;D.sample();
  if(t-last<500)return;const fps=frames*1000/(t-last),n=Math.max(1,frames);
  const sh=renderer.shadowMap.enabled?(sun&&sun.shadow&&sun.shadow.mapSize?sun.shadow.mapSize.x:'on'):'off';
  dg.textContent=`${fps.toFixed(0)} fps   worst ${worst.toFixed(0)} ms\n`+
   `draw calls ${Math.round(acc.calls/n)}   triangles ${(acc.tris/n/1000).toFixed(0)}k\n`+
   `quality ${qName}   pixel ratio ${renderer.getPixelRatio().toFixed(2)}   shadows ${sh}\n`+
   `post ${Q.post?'on':'off'}${Q.bloom?' +bloom':''}${Q.ao?' +AO':''}   look ${__GFX.mode}\n`+
   `sky ${cur}   weather ${WX.state}${wxMode==='auto'?'':' (held)'}`+(lods()?`\nmodels ${lods()}`:'')+'\n'+assets();
  frames=0;last=t;worst=0;acc={calls:0,tris:0};})(performance.now());
 if(P.get('diag')==='1')D.setDiag(true);
 // a first look without starting a run: the panel is also on the start menu in comparison mode
 if(__CMP.on)document.body.classList.add('devmenu');
 return D;})();
window.__dev=__DEV;
