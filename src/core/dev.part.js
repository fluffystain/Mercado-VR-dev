/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* Dev bridge (Phase 0/1). Parity instrumentation and the asset bridge.
   __devPut     : hashes every static-geometry call, so tests can prove the world is drawn
                  exactly as in the live game (window.__mercadoDev.drawHash).
   __devLayoutCapture : records the gameplay layout (walkable shapes, obstacles, stalls, seats,
                  cameras, exits) and its checksum (window.__mercadoDev.layoutChecksum).
   __slot       : model slots, see core/kit/slots.part.js. */
const __VS={suppress:0,hero:null};   // hero: names the landmark being built, for hero materials
const __dev={drawHash:2166136261,drawCount:0,layout:null,layoutChecksum:null};
window.__mercadoDev=__dev;
const __fnv=(h,s)=>{for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return h;};
let __mkeys=null;
function __matKey(mt){if(!__mkeys||!__mkeys.has(mt)){__mkeys=new Map();for(const k in M)__mkeys.set(M[k],k);}return __mkeys.get(mt)||'?';}
const __n=v=>typeof v==='number'?(Math.round(v*1e4)/1e4).toString():(v&&v.isColor?v.getHexString():String(v));
function __geoSig(g){const t=g&&typeof g.type==='string'?g.type:'';let p='';try{p=g&&g.parameters&&typeof g.parameters==='object'?JSON.stringify(g.parameters,(k,v)=>typeof v==='number'?Math.round(v*1e4)/1e4:v):'';}catch(e){}return t+p;}
function __devPut(geo,mt,P,x,y,z,rx,ry,rz,sx,sy,sz,tint){
 let s=__geoSig(geo)+'|'+__matKey(mt)+'|'+[x,y,z,rx,ry,rz,sx,sy,sz].map(__n).join(',')+'|'+__n(tint);
 if(P&&P.elements&&typeof P.elements[0]==='number')s+='|'+Array.from(P.elements,__n).join(',');
 __dev.drawHash=__fnv(__dev.drawHash,s);__dev.drawCount++;}
function __devLayoutCapture(){
 const r=v=>typeof v==='number'?Math.round(v*1000)/1000:v;
 const pt=p=>p?[r(p.x),r(p.z)]:null;
 const lay={env:ENV_ID,walk:E.walk,bounds:E.bounds,start:E.start,exit:E.exit,npcExits:E.npcExits,patrol:E.patrol,exitPost:E.exitPost,
  obstacles:obstacles.map(o=>[r(o.x0),r(o.x1),r(o.z0),r(o.z1),o.solid?1:0,o.sight?1:0,o.nav?1:0]),
  stalls:stalls.map(s=>({type:s.type,item:s.item,style:s.style,front:pt(s.front),foot:s.foot&&[r(s.foot.x0),r(s.foot.x1),r(s.foot.z0),r(s.foot.z1)],vendor:pt(s.vendorPos),spots:(s.spots||[]).map(q=>pt(q.p||q))})),
  seats:(typeof seats!=='undefined'?seats:[]).map(q=>({p:pt(q.p),ap:pt(q.ap),yaw:r(q.yaw)})),
  cameras:(typeof cams!=='undefined'?cams:[]).map(c=>[r(c.x),r(c.y),r(c.z),r(c.yaw),r(c.range),r(c.fov),c.name])};
 const json=JSON.stringify(lay,(k,v)=>typeof v==='number'?Math.round(v*1000)/1000:v);
 __dev.layout=JSON.parse(json);__dev.layoutChecksum=__fnv(2166136261,json).toString(16).padStart(8,'0');}
const __slotRoot=new THREE.Group();__slotRoot.name='asset-slots';
/* a block of procedural geometry replaced by one model at pos (e.g. the fountain): collision and water stay procedural */
function __slotBlock(key,fn,pos){const model=__ASSETS.hasModelSlots()&&__ASSETS.model(key);if(!model)return fn();
 __VS.suppress++;try{fn();}finally{__VS.suppress--;}
 if(!__slotRoot.parent)scene.add(__slotRoot);const o=model.clone(true);o.position.set(pos.x||0,pos.y||0,pos.z||0);o.rotation.y=pos.ry||0;__slotRoot.add(o);}
function __slot(key,fn,map){
 const keyOf=typeof key==='function'?key:()=>key;
 if(!__ASSETS.hasModelSlots())return fn;   // nothing supplied: the procedural builder runs untouched
 return function(...a){const model=__ASSETS.model(keyOf(a));if(!model)return fn.apply(this,a);
  __VS.suppress++;let out;try{out=fn.apply(this,a);}finally{__VS.suppress--;}
  if(!__slotRoot.parent)scene.add(__slotRoot);
  const o=model.clone(true);o.position.set(a[map.x],map.y!=null?a[map.y]:0,a[map.z]);o.rotation.y=map.ry!=null?(a[map.ry]||0):0;
  if(map.s!=null)o.scale.multiplyScalar(a[map.s]||1);
  o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;}});__slotRoot.add(o);return out;};}
