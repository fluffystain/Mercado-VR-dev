/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- VR assistance: in-world prompts, list markers, wrist list, haptics ---------------- */
function haptic(v,ms,hand='right'){try{const se=renderer.xr.getSession&&renderer.xr.getSession();if(!se)return;for(const src of se.inputSources){if(src.handedness!==hand)continue;const h=src.gamepad&&src.gamepad.hapticActuators&&src.gamepad.hapticActuators[0];if(h&&h.pulse)h.pulse(v,ms);}}catch(e){}}
const prC=document.createElement('canvas');prC.width=512;prC.height=144;const prG=prC.getContext('2d'),prTex=new THREE.CanvasTexture(prC);prTex.colorSpace=THREE.SRGBColorSpace;
const prompt3d=new THREE.Mesh(new THREE.PlaneGeometry(.9,.253),new THREE.MeshBasicMaterial({map:prTex,transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false}));prompt3d.renderOrder=996;prompt3d.visible=false;scene.add(prompt3d);
let prKey='',prevTgt=null;
function drawPrompt(t1,t2,col){const g=prG;g.clearRect(0,0,512,144);g.fillStyle='rgba(10,10,12,.82)';g.beginPath();if(g.roundRect)g.roundRect(0,0,512,144,18);else g.rect(0,0,512,144);g.fill();g.fillStyle=col;g.fillRect(0,0,10,144);
 g.font='bold 40px Oswald, Arial, sans-serif';g.fillStyle='#fff';g.fillText(t1.length>26?t1.slice(0,25)+'…':t1,28,58);
 // trigger icon
 g.fillStyle=col;g.beginPath();g.moveTo(30,86);g.lineTo(58,86);g.quadraticCurveTo(66,112,48,126);g.lineTo(36,126);g.quadraticCurveTo(44,108,30,96);g.closePath();g.fill();
 g.font='25px Rubik, Arial, sans-serif';g.fillStyle=col;g.fillText(t2,76,116);prTex.needsUpdate=true;}
const markC={};function markMat(n,photo){const k=n+(photo?'p':'');if(markC[k])return markC[k];const t=ctex(128,128,(g,w,h)=>{g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.arc(64,66,52,0,TAU);g.fill();g.fillStyle=photo?'#4fe3ff':'#ffc93c';g.beginPath();g.arc(64,62,50,0,TAU);g.fill();
 g.fillStyle='#111';g.font='bold 58px Oswald, Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(String(n),64,66);});return markC[k]=new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true,fog:false});}
const marks=[];
const wrC=document.createElement('canvas');wrC.width=320;wrC.height=230;const wrG=wrC.getContext('2d'),wrTex=new THREE.CanvasTexture(wrC);wrTex.colorSpace=THREE.SRGBColorSpace;
const wrist=new THREE.Mesh(new THREE.PlaneGeometry(.15,.108),new THREE.MeshBasicMaterial({map:wrTex,transparent:true,fog:false,toneMapped:false,depthWrite:false}));wrist.position.set(0,.04,.05);wrist.rotation.x=-1.15;wrist.renderOrder=995;wrist.visible=false;
let wrT=0;function drawWrist(){const g=wrG;g.clearRect(0,0,320,230);g.fillStyle='rgba(10,10,12,.85)';g.fillRect(0,0,320,230);g.fillStyle='#ffc93c';g.fillRect(0,0,320,6);
 g.font='bold 26px Oswald, Arial, sans-serif';g.fillStyle='#ffc93c';g.fillText(E.tasks?'TASKS':'LIST',14,38);g.font='21px Rubik, Arial, sans-serif';
 list.forEach((it,i)=>{g.fillStyle=it.done?'#8be36b':'#fff';const t=(it.done?'✓ ':(i+1)+'. ')+it.es;g.fillText(t.length>24?t.slice(0,23)+'…':t,14,72+i*30);});
 const all=list.every(i=>i.done);g.fillStyle=all?'#ffc93c':'rgba(255,255,255,.6)';g.font='18px Rubik, Arial, sans-serif';g.fillText(all?'→ '+E.exitLabel:'Point + TRIGGER at a stall to buy',14,170);
 g.fillStyle='rgba(255,255,255,.2)';g.fillRect(14,190,292,12);g.fillStyle=maxAw>.75?'#ff3b1a':'#ffc93c';g.fillRect(14,190,292*maxAw,12);g.fillStyle='#fff';g.font='15px Rubik, Arial, sans-serif';g.fillText('suspicion',14,222);wrTex.needsUpdate=true;}
function vrAssist(dt){const xr=renderer.xr.isPresenting,cb=mode==='cardboard';
 if(!(xr||cb)||!playing||ended){prompt3d.visible=false;for(const m of marks)m.visible=false;if(!xr)wrist.visible=false;return;}
 const ph=photoTarget(),s=ph?null:buyTarget(),tgt=ph||(s&&!s.bought?s:null);
 if(tgt!==prevTgt){if(tgt)haptic(.45,50);prevTgt=tgt;}
 camera.getWorldPosition(_v1);
 if(tgt){const busy=player.buying,key=(ph?'p':'b')+tgt.item+busy+mode;
  if(key!==prKey){prKey=key;const nm=ITEMS[tgt.item][0],how=cb?'Tap the screen':'Pull the TRIGGER  (or press A)';
   if(busy)drawPrompt('Buying '+nm+'…','Stay put a moment','#8be36b');else if(ph)drawPrompt('PHOTO: '+nm,how,'#4fe3ff');else drawPrompt('BUY: '+nm,how,'#ffc93c');}
  const tx=ph?tgt.front.x:lerp(tgt.front.x,player.pos.x,.3),tz=ph?tgt.front.z:lerp(tgt.front.z,player.pos.z,.3);
  prompt3d.position.set(tx,ph?2.45:1.95,tz);prompt3d.lookAt(_v1.x,prompt3d.position.y,_v1.z);prompt3d.scale.setScalar(clamp(Math.hypot(_v1.x-tx,_v1.z-tz)/1.7,.55,2.2));prompt3d.visible=true;}
 else{prompt3d.visible=false;prKey='';}
 // numbered markers over the stalls you still need, so you can find them without the phone HUD
 list.forEach((it,i)=>{let m=marks[i];if(!m){const st=stalls.find(q=>q.item===it.type);m=new THREE.Sprite(markMat(i+1,st&&st.photo));m.scale.set(.42,.42,1);m.userData.st=st;marks[i]=m;scene.add(m);}
  const st=m.userData.st;if(!st||it.done||st===tgt){m.visible=false;return;}const d=Math.hypot(st.front.x-player.pos.x,st.front.z-player.pos.z);m.visible=d<40&&d>1.2;
  if(m.visible){m.position.set(st.front.x,(st.photo?2.9:2.7)+Math.sin(performance.now()/500+i)*.06,st.front.z);const sc=clamp(d/9,.35,1.4)*.42;m.scale.set(sc,sc,1);}});
 if(xr){const lg=grips.find(g2=>g2&&g2.userData.hand==='left');if(lg&&wrist.parent!==lg)lg.add(wrist);wrist.visible=!!lg;wrT-=dt;if(wrT<=0&&wrist.visible){wrT=.4;drawWrist();}}}
