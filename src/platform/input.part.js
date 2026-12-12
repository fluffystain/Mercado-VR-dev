/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- input ---------------- */
const isTouch='ontouchstart' in window||navigator.maxTouchPoints>0;
let outfitSel='local',stereo=null,cbWalk=false,startT=0;
const look={yaw:0,pitch:-.03};
const keys={};addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyE')tryBuy();if(e.code==='KeyT')toggleTag();if(e.code==='KeyP')openPeek();if(e.code==='KeyM'){if($('mapov').hidden)openMap();else closeMap();}if(e.code==='Escape'&&playing)pause();});addEventListener('keyup',e=>{keys[e.code]=false;});
const touchEl=$('touch');
touchEl.addEventListener('click',()=>{if(mode==='touch'&&!isTouch&&playing)touchEl.requestPointerLock?.();});
addEventListener('mousemove',e=>{if(document.pointerLockElement===touchEl){look.yaw-=e.movementX*.0025;look.pitch=clamp(look.pitch-e.movementY*.0025,-1.3,1.3);}});
const joy={id:null,ox:0,oy:0,x:0,y:0},lk={id:null,x:0,y:0};let tapStart=0,tapMoved=false;
touchEl.addEventListener('touchstart',e=>{e.preventDefault();if(!playing)return;for(const t of e.changedTouches){
 if(mode==='cardboard'){tapStart=performance.now();tapMoved=false;lk.id=t.identifier;lk.x=t.clientX;lk.y=t.clientY;continue;}
 if(t.clientX<innerWidth*.45&&joy.id===null){joy.id=t.identifier;joy.ox=t.clientX;joy.oy=t.clientY;joy.x=joy.y=0;showJoy(t.clientX,t.clientY,0,0);}
 else if(lk.id===null){lk.id=t.identifier;lk.x=t.clientX;lk.y=t.clientY;}}},{passive:false});
touchEl.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches){
 if(t.identifier===joy.id){let dx=(t.clientX-joy.ox)/60,dy=(t.clientY-joy.oy)/60;const l=Math.hypot(dx,dy);if(l>1){dx/=l;dy/=l;}joy.x=dx;joy.y=dy;showJoy(joy.ox,joy.oy,dx,dy);}
 else if(t.identifier===lk.id){const dx=t.clientX-lk.x,dy=t.clientY-lk.y;if(Math.abs(dx)+Math.abs(dy)>6)tapMoved=true;if(mode!=='cardboard'||!gyroOK){look.yaw-=dx*.0055;look.pitch=clamp(look.pitch-dy*.0045,-1.3,1.3);}lk.x=t.clientX;lk.y=t.clientY;}}},{passive:false});
function endTouch(e){e.preventDefault();for(const t of e.changedTouches){if(t.identifier===joy.id){joy.id=null;joy.x=joy.y=0;$('joyB').style.display=$('joyK').style.display='none';}
 if(t.identifier===lk.id){lk.id=null;if(mode==='cardboard'&&!tapMoved&&performance.now()-tapStart<350)cbTap();}}}
touchEl.addEventListener('touchend',endTouch,{passive:false});touchEl.addEventListener('touchcancel',endTouch,{passive:false});
function showJoy(x,y,dx,dy){const b=$('joyB'),k=$('joyK');b.style.display=k.style.display='block';b.style.left=x+'px';b.style.top=y+'px';k.style.left=(x+dx*60)+'px';k.style.top=(y+dy*60)+'px';}
let devOri=null,gyroOK=false,cbOffset=null;
function onDO(e){if(e.alpha==null)return;devOri=e;gyroOK=true;}
async function enableGyro(){try{if(typeof DeviceOrientationEvent!=='undefined'&&typeof DeviceOrientationEvent.requestPermission==='function'){const r=await DeviceOrientationEvent.requestPermission();if(r!=='granted')return;}}catch(e){}addEventListener('deviceorientation',onDO);}
const zee=new THREE.Vector3(0,0,1),q1=new THREE.Quaternion(-Math.sqrt(.5),0,0,Math.sqrt(.5)),qT=new THREE.Quaternion(),eul=new THREE.Euler(),devQ=new THREE.Quaternion();
function deviceQuat(){const D=THREE.MathUtils.degToRad,so=(screen.orientation&&screen.orientation.angle)||window.orientation||0;eul.set(D(devOri.beta||0),D(devOri.alpha||0),-D(devOri.gamma||0),'YXZ');devQ.setFromEuler(eul);devQ.multiply(q1);devQ.multiply(qT.setFromAxisAngle(zee,-D(so)));return devQ;}
let xrLatch=false;
function xrMove(){const s=renderer.xr.getSession();const mv={x:0,y:0};if(!s)return mv;for(const src of s.inputSources){const gp=src.gamepad;if(!gp||!gp.axes)continue;const ax=gp.axes,x=ax.length>=4?ax[2]:(ax[0]||0),y=ax.length>=4?ax[3]:(ax[1]||0);
 if(src.handedness==='right'){if(Math.abs(x)>.7){if(!xrLatch){xrLatch=true;rig.rotation.y-=Math.sign(x)*Math.PI/6;vrTurnFlash=.5;}}else if(Math.abs(x)<.3)xrLatch=false;}
 else{mv.x=Math.abs(x)>.15?x:0;mv.y=Math.abs(y)>.15?-y:0;}}return mv;}
const ctrls=[],grips=[];
for(let i=0;i<2;i++){const c=renderer.xr.getController(i);ctrls.push(c);c.addEventListener('connected',e=>{c.userData.hand=e.data&&e.data.handedness;if(grips[i])grips[i].userData.hand=c.userData.hand;});c.addEventListener('disconnected',()=>{c.userData.hand=null;});
 c.addEventListener('select',()=>{if(ended){renderer.xr.getSession()?.end();location.reload();}else if(vrPaused)vrResume();else tryBuy();});c.addEventListener('squeeze',()=>{if(!vrPaused)toggleTag();});
 const lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,0,0,-4],3));const ray=new THREE.Line(lg,new THREE.LineBasicMaterial({color:0xffc93c,transparent:true,opacity:.7}));ray.frustumCulled=false;c.add(ray);c.userData.ray=ray;rig.add(c);
 const gr=renderer.xr.getControllerGrip(i);grips[i]=gr;const body=new THREE.Mesh(new THREE.CapsuleGeometry(.022,.09,3,8),new THREE.MeshStandardMaterial({color:0x2a2c30,roughness:.5}));body.rotation.x=Math.PI/2.4;gr.add(body);const ring=new THREE.Mesh(new THREE.TorusGeometry(.045,.008,6,20),new THREE.MeshStandardMaterial({color:0x3a3c40,roughness:.5}));ring.position.set(0,.01,-.06);ring.rotation.x=.4;gr.add(ring);rig.add(gr);}
