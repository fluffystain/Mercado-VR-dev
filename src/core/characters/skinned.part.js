/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- skinned characters ---------------- */
const BONES=['hips','spine','chest','neck','head','uaL','faL','hL','uaR','faR','hR','ulL','llL','fL','ulR','llR','fR'];
const BI=Object.fromEntries(BONES.map((n,i)=>[n,i]));
const BPOS={hips:[0,.95,0],spine:[0,1.07,0],chest:[0,1.25,0],neck:[0,1.47,0],head:[0,1.55,0],uaL:[.215,1.42,0],faL:[.215,1.13,0],hL:[.215,.88,0],uaR:[-.215,1.42,0],faR:[-.215,1.13,0],hR:[-.215,.88,0],ulL:[.095,.93,0],llL:[.095,.5,0],fL:[.095,.085,0],ulR:[-.095,.93,0],llR:[-.095,.5,0],fR:[-.095,.085,0]};
const BPAR={spine:'hips',chest:'spine',neck:'chest',head:'neck',uaL:'chest',faL:'uaL',hL:'faL',uaR:'chest',faR:'uaR',hR:'faR',ulL:'hips',llL:'ulL',fL:'llL',ulR:'hips',llR:'ulR',fR:'llR'};
function makeBones(){const b={};for(const n of BONES){b[n]=new THREE.Bone();b[n].name=n;}for(const n of BONES){const p=BPOS[n],par=BPAR[n];if(par){const q=BPOS[par];b[n].position.set(p[0]-q[0],p[1]-q[1],p[2]-q[2]);b[par].add(b[n]);}else b[n].position.set(p[0],p[1],p[2]);}return b;}
function chainW(s,ch,bw=.045){for(let i=ch.length-1;i>=0;i--){if(s>=ch[i][1]){const b=ch[i][0];if(i>0&&s<ch[i][1]+bw){const t=.5+.5*(s-ch[i][1])/bw;return[[b,t],[ch[i-1][0],1-t]];}if(i<ch.length-1&&s>ch[i+1][1]-bw){const t=.5+.5*(ch[i+1][1]-s)/bw;return[[b,t],[ch[i+1][0],1-t]];}return[[b,1]];}}return[[ch[0][0],1]];}
function skinGeo(g,wfn){const p=g.attributes.position,n=p.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4);for(let i=0;i<n;i++){const w=wfn(p.getX(i),p.getY(i),p.getZ(i));for(let k=0;k<w.length&&k<4;k++){si[i*4+k]=BI[w[k][0]];sw[i*4+k]=w[k][1];}}
 g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));for(const k of Object.keys(g.attributes))if(!['position','normal','uv','skinIndex','skinWeight'].includes(k))g.deleteAttribute(k);return g;}
function tube(rings,seg,{ox=0,oz=0,capB=false,capT=false}={}){
 const Rg=[];for(let i=0;i<rings.length;i++){if(i>0&&rings[i][3]!==rings[i-1][3])Rg.push([rings[i][0],rings[i][1],rings[i][2],rings[i-1][3]]);Rg.push(rings[i]);}
 const vv=new Array(Rg.length);let s=0;while(s<Rg.length){let e=s;while(e+1<Rg.length&&Rg[e+1][3]===Rg[s][3])e++;const y0=Rg[s][0],y1=Rg[e][0];for(let k=s;k<=e;k++)vv[k]=y1>y0?(Rg[k][0]-y0)/(y1-y0):0;s=e+1;}
 const pos=[],nor=[],uv=[],idx=[],row=seg+1;
 for(let j=0;j<Rg.length;j++){const[y,rx,rz,t]=Rg[j];const jp=Math.max(0,j-1),jn=Math.min(Rg.length-1,j+1),dy=Rg[jn][0]-Rg[jp][0];const slope=dy>1e-5?((Rg[jn][1]+Rg[jn][2])-(Rg[jp][1]+Rg[jp][2]))/2/dy:0;
  for(let i=0;i<=seg;i++){const th=Math.PI+i/seg*TAU,sn=Math.sin(th),cs=Math.cos(th);pos.push(ox+sn*rx,y,oz+cs*rz);let nx=sn*Math.max(rz,1e-3),nz=cs*Math.max(rx,1e-3);const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;let ny=-slope;if(rx+rz<1e-4){nx=0;nz=0;ny=j===0?-1:1;}const L=Math.hypot(nx,ny,nz);nor.push(nx/L,ny/L,nz/L);uv.push(t[0]+(i/seg)*(t[2]-t[0]),t[1]+vv[j]*(t[3]-t[1]));}}
 for(let j=0;j<Rg.length-1;j++)for(let i=0;i<seg;i++){const a=j*row+i,b=a+1,c=a+row,d=c+1;idx.push(a,b,c,b,d,c);}
 const cap=(j,up)=>{const[y,,,t]=Rg[j];const ci=pos.length/3;pos.push(ox,y,oz);nor.push(0,up?1:-1,0);uv.push((t[0]+t[2])/2,(t[1]+t[3])/2);for(let i=0;i<seg;i++){const a=j*row+i,b=a+1;if(up)idx.push(ci,a,b);else idx.push(ci,b,a);}};
 if(capB)cap(0,false);if(capT)cap(Rg.length-1,true);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);return g;}
function ell(cy,ry,rx,rz,n,t,a0=0){const r=[];for(let k=0;k<=n;k++){const a=a0+(Math.PI-a0)*k/n;r.push([cy-ry*Math.cos(a),rx*Math.sin(a),rz*Math.sin(a),t]);}return r;}
function tboxS(w,h,d,t,x,y,z,rx=0){const g=new THREE.BoxGeometry(w,h,d);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,t[0]+uv.getX(i)*(t[2]-t[0]),t[1]+uv.getY(i)*(t[3]-t[1]));if(rx)g.rotateX(rx);g.translate(x,y,z);return g;}
function tcylS(rt,rb,h,seg,t,x,y,z){const g=new THREE.CylinderGeometry(rt,rb,h,seg);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,t[0]+uv.getX(i)*(t[2]-t[0]),t[1]+uv.getY(i)*(t[3]-t[1]));g.translate(x,y,z);return g;}
const W1=b=>()=>[[b,1]];
const SKINS=['#6f4329','#82523a','#93603f','#a46d47','#a8704a','#b27b52','#b98558','#c08a60','#cc9a72','#d6a67c'];   // wider, warmer mestizo range (two lighter, two mid tones added)
const HAIRS=['#120c08','#1a120c','#22170e','#2c1d12','#3a291b'];
const SHIRT=['#e8e4da','#c9d6df','#7d8fa3','#a33b32','#2f5d8a','#e3c16f','#5b7a3a','#d77a8f','#6d4c7d','#333333','#f0a24a','#b0b8a0','#2a8a7a','#c9503a','#e4c9a0','#8a5a3a'];   // + teal, terracotta, sand, tobacco
const PANT_D=['#2e4a6b','#3c5878','#1f2f45'],PANT_O=['#9b8c6a','#252525','#5a4632','#4a4a42'];
const SKIRT=['#1f2a44','#3b2f4f','#2a2a2a','#4a2a22','#203a30'];
const REBOZO=[['#2b3a5c','#c8d0e0'],['#5a3a2a','#e0c8a0'],['#7a2236','#f0c0c8'],['#3d3d3d','#cfcfcf']];
const APRON=[['#3f6fb5','#ffffff'],['#d0558a','#ffffff'],['#3d9a5b','#ffffff'],['#e06a3a','#ffffff'],['#7a4fb5','#ffffff']];
const BAGS=[['#c2263a','#2a4fb0'],['#e2b62c','#2a8a4a'],['#d23a8c','#ffffff'],['#2a8ac2','#f2f2f2']];
const BRIGHT=['#e91e63','#f9a825','#00897b','#5e35b1','#d84315','#1e88e5'];
function outfit(role){if(E.style!=='mx')return outfitAlt(role);
 const female=role==='police'||role==='pi'?R()<.3:role==='vendor'?R()<.62:R()<.55;
 const o={female,skin:pick(SKINS),old:R()<.2};o.scale=female?rr(.89,.99):rr(.95,1.07);o.heavy=R()<.3;   // slightly wider height range
 o.hair=o.old?pick(['#8d8d8d','#b5b5b0','#6e6e6e']):pick(HAIRS);o.shoe=pick(['#2a1d14','#3a2a1e','#1b1b1b','#6b5a3e']);
 if(role==='police'){Object.assign(o,{top:T.solid('#1f2c47'),sleeves:'long',legs:T.solid('#1b263d'),hat:'cap',capT:T.solid('#161d2e'),belt:'#111111',badge:true,shoe:'#111111',mustache:!female&&R()<.5,ponytail:female,old:false,hair:pick(HAIRS),scale:female?.97:1.04,heavy:false});return o;}
 if(role==='pi'){if(R()<.55)Object.assign(o,{top:T.solid('#34373c'),sleeves:'long',legs:T.solid('#2a2c30'),belt:'#111111',shoe:'#111111',shades:true,desc:'a dark suit and sunglasses'});else Object.assign(o,{top:T.solid('#b9a47c'),sleeves:'short',legs:T.solid('#7d7258'),hat:'cap',capT:T.solid('#e4dcc4'),shades:true,desc:'a khaki safari vest, cap and sunglasses'});if(female)o.ponytail=true;else o.mustache=R()<.3;return o;}
 if(role==='opmid'&&R()<.5){const v=R();if(v<.34)Object.assign(o,{top:T.solid('#1b1b1d'),sleeves:'short',legs:T.solid('#b8a888'),shades:true,desc:'a black polo shirt, chinos and sunglasses'});else if(v<.67)Object.assign(o,{top:T.vstripes('#1d2a6a','#e8e8e8'),sleeves:'long',legs:T.solid('#1d2a6a'),hat:'cap',capT:T.solid('#111111'),desc:'a tracksuit and cap'});else Object.assign(o,{top:T.solid('#3d4a2c'),sleeves:'long',legs:T.denim(pick(PANT_D)),hat:'cap',capT:T.solid('#212121'),shades:R()<.5,desc:'a bomber jacket and cap'});if(female)o.ponytail=true;return o;}
 if(female){const r=R();
  if(r<.32){o.top=T.floral(pick(['#f3efe4','#f6d8e0','#d8e8f3','#f3e6b8']),pick(BRIGHT));o.sleeves='short';o.skirt=T.solid(pick(SKIRT));if(R()<.5){const rb=pick(REBOZO);o.rebozo=T.hstripes(rb[0],rb[1]);}o.desc='a floral blouse and skirt'+(o.rebozo?' with a rebozo shawl':'');}
  else if(r<.5){o.top=T.huipil(pick(['#f4f1ea','#1d1d1d','#9e1b24']),pick(BRIGHT),pick(BRIGHT));o.sleeves='short';o.skirt=T.vstripes(pick(SKIRT),'#3a4670');o.belt=pick(['#c62828','#d84315','#6a1b9a']);o.braids=true;o.desc='an embroidered huipil and wrap skirt';}
  else{o.top=pick([T.solid(pick(SHIRT)),T.tee(pick(SHIRT),pick(BRIGHT))]);o.sleeves='short';o.legs=T.denim(pick(PANT_D));o.ponytail=true;o.desc='a t-shirt and jeans';}
  if(!o.braids&&!o.ponytail){if(R()<.5)o.braids=true;else o.bun=true;}}
 else{const r=R();
  if(r<.38){o.top=T.plaid(pick(['#8a2a2a','#2a4a7a','#3a6a3a','#6a5a2a','#c9c2b0']),pick(['#111111','#f0e6d0','#2a2a2a']));o.sleeves='long';o.legs=R()<.7?T.denim(pick(PANT_D)):T.solid(pick(PANT_O));o.hat='straw';o.mustache=R()<.55;o.belt='#3a2414';o.desc='a plaid shirt and palm hat';}
  else if(r<.58){o.top=T.guaya(pick(['#f2efe6','#dfe8ee','#efe0c8']));o.sleeves='short';o.legs=T.solid(pick(PANT_O));o.hat=R()<.35?'straw':null;o.mustache=R()<.45;o.desc='a guayabera shirt'+(o.hat?' and palm hat':'');}
  else{o.top=pick([T.tee(pick(SHIRT),pick(BRIGHT)),T.vstripes('#1b6b3a','#e8e8e8'),T.solid(pick(SHIRT))]);o.sleeves='short';o.legs=T.denim(pick(PANT_D));o.hat=R()<.5?'cap':null;o.capT=T.solid(pick(['#b71c1c','#0d47a1','#212121','#f5f5f5','#1b5e20']));o.mustache=R()<.25;o.desc='a t-shirt and jeans'+(o.hat?' with a cap':'');}}
 if(role==='vendor'&&(female||R()<.4)){const a=pick(APRON);o.apron=T.gingham(a[0],a[1]);}
 if((role==='shopper'||role==='oppro'||role==='opmid')&&R()<(female?.6:.3)){const b=pick(BAGS);o.bag=T.bag(b[0],b[1]);}
 return o;}
const PAL={uk:{skins:['#f2cdb0','#eabb98','#d9a27a','#c08a60','#93603f','#6a4229','#4a2e1c'],hairs:['#1a120c','#3a291b','#6b4a2a','#a87a4a','#d8b878','#8a3a1a','#2c1d12'],old:['#bdbdb8','#9a9a96','#e0e0dc']},
 jp:{skins:['#f1d2b4','#eac39e','#dfb38c','#f4d8bf','#e4bc96'],hairs:['#0d0a08','#15100c','#1d150f','#3a2818','#5a3a22'],old:['#a8a8a4','#cfcfcb','#7a7a78']}};
function outfitAlt(role){const st=E.style,pal=PAL[st==='jp'?'jp':'uk'],Pk=pick;
 const female=role==='police'||role==='pi'?R()<.3:role==='vendor'?R()<.55:R()<.52;
 const o={female,skin:Pk(pal.skins),old:R()<.2,heavy:R()<.25};o.scale=(female?rr(.91,.98):rr(.97,1.05))*(st==='jp'?.97:1);
 o.hair=o.old?Pk(pal.old):Pk(pal.hairs);o.shoe=Pk(['#2a1d14','#1b1b1b','#e8e8e8','#5a4632','#3a3a3a']);
 const hairDo=()=>{if(female&&!o.ponytail&&!o.bun){const r=R();if(r<.35)o.ponytail=true;else if(r<.55)o.bun=true;}};
 const cap=(c,kind='cap')=>{o.hat=kind;o.capT=T.solid(c);};
 if(role==='police'){
  if(st==='uk')Object.assign(o,{top:T.solid('#16181c'),sleeves:'long',legs:T.solid('#141518'),vest:T.hivis(),hat:'cap',capT:T.check('#16181c','#e8e8e8'),badge:true,shoe:'#111111',desc:'police uniform'});
  else if(st==='woods')Object.assign(o,{top:T.solid('#2f4a2a'),sleeves:'long',legs:T.solid('#6b6248'),hat:'cap',capT:T.solid('#2f4a2a'),badge:true,shoe:'#3a2a1a',desc:'ranger uniform'});
  else Object.assign(o,{top:T.solid('#a9c8e6'),sleeves:'short',legs:T.solid('#1d2840'),hat:'cap',capT:T.solid('#1d2840'),badge:true,belt:'#111111',shoe:'#111111',desc:'police uniform'});
  o.old=false;o.hair=Pk(pal.hairs);hairDo();return o;}
 if(role==='pi'){const v=R();
  if(st==='woods'){if(v<.5)Object.assign(o,{top:T.solid('#2e3238'),sleeves:'long',legs:T.solid('#2a2c30'),shoe:'#0a0a0a',shades:true,belt:'#111111',desc:'a business suit and shiny shoes'});else Object.assign(o,{top:T.solid('#1a1a1c'),sleeves:'long',legs:T.solid('#1a1a1c'),shades:true,hat:'trilby',capT:T.solid('#2a2a2a'),desc:'a long black coat, hat and sunglasses'});}
  else if((st==='uk')===(v<.5))Object.assign(o,{top:T.solid('#c4a878'),sleeves:'long',legs:T.solid('#3a3a3a'),hat:'trilby',capT:T.solid('#5a4a3a'),shades:true,desc:'a beige trench coat, trilby and sunglasses'});
  else Object.assign(o,{top:T.floral(st==='jp'?'#e53935':'#1e88e5','#ffeb3b'),sleeves:'short',legs:T.solid('#c9b48a'),shorts:true,shades:true,hat:'cap',capT:T.solid('#ffffff'),desc:'a Hawaiian shirt, shorts and sunglasses'});
  hairDo();return o;}
 if(role==='opmid'&&R()<.5){const v=R();
  if(st==='woods'&&v<.5)Object.assign(o,{top:T.solid('#2a1f1a'),sleeves:'long',legs:T.denim('#1f2f45'),shades:true,desc:'a leather jacket, jeans and sunglasses'});
  else if(v<.34)Object.assign(o,{top:T.solid('#141414'),sleeves:'long',legs:T.solid('#141414'),hat:'cap',capT:T.solid('#111111'),shades:true,desc:'all black with a cap and sunglasses'});
  else if(v<.67)Object.assign(o,{top:T.vstripes('#c62828','#ffffff'),sleeves:'long',legs:T.solid('#c62828'),desc:'a bright red tracksuit'});
  else Object.assign(o,{top:T.camo(),sleeves:'long',legs:T.solid('#3a3a2a'),hat:'beanie',capT:T.solid('#222222'),desc:'a camouflage jacket and beanie'});
  hairDo();return o;}
 if(st==='uk'){const r=R();
  if(female){if(r<.3)Object.assign(o,{top:T.solid(Pk(['#b08a5a','#1f2a44','#6b2a2a','#3a3a3a','#c9b48a'])),sleeves:'long',legs:R()<.5?T.denim(Pk(PANT_D)):T.solid('#1a1a1a'),desc:'a long coat and trousers'});
   else if(r<.55)Object.assign(o,{top:T.solid(Pk(['#1a1a1a','#2f3a2a','#2a3a5a','#5a2a3a'])),sleeves:'long',legs:T.solid('#151515'),heavy:true,desc:'a puffer jacket and leggings'});
   else if(r<.75)Object.assign(o,{top:T.solid(Pk(['#2a2f3a','#3a3a3e','#1d2a44'])),sleeves:'long',skirt:T.solid(Pk(['#1a1a1a','#2a2f3a'])),desc:'an office blazer and skirt'});
   else Object.assign(o,{top:R()<.5?T.knit(Pk(['#c9a27a','#8a2a3a','#2a5a4a','#e8e0d0'])):T.tee(Pk(SHIRT),Pk(BRIGHT)),sleeves:'long',legs:T.denim(Pk(PANT_D)),desc:'a jumper and jeans'});
   if(R()<.2){cap(Pk(['#8a2a2a','#2a2a2a','#c9a27a','#2a4a7a']),'beanie');o.desc+=' with a beanie';}}
  else{if(r<.3)Object.assign(o,{top:T.solid(Pk(['#1f2a44','#2e3238','#3a3a3e'])),sleeves:'long',legs:T.solid(Pk(['#1f2a44','#2e3238'])),desc:'a business suit'});
   else if(r<.55)Object.assign(o,{top:T.solid(Pk(['#3a3a2a','#2a2a2a','#5a4a2a','#2a3a4a'])),sleeves:'long',legs:R()<.6?T.denim(Pk(PANT_D)):T.solid('#9b8c6a'),desc:'a jacket and jeans'});
   else if(r<.8)Object.assign(o,{top:T.solid(Pk(['#5a5f66','#2a2a2a','#1d3a5a','#6b2a2a'])),sleeves:'long',legs:T.denim(Pk(PANT_D)),desc:'a hoodie and jeans'});
   else Object.assign(o,{top:T.check(Pk(['#3a4a2a','#5a2a2a','#2a3a5a']),'#c9c2b0'),sleeves:'long',legs:T.solid('#9b8c6a'),desc:'a checked shirt and chinos'});
   if(R()<.25){const b=R()<.5;cap(Pk(['#1a1a1a','#2a4a7a','#8a2a2a','#5a5a5a']),b?'cap':'beanie');o.desc+=b?' with a cap':' with a beanie';}o.mustache=R()<.15;}
  if(role==='vendor'){o.apron=T.solid(Pk(['#1f3b2c','#14213d']));if(R()<.5)cap('#2a2a2a','beanie');}}
 else if(st==='woods'){
  if(role==='jogger'){Object.assign(o,{top:T.solid(Pk(['#e91e63','#00bcd4','#cddc39','#ff5722','#3f51b5','#ffffff'])),sleeves:'short',legs:T.solid('#151515'),shorts:R()<.5,shoe:Pk(['#e8e8e8','#ff5722','#00bcd4']),desc:'running kit'});if(R()<.4)cap('#1a1a1a');}
  else{Object.assign(o,{top:R()<.6?T.solid(Pk(['#c62828','#1565c0','#2e7d32','#6a1b9a','#ef6c00','#00838f','#455a64','#f9a825'])):T.knit(Pk(['#5a6b4a','#7a5a3a','#3a4a5a'])),sleeves:'long',legs:T.solid(Pk(['#4a4a42','#6b6248','#2a2a2a','#3a3e44'])),shoe:Pk(['#5a3a22','#3a2a1a','#2a2a2a']),desc:'an outdoor jacket and walking trousers'});
   if(R()<.4){o.backpack=T.solid(Pk(['#2a3a2a','#3a2a1a','#c62828','#1565c0']));o.desc+=' with a rucksack';}
   if(R()<.3)cap(Pk(['#8a2a2a','#2a2a2a','#c9a27a','#2a4a2a']),R()<.5?'beanie':'cap');
   if(role==='vendor'){o.apron=T.solid(Pk(['#3a5a3a','#5a3a2a']));o.desc='an apron';}}
  if(!female)o.mustache=R()<.15;}
 else{const r=R();
  if(female){if(r<.35)Object.assign(o,{top:T.knit(Pk(['#d8c8b0','#a8b8c8','#c8a8a8','#e8e0d0','#8a9a7a'])),sleeves:'long',skirt:T.solid(Pk(['#4a4a5a','#6a5a4a','#2a3a4a','#d8d0c0'])),desc:'a cardigan and long skirt'});
   else if(r<.6)Object.assign(o,{top:T.solid('#f2f2f0'),sleeves:'long',skirt:T.solid('#1a1a1e'),desc:'an office shirt and skirt'});
   else Object.assign(o,{top:T.solid(Pk(['#e8e0d0','#b8a890','#5a6a7a','#2a2a2e','#c8d0c8'])),sleeves:'long',legs:T.solid(Pk(['#d8d0c0','#2a2a2e','#6a6a60','#1d2a44'])),desc:'a loose top and wide trousers'});
   if(o.old&&R()<.6){cap(Pk(['#e8e0d0','#2a2a2e','#c8a8a8']),'visor');o.desc+=' with a sun visor';}}
  else{if(r<.35)Object.assign(o,{top:T.solid('#f4f4f2'),sleeves:R()<.5?'long':'short',legs:T.solid(Pk(['#1a1a1e','#2a2f3a','#3a3a3e'])),desc:'a white shirt and dark trousers'});
   else if(r<.65)Object.assign(o,{top:T.solid(Pk(['#3a4a5a','#5a5a50','#2a2a2e','#7a6a5a'])),sleeves:'long',legs:T.solid(Pk(['#c8b898','#2a2a2e','#4a4a42'])),desc:'a jacket and chinos'});
   else Object.assign(o,{top:T.solid(Pk(['#d8d8d0','#8a9aa8','#c8b8a0','#2a3a4a'])),sleeves:'short',legs:T.solid(Pk(['#2a2a2e','#4a4a42','#1d2a44'])),desc:'a polo shirt and trousers'});
   if(o.old&&R()<.5){cap(Pk(['#5a5a50','#2a2a2e','#8a7a60']));o.desc+=' with a cap';}}
  if(R()<.25){o.mask=true;o.desc+=' and a face mask';}
  if(role==='vendor'){o.apron=T.solid(Pk(['#1d2a4a','#2a2a2e','#3a2a1a']));if(R()<.4)o.headband=T.solid('#f4f4f2');o.desc='an apron';}}
 hairDo();
 if((role==='shopper'||role==='oppro'||role==='opmid')&&R()<(female?.55:.25))o.bag=T.solid(Pk(st==='jp'?['#e8e0d0','#2a2a2e','#c8b8a0']:['#e8e0d0','#1a1a1a','#5a3a22','#2a4a7a']));
 return o;}

function buildChar(o){
 const skin=T.solid(o.skin,false),hair=T.solid(o.hair),shoe=T.solid(o.shoe,false),parts=[];const f=o.female,hv=o.heavy?1.12:1;
 const add=(g,w)=>parts.push(skinGeo(g,w));
 const SP=[['hips',0],['spine',1.04],['chest',1.2],['neck',1.46]];
 const low=o.skirt||o.legs;
 const torso=f?[[.86,.17,.12,low],[.95,.18*hv,.125*hv,low],[.985,.165*hv,.115*hv,o.top],[1.08,.135*hv,.1*hv,o.top],[1.2,.16,.115,o.top],[1.28,.165,.13,o.top],[1.38,.175,.105,o.top],[1.44,.15,.095,o.top],[1.465,.07,.065,skin],[1.56,.055,.055,skin]]
  :[[.86,.165,.11,low],[.95,.17*hv,.115*hv,low],[.985,.16*hv,.112*hv,o.top],[1.1,.158*hv,.11*hv*hv,o.top],[1.25,.185,.118,o.top],[1.38,.205,.112,o.top],[1.44,.17,.1,o.top],[1.47,.075,.07,skin],[1.56,.058,.058,skin]];
 add(tube(torso,16,{capB:true}),(x,y)=>chainW(y,SP));
 for(const s of[1,-1]){const ua=s>0?'uaL':'uaR',fa=s>0?'faL':'faR',hd=s>0?'hL':'hR';const sl=o.sleeves==='short';const tt=y=>(!sl||y>=1.27)?o.top:skin;
  const rings=[[.9,.032,.034],[.96,.036,.039],[1.04,.042,.045],[1.13,.044,.046],[1.22,.05,.053],[1.27,sl?.058:.052,sl?.06:.055],[1.35,.058,.06],[1.43,.058,.058],[1.48,.04,.04]].map(r=>[r[0],r[1],r[2],tt(r[0])]);
  if(sl){rings.splice(5,0,[1.269,.05,.053,skin]);}
  const AC=[['chest',-1.7],[ua,-1.44],[fa,-1.13],[hd,-.9]];
  add(tube(rings,10,{ox:s*.215}),(x,y)=>chainW(-y,AC,.04));
  add(tube(ell(.83,.065,.028,.045,6,skin),8,{ox:s*.218,oz:.005}),W1(hd));}
 const LC=s=>[['hips',-1.3],[s>0?'ulL':'ulR',-.96],[s>0?'llL':'llR',-.5],[s>0?'fL':'fR',-.1]];
 for(const s of[1,-1]){const lt=y=>o.skirt?skin:(o.shorts&&y<.6)?skin:o.legs;add(tube([[.08,.038,.04],[.15,.045,.05],[.3,.057,.062],[.45,.054,.058],[.5,.056,.06],[.6,.064,.069],[.65,.07*hv,.075*hv],[.8,.08*hv,.085*hv],[.92,.087*hv,.09*hv],[1.0,.08,.08]].map(r=>[r[0],r[1],r[2],lt(r[0])]),10,{ox:s*.095}),(x,y)=>chainW(-y,LC(s),.04));
  add(tube(ell(.045,.045,.047,.115,6,shoe),10,{ox:s*.095,oz:.035}),W1(s>0?'fL':'fR'));}
 if(o.skirt){add(tube([[.36,.3,.27,o.skirt],[.6,.24,.2,o.skirt],[.8,.2,.16,o.skirt],[.95,.178,.128,o.skirt],[1.0,.17,.122,o.skirt]],18),(x,y)=>{const t=clamp((.95-y)/.6,0,1);return[['hips',1-.55*t],[x>0?'ulL':'ulR',.55*t]];});}
 if(o.belt)add(tube([[.955,f?.185:.172,f?.13:.118,T.solid(o.belt)],[.995,f?.172:.166,f?.122:.116,T.solid(o.belt)]],16),W1('hips'));
 if(o.apron){if(o.skirt)add(tboxS(.32,.5,.012,o.apron,0,.68,.2,-.24),W1('hips'));else add(tboxS(.32,.55,.012,o.apron,0,.68,.13),W1('hips'));add(tboxS(.26,.25,.012,o.apron,0,1.2,.127),W1('chest'));}
 if(o.rebozo){add(tube([[1.26,.205,.13,o.rebozo],[1.38,.215,.128,o.rebozo],[1.45,.17,.11,o.rebozo]],16),W1('chest'));add(tboxS(.36,.5,.015,o.rebozo,0,1.07,-.13),(x,y)=>chainW(y,SP));add(tboxS(.08,.42,.015,o.rebozo,-.1,1.1,.135),W1('chest'));add(tboxS(.08,.42,.015,o.rebozo,.1,1.1,.135),W1('chest'));}
 if(o.badge){add(tboxS(.05,.06,.01,T.solid('#d8b23c',false),-.08,1.32,.122),W1('chest'));add(tboxS(.1,.03,.01,T.solid('#cfd8dc',false),.08,1.34,.12),W1('chest'));}
 if(o.vest)add(tube([[.97,f?.19:.178,f?.135:.125,o.vest],[1.2,f?.172:.168,f?.13:.125,o.vest],[1.38,f?.185:.215,f?.115:.122,o.vest],[1.43,f?.16:.18,f?.1:.108,o.vest]],16),(x,y)=>chainW(y,SP));
 if(o.backpack)add(tboxS(.28,.38,.14,o.backpack,0,1.2,-.19),(x,y)=>chainW(y,SP));
 if(o.mask)add(tboxS(.13,.075,.04,T.solid('#f4f4f2',false),0,1.6,.1),W1('head'));
 if(o.headband)add(tube([[1.685,.097,.112,o.headband],[1.705,.097,.112,o.headband]],16),W1('head'));
 if(o.shades)add(tboxS(.16,.036,.03,T.solid('#0a0a0a',false),0,1.648,.1),W1('head'));
 const face=faceTile('f'+o.skin+o.hair+(o.mustache?1:0)+(o.female?1:0)+(o.old?1:0),drawFace(o));
 add(tube(ell(1.64,.125,.093,.108,12,face),18),W1('head'));
 add(tube(ell(1.625,.028,.016,.02,4,skin),6,{oz:.1}),W1('head'));
 for(const s of[1,-1])add(tube(ell(1.638,.03,.012,.02,4,skin),6,{ox:s*.092}),W1('head'));
 add(tube(ell(1.655,.135,.1,.116,6,hair,Math.PI*.6),16,{oz:-.006}),W1('head'));
 if(o.female){add(tube(ell(1.47,.2,.095,.05,6,hair),12,{oz:-.075}),(x,y)=>y>1.52?[['head',1]]:[['head',.5],['neck',.5]]);}
 if(o.braids){const rib=T.solid(pick(BRIGHT));for(const s of[1,-1]){add(tube([[1.2,.0,.0,rib],[1.22,.024,.024,rib],[1.25,.022,.022,hair],[1.62,.026,.026,hair]],6,{ox:s*.055,oz:-.088}),(x,y)=>y>1.5?[['head',1]]:[['chest',.6],['head',.4]]);}}
 if(o.bun)add(tube(ell(1.73,.05,.055,.05,5,hair),8,{oz:-.095}),W1('head'));
 if(o.ponytail)add(tube(ell(1.6,.1,.035,.035,5,hair),8,{oz:-.125}),W1('head'));
 if(o.hat==='straw'){const st=T.straw(pick(['#d9c48a','#cdb576','#e2d3a2']));add(tcylS(.25,.25,.014,24,st,0,1.738,0),W1('head'));add(tube([[1.73,.106,.116,st],[1.82,.1,.11,st],[1.845,.09,.1,st]],14,{capT:true}),W1('head'));add(tube([[1.738,.109,.119,T.solid('#3a2a1e')],[1.765,.107,.117,T.solid('#3a2a1e')]],14),W1('head'));}
 else if(o.hat==='cap'){add(tube(ell(1.685,.1,.102,.114,5,o.capT,Math.PI*.5),14),W1('head'));add(tube(ell(1.69,.008,.085,.065,3,o.capT),10,{oz:.115}),W1('head'));}
 else if(o.hat==='beanie'){add(tube(ell(1.675,.115,.104,.118,6,o.capT,Math.PI*.45),14),W1('head'));add(tube([[1.665,.106,.12,o.capT],[1.7,.108,.122,o.capT]],14),W1('head'));}
 else if(o.hat==='trilby'){add(tcylS(.17,.17,.012,20,o.capT,0,1.735,0),W1('head'));add(tube([[1.73,.1,.112,o.capT],[1.81,.094,.106,o.capT],[1.825,.08,.09,o.capT]],14,{capT:true}),W1('head'));add(tube([[1.738,.103,.115,T.solid('#1a1a1a')],[1.76,.101,.113,T.solid('#1a1a1a')]],14),W1('head'));}
 else if(o.hat==='visor'){add(tube([[1.69,.1,.114,o.capT],[1.72,.1,.114,o.capT]],14),W1('head'));add(tube(ell(1.705,.008,.09,.07,3,o.capT),10,{oz:.12}),W1('head'));}
 if(o.bag){add(tboxS(.26,.28,.12,o.bag,-.235,.66,0),W1('hR'));add(tboxS(.16,.12,.015,o.bag,-.235,.85,0),W1('hR'));}
 const geo=mergeGeometries(parts,false);
 const bones=makeBones();const mesh=new THREE.SkinnedMesh(geo,charMat);mesh.add(bones.hips);mesh.bind(new THREE.Skeleton(BONES.map(n=>bones[n])));mesh.castShadow=true;mesh.receiveShadow=true;
 const root=new THREE.Group();root.add(mesh);root.scale.setScalar(o.scale);return{root,mesh,b:bones};}
