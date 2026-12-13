/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- weather ---------------- */
let frameNo=0;
const sstep=x=>x*x*(3-2*x),rr2=(a,b)=>a+Math.random()*(b-a);
const WSTATES=__LOOK.WSTATES;
const WSEQ=Object.fromEntries(Object.values(__PACKS).map(p=>[p.envId,p.look.weather]));
let wxMode='auto';try{wxMode=localStorage.getItem('mercadoWx')||'auto';}catch(e){}
const WX={state:'fair',from:null,to:null,t:1,dur:50,next:300,c:0,r:0,f:0,w:.3,wet:0,flash:0,thunderT:30,lastWet:-1,envDirty:false};
const SKY0={zen:[...E.sky.zen],hor:[...E.sky.hor],fog:[...E.sky.fog]};
function wxSet(s,instant){const S=WSTATES[s];WX.state=s;if(instant){WX.c=S.c;WX.r=S.r;WX.f=S.f;WX.w=S.w;WX.t=1;WX.wet=S.r>0?.9:0;WX.envDirty=true;}else{WX.from={c:WX.c,r:WX.r,f:WX.f,w:WX.w};WX.to=S;WX.t=0;WX.dur=rr2(45,70);}}
function wxInit(){if(window.__compare&&window.__compare.on){WX.next=1e9;wxApply(true);return;}   // comparison mode keeps its fixed weather
 const seq=WSEQ[ENV_ID]||WSEQ.city;let s;
 if(wxMode==='clear')s=seq.includes('clear')&&ENV_ID!=='woods'?'clear':'fair';else if(wxMode==='rain')s=ENV_ID==='mercado'?'downpour':'rain';
 else{const dry=seq.filter(q=>WSTATES[q].r===0&&q!=='mist'),wetS=seq.filter(q=>WSTATES[q].r>0);s=Math.random()<.2&&wetS.length?wetS[(Math.random()*wetS.length)|0]:dry[(Math.random()*dry.length)|0];}
 wxSet(s,true);WX.next=rr2(300,420);wxApply(true);}
function wxChange(){const seq=WSEQ[ENV_ID]||WSEQ.city,i=seq.indexOf(WX.state);let c=seq.filter(q=>q!==WX.state);
 // favour neighbouring states so changes feel natural (clear -> cloud -> rain)
 const near=c.filter(q=>Math.abs(seq.indexOf(q)-i)<=1);if(near.length&&Math.random()<.7)c=near;const s=c[(Math.random()*c.length)|0];wxSet(s,false);if(playing)toast(WSTATES[s].msg,4500);}
function wxUpdate(dt){if(playing&&wxMode==='auto'){WX.next-=dt;if(WX.next<=0){WX.next=rr2(300,480);wxChange();}}
 if(WX.t<1){WX.t=Math.min(1,WX.t+dt/WX.dur);const k=sstep(WX.t),F=WX.from,T=WX.to;WX.c=lerp(F.c,T.c,k);WX.f=lerp(F.f,T.f,k);WX.w=lerp(F.w,T.w,k);
  const up=T.r>F.r,rk=up?sstep(clamp((WX.t-.4)/.6,0,1)):sstep(clamp(WX.t/.5,0,1));WX.r=lerp(F.r,T.r,rk);if(WX.t>=1||Math.abs(WX.t-.5)<dt/WX.dur)WX.envDirty=true;}
 WX.wet=clamp(WX.wet+(WX.r>.05?dt*WX.r/35:-dt/260),0,1);
 if(WX.r>.85&&playing){WX.thunderT-=dt;if(WX.thunderT<=0){WX.thunderT=rr2(25,70);WX.flash=renderer.xr.isPresenting?.3:1;thunder(rr2(1.2,4.5));}}
 WX.flash=Math.max(0,WX.flash-dt*7);wxApply(false,dt);}
const _wc=new THREE.Color();let wetMats=null;
function wxApply(force,dt=0){const g=sstep(clamp((WX.c-.45)/.55,0,1)),dark=1-.28*WX.r,mist=clamp(WX.f/3,0,1);
 const U=skyMat.uniforms;U.cloud.value=Math.max(E.sky.cloud,WX.c);
 const zt=[.40*dark,.44*dark,.5*dark],ht=[.64*dark,.66*dark,.68*dark];
 U.zen.value.set(lerp(SKY0.zen[0],zt[0],g),lerp(SKY0.zen[1],zt[1],g),lerp(SKY0.zen[2],zt[2],g));
 U.hor.value.set(lerp(SKY0.hor[0],ht[0],Math.max(g,mist)),lerp(SKY0.hor[1],ht[1],Math.max(g,mist)),lerp(SKY0.hor[2],ht[2],Math.max(g,mist)));
 scene.fog.density=E.sky.fogD*(1+WX.f);const fk=Math.min(1,g*.8+mist*.9);scene.fog.color.setRGB(lerp(SKY0.fog[0],.6*dark,fk),lerp(SKY0.fog[1],.62*dark,fk),lerp(SKY0.fog[2],.64*dark,fk));
 if(renderer.getClearColor)renderer.setClearColor(scene.fog.color);
 sun.intensity=E.sky.sunI*(1-.87*sstep(clamp((WX.c-.5)/.45,0,1)))*(1-.5*mist);hemiL.intensity=E.sky.hemi*(1+.4*g)*(globalThis.__lightK?globalThis.__lightK.hemi:1)+WX.flash*1.6;
 if(!wetMats){wetMats=[];const skip=new Set([M.glass,M.water,M.glow,M.led,M.sheet].filter(Boolean));for(const m of Object.values(M))if(m&&m.isMeshStandardMaterial&&!skip.has(m))wetMats.push([m,m.roughness,m.color.clone()]);
  for(const m of (__ASSETS.extraMaterials?__ASSETS.extraMaterials():[]))if(m&&m.isMeshStandardMaterial)wetMats.push([m,m.roughness,m.color.clone()]);}
 if(force||Math.abs(WX.wet-WX.lastWet)>.015){WX.lastWet=WX.wet;const w=WX.wet;if(!(window.__fx&&window.__fx.on))for(const[m,r0,c0]of wetMats){m.roughness=r0*(1-.55*w)+.02*w;m.color.copy(c0).multiplyScalar(1-.22*w);}if(puddles){puddles.visible=w>.15;puddles.material.opacity=sstep(clamp((w-.15)/.7,0,1))*.92*(puddles.userData.opK||1);}}
 if(rainFX){const u=rainFX.material.uniforms;u.rain.value=WX.r;u.wind.value.set(WX.w*1.6,WX.w*.5);rainFX.visible=WX.r>.01;}
 if(grassFX){const u=grassFX.material.uniforms;u.wet.value=WX.wet;u.fogD.value=scene.fog.density;u.fogCol.value.copy(scene.fog.color);u.sunCol.value.copy(sun.color).multiplyScalar(sun.intensity*.24);u.skyCol.value.setRGB(.5,.56,.6).multiplyScalar(hemiL.intensity*1.1);u.wind.value.set(.4+WX.w,.25+WX.w*.6);}
 if(WX.envDirty&&(force||WX.t>=1||!renderer.xr.isPresenting)){WX.envDirty=false;rebuildEnv();}}
let envRT=null;
function rebuildEnv(){{const ht=__ASSETS.envFor&&__ASSETS.envFor(renderer,WX.c);if(ht){scene.environment=ht;return;}}   // asset seam: HDRI lighting in clear and fair weather
 try{const pm=new THREE.PMREMGenerator(renderer);const es=new THREE.Scene();const em=skyMat.clone();em.uniforms.envMode={value:1};em.uniforms.sunDir={value:sunDir};em.uniforms.time={value:0};
 em.uniforms.zen={value:skyMat.uniforms.zen.value.clone()};em.uniforms.hor={value:skyMat.uniforms.hor.value.clone()};em.uniforms.cloud={value:skyMat.uniforms.cloud.value};em.uniforms.gnd={value:skyMat.uniforms.gnd.value};
 const m=new THREE.Mesh(new THREE.SphereGeometry(50,32,16),em);m.frustumCulled=false;es.add(m);const rt=pm.fromScene(es,.03);scene.environment=rt.texture;if(envRT)envRT.dispose();envRT=rt;pm.dispose();m.geometry.dispose();em.dispose();}catch(e){}}
/* rain streaks: one draw call, drops wrap around the viewer */
const RAIN_VS=__LOOK.RAIN_VS;
const RAIN_FS=__LOOK.RAIN_FS;
let rainFX=null,grassFX=null,puddles=null,blobs=null;
function makeRain(){const N={vr:2600,low:2200,medium:4200,high:7000,ultra:9000}[qName]||4200;const seed=new Float32Array(N*16),cor=new Float32Array(N*8),pos=new Float32Array(N*12),idx=new Uint32Array(N*6);
 for(let i=0;i<N;i++){const s=[Math.random(),Math.random(),Math.random(),Math.random()];for(let k=0;k<4;k++){const v=i*4+k;seed.set(s,v*4);cor[v*2]=k&1?1:-1;cor[v*2+1]=k>>1;}idx.set([i*4,i*4+1,i*4+2,i*4+1,i*4+3,i*4+2],i*6);}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('seed',new THREE.BufferAttribute(seed,4));g.setAttribute('cor',new THREE.BufferAttribute(cor,2));g.setIndex(new THREE.BufferAttribute(idx,1));
 const m=new THREE.ShaderMaterial({uniforms:{time:{value:0},cpos:{value:new THREE.Vector3()},rain:{value:0},wind:{value:new THREE.Vector2(.6,.2)},col:{value:new THREE.Color(.62,.66,.72)},lenK:{value:1},widK:{value:1},alphaK:{value:1},soft:{value:0}},vertexShader:RAIN_VS,fragmentShader:RAIN_FS,transparent:true,depthWrite:false,fog:false});
 const me=new THREE.Mesh(g,m);me.frustumCulled=false;me.renderOrder=5;me.visible=false;scene.add(me);return me;}
/* grass: blades wrap around the viewer and read a mask of where grass grows */
const GRASS_VS=__LOOK.GRASS_VS;
const GRASS_FS=__LOOK.GRASS_FS;
function makeGrass(){if(!E.grassAt)return null;const N={vr:2400,low:2200,medium:5000,high:8000,ultra:11000}[qName]||5000,BL=5;
 const b=E.bounds,res=E.big?1:.5,w=Math.ceil((b[1]-b[0])/res),h=Math.ceil((b[3]-b[2])/res),data=new Uint8Array(w*h*4);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=b[0]+(i+.5)*res,z=b[2]+(j+.5)*res;let v=+E.grassAt(x,z)||0;
  if(v){for(const o of ogCands(x,z))if(o.solid&&x>o.x0-.1&&x<o.x1+.1&&z>o.z0-.1&&z<o.z1+.1){v=0;break;}}const k=(j*w+i)*4;data[k]=v>0?235:0;data[k+1]=Math.round(v*255);data[k+3]=255;}
 const mt=new THREE.DataTexture(data,w,h);mt.magFilter=THREE.LinearFilter;mt.minFilter=THREE.LinearFilter;mt.needsUpdate=true;
 const V=N*BL*3,off=new Float32Array(V*3),sdA=new Float32Array(V*4),pos=new Float32Array(V*3);let v=0;
 for(let i=0;i<N;i++){const sx=Math.random(),sz=Math.random(),r=Math.random(),hh=.2+Math.random()*.3;
  for(let k=0;k<BL;k++){const a=Math.random()*Math.PI,ox=(Math.random()-.5)*.28,oz=(Math.random()-.5)*.28,wd=.022+Math.random()*.02,bh=hh*(.55+Math.random()*.55),la=Math.random()*6.28,ln=Math.random()*.12,ca=Math.cos(a),sa=Math.sin(a);
   for(const q of[[ox-ca*wd,0,oz-sa*wd,0],[ox+ca*wd,0,oz+sa*wd,0],[ox+Math.cos(la)*ln,bh,oz+Math.sin(la)*ln,1]]){off.set([q[0],q[1],q[2]],v*3);sdA.set([sx,sz,r,q[3]],v*4);v++;}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('off',new THREE.BufferAttribute(off,3));g.setAttribute('sd',new THREE.BufferAttribute(sdA,4));
 const m=new THREE.ShaderMaterial({uniforms:{cpos:{value:new THREE.Vector3()},time:{value:0},wind:{value:new THREE.Vector2(.5,.3)},mask:{value:mt},mb:{value:new THREE.Vector4(b[0],b[2],1/(b[1]-b[0]),1/(b[3]-b[2]))},
  sunCol:{value:new THREE.Color(.6,.6,.55)},skyCol:{value:new THREE.Color(.5,.55,.6)},fogD:{value:.01},fogCol:{value:new THREE.Color()},wet:{value:0}},vertexShader:GRASS_VS,fragmentShader:GRASS_FS,side:THREE.DoubleSide,fog:false});
 const me=new THREE.Mesh(g,m);me.frustumCulled=false;scene.add(me);return me;}
function makePuddles(){const n=E.big?170:55;const tex=ctex(64,64,(g,w,h)=>{const gr=g.createRadialGradient(32,32,6,32,32,32);gr.addColorStop(0,'#fff');gr.addColorStop(.65,'#bbb');gr.addColorStop(1,'#000');g.fillStyle=gr;g.fillRect(0,0,w,h);});
 const m=new THREE.MeshStandardMaterial({color:0x15181b,roughness:.03,metalness:.1,transparent:true,opacity:0,alphaMap:tex,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,envMapIntensity:1.5});
 const geo=new THREE.CircleGeometry(1,20);geo.rotateX(-Math.PI/2);const im=new THREE.InstancedMesh(geo,m,n);const mx=new THREE.Matrix4(),q=new THREE.Quaternion(),s=new THREE.Vector3(),p=new THREE.Vector3(),up=new THREE.Vector3(0,1,0);let k=0;
 for(let t=0;t<n*8&&k<n;t++){const pt=randomPlazaPoint();if(E.grassAt&&E.grassAt(pt.x,pt.z))continue;if(!walkable(pt.x,pt.z,.7))continue;let bad=false;for(const o of ogCands(pt.x,pt.z))if(pt.x>o.x0-1&&pt.x<o.x1+1&&pt.z>o.z0-1&&pt.z<o.z1+1){bad=true;break;}if(bad)continue;
  q.setFromAxisAngle(up,Math.random()*6.28);s.set(rr2(.5,1.6),1,rr2(.35,.9));p.set(pt.x,.02,pt.z);mx.compose(p,q,s);im.setMatrixAt(k++,mx);}
 im.count=k;im.receiveShadow=true;im.visible=false;scene.add(im);return im;}
/* soft contact shadows under people (they have no real shadows in VR or at distance) */
function makeBlobs(){const tex=ctex(64,64,(g,w,h)=>{const gr=g.createRadialGradient(32,32,2,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.5,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);});
 const m=new THREE.MeshBasicMaterial({color:0x000000,alphaMap:tex,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6});
 const geo=new THREE.PlaneGeometry(.75,.75);geo.rotateX(-Math.PI/2);const im=new THREE.InstancedMesh(geo,m,chars.length+4);im.userData.cap=chars.length+4;im.frustumCulled=false;im.renderOrder=2;scene.add(im);return im;}
const _bm=new THREE.Matrix4(),_bq=new THREE.Quaternion(),_bs=new THREE.Vector3(),_bp=new THREE.Vector3();
function blobUpdate(){if(!blobs)return;let k=0;for(const c of chars){if(c.state==='gone'||!c.root.visible||(c.mesh&&!c.mesh.visible)||c.pdist>40)continue;const sz=c.sitting?1.15:.9+Math.min(.4,(c.vAct||0)*.15);_bs.set(sz,1,sz);_bp.set(c.pos.x,.025,c.pos.z);_bm.compose(_bp,_bq,_bs);blobs.setMatrixAt(k++,_bm);if(k>=blobs.userData.cap)break;}
 blobs.count=k;blobs.instanceMatrix.needsUpdate=true;blobs.material.opacity=.42*(1-.25*(1-sstep(clamp((WX.c-.45)/.55,0,1))));}
/* NPC reactions: umbrellas, hunching, hurrying, getting up from benches, heading home */
const UMB_P={mercado:.5,city:.62,town:.6,woods:.28,suburb:.82};let UMB_G=null;const UMB_M={};
function umbGeo(){if(UMB_G)return UMB_G;const tint=(g,c)=>{g=g.index?g.toNonIndexed():g;const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));return g;};
 const sh=new THREE.CylinderGeometry(.009,.009,.86,5);sh.translate(0,.43,0);const hd=new THREE.CylinderGeometry(.017,.015,.13,6);hd.translate(0,-.03,0);const cn=new THREE.ConeGeometry(.54,.25,10,1,true);cn.translate(0,.765,0);
 const tp=new THREE.CylinderGeometry(.006,.006,.07,4);tp.translate(0,.92,0);UMB_G=mergeGeometries([tint(sh,[.22,.22,.22]),tint(hd,[.12,.1,.08]),tint(cn,[1,1,1]),tint(tp,[.2,.2,.2])],false);return UMB_G;}
function umbMat(){const pal={mercado:['#d81b60','#1e88e5','#fdd835','#43a047','#8e24aa','#f4511e','#222222'],suburb:['clear','clear','clear','clear','#1a237e','#222222'],woods:['#2e7d32','#222222','#1a237e','#6d4c41'],city:['#111111','#111111','#1a237e','#b71c1c','#263238','#4a148c'],town:['#111111','#111111','#1a237e','#b71c1c','#263238','#2e7d32']}[ENV_ID]||['#111111'];
 const c=pal[(Math.random()*pal.length)|0];if(!UMB_M[c])UMB_M[c]=c==='clear'?new THREE.MeshStandardMaterial({color:0xf4f6f8,vertexColors:true,transparent:true,opacity:.36,roughness:.1,side:THREE.DoubleSide,depthWrite:false}):new THREE.MeshStandardMaterial({color:c,vertexColors:true,roughness:.55,side:THREE.DoubleSide});return UMB_M[c];}
function wxKind(c){if(c.role==='police'||c.role==='vendor'||c.jogger)return'fixed';if(c.role==='surv'){if(c.tm===TEAMS.amateur)return'ignore';if(c.tm===TEAMS.team&&Math.random()<.4)return'ignore';}
 return Math.random()<(UMB_P[ENV_ID]??.55)?'umb':'hunch';}
function wxNPC(c,dt){if(c.wk===undefined){c.wk=wxKind(c);c.wthr=rr2(.12,.42);c.umbK=0;}
 c.rainy=WX.r>c.wthr&&(c.wk==='umb'||c.wk==='hunch');
 const want=c.wk==='umb'&&c.rainy&&!c.sitting?1:0;c.umbK+=clamp(want-c.umbK,-dt*2.2,dt*2.2);
 if(c.umbK>.01&&!c.umb){c.umb=new THREE.Mesh(umbGeo(),umbMat());c.umb.rotation.x=1.6;c.b.hR.add(c.umb);}
 if(c.umb){c.umb.visible=c.umbK>.02;if(c.umb.visible){c.umb.scale.set(.2+.8*c.umbK,1,.2+.8*c.umbK);c.umb.castShadow=!!c.mesh.castShadow;}}
 if(c.state==='sit'&&c.rainy&&WX.r>.4&&c.timer>.5)c.timer=rr2(0,.5);}
