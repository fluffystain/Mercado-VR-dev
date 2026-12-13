/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- loop ---------------- */
await prog(92,'Warming up the lights…');
await setupPost();
document.querySelectorAll('[data-q]').forEach(b=>{b.classList.toggle('sel',b.dataset.q===qName);b.setAttribute('aria-pressed',b.dataset.q===qName);});$('qNote').textContent=Q.note;
let last=performance.now(),tAcc=0;
function frame(){const now=performance.now(),dt=__CMP.tick(Math.min(.05,(now-last)/1000));last=now;tAcc+=dt;if(speakCD>0)speakCD-=dt;
 if(!renderer.xr.isPresenting)camera.position.y=__CMP.eye();
 if(__CMP.on)__CMP.camera();   // comparison mode: fixed viewpoint
 updateView();
 if(playing)updatePlayer(dt);else{rig.position.x=player.pos.x;rig.position.z=player.pos.z;if(mode==='menu')look.yaw=Math.sin(tAcc*.08)*.35;}
 if(renderer.xr.isPresenting){rig.position.x=player.pos.x;rig.position.z=player.pos.z;}
 {const cd=__CMP.charDt(dt);for(const c of chars)c.update(cd);updDog(cd);updPigeons(cd);updPets(cd);}   // comparison mode freezes the crowd
 if(playing){factors();updateAwareness(dt);trackStats(dt);teamUpdate(dt);checkGoal();updateHUD(dt);}else if(mode==='menu'){camera.getWorldPosition(headPos);for(const c of people){c.pdist=Math.hypot(headPos.x-c.pos.x,headPos.z-c.pos.z);c.pang=Math.atan2(headPos.x-c.pos.x,headPos.z-c.pos.z);c.mesh.castShadow=c.pdist<Q.csd;}}
 if(renderer.xr.isPresenting)xrFrame(dt);
 if(E.big||renderer.xr.isPresenting){const tx=Math.round(player.pos.x/4)*4,tz=Math.round(player.pos.z/4)*4;sun.target.position.set(tx,0,tz);sun.position.set(tx+sunDir.x*90,sunDir.y*90,tz+sunDir.z*90);}
 wxFrame(dt,tAcc);swayFlags(tAcc);updParticles(dt);if(window.__fx)window.__fx.frame(tAcc);M.water.normalMap.offset.set(tAcc*.02,tAcc*.013);skyMat.uniforms.time.value=tAcc;if(M.sheet)M.sheet.opacity=.3+Math.sin(tAcc*9)*.05;
 skyMesh.position.copy(rig.position);
 if(renderer.xr.isPresenting)renderer.render(scene,camera);
 else if(mode==='cardboard'&&stereo)stereo.render(scene,camera);
 else if(composer){gradePass.uniforms.time.value=tAcc;composer.render(dt);}
 else renderer.render(scene,camera);}
renderer.setAnimationLoop(frame);
await prog(100,'Ready');
window.__mercadoReady=true;
$('loading').remove();$('menu').hidden=false;
