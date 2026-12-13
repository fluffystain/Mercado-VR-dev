/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* particles */
const dotTex=ctex(32,32,(g)=>{const gr=g.createRadialGradient(16,16,0,16,16,16);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,32,32);});
const PN=150,pPos=new Float32Array(PN*3),pMeta=[];let steamSrc=[];
const pGeo=new THREE.BufferGeometry();pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));
const pts=new THREE.Points(pGeo,new THREE.PointsMaterial({map:dotTex,size:.22,transparent:true,opacity:.5,depthWrite:false,color:0xf2f6ff}));pts.frustumCulled=false;scene.add(pts);
function initParticles(){steamSrc=stalls.filter(s=>s.steam).map(s=>wp(s.P,s.style==='cart'?-.5:-.6,s.style==='cart'?0:.6));
 for(let i=0;i<PN;i++)pMeta.push({t:R()*2,k:i<60?(steamSrc.length?0:3):i<120?(E.fountain?2:3):3,si:i%Math.max(1,steamSrc.length),a:R()*TAU,r:R(),h:R()});}
function updParticles(dt){const px=player.pos.x,pz=player.pos.z;for(let i=0;i<PN;i++){const m=pMeta[i];m.t+=dt;
 if(m.k===0){if(m.t>2.2)m.t-=2.2;const s=steamSrc[m.si];pPos[i*3]=s.x+Math.sin(m.a)*.15+m.t*.14;pPos[i*3+1]=1.0+m.t*.6;pPos[i*3+2]=s.z+Math.cos(m.a)*.15;}
 else if(m.k===2){if(m.t>.9)m.t-=.9;const F=globalThis.__ftn||{r0:1.0,rk:.45,y0:1.66,yk:1.45},r=F.r0+m.t*F.rk;pPos[i*3]=Math.sin(m.a)*r;pPos[i*3+1]=F.y0-m.t*m.t*F.yk;pPos[i*3+2]=Math.cos(m.a)*r;}
 else{pPos[i*3]=px-10+m.r*20+Math.sin(m.t*.3+m.a)*.5;pPos[i*3+1]=.5+((m.a*3+m.t*.05)%3.5);pPos[i*3+2]=pz-10+((m.h*20+m.t*.2)%20);}}pGeo.attributes.position.needsUpdate=true;}
