/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- HUD & minimap ---------------- */
let toastT=0,toastMsg='';
function toast(m,ms=2600){toastMsg=m;const t=$('toast');t.textContent=m;t.style.opacity=1;clearTimeout(toastT);toastT=setTimeout(()=>{t.style.opacity=0;toastMsg='';},ms);}
function hintText(){if(player.caught)return['Being questioned by the '+E.cop.name+'…','bad'];if(player.buying)return['Haggling… stay put','ok'];if(F.trespass)return['You’re behind the counter!','bad'];if(F.run>0)return['Running. Nobody here runs.','bad'];
 if(stareAny)return['You’re staring at someone','bad'];if(F.back)return['Walking backwards looks odd','bad'];if(F.nervous>.2)return['Too much head-turning','bad'];if(F.loiter)return['Standing around. Browse a stall.','bad'];if(F.off)return['You’re off the path','bad'];
 if(police.aw>.55&&police.pdist<9)return['The '+E.cop.name+' is sizing you up. Browse calmly.','bad'];if(watchers)return['People are watching you','bad'];
 const ph=photoTarget();if(ph)return[(isTouch&&mode==='touch'?'Tap TAKE PHOTO':renderer.xr.isPresenting?'Trigger':'Press E')+': photograph '+ITEMS[ph.item][0],'ok'];const s=buyTarget();if(s&&!s.bought)return[(isTouch&&mode==='touch'?'Tap BUY':renderer.xr.isPresenting?'Trigger':'Press E')+': '+ITEMS[s.item][0],'ok'];return['Blending in','ok'];}
const mapC=$('map'),mg=mapC.getContext('2d');
function drawMap(){const W=264,S=4.2;mg.setTransform(1,0,0,1,0,0);mg.clearRect(0,0,W,W);mg.save();mg.beginPath();mg.arc(W/2,W/2,W/2,0,TAU);mg.clip();
 mg.fillStyle=E.mapBg||'#2b2f33';mg.fillRect(0,0,W,W);const ph=Math.atan2(player.fwd.x,-player.fwd.z);
 mg.translate(W/2,W/2);mg.rotate(-ph);mg.scale(S,S);mg.translate(-player.pos.x,-player.pos.z);
 const WK=E.walk,wc=E.mapWalk||'#c9b48e';mg.fillStyle=wc;for(const r of WK.rects||[])mg.fillRect(r[0],r[2],r[1]-r[0],r[3]-r[2]);for(const c of WK.circles||[]){mg.beginPath();mg.arc(c[0],c[1],c[2],0,TAU);mg.fill();}
 if(WK.segs){mg.strokeStyle=wc;mg.lineCap='round';for(const s of WK.segs){mg.lineWidth=s[4]*2;mg.beginPath();mg.moveTo(s[0],s[1]);mg.lineTo(s[2],s[3]);mg.stroke();}}
 if(E.mapExtra)E.mapExtra(mg);
 for(const s of stalls){const f=s.foot,need=list.some(i=>!i.done&&i.type===s.item);mg.fillStyle=s.bought?'#6b6b6b':need?'#ffc93c':'#8a6a4a';mg.fillRect(f.x0,f.z0,f.x1-f.x0,f.z1-f.z0);}
 mg.fillStyle='#5aa6c9';mg.beginPath();mg.arc(0,0,2.4,0,TAU);mg.fill();mg.fillStyle='#4f7a3a';for(const[x,z]of[[-4.6,-11.5],[4.6,-11.5],[-4.6,11.5],[4.6,11.5]]){mg.beginPath();mg.arc(x,z,1.4,0,TAU);mg.fill();}
 const done=list.every(i=>i.done),ex=E.exitMarker.x,ez=E.exitMarker.z;mg.fillStyle=done?'#ffc93c':'rgba(255,201,60,.5)';mg.beginPath();mg.moveTo(ex,ez-2.4);mg.lineTo(ex+2.4,ez);mg.lineTo(ex,ez+2.4);mg.lineTo(ex-2.4,ez);mg.fill();
 for(const c of people){if(c.state==='gone')continue;if(c.role==='police'){mg.fillStyle='#4f8cff';mg.beginPath();mg.arc(c.pos.x,c.pos.z,.9,0,TAU);mg.fill();}else if(c.aw>.35){mg.fillStyle=c.aw>.75?'#ff3b1a':'#ff9a3c';mg.beginPath();mg.arc(c.pos.x,c.pos.z,.7,0,TAU);mg.fill();}}
 for(const c of cams)if(c.seen){mg.fillStyle='rgba(255,60,40,.85)';mg.beginPath();mg.moveTo(c.x,c.z);const a0=Math.PI/2-c.yaw;mg.arc(c.x,c.z,4,a0-.5,a0+.5);mg.closePath();mg.fill();}
 for(const c of chars)if(c.tagged&&c.state!=='gone'){mg.fillStyle='#4fe3ff';mg.fillRect(c.pos.x-.8,c.pos.z-.8,1.6,1.6);}
 mg.restore();mg.fillStyle='#fff';mg.strokeStyle='#000';mg.lineWidth=2;mg.beginPath();mg.moveTo(W/2,W/2-11);mg.lineTo(W/2+8,W/2+9);mg.lineTo(W/2,W/2+4);mg.lineTo(W/2-8,W/2+9);mg.closePath();mg.fill();mg.stroke();
 mg.fillStyle='rgba(255,255,255,.9)';mg.font='bold 18px Oswald, sans-serif';mg.textAlign='center';const nx=-Math.sin(ph)*(W/2-16),ny=-Math.cos(ph)*(W/2-16);mg.fillText('N',W/2+nx,W/2+ny+6);}
let hudAcc=0;
function updateHUD(dt){hudAcc+=dt;if(hudAcc<.1)return;hudAcc=0;
 $('list').innerHTML='<div class="t">SHOPPING LIST</div>'+list.map(i=>`<div class="${i.done?'done':''}">${i.done?'✓':'○'} ${i.es} <span class="en">${i.en}</span></div>`).join('')+(list.every(i=>i.done)?'<div style="color:#ffc93c">→ Head for '+E.exitLabel+'</div>':'')+(svSel!=='none'?'<div style="color:#4fe3ff">◆ Tagged: '+tagCount()+'</div>':'');
 const f=$('heatF');f.style.width=(maxAw*100)+'%';f.style.background=maxAw>.75?'#ff3b1a':maxAw>.4?'#ff8c1a':'#ffc93c';
 $('watchN').textContent=watchers+' watching';$('vig').style.opacity=clamp((maxAw-.35)*1.4,0,.85);
 $('polst').textContent=police.aw>.55?'coming over':police.state==='look'&&police.aw>.3?'searching':'patrolling';
 const[h,c]=hintText(),he=$('hint');he.textContent=h;he.className='hud '+c;
 const ph2=photoTarget(),s=buyTarget(),bb=$('buy'),showB=mode==='touch'&&isTouch&&!player.buying&&(!!ph2||(!!s&&!s.bought));bb.style.display=showB?'block':'none';if(showB)bb.textContent=ph2?'TAKE PHOTO':'BUY '+ITEMS[s.item][0].toUpperCase();
 $('camtag').style.visibility=cctvNow?'visible':'hidden';$('mapbtn').style.display=mode==='touch'?'block':'none';
 tagTarget=svSel!=='none'?findTagTarget():null;$('cross').classList.toggle('hot',!!tagTarget);reticle.material.color.set(tagTarget?0x4fe3ff:0xffc93c);$('tag').style.display=(svSel!=='none'&&mode==='touch'&&isTouch)?'block':'none';$('progbtn').style.display=(mode==='touch'&&peekAllowed())?'block':'none';
 drawMap();if(hud3d.visible)draw3dHud(h,c);}
function draw3dHud(h,c){const g=hudG;g.clearRect(0,0,512,200);g.fillStyle='rgba(0,0,0,.55)';g.fillRect(0,0,512,200);g.fillStyle='#ffc93c';g.fillRect(0,0,5,200);
 g.font='bold 22px Oswald, Arial, sans-serif';g.fillText('LIST',16,30);g.font='19px Rubik, Arial, sans-serif';list.forEach((i,k)=>{g.fillStyle=i.done?'#8be36b':'#fff';g.fillText((i.done?'✓ ':'○ ')+i.es,16,58+k*26);});
 g.fillStyle='#ffc93c';g.font='bold 22px Oswald, Arial, sans-serif';g.fillText('SUSPICION',300,30);g.fillStyle='rgba(255,255,255,.2)';g.fillRect(300,42,196,12);g.fillStyle=maxAw>.75?'#ff3b1a':'#ffc93c';g.fillRect(300,42,196*maxAw,12);
 g.font='17px Rubik, Arial, sans-serif';g.fillStyle='#fff';g.fillText(watchers+' watching',300,80);if(cctvNow){g.fillStyle='#ff5a4a';g.font='bold 17px Oswald, Arial, sans-serif';g.fillText('ON CAMERA',420,80);g.font='17px Rubik, Arial, sans-serif';}if(svSel!=='none'){g.fillStyle='#4fe3ff';g.fillText('Tagged: '+tagCount(),300,104);}
 g.fillStyle=c==='bad'?'#ff8a65':'#ffffff';g.font='bold 20px Rubik, Arial, sans-serif';const t=toastMsg||h;g.fillText(t.length>40?t.slice(0,39)+'…':t,16,180);
 if(mode==='cardboard'){g.fillStyle='rgba(255,255,255,.65)';g.font='15px Rubik, Arial, sans-serif';g.fillText(cbWalk?'tap: stop':'tap: walk / buy',300,120);}hudTex.needsUpdate=true;}
