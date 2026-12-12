/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* shopping list */
const avail=[...new Set(stalls.filter(s=>!s.photo).map(s=>s.item))];
const list=[];if(E.tasks){for(const t of E.tasks)list.push({...t,done:false});}else{const pool=avail.slice();for(let k=0;k<3;k++){const i=Math.floor(Math.random()*pool.length);const t=pool.splice(i,1)[0];list.push({type:t,es:ITEMS[t][0],en:ITEMS[t][1],done:false});}}

/* 3D HUD for VR */
const hudC=document.createElement('canvas');hudC.width=512;hudC.height=200;const hudG=hudC.getContext('2d'),hudTex=new THREE.CanvasTexture(hudC);hudTex.colorSpace=THREE.SRGBColorSpace;
const hud3d=new THREE.Mesh(new THREE.PlaneGeometry(.52,.203),new THREE.MeshBasicMaterial({map:hudTex,transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false}));
hud3d.position.set(0,-.24,-.85);hud3d.renderOrder=999;hud3d.visible=false;camera.add(hud3d);
const reticle=new THREE.Mesh(new THREE.RingGeometry(.006,.011,16),new THREE.MeshBasicMaterial({color:0xffc93c,depthTest:false,fog:false,transparent:true,toneMapped:false}));reticle.position.z=-.8;reticle.renderOrder=999;reticle.visible=false;camera.add(reticle);
