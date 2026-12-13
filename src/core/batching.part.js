/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- static batching ---------------- */
await prog(40,'Building the plaza…');
const CHUNK=E.big?48:0;const batches=new Map(),altBatches=new Map(),geoCache=new Map(),_col=new THREE.Color();
const __altRoot=new THREE.Group();__altRoot.name='original-geometry';__altRoot.visible=false;   // procedural parts replaced by models, for the original/remastered toggle
const B=(w,h,d)=>{const k='b'+w+','+h+','+d;if(!geoCache.has(k))geoCache.set(k,new THREE.BoxGeometry(w,h,d));return geoCache.get(k);};
const C=(rt,rb,h,s=10)=>{const k='c'+rt+','+rb+','+h+','+s;if(!geoCache.has(k))geoCache.set(k,new THREE.CylinderGeometry(rt,rb,h,s));return geoCache.get(k);};
function mat4(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){return new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));}
function put(geo,mt,P,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1,tint=0xffffff){
 const alt=__VS.suppress>0;if(!alt)__devPut(geo,mt,P,x,y,z,rx,ry,rz,sx,sy,sz,tint);   // a model replaces this part: keep it hidden for the original look
 {const hf=__ASSETS.hyb&&__ASSETS.hyb.get(mt);if(hf)mt=hf(tint,__VS.hero);}   // hybrid materials: pick the regional colour variant (core/hybrid.js)
 const g=geo.index?geo.toNonIndexed():geo.clone();
 for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal'&&k!=='uv')g.deleteAttribute(k);
 const n=g.attributes.position.count;if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(n*2),2));
 if(!g.attributes.normal)g.computeVertexNormals();
 const m=mat4(x,y,z,rx,ry,rz,sx,sy,sz);if(P)m.premultiply(P);g.applyMatrix4(m);g.clearGroups();
 _col.set(tint);const ca=new Float32Array(n*3);for(let i=0;i<n;i++){ca[i*3]=_col.r;ca[i*3+1]=_col.g;ca[i*3+2]=_col.b;}g.setAttribute('color',new THREE.BufferAttribute(ca,3));
 let key=mt;if(CHUNK){g.computeBoundingBox();const bb=g.boundingBox;key=mt.uuid+':'+Math.floor((bb.min.x+bb.max.x)/2/CHUNK)+':'+Math.floor((bb.min.z+bb.max.z)/2/CHUNK);}
 const BM=alt?altBatches:batches;let L=BM.get(key);if(!L){L=[];L.mt=mt;BM.set(key,L);}L.push(g);}
function flushStatic(){for(const[BM,root]of[[batches,scene],[altBatches,__altRoot]]){for(const[,L]of BM){const mt=L.mt,m=mergeGeometries(L,false);if(!m)continue;const mesh=new THREE.Mesh(m,mt);mesh.matrixAutoUpdate=false;mesh.updateMatrix();mesh.receiveShadow=true;mesh.castShadow=!mt.userData.noCast&&mt!==M.glow;root.add(mesh);}BM.clear();}
 if(__altRoot.children.length&&!__altRoot.parent)scene.add(__altRoot);}
const wp=(P,x,z)=>new THREE.Vector3(x,0,z).applyMatrix4(P);
function wbox(P,mt,x0,x1,y0,y1,z0,z1,tint,tile=3){const w=x1-x0,h=y1-y0,d=z1-z0;if(w<1e-4||h<1e-4||d<1e-4)return;const g=new THREE.BoxGeometry(w,h,d);g.translate((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
 const p=g.attributes.position,nr=g.attributes.normal,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const ax=Math.abs(nr.getX(i)),ay=Math.abs(nr.getY(i));let u,v;if(ay>.5){u=p.getX(i);v=p.getZ(i);}else if(ax>.5){u=p.getZ(i);v=p.getY(i);}else{u=p.getX(i);v=p.getY(i);}uv.setXY(i,u/tile,v/tile);}
 put(g,mt,P,0,0,0,0,0,0,1,1,1,tint);}
function floorGeo(w,d,t=2.5){const g=new THREE.PlaneGeometry(w,d);g.rotateX(-Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/t,uv.getY(i)*d/t);return g;}
const lathe=(pts,s=14)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),s);
const G={torus:new THREE.TorusGeometry(1,.4,8,14),ring:new THREE.TorusGeometry(1,.06,6,18),sph:new THREE.SphereGeometry(1,7,5),sph2:new THREE.SphereGeometry(1,12,9),hemi:new THREE.SphereGeometry(1,20,8,0,TAU,0,Math.PI/2),cone:new THREE.ConeGeometry(1,1,8),caps:new THREE.CapsuleGeometry(1,1,2,6),
 pot:lathe([[0,0],[.45,0],[.75,.25],[.86,.55],[.66,.9],[.5,1],[.58,1.06],[.5,1.1]]),
 tinaco:lathe([[0,0],[.55,0],[.57,.08],[.55,.16],[.57,.3],[.55,.45],[.57,.6],[.55,.75],[.57,.92],[.42,1.04],[.14,1.1],[.14,1.16],[0,1.16]],16),
 bell:lathe([[0,.9],[.12,.88],[.2,.75],[.25,.45],[.33,.12],[.38,0],[.34,0]],12),
 bowl:lathe([[0,0],[.18,0],[.22,.06],[.9,.24],[1,.3],[.96,.34],[.2,.14],[0,.14]],20),
 ped:lathe([[0,0],[.5,0],[.5,.12],[.36,.2],[.3,.6],[.24,1.0],[.3,1.15],[.18,1.25],[.18,1.4],[0,1.4]],16)};
function clumpGeo(seed){const g=new THREE.IcosahedronGeometry(1,2);g.deleteAttribute('normal');g.deleteAttribute('uv');const p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const n=.72+.5*hash2(Math.round(x*5)+50,Math.round(y*5)*7+Math.round(z*5)*13+50,seed);p.setXYZ(i,x*n,y*n*.85,z*n);}
 const m=mergeVertices(g);m.computeVertexNormals();return m;}
const CLUMPS=[1,2,3].map(clumpGeo);
function clumpLow(seed){const g=new THREE.IcosahedronGeometry(1,1);g.deleteAttribute('normal');g.deleteAttribute('uv');const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const n=.75+.45*hash2(Math.round(x*5)+50,Math.round(y*5)*7+Math.round(z*5)*13+50,seed);p.setXYZ(i,x*n,y*n*.85,z*n);}const m=mergeVertices(g);m.computeVertexNormals();return m;}
const CLUMPL=[4,5,6].map(clumpLow);
