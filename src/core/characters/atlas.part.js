/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- character atlas ---------------- */
await prog(76,'Dressing the townspeople…');
const ATL=2048,TS=64,TPR=32;
const atlasC=document.createElement('canvas');atlasC.width=atlasC.height=ATL;const ag=atlasC.getContext('2d',{willReadFrequently:true});
const atlasTex=new THREE.CanvasTexture(atlasC);atlasTex.colorSpace=THREE.SRGBColorSpace;atlasTex.magFilter=THREE.LinearFilter;atlasTex.minFilter=THREE.LinearFilter;atlasTex.generateMipmaps=false;atlasTex.anisotropy=ANISO;
const charMat=new THREE.MeshStandardMaterial({map:atlasTex,roughness:.78,metalness:0});
const tiles=new Map();let tileN=0,faceN=0;
function grain(x,y,w,h,amt,weave){const d=ag.getImageData(x,y,w,h),a=d.data;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(j*w+i)*4;let n=(Math.random()-.5)*amt;if(weave)n+=((i+j)%2?-4:4)+((i%4===0)?-5:0);a[k]+=n;a[k+1]+=n;a[k+2]+=n;}ag.putImageData(d,x,y);}
function tile(key,draw,weave=true){if(tiles.has(key))return tiles.get(key);const n=tileN++%(TPR*16),x=(n%TPR)*TS,y=Math.floor(n/TPR)*TS;ag.save();ag.translate(x,y);ag.beginPath();ag.rect(0,0,TS,TS);ag.clip();draw(ag,TS);ag.restore();grain(x,y,TS,TS,weave?10:6,weave);
 const r=[(x+1.5)/ATL,1-(y+TS-1.5)/ATL,(x+TS-1.5)/ATL,1-(y+1.5)/ATL];tiles.set(key,r);return r;}
function faceTile(key,draw){if(tiles.has(key))return tiles.get(key);const n=faceN++%64,x=(n%8)*256,y=1024+Math.floor(n/8)*128;ag.save();ag.translate(x,y);ag.beginPath();ag.rect(0,0,256,128);ag.clip();draw(ag,256,128);ag.restore();grain(x,y,256,128,5,false);
 const r=[(x+1)/ATL,1-(y+127)/ATL,(x+255)/ATL,1-(y+1)/ATL];tiles.set(key,r);return r;}
const T={
 solid:(c,w=true)=>tile('s'+c+w,(g,s)=>{g.fillStyle=c;g.fillRect(0,0,s,s);},w),
 plaid:(a,b)=>tile('p'+a+b,(g,s)=>{g.fillStyle=a;g.fillRect(0,0,s,s);g.globalAlpha=.55;g.fillStyle=b;for(let i=0;i<s;i+=16){g.fillRect(i,0,6,s);g.fillRect(0,i,s,6);}g.globalAlpha=.3;g.fillStyle='#fff';for(let i=10;i<s;i+=16){g.fillRect(i,0,2,s);g.fillRect(0,i,s,2);}g.globalAlpha=1;}),
 gingham:(a,b)=>tile('gi'+a+b,(g,s)=>{g.fillStyle=b;g.fillRect(0,0,s,s);g.globalAlpha=.55;g.fillStyle=a;for(let i=0;i<s;i+=8){g.fillRect(i,0,4,s);g.fillRect(0,i,s,4);}g.globalAlpha=1;for(let i=0;i<s;i+=8)for(let j=0;j<s;j+=8)g.fillRect(i,j,4,4);}),
 hstripes:(a,b)=>tile('hs'+a+b,(g,s)=>{g.fillStyle=a;g.fillRect(0,0,s,s);g.fillStyle=b;for(let y=2;y<s;y+=10)g.fillRect(0,y,s,2);for(let x=0;x<s;x+=4)g.fillRect(x,s-6,2,6);}),
 vstripes:(a,b)=>tile('vs'+a+b,(g,s)=>{g.fillStyle=a;g.fillRect(0,0,s,s);g.fillStyle=b;for(let x=0;x<s;x+=12)g.fillRect(x,0,5,s);}),
 denim:c=>tile('de'+c,(g,s)=>{g.fillStyle=c;g.fillRect(0,0,s,s);g.fillStyle='rgba(255,255,255,.08)';for(let i=-s;i<s;i+=3)for(let k=0;k<s;k++)g.fillRect(i+k,k,1,1);g.fillStyle='rgba(230,180,80,.35)';g.fillRect(31,0,1,s);}),
 huipil:(b,a,c)=>tile('h'+b+a+c,(g,s)=>{g.fillStyle=b;g.fillRect(0,0,s,s);g.fillStyle=a;g.fillRect(0,8,s,4);g.fillRect(0,34,s,4);for(let x=0;x<s;x+=12){g.fillStyle=c;g.fillRect(x+2,18,8,4);g.fillRect(x+4,16,4,8);g.fillStyle=a;g.fillRect(x+4,26,4,4);}g.fillStyle=c;for(let x=0;x<s;x+=8)g.fillRect(x,44,4,2);}),
 floral:(b,f)=>tile('fl'+b+f,(g,s)=>{g.fillStyle=b;g.fillRect(0,0,s,s);for(let k=0;k<22;k++){const x=Math.random()*s,y=Math.random()*s;g.fillStyle=f;for(let p=0;p<5;p++){const a=p/5*TAU;g.beginPath();g.arc(x+Math.cos(a)*2.2,y+Math.sin(a)*2.2,1.6,0,TAU);g.fill();}g.fillStyle='#3d7a2e';g.fillRect(x+3,y+2,2,2);}}),
 guaya:c=>tile('gu'+c,(g,s)=>{g.fillStyle=c;g.fillRect(0,0,s,s);g.fillStyle='rgba(0,0,0,.12)';for(const x of[12,18,44,50])g.fillRect(x,0,2,s);g.fillRect(8,36,16,12);g.fillRect(40,36,16,12);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(30,0,4,s);}),
 tee:(c,p)=>tile('te'+c+p,(g,s)=>{g.fillStyle=c;g.fillRect(0,0,s,s);g.fillStyle=p;g.fillRect(22,14,20,16);g.fillStyle=c;g.fillRect(26,19,12,5);}),
 straw:c=>tile('sw'+c,(g,s)=>{g.fillStyle=c;g.fillRect(0,0,s,s);g.fillStyle='rgba(0,0,0,.13)';for(let y=0;y<s;y+=4)for(let x=(y/4%2)*4;x<s;x+=8)g.fillRect(x,y,4,2);}),
 hivis:()=>tile('hv',(g,s)=>{g.fillStyle='#d8f02a';g.fillRect(0,0,s,s);g.fillStyle='#c0c4c8';g.fillRect(0,20,s,6);g.fillRect(0,40,s,6);}),
 check:(a,b)=>tile('ck'+a+b,(g,s)=>{g.fillStyle=a;g.fillRect(0,0,s,s);g.globalAlpha=.5;g.fillStyle=b;for(let i=0;i<s;i+=8){g.fillRect(i,0,4,s);g.fillRect(0,i,s,4);}g.globalAlpha=1;}),
 knit:c=>tile('kn'+c,(g,s)=>{g.fillStyle=c;g.fillRect(0,0,s,s);g.fillStyle='rgba(0,0,0,.12)';for(let x=0;x<s;x+=8)for(let y=0;y<s;y+=6){g.fillRect(x,y,3,3);g.fillRect(x+4,y+3,3,3);}}),
 camo:()=>tile('cm',(g,s)=>{g.fillStyle='#5a6a3a';g.fillRect(0,0,s,s);for(const c of['#3a4a2a','#7a7a4a','#2a2a1a'])for(let k=0;k<7;k++){g.fillStyle=c;g.beginPath();g.ellipse(Math.random()*s,Math.random()*s,5+Math.random()*8,3+Math.random()*5,Math.random()*3,0,TAU);g.fill();}}),
 bag:(a,b)=>tile('bg'+a+b,(g,s)=>{g.fillStyle=a;g.fillRect(0,0,s,s);g.fillStyle=b;for(let y=0;y<s;y+=12)g.fillRect(0,y,s,6);for(let x=0;x<s;x+=12)g.fillRect(x,0,4,s);})};
function drawFace(o){return(g,W,H)=>{const sk=o.skin,hr=o.hair;g.fillStyle=sk;g.fillRect(0,0,W,H);
 let gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,'rgba(0,0,0,.16)');gr.addColorStop(.5,'rgba(255,240,220,.06)');gr.addColorStop(1,'rgba(0,0,0,.16)');g.fillStyle=gr;g.fillRect(0,0,W,H);
 gr=g.createLinearGradient(0,96,0,H);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.22)');g.fillStyle=gr;g.fillRect(0,96,W,32);
 g.fillStyle='rgba(180,60,40,.07)';g.beginPath();g.ellipse(112,76,9,6,0,0,TAU);g.ellipse(144,76,9,6,0,0,TAU);g.fill();
 g.fillStyle=hr;const nape=o.female?128:92;g.fillRect(0,0,W,24);g.fillRect(0,0,78,nape);g.fillRect(178,0,78,nape);
 g.beginPath();g.moveTo(78,24);g.quadraticCurveTo(128,o.female?36:32,178,24);g.lineTo(178,0);g.lineTo(78,0);g.fill();
 if(!o.female){g.fillRect(78,20,8,o.old?32:40);g.fillRect(170,20,8,o.old?32:40);}else{g.fillRect(78,20,12,70);g.fillRect(166,20,12,70);}
 if(o.old&&!o.female){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(96,8,64,10);}
 g.strokeStyle=o.old?'#9a9590':hr;g.lineWidth=2.6;g.lineCap='round';g.beginPath();g.moveTo(106,52);g.quadraticCurveTo(114,48,122,51);g.moveTo(134,51);g.quadraticCurveTo(142,48,150,52);g.stroke();
 g.fillStyle='rgba(0,0,0,.1)';g.fillRect(104,54,20,5);g.fillRect(132,54,20,5);
 for(const ex of[115,141]){g.fillStyle='#f1ebe2';g.beginPath();g.ellipse(ex,61,6,2.8,0,0,TAU);g.fill();g.fillStyle='#2a1a10';g.beginPath();g.arc(ex+.5,61,2.5,0,TAU);g.fill();g.fillStyle='#000';g.beginPath();g.arc(ex+.5,61,1.1,0,TAU);g.fill();g.fillStyle='rgba(255,255,255,.8)';g.fillRect(ex+1,59.5,1,1);
  g.strokeStyle='#2c1c14';g.lineWidth=1.4;g.beginPath();g.ellipse(ex,61,6.2,3,0,Math.PI,TAU);g.stroke();}
 g.fillStyle='rgba(0,0,0,.12)';g.fillRect(125,62,2,14);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(128,62,2,13);g.fillStyle='rgba(60,20,10,.45)';g.beginPath();g.ellipse(124,78,2.2,1.2,0,0,TAU);g.ellipse(132,78,2.2,1.2,0,0,TAU);g.fill();
 g.fillStyle=o.female?'#a24a48':'#86493c';g.beginPath();g.ellipse(128,89,9,2.6,0,0,TAU);g.fill();g.fillStyle='rgba(0,0,0,.35)';g.fillRect(119,88.5,18,1.2);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(124,90.5,8,1);
 if(o.mustache){g.fillStyle=o.old?'#a09a94':hr;g.beginPath();g.ellipse(128,84,11,2.6,0,0,TAU);g.fill();}
 if(o.old){g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=1;g.beginPath();g.moveTo(104,64);g.lineTo(100,67);g.moveTo(152,64);g.lineTo(156,67);g.moveTo(112,40);g.lineTo(144,40);g.moveTo(118,84);g.quadraticCurveTo(114,90,116,96);g.moveTo(138,84);g.quadraticCurveTo(142,90,140,96);g.stroke();}
 if(o.female&&!o.old){g.fillStyle='rgba(40,20,20,.5)';g.fillRect(109,58,12,1.2);g.fillRect(135,58,12,1.2);}};}
