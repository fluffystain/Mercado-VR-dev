/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- player ---------------- */
const camFwd=new THREE.Vector3(),headPos=new THREE.Vector3();
function updateView(){if(renderer.xr.isPresenting)return;
 if(mode==='cardboard'&&gyroOK&&devOri){rig.rotation.y=0;const q=deviceQuat();if(!cbOffset){const f=new THREE.Vector3(0,0,-1).applyQuaternion(q);const devYaw=Math.atan2(-f.x,-f.z);cbOffset=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),look.yaw-devYaw);}camera.quaternion.copy(cbOffset).multiply(q);}
 else{rig.rotation.y=look.yaw;camera.rotation.set(look.pitch,0,0);}}
function moveInput(){if(renderer.xr.isPresenting)return xrMove();if(mode==='cardboard')return{x:0,y:cbWalk?.8:0};
 let x=joy.x,y=-joy.y;if(keys.KeyW||keys.ArrowUp)y+=.8;if(keys.KeyS||keys.ArrowDown)y-=.8;if(keys.KeyA||keys.ArrowLeft)x-=.8;if(keys.KeyD||keys.ArrowRight)x+=.8;
 if(keys.ShiftLeft||keys.ShiftRight){const l=Math.hypot(x,y);if(l>0){x/=l;y/=l;}}return{x,y};}
function updatePlayer(dt){
 camera.getWorldDirection(camFwd);let fx=camFwd.x,fz=camFwd.z;const fl=Math.hypot(fx,fz)||1;fx/=fl;fz/=fl;
 const mv=moveInput(),m=Math.min(1,Math.hypot(mv.x,mv.y));const tsp=m<=.8?m/.8*WALK:WALK+(m-.8)/.2*(RUN-WALK);
 let dx=0,dz=0;if(m>.02){const l=Math.hypot(mv.x,mv.y),nx=mv.x/l,ny=mv.y/l;dx=fx*ny-fz*nx;dz=fz*ny+fx*nx;}if(player.caught){dx=dz=0;}
 player.vel.x+=(dx*tsp-player.vel.x)*Math.min(1,dt*7);player.vel.z+=(dz*tsp-player.vel.z)*Math.min(1,dt*7);
 player.pos.x+=player.vel.x*dt;player.pos.z+=player.vel.z*dt;
 for(const c of chars){if(c.state==='gone')continue;const ex=player.pos.x-c.pos.x,ez=player.pos.z-c.pos.z,e2=ex*ex+ez*ez;if(e2<.36&&e2>1e-5){const e=Math.sqrt(e2),o=.6-e,fixed=c.sitting||c.role==='vendor'||c.state==='vend'||c===police&&player.caught;const kp=fixed?1:.3;player.pos.x+=ex/e*o*kp;player.pos.z+=ez/e*o*kp;
  if(!fixed){c.pos.x-=ex/e*o*.7;c.pos.z-=ez/e*o*.7;collide(c.pos,.2);constrainWalk(c.pos,.2);c.bumpT=(c.bumpT||0)+dt;if(c.bumpT>.6&&c.state!=='walk'){c.tyaw=Math.atan2(ex,ez);c.bumpT=0;}}}}
 collide(player.pos,.3);constrainWalk(player.pos,.3);player.speed=Math.hypot(player.vel.x,player.vel.z);ambStep(dt);rig.position.x=player.pos.x;rig.position.z=player.pos.z;
 const yaw=Math.atan2(fx,fz),yr=Math.abs(angDiff(player.lastYaw,yaw))/Math.max(dt,1e-3);player.lastYaw=yaw;player.yawRate+=(yr-player.yawRate)*Math.min(1,dt*1.6);
 if(player.speed<.25)player.still+=dt;else player.still=0;
 if(player.buying){const b=player.buying;b.t+=dt;if(player.speed>.45){player.buying=null;toast('You walked off mid-purchase.');}else if(b.t>2.3)finishBuy(b.s);}
 player.fwd={x:fx,z:fz};
 trailT+=dt;if(trailT>.5){trailT=0;trail.push({x:player.pos.x,z:player.pos.z});if(trail.length>240)trail.shift();}}
function buyTarget(){if(renderer.xr.isPresenting&&ctrls.length){const A=getAim();let pb=null,pc=.962;for(const s of stalls){if(s.photo||s.bought)continue;if(Math.hypot(s.front.x-player.pos.x,s.front.z-player.pos.z)>3.4)continue;const tx=s.front.x-A.o.x,ty=1.0-A.o.y,tz=s.front.z-A.o.z,d=Math.hypot(tx,ty,tz)||1,c=(tx*A.d.x+ty*A.d.y+tz*A.d.z)/d;if(c>pc){pc=c;pb=s;}}if(pb)return pb;}
 let best=null,bd=9;const f=player.fwd;for(const s of stalls){if(s.photo)continue;const dx=s.front.x-player.pos.x,dz=s.front.z-player.pos.z,d=Math.hypot(dx,dz);if(d<2.1&&d<bd&&((dx*f.x+dz*f.z)/(d||1)>.1||d<.9)){best=s;bd=d;}}return best;}
const _ao=new THREE.Vector3(),_ad=new THREE.Vector3(),_aq=new THREE.Quaternion();
function getAim(){if(renderer.xr.isPresenting){const c=ctrls.find(k=>k.userData.hand==='right');if(c){c.getWorldPosition(_ao);c.getWorldQuaternion(_aq);_ad.set(0,0,-1).applyQuaternion(_aq);return{o:_ao,d:_ad};}}camera.getWorldPosition(_ao);camera.getWorldDirection(_ad);return{o:_ao,d:_ad};}
function photoTarget(){const A=getAim();for(const s of stalls){if(!s.photo)continue;const tx=s.front.x-A.o.x,ty=1.45-A.o.y,tz=s.front.z-A.o.z,d=Math.hypot(tx,ty,tz);if(d>14)continue;if((tx*A.d.x+ty*A.d.y+tz*A.d.z)/d>.93)return s;}return null;}
function takePhoto(s){const it=list.find(i=>i.type===s.item&&!i.done);const f=$('flash');f.style.transition='none';f.style.opacity=.9;requestAnimationFrame(()=>{f.style.transition='opacity .35s';f.style.opacity=0;});
 if(AC){const t=AC.currentTime;tone(2400,t,.04,.12,'square');tone(1200,t+.05,.05,.1,'square');}if(it){it.done=true;toast('✓ Photo taken: '+it.es);chime();}else toast('Photo taken.');}
function tryBuy(){if(!playing||player.buying||player.caught)return;const ph=photoTarget();if(ph){takePhoto(ph);return;}const s=buyTarget();if(!s)return;if(s.bought){toast('You already bought here.');return;}startBuy(s);}
function startBuy(s){player.buying={s,t:0};if(s.vendor)s.vendor.say(pick(E.startBuy),true);else toast(s.style==='machine'?'You feed coins into the machine…':s.style==='board'?'You drop a coin in the box and take a map…':'You leave coins in the honesty box…',1600);}
function finishBuy(s){player.buying=null;s.bought=true;player.bags++;const it=list.find(i=>i.type===s.item&&!i.done);if(s.vendor)s.vendor.say(pick(E.thanks),true);
 if(it){it.done=true;toast('✓ Bought '+it.es+' ('+it.en+')');chime();}else toast('Bought '+ITEMS[s.item][0]+'. Not on your list, but it looks natural.');}
function cbTap(){const ph=photoTarget();if(ph){takePhoto(ph);return;}const s=buyTarget();if(s&&!s.bought&&!player.buying){cbWalk=false;startBuy(s);return;}if(svSel!=='none'&&findTagTarget()){toggleTag();return;}cbWalk=!cbWalk;toast(cbWalk?'Walking':'Stopped',700);}
