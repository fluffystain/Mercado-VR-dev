/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* dog & pigeons */
function makeDog(c1,c2,sc){const m=new THREE.MeshStandardMaterial({color:c1,roughness:.95}),dk=new THREE.MeshStandardMaterial({color:c2,roughness:.95});const root=new THREE.Group();
 const body=new THREE.Mesh(new THREE.CapsuleGeometry(.12,.38,4,10),m);body.rotation.x=Math.PI/2;body.position.y=.45;root.add(body);
 const head=new THREE.Group();head.position.set(0,.6,.3);root.add(head);const hm=new THREE.Mesh(new THREE.SphereGeometry(.1,12,10),m);head.add(hm);const sn=new THREE.Mesh(new THREE.CapsuleGeometry(.045,.08,3,8),dk);sn.rotation.x=Math.PI/2;sn.position.set(0,-.03,.12);head.add(sn);
 for(const s of[-1,1]){const e=new THREE.Mesh(new THREE.ConeGeometry(.035,.09,6),dk);e.position.set(s*.06,.1,-.01);head.add(e);}
 const tail=new THREE.Mesh(new THREE.CapsuleGeometry(.02,.2,3,6),dk);tail.position.set(0,.55,-.33);tail.rotation.x=-.8;root.add(tail);
 const legs=[];for(const[x,z]of[[-.08,.2],[.08,.2],[-.08,-.2],[.08,-.2]]){const pv=new THREE.Group();pv.position.set(x,.36,z);const l=new THREE.Mesh(new THREE.CapsuleGeometry(.035,.26,3,6),m);l.position.y=-.17;pv.add(l);legs.push(pv);root.add(pv);}
 root.scale.setScalar(sc);root.traverse(o=>{if(o.isMesh)o.castShadow=true;});scene.add(root);root.position.set(3,0,6);return{root,head,legs,tail,phase:0,spd:0,yaw:0,path:null,pi:0,timer:2,barkT:0};}
const dog=E.strayDog?makeDog(0x8a6a45,0x4a3424,1):null;
const pets=[];function leashLine(){const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));const l=new THREE.Line(lg,new THREE.LineBasicMaterial({color:0x111111}));l.frustumCulled=false;scene.add(l);return l;}
for(const c of petOwners){c.leash=true;const d=makeDog(pick([0x8a6a45,0x2a2a2a,0xd8c8a8,0x6a3a1a,0xe8e0d0]),pick([0x4a3424,0x1a1a1a,0x8a6a45]),rr(.75,1.1));d.root.position.set(c.pos.x,0,c.pos.z+1);pets.push({owner:c,dog:d,leash:leashLine(),sniff:false});}
function updDog(dt){const d=dog;if(!d)return;d.timer-=dt;if(d.barkT>0)d.barkT-=dt;
 if(d.path){const w=d.path[d.pi];if(!w){d.path=null;d.timer=rr(2,7);}else{const dx=w.x-d.root.position.x,dz=w.z-d.root.position.z,l=Math.hypot(dx,dz);if(l<.3)d.pi++;else{d.spd=.9;d.root.position.x+=dx/l*d.spd*dt;d.root.position.z+=dz/l*d.spd*dt;d.yaw+=clamp(angDiff(d.yaw,Math.atan2(dx,dz)),-dt*4,dt*4);}}}
 else{d.spd=0;if(d.timer<=0){const p=randomPlazaPoint();d.path=findPath(d.root.position.x,d.root.position.z,p.x,p.z);d.pi=0;}}
 d.root.rotation.y=d.yaw;d.phase+=dt*d.spd*9;const s=Math.sin(d.phase)*.5*Math.min(1,d.spd);d.legs[0].rotation.x=d.legs[3].rotation.x=s;d.legs[1].rotation.x=d.legs[2].rotation.x=-s;
 d.head.rotation.x=d.spd?0:.35+Math.sin(performance.now()/300)*.1;d.tail.rotation.z=Math.sin(performance.now()/120)*.4;
 const pd=Math.hypot(player.pos.x-d.root.position.x,player.pos.z-d.root.position.z);
 if(playing&&player.speed>2.2&&pd<6&&d.barkT<=0){d.barkT=3;toast(E.bark+' A dog barks at you for running.',1600);bark();}}
/* Mexican-pilot pigeons: the same simple rig (body pitch, two wings) with a more bird-like coloured mesh: iridescent neck, pale rump, wing bars, tail band,
   orange eye, pink legs and feet. Vertex colours, one material per tone, no extra draw calls beyond the old ones. A rigged GLB (vinish.dev Pigeon) needs skinned LODs: see ROADMAP. */
function pigeonParts(){const C=(g,hex)=>{g=g.index?g.toNonIndexed():g;const c=new THREE.Color(hex),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b;}g.setAttribute('color',new THREE.BufferAttribute(a,3));if(g.attributes.uv)g.deleteAttribute('uv');return g;};
 const S=(r,sx,sy,sz,x,y,z,hex)=>C(new THREE.SphereGeometry(r,10,8).scale(sx,sy,sz).translate(x,y,z),hex);
 const body=mergeGeometries([S(1,.07,.066,.115,0,.092,0,'#7b8591'),S(1,.058,.055,.06,0,.1,.07,'#8a93a0'),S(1,.04,.04,.05,0,.138,.085,'#3f6d63'),S(1,.052,.03,.05,0,.1,-.09,'#d8dbe0'),
  S(.036,1,1,1.05,0,.168,.1,'#7a8490'),S(.007,1,1,1,.028,.173,.118,'#e07a1c'),S(.007,1,1,1,-.028,.173,.118,'#e07a1c'),
  C(new THREE.ConeGeometry(.011,.032,5).rotateX(Math.PI/2).translate(0,.162,.142),'#33302e'),S(.011,1,1,1,0,.172,.13,'#e8e8e8'),
  C(new THREE.BoxGeometry(.055,.008,.1).rotateX(-.25).translate(0,.1,-.15),'#59606b'),C(new THREE.BoxGeometry(.057,.009,.02).rotateX(-.25).translate(0,.093,-.2),'#2a2d33'),
  C(new THREE.CylinderGeometry(.004,.004,.06,4).translate(.022,.03,.02),'#c0627a'),C(new THREE.CylinderGeometry(.004,.004,.06,4).translate(-.022,.03,.02),'#c0627a'),
  C(new THREE.BoxGeometry(.016,.004,.03).translate(.022,.002,.03),'#c0627a'),C(new THREE.BoxGeometry(.016,.004,.03).translate(-.022,.002,.03),'#c0627a')],false);
 const wing=mergeGeometries([C(new THREE.BoxGeometry(.12,.008,.09).translate(.06,0,0),'#6f7883'),C(new THREE.BoxGeometry(.03,.009,.09).translate(.045,0,0),'#2f333a'),C(new THREE.BoxGeometry(.05,.009,.08).translate(.1,0,-.01),'#4b525c')],false);
 return{body,wing};}
const pigeons=[];if(E.birds){const BB=E.birds,duck=BB.kind==='duck';const pm=new THREE.MeshStandardMaterial({color:duck?0x7a5a3a:0x7d8590,roughness:.8});const bg=mergeGeometries([new THREE.SphereGeometry(1,10,8).scale(.075,.07,.12).translate(0,.09,0),new THREE.SphereGeometry(.042,8,6).translate(0,.16,.09),new THREE.ConeGeometry(.012,.03,5).rotateX(Math.PI/2).translate(0,.155,.135),new THREE.BoxGeometry(.06,.01,.09).translate(0,.1,-.14)],false);
 const wg=new THREE.BoxGeometry(.12,.008,.09).translate(.06,0,0);
 const NP=!duck&&E.style==='mx'?pigeonParts():null,pmx=NP?[1,.9,1.1].map(k=>new THREE.MeshStandardMaterial({color:new THREE.Color(k,k,k),vertexColors:true,roughness:.78})):null;
 for(let i=0;i<BB.n;i++){const g=new THREE.Group(),bm=NP?pmx[i%3]:pm;g.add(new THREE.Mesh(NP?NP.body:bg,bm));const wl=new THREE.Mesh(NP?NP.wing:wg,bm),wr=new THREE.Mesh(NP?NP.wing:wg,bm);wl.position.set(.05,.12,0);wr.position.set(-.05,.12,0);wr.rotation.y=Math.PI;g.add(wl,wr);
  const a=R()*TAU,r=rr(BB.r0,BB.r1);g.position.set(BB.x+Math.sin(a)*r,duck?-.02:0,BB.z+Math.cos(a)*r);g.rotation.y=R()*TAU;if(duck){wl.visible=wr.visible=false;}scene.add(g);pigeons.push({g,wl,wr,st:duck?'swim':'ground',t:R()*5,from:new THREE.Vector3(),to:new THREE.Vector3(),ft:0});}}
/* MX-29 modular pigeon (remastered look): named parts, no skeleton. Each LOD level gets the same pivots (head and wings ride the
   body; legs stay on the ground); the procedural bird stays on the group for the original look and as the fallback.
   Animation only reads the AI's state: positions, timers and random draws are exactly as before. */
{const tpl=pigeons.length&&E.style==='mx'&&E.birds.kind!=='duck'&&__ASSETS.hasModelSlots()&&__ASSETS.model('pigeon');
 if(tpl)for(const p of pigeons){const rig=tpl.clone(true),levels=rig.isLOD?rig.levels.map(l=>l.object):[rig];
  p.parts=levels.map(L=>{const o={};for(const n of['body','head','wingL','wingR','spreadL','spreadR','legL','legR'])o[n]=L.getObjectByName(n);
   if(!o.body||!o.head)return null;for(const n of['head','wingL','wingR','spreadL','spreadR'])if(o[n]){o[n].position.sub(o.body.position);o.body.add(o[n]);}
   o.headAt=o.head.position.clone();if(o.spreadL)o.spreadL.visible=false;if(o.spreadR)o.spreadR.visible=false;return o;}).filter(Boolean);
  const old=p.g.children.slice(),fit=r=>{rig.visible=r;old.forEach(m=>m.visible=!r);};p.g.add(rig);p.rig=rig;(globalThis.__modelFits=globalThis.__modelFits||[]).push(fit);fit(!/[?&]gfx=original/.test(typeof location!=='undefined'&&location.search||''));}}
function pigeonPose(p,dt){const now=performance.now(),fly=p.st==='fly',t=fly?Math.min(1,p.ft):0;
 p.walk=Math.max(0,(p.walk||0)-dt);const k=fly?0:p.walk/.6,walking=k>0;p.rig.position.z=-.15*k;   // the AI's shuffle step, walked instead of jumped
 const ph=(1-k)*Math.PI*6,peck=!fly&&!walking&&Math.sin(now/2300+p.t*1.7)<.35?Math.max(0,Math.sin(now/180+p.t*3)):0;
 const airborne=fly&&t>.1&&t<.82,flap=Math.sin(now/45)*(t>.6&&t<.82?.45:1.05)+.12;
 for(const o of p.parts){o.body.rotation.x=fly?(t<.2?-.4:t>.78?-.5:0):peck*.55;
  o.head.rotation.x=fly?.2:peck*.75;o.head.rotation.y=!fly&&!walking&&!peck?Math.sin(now/900+p.t*2.3)*.6:0;
  o.head.position.copy(o.headAt);if(walking)o.head.position.z+=Math.sin(ph*2)*.012;
  o.legL.rotation.x=fly?(airborne?1.2:-.35):walking?Math.sin(ph)*.55:0;o.legR.rotation.x=fly?(airborne?1.2:-.35):walking?-Math.sin(ph)*.55:0;
  o.wingL.visible=o.wingR.visible=!fly;if(o.spreadL){o.spreadL.visible=o.spreadR.visible=fly;o.spreadL.rotation.z=-flap;o.spreadR.rotation.z=flap;}}}
function updPigeons(dt){const BB=E.birds;for(const p of pigeons){p.t-=dt;const dx=p.g.position.x-player.pos.x,dz=p.g.position.z-player.pos.z,pd=Math.hypot(dx,dz);
 if(p.st==='swim'){if(p.t<0){p.t=rr(2,5);p.g.rotation.y+=rr(-1.2,1.2);}if(pd<3)p.g.rotation.y=Math.atan2(dx,dz);const sp=pd<3?.6:.15;p.g.position.x+=Math.sin(p.g.rotation.y)*sp*dt;p.g.position.z+=Math.cos(p.g.rotation.y)*sp*dt;const ox=p.g.position.x-BB.x,oz=p.g.position.z-BB.z,od=Math.hypot(ox,oz);if(od>3){p.g.position.x=BB.x+ox/od*3;p.g.position.z=BB.z+oz/od*3;p.g.rotation.y+=Math.PI*.6;}p.g.children[0].rotation.x=Math.sin(performance.now()/400+p.t)*.08;continue;}
 if(p.st==='ground'){p.g.children[0].rotation.x=Math.max(0,Math.sin(performance.now()/180+p.t*3))*.5;p.wl.rotation.z=p.wr.rotation.z=0;
  if(p.t<0){p.t=rr(1,4);p.g.rotation.y+=rr(-1,1);p.g.position.x+=Math.sin(p.g.rotation.y)*.15;p.g.position.z+=Math.cos(p.g.rotation.y)*.15;p.walk=.6;}
  if((pd<3.5&&player.speed>1.6)||pd<1.2||Math.random()<dt*.01){const a=R()*TAU,r=rr(BB.r0+1,BB.r1+3);p.from.copy(p.g.position);p.to.set(BB.x+Math.sin(a)*r,0,BB.z+Math.cos(a)*r);p.st='fly';p.ft=0;p.g.rotation.y=Math.atan2(p.to.x-p.from.x,p.to.z-p.from.z);}}
 else{p.ft+=dt/2.2;const t=Math.min(1,p.ft);p.g.position.lerpVectors(p.from,p.to,t);p.g.position.y=Math.sin(Math.PI*t)*4;const fl=Math.sin(performance.now()/40)*1.1;p.wl.rotation.z=fl;p.wr.rotation.z=fl;p.g.children[0].rotation.x=0;if(t>=1){p.st='ground';p.t=rr(1,3);}}
 if(p.rig)pigeonPose(p,dt);}}
