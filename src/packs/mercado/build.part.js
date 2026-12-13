/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
function buildMercado(){
 const half=Math.PI/2;
put(floorGeo(44,48),M.cobble,null,0,0,0);
put(floorGeo(5,12.5),M.cobble,null,0,0,30.2);
put(floorGeo(12.5,4),M.cobble,null,28.2,0,0);
put(floorGeo(19,4.5,3),M.flag,null,0,.012,-21.75);
put(floorGeo(2.8,43,3),M.flag,null,-20.6,.012,0);
 mountains();
row(-24,24,(z,w)=>building(-26,z,w,8,rr(5.8,8.5),Math.PI/2,{}));
obs(-40,-22,-60,60,{sight:true});
row(-24,-2,(z,w)=>building(28,z,w,12,rr(5,8.5),-Math.PI/2));
row(2,24,(z,w)=>building(28,z,w,12,rr(5,8.5),-Math.PI/2));
obs(22,40,-60,-2,{sight:true});obs(22,40,2,60,{sight:true});obs(34,40,-2,2,{sight:true});
row(-24,-2.5,(x,w)=>building(x,30,w,12,rr(5.5,8.5),Math.PI));
row(2.5,24,(x,w)=>building(x,30,w,12,rr(5.5,8.5),Math.PI));
obs(-40,-2.5,24,60,{sight:true});obs(2.5,40,24,60,{sight:true});obs(-2.5,2.5,36,60,{sight:true});
wbox(null,M.plaster,-2.6,2.6,4,7.4,24,26,'#d9a441');wbox(null,M.plaster,-2.7,2.7,3.85,4.05,23.95,26.05,'#efe7d6');
put(B(1.1,.34,.03),plateMat('CALLE HIDALGO'),null,-3.7,3.3,23.93,0,Math.PI,0);
row(-24,-9.5,(x,w)=>building(x,-28,w,8,rr(5.5,8),0));
row(9.5,24,(x,w)=>building(x,-28,w,8,rr(5.5,8),0));
obs(-40,40,-60,-24,{sight:true});
put(B(.1,6,4),M.glow,null,34,3,0);put(B(5,6,.1),M.glow,null,0,3,36);
put(B(1.1,.34,.03),plateMat('CALLEJÓN DEL SOL'),null,21.96,3.2,-2.9,0,-Math.PI/2,0);
{const shp=new THREE.Shape();shp.moveTo(-21.5,-.05);shp.lineTo(21.5,-.05);shp.lineTo(21.5,4.4);shp.lineTo(-21.5,4.4);shp.lineTo(-21.5,-.05);
 const bays=12,pw=.55,bw=(43-(bays+1)*pw)/bays,r=bw/2,spr=2.45;const piers=[];
 for(let k=0;k<bays;k++){const c=-21.5+pw+k*(bw+pw)+r;const hp=new THREE.Path();hp.moveTo(c-r,0);hp.lineTo(c+r,0);hp.lineTo(c+r,spr);hp.absarc(c,spr,r,0,Math.PI,false);hp.lineTo(c-r,0);shp.holes.push(hp);}
 for(let k=0;k<=bays;k++)piers.push(-21.5+pw/2+k*(bw+pw));
 const eg=new THREE.ExtrudeGeometry(shp,{depth:.45,bevelEnabled:false,curveSegments:14});const uv=eg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/3,uv.getY(i)/3);
 put(eg,M.plaster,null,-19.175,0,0,0,-Math.PI/2,0,1,1,1,'#c9563e');
 for(const pz of piers){wbox(null,M.stone,-19.7,-19.1,0,.4,pz-.33,pz+.33,'#d8cfbc');wbox(null,M.stone,-19.68,-19.12,spr-.12,spr,pz-.31,pz+.31,'#e9e1cf');obs(-19.65,-19.15,pz-.3,pz+.3);}
 wbox(null,M.plaster,-22,-19.1,4.4,4.62,-21.6,21.6,'#efe7d6');wbox(null,M.stone,-22.05,-19.05,4.62,4.72,-21.7,21.7,'#d8cfbe');
 for(let z=-21.2;z<=21.2;z+=.7)put(B(2.9,.14,.13),M.wood,null,-20.6,4.33,z,0,0,0,1,1,1,'#7a5233');
 put(B(2.9,.06,43),M.wood,null,-20.6,4.24,0,0,0,0,1,1,1,'#5a3a22');
 for(const z of[-14,-4.5,6,15.5]){put(C(.32,.32,.03,16),M.steel,null,-20.7,.74,z);put(C(.03,.03,.72,6),M.steel,null,-20.7,.37,z);put(C(.2,.2,.02,10),M.steel,null,-20.7,.01,z);
  for(const dz of[-.55,.55]){put(B(.4,.04,.4),M.matte,null,-20.7,.45,z+dz,0,0,0,1,1,1,'#b71c1c');put(B(.4,.42,.04),M.matte,null,-20.7,.68,z+dz*1.45,0,0,0,1,1,1,'#b71c1c');for(const lx of[-.17,.17])for(const lz of[-.17,.17])put(C(.012,.012,.45,5),M.steel,null,-20.7+lx,.22,z+dz+lz);}
  obs(-21.2,-20.2,z-1,z+1);}}
{__VS.hero='church';   // hero material context (core/hybrid.js)
 const P=mat4(0,0,-24),Y='#e2b54e',W='#f1e9d6',T=.4;
 const ops=[{x0:-1.6,x1:1.6,y0:0,y1:5.8},{x0:-1.25,x1:1.25,y0:7.4,y1:9.9}];
 for(const[x0,x1,y0,y1]of wallRects(19,12,ops))wbox(P,M.plaster,x0,x1,y0,y1,-T,0,Y);
 wbox(P,M.plaster,-9.5,9.5,0,12,-24,-T,Y);wbox(P,M.plaster,-6.5,6.5,0,10,-26,-24,Y);
 put(ext(archShape(1.6,4.2,5.8),T),M.plaster,P,0,0,-T,0,0,0,1,1,1,Y);
 wbox(P,M.wood,-1.6,1.6,0,4.2,-T,-T+.08,'#5a3420',1);put(new THREE.CircleGeometry(1.6,20,0,Math.PI),M.wood,P,0,4.2,-T+.06,0,0,0,1,1,1,'#5a3420');
 for(let k=-1.4;k<1.5;k+=.7)wbox(P,M.wood,k-.03,k+.03,.2,4,-T+.08,-T+.12,'#3e2414',1);
 put(ext(archBand(1.6,2.1,4.2),.16),M.stone,P,0,0,0,0,0,0,1,1,1,'#e8dfcc');
 put(ext(archShape(1.25,8.65,9.9),T),M.plaster,P,0,0,-T,0,0,0,1,1,1,Y);
 wbox(P,M.glass,-1.25,1.25,7.4,9.9,-T+.02,-T+.06,'#ffffff');put(ext(archBand(1.25,1.55,1.25),.14),M.stone,P,0,7.4,0,0,0,0,1,1,1,'#e8dfcc');
 for(const x of[-5.4,-3.2,3.2,5.4]){wbox(P,M.stone,x-.32,x+.32,0,11.6,0,.22,'#e8dfcc');wbox(P,M.stone,x-.42,x+.42,0,.6,0,.3,'#d8cfbc');wbox(P,M.stone,x-.42,x+.42,11.3,11.6,0,.3,'#d8cfbc');}
 for(const x of[-4.3,4.3]){wbox(P,M.dark,x-.5,x+.5,2.62,4.2,0,.015,'#ffffff');put(new THREE.CircleGeometry(.5,12,0,Math.PI),M.dark,P,x,4.2,.015);
  put(G.caps,M.stone,P,x,3.25,-.05,0,0,0,.2,.45,.16,'#e3dccb');put(G.sph,M.stone,P,x,3.95,-.05,0,0,0,.13,.15,.13,'#e3dccb');wbox(P,M.stone,x-.6,x+.6,2.5,2.62,-.25,.12,'#d8cfbc');}
 wbox(P,M.stone,-9.6,9.6,11.6,12.1,-1.6,.35,'#e8dfcc');wbox(P,M.plaster,-4,4,12.1,14.1,-1.2,0,Y);wbox(P,M.plaster,-2,2,14.1,15.9,-1.2,0,Y);wbox(P,M.stone,-4.15,4.15,14.0,14.2,-1.3,.12,'#e8dfcc');
 wbox(P,M.dark,-.45,.45,14.3,15.1,0,.015,'#ffffff');put(new THREE.CircleGeometry(.45,12,0,Math.PI),M.dark,P,0,15.1,.015);put(G.bell,M.bronze,P,0,14.45,.25,0,0,0,.7,.7,.7);
 wbox(P,M.stone,-.09,.09,15.9,17.2,-.7,-.5,'#e8dfcc');wbox(P,M.stone,-.4,.4,16.6,16.78,-.7,-.5,'#e8dfcc');
 for(const s of[-1,1]){const tx=s*7.75;wbox(P,M.plaster,tx-1.8,tx+1.8,0,12.4,-3.6,.2,Y);wbox(P,M.stone,tx-1.95,tx+1.95,12.2,12.5,-3.75,.35,'#e8dfcc');
  for(const[px,pz]of[[-1.45,-.35],[1.45,-.35],[-1.45,-3.25],[1.45,-3.25]])wbox(P,M.plaster,tx+px-.35,tx+px+.35,12.5,16.2,pz>-1?-.5:-3.6,pz>-1?.2:-2.9,Y);
  for(const[ax,az,ry]of[[0,.2,0],[0,-3.6,Math.PI],[-1.8,-1.7,-Math.PI/2],[1.8,-1.7,Math.PI/2]]){put(ext(archShape(1.1,14.6,16.2),.12),M.plaster,P,tx+ax,0,az,0,ry,0,1,1,1,Y);}
  put(G.bell,M.bronze,P,tx,13.6,-1.8,0,0,0,1.1,1.1,1.1);
  wbox(P,M.stone,tx-1.95,tx+1.95,16.2,16.5,-3.75,.35,'#e8dfcc');put(C(1.5,1.7,1.0,12),M.plaster,null,tx,17,-25.8,0,0,0,1,1,1,W);
  put(G.hemi,M.tile,null,tx,17.5,-25.8,0,0,0,1.5,1.45,1.5);put(C(.25,.28,.7,8),M.plaster,null,tx,19.3,-25.8,0,0,0,1,1,1,W);put(B(.08,.8,.08),M.iron,null,tx,20.05,-25.8);put(B(.45,.08,.08),M.iron,null,tx,20.2,-25.8);}
 put(C(3.2,3.2,2,16),M.plaster,null,0,11,-36,0,0,0,1,1,1,Y);put(G.hemi,M.tile,null,0,12,-36,0,0,0,3.2,3,3.2);put(C(.5,.6,1.2,8),M.plaster,null,0,15.4,-36,0,0,0,1,1,1,W);
 for(let k=0;k<3;k++)wbox(P,M.stone,-3.2+k*.25,3.2-k*.25,0,.16+k*.16,.2,1.45-k*.4,'#d8cfbe');
 obs(-3.3,3.3,-24,-22.5);__VS.hero=null;}
/* MX-08 water fit: with a fountain model, the procedural water, falling sheet, ripple rings and spray move to the
   model's real bowls (pack.json uses.models.fountain.water); the original look puts them back exactly. */
globalThis.__ftn={r0:1.0,rk:.45,y0:1.66,yk:1.45,ring:1.12};
function __fountainFit(o){const fw=__ASSETS.hasModelSlots()&&__ASSETS.model('fountain')&&(__ASSETS.slotOptions('fountain')||{}).water;if(!fw)return;
 const keep=m=>({p:m.position.clone(),s:m.scale.clone(),r:m.rotation.y}),orig={basin:keep(o.basin),bowl:keep(o.bowl),sheet:keep(o.sheet)},o0={...globalThis.__ftn};
 const extra=[];
 if(fw.upper){const d=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.02,24),M.water);d.scale.set(fw.upper.r,1,fw.upper.r);d.position.y=fw.upper.y;scene.add(d);extra.push(d);}
 if(fw.upperSheet){const u=fw.upperSheet,h=u.top-u.bottom,s=new THREE.Mesh(new THREE.CylinderGeometry(u.rTop,u.rBottom,h,20,1,true),o.sheetMat);s.position.y=(u.top+u.bottom)/2;scene.add(s);extra.push(s);}
 const fit=r=>{const set=(m,k)=>{m.position.copy(k.p);m.scale.copy(k.s);m.rotation.y=k.r;};
  set(o.basin,orig.basin);set(o.bowl,orig.bowl);set(o.sheet,orig.sheet);Object.assign(globalThis.__ftn,o0);extra.forEach(m=>m.visible=r);
  if(!r)return;
  o.basin.position.y=fw.basin.y;o.basin.scale.set(fw.basin.r/2.2,1,fw.basin.r/2.2);if(fw.basin.rot!=null)o.basin.rotation.y=fw.basin.rot;
  o.bowl.position.y=fw.bowl.y;o.bowl.scale.set(fw.bowl.r/.98,1,fw.bowl.r/.98);
  const sh=fw.sheet,k=(sh.rTop/1.02+sh.rBottom/1.12)/2;o.sheet.position.y=(sh.top+sh.bottom)/2;o.sheet.scale.set(k,(sh.top-sh.bottom)/1.22,k);
  Object.assign(globalThis.__ftn,{r0:fw.spray.r,rk:fw.spray.spread||.35,y0:fw.spray.y,yk:(fw.spray.y-fw.basin.y)/.81,ring:fw.ring});};
 (globalThis.__modelFits=globalThis.__modelFits||[]).push(fit);fit(true);}
__slotBlock('fountain',()=>{   // MX-08: a fountain model replaces the stone; water, collision and spray stay as they are
for(let i=0;i<8;i++){const a=i*Math.PI/4+Math.PI/8;put(B(1.95,.55,.34),M.stone,null,Math.sin(a)*2.31,.275,Math.cos(a)*2.31,0,a,0,1,1,1,'#e3dccb');put(B(2.0,.08,.46),M.stone,null,Math.sin(a)*2.33,.59,Math.cos(a)*2.33,0,a,0,1,1,1,'#d8cfbc');}
put(G.ped,M.stone,null,0,0,0,0,0,0,1.1,1.3,1.1,'#e3dccb');put(G.bowl,M.stone,null,0,1.62,0,0,0,0,1.05,1.1,1.05,'#e3dccb');put(G.ped,M.stone,null,0,1.75,0,0,0,0,.45,.5,.45,'#e3dccb');put(G.bowl,M.stone,null,0,2.42,0,0,0,0,.5,.7,.5,'#e3dccb');put(G.sph,M.stone,null,0,2.62,0,0,0,0,.12,.16,.12,'#e3dccb');},{x:0,z:0});
const waterMesh=new THREE.Mesh(new THREE.CylinderGeometry(2.2,2.2,.04,8),M.water);waterMesh.position.y=.42;waterMesh.rotation.y=Math.PI/8;waterMesh.receiveShadow=true;scene.add(waterMesh);
{const wm=new THREE.MeshStandardMaterial({color:0xcfe8f0,roughness:.1,transparent:true,opacity:.35,depthWrite:false});const sheet=new THREE.Mesh(new THREE.CylinderGeometry(1.02,1.12,1.22,24,1,true),wm);sheet.position.y=1.06;scene.add(sheet);M.sheet=wm;
 const disk=new THREE.Mesh(new THREE.CylinderGeometry(.98,.98,.02,24),M.water);disk.position.y=1.9;scene.add(disk);
 __fountainFit({basin:waterMesh,bowl:disk,sheet,sheetMat:wm});}
obs(-2.6,2.6,-2.6,2.6);
 for(const[x,z]of[[5,0],[-5,0],[0,5],[0,-5]])bench(x,z,Math.atan2(-x,-z));
for(const[x,z]of[[-4.6,-11.5],[4.6,-11.5],[-4.6,11.5],[4.6,11.5]]){
 put(C(.13,.2,3,8),M.matte,null,x,1.5,z,0,0,0,1,1,1,'#5b4330');put(C(.205,.215,1.0,8),M.plaster,null,x,.5,z,0,0,0,1,1,1,'#f4f1ea');
 for(let k=0;k<12;k++){const a=R()*TAU,rd=rr(0,1.5),y=rr(3,4.8);put(pick(CLUMPS),M.leaf,null,x+Math.cos(a)*rd,y,z+Math.sin(a)*rd,0,R()*6,0,rr(.9,1.4),rr(.7,1.0),rr(.9,1.4),vary(pick(['#3b6a2a','#46772f','#335d25']),.06));}
 put(C(.05,.08,1.6,5),M.matte,null,x+.4,3,z,0,0,-.6,1,1,1,'#5b4330');put(C(.05,.08,1.6,5),M.matte,null,x-.3,3.1,z+.3,.5,0,.5,1,1,1,'#5b4330');
 put(lathe([[.7,0],[.8,0],[.8,.28],[.7,.28]],20),M.stone,null,x,0,z,0,0,0,1,1,1,'#d8cfbc');put(C(.72,.72,.2,20),M.matte,null,x,.12,z,0,0,0,1,1,1,'#3a2c20');
 obs(x-.82,x+.82,z-.82,z+.82);TREES.push([x,z,1.9,1]);}
for(const[x,z]of[[-6.8,-18.6],[6.8,-18.6],[-6.8,18.5],[6.8,18.5]]){put(C(.07,.09,3.4,8),M.iron,null,x,1.7,z);put(C(.16,.2,.3,8),M.iron,null,x,.15,z);put(B(.34,.46,.34),M.glass,null,x,3.72,z);put(B(.38,.04,.38),M.iron,null,x,3.47,z);put(C(.02,.28,.22,4),M.iron,null,x,4.06,z,0,Math.PI/4);put(G.sph,M.iron,null,x,4.2,z,0,0,0,.05,.05,.05);obs(x-.15,x+.15,z-.15,z+.15);}
for(const[x,z]of[[-21.3,23.2],[21.3,-23.2],[21.3,23.2]]){put(C(.11,.15,9,8),M.wood,null,x,4.5,z,0,0,0,1,1,1,'#6b5035');put(B(1.4,.1,.1),M.wood,null,x,8.3,z,0,Math.PI/4,0,1,1,1,'#6b5035');put(C(.22,.22,.6,10),M.matte,null,x+.25,7.6,z,0,0,0,1,1,1,'#8d9196');obs(x-.18,x+.18,z-.18,z+.18);}
for(const[a,b]of[[[-21.3,8.2,23.2],[-21.9,6.6,15]],[[-21.3,8.2,23.2],[-2.6,7.3,23.95]],[[21.3,8.2,23.2],[2.6,7.2,23.95]],[[21.3,8.2,-23.2],[21.3,8.2,23.2]],[[21.3,8.2,-23.2],[9.5,7.5,-23.95]],[[21.3,8,-23.2],[-21.3,8,23.2]],[[-2.5,6,26],[2.5,5.8,27.5]],[[22,6.2,-2.4],[23,6,2.4]],[[21.3,8.0,23.2],[21.95,6.5,2.2]]])cable(a,b,.6,.013);
cable([-21.3,7.9,23.2],[21.3,7.9,-23.2],1.4,.012);
laundry([-2.45,3.7,28.5],[2.45,3.6,29.2]);laundry([25.5,3.5,-1.95],[26.4,3.4,1.95]);laundry([-2.45,4.6,32.5],[2.45,4.5,32]);
['mangos','flores','tortillas','barro','rebozos','especias'].forEach((t,i)=>stall(-15,-15+i*6,half,t));
['limones','pan','quesos','dulces'].forEach((t,i)=>stall(-8,[-13,-7,7,13][i],-half,t,{back:true,tarp:true}));
['jitomates','aguacates','pinatas','canastas','aguas','flores'].forEach((t,i)=>stall(15,-15+i*6,-half,t));
['chiles','nopales','sandias','cafe'].forEach((t,i)=>stall(8,[-13,-7,7,13][i],half,t,{back:true,tarp:true}));
stall(-4,-18,0,'tacos',{back:true,tarp:true,tarpC:'#d6337a'});stall(4,-18,0,'elotes',{back:true,tarp:true,tarpC:'#2b7bd1'});
const ppTex=ctex(64,80,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-out';for(const[x,y,r]of[[16,22,5],[48,22,5],[32,38,7],[16,54,5],[48,54,5]]){g.beginPath();for(let k=0;k<8;k++){const a=k/8*TAU,rr2=k%2?r*.45:r;g.lineTo(x+Math.cos(a)*rr2,y+Math.sin(a)*rr2);}g.fill();}
 for(let x=0;x<w;x+=8){g.beginPath();g.moveTo(x,h);g.lineTo(x+4,h-7);g.lineTo(x+8,h);g.fill();}g.fillRect(0,0,w,3);});
const ppGeo=new THREE.PlaneGeometry(.36,.46);ppGeo.translate(0,-.23,0);
const ppLines=[-15,-9,-3,3,9,15],ppX=[];for(let x=-21.6;x<=21.6;x+=.55)ppX.push(x);
ppIM=new THREE.InstancedMesh(ppGeo,new THREE.MeshStandardMaterial({map:ppTex,alphaTest:.5,side:THREE.DoubleSide,roughness:.7}),ppLines.length*ppX.length);ppIM.castShadow=true;ppIM.frustumCulled=false;
const ppCols=['#e91e63','#ff9800','#ffeb3b','#4caf50','#2196f3','#9c27b0','#f44336','#ffffff'].map(c=>new THREE.Color(c));
ppBase=[];{let n=0;for(const z of ppLines){const y0=rr(5.6,6.1);let prev=null;ppX.forEach(x=>{const t=(x+21.6)/43.2,y=y0-.9*Math.sin(Math.PI*t);ppBase.push([x,y,z]);ppIM.setColorAt(n,ppCols[n%ppCols.length]);n++;});cable([-21.6,y0,z],[21.6,y0,z],.9,.006);}}
scene.add(ppIM);
 E.mapExtra=mg=>{mg.fillStyle='#b5a07c';mg.fillRect(-22,-21.5,2.9,43);mg.fillStyle='#d7c7a3';mg.fillRect(-9.5,-24,19,4.5);mg.fillStyle='#e2b54e';mg.fillRect(-9.5,-30,19,6);
  mg.fillStyle='#5aa6c9';mg.beginPath();mg.arc(0,0,2.4,0,TAU);mg.fill();mg.fillStyle='#4f7a3a';for(const[x,z]of[[-4.6,-11.5],[4.6,-11.5],[-4.6,11.5],[4.6,11.5]]){mg.beginPath();mg.arc(x,z,1.4,0,TAU);mg.fill();}};
 E.covered=p=>p.x<-19.1&&Math.abs(p.z)<21.6;}

const CITY_SHOPS=['GREENGROCER','BOOKSHOP','PHARMACY','BAKERY','NEWSAGENT','FISH & CHIPS','COFFEE HOUSE','BARBER','LAUNDERETTE','OPTICIAN','CHARITY SHOP','HARDWARE','DELI','FLORIST','TAILOR','ESTATE AGENT','CAFÉ','KEBABS','BUTCHER','PHONE REPAIRS'];
function cityBuilding(cx,cz,w,d,h,ry){
 const P=mat4(cx,0,cz,0,ry,0),fz=d/2,T=.3,brick=R()<.62,wm=brick?M.brick:M.plaster,tile=brick?2:3,trim='#f6f4ee';
 const wt=brick?vary(pick(['#e8a08a','#f2dfb0','#e9c9a0','#d98a72','#c98a6a']),.04,.04):vary(pick(['#f4f1ea','#ece4d4','#e3e8ea','#f1e6d8']),.02,.02);
 const sx0=-w/2+.35,sx1=w/2-.35,ops=[{x0:sx0,x1:sx1,y0:0,y1:3.4,kind:'shop'}];
 const floors=Math.max(1,Math.floor((h-4.2)/3.1)),nw=Math.max(2,Math.floor(w/1.9)),ww=w/nw;
 for(let f=0;f<floors;f++)for(let i=0;i<nw;i++){const x=-w/2+ww*(i+.5),y0=4.2+f*3.1+.5;ops.push({x0:x-.42,x1:x+.42,y0,y1:y0+1.75,kind:'sash',x});}
 wbox(P,wm,-w/2,w/2,0,h,-d/2,fz-T,wt,tile);for(const[x0,x1,y0,y1]of wallRects(w,h,ops))wbox(P,wm,x0,x1,y0,y1,fz-T,fz,wt,tile);
 const rz=fz-T,fc=pick(['#1f3b2c','#14213d','#5a1a1a','#222222','#2e4a5a','#6b2d5c','#7a1f2a']);
 put(B(sx1-sx0,3.4,.04),pick(M.shop),P,0,1.7,rz+.03);wbox(P,M.paint,sx0,sx1,0,.5,rz+.04,fz-.02,fc,1);
 for(let k=0;k<=3;k++){const x=sx0+(sx1-sx0)*k/3;wbox(P,M.paint,x-.05,x+.05,.5,2.85,fz-.12,fz-.02,fc,1);}wbox(P,M.paint,sx0,sx1,2.75,2.85,fz-.12,fz-.02,fc,1);
 put(B(sx1-sx0+.3,.55,.08),signMat(pick(CITY_SHOPS),fc,'#e8d08a'),P,0,3.13,fz+.05);
 wbox(P,M.paint,sx0-.35,sx0,0,3.45,fz-.05,fz+.12,fc,1);wbox(P,M.paint,sx1,sx1+.35,0,3.45,fz-.05,fz+.12,fc,1);wbox(P,M.paint,sx0-.4,sx1+.4,3.4,3.55,fz,fz+.2,fc,1);
 if(R()<.45)put(CANOPY,pick(M.awn),P,0,3.0,fz+1.1,.35,0,0,(w-.8)/3.9,1,.6);
 for(const o of ops){if(o.kind!=='sash')continue;const{x0,x1,y0,y1,x}=o,fr='#f5f5f0';
  wbox(P,M.glass,x0,x1,y0,y1,rz+.06,rz+.09,'#ffffff');wbox(P,M.paint,x0,x1,y0,y0+.06,rz+.09,rz+.13,fr,1);wbox(P,M.paint,x0,x1,y1-.06,y1,rz+.09,rz+.13,fr,1);wbox(P,M.paint,x0,x0+.06,y0,y1,rz+.09,rz+.13,fr,1);wbox(P,M.paint,x1-.06,x1,y0,y1,rz+.09,rz+.13,fr,1);
  wbox(P,M.paint,x0,x1,(y0+y1)/2-.03,(y0+y1)/2+.03,rz+.1,rz+.15,fr,1);wbox(P,M.paint,x-.015,x+.015,y0,y1,rz+.09,rz+.12,fr,1);wbox(P,M.stone,x0-.08,x1+.08,y0-.1,y0,fz-.05,fz+.08,'#e8e4da');
  if(brick)wbox(P,M.stone,x0-.04,x1+.04,y1,y1+.16,fz-.02,fz+.02,'#e0d8c8');else wbox(P,M.plaster,x0-.12,x1+.12,y1,y1+.14,fz,fz+.06,trim);}
 wbox(P,M.stone,-w/2,w/2,h-.6,h-.45,-d/2,fz+.12,'#e8e4da');wbox(P,wm,-w/2,w/2,h-.45,h,-d/2,fz,wt,tile);wbox(P,M.stone,-w/2-.03,w/2+.03,h,h+.08,-d/2,fz+.05,'#d8d4ca');
 if(R()<.7){const c2=rr(-w/2+.8,w/2-.8);wbox(P,M.brick,c2-.45,c2+.45,h,h+1.3,-1.2,-.4,vary('#d98a72',.04),2);for(let k=0;k<3;k++)put(C(.09,.11,.35,8),M.matte,P,c2-.25+k*.25,h+1.47,-.8,0,0,0,1,1,1,'#b0603a');}}
