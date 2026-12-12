/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
function buildSuburb(){
 M.shopBright=mat({map:M.shop[0].map,emissive:0xffffff,emissiveMap:M.shop[0].map,emissiveIntensity:1.1,roughness:.9});
 put(floorGeo(63,67,4),M.asphalt,null,0,0,0);
 for(const x of[-4.4,4.4])for(const z of[-18,18])put(B(.12,.01,29.4),M.matte,null,x,.012,z,0,0,0,1,1,1,'#f2f2f0');
 for(const z of[-2.5,2.5])for(const x of[-18,18])put(B(26.4,.01,.12),M.matte,null,x,.012,z,0,0,0,1,1,1,'#f2f2f0');
 {const t=ctex(256,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#f2f2f0';g.font='bold 92px "Hiragino Sans","Noto Sans JP",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('止まれ',w/2,h/2);});
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(2.6,1.3),new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.9}));pl.rotation.set(-Math.PI/2,0,Math.PI/2);pl.position.set(-8,.016,0);scene.add(pl);}
 for(const[x,z]of[[0,-12],[0,16],[-14,0],[15,0]])put(C(.4,.4,.02,20),M.iron,null,x,.01,z);
 mountains();
 const jb=(x,z,w,ry,o)=>jpBuilding(x,z,w,10,rr(6,9.2),ry,o);
 row(-33.5,-9,(z,w)=>jb(-10,z,w,Math.PI/2),4,6.5);jb(-10,-6,6,Math.PI/2,{shop:true,sign:['交番','#ffffff','#b71c1c']});put(G.sph,M.glow,null,-5.1,2.9,-6,0,0,0,.12,.12,.12);
 row(3,33.5,(z,w)=>jb(-10,z,w,Math.PI/2),4,6.5);
 row(-33.5,-17,(z,w)=>jb(10,z,w,-Math.PI/2),4,6.5);jb(10,-14,6,-Math.PI/2,{shop:true,bright:true,sign:['コンビニ','#ffffff','#1e88e5']});row(-11,-3,(z,w)=>jb(10,z,w,-Math.PI/2),4,6.5);
 row(3,13,(z,w)=>jb(10,z,w,-Math.PI/2),4,6.5);row(19,33.5,(z,w)=>jb(10,z,w,-Math.PI/2),4,6.5);
 row(-31.5,-15,(x,w)=>jb(x,-8,w,0,{shop:false}),4,6.5);row(15,31.5,(x,w)=>jb(x,-8,w,0,{shop:false}),4,6.5);row(-31.5,-15,(x,w)=>jb(x,8,w,Math.PI,{shop:false}),4,6.5);row(15,31.5,(x,w)=>jb(x,8,w,Math.PI,{shop:false}),4,6.5);
 for(const o of[[-60,-5,-60,-3],[-60,-5,3,60],[5,60,-60,-3],[5,60,3,13],[5,60,19,60],[12.6,60,13,19],[-5,5,-60,-33.2],[-5,5,33.2,60],[-60,-31.2,-3,3],[31.2,60,-3,3]])obs(o[0],o[1],o[2],o[3],{sight:true});
 put(B(10,10,.1),M.glow,null,0,5,-33.6);put(B(10,10,.1),M.glow,null,0,5,33.6);put(B(.1,10,6),M.glow,null,-31.6,5,0);put(B(.1,10,6),M.glow,null,31.6,5,0);
 {const sx=6.2,V='#d0391e';for(const z of[14.4,17.6]){put(C(.15,.17,3.6,12),M.gloss,null,sx,1.8,z,0,0,0,1,1,1,V);obs(sx-.2,sx+.2,z-.2,z+.2);}
  put(B(.32,.22,4.6),M.gloss,null,sx,3.72,16,0,0,0,1,1,1,'#1a1a1a');put(B(.26,.2,4.1),M.gloss,null,sx,3.5,16,0,0,0,1,1,1,V);put(B(.24,.18,3.6),M.gloss,null,sx,3.0,16,0,0,0,1,1,1,V);put(B(.14,.4,.36),M.matte,null,sx,3.25,16,0,0,0,1,1,1,'#2a2a2a');
  wbox(null,M.wood,13.2,17.5,0,3.2,13.4,18.6,'#7a5233',2);put(B(3.2,.14,6.2),M.roof,null,13.9,3.85,16,0,0,-.55,1,1,1,'#4a5058');put(B(3.2,.14,6.2),M.roof,null,16.5,3.85,16,0,0,.55,1,1,1,'#4a5058');
  put(B(1.1,.65,.55),M.wood,null,12.6,.33,16,0,0,0,1,1,1,'#5a3a22');put(C(.06,.06,4.6,8),M.matte,null,13.15,2.95,16,Math.PI/2,0,0,1,1,1,'#f2eee0');
  for(const z of[14.2,17.8]){put(B(.4,.3,.4),M.stone,null,8.3,.15,z,0,0,0,1,1,1,'#a8a8a0');put(C(.07,.09,.8,8),M.stone,null,8.3,.7,z,0,0,0,1,1,1,'#a8a8a0');put(B(.45,.35,.45),M.stone,null,8.3,1.28,z,0,0,0,1,1,1,'#b8b8b0');put(G.cone,M.stone,null,8.3,1.65,z,0,Math.PI/4,0,.42,.35,.42,'#a8a8a0');obs(8.05,8.55,z-.25,z+.25);}
  for(const z of[13.6,18.4])plantPot(null,11.5,z,1.6);}
 for(const z of[-29,-15,4,15,29])utilPole(-4.7,z);for(const z of[-29.5,-19,-8,11,29])utilPole(4.7,z);
 const WZ=[[-29,-15,4,15,29],[-29.5,-19,-8,11,29]];WZ.forEach((zs,si)=>{const x=si?4.55:-4.55;for(let i=0;i<zs.length-1;i++)for(let k=0;k<3;k++)cable([x,7.6+k*.3,zs[i]],[x,7.6+k*.3,zs[i+1]],.5+k*.1,.012);});
 for(const[a,b]of[[[-4.6,7.9,-15],[4.6,7.9,-8]],[[-4.6,7.9,15],[4.6,7.9,11]],[[-4.6,8,4],[4.6,8,-8]],[[-4.6,7.7,-29],[-20,6.5,-3.2]],[[4.6,7.7,-8],[20,6.4,-3.2]]])cable(a,b,.7,.012);
 for(const[x,z]of[[-4.7,-24],[4.7,2],[-4.7,10],[4.7,20]])lampPost(x,z,'jp');
 stall(-4.6,22,Math.PI/2,'coffeecan',{style:'machine',tint:'#e8e8e8'});stall(4.6,6.2,-Math.PI/2,'greentea',{style:'machine',tint:'#2e7d32'});
 for(const[x,z,ry,c]of[[-4.6,23.1,Math.PI/2,'#c62828'],[4.6,7.3,-Math.PI/2,'#1565c0']]){const P=mat4(x,0,z,0,ry,0);put(B(1.0,1.82,.72),M.paint,P,0,.91,0,0,0,0,1,1,1,c);put(B(.86,1.2,.02),getVendMat(),P,0,1.15,.37);obsL(P,-.52,.52,-.38,.38);}
 stall(-3.6,-20,Math.PI/2,'melonpan',{style:'shop'});stall(-3.6,-10,Math.PI/2,'mikan',{style:'shop'});stall(-3.6,8,Math.PI/2,'tofu',{style:'shop',tarp:true,tarpC:'#1d3a6a'});
 stall(3.6,-24,-Math.PI/2,'taiyaki',{style:'shop',steam:true,food:true});stall(3.6,-14,-Math.PI/2,'onigiri',{style:'shop',tarp:true,tarpC:'#1e88e5'});stall(3.6,24,-Math.PI/2,'flowers',{style:'shop'});
 for(const[x,z,ry]of[[-4.5,-27,0],[-4.5,-26.3,0],[4.5,-5.5,0],[4.5,-4.8,0],[-4.5,12,0],[4.5,17.6,0]])bike(x,z,ry,pick(['#e0e0e0','#2a2a2a','#c62828','#1565c0','#f9a825']));
 obs(-5,-4,-27.5,-25.8);obs(4,5,-6,-4.3);obs(-5,-4,11.5,12.5);obs(4,5,17.1,18.1);
 E.mapExtra=mg=>{mg.fillStyle='#d0391e';mg.fillRect(13.2,13.4,4.3,5.2);};}
