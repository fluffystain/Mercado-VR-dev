/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- ambience ---------------- */
const AMB={on:false,acc:0,stepD:0,carT:3,birdT:1,evT:30,voices:[],gust:.5,fs:1};
function noiseBuf(kind,sec){const n=Math.floor(AC.sampleRate*sec),b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);let b0=0,b1=0,b2=0,l=0;
 for(let i=0;i<n;i++){const w=Math.random()*2-1;if(kind==='white')d[i]=w*.5;else if(kind==='pink'){b0=.99765*b0+w*.099046;b1=.963*b1+w*.2965164;b2=.57*b2+w*1.0526913;d[i]=(b0+b1+b2+w*.1848)*.11;}else{l=(l+.02*w)/1.02;d[i]=l*3.5;}}return b;}
function loopSrc(buf,rate=1){const s=AC.createBufferSource();s.buffer=buf;s.loop=true;s.playbackRate.value=rate;s.start(0,Math.random()*(buf.duration-.1));return s;}
function filt(type,f,q=.7){const b=AC.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;return b;}
function gainN(v=0){const g=AC.createGain();g.gain.value=v;return g;}
function chainTo(out,...n){for(let i=0;i<n.length-1;i++)n[i].connect(n[i+1]);n[n.length-1].connect(out);return n[n.length-1];}
function panOut(p,v){const g=gainN(v);if(AC.createStereoPanner){const sp=AC.createStereoPanner();sp.pan.value=clamp(p,-1,1);g.connect(sp).connect(AMB.bus);}else g.connect(AMB.bus);return g;}
function ambInit(){const W=noiseBuf('white',3),P=noiseBuf('pink',5),Br=noiseBuf('brown',5);Object.assign(AMB,{W,P,Br});AMB.bus=gainN(1);AMB.bus.connect(master);
 AMB.gCrowd=gainN(0);chainTo(AMB.bus,loopSrc(P,.9),filt('bandpass',430,.55),AMB.gCrowd);
 AMB.gBabble=gainN(0);AMB.gBabble.connect(AMB.bus);
 for(let i=0;i<6;i++){const src=loopSrc(W,1),f1=filt('bandpass',500,6),f2=filt('bandpass',1500,8),mix=gainN(1),g2=gainN(.55),g=gainN(0);src.connect(f1);src.connect(f2);f1.connect(mix);f2.connect(g2).connect(mix);mix.connect(g);
  if(AC.createStereoPanner){const sp=AC.createStereoPanner();sp.pan.value=(Math.random()*2-1)*.75;g.connect(sp).connect(AMB.gBabble);}else g.connect(AMB.gBabble);AMB.voices.push({f1,f2,g,t:0,male:i%2===0});}
 AMB.gTraffic=gainN(0);chainTo(AMB.bus,loopSrc(Br,.7),filt('lowpass',170,.8),AMB.gTraffic);
 AMB.gTrafHiss=gainN(0);chainTo(AMB.bus,loopSrc(P,1),filt('bandpass',1100,.5),AMB.gTrafHiss);
 AMB.gWind=gainN(0);chainTo(AMB.bus,loopSrc(P,.6),filt('lowpass',360,1.2),AMB.gWind);
 AMB.gLeaves=gainN(0);chainTo(AMB.bus,loopSrc(W,1),filt('highpass',3200,.5),AMB.gLeaves);
 AMB.gRain=gainN(0);chainTo(AMB.bus,loopSrc(W,1),filt('highpass',950,.6),filt('lowpass',7000,.5),AMB.gRain);
 AMB.gRainLow=gainN(0);chainTo(AMB.bus,loopSrc(P,1.1),filt('lowpass',520,.7),AMB.gRainLow);
 AMB.gWater=gainN(0);chainTo(AMB.bus,loopSrc(P,1.3),filt('bandpass',1700,.7),AMB.gWater);
 AMB.on=true;}
function babbleTick(){const now=AC.currentTime;for(const v of AMB.voices){if(v.t>now+.08)continue;const st=Math.max(v.t,now+.01);if(Math.random()<.22){v.t=st+rr2(.15,.7);continue;}
 const d=rr2(.07,.21);v.f1.frequency.setTargetAtTime(v.male?rr2(280,700):rr2(380,920),st,.015);v.f2.frequency.setTargetAtTime(rr2(900,2400),st,.02);v.g.gain.setTargetAtTime(rr2(2.5,6),st,.012);v.g.gain.setTargetAtTime(0,st+d*.75,.025);v.t=st+d;}}
function ambProfile(x,z){let p;
 switch(ENV_ID){case'mercado':p={traffic:.25,carRate:.35,birds:.4,bk:'grackle',wind:.08,trees:.3,moped:true,bed:.06};break;
  case'city':p={traffic:.85,carRate:1,birds:.15,bk:'sparrow',wind:.12,trees:.1,bed:.08};break;
  case'woods':p={traffic:.03,carRate:.03,birds:1,bk:'wood',wind:.45,trees:1,bed:0};break;
  case'suburb':p={traffic:.3,carRate:.3,birds:.5,bk:'crow',wind:.12,trees:.3,bed:.02};break;
  default:{const Z={town:{traffic:.8,carRate:.9,birds:.2,wind:.12,trees:.1,bed:.07},res:{traffic:.3,carRate:.22,birds:.6,wind:.2,trees:.45,bed:0},rural:{traffic:.06,carRate:.04,birds:.9,wind:.5,trees:.7,bed:0},park:{traffic:.12,carRate:.05,birds:.85,wind:.35,trees:.85,bed:.01}};
   p={traffic:0,carRate:0,birds:0,wind:0,trees:0,bed:0};let n=0;const zs={};for(const[ox,oz]of[[0,0],[0,0],[14,0],[-14,0],[0,14],[0,-14]]){const zn=E.zoneAt?E.zoneAt(x+ox,z+oz):'town',q=Z[zn]||Z.res;zs[zn]=(zs[zn]||0)+1;for(const k in p)p[k]+=q[k];n++;}
   for(const k in p)p[k]/=n;const top=Object.entries(zs).sort((a,b)=>b[1]-a[1])[0][0];p.bk=top==='town'?'sparrow':top==='rural'?'wood':'garden';}}
 p.water=0;if(E.fountain)p.water=clamp(1-Math.hypot(x,z)/14,0,1);if(E.birds&&E.birds.kind==='duck')p.water=Math.max(p.water,clamp(1-(Math.hypot(x-E.birds.x,z-E.birds.z)-4)/16,0,1)*.6);
 if(ENV_ID==='town')p.water=Math.max(p.water,clamp(1-(Math.hypot(x-66,z-66)-12)/18,0,1)*.7);return p;}
function ambUpdate(dt){if(!AC||!AMB.on)return;babbleTick();AMB.acc+=dt;if(AMB.acc<.25)return;const dtt=AMB.acc;AMB.acc=0;const now=AC.currentTime,P=player.pos;
 let crowd=0;for(const c of chars){if(c.state==='gone')continue;const d=Math.hypot(c.pos.x-P.x,c.pos.z-P.z);if(d<22)crowd+=(1-d/22)*(c.state==='talk'||c.role==='vendor'?1.6:1);}crowd=Math.min(1.4,crowd/7);
 const pr=ambProfile(P.x,P.z),rain=WX.r,wind=Math.max(pr.wind,WX.w*.8),on=audioOn?1:0;AMB.gust=clamp(AMB.gust+(Math.random()-.5)*.3,.2,1);AMB.pr=pr;
 const set=(g,v)=>g.gain.setTargetAtTime(Math.max(0,v)*on,now,.9);
 set(AMB.gCrowd,crowd*.4*(1-rain*.35)+pr.bed);set(AMB.gBabble,crowd*.6*(1-rain*.4));
 set(AMB.gTraffic,pr.traffic*.55);set(AMB.gTrafHiss,pr.traffic*.07*(1+WX.wet*2));
 set(AMB.gWind,wind*.34*AMB.gust);set(AMB.gLeaves,pr.trees*wind*.05*AMB.gust);
 set(AMB.gRain,rain*.12);set(AMB.gRainLow,rain*.24);set(AMB.gWater,pr.water*.12);
 if(!audioOn)return;
 AMB.carT-=dtt;if(AMB.carT<=0){AMB.carT=pr.carRate>.01?rr2(2,6)/pr.carRate:10;if(pr.carRate>.01&&Math.random()<.85)carPass(!!pr.moped,pr.traffic);}
 AMB.birdT-=dtt;if(AMB.birdT<=0){const r=Math.max(.04,pr.birds*(1-rain*.85));AMB.birdT=rr2(.6,2.6)/r;if(pr.water>.3&&Math.random()<.2)quack();else birdCall(pr.bk);}
 AMB.evT-=dtt;if(AMB.evT<=0){AMB.evT=rr2(45,90);special(P);}}
function sweep(out,type,f0,f1,st,dur,vol,bp){const o=AC.createOscillator(),g=gainN(0);o.type=type;o.frequency.setValueAtTime(f0,st);o.frequency.exponentialRampToValueAtTime(f1,st+dur);g.gain.setValueAtTime(.0001,st);g.gain.exponentialRampToValueAtTime(vol,st+Math.min(.02,dur*.3));g.gain.exponentialRampToValueAtTime(.0001,st+dur);
 if(bp){const f=filt('bandpass',bp[0],bp[1]);o.connect(f).connect(g);}else o.connect(g);g.connect(out);o.start(st);o.stop(st+dur+.05);}
function birdCall(kind){const t=AC.currentTime,out=panOut(Math.random()*2-1,.5+Math.random()*.5);
 if(kind==='crow'){const n=2+(Math.random()*3|0);for(let k=0;k<n;k++)sweep(out,'sawtooth',640,500,t+k*.42,.3,.05,[1250,4]);return;}
 if(kind==='grackle'){sweep(out,'sine',1700,6400,t,.26,.035);sweep(out,'sine',3200,2100,t+.32,.12,.03);if(Math.random()<.5)sweep(out,'sine',2200,5200,t+.55,.18,.03);return;}
 if((kind==='wood'||kind==='garden')&&Math.random()<.16){[[.3,0],[.5,.42],[.28,1.02],[.28,1.42],[.28,1.82]].forEach(([d,o])=>sweep(out,'sine',440,400,t+o,d,.05,[450,2]));return;}
 if(kind==='wood'&&Math.random()<.07){for(let k=0;k<12;k++){const s=AC.createBufferSource();s.buffer=AMB.W;const g=gainN(0),f=filt('bandpass',1400,3);s.connect(f).connect(g).connect(out);const st=t+k*.05;g.gain.setValueAtTime(.5,st);g.gain.exponentialRampToValueAtTime(.001,st+.03);s.start(st,Math.random(),.04);}return;}
 const n=3+(Math.random()*5|0),base=(kind==='sparrow'?2800:2400)+Math.random()*2600;let st=t;for(let k=0;k<n;k++){const d=rr2(.04,.12);sweep(out,'sine',base*rr2(.85,1.15),base*rr2(.6,1.5),st,d,kind==='sparrow'?.022:.03);st+=d+rr2(.02,.09);}}
function quack(){const t=AC.currentTime,out=panOut(Math.random()*2-1,.7);const n=2+(Math.random()*3|0);for(let k=0;k<n;k++)sweep(out,'sawtooth',290,250,t+k*.22,.14,.06,[1050,5]);}
function carPass(moped,tr){const t=AC.currentTime,dur=moped?rr2(3,5):rr2(3.5,6.5),dir=Math.random()<.5?-1:1,peak=(moped?.09:.15)*(.55+tr*.5)*rr2(.45,1);
 const g=gainN(.0001);if(AC.createStereoPanner){const sp=AC.createStereoPanner();sp.pan.setValueAtTime(-dir*.9,t);sp.pan.linearRampToValueAtTime(dir*.9,t+dur);g.connect(sp).connect(AMB.bus);}else g.connect(AMB.bus);
 const src=AC.createBufferSource();src.buffer=AMB.P;src.loop=true;src.connect(filt('bandpass',moped?900:620,.6)).connect(g);
 const o=AC.createOscillator();o.type='sawtooth';const f=moped?rr2(110,165):rr2(42,70);o.frequency.setValueAtTime(f*1.06,t);o.frequency.setValueAtTime(f*1.06,t+dur*.45);o.frequency.linearRampToValueAtTime(f*.93,t+dur*.6);o.connect(filt('lowpass',moped?900:240,1)).connect(gainN(moped?.45:.32)).connect(g);
 if(WX.wet>.3){const s2=AC.createBufferSource();s2.buffer=AMB.W;s2.loop=true;s2.connect(filt('highpass',2400,.5)).connect(gainN(.5*WX.wet)).connect(g);s2.start(t);s2.stop(t+dur);}
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+dur*.5);g.gain.exponentialRampToValueAtTime(.0001,t+dur);src.start(t,Math.random()*2);src.stop(t+dur+.05);o.start(t);o.stop(t+dur+.05);}
function thunder(delay){if(!AC||!audioOn)return;const t=AC.currentTime+delay,s=AC.createBufferSource();s.buffer=AMB.Br;const f=filt('lowpass',260,.7),g=gainN(.0001);s.connect(f).connect(g).connect(AMB.bus);
 f.frequency.setValueAtTime(320,t);f.frequency.exponentialRampToValueAtTime(70,t+5);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.9,t+.25);g.gain.exponentialRampToValueAtTime(.3,t+1.4);g.gain.exponentialRampToValueAtTime(.0001,t+5.5);s.start(t,Math.random()*1.5);s.stop(t+5.6);}
function special(P){if(ENV_ID==='town'&&Math.hypot(P.x-50,P.z+100)<60){const t=AC.currentTime,out=panOut(0,.8);[[659,0],[523,.45],[784,.9]].forEach(([f,o])=>sweep(out,'sine',f,f,t+o,1.1,.05));
  const s=AC.createBufferSource();s.buffer=AMB.Br;s.loop=true;const g=gainN(.0001);s.connect(filt('lowpass',140,.8)).connect(g).connect(AMB.bus);g.gain.setValueAtTime(.0001,t+3);g.gain.exponentialRampToValueAtTime(.45,t+8);g.gain.exponentialRampToValueAtTime(.0001,t+16);s.start(t+3);s.stop(t+16.2);}
 else if(ENV_ID==='suburb'){const t=AC.currentTime,out=panOut(rr2(-.8,.8),.35);for(let k=0;k<16;k++)sweep(out,'square',k%2?740:880,k%2?740:880,t+k*.42,.3,.025,[1400,1.5]);}
 else if(ENV_ID==='city'&&Math.random()<.4){const t=AC.currentTime,out=panOut(rr2(-1,1),.25);for(let k=0;k<6;k++){sweep(out,'sawtooth',650,1350,t+k*1.2,.6,.02,[1200,2]);sweep(out,'sawtooth',1350,650,t+k*1.2+.6,.6,.02,[1200,2]);}}}
function surfAt(x,z){if(E.grassAt&&E.grassAt(x,z))return'grass';if(ENV_ID==='woods')return'gravel';if(E.zoneAt){const zn=E.zoneAt(x,z);if(zn==='rural'||zn==='park')return'gravel';}return'stone';}
function footstep(run){const t=AC.currentTime,s=surfAt(player.pos.x,player.pos.z),v=(run?1.25:1)*.55,out=gainN(1);out.connect(AMB.bus);
 const burst=(f,type,q,st,dur,vol)=>{const src=AC.createBufferSource();src.buffer=AMB.W;const g=gainN(.0001),fl=filt(type,f,q);src.connect(fl).connect(g).connect(out);g.gain.setValueAtTime(.0001,st);g.gain.exponentialRampToValueAtTime(vol,st+.006);g.gain.exponentialRampToValueAtTime(.0001,st+dur);src.start(st,Math.random()*2.5,dur+.03);};
 if(s==='stone'){burst(1900,'bandpass',1.3,t,.06,.5*v);sweep(out,'sine',120,60,t,.06,.18*v);}
 else if(s==='gravel'){for(let k=0;k<4;k++)burst(rr2(2200,3600),'bandpass',.9,t+k*.022,.05,.35*v);}
 else burst(1000,'lowpass',.7,t,.13,.32*v);
 if(WX.wet>.35&&s!=='grass')burst(3200,'bandpass',.6,t+.015,.2,.3*v*WX.wet);}
function ambStep(dt){if(!AC||!AMB.on||!audioOn||!playing)return;AMB.stepD+=player.speed*dt;const run=player.speed>2.2;if(AMB.stepD>(run?1.05:.74)){AMB.stepD=0;footstep(run);}}
function wxSetup(){if(ENV_ID==='woods'&&!E.grassAt)E.grassAt=(x,z)=>walkable(x,z,.35)?0:1;
 try{rainFX=makeRain();}catch(e){console.warn(e);}try{grassFX=makeGrass();}catch(e){console.warn(e);}try{puddles=makePuddles();}catch(e){console.warn(e);}try{blobs=makeBlobs();}catch(e){console.warn(e);}
 wxInit();}
function wxFrame(dt,t){frameNo++;wxUpdate(dt);camera.getWorldPosition(_v2);if(rainFX){const u=rainFX.material.uniforms;u.time.value=t;u.cpos.value.copy(_v2);}if(grassFX){const u=grassFX.material.uniforms;u.time.value=t;u.cpos.value.copy(_v2);}
 blobUpdate();vrAssist(dt);ambUpdate(dt);}
const WXNOTE={auto:'The weather can change during a run, but never more than once every five minutes. People react: umbrellas go up, people on benches get up and everyone walks a little faster. In the rain, hurrying is normal, so it draws less attention.',
 clear:'Dry weather for the whole run.',rain:'Rain for the whole run. Watch how the crowd changes, and who doesn\'t react to it.'};
function setWx(v){wxMode=v;try{localStorage.setItem('mercadoWx',v);}catch(e){}document.querySelectorAll('[data-wx]').forEach(b=>{b.classList.toggle('sel',b.dataset.wx===v);b.setAttribute('aria-pressed',b.dataset.wx===v);});$('wxNote').textContent=WXNOTE[v];wxInit();}

wxSetup();
