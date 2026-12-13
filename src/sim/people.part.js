/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- realistic people (MX-30, Microsoft Rocketbox, MIT) ----------------
   Visual only. Each Char keeps its AI, navigation, collision, random draws and pose bookkeeping, and wears one
   of the rigged people chosen to match its profile (sex, clothing, role). Every role draws from the same
   people, so a realistic face says nothing about who is following you. Hats, aprons, bags and sunglasses are
   kept as gameplay cues. The procedural figure is the fallback and returns in the original look. */
const NOBODY=new THREE.MeshBasicMaterial({visible:false});
const PEOPLE={meta:null,used:new Map(),loading:new Map(),waiting:new Map(),dressed:0,count:0};
const peopleStraw=new THREE.MeshStandardMaterial({color:'#cfb676',roughness:.95}),peopleBand=new THREE.MeshStandardMaterial({color:'#2b1d12',roughness:.9}),
 peopleDark=new THREE.MeshStandardMaterial({color:'#0b0b0d',roughness:.25,metalness:.4});
const PEOPLE_TINTS=['#b3263a','#1f4f8f','#1c1c1e','#e6e1d6','#2f6a3f','#c9902e','#6a3a7a'];
const peopleMats=new Map(),peopleMat=hex=>{let m=peopleMats.get(hex);if(!m)peopleMats.set(hex,m=new THREE.MeshStandardMaterial({color:hex,roughness:.85}));return m;};
const peopleGeo={brim:new THREE.CylinderGeometry(23,23,1.2,24),crown:new THREE.CylinderGeometry(9.5,10.8,10,20),band:new THREE.CylinderGeometry(10.9,10.9,2.4,20,1,true),
 cap:new THREE.SphereGeometry(10.8,18,8,0,TAU,0,Math.PI*.5),peak:new THREE.BoxGeometry(12,1,9),lens:new THREE.BoxGeometry(5.6,3,1),bridge:new THREE.BoxGeometry(2,.6,.8),
 bag:new THREE.BoxGeometry(.26,.26,.11),handle:new THREE.TorusGeometry(.08,.008,6,14,Math.PI)};

/* a vendor's gingham apron painted onto the clothes, placed by each point's position in the bind pose (cm) */
function apronMat(base,p,colour){
  const key=p.id+colour;let m=peopleMats.get(key);if(m)return m;
  m=base.clone();m.onBeforeCompile=s=>{s.uniforms.apronCol={value:new THREE.Color(colour)};s.uniforms.apronHip={value:p.hip};
    s.vertexShader='varying vec3 vApron;\n'+s.vertexShader.replace('#include <skinning_vertex>','vApron=(bindMatrix*vec4(position,1.)).xyz;\n#include <skinning_vertex>');
    s.fragmentShader='varying vec3 vApron;uniform vec3 apronCol;uniform float apronHip;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    {float y=vApron.y-apronHip,x=abs(vApron.x);
     if(vApron.z>1.5&&((y>-34.&&y<9.&&x<17.)||(y>=9.&&y<38.&&x<11.))){float c=mod(floor((vApron.x+100.)/2.6),2.)+mod(floor(vApron.y/2.6),2.);
       diffuseColor.rgb=mix(vec3(.82),apronCol,c*.5)*(y>5.&&y<9.?.6:1.);}}`);};
  m.customProgramCacheKey=()=>'apron';peopleMats.set(key,m);return m;
}
/* which person fits this character; deterministic (no random draws), the least used of those that fit */
function choosePerson(c){
  const o=c.o,d=o.desc||'',sex=o.female?'f':'m';
  let want=o.female?(o.skirt?'skirt':'trousers'):c.role==='police'?'police':/suit/.test(d)?'suit':/polo/.test(d)?'polo':/khaki/.test(d)?'khaki':/guayabera/.test(d)?'shirt':'casual';
  if(c.role==='police'&&o.female)return null;   /* no suitable uniform: procedural officer kept */
  let fit=PEOPLE.meta.people.filter(p=>p.sex===sex&&p.groups.includes(want));
  if(o.old){const older=fit.filter(p=>p.groups.includes('old'));if(older.length)fit=older;}
  if(!fit.length)return null;
  const n=p=>PEOPLE.used.get(p.id)||0,p=fit.reduce((a,b)=>n(b)<n(a)?b:a);PEOPLE.used.set(p.id,n(p)+1);return p;
}
function loadPerson(p){
  let j=PEOPLE.loading.get(p.id);
  if(!j){const base=PEOPLE.base;j=Promise.all([__ASSETS.loadGLTF(base+p.id+'.glb'),new THREE.TextureLoader().loadAsync(base+p.id+'.webp')]).then(([g,tex])=>{
      if(!g)return null;tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
      const mat=new THREE.MeshStandardMaterial({name:'person',map:tex,roughness:.82,alphaTest:.45,side:THREE.DoubleSide});
      g.scene.traverse(m=>{if(m.isSkinnedMesh)m.material=mat;});
      const clips=PEOPLE.clips[p.sex].map(clip=>{const c=clip.clone(),bip=g.scene.getObjectByName('Bip01');
        for(const t of c.tracks)if(t.name==='Bip01.position')for(let i=0;i<t.values.length;i+=3){t.values[i]+=bip.position.x;t.values[i+1]+=bip.position.y;t.values[i+2]+=bip.position.z;}return c;});
      return{scene:g.scene,clips};}).catch(e=>{console.warn('[people] '+p.id+' not loaded: '+(e&&e.message||e));return null;});
    PEOPLE.loading.set(p.id,j);}
  return j;
}
function wearPerson(c,p,tpl){
  const av=PEOPLE.cloneSkinned(tpl.scene),bone={},meshes={};
  av.traverse(o=>{if(o.name.startsWith('Bip01'))bone[o.name]=o;if(o.isSkinnedMesh){meshes[o.name]=o;o.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,90,0),140);o.receiveShadow=true;}});
  const k=(p.sex==='f'?1.72:1.75)/p.height,holder=new THREE.Group();holder.name='person';holder.scale.setScalar(.01*k);holder.add(av);
  const own=c.mesh.material,i=PEOPLE.count++;
  /* ---- accessories, built in the bind pose (model units, cm) and then handed to their bones ---- */
  holder.updateMatrixWorld(true);const extras=[];
  const at=(boneName,geo,mat,x,y,z)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);av.add(m);av.updateMatrixWorld(true);(bone[boneName]||bone.Bip01).attach(m);extras.push(m);return m;};
  const hy=p.headTop,o=c.o;
  if(o.hat==='straw'){at('Bip01_Head',peopleGeo.brim,peopleStraw,0,hy-4.5,1);at('Bip01_Head',peopleGeo.crown,peopleStraw,0,hy+.5,1);at('Bip01_Head',peopleGeo.band,peopleBand,0,hy-3,1);}
  else if(o.hat){const m=peopleMat(PEOPLE_TINTS[(i*5+2)%7]);at('Bip01_Head',peopleGeo.cap,m,0,hy-8,1).scale.set(1,.85,1.12);at('Bip01_Head',peopleGeo.peak,m,0,hy-7.6,p.faceZ+2);}
  if(o.shades){for(const x of[-3.4,3.4])at('Bip01_Head',peopleGeo.lens,peopleDark,x,hy-11.5,p.faceZ+1.2);at('Bip01_Head',peopleGeo.bridge,peopleDark,0,hy-11,p.faceZ+1.3);}
  if(o.apron){const colour=['#3f6fb5','#d0558a','#3d9a5b','#e06a3a','#7a4fb5'][i%5];for(const m of Object.values(meshes))m.material=apronMat(m.material,p,colour);}
  let bag=null;
  if(o.bag){const m=peopleMat(['#c2263a','#e2b62c','#d23a8c','#2a8ac2'][i%4]);bag=new THREE.Group();const b=new THREE.Mesh(peopleGeo.bag,m),h=new THREE.Mesh(peopleGeo.handle,m);h.position.y=.13;bag.add(b,h);c.root.add(bag);}
  c.root.add(holder);
  /* ---- animation ---- */
  const mixer=new THREE.AnimationMixer(av),idle=mixer.clipAction(THREE.AnimationClip.findByName(tpl.clips,'idle')),walk=mixer.clipAction(THREE.AnimationClip.findByName(tpl.clips,'walk'));
  idle.play();walk.play();walk.setEffectiveWeight(0);idle.time=(i*2.37)%idle.getClip().duration;walk.time=(i*.41)%walk.getClip().duration;
  const sx=PEOPLE.meta.clips[p.sex],natural=sx.walkSpeed*(p.hip/sx.hip)*k*c.o.scale;
  const saved=[],qR=new THREE.Quaternion(),qP=new THREE.Quaternion(),qD=new THREE.Quaternion(),ax=new THREE.Vector3(),hand=new THREE.Vector3();
  /* turn a bone about an axis of the character (x: nod and swing, y: turn), whatever the bone's own frame is */
  const turn=(n,x,y,z,angle)=>{const b=bone[n];if(!angle||!b)return;saved.push([b,b.quaternion.clone()]);
    c.root.getWorldQuaternion(qR);b.parent.getWorldQuaternion(qP);ax.set(x,y,z).applyQuaternion(qR).applyQuaternion(qP.invert());
    b.quaternion.premultiply(qD.setFromAxisAngle(ax,angle));b.updateMatrixWorld(true);};
  let w=0,on=true,hipY=null;
  const animate=dt=>{
    if(!on)return;
    for(let j=saved.length-1;j>=0;j--)saved[j][0].quaternion.copy(saved[j][1]);saved.length=0;
    if(hipY!==null){bone.Bip01.position.y=hipY;hipY=null;}
    const s=c.sitting?0:(c.vAct??c.spd),to=clamp((s-.08)/.45,0,1);w+=(to-w)*Math.min(1,dt*8);
    walk.setEffectiveWeight(w);idle.setEffectiveWeight(1-w);walk.timeScale=clamp(s/natural,.35,1.8);   /* stride follows ground speed: no skating */
    mixer.update(dt);
    if(c.sitting){hipY=bone.Bip01.position.y;bone.Bip01.position.y=.52/(.01*k);bone.Bip01.updateMatrixWorld(true);
      for(const L of['L','R']){turn('Bip01_'+L+'_Thigh',1,0,0,-1.5);turn('Bip01_'+L+'_Calf',1,0,0,1.45);turn('Bip01_'+L+'_Forearm',1,0,0,-.9);}}
    if(c.gestT>0){const g=Math.sin(performance.now()/1000*7+c.phase)*.25;turn('Bip01_R_UpperArm',1,0,0,-.6+g);turn('Bip01_R_Forearm',1,0,0,-1-g*.5);
      if(c.gestBoth){turn('Bip01_L_UpperArm',1,0,0,-.5-g);turn('Bip01_L_Forearm',1,0,0,-.9+g*.5);}}
    if(c.phoneT>0){turn('Bip01_L_UpperArm',1,0,0,-.3);turn('Bip01_L_Forearm',1,0,0,-2.1);}
    if(c.umbK>.02){turn('Bip01_R_UpperArm',1,0,0,-.35*c.umbK);turn('Bip01_R_Forearm',1,0,0,-1.5*c.umbK);}
    if(c.k9||c.leash){turn('Bip01_L_UpperArm',1,0,0,-.45);turn('Bip01_L_Forearm',1,0,0,-.5);}
    if(c.state==='browse')turn('Bip01_Neck',1,0,0,.12);
    turn('Bip01_Neck',0,1,0,c.headYaw*.4);turn('Bip01_Head',0,1,0,c.headYaw*.6);turn('Bip01_Head',1,0,0,c.headPitch);
    if(bag&&bone.Bip01_R_Hand){c.root.updateMatrixWorld(true);c.root.worldToLocal(bone.Bip01_R_Hand.getWorldPosition(hand));bag.position.set(hand.x-.04,hand.y-.22,hand.z);}
    const far=__ASSETS.lowRes||c.pdist>8;for(const m of extras)m.visible=c.pdist<30;if(meshes.lod1){meshes.lod0.visible=!far;meshes.lod1.visible=far;meshes.lod0.castShadow=meshes.lod1.castShadow=c.mesh.castShadow;}};
  const pose=c.pose;c.pose=function(dt){pose.call(this,dt);animate(dt);};
  const look=remastered=>{on=remastered;holder.visible=remastered;if(bag)bag.visible=remastered;c.mesh.material=remastered?NOBODY:own;};
  (globalThis.__modelFits||=[]).push(look);look(!/[?&]gfx=original/.test(typeof location==='undefined'?'':location.search));
  animate(.001);c.person={id:p.id,holder};PEOPLE.dressed++;
}
/* every Char, now and later (surveillance teams are created when a run starts) */
function dressChar(c){
  const p=choosePerson(c);if(!p)return;
  const extra=/sniffer dog/.test(c.o.desc||'')?', walking a sniffer dog':'';
  loadPerson(p).then(tpl=>{if(!tpl)return;wearPerson(c,p,tpl);
    const o=c.o;o.desc=p.desc+(o.hat==='straw'?' and palm hat':o.hat?' with a cap':'')+(o.shades?' and sunglasses':'')+(extra||(/sniffer dog/.test(o.desc||'')?', walking a sniffer dog':''));});
}
{const e=E.style==='mx'&&__ASSETS.pack&&__ASSETS.pack.uses&&__ASSETS.pack.uses.characters&&__ASSETS.pack.uses.characters.people;
 const entry=e&&__ASSETS.entry(e.id);
 if(entry&&!/[?&]people=procedural/.test(typeof location==='undefined'?'':location.search)){
  const file=__ASSETS.files(entry).main;PEOPLE.base=file.replace(/[^/]*$/,'');
  const json=u=>fetch(u).then(r=>{if(!r.ok)throw new Error(u+': HTTP '+r.status);return r.json();});
  /* loads in the background: the game starts with procedural figures and swaps each one as its person arrives */
  Promise.all([json(file),json(PEOPLE.base+'clips_f.json'),json(PEOPLE.base+'clips_m.json'),import('three/addons/utils/SkeletonUtils.js')]).then(([meta,f,m,utils])=>{
    PEOPLE.meta=meta;PEOPLE.cloneSkinned=utils.clone;PEOPLE.clips={f:f.map(x=>THREE.AnimationClip.parse(x)),m:m.map(x=>THREE.AnimationClip.parse(x))};
    globalThis.__people=PEOPLE;globalThis.__dress=dressChar;chars.forEach(dressChar);
  }).catch(err=>console.warn('[people] procedural figures kept: '+(err&&err.message||err)));}}
