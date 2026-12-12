/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- large map: market town ---------------- */
const cams=[];
function cctvCam(x,y,z,yaw,o={}){const P=mat4(x,y,z,0,yaw,0);
 if(o.pole){put(C(.08,.1,y,8),M.steel,null,x,y/2,z,0,0,0,1,1,1,'#5a5e62');obs(x-.15,x+.15,z-.15,z+.15);}
 else put(B(.06,.06,.42),M.steel,P,0,0,-.22,0,0,0,1,1,1,'#3a3c40');
 put(B(.2,.17,.44),M.paint,P,0,-.06,.1,.32,0,0,1,1,1,'#e8e8e6');put(B(.22,.03,.5),M.paint,P,0,.04,.12,.32,0,0,1,1,1,'#d8d8d6');put(G.sph,M.led,P,.06,-.12,.3,0,0,0,.018,.018,.018);
 cams.push({x,y,z,yaw,range:o.range||26,fov:o.fov||1.6,seen:false,name:o.name||''});}
function lineWalk(ax,az,bx,bz,skip=2.2){const dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz),n=Math.ceil(L/1.4);for(let k=1;k<n;k++){const t=k/n;if(t*L<skip)continue;if(!walkable(ax+dx*t,az+dz*t,-.6))return false;}return true;}
function cctvSees(p){for(const c of cams){const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz);if(d>c.range||d<.8)continue;if(Math.abs(angDiff(c.yaw,Math.atan2(dx,dz)))<c.fov/2&&lineWalk(c.x,c.z,p.x,p.z))return c;}return null;}
cctvCam=__slot('cctv',cctvCam,{x:0,y:1,z:2,ry:3});
