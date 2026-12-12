/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
const TOWN_SHOPS=['BOOTS & SHOES','BOOKSHOP','PHARMACY','BAKERY','NEWSAGENT','COFFEE HOUSE','BANK','BUILDING SOCIETY','OPTICIAN','CHARITY SHOP','ESTATE AGENT','CAFÉ','BUTCHER','CARDS & GIFTS','TRAVEL AGENT','THE RED LION','HAIR SALON','SUPERMARKET','DRY CLEANER','TOY SHOP'];
function townBuilding(cx,cz,w,d,h,ry,opt={}){const P=mat4(cx,0,cz,0,ry,0),fz=d/2,brick=R()<.6,wm=brick?M.brick:M.plaster,tile=brick?2:3;
 const wt=brick?vary(pick(['#e8a08a','#f2dfb0','#e9c9a0','#d98a72']),.04,.04):vary(pick(['#f4f1ea','#ece4d4','#e3e8ea','#f1e6d8','#dfe8dc']),.02,.02);
 wbox(P,wm,-w/2,w/2,0,h,-d/2,fz,wt,tile);const fc=opt.fc||pick(['#1f3b2c','#14213d','#5a1a1a','#222222','#2e4a5a','#6b2d5c','#7a1f2a']);
 if(!opt.house){put(B(w-.7,3.0,.04),pick(M.shop),P,0,1.6,fz+.02);wbox(P,M.paint,-w/2+.2,w/2-.2,0,.4,fz,fz+.08,fc,1);put(B(w-.4,.55,.1),signMat(opt.sign||pick(TOWN_SHOPS),fc,'#e8d08a'),P,0,3.35,fz+.06);
  wbox(P,M.paint,-w/2,-w/2+.25,0,3.65,fz,fz+.1,fc,1);wbox(P,M.paint,w/2-.25,w/2,0,3.65,fz,fz+.1,fc,1);}
 const floors=Math.max(1,Math.floor((h-4)/3)),nw=Math.max(1,Math.floor(w/2.2)),ww=w/nw;
 for(let f=0;f<floors;f++)for(let i=0;i<nw;i++){const x=-w/2+ww*(i+.5),y=4.5+f*3;put(B(.9,1.6,.05),M.glass,P,x,y+.8,fz+.01);wbox(P,M.stone,x-.55,x+.55,y-.08,y,fz,fz+.1,'#e8e4da');wbox(P,M.paint,x-.5,x+.5,y+1.6,y+1.7,fz,fz+.06,'#f5f5f0',1);}
 wbox(P,M.stone,-w/2,w/2,h-.25,h,-d/2,fz+.12,'#e0dcd2');if(R()<.4){const c2=rr(-w/2+.8,w/2-.8);wbox(P,M.brick,c2-.4,c2+.4,h,h+1.1,-1,-.3,vary('#d98a72',.04),2);}}
let GABLE=null;
function house(x,z,ry,opt={}){if(!GABLE){const s=new THREE.Shape();s.moveTo(-4.2,0);s.lineTo(4.2,0);s.lineTo(0,2.5);s.lineTo(-4.2,0);GABLE=ext(s,.2);}
 const P=mat4(x,0,z,0,ry,0),w=6.6,d=8,h=5.4,brick=R()<.65,wm=brick?M.brick:M.plaster;
 const wt=brick?vary(pick(['#d98a72','#c97a62','#e8a08a','#b8705a','#e8c8a0']),.04):vary(pick(['#f2efe8','#ece6d6','#e8e2cc','#f4f0e4','#e0e8e4']),.02);
 wbox(P,wm,-w/2,w/2,0,h,-d/2,d/2,wt,brick?2:3);const a=Math.atan2(2.5,d/2),rc=vary(pick(['#6a4a3a','#4a4e54','#7a5040']),.05);
 put(B(w+.5,.12,d/2+.9),M.roof,P,0,h+1.25,d/4+.2,a,0,0,1,1,1,rc);put(B(w+.5,.12,d/2+.9),M.roof,P,0,h+1.25,-d/4-.2,-a,0,0,1,1,1,rc);
 put(GABLE,wm,P,w/2,h,0,0,-Math.PI/2,0,1,1,1,wt);put(GABLE,wm,P,-w/2,h,0,0,Math.PI/2,0,1,1,1,wt);
 const dc=pick(['#1d3a6a','#6b1a1a','#1f3b2c','#222222','#f2f2f0','#7a1f4a']);wbox(P,M.paint,-1.7,-.7,0,2.1,d/2,d/2+.06,dc,1);put(B(1.5,.08,.7),M.paint,P,-1.2,2.4,d/2+.35,0,0,0,1,1,1,'#f2f2f0');
 for(const[wx,wy,ww,wh]of[[1.3,1.5,1.6,1.2],[-1.5,4.1,1.3,1.1],[1.5,4.1,1.3,1.1]]){put(B(ww,wh,.05),M.glass,P,wx,wy,d/2+.01);wbox(P,M.paint,wx-ww/2-.06,wx+ww/2+.06,wy-wh/2-.06,wy-wh/2,d/2,d/2+.09,'#f5f5f0',1);wbox(P,M.paint,wx-.03,wx+.03,wy-wh/2,wy+wh/2,d/2,d/2+.06,'#f5f5f0',1);}
 wbox(P,M.brick,w/2-.85,w/2-.2,h+1,h+3.3,-.35,.35,vary('#c97a62',.04),2);for(let k=0;k<2;k++)put(C(.08,.1,.3,8),M.matte,P,w/2-.68+k*.3,h+3.45,0,0,0,0,1,1,1,'#b0603a');
 const fy=d/2+2.6;for(const[x0,x1]of[[-w/2,-1.9],[-.5,w/2]])put(B(x1-x0,.85,.6),M.leaf,P,(x0+x1)/2,.42,fy,0,0,0,1,1,1,vary('#3f6a2a',.05));
 if(!opt.noCar&&R()<.45)car(...(()=>{const v=wp(P,1.9,d/2+1.6);return[v.x,v.z];})(),ry+Math.PI/2,pick(['#c62828','#1565c0','#e0e0e0','#2e2e2e','#6a7a3a','#9e9e9e']),true);
 put(B(.55,1.0,.65),M.gloss,P,w/2-.4,.5,d/2+.7,0,0,0,1,1,1,pick(['#2e5a2a','#1a1a1a','#3a5a8a']));
 return P;}
function buildTown(){
 const W=E.walk,zoneOf=(x,z)=>{if(x>12&&z>16)return'park';if(z<-5&&x>-6)return'town';if(x>=28&&x<=42&&z<20)return'town';for(const s of W.segs){if(s[4]>2.5)continue;const[x1,z1,x2,z2]=s,dx=x2-x1,dz=z2-z1,L2=dx*dx+dz*dz,t=clamp(((x-x1)*dx+(z-z1)*dz)/L2,0,1);if(Math.hypot(x-(x1+dx*t),z-(z1+dz*t))<8)return'rural';}return'res';};
 E.zoneAt=zoneOf;
 M.led=new THREE.MeshBasicMaterial({color:0xff2a1a});
 put(floorGeo(220,220,3),M.forest,null,0,-.01,0,0,0,0,1,1,1,'#a4c27e');
 for(const r of W.rects){const z=zoneOf((r[0]+r[1])/2,(r[2]+r[3])/2);put(floorGeo(r[1]-r[0],r[3]-r[2],z==='park'?3:2.4),z==='park'?M.forest:M.slab,null,(r[0]+r[1])/2,z==='park'?.004:.008,(r[2]+r[3])/2,0,0,0,1,1,1,z==='park'?'#9ccc78':'#d2cec6');}
 put(floorGeo(20,20,2.4),M.slab,null,50,.012,-50,0,0,0,1,1,1,'#e2ddd2');
 W.segs.forEach((s,i)=>{const[x1,z1,x2,z2,hw]=s,dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz),ang=Math.atan2(dx,dz),mx=(x1+x2)/2,mz=(z1+z2)/2,y=.01+i*.0004;
  if(hw>3)put(floorGeo(hw*2+.2,L+hw*1.6,4),M.asphalt,null,mx,y,mz,0,ang,0);else put(floorGeo(hw*2+.4,L+hw,2),M.gravel,null,mx,y,mz,0,ang,0,1,1,1,hw<2?'#a89880':'#d8cfbe');
  if(hw>3)for(const sd of[-1,1]){const nx=dz/L*sd,nz=-dx/L*sd;put(floorGeo(1.6,L+1,2),M.slab,null,mx+nx*(hw-.8),y+.003,mz+nz*(hw-.8),0,ang,0,1,1,1,'#c8c4bc');}});
 for(const c of W.circles){const g=new THREE.CircleGeometry(c[2]+.3,32);g.rotateX(-Math.PI/2);put(g,M.asphalt,null,c[0],.011,c[1]);}
 // town centre blocks
 const blocks=[[10,30,-90,-70],[40,60,-90,-70],[70,90,-90,-70],[10,30,-60,-40],[70,90,-60,-40],[10,30,-30,-17],[40,60,-30,-17],[70,90,-30,-17]];
 const tb=(x,z,w,d,ry,o)=>townBuilding(x,z,w,d,rr(9.5,14.5),ry,o);
 for(const[x0,x1,z0,z1]of blocks){const dz2=(z1-z0)/2;
  if(x0===70&&z0===-60){row(z0,-53,(z,w)=>tb(x0+3,z,w,6,-Math.PI/2),3.5,6);townBuilding(x0+3,-50,6,6,12,-Math.PI/2,{sign:'TECH & MOBILE',fc:'#0d47a1'});row(-47,z1,(z,w)=>tb(x0+3,z,w,6,-Math.PI/2),3.5,6);}
  else row(z0,z1,(z,w)=>tb(x0+3,z,w,6,-Math.PI/2),3.5,6);
  row(z0,z1,(z,w)=>tb(x1-3,z,w,6,Math.PI/2),3.5,6);
  if(x1-x0-12>3){row(x0+6,x1-6,(x,w)=>tb(x,z0+Math.min(5,dz2/2),w,Math.min(10,dz2),Math.PI),3.5,8);row(x0+6,x1-6,(x,w)=>tb(x,z1-Math.min(5,dz2/2),w,Math.min(10,dz2),0),3.5,8);}}
 row(-100,-17,(z,w)=>tb(-6,z,w,12,Math.PI/2),4,7);row(-100,-7,(z,w)=>tb(106,z,w,12,-Math.PI/2),4,7);
 row(0,20,(x,w)=>tb(x,-106,w,12,0),4,7);row(80,100,(x,w)=>tb(x,-106,w,12,0),4,7);
 row(-6,30,(x,w)=>tb(x,-1,w,12,Math.PI),4,7);row(40,100,(x,w)=>tb(x,-1,w,12,Math.PI),4,7);
 {const P=mat4(50,0,-106);wbox(P,M.brick,-30,30,0,9,-6,6,'#d9a07a',2);wbox(P,M.dark,-4,4,0,6,6,6.05,'#ffffff');put(B(9,.7,.12),signMat('STATION','#14213d','#ffffff'),P,0,7.2,6.08);
  put(C(.7,.7,.12,24),M.paint,P,0,8.4,6.1,Math.PI/2,0,0,1,1,1,'#f4f1ea');put(B(10,.15,3),M.steel,P,0,4.6,7.4,0,0,0,1,1,1,'#2a2e34');for(const sx of[-4.6,4.6])put(C(.07,.07,4.6,8),M.steel,P,sx,2.3,8.6,0,0,0,1,1,1,'#2a2e34');
  for(let x=-26;x<=26;x+=4.4){if(Math.abs(x)<5)continue;put(B(1.4,3.2,.05),M.glass,P,x,3.6,6.01);wbox(P,M.stone,x-.8,x+.8,1.9,2,6,6.15,'#e8e4da');}wbox(P,M.stone,-30.2,30.2,8.6,9,-6,6.25,'#e8e4da');
  for(const sx of[-4.6,4.6])obs(50+sx-.15,50+sx+.15,-97.55,-97.25);}
 stall(60,-93.4,0,'paper',{style:'kiosk',tint:'#1f4a2c',sign:['NEWS','#1f4a2c','#e8d08a']});
 bench(40,-92,0);bench(30,-92,0);
 // market square
 put(B(2.6,.5,2.6),M.stone,null,50,.25,-50,0,0,0,1,1,1,'#d8d2c4');put(B(1.4,1.6,1.4),M.stone,null,50,1.3,-50,0,0,0,1,1,1,'#d0cabc');put(C(.15,.5,4.5,4),M.stone,null,50,4.35,-50,0,Math.PI/4,0,1,1,1,'#d8d2c4');obs(48.6,51.4,-51.4,-48.6);
 [['apples',44],['tulips',50],['cheese',56]].forEach(([t,x])=>stall(x,-56.2,0,t,{back:true,tarp:true,tarpC:pick(['#f4f4f0','#2e6b3a','#1d3a6a'])}));
 [['sourdough',44],['doughnut',56]].forEach(([t,x])=>stall(x,-43.8,Math.PI,t,{back:true,tarp:true,tarpC:pick(['#f4f4f0','#7a1f2a']),steam:t==='doughnut'}));
 stall(50,-41.6,Math.PI,'coffee',{style:'cart',steam:true,tint:'#1f3b2c',sign:['COFFEE','#1f3b2c','#e8d08a']});
 for(const[x,z]of[[41.5,-41.5],[58.5,-58.5]])broadTree(x,z,1,CLUMPS,5);bench(41.5,-50,Math.PI/2);bench(58.5,-50,-Math.PI/2);
 // street furniture
 for(const x of[1,9,31,39,61,69,91,99])for(let z=-96;z<=-12;z+=16){const zz=z+rr(-2,2);if(walkable(x,zz,.2))lampPost(x,zz,'london');}
 {const P=mat4(9.3,0,-79,0,-Math.PI/2,0),red='#c8102e';wbox(P,M.paint,-.5,.5,0,2.5,-.5,.5,red,1);for(const r of[0,Math.PI/2,Math.PI,-Math.PI/2])put(B(.72,1.55,.02),M.glass,P,Math.sin(r)*.51,1.4,Math.cos(r)*.51,0,r,0);put(B(1.06,.25,1.06),M.paint,P,0,2.62,0,0,0,0,1,1,1,red);obs(8.75,9.85,-79.55,-78.45);}
 put(C(.27,.27,1.25,16),M.gloss,null,39.3,.62,-25,0,0,0,1,1,1,'#c8102e');obs(39,39.6,-25.3,-24.7);
 for(const[x,z]of[[9.2,-30.8],[60.8,-68.8],[39.2,-10]])bench(x,z,x>40?Math.PI/2:-Math.PI/2);
 // town CCTV: intersections
 const camSkip=new Set(['5,-65','65,-65','95,-35','35,-35','95,-95','65,-12']);for(const X of[5,35,65,95])for(const Z of[-95,-65,-35,-12]){if(Z===-12&&X>40||camSkip.has(X+','+Z))continue;const cand=[[X-5,Z-5],[X+5,Z-5],[X-5,Z+5],[X+5,Z+5]].filter(([cx,cz])=>!walkable(cx+Math.sign(cx-X),cz+Math.sign(cz-Z),0));if(!cand.length)continue;
  const[cx,cz]=pick(cand),px=cx+Math.sign(X-cx)*.3,pz=cz+Math.sign(Z-cz)*.3;cctvCam(px,4.6,pz,Math.atan2(X-cx,Z-cz),{range:24,fov:1.7,name:'street corner'});}
 cctvCam(40.6,5,-59.4,Math.atan2(9,9),{pole:true,range:26,name:'market square'});cctvCam(59.4,5,-40.6,Math.atan2(-9,-9),{pole:true,range:26,name:'market square'});
 cctvCam(44,5,-99.7,0,{range:22,fov:1.4,name:'station'});cctvCam(56,5,-99.7,0,{range:22,fov:1.4,name:'station'});
 cctvCam(69.7,3.4,-48,-Math.PI/2,{range:14,fov:1.5,name:'tech shop'});
 stall(68.65,-50,-Math.PI/2,'phonecase',{style:'shop',tarp:true,tarpC:'#0d47a1'});
 // park road
 for(const s of[-1,1])for(let z=5;z<=17;z+=3)put(B(.9,1.4,3),M.leaf,null,35+s*5.6,.7,z,0,0,0,1,1,1,vary('#3f6a2a',.05));
 cctvCam(39.4,5,4,0,{pole:true,range:26,fov:1.2,name:'park road'});
 // residential: café, houses, lamps
 const segIdx=7;{const s=W.segs[segIdx],q=pathSide(s,.65,-(5.5+4));townBuilding(q.x,q.z,7,8,6.5,q.ry,{sign:'THE CORNER CAFÉ',fc:'#2e4a2a'});
  const st=pathSide(s,.65,-(5.5-1.35));stall(st.x,st.z,st.ry,'coffee_res',{style:'shop',steam:true,tarp:true,tarpC:'#2e4a2a'});
  const cm=pathSide(s,.72,-5.45);cctvCam(cm.x,3.1,cm.z,cm.ry,{range:12,fov:1.5,name:'café'});}
 const houses=[[0,0]].slice(1);{const cf=pathSide(W.segs[segIdx],.65,-9.5);houses.push([cf.x,cf.z]);}
 let doorbell=false;
 W.segs.forEach((s,si)=>{if(s[4]<3)return;const[x1,z1,x2,z2,hw]=s,dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz),n=Math.floor(L/8.6);
  for(let i=0;i<n;i++){const t=(i+.5)/n;for(const sd of[-1,1]){const q=pathSide(s,t,sd*(hw+7));if(zoneOf(q.x,q.z)!=='res')continue;const Pq=mat4(q.x,0,q.z,0,q.ry,0);
   const corners=[[-3.6,-4.2],[3.6,-4.2],[-3.6,4.4],[3.6,4.4],[0,0],[0,7]].map(([a,b])=>wp(Pq,a,b));if(corners.slice(0,5).some(v=>walkable(v.x,v.z,-1.2))||corners.some(v=>Math.abs(v.x)>106||Math.abs(v.z)>106))continue;
   if(houses.some(h=>Math.hypot(h[0]-q.x,h[1]-q.z)<8.2))continue;houses.push([q.x,q.z]);house(q.x,q.z,q.ry);
   if(!doorbell&&si===1){doorbell=true;const dv=wp(Pq,-1.95,4.08);cctvCam(dv.x,1.5,dv.z,q.ry,{range:8,fov:1.4,name:'doorbell camera'});}}}
  for(let k=8;k<L-4;k+=24){const q=pathSide(s,k/L,hw-.35);if(walkable(q.x,q.z,.1))lampPost(q.x,q.z,'london');}});
 for(let k=0;k<14;k++){const s=pick(W.segs.filter(q=>q[4]>3)),q=pathSide(s,rr(.1,.9),(R()<.5?-1:1)*(s[4]+1.2));if(!walkable(q.x,q.z,-.4)&&zoneOf(q.x,q.z)==='res')broadTree(q.x,q.z,rr(.8,1.1),CLUMPL,4);}
 // rural: hedges, fields, farm
 W.segs.forEach(s=>{if(s[4]>2.5)return;const[x1,z1,x2,z2,hw]=s,dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz),ang=Math.atan2(dx,dz);
  for(const sd of[-1,1]){const nx=dz/L*sd,nz=-dx/L*sd,o=hw+.7;for(let a=3;a<L-3;a+=6){const mx=x1+dx*(a+3)/L+nx*o,mz=z1+dz*(a+3)/L+nz*o;if(R()<.12||walkable(mx,mz,-.2))continue;put(B(.9,rr(1.3,1.8),5.6),M.leaf,null,mx,.75,mz,0,ang,0,1,1,1,vary('#3a5f28',.06));}
   if(R()<.5){const q=pathSide(s,rr(.2,.8),sd*(hw+1.2));if(!walkable(q.x,q.z,-.4))broadTree(q.x,q.z,rr(.9,1.3),CLUMPL,4);}}});
 for(const[x,z,w,d,c]of[[-52,64,22,16,'#d8c870'],[-12,52,18,14,'#8ab85a'],[-80,40,16,22,'#c8b860'],[-46,40,14,12,'#9cc070']]){if(!walkable(x,z,-3))put(floorGeo(w,d,3),M.forest,null,x,.003,z,0,.2,0,1,1,1,c);}
 {const P=mat4(-50,0,62,0,.3,0);wbox(P,M.wood,-5,5,0,4,-3,3,'#7a2a22',2);put(B(10.6,.12,3.6),M.roof,P,0,4.6,1.5,.55,0,0,1,1,1,'#4a4e54');put(B(10.6,.12,3.6),M.roof,P,0,4.6,-1.5,-.55,0,0,1,1,1,'#4a4e54');}
 put(B(.12,1.1,3),M.wood,null,15.2,.55,77.6,0,0,0,1,1,1,'#7a5a3a');put(B(.12,1.1,3),M.wood,null,15.2,.55,82.4,0,0,0,1,1,1,'#7a5a3a');
 // country park
 const lake=new THREE.Mesh(new THREE.CylinderGeometry(12,12,.05,48),M.water);lake.position.set(66,.05,66);lake.receiveShadow=true;scene.add(lake);
 put(lathe([[11.9,0],[12.6,0],[12.6,.1],[11.9,.1]],48),M.matte,null,66,0,66,0,0,0,1,1,1,'#5a4a32');
 for(let k=0;k<70;k++){const a=R()*TAU,r=rr(11.6,12.4);put(C(.012,.012,rr(.6,1.1),3),M.small,null,66+Math.cos(a)*r,.4,66+Math.sin(a)*r,rr(-.15,.15),0,rr(-.15,.15),1,1,1,vary('#6a8a3a'));}
 const pp=[[35,19,35,44],[35,44,50,52],[50,52,60,50],[17,80,38,78],[38,78,52,84],[52,84,74,82],[74,82,84,70],[84,70,84,52],[84,52,74,48],[35,44,24,60],[24,60,22,74],[60,50,74,48]];
 pp.forEach((s,i)=>{const[x1,z1,x2,z2]=s,dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz);put(floorGeo(2.6,L+1.4,2),M.gravel,null,(x1+x2)/2,.009+i*.0004,(z1+z2)/2,0,Math.atan2(dx,dz),0,1,1,1,'#d8cfbe');});
 stall(50,44.2,Math.PI,'coffee',{style:'kiosk',steam:true,tint:'#6a4a2a',sign:['PARK CAFÉ','#2e4a2a','#f2e6c8']});cctvCam(48.6,2.7,42.9,Math.PI,{range:12,fov:1.3,name:'park café'});
 stall(44.5,26,-Math.PI/2,'icecream',{style:'van',tint:'#f6c1d0'});
 stall(21.2,74.4,-Math.PI/2,'photo_map',{style:'board',photo:true,title:'OAKWOOD COUNTRY PARK'});
 put(B(3.2,.6,.1),signMat('OAKWOOD COUNTRY PARK','#2e4a2a','#f2e6c8'),null,45,2.2,19.6);for(const sd of[-1,1]){put(B(.15,2.5,.15),M.wood,null,45+sd*1.5,1.25,19.6,0,0,0,1,1,1,'#5a4030');obs(45+sd*1.5-.12,45+sd*1.5+.12,19.48,19.72);}
 for(let k=0;k<6;k++){const a=k/6*TAU+.3,x=66+Math.cos(a)*16.2,z=66+Math.sin(a)*16.2;bench(x,z,Math.atan2(66-x,66-z));}
 {const P=mat4(84,0,34);put(C(3.4,3.6,.5,8),M.stone,P,0,.25,0,0,0,0,1,1,1,'#d8d2c4');for(let k=0;k<8;k++){const a=k/8*TAU;put(C(.07,.07,2.6,6),M.iron,P,Math.cos(a)*3.1,1.8,Math.sin(a)*3.1);}put(G.cone,M.roof,P,0,3.6,0,0,Math.PI/8,0,3.9,1.4,3.9,'#2e5a3a');obs(80.4,87.6,30.4,37.6);}
 const ppNear=(x,z,m)=>pp.some(([x1,z1,x2,z2])=>{const dx=x2-x1,dz=z2-z1,L2=dx*dx+dz*dz,t=clamp(((x-x1)*dx+(z-z1)*dz)/L2,0,1);return Math.hypot(x-(x1+dx*t),z-(z1+dz*t))<m;});
 const nearSt=(x,z,m)=>stalls.some(s=>x>s.foot.x0-m&&x<s.foot.x1+m&&z>s.foot.z0-m&&z<s.foot.z1+m);
 for(let i=0;i<500&&TREES.filter(t=>t[0]>12&&t[1]>16).length<120;i++){const x=rr(16,103),z=rr(20,103);if(Math.hypot(x-66,z-66)<19.5||ppNear(x,z,2.6)||nearSt(x,z,3)||Math.hypot(x-84,z-34)<6||Math.hypot(x-35,z-22)<5)continue;
  let bad=false;for(const t of TREES)if(Math.abs(t[0]-x)<3.6&&Math.abs(t[1]-z)<3.6){bad=true;break;}if(bad)continue;if(R()<.75)broadTree(x,z,rr(.9,1.4),CLUMPL,4);else conifer(x,z,rr(1,1.4));}
 for(let x=14;x<=104;x+=6){if(Math.abs(x-35)<6)continue;put(B(6,1.3,.9),M.leaf,null,x+3,.65,17.2,0,0,0,1,1,1,vary('#3a5f28',.06));}
 for(let z=18;z<=104;z+=6){if(z>72&&z<86)continue;put(B(.9,1.3,6),M.leaf,null,13.2,.65,z+3,0,0,0,1,1,1,vary('#3a5f28',.06));}
 put(B(.1,10,10),M.glow,null,-108.5,5,-10);put(B(10,8,.1),M.glow,null,60,4,108.5);
 E.mapExtra=mg=>{mg.fillStyle='#4a86a6';mg.beginPath();mg.arc(66,66,12,0,TAU);mg.fill();mg.fillStyle='#b8a888';for(const s of pp){mg.strokeStyle='#d8cfbe';mg.lineWidth=2;mg.beginPath();mg.moveTo(s[0],s[1]);mg.lineTo(s[2],s[3]);mg.stroke();}};
 E.grassAt=(x,z)=>{const zn=zoneOf(x,z);if(zn==='town')return 0;if(zn==='park')return(Math.hypot(x-66,z-66)<13.4||ppNear(x,z,1.7)||Math.hypot(x-84,z-34)<4.6||Math.abs(z-17.2)<.7||Math.abs(x-13.2)<.7)?0:.4;return walkable(x,z,.5)?0:1;};
 E.covered=p=>false;}
