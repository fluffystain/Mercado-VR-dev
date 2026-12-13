/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- game flow ---------------- */
let warnedExit=false;
function checkGoal(){const done=list.every(i=>i.done),X=E.exit;if(player.pos.x>X.x0&&player.pos.x<X.x1&&player.pos.z>X.z0&&player.pos.z<X.z1){if(done)win();else if(!warnedExit){warnedExit=true;toast('Not yet: you still need '+list.filter(i=>!i.done).map(i=>i.es).join(', ')+'.');}}else if(Math.hypot(player.pos.x-E.exitMarker.x,player.pos.z-E.exitMarker.z)>5)warnedExit=false;}
function fmt(s){s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function rating(v){return v>=85?'Ghost':v>=70?'Local':v>=50?'Noticeable':v>=30?'Out of place':'Sore thumb';}
function computeScores(){const avg=stats.heat/Math.max(1,stats.time);const pen={heat:Math.round(avg*110),shouts:stats.shouts*7,stops:stats.stops*18,tres:Math.round(stats.trespass*2),run:Math.round(stats.run*1.2),off:Math.round(stats.off)};
 const blend=clamp(100-(pen.heat+pen.shouts+pen.stops+pen.tres+pen.run+pen.off),0,100);const hits=team.filter(c=>c.tagged).length,falses=chars.filter(c=>c.tagged&&c.role!=='surv').length;
 let surv=null;if(svSel!=='none')surv=team.length?clamp(Math.round(100*hits/team.length-12*falses+(drone&&droneTagged?10:0)-5*peeks),0,100):clamp(100-12*falses-5*peeks,0,100);return{pen,blend,hits,falses,surv};}
function blendHTML(sc){return `<h4>BLENDING IN</h4><div class="sc">${sc.blend}<span style="font-size:20px">/100</span></div><div><b>${rating(sc.blend)}</b></div><ul><li>Average suspicion around you: −${sc.pen.heat}</li><li>People who called you out: ${stats.shouts} (−${sc.pen.shouts})</li><li>Stopped by the ${E.cop.name}: ${stats.stops} (−${sc.pen.stops})</li><li>Time behind counters: ${Math.round(stats.trespass)}s (−${sc.pen.tres})</li><li>Time running: ${Math.round(stats.run)}s (−${sc.pen.run})</li>${E.offPath?`<li>Time off the paths: ${Math.round(stats.off)}s (−${sc.pen.off})</li>`:''}${cams.length?`<li>Time on CCTV: ${Math.round(stats.cctv)}s (no direct penalty${svLevel==='pro'?', but the pros were watching the feeds':''})</li>`:''}</ul>`;}
function endGame(early){ended=true;playing=false;cbWalk=false;document.body.classList.remove('playing');$('tag').style.display='none';$('buy').style.display='none';$('progbtn').style.display='none';$('mapbtn').style.display='none';$('camtag').style.visibility='hidden';$('peek').hidden=true;$('mapov').hidden=true;mapPanel.visible=false;if(drone&&drone.gain)drone.gain.gain.value=0;
 const t=(performance.now()-startT)/1000,sc=computeScores(),done=list.filter(i=>i.done).length;
 let h=early?`<p><b>You ended the run early.</b> You ${E.tasks?'completed':'bought'} ${done} of 3 and didn't reach ${E.exitLabel}. Here's how you were doing.</p>`:'';h+=blendHTML(sc);
 if(svSel!=='none'){const nm=svLevel==='none'?'Nobody':TEAMS[svLevel].name;
  h+=`<h4>COUNTER-SURVEILLANCE</h4><div class="sc">${sc.surv}<span style="font-size:20px">/100</span></div><div>${svSel==='unknown'?'Who was really on you: ':'Team: '}<b>${nm}</b>${team.length?' · '+team.length+' on foot':''}${drone?' · drone':''}${k9?' · sniffer dog':''}</div>`;
  if(team.length)h+=`<div>You spotted ${sc.hits} of ${team.length}. Wrong tags: ${sc.falses}.${drone?' Drone '+(droneTagged?'spotted (+10).':'missed.'):''}</div><div>They had eyes on you ${Math.round(100*stats.watched/Math.max(1,stats.time))}% of the time. Longest you shook them: ${Math.round(stats.lostMax)}s.</div><ul>`+team.map(c=>`<li class="${c.tagged?'ok':'no'}">${c.tagged?'✓':'✗'} ${describe(c.o)}</li>`).join('')+'</ul>';
  else h+=`<div>Nobody was following you. Wrong tags: ${sc.falses}.</div>`;
  if(peeks)h+=`<div>You checked your progress ${peeks} time${peeks>1?'s':''} (−${peeks*5}).</div>`;}
 const total=sc.surv===null?sc.blend:Math.round(sc.blend*.6+sc.surv*.4);
 h+=early?`<h4>OVERALL</h4><div>No overall score for an unfinished run. Time ${fmt(t)}.</div>`:`<h4>OVERALL</h4><div class="sc">${total}</div><div>Time ${fmt(t)} · ${E.name} · clothes: ${outfitSel}</div>`;
 $('end').className='ov '+(early?'lose':'win');$('end').hidden=false;$('endT').textContent=early?'RUN ENDED':E.win;$('endP').innerHTML=h;
 if(hud3d.visible){const g=hudG;g.clearRect(0,0,512,200);g.fillStyle='rgba(0,0,0,.8)';g.fillRect(0,0,512,200);g.textAlign='center';g.fillStyle='#8be36b';g.font='bold 34px Anton, Impact, sans-serif';g.fillText((early?'RUN ENDED':E.win)+(early?'':' · '+total),256,60);
  g.font='18px Rubik, Arial, sans-serif';g.fillStyle='#fff';g.fillText('Blend '+sc.blend+' ('+rating(sc.blend)+')'+(sc.surv!==null?' · Spotted '+sc.hits+'/'+team.length:''),256,105);g.fillText(mode==='xr'?'Pull trigger to play again':'Tap to play again',256,150);g.textAlign='left';hudTex.needsUpdate=true;}}
function peekAllowed(){return svSel!=='pro'&&svSel!=='unknown';}
function openPeek(){if(!playing||!peekAllowed()||mode!=='touch')return;playing=false;document.body.classList.remove('playing');$('progbtn').style.display='none';$('tag').style.display='none';$('buy').style.display='none';document.exitPointerLock?.();$('peekRes').innerHTML='';$('peekYes').hidden=false;$('peekWarn').hidden=false;$('peek').hidden=false;}
function showPeek(){peeks++;const sc=computeScores(),done=list.filter(i=>i.done).length;let h=`<h4>SO FAR</h4><div>${E.tasks?"Tasks":"Items"}: ${done} of 3 · Time: ${fmt((performance.now()-startT)/1000)}</div>`+blendHTML(sc);
 if(svSel!=='none')h+=`<h4>COUNTER-SURVEILLANCE</h4><div class="sc">${sc.surv}<span style="font-size:20px">/100</span></div><div>${team.length?`Your tags so far: ${sc.hits} correct, ${sc.falses} wrong. Team: ${TEAMS[svLevel].name}, ${team.length} on foot.`:`Your tags so far: ${sc.falses} wrong. Nobody is following you.`}</div><div>Checks used: ${peeks} (−${peeks*5})</div>`;
 $('peekRes').innerHTML=h;$('peekYes').hidden=true;$('peekWarn').hidden=true;}
function closePeek(){$('peek').hidden=true;if(!ended){playing=true;document.body.classList.add('playing');}}
function win(){if(ended)return;chime();endGame(false);}
function policeStop(c){if(player.caught)return;player.caught=true;stats.stops++;c.say(E.cop.stop,true);toast('The '+E.cop.name+' stops you for a few questions…',3500);sting();c.path=null;c.state='watch';c.timer=6;
 setTimeout(()=>{c.say(E.cop.release,true);player.caught=false;c.aw=.15;c.alerted=false;c.walkSpd=1.05;c.patrol();toast('He lets you go, but it counts against your score.',3000);},4500);}
function pause(){if(!playing)return;$('mapbtn').style.display='none';playing=false;document.body.classList.remove('playing');document.exitPointerLock?.();$('menu').hidden=false;$('playTouch').textContent='RESUME';$('tag').style.display='none';$('buy').style.display='none';$('progbtn').style.display='none';$('endRun').hidden=false;}
async function start(m){initAudio();if(AC&&AC.state==='suspended')AC.resume().catch(()=>{});  // iOS can refuse; the game carries on
 if(mode!=='menu'&&!ended&&m==='touch'){$('menu').hidden=true;$('endRun').hidden=true;playing=true;document.body.classList.add('playing');return;}
 mode=m;beginRun();
 if(m==='cardboard'){const gp=enableGyro();try{await document.documentElement.requestFullscreen?.();}catch(e){}try{await screen.orientation?.lock?.('landscape');}catch(e){}await gp;
  stereo=new StereoEffect(renderer);stereo.setEyeSeparation(.064);stereo.setSize(innerWidth,innerHeight);hud3d.visible=true;reticle.visible=true;document.body.classList.add('cb');
  setTimeout(()=>{if(!gyroOK)toast('No motion-sensor access here: drag to look, tap to walk. Open the page in its own browser tab for head tracking.',5000);},1500);}
 else if(m==='touch'&&isTouch){try{await document.documentElement.requestFullscreen?.();}catch(e){}}
 $('menu').hidden=true;playing=true;startT=performance.now();document.body.classList.add('playing');
 setTimeout(()=>toast((E.tasks?'Tasks: '+list.map(i=>i.es.toLowerCase()).join('; ')+'. Then go to ':'Buy '+list.map(i=>i.es).join(', ')+'. Then leave by ')+E.exitLabel+'. Act natural.'+(svSel!=='none'?' Tag anyone you think is following you.':''),6000),400);setTimeout(()=>{$('tip').style.opacity=0;},14000);}
function startXR(){if(!navigator.xr)return;initAudio();navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','bounded-floor','hand-tracking']}).then(async s=>{
 await renderer.xr.setSession(s);try{renderer.xr.setFoveation(1);}catch(e){}sun.shadow.mapSize.set(1024,1024);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}mode='xr';beginRun();hud3d.visible=true;document.body.classList.add('xr','playing');$('menu').hidden=true;playing=true;startT=performance.now();rig.rotation.y=look.yaw;
 setTimeout(()=>toast((E.tasks?'Tasks: '+list.map(i=>i.es.toLowerCase()).join('; ')+', then ':'Buy '+list.map(i=>i.es).join(', ')+', then leave by ')+E.exitLabel+'.',6000),600);setTimeout(()=>toast('Trigger/A: buy or photo · Grip/B: tag · X: map · Y: pause',6000),7000);
 s.addEventListener('end',()=>{document.body.classList.remove('xr');hud3d.visible=false;mapPanel.visible=false;vig3d.visible=false;mode='touch';camera.position.set(0,PH,0);camera.quaternion.identity();sun.shadow.mapSize.set(Q.shadow,Q.shadow);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}if(!ended){vrPaused=false;playing=true;pause();}});}).catch(e=>toast('Could not start VR: '+e.message));}
$('playTouch').onclick=()=>start('touch');$('playCB').onclick=()=>start('cardboard');$('playXR').onclick=startXR;$('again').onclick=()=>location.reload();$('pausebtn').onclick=pause;
$('tag').addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();toggleTag();},{passive:false});$('tag').onclick=toggleTag;
document.querySelectorAll('[data-sv]').forEach(b=>b.onclick=()=>setSv(b.dataset.sv));document.querySelectorAll('[data-wx]').forEach(b=>b.onclick=()=>setWx(b.dataset.wx));setWx(wxMode);
function setSv(v){svSel=v;try{localStorage.setItem('mercadoSv',v);}catch(e){}document.querySelectorAll('[data-sv]').forEach(x=>{x.classList.toggle('sel',x.dataset.sv===v);x.setAttribute('aria-pressed',x.dataset.sv===v);});$('svNote').textContent=SVNOTE[v];}
setSv('none');
$('buy').addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();tryBuy();},{passive:false});$('buy').onclick=tryBuy;
$('sound').onclick=()=>{audioOn=!audioOn;$('sound').textContent='Sound: '+(audioOn?'on':'off');$('sound').setAttribute('aria-pressed',audioOn);if(master)master.gain.value=audioOn?.9:0;if(!audioOn&&'speechSynthesis' in window)speechSynthesis.cancel();};
document.querySelectorAll('[data-outfit]').forEach(b=>b.onclick=()=>{outfitSel=b.dataset.outfit;try{localStorage.setItem('mercadoOutfit',outfitSel);}catch(e){}document.querySelectorAll('[data-outfit]').forEach(x=>{x.classList.toggle('sel',x===b);x.setAttribute('aria-pressed',x===b);});
 $('outfitNote').textContent=outfitSel==='local'?'Work shirt, jeans and a palm hat. You fit right in.':'Bright print shirt, shorts and a camera round your neck. People notice you just by standing close. Suspicion builds 60% faster.';});
document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>applyQuality(b.dataset.q));
$('progbtn').onclick=openPeek;$('mapbtn').onclick=openMap;$('mapClose').onclick=closeMap;$('peekYes').onclick=showPeek;$('peekNo').onclick=closePeek;
$('endRun').onclick=()=>{$('menu').hidden=true;$('endRun').hidden=true;endGame(true);};
$('title').textContent=E.title;$('sub').textContent=E.sub;$('jobText').innerHTML=E.job;$('runLi').textContent=E.runNote;$('copName').textContent=E.cop.name.toUpperCase();
$('copLi').innerHTML=`Most people just get curious. A few busybodies will shout, and then the <b>${E.cop.name}</b> may come over for a word. Browse a stall calmly and they lose interest.`;
$('envNote').textContent=E.note;
document.querySelectorAll('[data-env]').forEach(b=>{const on=b.dataset.env===ENV_ID;b.classList.toggle('sel',on);b.setAttribute('aria-pressed',on);b.onclick=()=>{if(b.dataset.env===ENV_ID)return;try{localStorage.setItem('mercadoEnv',b.dataset.env);}catch(e){}$('envNote').textContent='Loading '+ENVS[b.dataset.env].name+'…';location.hash=b.dataset.env;location.reload();};});
try{const sv=localStorage.getItem('mercadoSv');if(sv&&SVNOTE[sv])setSv(sv);const of=localStorage.getItem('mercadoOutfit');if(of==='tourist')document.querySelector('[data-outfit="tourist"]').click();}catch(e){}
if(navigator.xr&&navigator.xr.isSessionSupported){navigator.xr.isSessionSupported('immersive-vr').then(ok=>{if(ok)$('playXR').hidden=false;}).catch(()=>{});}
document.addEventListener('visibilitychange',()=>{if(!AC)return;if(document.hidden)AC.suspend().catch(()=>{});else if(audioOn)AC.resume().catch(()=>{});});
$('end').addEventListener('click',e=>{if(e.target===$('end'))location.reload();});
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);if(stereo)stereo.setSize(innerWidth,innerHeight);if(composer){composer.setSize(innerWidth,innerHeight);gradePass.uniforms.res.value.set(innerWidth,innerHeight);}});
