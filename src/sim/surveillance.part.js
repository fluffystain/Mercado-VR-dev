/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- surveillance teams ---------------- */
const TEAMS={amateur:{name:'Private investigators',n:[1,2],role:'pi',dMin:2.5,dMax:7,walk:1.3,hurry:2.3,lag:2,glance:'always',radio:0,postMin:4,postMax:10},
 team:{name:'Mid-level team',n:[3,5],role:'opmid',dMin:5,dMax:13,walk:1.2,hurry:1.7,lag:4,glance:'often',radio:1/18,exit:1,postMin:6,postMax:20},
 pro:{name:'Professional team',n:[8,8],role:'oppro',dMin:10,dMax:22,walk:1.15,hurry:1.45,lag:6,glance:'rare',radio:1/50,active:2,exit:1,postMin:9,postMax:24,drone:true,dog:true}};
const SVNOTE={none:'Nobody is following you. Just blend in.',amateur:'One or two private investigators. They stay close, dress wrong for a market and aren\'t subtle.',team:'Three to five operatives. They follow from medium to close range and swap around, and some don\'t quite dress the part.',pro:'A large professional team. They hang well back, dress like locals and hand you off to each other, with a drone overhead and a sniffer dog on your trail.',unknown:'There may be a team on you, or nobody at all. You find out at the end.'};
let svSel='none',svLevel='none',runBegun=false,drone=null,k9=null,droneTagged=false,tagTarget=null;
const team=[],trail=[];let trailT=0,handT=45;
let cctvNow=null,camT=0;
const stats={heat:0,time:0,shouts:0,stops:0,trespass:0,run:0,off:0,cctv:0,watched:0,lostRun:0,lostMax:0};let peeks=0;
function trailPoint(sec){const k=Math.round(sec/.5);return trail[Math.max(0,trail.length-1-k)]||{x:player.pos.x,z:player.pos.z};}
function describe(o){return(o.female?'Woman':'Man')+' in '+(o.desc||'everyday clothes')+(o.bag?', carrying a shopping bag':'');}
function spotAt(minD,maxD){for(let k=0;k<60;k++){const p=randomPlazaPoint(),d=Math.hypot(p.x-player.pos.x,p.z-player.pos.z);if(d>=minD&&d<=maxD)return p;}return randomPlazaPoint();}
function setupTeam(level){svLevel=level;if(level==='none')return;const cfg=TEAMS[level];const n=cfg.n[0]+Math.floor(Math.random()*(cfg.n[1]-cfg.n[0]+1));
 for(let i=0;i<n;i++){const c=new Char('surv',outfit(cfg.role));c.tm=cfg;c.dMin=cfg.dMin*rr(.85,1.2);c.dMax=Math.max(c.dMin+3,cfg.dMax*rr(.85,1.15));c.walkSpd=cfg.walk;
  c.exitPost=!!cfg.exit&&i===n-1;c.active=!c.exitPost&&(cfg.active?i<cfg.active:true);
  const p=level==='amateur'?{x:E.start.x+rr(-1.5,1.5),z:E.start.z+2.5+i*1.2}:c.active?spotAt(c.dMin,c.dMax+4):spotAt(cfg.postMin,cfg.postMax);
  c.place(p.x,p.z,Math.PI);c.state='idle';c.timer=rr(.5,2);c.thinkT=rr(0,1);team.push(c);}
 if(cfg.dog){const h=new Char('surv',outfit('oppro'));h.tm=cfg;h.k9=true;h.active=false;h.walkSpd=1.05;h.o.desc=(h.o.desc||'everyday clothes')+', walking a sniffer dog';h.place(E.start.x+rr(-1,1),E.start.z+3,Math.PI);h.state='idle';h.timer=8;team.push(h);
  const d=makeDog(0x2a1c12,0xa8743a,1.25);d.root.position.set(h.pos.x,0,h.pos.z-1.4);const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));const leash=new THREE.Line(lg,new THREE.LineBasicMaterial({color:0x111111}));leash.frustumCulled=false;scene.add(leash);k9={handler:h,dog:d,leash};}
 if(cfg.drone)drone=makeDrone();
 atlasTex.needsUpdate=true;}
function makeDrone(){const g=new THREE.Group(),dm=new THREE.MeshStandardMaterial({color:0x2a2c30,roughness:.45,metalness:.5});
 g.add(new THREE.Mesh(new THREE.BoxGeometry(.34,.1,.24),dm));for(const a of[Math.PI/4,-Math.PI/4]){const arm=new THREE.Mesh(new THREE.BoxGeometry(.7,.03,.04),dm);arm.rotation.y=a;g.add(arm);}
 const rm=new THREE.MeshBasicMaterial({color:0x999999,transparent:true,opacity:.35,depthWrite:false}),rotors=[];
 for(const[x,z]of[[.25,.25],[-.25,.25],[.25,-.25],[-.25,-.25]]){const r=new THREE.Mesh(new THREE.CylinderGeometry(.15,.15,.006,14),rm);r.position.set(x,.06,z);g.add(r);rotors.push(r);}
 const ledR=new THREE.Mesh(new THREE.SphereGeometry(.035,6,4),new THREE.MeshBasicMaterial({color:0xff2020}));ledR.position.set(-.17,0,.12);const ledG=new THREE.Mesh(new THREE.SphereGeometry(.035,6,4),new THREE.MeshBasicMaterial({color:0x20ff40}));ledG.position.set(.17,0,.12);g.add(ledR,ledG);
 const cm=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),dm);cm.position.y=-.08;g.add(cm);
 const mk=new THREE.Sprite(tagMat);mk.scale.set(.4,.4,1);mk.position.y=.4;mk.visible=false;g.add(mk);
 g.scale.setScalar(1.6);g.position.set(0,24,30);scene.add(g);
 let gain=null;if(AC){try{const osc=AC.createOscillator();osc.type='sawtooth';osc.frequency.value=190;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;gain=AC.createGain();gain.gain.value=0;osc.connect(lp).connect(gain).connect(master);osc.start();}catch(e){}}
 return{g,rotors,ledR,ledG,gain,mk,t:0,sees:false};}
function droneCovered(){const p=player.pos;if(E.covered&&E.covered(p))return true;for(const s of stalls){const f=s.foot;if(p.x>f.x0-.2&&p.x<f.x1+.2&&p.z>f.z0-.2&&p.z<f.z1+.2)return true;}for(const t of TREES)if(Math.abs(p.x-t[0])<t[2]&&Math.abs(p.z-t[1])<t[2]&&Math.hypot(p.x-t[0],p.z-t[1])<t[2])return true;return false;}
function updDrone(dt){const d=drone,g=d.g;d.t+=dt;const a=d.t*.09,tx=player.pos.x+Math.cos(a)*8,tz=player.pos.z+Math.sin(a)*8,ty=21+Math.sin(d.t*.21)*3,k=1-Math.exp(-dt*.35);
 const vx=(tx-g.position.x)*k,vz=(tz-g.position.z)*k;g.position.x+=vx;g.position.z+=vz;g.position.y+=(ty-g.position.y)*k;g.rotation.set(vz*2,d.t*.1,-vx*2);
 for(const r of d.rotors)r.rotation.y+=dt*60;const bl=(d.t%1.2)<.12;d.ledR.visible=bl;d.ledG.visible=(d.t%2.4)<1.2;d.sees=!droneCovered();
 if(d.gain){const dist=g.position.distanceTo(headPos);d.gain.gain.value=audioOn&&playing?clamp(.05*(1-(dist-12)/30),0,.05):0;}}
const _v1=new THREE.Vector3(),_v2=new THREE.Vector3();
function updK9(dt){followDog(k9.handler,k9.dog,k9.leash,dt,true);}
function updPets(dt){for(const p of pets)followDog(p.owner,p.dog,p.leash,dt,false);}
function followDog(h,d,leash,dt,sniff){const r=d.root.position;const vis=h.state!=='gone';d.root.visible=vis;leash.visible=vis;if(!vis)return;
 const tx=h.pos.x+Math.sin(h.yaw)*1.4,tz=h.pos.z+Math.cos(h.yaw)*1.4;r.x+=(tx-r.x)*Math.min(1,dt*3);r.z+=(tz-r.z)*Math.min(1,dt*3);collide(r,.25);constrainWalk(r,.25);
 d.yaw+=clamp(angDiff(d.yaw,h.yaw),-dt*3,dt*3);d.root.rotation.y=d.yaw;d.spd+=(Math.min(4,Math.hypot(r.x-(d.px??r.x),r.z-(d.pz??r.z))/Math.max(dt,1e-3))-d.spd)*Math.min(1,dt*8);d.px=r.x;d.pz=r.z;d.phase+=dt*d.spd*9;const s=Math.sin(d.phase)*.5*Math.min(1,d.spd);d.legs[0].rotation.x=d.legs[3].rotation.x=s;d.legs[1].rotation.x=d.legs[2].rotation.x=-s;
 d.head.rotation.x=sniff?.55+Math.sin(performance.now()/200)*.15:(d.spd>.2?.05:.3);d.tail.rotation.z=Math.sin(performance.now()/150)*.3;
 h.b.hL.getWorldPosition(_v1);d.head.getWorldPosition(_v2);const pa=leash.geometry.attributes.position;pa.setXYZ(0,_v1.x,_v1.y,_v1.z);pa.setXYZ(1,_v2.x,_v2.y-.05,_v2.z);pa.needsUpdate=true;}
function teamUpdate(dt){if(svLevel==='none')return;
 if(svLevel==='pro'){handT-=dt;if(handT<=0){handT=rr(35,55);const act=team.filter(c=>c.active),st=team.filter(c=>!c.active&&!c.k9&&!c.exitPost);if(act.length&&st.length){const a=act.reduce((m,c)=>c.pdist>m.pdist?c:m),b=st.reduce((m,c)=>Math.abs(c.pdist-14)<Math.abs(m.pdist-14)?c:m);a.active=false;a.takePost();b.active=true;b.thinkT=0;}}}
 if(drone)updDrone(dt);if(k9)updK9(dt);
 const any=team.some(c=>c.sees)||(drone&&drone.sees)||(svLevel==='pro'&&!!cctvNow);if(any){stats.watched+=dt;stats.lostRun=0;}else{stats.lostRun+=dt;stats.lostMax=Math.max(stats.lostMax,stats.lostRun);}}
function trackStats(dt){camT-=dt;if(camT<=0){camT=.2;cctvNow=cams.length?cctvSees(player.pos):null;for(const c of cams)if(!c.seen&&Math.hypot(c.x-player.pos.x,c.z-player.pos.z)<18)c.seen=true;}if(cctvNow)stats.cctv+=dt;stats.time+=dt;stats.heat+=maxAw*dt;if(F.trespass)stats.trespass+=dt;if(F.run>0)stats.run+=dt;if(F.off)stats.off+=dt;}
function findTagTarget(){const A=getAim(),ao=A.o.clone?A.o:A.o,ad=A.d;let best=null,bc=-1;
 const test=(x,y,z,rad,maxD,obj)=>{const tx=x-ao.x,ty=y-ao.y,tz=z-ao.z,d=Math.hypot(tx,ty,tz);if(d>maxD||d<.4)return;const cs=(tx*ad.x+ty*ad.y+tz*ad.z)/d;if(cs>Math.cos(clamp(Math.atan(rad/d),.03,.16))&&cs>bc){bc=cs;best=obj;}};
 for(const c of chars){if(c.state==='gone'||!c.root.visible)continue;test(c.pos.x,1.2*c.o.scale,c.pos.z,.45,38,{c});}
 if(k9)test(k9.dog.root.position.x,.5,k9.dog.root.position.z,.4,38,{c:k9.handler});
 if(drone)test(drone.g.position.x,drone.g.position.y,drone.g.position.z,1.4,80,{drone:true});
 return best;}
function tagCount(){return chars.filter(c=>c.tagged).length+(droneTagged?1:0);}
function toggleTag(){if(!playing||svSel==='none')return;const t=findTagTarget();if(!t){toast('Put the dot on someone first.',1400);return;}
 if(t.drone){droneTagged=!droneTagged;drone.mk.visible=droneTagged;toast(droneTagged?'Drone tagged':'Drone untagged',1400);}
 else{const c=t.c;c.tagged=!c.tagged;c.tagMk.visible=c.tagged;toast(c.tagged?'Tagged as possible surveillance':'Tag removed',1400);}
 if(AC)tone(880,AC.currentTime,.12,.08);}
function beginRun(){if(runBegun)return;runBegun=true;_seed=(Math.random()*2147483647)|0;let lv=svSel;if(lv==='unknown'){const o=['none','amateur','team','pro'];lv=o[Math.floor(Math.random()*o.length)];}setupTeam(lv);}
