/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- remastered lighting (development build) ----------------
   Real-device testing showed near-black shade. The original pipeline crushed shaded areas four times:
   ACES's dark toe, a small hemisphere fill, a contrast-and-vignette grade and hard shadow edges.
   The remaster keeps the directional sun and the fog, and lifts the indirect light:
     - ACES kept (AgX was tried on device-sized renders: it flattened the warm palette into haze),
       with slightly lower exposure so the extra fill does not wash out the sunlit areas
     - more image-based fill; extra for characters (faces, clothing) and foliage, the 'character light'
       games use so gameplay cues stay readable in shade
     - a stronger sky/ground hemisphere fill, softer shadow edges, a gentler grade
   Values per pack in pack.json look.lighting override the defaults below. The original look is restored
   exactly by the G toggle. */
const LIGHT=(()=>{const p=__PACKS[Object.keys(__PACKS).find(k=>__PACKS[k].envId===ENV_ID)]||{};
 const L=Object.assign({tone:'aces',exposure:.95,env:1.3,envChar:1.75,envLeaf:1.6,hemi:1.6,shadowRadius:3,
  grade:{contrast:1.0,saturation:1.1,vignette:.3,lift:.02}},(p.look&&p.look.lighting)||{});
 // tuning in the development build: ?light=exposure:1.05,env:1.2,hemi:1.4,tone:aces,contrast:1.02
 try{const q=new URLSearchParams(location.search).get('light');if(q)for(const kv of q.split(',')){const[k,v]=kv.split(':');
  if(k in L)L[k]=isNaN(+v)?v:+v;else if(k in L.grade)L.grade[k]=+v;}}catch(e){}
 return L;})();
globalThis.__lightK={hemi:1};   // read by wxApply for the hemisphere fill (a global, so earlier fragments can read it safely)
__GFX.add('lighting',r=>{
 const ACES=THREE.ACESFilmicToneMapping,AGX=THREE.AgXToneMapping||ACES;
 const tm=r&&LIGHT.tone==='agx'?AGX:ACES;
 const changed=renderer.toneMapping!==tm;
 renderer.toneMapping=tm;renderer.toneMappingExposure=E.sky.exp*(r?LIGHT.exposure:1);
 globalThis.__lightK.hemi=r?LIGHT.hemi:1;
 const st=isQuest?THREE.PCFShadowMap:(r?THREE.PCFShadowMap:THREE.PCFSoftShadowMap);   // PCF honours radius; PCFSoft does not
 const shadowChanged=renderer.shadowMap.type!==st;renderer.shadowMap.type=st;
 sun.shadow.radius=r?(isQuest?1.5:LIGHT.shadowRadius):1;sun.shadow.blurSamples=r?12:8;
 if(shadowChanged&&sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}
 const seen=new Set();
 scene.traverse(o=>{if(!o.material)return;for(const m of [].concat(o.material)){if(!m||seen.has(m))continue;seen.add(m);
  if('envMapIntensity' in m)m.envMapIntensity=!r?1:m===charMat?LIGHT.envChar:(m===M.leaf?LIGHT.envLeaf:LIGHT.env);
  if(changed||shadowChanged)m.needsUpdate=true;}});
 if(typeof gradePass!=='undefined'&&gradePass){const u=gradePass.uniforms,g=LIGHT.grade;
  const set=(k,v)=>{if(u[k])u[k].value=v;};set('contrast',r?g.contrast:1.05);set('saturation',r?g.saturation:1.12);set('vignette',r?g.vignette:.5);set('lift',r?g.lift:0);}
 if(typeof wxApply==='function')wxApply(true);
});
