/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- procedural PBR textures ---------------- */
function hash2(x,y,s){let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1442695041))|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296;}
function vn(x,y,px,py,s){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);const x0=((xi%px)+px)%px,x1=(x0+1)%px,y0=((yi%py)+py)%py,y1=(y0+1)%py;const a=hash2(x0,y0,s),b=hash2(x1,y0,s),c=hash2(x0,y1,s),d=hash2(x1,y1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;}
function fbm(u,v,fx,fy,oct,s){let f=0,a=.5,n=0;for(let o=0;o<oct;o++){f+=a*vn(u*fx,v*fy,fx,fy,s+o*31);n+=a;a*=.5;fx*=2;fy*=2;}return f/n;}
const c8=v=>v<=0?0:v>=1?255:(v*255)|0;
function dataTex(d,size,srgb){const t=new THREE.DataTexture(d,size,size,THREE.RGBAFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=ANISO;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;return t;}
function genSet(size,fn,ns=1){const N=size*size,A=new Uint8Array(N*4),Rm=new Uint8Array(N*4),H=new Float32Array(N),o={r:0,g:0,b:0,h:0,ro:.8};
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){o.h=0;o.ro=.8;fn(x/size,y/size,o);const i=y*size+x,k=i*4;A[k]=c8(o.r);A[k+1]=c8(o.g);A[k+2]=c8(o.b);A[k+3]=255;H[i]=o.h;Rm[k]=255;Rm[k+1]=c8(o.ro);Rm[k+2]=0;Rm[k+3]=255;}
 const Nm=new Uint8Array(N*4),s=ns*size/100;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=y*size+x,k=i*4;const dx=(H[y*size+(x+1)%size]-H[y*size+(x-1+size)%size])*s,dy=(H[((y+1)%size)*size+x]-H[((y-1+size)%size)*size+x])*s;const l=Math.hypot(dx,dy,1);Nm[k]=c8(-dx/l*.5+.5);Nm[k+1]=c8(-dy/l*.5+.5);Nm[k+2]=c8(.5/l+.5);Nm[k+3]=255;}
 return{map:dataTex(A,size,true),normalMap:dataTex(Nm,size,false),roughnessMap:dataTex(Rm,size,false)};}
function voro(u,v,N,s,sq=1){const x=u*N,y=v*N,xi=Math.floor(x),yi=Math.floor(y);let d1=9,d2=9,id=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const cx=xi+i,cy=yi+j,mx=((cx%N)+N)%N,my=((cy%N)+N)%N;const px=cx+.15+.7*hash2(mx,my,s),py=cy+.15+.7*hash2(mx,my,s+1);const dx=x-px,dy=(y-py)*sq,d=Math.sqrt(dx*dx+dy*dy);if(d<d1){d2=d1;d1=d;id=hash2(mx,my,s+2);}else if(d<d2)d2=d;}return[d2-d1,id];}
const TX=Q.tex;
await prog(10,'Laying cobblestones…');
const S_cob=ENV_ID!=='mercado'?null:genSet(TX,(u,v,o)=>{const[e,id]=voro(u,v,9,1,1.15);const st=smooth(.02,.16,e),n=fbm(u,v,16,16,4,5),n2=fbm(u,v,64,64,2,8);
 o.h=st*(.55+.45*Math.sqrt(Math.min(1,e*2.2)))+n2*.08;const base=(.36+id*.24)*(.82+.36*n)*(.9+.2*n2);const red=id>.82?.08:0;const dirt=1-st,ao=.55+.45*st;
 o.r=lerp(base*(1.05+red),.16,dirt)*ao;o.g=lerp(base*.97,.13,dirt)*ao;o.b=lerp(base*.88,.1,dirt)*ao;o.ro=lerp(.58-.18*n2,.96,dirt);},1.7);
await prog(16,'Mixing plaster…');
const S_pla=genSet(TX,(u,v,o)=>{const n=fbm(u,v,4,4,5,11),m=fbm(u,v,24,24,3,12),st=fbm(u,v,48,3,3,13),cr=Math.abs(fbm(u,v,6,6,4,14)-.5)<.005;
 let c=.93-(n-.5)*.26-(m-.5)*.1;c-=Math.max(0,st-.55)*.35;if(cr)c*=.55;o.r=c;o.g=c*.985;o.b=c*.955;o.h=m*.6+n*.4-(cr?.4:0);o.ro=.9+m*.08;},.7);
await prog(22,'Cutting stone…');
const S_sto=genSet(TX,(u,v,o)=>{const Rw=6,row=Math.floor(v*Rw),fy=v*Rw-row,C=3,off=(row%2)*.5,cx=u*C+off,col=Math.floor(cx),fx=cx-col;const mort=fx<.02||fx>.98||fy<.035||fy>.965;
 const k=hash2(((col%C)+C)%C,row,40),n=fbm(u,v,16,16,4,41);const c=(.8+k*.12)*(.86+.28*n);o.r=mort?.52:c;o.g=mort?.5:c*.95;o.b=mort?.46:c*.86;o.h=mort?0:.7+n*.3;o.ro=.82;},1.1);
const S_flag=genSet(TX,(u,v,o)=>{const[e,id]=voro(u,v,4,60,1);const st=smooth(.01,.05,e),n=fbm(u,v,12,12,4,61);const c=(.55+id*.2)*(.85+.3*n);
 o.r=lerp(.2,c*1.03,st);o.g=lerp(.18,c*.97,st);o.b=lerp(.15,c*.88,st);o.h=st*.8+n*.2;o.ro=lerp(.95,.7,st);},1.2);
await prog(28,'Sawing wood, baking tiles…');
const S_wood=genSet(256,(u,v,o)=>{const P=5,col=Math.floor(u*P),fu=u*P-col,gap=fu<.035||fu>.965;const g=fbm(u,v,60,4,4,20+col),k=hash2(col,0,21);const c=(.4+k*.16)*(.72+.56*g);
 o.r=gap?.08:c;o.g=gap?.06:c*.7;o.b=gap?.04:c*.46;o.h=gap?0:.6+g*.25;o.ro=.72;},1);
const S_paint=genSet(256,(u,v,o)=>{const P=4,col=Math.floor(u*P),fu=u*P-col,gap=fu<.03||fu>.97;const g=fbm(u,v,60,4,4,24),w=fbm(u,v,8,8,4,25);const peel=w>.64;
 const wc=.36*(.72+.56*g);if(gap){o.r=o.g=o.b=.1;}else if(peel){o.r=wc;o.g=wc*.72;o.b=wc*.48;}else{const c=.9-g*.08;o.r=o.g=o.b=c;}o.h=gap?0:peel?.4:.7;o.ro=peel?.8:.5;},1);
const S_roof=genSet(256,(u,v,o)=>{const C=6,Rw=5,cx=u*C,cy=v*Rw,ci=Math.floor(cx),ri=Math.floor(cy),fx=cx-ci,fy=cy-ri,cv=Math.sin(Math.PI*fx),k=hash2(ci,ri,30);
 o.h=cv*.8+(1-fy)*.25;const c=.5+k*.15;o.r=c*1.2*(.75+.35*cv);o.g=c*.52*(.75+.35*cv);o.b=c*.3;if(fbm(u,v,8,8,4,31)>.68){o.r=o.r*.7+.08;o.g=o.g*.75+.1;o.b*=.7;}if(fy<.06){o.r*=.4;o.g*=.4;o.b*=.4;}o.ro=.78;},1.4);
const S_shut=genSet(256,(u,v,o)=>{const fy=(v*24)%1,rib=Math.sin(Math.PI*fy),rust=fbm(u,v,8,8,4,50);let c=.55+.1*rib;o.r=c;o.g=c*1.01;o.b=c*1.04;if(rust>.63){o.r=.42;o.g=.25;o.b=.14;}o.h=rib;o.ro=rust>.63?.9:.45;},1.2);
const S_tarp=genSet(256,(u,v,o)=>{const n=fbm(u,v,4,4,4,70),w=1-Math.abs(2*fbm(u,v,6,3,3,71)-1);const c=.92-n*.1;o.r=o.g=o.b=c;o.h=w*.8+n*.2;o.ro=.5;},.6);
const S_water=genSet(256,(u,v,o)=>{o.h=fbm(u,v,6,6,4,80);o.r=o.g=o.b=1;o.ro=.1;},2.2);
function stripeSet(a,b){const A=new THREE.Color(a),Bc=new THREE.Color(b);return genSet(256,(u,v,o)=>{const s=Math.floor(u*8)%2,c=s?Bc:A,w=.5+.25*Math.sin(u*256*Math.PI/2)+.25*Math.sin(v*256*Math.PI/2),d=fbm(u,v,4,4,4,90)*.18;
 o.r=c.r*(1-d)*(.92+.08*w);o.g=c.g*(1-d)*(.92+.08*w);o.b=c.b*(1-d)*(.92+.08*w);o.h=w;o.ro=.85;},.3);}
await prog(34,'Painting awnings…');
function ctex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;return t;}
const mat=o=>new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,roughness:1,metalness:0},o));
const M={};
if(S_cob)M.cobble=mat({...S_cob,normalScale:new THREE.Vector2(1.2,1.2)});M.plaster=mat({...S_pla});M.stone=mat({...S_sto});M.flag=mat({...S_flag});
M.wood=mat({...S_wood});M.paint=mat({...S_paint});M.roof=mat({...S_roof});M.shutter=mat({...S_shut,metalness:.5});M.tarp=mat({...S_tarp,side:THREE.DoubleSide});
M.awn=[['#b8322a','#efe6d2'],['#1d64a8','#efe6d2'],['#2b8552','#efe6d2'],['#d9741a','#f2e3c4']].map(([a,b])=>mat({...stripeSet(a,b),side:THREE.DoubleSide}));
M.water=new THREE.MeshStandardMaterial({color:0x1d4a55,roughness:.06,metalness:.1,normalMap:S_water.normalMap,normalScale:new THREE.Vector2(.5,.5)});
M.glass=mat({color:0x30383e,roughness:.05,metalness:.95});M.dark=mat({color:0x0b0907,roughness:1});
M.steel=mat({color:0x8c9298,roughness:.38,metalness:.85});M.iron=mat({color:0x1e1e20,roughness:.55,metalness:.6});
M.matte=mat({roughness:.88});M.gloss=mat({roughness:.42});M.gloss.userData.noCast=true;M.small=mat({roughness:.8});M.small.userData.noCast=true;
M.leaf=mat({roughness:.85});M.bronze=mat({color:0x8a6a3a,metalness:.9,roughness:.35});
M.glow=new THREE.MeshBasicMaterial({color:0xfff2d8});
if(ENV_ID==='city'||ENV_ID==='town'){
 M.brick=mat({...genSet(TX,(u,v,o)=>{const Rw=24,row=Math.floor(v*Rw),fy=v*Rw-row,C=8,off=(row%2)*.5,cx=u*C+off,col=Math.floor(cx),fx=cx-col;const mort=fx<.05||fx>.95||fy<.1||fy>.9;const k=hash2(((col%C)+C)%C,row,120),n=fbm(u,v,32,32,3,121);
  let r=.62+k*.16,g=.52+k*.1,b=.42+k*.08;if(k>.85){r*=.7;g*=.72;b*=.78;}if(k<.08){r*=.85;g*=.9;b*=.95;}const s=.85+.3*n;o.r=mort?.7:r*s;o.g=mort?.68:g*s;o.b=mort?.63:b*s;o.h=mort?0:.7+n*.3;o.ro=mort?.95:.85;},1.2)});
 M.slab=mat({...genSet(TX,(u,v,o)=>{const C=3,Rw=4,row=Math.floor(v*Rw),fy=v*Rw-row,off=(row%2)*.5,cx=u*C+off,col=Math.floor(cx),fx=cx-col;const j=fx<.015||fx>.985||fy<.02||fy>.98;const k=hash2(((col%C)+C)%C,row,130),n=fbm(u,v,8,8,4,131),sp=hash2(Math.floor(u*256),Math.floor(v*256),132)>.996;
  let c=(.62+k*.08)*(.85+.3*n);if(sp)c*=.5;o.r=j?.3:c;o.g=j?.3:c*.99;o.b=j?.28:c*.97;o.h=j?0:.6+n*.3;o.ro=j?1:.8;},1)});}
if(ENV_ID==='woods'||ENV_ID==='town'){
 M.forest=mat({...genSet(TX,(u,v,o)=>{const n=fbm(u,v,8,8,5,140),m=fbm(u,v,3,3,4,141),l=hash2(Math.floor(u*128),Math.floor(v*128),142),lf=fbm(u,v,48,48,2,143);
  let r=.30+.12*n,g=.22+.08*n,b=.12+.04*n;if(m>.55){const t=smooth(.55,.7,m);r=lerp(r,.22,t);g=lerp(g,.32,t);b=lerp(b,.12,t);}if(lf>.62){r*=1.25;g*=1.05;}if(l>.97){r=.45;g=.3;b=.12;}o.r=r;o.g=g;o.b=b;o.h=n*.6+lf*.4;o.ro=.95;},1.2)});
 M.gravel=mat({...genSet(TX,(u,v,o)=>{const[e,id]=voro(u,v,40,150,1);const st=smooth(0,.12,e),c=.5+id*.3;o.r=lerp(.3,c*1.02,st);o.g=lerp(.28,c*.97,st);o.b=lerp(.24,c*.88,st);o.h=st*(.5+.5*id);o.ro=.9;},1.4)});}
if(ENV_ID==='suburb'||ENV_ID==='town'){
 M.asphalt=mat({...genSet(TX,(u,v,o)=>{const n=fbm(u,v,16,16,4,160),sp=hash2(Math.floor(u*512),Math.floor(v*512),161);let c=.2+.08*n;if(sp>.9)c+=(sp-.9)*1.2;const cr=Math.abs(fbm(u,v,4,4,4,162)-.5)<.004;if(cr)c*=.5;o.r=c;o.g=c;o.b=c*1.02;o.h=n*.5+(sp>.9?.4:0)-(cr?.4:0);o.ro=.88;},.8)});
 M.siding=mat({...genSet(256,(u,v,o)=>{const fy=(v*12)%1,n=fbm(u,v,4,24,3,170);const c=.88-n*.06-(fy<.08?.25:0)+fy*.06;o.r=c;o.g=c*.99;o.b=c*.97;o.h=fy;o.ro=.55;},1)});}
M.wicker=mat({roughness:.9,map:ctex(128,128,(g,w,h)=>{g.fillStyle='#a8814a';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=8)for(let x=(y/8%2)*8;x<w;x+=16){g.fillStyle='rgba(255,230,170,.35)';g.fillRect(x,y,8,4);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x+8,y+4,8,4);}})});
M.crate=mat({roughness:.85,map:ctex(128,128,(g,w,h)=>{g.fillStyle='#2a1c10';g.fillRect(0,0,w,h);for(let y=4;y<h;y+=32){g.fillStyle='#c9a46b';g.fillRect(0,y,w,22);g.fillStyle='rgba(0,0,0,.15)';for(let k=0;k<8;k++)g.fillRect(Math.random()*w,y+Math.random()*20,20,1);}g.fillStyle='#b8925a';g.fillRect(0,0,10,h);g.fillRect(w-10,0,10,h);})});
M.hule=[['#ffffff','#d62828','#2a8a3a'],['#fff7e6','#e07b1a','#2a7a9a'],['#fdf1f6','#c2185b','#3a8a3a'],['#eef6ff','#1e5fb4','#e0a40f']].map(([a,b,c])=>mat({roughness:.32,map:ctex(256,256,(g,w,h)=>{g.fillStyle=a;g.fillRect(0,0,w,h);for(let k=0;k<26;k++){const x=Math.random()*w,y=Math.random()*h,r=6+Math.random()*7;g.fillStyle=b;for(let p=0;p<5;p++){const an=p/5*TAU;g.beginPath();g.arc(x+Math.cos(an)*r*.6,y+Math.sin(an)*r*.6,r*.45,0,TAU);g.fill();}g.fillStyle='#ffd54a';g.beginPath();g.arc(x,y,r*.3,0,TAU);g.fill();g.fillStyle=c;g.beginPath();g.ellipse(x+r*1.2,y+r*.4,r*.5,r*.2,.6,0,TAU);g.fill();}})}));
M.tile=mat({roughness:.22,map:ctex(256,256,(g,w,h)=>{const s=32;for(let y=0;y<h;y+=s)for(let x=0;x<w;x+=s){g.fillStyle='#f2ecdc';g.fillRect(x,y,s,s);g.fillStyle='#1f4596';g.beginPath();g.arc(x+s/2,y+s/2,11,0,TAU);g.fill();g.fillStyle='#f2ecdc';g.beginPath();g.arc(x+s/2,y+s/2,7,0,TAU);g.fill();g.fillStyle='#e3a417';g.beginPath();g.arc(x+s/2,y+s/2,4,0,TAU);g.fill();g.fillStyle='#1f4596';for(const[cx,cy]of[[0,0],[s,0],[0,s],[s,s]]){g.beginPath();g.arc(x+cx,y+cy,6,0,TAU);g.fill();}g.strokeStyle='rgba(0,0,0,.25)';g.strokeRect(x+.5,y+.5,s-1,s-1);}})});
M.shop=[0,1,2].map(k=>{const t=ctex(256,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#3a3028');gr.addColorStop(1,'#1a1410');g.fillStyle=gr;g.fillRect(0,0,w,h);
 for(const y of[52,108,164]){g.fillStyle='#5a4532';g.fillRect(0,y,w-70,6);let x=4;while(x<w-80){const pw=8+Math.random()*16,ph=18+Math.random()*28;g.fillStyle=`hsl(${Math.random()*360},${55+Math.random()*30}%,${38+Math.random()*25}%)`;g.fillRect(x,y-ph,pw,ph);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x+1,y-ph+2,2,ph-4);x+=pw+2;}}
 g.fillStyle='#d6e6ee';g.fillRect(w-66,20,58,190);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(w-66,20,4,190);for(let y=40;y<200;y+=30)for(let x=w-60;x<w-12;x+=9){g.fillStyle=['#7a1010','#e0a020','#2a6a2a','#7a3a10'][(x+y+k)%4];g.fillRect(x,y,6,22);}
 g.fillStyle='#4a3828';g.fillRect(0,196,w-70,60);g.fillStyle='rgba(180,220,240,.25)';g.fillRect(6,200,w-82,26);});return mat({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.32,roughness:.9});});
function signMat(text,bg,fg){const t=ctex(512,128,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.strokeStyle=fg;g.lineWidth=5;g.strokeRect(10,10,w-20,h-20);let fs=64;const f=()=>`${fs}px Impact, "Arial Black", sans-serif`;g.font=f();while(g.measureText(text).width>w-50&&fs>18){fs--;g.font=f();}
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(0,0,0,.25)';g.fillText(text,w/2+3,h/2+5);g.fillStyle=fg;g.fillText(text,w/2,h/2+2);const d=g.getImageData(0,0,w,h);for(let i=0;i<d.data.length;i+=4){const n=(Math.random()-.5)*26;d.data[i]+=n;d.data[i+1]+=n;d.data[i+2]+=n;}g.putImageData(d,0,0);});return mat({map:t,roughness:.75});}
function plateMat(text){return mat({roughness:.3,map:ctex(256,80,(g,w,h)=>{g.fillStyle='#f2efe6';g.fillRect(0,0,w,h);g.fillStyle='#1d4f9a';g.fillRect(5,5,w-10,h-10);g.fillStyle='#fff';g.font='bold 30px Arial, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h/2+2);})});}
const priceMats=['$20 kg','$25 kg','3 x $10','$15','$30','$12 c/u'].map(t=>mat({roughness:.9,map:ctex(128,80,(g,w,h)=>{g.fillStyle='#c9a76e';g.fillRect(0,0,w,h);g.fillStyle='#111';g.font='bold 34px "Comic Sans MS","Marker Felt",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,w/2,h/2+2);})}));

__ASSETS.applyMaterialSlots(M);   // Phase 1 seam: replace procedural maps where a pack supplies a material set
