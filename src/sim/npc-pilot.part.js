/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- realistic shopper pilot (MX-30, Microsoft Rocketbox, MIT) ----------------
   Visual only: ONE ordinary shopper wears a rigged adult with idle and walk clips. The procedural Char keeps
   its AI, navigation, collision, random draws and pose bookkeeping, stays the fallback and returns in the
   original look. Sit, head turn (the watching cue), talking gestures and phone use are layered on top. */
const NOBODY=new THREE.MeshBasicMaterial({visible:false});
function attachPilot(c,gltf){
  const av=gltf.scene,info={walkSpeed:1.012,height:1.822};const bone={};
  av.traverse(o=>{if(o.name.startsWith('Bip01'))bone[o.name]=o;if(o.isMesh){o.frustumCulled=false;o.receiveShadow=true;}if(o.userData.walkSpeed)Object.assign(info,o.userData);});
  const need=['Bip01','Bip01_Neck','Bip01_Head','Bip01_L_Thigh','Bip01_R_Thigh','Bip01_L_Calf','Bip01_R_Calf','Bip01_L_UpperArm','Bip01_R_UpperArm','Bip01_L_Forearm','Bip01_R_Forearm'];
  const clip=n=>THREE.AnimationClip.findByName(gltf.animations,n);
  if(need.some(n=>!bone[n])||!clip('idle')||!clip('walk'))return false;
  const k=1.75/info.height,holder=new THREE.Group();holder.name='pilot';holder.scale.setScalar(.01*k);holder.add(av);c.root.add(holder);
  const mixer=new THREE.AnimationMixer(av),idle=mixer.clipAction(clip('idle')),walk=mixer.clipAction(clip('walk'));idle.play();walk.play();walk.setEffectiveWeight(0);
  const natural=info.walkSpeed*k*c.o.scale,own=c.mesh.material,meshes=[];av.traverse(o=>{if(o.isMesh)meshes.push(o);});
  const saved=[],qR=new THREE.Quaternion(),qP=new THREE.Quaternion(),qD=new THREE.Quaternion(),ax=new THREE.Vector3();
  /* turn a bone about an axis of the character (x: nod and swing, y: turn), whatever the bone's own frame is */
  const turn=(n,x,y,z,angle)=>{if(!angle)return;const b=bone[n];saved.push([b,b.quaternion.clone()]);
    c.root.getWorldQuaternion(qR);b.parent.getWorldQuaternion(qP);ax.set(x,y,z).applyQuaternion(qR).applyQuaternion(qP.invert());
    b.quaternion.premultiply(qD.setFromAxisAngle(ax,angle));b.updateMatrixWorld(true);};
  let w=0,on=true,hipY=null;
  const animate=dt=>{
    if(!on)return;
    for(let i=saved.length-1;i>=0;i--)saved[i][0].quaternion.copy(saved[i][1]);saved.length=0;
    if(hipY!==null){bone.Bip01.position.y=hipY;hipY=null;}
    const s=c.sitting?0:(c.vAct??c.spd),to=clamp((s-.08)/.45,0,1);w+=(to-w)*Math.min(1,dt*8);
    walk.setEffectiveWeight(w);idle.setEffectiveWeight(1-w);walk.timeScale=clamp(s/natural,.35,1.8);   /* stride follows ground speed: no skating */
    mixer.update(dt);holder.updateMatrixWorld(true);
    if(c.sitting){hipY=bone.Bip01.position.y;bone.Bip01.position.y=.52/(.01*k);bone.Bip01.updateMatrixWorld(true);
      for(const L of ['L','R']){turn('Bip01_'+L+'_Thigh',1,0,0,-1.5);turn('Bip01_'+L+'_Calf',1,0,0,1.45);turn('Bip01_'+L+'_Forearm',1,0,0,-.9);}}
    if(c.gestT>0){const g=Math.sin(performance.now()/1000*7+c.phase)*.25;turn('Bip01_R_UpperArm',1,0,0,-.6+g);turn('Bip01_R_Forearm',1,0,0,-1-g*.5);
      if(c.gestBoth){turn('Bip01_L_UpperArm',1,0,0,-.5-g);turn('Bip01_L_Forearm',1,0,0,-.9+g*.5);}}
    if(c.phoneT>0){turn('Bip01_L_UpperArm',1,0,0,-.3);turn('Bip01_L_Forearm',1,0,0,-2.1);}
    if(c.state==='browse')turn('Bip01_Neck',1,0,0,.12);
    turn('Bip01_Neck',0,1,0,c.headYaw*.4);turn('Bip01_Head',0,1,0,c.headYaw*.6);turn('Bip01_Head',1,0,0,c.headPitch);
    for(const m of meshes)m.castShadow=c.mesh.castShadow;};
  const pose=c.pose;c.pose=function(dt){pose.call(this,dt);animate(dt);};
  const look=remastered=>{on=remastered;holder.visible=remastered;c.mesh.material=remastered?NOBODY:own;};
  (globalThis.__modelFits||=[]).push(look);look(!/[?&]gfx=original/.test(typeof location==='undefined'?'':location.search));
  animate(0);c.pilot={holder,mixer,bone,info};return true;
}
{const e=E.style==='mx'&&__ASSETS.pack&&__ASSETS.pack.uses&&__ASSETS.pack.uses.characters&&__ASSETS.pack.uses.characters.shopper;
 if(e&&!/[?&]people=procedural/.test(typeof location==='undefined'?'':location.search)){
  const ok=c=>c.role==='shopper'&&!c.jogger&&!c.o.female&&!c.o.old&&!c.o.hat&&!c.o.bag&&!c.o.skirt;
  const near=(a,b)=>Math.hypot(a.pos.x-E.start.x,a.pos.z-E.start.z)-Math.hypot(b.pos.x-E.start.x,b.pos.z-E.start.z);
  const who=chars.filter(c=>ok(c)&&c.o.sleeves==='long').sort(near)[0]||chars.filter(ok).sort(near)[0];
  const entry=__ASSETS.entry(e.id);
  if(who&&entry)__ASSETS.loadGLTF(__ASSETS.files(entry).main).then(g=>{if(g&&attachPilot(who,g))globalThis.__pilot={id:e.id,char:who};else console.warn('[assets] '+e.id+': pilot not attached, procedural shopper kept');});}}
