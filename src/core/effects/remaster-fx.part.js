/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- remastered effects (development build, all five locations) ----------------
   Toggled with the original look by core/gfx.part.js (G). Everything here is shared, so every
   location gets it; per-location values come from pack.json look.effects.
     particles  per-kind sizes in a point shader: soft steam, fine fountain spray, tiny dust motes;
                nothing is drawn within ~1 m of the eye (the old 0.22 m sprites became screen-filling blobs)
     rain       shorter, thinner, soft-edged and dimmer streaks (finer, translucent rainfall)
     wet        surfaces get wet by orientation: ground and tops darken and gain sheen first, walls a
                little; water collects in joints and cavities (the ORM ambient-occlusion channel) before
                flat stone; puddles show rain ripples. Replaces the uniform CPU darkening in the remaster.
     fountain   ripple rings where the water falls, and a streaked, fresnel-lit falling sheet instead of
                a transparent cylinder. */
const __FX=(()=>{
 const P=__PACKS[Object.keys(__PACKS).find(k=>__PACKS[k].envId===ENV_ID)]||{};
 const CFG=Object.assign({rain:{len:.6,width:.75,alpha:.8,col:[.58,.61,.66]},wetDarken:.42,puddleOpacity:.8},(P.look&&P.look.effects)||{});
 const T={value:0},WET={value:0},on={value:0};
 const fx={on:false,cfg:CFG};
 /* ---- particles ---- */
 const kind=new Float32Array(PN);for(let i=0;i<PN;i++)kind[i]=pMeta[i]?pMeta[i].k:3;
 pGeo.setAttribute('kind',new THREE.BufferAttribute(kind,1));
 const pOrig=pts.material,pScale={value:400};
 const pRem=new THREE.ShaderMaterial({uniforms:{map:{value:dotTex},scale:pScale},transparent:true,depthWrite:false,
  vertexShader:`attribute float kind;uniform float scale;varying float vA;varying float vK;
  void main(){vec4 mv=modelViewMatrix*vec4(position,1.);float d=max(.01,-mv.z);
   float s=kind<.5?.34:(kind<2.5?.05:.02);float a=kind<.5?.14:(kind<2.5?.55:.3);
   a*=smoothstep(.9,2.6,d);vA=a;vK=kind;gl_PointSize=min(s*scale/d,kind<.5?42.:5.);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform sampler2D map;varying float vA;varying float vK;
  void main(){float t=texture2D(map,gl_PointCoord).a;vec3 c=vK<.5?vec3(.93):(vK<2.5?vec3(.86,.94,1.):vec3(1.,.95,.86));gl_FragColor=vec4(c,t*vA);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`});
 const _sz=new THREE.Vector2();
 /* ---- wet surfaces (one shader patch, driven by a shared uniform) ---- */
 const skip=new Set([M.glass,M.water,M.glow,M.led,M.sheet,charMat].filter(Boolean));
 const WETCHUNK=`#include <normal_fragment_maps>
 { vec3 upV=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);float up=smoothstep(.5,.95,dot(normal,upV));
   float cav=0.;
   #ifdef USE_AOMAP
   cav=1.-texture2D(aoMap,vAoMapUv).r;
   #endif
   float wv=wetK*(.3+.7*up);float pud=wetK*up*smoothstep(.55,.9,wetK*.7+cav*1.6);
   diffuseColor.rgb*=1.-wetDark*wv-.2*pud;
   roughnessFactor=mix(roughnessFactor,mix(.2,.05,pud),clamp(wv*.9+pud,0.,1.)); }`;
 const patched=new WeakSet();
 function patchWet(m){if(!m||patched.has(m)||!m.isMeshStandardMaterial||skip.has(m)||m.transparent)return;patched.add(m);
  const prev=m.onBeforeCompile,prevKey=m.customProgramCacheKey;
  m.onBeforeCompile=(sh,r)=>{if(prev)prev.call(m,sh,r);sh.uniforms.wetK=WET;sh.uniforms.wetDark={value:CFG.wetDarken};
   sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float wetK;uniform float wetDark;').replace('#include <normal_fragment_maps>',WETCHUNK);};
  m.customProgramCacheKey=()=>(prevKey?prevKey.call(m):'')+'|wet1';m.needsUpdate=true;}
 function patchAll(){const seen=new Set();scene.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh)for(const m of [].concat(o.material))if(m&&!seen.has(m)){seen.add(m);patchWet(m);}});}
 /* ---- puddle ripples ---- */
 if(puddles){const pm=puddles.material;pm.onBeforeCompile=sh=>{sh.uniforms.time=T;sh.uniforms.rip=on;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vPU;').replace('#include <uv_vertex>','#include <uv_vertex>\nvPU=uv;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float time;uniform float rip;varying vec2 vPU;')
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   if(rip>.5){vec2 g=vec2(0.);for(int k=0;k<5;k++){float fk=float(k);vec2 c=fract(vec2(sin(fk*12.9+floor(time*.9+fk*.37)*7.1),cos(fk*7.7+floor(time*.9+fk*.37)*3.3))*43.7)*.7+.15;
     float ph=fract(time*.9+fk*.37);vec2 dv=vPU-c;float d=length(dv);float w=sin((d-ph*.35)*60.)*exp(-abs(d-ph*.35)*40.)*(1.-ph);g+=normalize(dv+1e-4)*w;}
    normal=normalize(normal+(viewMatrix*vec4(g.x,0.,g.y,0.)).xyz*.35);}`);};
  pm.customProgramCacheKey=()=>'puddle-ripple1';pm.needsUpdate=true;}
 /* ---- fountain: ripple rings + falling sheet ---- */
 const sheetMeshes=[];scene.traverse(o=>{if(o.isMesh&&o.material===M.sheet)sheetMeshes.push(o);});const sheetMesh=sheetMeshes[0]||null;
 const ringC={value:new THREE.Vector2(0,0)},ringR={value:1.12},ringOn={value:0};
 if(M.water){const wm=M.water,prev=wm.onBeforeCompile;wm.onBeforeCompile=(sh,r)=>{if(prev)prev.call(wm,sh,r);sh.uniforms.time=T;sh.uniforms.ringC=ringC;sh.uniforms.ringR=ringR;sh.uniforms.ringOn=ringOn;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWPW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWPW=(modelMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float time;uniform vec2 ringC;uniform float ringR;uniform float ringOn;varying vec3 vWPW;')
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
   if(ringOn>.5){vec2 dv=vWPW.xz-ringC;float d=length(dv);float e=exp(-max(0.,d-ringR)*1.4)*smoothstep(ringR-.25,ringR,d);
    float w=cos(d*26.-time*6.5)*e+.5*cos(d*41.-time*9.)*e;vec2 g=normalize(dv+1e-4)*w*.5;normal=normalize(normal+(viewMatrix*vec4(g.x,0.,g.y,0.)).xyz);}`);};
  wm.customProgramCacheKey=()=>'water-ring1';wm.needsUpdate=true;}
 const sheetRem=sheetMesh?new THREE.ShaderMaterial({uniforms:{time:T},transparent:true,depthWrite:false,side:THREE.DoubleSide,
  vertexShader:`varying vec2 vU;varying float vF;void main(){vU=uv;vec4 mv=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);vF=1.-abs(dot(n,normalize(-mv.xyz)));gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform float time;varying vec2 vU;varying float vF;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){float s=n(vec2(vU.x*70.,vU.y*2.5+time*3.2))*.6+n(vec2(vU.x*150.,vU.y*5.+time*4.7))*.4;
   float a=(.1+.42*smoothstep(.35,.85,s))*(.45+.55*pow(vF,1.4))*smoothstep(0.,.08,vU.y);
   gl_FragColor=vec4(mix(vec3(.72,.84,.9),vec3(1.),s*.6),a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}):null;
 /* ---- apply / frame ---- */
 fx.apply=r=>{fx.on=r;on.value=r?1:0;
  pts.material=r?pRem:pOrig;
  if(rainFX){const u=rainFX.material.uniforms;u.lenK.value=r?CFG.rain.len:1;u.widK.value=r?CFG.rain.width:1;u.alphaK.value=r?CFG.rain.alpha:1;u.soft.value=r?1:0;
   if(r)u.col.value.setRGB(...CFG.rain.col);else u.col.value.setRGB(.62,.66,.72);}
  if(r)patchAll();
  if(wetMats)for(const[m,r0,c0]of wetMats){m.roughness=r0;m.color.copy(c0);}   // the remaster does wetness in the shader
  WX.lastWet=-1;
  if(puddles)puddles.userData.opK=r?CFG.puddleOpacity/.92:1;
  ringOn.value=r&&E.fountain?1:0;for(const s of sheetMeshes)s.material=r?sheetRem:M.sheet;};
 fx.frame=(t)=>{T.value=t;if(globalThis.__ftn)ringR.value=globalThis.__ftn.ring;WET.value=fx.on?WX.wet:0;
  if(fx.on){renderer.getDrawingBufferSize(_sz);pScale.value=_sz.y/2;}};
 fx.patchAll=patchAll;
 return fx;})();
window.__fx=__FX;
__GFX.add('effects',r=>__FX.apply(r));
