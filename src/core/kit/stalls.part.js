/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- stalls & goods ---------------- */
const fruit=(P,x,y,z,r,c,s=[1,1,1],g=G.sph)=>put(g,M.gloss,P,x,y,z,R()*6,R()*6,0,r*s[0],r*s[1],r*s[2],vary(c,.06));
function pile(P,x,z,w,d,cols,r,layers=3,s=[1,1,1],g=G.sph,y0=.97){for(let l=0;l<layers;l++){const nx=Math.floor(w/(2*r))-l,nz=Math.floor(d/(2*r))-l;if(nx<1||nz<1)break;for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)fruit(P,x-(nx-1)*r+i*2*r+rr(-.01,.01),y0+r*s[1]+l*r*1.5*s[1],z-(nz-1)*r+j*2*r,r,pick(cols),s,g);}}
const basket=(P,x,z,w,d)=>{put(B(w,.09,d),M.wicker,P,x,.91,z);};
function star(P,x,y,z,s,c1,c2){put(G.sph2,M.matte,P,x,y,z,0,0,0,.2*s,.2*s,.2*s,c1);for(const[rx,rz]of[[0,0],[0,Math.PI/2],[0,-Math.PI/2],[Math.PI/2,0],[-Math.PI/2,0],[0,Math.PI*.75],[0,-Math.PI*.75]]){const v=new THREE.Vector3(0,.3*s,0).applyEuler(new THREE.Euler(rx,0,rz));put(G.cone,M.matte,P,x+v.x,y+v.y,z+v.z,rx,0,rz,.07*s,.32*s,.07*s,c2);}put(C(.003,.003,.4,3),M.iron,P,x,y+.45*s,z);
 for(let k=0;k<6;k++)put(B(.03,.35,.004),M.matte,P,x+rr(-.06,.06),y-.32*s,z+rr(-.06,.06),0,R()*3,0,1,1,1,pick(['#ffeb3b','#e91e63','#00bcd4','#ffffff']));}
const BR=['#e91e63','#00acc1','#fdd835','#fb8c00','#43a047','#1e88e5','#8e24aa'];
function flowerBuckets(P,sets){for(let i=0;i<5;i++){const x=-1.2+i*.6,cm=pick(sets);put(C(.16,.12,.3,12),M.gloss,P,x,1.02,.7,0,0,0,1,1,1,'#2f6fb0');
 for(let k=0;k<10;k++){const a=k/10*TAU,rd=k?.09:0;put(C(.008,.008,.45,4),M.small,P,x+Math.sin(a)*rd,1.3,.7+Math.cos(a)*rd,0,0,0,1,1,1,'#3c7a2a');put(G.sph,M.gloss,P,x+Math.sin(a)*rd*1.3,1.55+R()*.08,.7+Math.cos(a)*rd*1.3,0,0,0,.06,.06,.06,vary(pick(cm),.05));}}}
const tray=(P,x)=>put(B(.85,.03,.6),M.steel,P,x,.88,.7);
/* MX-11: produce crates and baskets. With a model, the procedural piles and basket slabs of that group are suppressed (kept hidden for the
   original look) and models tile the same area on the counter (0.855 m). The 'produce' group takes the stall's fruit colour; no random numbers are drawn. */
const __pMats={};function __pMat(hex,rough){const k=hex+rough;return __pMats[k]||(__pMats[k]=new THREE.MeshStandardMaterial({color:hex,roughness:rough,metalness:0,vertexColors:true}));}
function produce(P,key,x,z,w,d,cols,rough,procedural){const model=__ASSETS.hasModelSlots()&&__ASSETS.model(key);if(!model)return procedural();
 __VS.suppress++;try{procedural();}finally{__VS.suppress--;}
 produceTile(P,key,model,x,z,w,d,cols,rough);}
function produceTile(P,key,model,x,z,w,d,cols,rough){
 const cw=key==='produceCrate'?.58:.47,cd=key==='produceCrate'?.41:.47,nx=Math.max(1,Math.floor(w/cw)),nz=Math.max(1,Math.floor(d/cd)),ry=Math.atan2(P.elements[8],P.elements[0]);
 if(!__slotRoot.parent)scene.add(__slotRoot);
 for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const o=model.clone(true),hex=cols[(i*2+j+(x<0?0:1))%cols.length];o.traverse(m=>{if(m.isMesh&&m.material&&m.material.name==='produce')m.material=__pMat(hex,rough);});
  const v=new THREE.Vector3(x+(i-(nx-1)/2)*cw,.855,z+(j-(nz-1)/2)*cd).applyMatrix4(P);o.position.copy(v);o.rotation.y=ry+((i*5+j*3)%5-2)*.05;__slotRoot.add(o);}}
/* ChatGPT display crates (MX-26..28): a row of crates on the counter; the procedural goods they replace stay hidden for the original look. */
function display(P,key,xs,y,procedural){const model=__ASSETS.hasModelSlots()&&__ASSETS.model(key);if(!model)return procedural();
 __VS.suppress++;try{procedural();}finally{__VS.suppress--;}
 if(!__slotRoot.parent)scene.add(__slotRoot);const ry=Math.atan2(P.elements[8],P.elements[0]);
 xs.forEach(([x,z,t],i)=>{const o=model.clone(true);o.position.copy(new THREE.Vector3(x,y,z).applyMatrix4(P));o.rotation.y=ry+((i*3)%5-2)*.035;o.rotation.x=t||0;__slotRoot.add(o);});}
const GOODS={
 mangos:P=>{if(__ASSETS.hasModelSlots()&&__ASSETS.model('displayMango'))return display(P,'displayMango',[[-1.05,.7],[-.45,.7],[.45,.7],[1.05,.7]],.855,()=>{basket(P,-.75,.7,1.3,.65);basket(P,.75,.7,1.3,.65);pile(P,-.75,.7,1.2,.6,['#f2a516','#e66a1f','#f0b020'],.065,3,[1,.8,1.25]);pile(P,.75,.7,1.2,.6,['#9bb23a','#c2a02a','#b5b53a'],.06,3,[1,.8,1.25]);});
  const mo=__ASSETS.hasModelSlots()&&__ASSETS.model('produceBasket');const f=()=>{basket(P,-.75,.7,1.3,.65);basket(P,.75,.7,1.3,.65);pile(P,-.75,.7,1.2,.6,['#f2a516','#e66a1f','#f0b020'],.065,3,[1,.8,1.25]);pile(P,.75,.7,1.2,.6,['#9bb23a','#c2a02a','#b5b53a'],.06,3,[1,.8,1.25]);};if(!mo)f();else{__VS.suppress++;try{f();}finally{__VS.suppress--;}produceTile(P,'produceBasket',mo,-.75,.7,1.3,.65,['#f2a516','#e66a1f','#f0b020'],.45);produceTile(P,'produceBasket',mo,.75,.7,1.3,.65,['#9bb23a','#c2a02a','#b5b53a'],.45);}},
 limones:P=>{for(const x of[-1,0,1]){put(C(.22,.16,.14,14),M.gloss,P,x,.94,.7,0,0,0,1,1,1,'#c62828');pile(P,x,.7,.36,.36,['#4f9a2a','#5aa832','#3f8a22'],.035,4,[1,1,1],G.sph,1.0);}basket(P,0,.45,2.6,.2);pile(P,0,.45,2.5,.18,['#4f9a2a'],.035,1,[1,1,1],G.sph,.96);},
 jitomates:P=>{const mo=__ASSETS.hasModelSlots()&&__ASSETS.model('produceCrate');const f=()=>{basket(P,-.7,.7,1.4,.65);basket(P,.8,.7,1.1,.65);pile(P,-.7,.7,1.3,.6,['#d1281b','#c4201a','#e03a22'],.05,3);pile(P,.8,.7,1,.6,['#efe3d0','#e8d6c0','#c9a0b8'],.055,3);};if(!mo)f();else{__VS.suppress++;try{f();}finally{__VS.suppress--;}produceTile(P,'produceCrate',mo,-.7,.7,1.4,.65,['#d1281b','#c4201a','#e03a22'],.3);produceTile(P,'produceCrate',mo,.8,.7,1.1,.65,['#efe3d0','#e8d6c0','#c9a0b8'],.55);}},
 chiles:P=>{basket(P,-.75,.7,1.3,.65);basket(P,.75,.7,1.3,.65);for(let k=0;k<120;k++)put(G.caps,M.gloss,P,-.75+rr(-.58,.58),1.0+R()*.08,.7+rr(-.27,.27),Math.PI/2,R()*6,0,.016,.05,.016,vary(pick(['#7e130d','#9a1a10','#5a0f0a'])));for(let k=0;k<100;k++)put(G.caps,M.gloss,P,.75+rr(-.58,.58),1.0+R()*.07,.7+rr(-.27,.27),Math.PI/2,R()*6,0,.013,.04,.013,vary('#2f7a1d'));},
 aguacates:P=>{produce(P,'produceCrate',0,.7,2.6,.65,['#2c3d1a','#45561f','#22301a'],.8,()=>{basket(P,0,.7,2.6,.65);pile(P,0,.7,2.5,.6,['#2c3d1a','#45561f','#22301a'],.055,3,[1,1.3,1]);});},
 flores:P=>{for(let i=0;i<5;i++){const x=-1.2+i*.6,cm=pick([['#f28c0f','#f5b318'],['#c21d3b','#f2f0e6'],['#7a3ab0','#f2f0e6'],['#f28c0f']]);put(C(.16,.12,.3,12),M.gloss,P,x,1.02,.7,0,0,0,1,1,1,'#2f6fb0');
  for(let k=0;k<10;k++){const a=k/10*TAU,rd=k?.09:0;put(C(.008,.008,.45,4),M.small,P,x+Math.sin(a)*rd,1.3,.7+Math.cos(a)*rd,0,0,0,1,1,1,'#3c7a2a');put(G.sph,M.gloss,P,x+Math.sin(a)*rd*1.3,1.55+R()*.08,.7+Math.cos(a)*rd*1.3,0,0,0,.065,.05,.065,vary(pick(cm),.05));}}
  for(const x of[-2.05,2.05])for(let k=0;k<2;k++){put(C(.2,.16,.4,12),M.gloss,P,x,.2,1.1-k*.7,0,0,0,1,1,1,'#2f6fb0');for(let j=0;j<8;j++)put(G.sph,M.gloss,P,x+rr(-.15,.15),.5+rr(0,.15),1.1-k*.7+rr(-.15,.15),0,0,0,.07,.055,.07,vary('#f28c0f'));}},
 tortillas:P=>{for(let i=0;i<6;i++)put(C(.11,.11,.14,16),M.matte,P,-1.25+i*.3,.94,.85,0,0,0,1,1,1,'#e8d39a');for(const x of[-.9,.3,1.1]){put(C(.22,.18,.2,14),M.wicker,P,x,.97,.55);put(B(.4,.06,.4),M.matte,P,x,1.08,.55,0,.4,0,1,1,1,pick(['#c62828','#1565c0','#2e7d32']));}},
 pan:P=>{for(const x of[-1,0,1]){put(B(.85,.03,.6),M.steel,P,x,.88,.7);for(let i=0;i<4;i++)for(let j=0;j<3;j++){const px=x-.3+i*.2,pz=.53+j*.17;put(C(.075,.08,.04,12),M.matte,P,px,.92,pz,0,0,0,1,1,1,'#c98b45');put(G.hemi,M.matte,P,px,.94,pz,0,0,0,.075,.045,.075,pick(['#f0a7b8','#efe6d4','#6b3e22','#efe6d4']));}}},
 barro:P=>{for(let i=0;i<5;i++){const s=rr(.12,.2);put(G.pot,M.matte,P,-1.2+i*.6,.87,.7,0,R()*6,0,s,s*1.1,s,vary(pick(['#a8542c','#7e3b1d'])));}for(const x of[-2.05,2.05])for(let k=0;k<2;k++){const s=rr(.2,.28);put(G.pot,M.matte,P,x,0,1.1-k*.7,0,R()*6,0,s,s*1.1,s,vary(pick(['#a8542c','#7e3b1d'])));}},
 rebozos:P=>{const T=['#7a2236','#2b3a5c','#1f7a6a','#c2185b','#e65100','#4a148c','#f9a825'];for(let i=0;i<4;i++)for(let k=0;k<4;k++)put(B(.5,.05,.32),M.matte,P,-1.15+i*.75,.9+k*.05,.7,0,rr(-.1,.1),0,1,1,1,pick(T));for(const x of[-1.5,-1.05,1.05,1.5])put(B(.4,1.05,.02),M.matte,P,x,1.58,1.52,0,0,0,1,1,1,pick(T));},
 pinatas:P=>{for(const x of[-1.1,0,1.1])star(P,x,1.72,1.45,1,pick(BR),pick(BR));for(const x of[-.9,.9])star(P,x,1.15,.7,.6,pick(BR),pick(BR));},
 aguas:P=>{const L=['#7b0f1e','#efe6d4','#7a4a1f','#9fd14a','#ef5a6b'];for(let i=0;i<5;i++){put(C(.14,.14,.42,16),M.gloss,P,-1.2+i*.6,1.08,.7,0,0,0,1,1,1,L[i]);put(C(.1,.15,.06,12),M.gloss,P,-1.2+i*.6,1.32,.7,0,0,0,1,1,1,'#f0f0f0');}for(let k=0;k<6;k++)put(C(.04,.035,.09,8),M.gloss,P,1.4,.92+k*.06,1.0,0,0,0,1,1,1,'#ffffff');},
 sandias:P=>{display(P,'displayWatermelon',[[-1.08,.7],[-.5,.7],[.08,.7]],.855,()=>{for(let i=0;i<4;i++)put(G.sph2,M.gloss,P,-1.15+i*.45,1.06,.7,0,R(),0,.2,.17,.28,vary('#2f6b2a'));});put(G.hemi,M.gloss,P,.75,.88,.7,Math.PI/2,0,0,.18,.03,.15,'#e0414f');for(let i=0;i<3;i++)put(G.sph,M.gloss,P,1.05+i*.15,.95,.55+i*.15,0,R(),0,.08,.08,.16,vary('#e98a2c'));for(let i=0;i<2;i++){put(C(.08,.09,.2,8),M.matte,P,1.3,.98,.95-i*.3,0,0,0,1,1,1,'#c99a2d');put(G.cone,M.matte,P,1.3,1.18,.95-i*.3,0,0,0,.06,.2,.06,'#3c7a2a');}},
 especias:P=>{const cs=['#b5381a','#e3c13a','#6b3e22','#f28c0f','#7b0f1e','#a5160f','#c98b45'];for(let i=0;i<7;i++){const x=-1.25+i*.42;put(C(.18,.18,.04,14),M.steel,P,x,.89,.7);put(G.cone,M.matte,P,x,1.0,.7,0,0,0,.17,.2,.17,cs[i]);}for(const x of[-2.05,2.05]){put(C(.25,.22,.55,12),M.wicker,P,x,.275,1.2);put(C(.24,.24,.02,12),M.matte,P,x,.56,1.2,0,0,0,1,1,1,pick(cs));}},
 dulces:P=>{const cs=['#e91e63','#fdd835','#00acc1','#fb8c00','#43a047','#f0a7b8','#efe6d4','#6b3e22'];for(let i=0;i<10;i++)for(let j=0;j<4;j++)put(B(.13,.06,.12),M.gloss,P,-1.3+i*.29,.9,.45+j*.17,0,0,0,1,1,1,pick(cs));for(const x of[-1.2,1.2])put(C(.1,.1,.3,12),M.gloss,P,x,1.08,.95,0,0,0,1,1,1,pick(cs));},
 nopales:P=>{basket(P,-.7,.7,1.4,.65);pile(P,-.7,.7,1.3,.6,['#4d8a3a','#3f7a30'],.11,3,[1,.18,.75]);put(C(.2,.16,.25,12),M.gloss,P,.6,1.0,.7,0,0,0,1,1,1,'#2f6fb0');basket(P,1.15,.7,.6,.6);pile(P,1.15,.7,.55,.55,['#d1281b','#efe3d0'],.05,2);},
 quesos:P=>{for(let i=0;i<5;i++)for(let k=0;k<2;k++)put(C(.13,.13,.08,16),M.matte,P,-1.2+i*.55,.92+k*.08,.75,0,0,0,1,1,1,'#f4efe0');for(let i=0;i<6;i++)put(G.sph2,M.matte,P,-1+i*.4,.97,.45,0,R(),0,.08,.08,.08,'#f7f3e8');},
 cafe:P=>{for(const x of[-1,0,1]){put(C(.28,.24,.5,12),M.wicker,P,x,1.12,.7);put(C(.27,.27,.02,12),M.matte,P,x,1.38,.7,0,0,0,1,1,1,'#3a2214');}for(let k=0;k<6;k++)put(B(.12,.18,.08),M.matte,P,1.35,.96,.4+k*.12,0,0,0,1,1,1,'#a48a5c');},
 canastas:P=>{for(let i=0;i<4;i++){const s=rr(.18,.28);put(C(s,s*.8,s*.8,14),M.wicker,P,-1.1+i*.73,.87+s*.4,.7);}for(const x of[-1.4,-.7,.7,1.4]){put(C(.2,.2,.02,16),M.wicker,P,x,1.85,1.52,Math.PI/2,0,0);put(C(.09,.09,.08,12),M.wicker,P,x,1.85,1.56,Math.PI/2,0,0);}},
 tacos:P=>{put(C(.42,.42,.05,20),M.iron,P,-.6,.9,.6);put(C(.03,.03,1,6),M.steel,P,.7,1.35,.6);put(C(.13,.19,.55,12),M.matte,P,.7,1.25,.6,0,0,0,1,1,1,'#b8401a');put(G.sph2,M.gloss,P,.7,1.62,.6,0,0,0,.1,.12,.1,'#e3c13a');for(let i=0;i<4;i++)put(C(.06,.06,.08,10),M.gloss,P,-1.3+i*.15,.92,.95,0,0,0,1,1,1,pick(['#2e7d32','#c62828','#efe3d0','#4f9a2a']));
  for(const x of[-1.4,-.5,.5,1.4])put(C(.15,.13,.45,10),M.gloss,P,x,.225,2.75,0,0,0,1,1,1,'#c62828');},
 elotes:P=>{put(C(.32,.32,.5,16),M.steel,P,-.7,1.12,.6);display(P,'displayCorn',[[.22,.7],[.8,.7]],.89,()=>{for(let i=0;i<10;i++)put(C(.035,.035,.22,8),M.gloss,P,.3+(i%5)*.15,.92,.5+Math.floor(i/5)*.25,Math.PI/2,0,0,1,1,1,'#e9c63b');});for(let i=0;i<5;i++)put(B(.05,.02,.22),M.matte,P,1.1+i*.06,.89,.85,0,R(),0,1,1,1,'#b9c27a');},
 apples:P=>{for(const x of[-.8,.8]){const cs=x<0?['#c62828','#b71c1c','#d84315']:['#8bc34a','#9ccc65','#7cb342'];produce(P,'produceCrate',x,.7,1.2,.6,cs,.35,()=>{put(B(1.2,.25,.6),M.crate,P,x,.99,.7);pile(P,x,.7,1.1,.55,cs,.045,2,[1,.9,1],G.sph,1.1);});}},
 oranges:P=>{for(let i=0;i<6;i++){const x=-1.25+i*.5;put(C(.16,.11,.07,12),M.gloss,P,x,.9,.7,0,0,0,1,1,1,'#1e5fb4');pile(P,x,.7,.3,.3,['#f57c00','#fb8c00'],.045,3,[1,1,1],G.sph,.92);}},
 tulips:P=>flowerBuckets(P,[['#e53935','#c62828'],['#fdd835','#fbc02d'],['#f06292','#ec407a'],['#ffffff','#f5f5f5'],['#8e24aa']]),
 cheese:P=>{for(let i=0;i<4;i++){put(B(.5,.03,.4),M.wood,P,-1.1+i*.7,.86,.75,0,0,0,1,1,1,'#b08a5a');put(C(.16,.16,.12,18),M.matte,P,-1.1+i*.7,.94,.75,0,0,0,1,1,1,vary('#f2c14e',.04));}for(let i=0;i<8;i++)put(G.cone,M.matte,P,-1.2+i*.33,.92,.45,Math.PI/2,R(),0,.06,.12,.04,'#f6d27a');},
 sourdough:P=>{for(const x of[-1,0,1]){basket(P,x,.7,.85,.6);for(let k=0;k<5;k++)put(G.sph,M.matte,P,x+rr(-.28,.28),1.0+R()*.03,.7+rr(-.18,.18),0,R()*3,0,.13,.08,.1,vary('#a8682a',.05));}},
 pasty:P=>{for(const x of[-1,0,1]){tray(P,x);for(let i=0;i<4;i++)for(let j=0;j<2;j++)put(G.hemi,M.matte,P,x-.3+i*.2,.9,.58+j*.25,0,.3,0,.11,.06,.06,vary('#d89a4a',.04));}},
 doughnut:P=>{for(const x of[-1,0,1]){tray(P,x);for(let i=0;i<4;i++)for(let j=0;j<3;j++)put(G.torus,M.matte,P,x-.3+i*.2,.92,.53+j*.17,Math.PI/2,0,0,.055,.055,.055,pick(['#d89a4a','#f0a7b8','#6b3e22','#f4f1ea']));}},
 vinyl:P=>{for(const x of[-1,0,1]){put(B(.8,.35,.4),M.crate,P,x,1.03,.7);for(let k=0;k<12;k++)put(B(.31,.31,.006),M.matte,P,x,1.12,.55+k*.025,-.35,0,0,1,1,1,pick(BR.concat(['#111111','#f4f1ea','#3a3a3a'])));}},
 coffee:P=>{put(B(.6,.45,.45),M.steel,P,-.5,1.1,.6);put(B(.62,.06,.47),M.matte,P,-.5,1.36,.6,0,0,0,1,1,1,'#b71c1c');for(let k=0;k<2;k++)put(C(.03,.03,.08,8),M.iron,P,-.62+k*.24,.97,.88);for(let k=0;k<6;k++)put(C(.045,.04,.1,10),M.gloss,P,.5,.92+k*.1,.7,0,0,0,1,1,1,'#ffffff');put(C(.08,.08,.25,10),M.steel,P,.9,1.0,.6);},
 paper:P=>{for(let i=0;i<5;i++)for(let k=0;k<6;k++)put(B(.38,.012,.28),M.matte,P,-1.2+i*.6,.88+k*.012,.65,0,rr(-.05,.05),0,1,1,1,k===5?pick(['#f4f1ea','#f2d8c8','#e8e8e8']):'#e8e6e0');for(let i=0;i<8;i++)put(B(.22,.3,.01),M.gloss,P,-1.3+i*.37,1.15,.35,-.25,0,0,1,1,1,pick(BR));},
 sausageroll:P=>{for(const x of[-.6,.4]){put(B(.7,.03,.5),M.steel,P,x,.88,.7);for(let i=0;i<4;i++)for(let j=0;j<2;j++)put(G.caps,M.matte,P,x-.25+i*.17,.92,.6+j*.2,0,0,Math.PI/2,.035,.07,.035,vary('#d89a4a',.05));}},
 duckfood:P=>{for(let i=0;i<10;i++)put(B(.1,.14,.06),M.matte,P,-.9+i*.2,.95,.75,0,rr(-.2,.2),0,1,1,1,'#a48a5c');put(C(.15,.12,.25,12),M.gloss,P,.9,1.0,.6,0,0,0,1,1,1,'#2f6fb0');},
 eggs:P=>{for(let i=0;i<3;i++)for(let k=0;k<3;k++)put(B(.3,.07,.12),M.matte,P,-.45+i*.32,.86+k*.07,.55,0,0,0,1,1,1,'#9a9a92');put(B(.2,.14,.14),M.steel,P,.5,.89,.55,0,0,0,1,1,1,'#2e7d32');},
 honey:P=>{for(let i=0;i<10;i++)for(let k=0;k<2;k++){put(C(.045,.045,.1,10),M.gloss,P,-1.2+i*.26,.92,.55+k*.25,0,0,0,1,1,1,vary('#e0a020',.05));put(C(.048,.048,.02,10),M.matte,P,-1.2+i*.26,.98,.55+k*.25,0,0,0,1,1,1,'#f4f1ea');}},
 onigiri:P=>{for(let i=0;i<8;i++)for(let j=0;j<2;j++){put(C(.06,.06,.035,3),M.matte,P,-1.2+i*.33,.93,.55+j*.25,Math.PI/2,0,Math.PI/2,1,1,1,'#f8f6f0');put(B(.05,.04,.038),M.matte,P,-1.2+i*.33,.9,.55+j*.25,0,0,0,1,1,1,'#1a2a1a');}},
 melonpan:P=>{for(const x of[-1,0,1]){tray(P,x);for(let i=0;i<3;i++)for(let j=0;j<2;j++)put(G.hemi,M.matte,P,x-.25+i*.25,.9,.58+j*.24,0,0,0,.1,.07,.1,vary('#e8c870',.04));}},
 tofu:P=>{for(const x of[-.8,.4]){put(B(.9,.12,.55),M.steel,P,x,.93,.7);put(B(.86,.01,.51),M.gloss,P,x,.98,.7,0,0,0,1,1,1,'#9ac8d8');for(let i=0;i<3;i++)put(B(.18,.08,.12),M.matte,P,x-.28+i*.28,.98,.7,0,0,0,1,1,1,'#f8f6ee');}},
 flowers:P=>flowerBuckets(P,[['#e53935','#ffffff'],['#f8bbd0','#f48fb1'],['#fdd835'],['#ffffff','#9c27b0'],['#ff7043']]),
 mikan:P=>{for(let i=0;i<5;i++){const x=-1.2+i*.6;put(C(.2,.16,.08,14),M.wicker,P,x,.9,.65);pile(P,x,.65,.32,.32,['#f28c0f','#f5a020'],.04,3,[1,.85,1],G.sph,.94);}},
 taiyaki:P=>{put(B(1.2,.12,.5),M.iron,P,-.6,.93,.65);for(let i=0;i<11;i++)put(G.sph,M.matte,P,i<6?1.0-i*.12:-1+(i-6)*.2,i<6?.92:1.0,.65,0,Math.PI/2,0,.035,.02,.07,'#c88a3a');}
};
function canopyGeo(w,d,sag){const g=new THREE.PlaneGeometry(w,d,10,8);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const u=p.getX(i)/w+.5,v=p.getZ(i)/d+.5;p.setY(i,-sag*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)-.025*Math.sin(u*TAU*3+v*4)*Math.sin(Math.PI*v));}g.computeVertexNormals();return g;}
const CANOPY=canopyGeo(3.9,3.2,.14);
const TARPC=['#2b7bd1','#d6337a','#e98a1e','#2ea36b','#e0c02a','#8e3bc2'];
let vendMat=null;const mapMats={};
function getVendMat(){if(vendMat)return vendMat;const t=ctex(128,176,(g,w,h)=>{g.fillStyle='#1a1d22';g.fillRect(0,0,w,h);for(let r=0;r<4;r++)for(let c=0;c<6;c++){const x=8+c*19,y=10+r*36;g.fillStyle=`hsl(${(r*67+c*41)%360},70%,50%)`;g.fillRect(x,y,13,24);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x+2,y+2,3,20);g.fillStyle='#e8e8e8';g.fillRect(x,y+27,13,4);g.fillStyle='#3cff6a';g.fillRect(x+4,y+28,5,2);}g.fillStyle='#d8e4ee';g.fillRect(6,152,w-12,16);});
 vendMat=mat({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.75,roughness:.3});return vendMat;}
function getMapMat(title='WOODLAND TRAILS'){if(mapMats[title])return mapMats[title];const t=ctex(256,160,(g,w,h)=>{g.fillStyle='#e9e4cf';g.fillRect(0,0,w,h);g.fillStyle='#7aa86a';g.fillRect(8,30,w-16,h-38);g.strokeStyle='#e0c040';g.lineWidth=5;g.beginPath();g.moveTo(128,150);g.lineTo(128,95);g.lineTo(90,70);g.lineTo(60,40);g.moveTo(128,95);g.lineTo(175,70);g.lineTo(200,55);g.stroke();g.fillStyle='#4a86c6';g.beginPath();g.arc(200,60,14,0,TAU);g.fill();g.fillStyle='#c62828';g.beginPath();g.arc(128,145,6,0,TAU);g.fill();g.fillStyle='#2a3a1a';g.font='bold '+(title.length>16?15:20)+'px Arial, sans-serif';g.textAlign='center';g.fillText(title,w/2,22);});
 return mapMats[title]=mat({map:t,roughness:.6});}
/* Mexican market cloth (remastered look only; the original look keeps the old boxes/canopy via the hidden alt batches):
   faded canvas colours, a rougher fabric material, canopies with sag, pleats and drooping edges, back sheets with hanging folds.
   Sight-blocking, collision and positions are untouched. All cloth is merged into one mesh per material. */
const __mxClothMap=new Map();let __tarpMx=null;
const __h2=(a,b)=>{const h=Math.sin(a*12.9898+b*78.233)*43758.5453;return h-Math.floor(h);};
function __tarpMat(){if(__tarpMx)return __tarpMx;const m=M.tarp.clone();m.roughnessMap=null;m.roughness=.94;m.metalness=0;m.name='tarpMx';m.userData=Object.assign({},m.userData);return __tarpMx=m;}
/* sun-bleached market canvas: each game colour keeps its hue family (so stalls stay recognisable) at weathered-dye saturation */
const __CANVAS={'#2b7bd1':'#6d8290','#d6337a':'#a46a62','#e98a1e':'#b3875a','#2ea36b':'#7d8a6b','#e0c02a':'#b7a273','#8e3bc2':'#82707a'};
function __fade(hex,h){const c=new THREE.Color(__CANVAS[hex]||hex);if(!__CANVAS[hex])c.lerp(new THREE.Color(.45,.40,.32),.5);c.multiplyScalar(.9+.16*h);return c;}
const __canopyV=[[.13,0],[.19,1.7],[.25,3.1]].map(([sag,ph])=>{const w=3.9,d=3.2,g=new THREE.PlaneGeometry(w,d,16,12);g.rotateX(-Math.PI/2);const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const u=p.getX(i)/w+.5,v=p.getZ(i)/d+.5,sv=Math.max(0,Math.sin(Math.PI*v)),su=Math.max(0,Math.sin(Math.PI*u)),e=Math.pow(Math.abs(2*v-1),5);
  p.setY(i,-sag*su*sv-.032*Math.sin(u*TAU*4+ph)*Math.pow(sv,.6)-.075*e*su*su);}
 g.computeVertexNormals();return g;});
const __backV=[0,2.1,4.2].map(ph=>{const w=3.5,h=1.95,g=new THREE.PlaneGeometry(w,h,18,10),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const u=p.getX(i)/w+.5,t=Math.max(0,Math.min(1,1-(p.getY(i)/h+.5))),hang=Math.pow(t,.8);   // t: 0 at the top rail, 1 at the hem
  p.setZ(i,Math.max(0,.04*Math.sin(Math.PI*u)*Math.sin(Math.PI*Math.min(1,t*.95))+.028*hang*(.5+.5*Math.sin(u*TAU*5+ph))));}
 g.computeVertexNormals();return g;});
function __mxCloth(kind,cx,cz,P,x,y,z,rx,tint,mt){const h=__h2(cx,cz),h2=__h2(cz,cx+3.1),g=(kind==='back'?__backV:__canopyV)[Math.floor(h*3)%3].clone();
 const c=kind==='awn'?new THREE.Color(tint).multiplyScalar(.9+.14*h2):__fade(tint,h2);const raw=kind==='back'?new THREE.Color('#a4967c').lerp(c,.18).multiplyScalar(.93+.12*h2):null;
 const m=mat4(x,y,z,rx);m.premultiply(P);g.applyMatrix4(m);const n=g.attributes.position.count,ca=new Float32Array(n*3),local=(kind==='back'?__backV:__canopyV)[Math.floor(h*3)%3].attributes.position,t=new THREE.Color();
 for(let i=0;i<n;i++){const lx=local.getX(i),ly=local.getY(i),lz=local.getZ(i);
  if(raw){const hem=ly/1.95+.5;t.copy(hem<.22||hem>.93?c:raw).multiplyScalar((.8+.2*Math.min(1,lz/.045))*(.78+.22*Math.min(1,hem*1.6)));}   // unbleached canvas, dyed hem and top band, shaded folds, grubby foot
  else t.copy(c).multiplyScalar(1+1.6*(ly+.07));   // creases read darker, ridges lighter
  ca[i*3]=t.r;ca[i*3+1]=t.g;ca[i*3+2]=t.b;}g.setAttribute('color',new THREE.BufferAttribute(ca,3));
 const key=mt||__tarpMat();let L=__mxClothMap.get(key);if(!L)__mxClothMap.set(key,L=[]);L.push(g);}
function __flushMxCloth(){for(const[mt,L]of __mxClothMap){const m=mergeGeometries(L,false);if(!m)continue;const mesh=new THREE.Mesh(m,mt);mesh.castShadow=false;mesh.receiveShadow=false;mesh.name='mx-cloth';if(!__slotRoot.parent)scene.add(__slotRoot);__slotRoot.add(mesh);}__mxClothMap.clear();}
const __mxMats={};function __mxVar(base,tag,fn){const k=base.uuid+tag;if(!__mxMats[k]){const m=base.clone();fn(m);__mxMats[k]=m;}return __mxMats[k];}
const stalls=[];
function __stallBody(model,cx,cz,ry){if(!__slotRoot.parent)scene.add(__slotRoot);const o=model.clone(true),h=__h2(cx+1.3,cz),h2=__h2(cz,cx+7.7),wv=Math.floor(h*3)%3,sv=h2<.5?0:h2<.8?1:2;   // subtle per-stall timber and paint variation
 o.traverse(m=>{if(!m.isMesh||!m.material)return;const n=m.material.name;
  if(n==='wood'||n==='countertop')m.material=__mxVar(m.material,'w'+wv,mm=>mm.color.offsetHSL([-.012,0,.012][wv],[.0,.04,-.03][wv],[-.05,0,.045][wv]));
  else if(n==='steel'&&sv)m.material=__mxVar(m.material,'s'+sv,mm=>mm.color.set(sv===1?'#6f8fa2':'#a39b7c'));});o.position.set(cx,0,cz);o.rotation.y=ry;__slotRoot.add(o);}
function stall(cx,cz,ry,type,opt={}){
 const P=mat4(cx,0,cz,0,ry,0),st=opt.style||'market',food=opt.food||type==='tacos'||type==='elotes';const tc=opt.tarpC||pick(TARPC);
 /* MX-24: with a stall-body model (posts, rails, counter, legs, crates) those procedural parts are suppressed (kept hidden for the
    original look); canopy, oilcloth, back panel, goods, collision and random numbers run exactly as before. */
 const SB=st==='market'&&__ASSETS.hasModelSlots()&&__ASSETS.model('stallbody'),sup=f=>{if(!SB)return f();__VS.suppress++;try{return f();}finally{__VS.suppress--;}},MXC=!!SB&&E.style==='mx';
 let zone=zoneL(P,-1.75,1.75,-1.35,.27),foot=zoneL(P,-1.75,1.75,-1.3,1.55),vendorPos=wp(P,0,-.42),noVendor=false,frontZ=1.6,spotZ=1.9,spotX=[-.95,0,.95],goods=true;
 const table=()=>{if(food){wbox(P,M.plaster,-1.5,1.5,0,.86,.3,1.1,pick(['#c62828','#1565c0','#2e7d32']),1);put(B(3.1,.03,.9),M.steel,P,0,.875,.7);}
  else{const hm=pick(M.hule);sup(()=>put(B(3,.04,.8),M.wood,P,0,.82,.7));put(B(3.06,.012,.86),hm,P,0,.846,.7);put(B(3.06,.34,.012),hm,P,0,.68,1.13);for(const s of[-1,1])put(B(.012,.34,.86),hm,P,s*1.53,.68,.7);
   sup(()=>{for(const lx of[-1.4,1.4])for(const lz of[.36,1.04])put(C(.018,.018,.82,5),M.steel,P,lx,.41,lz);});}
  for(const sx of[-1,1]){sup(()=>{if(R()<.5)put(B(.55,.4,.42),M.crate,P,sx*1.35,.2,-.95);else put(B(.55,.32,.4),M.gloss,P,sx*1.35,.16,-.95,0,0,0,1,1,1,pick(['#c62828','#1565c0','#f9a825','#2e7d32']));
   if(R()<.6)put(B(.55,.4,.42),M.crate,P,sx*1.35,.6,-.95,0,rr(-.15,.15),0);});obsL(P,sx*1.35-.3,sx*1.35+.3,-1.2,-.7);}
  put(B(.24,.16,.008),pick(priceMats),P,rr(-1.2,1.2),1.0,1.07,-.3,0,0);obsL(P,-1.53,1.53,.27,1.14);};
 const signBoard=(y,z)=>{if(opt.sign)put(B(2.2,.42,.05),signMat(opt.sign[0],opt.sign[1],opt.sign[2]),P,0,y,z);};
 if(st==='market'){
  sup(()=>{for(const[x,z,h]of[[-1.75,-1.3,2.55],[1.75,-1.3,2.55],[-1.75,1.55,2.2],[1.75,1.55,2.2]])put(C(.022,.022,h,6),M.steel,P,x,h/2,z);
  put(C(.02,.02,3.5,6),M.steel,P,0,2.18,1.55,0,0,Math.PI/2);put(C(.02,.02,3.5,6),M.steel,P,0,2.53,-1.3,0,0,Math.PI/2);
  for(const x of[-1.75,1.75])put(C(.02,.02,2.88,6),M.steel,P,x,2.36,.12,Math.PI/2+.122);});
  if(SB)__stallBody(SB,cx,cz,ry);
  if(opt.tarp??R()<.55){sup(()=>put(CANOPY,M.tarp,P,0,2.43,.12,.122,0,0,1,1,1,tc));if(MXC)__mxCloth('canopy',cx,cz,P,0,2.43,.12,.122,tc);}else{const aw=pick(M.awn);sup(()=>put(CANOPY,aw,P,0,2.43,.12,.122));if(MXC)__mxCloth('awn',cx,cz,P,0,2.43,.12,.122,'#ddd3c2',aw);}
  table();put(C(.15,.13,.45,10),M.gloss,P,.6,.225,-.75,0,0,0,1,1,1,pick(['#c62828','#1565c0']));
  if(opt.back){sup(()=>put(B(3.5,1.95,.02),M.tarp,P,0,1.3,-1.32,0,0,0,1,1,1,tc));if(MXC)__mxCloth('back',cx,cz,P,0,1.3,-1.32,0,tc);sightObs.push(obsL(P,-1.75,1.75,-1.36,-1.26,{sight:true}));}}
 else if(st==='shop'){table();if(opt.tarp)put(CANOPY,M.tarp,P,0,2.55,-.05,.3,0,0,.92,1,.9,tc);else put(CANOPY,pick(M.awn),P,0,2.55,-.05,.3,0,0,.92,1,.9);
  zone=zoneL(P,-1.6,1.6,-1.3,.27);foot=zoneL(P,-1.75,1.75,-1.35,1.45);vendorPos=wp(P,0,-.5);}
 else if(st==='kiosk'){const t=opt.tint||'#7a5a3a';
  wbox(P,M.wood,-1.6,1.6,0,2.5,-1.6,-1.45,t,2);wbox(P,M.wood,-1.6,-1.45,0,2.5,-1.45,1.0,t,2);wbox(P,M.wood,1.45,1.6,0,2.5,-1.45,1.0,t,2);
  for(const[x0,x1,y0,y1]of wallRects(3.2,2.5,[{x0:-1.15,x1:1.15,y0:.88,y1:2.0}]))wbox(P,M.wood,x0,x1,y0,y1,.85,1.0,t,2);
  wbox(P,M.wood,-1.25,1.25,.82,.88,.3,1.18,'#6a4a2a',1);
  put(B(3.7,.08,1.85),M.roof,P,0,2.72,.4,.4,0,0,1,1,1,'#4a4a48');put(B(3.7,.08,1.85),M.roof,P,0,2.72,-1.0,-.4,0,0,1,1,1,'#4a4a48');wbox(P,M.wood,-1.6,1.6,2.5,2.95,-.5,-.2,t,2);
  signBoard(2.25,1.03);obsL(P,-1.65,1.65,-1.65,1.2);zone=null;vendorPos=wp(P,0,-.3);foot=zoneL(P,-1.6,1.6,-1.6,1.0);}
 else if(st==='van'){const t=opt.tint||'#f6c1d0';goods=false;
  for(const[x0,x1,y0,y1]of wallRects(4.8,2.25,[{x0:-1.1,x1:1.1,y0:.75,y1:1.75}]))wbox(P,M.paint,x0,x1,y0+.45,y1+.45,.35,.5,t,1);
  wbox(P,M.paint,-2.4,2.4,.45,2.7,-1.5,-1.35,t,1);wbox(P,M.paint,-2.4,-2.25,.45,2.7,-1.35,.35,t,1);wbox(P,M.paint,2.25,2.4,.45,2.7,-1.35,.35,t,1);wbox(P,M.paint,-2.45,2.45,2.7,2.8,-1.55,.55,'#ffffff',1);
  wbox(P,M.paint,2.4,3.4,.45,1.4,-1.5,.5,t,1);wbox(P,M.glass,2.45,3.3,1.4,2.0,-1.45,.45,'#ffffff');wbox(P,M.paint,2.4,3.0,2.0,2.1,-1.5,.5,t,1);
  wbox(P,M.paint,-2.4,2.4,.6,.75,.5,.53,'#5aa0d8',1);wbox(P,M.steel,-1.2,1.2,1.17,1.22,.5,.78,'#cccccc',1);
  for(const sx of[-1.6,2.8])for(const sz of[.5,-1.5])put(C(.35,.35,.25,14),M.iron,P,sx,.35,sz,Math.PI/2);
  put(G.cone,M.matte,P,0,3.25,-.5,Math.PI,0,0,.25,.7,.25,'#d9a55a');put(G.sph2,M.matte,P,0,3.65,-.5,0,0,0,.3,.25,.3,'#f8e0e8');
  obsL(P,-2.45,3.45,-1.6,.6);zone=null;vendorPos=wp(P,0,-.55);frontZ=1.0;spotZ=1.35;spotX=[-.8,0,.8];foot=zoneL(P,-2.4,3.4,-1.5,.5);}
 else if(st==='machine'){goods=false;noVendor=true;put(B(1.0,1.82,.72),M.paint,P,0,.91,0,0,0,0,1,1,1,opt.tint||'#e8e8e8');put(B(.86,1.2,.02),getVendMat(),P,0,1.15,.37);put(B(.86,.25,.04),M.dark,P,0,.3,.36);
  obsL(P,-.52,.52,-.38,.38);zone=null;frontZ=.7;spotZ=1.0;spotX=[0];foot=zoneL(P,-.5,.5,-.36,.36);}
 else if(st==='honesty'){noVendor=true;put(B(1.4,.04,.6),M.wood,P,0,.8,.55,0,0,0,1,1,1,'#8a6a45');for(const lx of[-.6,.6])for(const lz of[.32,.8])put(B(.05,.8,.05),M.wood,P,lx,.4,lz,0,0,0,1,1,1,'#6a5035');
  put(B(1.0,.3,.03),signMat('HONESTY BOX','#2e4a2a','#f2e6c8'),P,0,1.25,.3);put(B(.04,.5,.04),M.wood,P,-.45,1.05,.3);put(B(.04,.5,.04),M.wood,P,.45,1.05,.3);
  obsL(P,-.75,.75,.25,.9,{nav:false});zone=null;frontZ=1.45;spotZ=1.85;spotX=[-.4,.4];foot=zoneL(P,-.75,.75,.25,.9);}
 else if(st==='board'){goods=false;noVendor=true;for(const lx of[-.85,.85])put(B(.1,2.1,.1),M.wood,P,lx,1.05,0,0,0,0,1,1,1,'#6a5035');put(B(1.7,1.05,.06),getMapMat(opt.title),P,0,1.45,.05);put(B(1.9,.12,.3),M.wood,P,0,2.15,0,0,0,0,1,1,1,'#5a4030');put(B(.3,.25,.2),M.steel,P,.55,.85,.18,0,0,0,1,1,1,'#2e7d32');
  obsL(P,-.95,.95,-.15,.25);zone=null;frontZ=.7;spotZ=1.0;spotX=[-.4,.4];foot=zoneL(P,-.9,.9,-.1,.2);}
 else if(st==='cart'){goods=false;const t=opt.tint||'#2a3a2a';wbox(P,M.paint,-.8,.8,.3,.86,-.95,0,t,1);put(B(1.65,.04,1.0),M.steel,P,0,.87,-.47);for(const sx of[-.6,.6])put(C(.28,.28,.08,14),M.iron,P,sx,.28,.02,0,0,Math.PI/2);
  put(C(.02,.02,2.3,6),M.steel,P,.7,1.6,-.5);put(G.cone,M.matte,P,.7,2.6,-.5,0,0,0,1.3,.35,1.3,'#f2efe6');
  const PP=mat4(0,0,-.6);PP.premultiply(P);GOODS.coffee(PP);signBoard(.6,.02);
  obsL(P,-.85,.85,-1.0,.05);zone=zoneL(P,-1.3,1.3,-1.9,-1.0);vendorPos=wp(P,0,-1.45);frontZ=.35;spotZ=.6;spotX=[-.6,.4];foot=zoneL(P,-.85,.85,-1.0,0);}
 if(goods&&GOODS[type])GOODS[type](P);
 const S={type,item:type,style:st,P,ry,zone,foot,vendorPos,vendorYaw:ry,front:wp(P,0,frontZ),bought:false,vendor:null,noVendor,steam:!!opt.steam,photo:!!opt.photo,spots:spotX.map(x=>({p:wp(P,x,spotZ),yaw:ry+Math.PI,used:null}))};
 stalls.push(S);return S;}

/* papel picado & flags */
let ppIM=null,ppBase=[];const _o=new THREE.Object3D();
function swayFlags(t){if(!ppIM)return;for(let i=0;i<ppBase.length;i++){const b=ppBase[i];_o.position.set(b[0],b[1],b[2]);_o.scale.set(1,1,1);_o.rotation.set(Math.sin(t*2.1+i*.7)*.3,0,0);_o.updateMatrix();ppIM.setMatrixAt(i,_o.matrix);}ppIM.instanceMatrix.needsUpdate=true;}
