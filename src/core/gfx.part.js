/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- original / remastered graphics (development build) ----------------
   Every graphics improvement registers here with an apply(remastered) function, so the whole
   remaster can be switched live from the same viewpoint: G key, ?gfx=original, or the comparison
   bar's G button. Gameplay is untouched either way: only materials, lighting and effects change. */
const __GFX=(()=>{
 const feats=[];let rem=true;
 try{if(new URLSearchParams(location.search).get('gfx')==='original')rem=false;}catch(e){}
 const G={get mode(){return rem?'remastered':'original';},get remastered(){return rem;},
  add(name,apply){feats.push({name,apply});try{apply(rem);}catch(e){console.warn('gfx',name,e);}},
  set(v){rem=!!v;for(const f of feats){try{f.apply(rem);}catch(e){console.warn('gfx',f.name,e);}}WX.envDirty=true;
   if(typeof __CMP!=='undefined'&&__CMP.label)__CMP.label();
   const t=document.getElementById('lookToast');if(typeof __ASSETS._lookToast==='function'){__ASSETS._lookToast(rem?'remastered':'original');}},
  toggle(){G.set(!rem);}};
 addEventListener('keydown',e=>{if(e.code==='KeyG'&&!e.repeat&&!(e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)))G.toggle();});
 return G;})();
window.__gfx=__GFX;
// asset seams: material slots, hybrid looks, HDRI lighting and model slots
__GFX.add('assets',r=>__ASSETS.setRemastered&&__ASSETS.setRemastered(r));
// sun: an HDRI-lit pack moves the sun to match the image; the original keeps the pack's own sun
{const p=__PACKS[Object.keys(__PACKS).find(k=>__PACKS[k].envId===ENV_ID)];const orig=p&&p.look.sky.sunOriginal,now=[...E.sky.sun];
 if(orig)__GFX.add('sun',r=>{sunDir.set(...(r?now:orig)).normalize();if(!E.big)sun.position.copy(sunDir).multiplyScalar(90);});}
// model slots: the procedural parts a model replaced are kept hidden (core/batching.part.js), so the original is exact
__GFX.add('models',r=>{__slotRoot.visible=r;__altRoot.visible=!r&&__altRoot.children.length>0;for(const f of globalThis.__modelFits||[])f(r);});
