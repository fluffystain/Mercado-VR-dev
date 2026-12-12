/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- obstacles ---------------- */
const obstacles=[];
function obs(x0,x1,z0,z1,f={}){const o={x0:Math.min(x0,x1),x1:Math.max(x0,x1),z0:Math.min(z0,z1),z1:Math.max(z0,z1),solid:f.solid??true,nav:f.nav??true,sight:f.sight??false};obstacles.push(o);return o;}
function zoneL(P,x0,x1,z0,z1){const c=[wp(P,x0,z0),wp(P,x1,z0),wp(P,x0,z1),wp(P,x1,z1)];return{x0:Math.min(...c.map(v=>v.x)),x1:Math.max(...c.map(v=>v.x)),z0:Math.min(...c.map(v=>v.z)),z1:Math.max(...c.map(v=>v.z))};}
function obsL(P,x0,x1,z0,z1,f){const z=zoneL(P,x0,x1,z0,z1);return obs(z.x0,z.x1,z.z0,z.z1,f);}
let ogReady=false;const OG=new Map(),OGS=8,OGB=[],_cand=[];
function ogBuild(){OG.clear();OGB.length=0;for(const o of obstacles){if(!o.solid)continue;if(o.x1-o.x0>40||o.z1-o.z0>40){OGB.push(o);continue;}for(let i=Math.floor(o.x0/OGS);i<=Math.floor(o.x1/OGS);i++)for(let j=Math.floor(o.z0/OGS);j<=Math.floor(o.z1/OGS);j++){const k=i+','+j;let a=OG.get(k);if(!a){a=[];OG.set(k,a);}a.push(o);}}ogReady=true;}
function ogCands(x,z){_cand.length=0;const i0=Math.floor(x/OGS),j0=Math.floor(z/OGS);for(let i=i0-1;i<=i0+1;i++)for(let j=j0-1;j<=j0+1;j++){const a=OG.get(i+','+j);if(a)for(const o of a)_cand.push(o);}for(const o of OGB)_cand.push(o);return _cand;}
function collide(p,r){for(const o of(ogReady?ogCands(p.x,p.z):obstacles)){if(!o.solid)continue;const cx=clamp(p.x,o.x0,o.x1),cz=clamp(p.z,o.z0,o.z1);const dx=p.x-cx,dz=p.z-cz,d2=dx*dx+dz*dz;if(d2<r*r){if(d2>1e-8){const d=Math.sqrt(d2);p.x+=dx/d*(r-d);p.z+=dz/d*(r-d);}else{const pl=p.x-o.x0,pr=o.x1-p.x,pt=p.z-o.z0,pb=o.z1-p.z,m=Math.min(pl,pr,pt,pb);if(m===pl)p.x=o.x0-r;else if(m===pr)p.x=o.x1+r;else if(m===pt)p.z=o.z0-r;else p.z=o.z1+r;}}}}
function segHits(ax,az,bx,bz,o){let t0=0,t1=1;const dx=bx-ax,dz=bz-az;
 if(Math.abs(dx)<1e-9){if(ax<o.x0||ax>o.x1)return false;}else{let a=(o.x0-ax)/dx,b=(o.x1-ax)/dx;if(a>b){const t=a;a=b;b=t;}t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0>t1)return false;}
 if(Math.abs(dz)<1e-9){if(az<o.z0||az>o.z1)return false;}else{let a=(o.z0-az)/dz,b=(o.z1-az)/dz;if(a>b){const t=a;a=b;b=t;}t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0>t1)return false;}return true;}
let sightObs=[];
function sightBlocked(ax,az,bx,bz){for(const o of sightObs)if(segHits(ax,az,bx,bz,o))return true;if(E.constrain&&!lineWalk(ax,az,bx,bz,0))return true;return false;}
