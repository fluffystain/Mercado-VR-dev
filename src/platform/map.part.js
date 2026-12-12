/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- full map ---------------- */
const ZC={town:'#b9b2a6',res:'#d8c8a2',rural:'#b8c890',park:'#9cc078',main:'#c9b48e'};
function drawBigMapTo(g,S){const b=E.bounds,Wd=b[1]-b[0],Hd=b[3]-b[2],sc=S/Math.max(Wd,Hd);g.setTransform(1,0,0,1,0,0);g.fillStyle=E.mapBg||'#3a4a32';g.fillRect(0,0,S,S);g.setTransform(sc,0,0,sc,-b[0]*sc,-b[2]*sc);
 const WK=E.walk,zc=(x,z)=>ZC[zoneAt(x,z)]||ZC.main;
 for(const r of WK.rects||[]){g.fillStyle=zc((r[0]+r[1])/2,(r[2]+r[3])/2);g.fillRect(r[0],r[2],r[1]-r[0],r[3]-r[2]);}
 for(const c of WK.circles||[]){g.fillStyle=zc(c[0],c[1]);g.beginPath();g.arc(c[0],c[1],c[2],0,TAU);g.fill();}
 g.lineCap='round';for(const sg of WK.segs||[]){g.strokeStyle=zc((sg[0]+sg[2])/2,(sg[1]+sg[3])/2);g.lineWidth=sg[4]*2;g.beginPath();g.moveTo(sg[0],sg[1]);g.lineTo(sg[2],sg[3]);g.stroke();}
 for(const h of WK.holes||[]){g.fillStyle='#4a86a6';g.beginPath();g.arc(h[0],h[1],h[2],0,TAU);g.fill();}
 if(E.mapExtra)E.mapExtra(g);
 for(const s of stalls){const f=s.foot;g.fillStyle=s.bought?'#777':'#8a6a4a';g.fillRect(f.x0,f.z0,f.x1-f.x0,f.z1-f.z0);}
 for(const c of cams)if(c.seen){g.fillStyle='rgba(230,40,30,.5)';g.beginPath();g.moveTo(c.x,c.z);const a0=Math.PI/2-c.yaw;g.arc(c.x,c.z,Math.min(c.range,16),a0-c.fov/2,a0+c.fov/2);g.closePath();g.fill();}
 const fs=Math.max(1.6,9/sc);g.textAlign='center';g.textBaseline='middle';g.font=`bold ${fs*1.4}px Oswald, Arial, sans-serif`;
 list.forEach((it,i)=>{const st=stalls.find(q=>q.item===it.type);if(!st)return;g.fillStyle=it.done?'#8be36b':'#ffc93c';g.beginPath();g.arc(st.front.x,st.front.z,fs*1.3,0,TAU);g.fill();g.strokeStyle='#000';g.lineWidth=fs*.25;g.stroke();g.fillStyle='#111';g.fillText(String(i+1),st.front.x,st.front.z);});
 const ex=E.exitMarker;g.fillStyle='#ffc93c';g.beginPath();g.moveTo(ex.x,ex.z-fs*2);g.lineTo(ex.x+fs*2,ex.z);g.lineTo(ex.x,ex.z+fs*2);g.lineTo(ex.x-fs*2,ex.z);g.closePath();g.fill();g.stroke();
 for(const c of chars)if(c.tagged&&c.state!=='gone'){g.fillStyle='#4fe3ff';g.fillRect(c.pos.x-fs*.6,c.pos.z-fs*.6,fs*1.2,fs*1.2);}
 const f=player.fwd,px=player.pos.x,pz=player.pos.z;g.fillStyle='#fff';g.beginPath();g.moveTo(px+f.x*fs*2.6,pz+f.z*fs*2.6);g.lineTo(px-f.x*fs*1.4-f.z*fs*1.4,pz-f.z*fs*1.4+f.x*fs*1.4);g.lineTo(px-f.x*fs*1.4+f.z*fs*1.4,pz-f.z*fs*1.4-f.x*fs*1.4);g.closePath();g.fill();g.stroke();
 g.setTransform(1,0,0,1,0,0);}
function openMap(){if(!playing||mode!=='touch')return;playing=false;document.body.classList.remove('playing');for(const id of['progbtn','tag','buy','mapbtn'])$(id).style.display='none';document.exitPointerLock?.();drawBigMapTo($('bigmap').getContext('2d'),900);$('mapov').hidden=false;}
function closeMap(){$('mapov').hidden=true;if(!ended){playing=true;document.body.classList.add('playing');}}
