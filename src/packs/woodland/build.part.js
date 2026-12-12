/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
function buildWoods(){
 put(floorGeo(80,80,3),M.forest,null,0,0,-1);
 const W=E.walk;W.segs.forEach((s,i)=>{const[x1,z1,x2,z2,hw]=s,dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz);put(floorGeo(hw*2+.5,L+hw,2),M.gravel,null,(x1+x2)/2,.012+i*.0007,(z1+z2)/2,0,Math.atan2(dx,dz),0,1,1,1,'#d8cfbe');});
 for(const[x,z,r]of W.circles){const g=new THREE.CircleGeometry(r,40);g.rotateX(-Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*r/1.5,uv.getY(i)*r/1.5);put(g,M.forest,null,x,.02,z,0,0,0,1,1,1,'#b4d098');}
 put(floorGeo(22,13,2),M.gravel,null,0,.025,27.5,0,0,0,1,1,1,'#bdb5a6');
 const pond=new THREE.Mesh(new THREE.CylinderGeometry(3.6,3.6,.04,40),M.water);pond.position.set(18,.05,-18);pond.receiveShadow=true;scene.add(pond);
 put(lathe([[3.55,0],[3.95,0],[3.95,.08],[3.55,.08]],40),M.matte,null,18,0,-18,0,0,0,1,1,1,'#5a4a32');
 for(let k=0;k<44;k++){const a=R()*TAU,r=rr(3.4,3.9);put(C(.012,.012,rr(.6,1.1),3),M.small,null,18+Math.cos(a)*r,.4,-18+Math.sin(a)*r,rr(-.15,.15),0,rr(-.15,.15),1,1,1,vary('#6a8a3a'));}
 obs(14.6,21.4,-19.8,-16.2);obs(16.2,19.8,-21.4,-14.6);obs(15.4,20.6,-20.6,-15.4);
 const CC=['#c62828','#1565c0','#e0e0e0','#2e2e2e','#6a7a3a','#9e9e9e','#f9a825'];for(let k=0;k<4;k++)car(-9.6+k*2.6,30,0,pick(CC));for(let k=0;k<2;k++)car(-9.6+k*2.6,24.2,Math.PI,pick(CC));
 for(let x=-11;x<=11.01;x+=2.2)put(C(.06,.07,1.1,6),M.wood,null,x,.55,33.2,0,0,0,1,1,1,'#7a5a3a');put(B(22,.08,.06),M.wood,null,0,.75,33.2,0,0,0,1,1,1,'#7a5a3a');
 stall(-4.5,20.8,0,'map',{style:'board'});
 stall(8.3,26.2,-Math.PI/2,'icecream',{style:'van',tint:'#f6c1d0'});
 stall(-5.8,-.2,Math.PI/2,'coffee',{style:'kiosk',steam:true,tint:'#7a5a3a',sign:['CAFÉ','#2e4a2a','#f2e6c8']});
 stall(-5.8,4.4,Math.PI/2,'sausageroll',{style:'kiosk',steam:true,tint:'#6a4a2a',sign:['HOT FOOD','#5a2a1a','#f2e6c8']});
 picnic(3.5,-1.5);picnic(4,4.5);picnic(-2.4,-3.2);
 {const p=pathSide(W.segs[1],.55,2.3);stall(p.x,p.z,p.ry,'eggs',{style:'honesty'});}
 {const p=pathSide(W.segs[8],.5,2.7);stall(p.x,p.z,p.ry,'honey',{tarp:true,tarpC:'#2e6b3a'});}
 stall(18,-10.8,Math.PI,'duckfood',{style:'kiosk',tint:'#5a6a4a',sign:['DUCK FOOD','#1d3a5a','#f2e6c8']});
 for(const a of[.2,2.75,3.85]){const x=18+Math.cos(a)*5.7,z=-18+Math.sin(a)*5.7;bench(x,z,Math.atan2(18-x,-18-z));}
 for(const[x,z]of[[1.6,10],[-15.5,-14],[14.5,-14.5],[-18,-31.5]]){put(C(.07,.07,1.9,6),M.wood,null,x,.95,z,0,0,0,1,1,1,'#6a5035');put(B(.9,.15,.04),M.wood,null,x+.3,1.65,z,0,R()*3,0,1,1,1,'#8a6a45');put(B(.9,.15,.04),M.wood,null,x-.3,1.4,z,0,R()*3,0,1,1,1,'#8a6a45');obs(x-.1,x+.1,z-.1,z+.1);}
 for(const gx of[-18,18]){for(const s of[-1,1])put(B(.2,2.6,.2),M.wood,null,gx+s*2.1,1.3,-34.6,0,0,0,1,1,1,'#5a4030');}
 put(B(4.6,.5,.1),signMat('NORTH GATE','#2e4a2a','#f2e6c8'),null,-18,2.45,-34.55);
 for(const[a,b]of[[-33,-20.2],[-15.8,15.8],[20.2,33]]){put(B(b-a,.08,.06),M.wood,null,(a+b)/2,.55,-34.6,0,0,0,1,1,1,'#7a5a3a');put(B(b-a,.08,.06),M.wood,null,(a+b)/2,.95,-34.6,0,0,0,1,1,1,'#7a5a3a');for(let x=a;x<=b;x+=2.5)put(C(.06,.07,1.1,6),M.wood,null,x,.55,-34.6,0,0,0,1,1,1,'#7a5a3a');}
 const nearStall=(x,z,m)=>stalls.some(s=>x>s.foot.x0-m&&x<s.foot.x1+m&&z>s.foot.z0-m&&z<s.foot.z1+m);
 for(let i=0;i<900&&TREES.length<280;i++){const x=rr(-33,33),z=rr(-35,33.5);if(walkable(x,z,-2.3)||Math.hypot(x-18,z+18)<8.6||nearStall(x,z,2))continue;let bad=false;for(const t of TREES)if(Math.abs(t[0]-x)<2.4&&Math.abs(t[1]-z)<2.4){bad=true;break;}if(bad)continue;
  if(R()<.62)broadTree(x,z,rr(.85,1.35),CLUMPL,4);else conifer(x,z,rr(.9,1.4));}
 for(let i=0;i<320;i++){const x=rr(-33,33),z=rr(-35,33);if(walkable(x,z,-.8)||nearStall(x,z,.5))continue;put(pick(CLUMPL),M.small,null,x,.15,z,0,R()*6,0,rr(.4,.8),rr(.2,.35),rr(.4,.8),vary(pick(['#3f6a2a','#4f7a30','#5a7a2a']),.06));}
 for(let i=0;i<28;i++){const x=rr(-33,33),z=rr(-35,33);if(walkable(x,z,-.8))continue;for(let k=0;k<12;k++)put(G.sph,M.small,null,x+rr(-1,1),.12,z+rr(-1,1),0,0,0,.05,.08,.05,vary('#5a5ad8',.05));}
 for(let i=0;i<10;i++){const x=rr(-32,32),z=rr(-34,32);if(walkable(x,z,-1.6)||nearStall(x,z,1))continue;put(C(.28,.32,rr(3,5),10),M.wood,null,x,.28,z,0,R()*3,Math.PI/2,1,1,1,'#6a5038');obs(x-.6,x+.6,z-.6,z+.6);}
 for(let i=0;i<18;i++){const x=rr(-32,32),z=rr(-34,32);if(walkable(x,z,-1.2))continue;const s=rr(.3,.8);put(pick(CLUMPL),M.matte,null,x,s*.4,z,0,R()*6,0,s,s*.7,s,vary('#8a8a82',.05));obs(x-s*.7,x+s*.7,z-s*.7,z+s*.7);}
 const ring=new THREE.Mesh(new THREE.CylinderGeometry(52,52,26,64,1,true),new THREE.MeshLambertMaterial({color:0x2a3a24,side:THREE.BackSide}));ring.position.y=11;scene.add(ring);
 for(const o of[[-60,-34,-60,60],[34,60,-60,60],[-60,60,34,60],[-60,60,-60,-36.2]])obs(o[0],o[1],o[2],o[3],{sight:true});
 E.mapExtra=mg=>{mg.fillStyle='#4a86a6';mg.beginPath();mg.arc(18,-18,3.6,0,TAU);mg.fill();mg.fillStyle='#6a6a62';mg.fillRect(-11,21,22,12);};}

const JP_SHOPS=[['八百屋','#2e6b3a','#ffffff'],['パン','#8a4a1a','#fff3d6'],['花','#c2185b','#ffffff'],['豆腐','#1d3a6a','#ffffff'],['薬局','#1565c0','#ffffff'],['本屋','#5a3a2a','#f2e6c8'],['喫茶','#3a2a1a','#f2c060'],['クリーニング','#00838f','#ffffff'],['理容','#b71c1c','#ffffff'],['米','#6a5a2a','#ffffff'],['電器','#2a2a2a','#ffd23f'],['酒','#1a1a1a','#f2e6c8']];
function vSignMat(text,bg,fg){return mat({roughness:.6,map:ctex(128,512,(g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';const ch=[...text],fs=Math.min(96,440/ch.length);g.font=`bold ${fs}px "Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif`;ch.forEach((c,i)=>g.fillText(c,w/2,h/2+(i-(ch.length-1)/2)*fs*1.05));})});}
function jpBuilding(cx,cz,w,d,h,ry,opt={}){
 const P=mat4(cx,0,cz,0,ry,0),fz=d/2,T=.25,k=R(),wm=opt.bright?M.plaster:k<.45?M.siding:k<.8?M.plaster:M.wood,tile=wm===M.wood?2:3;
 const wt=wm===M.wood?vary('#7a5a3a',.04):opt.bright?'#ffffff':vary(pick(['#f2efe8','#e6e2d8','#d8dde0','#e8dcc8','#c8ccc8','#efe8dc']),.02);
 const shop=opt.shop??R()<.6,ops=[];
 if(shop)ops.push({x0:-w/2+.3,x1:w/2-.3,y0:0,y1:2.6,kind:'shop'});else{ops.push({x0:-w/2+.5,x1:-w/2+1.5,y0:0,y1:2.1,kind:'door'});if(w>3.8)ops.push({x0:-w/2+2.1,x1:Math.min(w/2-.4,-w/2+3.6),y0:.9,y1:2.0,kind:'win'});}
 const floors=h>7.5?2:1;for(let f=0;f<floors;f++){const y0=3.3+f*2.8;ops.push({x0:-w/2+.5,x1:w/2-.5,y0:y0+.5,y1:y0+1.8,kind:'up'});}
 wbox(P,wm,-w/2,w/2,0,h,-d/2,fz-T,wt,tile);for(const[x0,x1,y0,y1]of wallRects(w,h,ops))wbox(P,wm,x0,x1,y0,y1,fz-T,fz,wt,tile);
 const rz=fz-T;wbox(P,M.plaster,-w/2,w/2,2.95,3.15,fz,fz+.06,'#b8b4ac');
 for(const o of ops){const{x0,x1,y0,y1}=o,mx=(x0+x1)/2;
  if(o.kind==='shop'){const s=opt.sign||pick(JP_SHOPS);put(B(x1-x0,y1,.04),opt.bright?M.shopBright:pick(M.shop),P,mx,y1/2,rz+.03);
   if(!opt.bright){wbox(P,M.shutter,x0,x1,y1-.5,y1,rz+.04,rz+.1,'#ffffff',1);for(let q=0;q<4;q++)put(B((x1-x0)/4-.03,.55,.01),M.matte,P,x0+(x1-x0)*(q+.5)/4,y1-.3,fz+.02,0,0,0,1,1,1,s[1]);}
   else{wbox(P,M.paint,-w/2,w/2,2.6,2.95,fz,fz+.1,'#ffffff',1);wbox(P,M.paint,-w/2,w/2,2.7,2.78,fz+.1,fz+.12,'#1e88e5',1);wbox(P,M.paint,-w/2,w/2,2.82,2.9,fz+.1,fz+.12,'#43a047',1);}
   put(B(x1-x0+.2,.5,.08),signMat(s[0],s[1],s[2]),P,mx,y1+.3,fz+.05);put(B(.12,1.5,.5),vSignMat(s[0],s[1],s[2]),P,R()<.5?x0:x1,y1+1.45,fz+.35);
   put(B(x1-x0+.3,.05,1.0),M.shutter,P,mx,3.1,fz+.5,.25,0,0,1,1,1,vary(pick(['#8a9aa8','#7a8a6a','#a85a3a','#c8c8c0'])));}
  else if(o.kind==='door'){wbox(P,M.steel,x0,x1,y0,y1,rz,rz+.05,'#9aa0a8',1);wbox(P,M.glass,x0+.15,x1-.15,1.2,1.9,rz+.05,rz+.07,'#ffffff');for(let q=0;q<3;q++)plantPot(P,x1+.35+q*.38,fz+.3,rr(.7,1.1));}
  else{wbox(P,M.glass,x0,x1,y0,y1,rz+.05,rz+.08,'#ffffff');wbox(P,M.steel,x0,x1,y0,y0+.05,rz+.05,fz,'#b8bcc0',1);wbox(P,M.steel,x0,x1,y1-.05,y1,rz+.05,fz,'#b8bcc0',1);wbox(P,M.steel,mx-.02,mx+.02,y0,y1,rz+.08,rz+.11,'#b8bcc0',1);
   if(o.kind==='up'&&R()<.6){wbox(P,M.plaster,x0-.1,x1+.1,y0-.55,y0-.45,fz,fz+.8,'#d8d4cc');for(let x=x0;x<=x1+.01;x+=.12)put(C(.01,.01,.8,4),M.steel,P,x,y0-.05,fz+.76);put(B(x1-x0+.2,.03,.03),M.steel,P,mx,y0+.35,fz+.76);
    if(R()<.5){put(C(.015,.015,x1-x0,5),M.steel,P,mx,y0+1.1,fz+.55,0,0,Math.PI/2);for(let q=0;q<4;q++)put(B(.35,.5,.01),M.matte,P,x0+.3+q*(x1-x0-.6)/3,y0+.83,fz+.55,0,0,0,1,1,1,vary(pick(['#ffffff','#a8c8e8','#e8a8b8','#f2e6a8'])));}}
   if(o.kind==='up'&&x1+.95<w/2&&R()<.6)put(B(.75,.55,.28),M.matte,P,x1+.5,y0+.3,fz+.15,0,0,0,1,1,1,'#ecebe6');}}
 if(R()<.55){const rh=1.4,a=Math.atan2(rh,d/2);put(B(w+.5,.1,d/2+.8),M.roof,P,0,h+rh/2,d/4+.2,a,0,0,1,1,1,vary('#5a6068',.04));put(B(w+.5,.1,d/2+.8),M.roof,P,0,h+rh/2,-d/4-.2,-a,0,0,1,1,1,vary('#5a6068',.04));}
 else{wbox(P,M.plaster,-w/2,w/2,h,h+.5,fz-.15,fz,wt);if(R()<.4)put(C(.5,.5,1,12),M.matte,P,rr(-w/2+1,w/2-1),h+.5,0,0,0,0,1,1,1,'#d8d8d0');}}
