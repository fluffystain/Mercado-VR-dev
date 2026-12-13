/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- characters ---------------- */
const chars=[];const EXITS=E.npcExits;
const player={pos:new THREE.Vector3(E.start.x,0,E.start.z),vel:new THREE.Vector3(),speed:0,still:0,bags:0,buying:null,peak:0,yawRate:0,lastYaw:Math.PI,caught:false,fwd:{x:0,z:-1}};
let police=null,baseline=1.2;
let playing=false,mode='menu',ended=false;
class Char{
 constructor(role,o){this.role=role;this.o=o||outfit(role);Object.assign(this,buildChar(this.o));scene.add(this.root);this.pos=this.root.position;
  this.yaw=0;this.tyaw=0;this.spd=0;this.walkSpd=this.o.old?rr(.75,.95):rr(1.0,1.4);if(role==='police')this.walkSpd=1.05;
  this.phase=R()*6;this.aw=0;this.calm=0;this.stareT=0;this.headYaw=0;this.headPitch=0;this.vig=role==='police'?1.0:role==='vendor'?.8:rr(.35,.9);
  this.state='idle';this.timer=rr(0,3);this.path=null;this.pi=0;this.gestT=0;this.gestBoth=false;this.sitting=false;this.bubbleT=0;this.callT=rr(3,12);this.sees=false;this.pdist=99;this.pang=0;this.alerted=false;
  this.ind=new THREE.Sprite(qMat);this.ind.scale.set(.3,.3,1);this.ind.position.y=2.08;this.ind.visible=false;this.root.add(this.ind);
  this.bub=new THREE.Sprite(bubbleMat('…'));this.bub.scale.set(1.5,.33,1);this.bub.position.y=2.32;this.bub.visible=false;this.root.add(this.bub);
  this.cap=role==='shopper'?(R()<.15?1:.72):role==='vendor'?.8:1;this.tagged=false;this.phoneT=0;this.burnT=0;this.glance=false;this.glanceT=0;this.radioT=rr(5,30);this.thinkT=0;
  this.tagMk=new THREE.Sprite(tagMat);this.tagMk.scale.set(.24,.24,1);this.tagMk.position.y=2.2;this.tagMk.visible=false;this.root.add(this.tagMk);
  chars.push(this);if(globalThis.__dress)globalThis.__dress(this);}
 say(text,voice){this.bub.material=bubbleMat(text);this.bub.visible=true;this.bubbleT=2.8;if(voice&&this.pdist<7)speak(text,this.o.female?1.25:.85);}
 place(x,z,yaw){this.pos.set(x,0,z);this.yaw=this.tyaw=yaw||0;}
 goTo(x,z,cb){this.path=findPath(this.pos.x,this.pos.z,x,z);this.pi=0;this.onArrive=cb;this.state='walk';this.stuckT=0;this.lastP={x:this.pos.x,z:this.pos.z};this.goal={x,z};this.repaths=0;}
 arrive(){const cb=this.onArrive;this.path=null;this.onArrive=null;this.state='idle';this.timer=.6;if(cb)cb();}
 release(){if(this.spot){this.spot.used=null;this.spot=null;}if(this.seat){this.seat.used=null;this.seat=null;}this.sitting=false;}
 next(){this.release();
  if(this.role==='surv'){if(this.k9){this.state='idle';this.timer=1;return;}if(!this.active)this.takePost();else this.cover(false);return;}
  if(this.role==='police'){this.patrol();return;}
  if(this.role!=='shopper'){this.state='idle';this.timer=5;return;}
  if(this.jogger){if(R()<.12){const ex=pick(EXITS);this.goTo(ex.x,ex.z,()=>{this.state='gone';this.root.visible=false;this.timer=rr(6,20);this.exit=ex;});return;}let p=null;for(let k=0;k<12;k++){const q=E.big?randomZonePoint(R()<.7?'park':'rural'):randomPlazaPoint();if(Math.hypot(q.x-this.pos.x,q.z-this.pos.z)>15){p=q;break;}}p=p||randomPlazaPoint();this.goTo(p.x,p.z,()=>{this.state='idle';this.timer=.2;});return;}
  if(this.rainy&&this.role==='shopper'&&WX.r>.45&&R()<.16){const ex=E.big?EXITS.reduce((m,e)=>Math.hypot(e.x-this.pos.x,e.z-this.pos.z)<Math.hypot(m.x-this.pos.x,m.z-this.pos.z)?e:m):pick(EXITS);this.goTo(ex.x,ex.z,()=>{this.state='gone';this.root.visible=false;this.timer=rr(8,25);this.exit=ex;});return;}
  const r=R();
  if(r<.55){const hs=E.big?stalls.filter(q=>zoneAt(q.front.x,q.front.z)===this.home):stalls,s=pick(hs.length?hs:stalls),free=s.spots.filter(p=>!p.used);if(free.length){const sp=pick(free);sp.used=this;this.spot=sp;this.goTo(sp.p.x,sp.p.z,()=>{this.state='browse';this.timer=rr(4,11);this.tyaw=sp.yaw;if(R()<.6)this.gestT=1.3;const v=s.vendor;if(v&&R()<.35&&v.bubbleT<=0)v.say(pick(E.ask));});return;}}
  else if(r<.66){const free=seats.filter(s=>!s.used&&(!E.big||Math.hypot(s.p.x-this.pos.x,s.p.z-this.pos.z)<40));if(free.length){const st=pick(free);st.used=this;this.seat=st;this.goTo(st.ap.x,st.ap.z,()=>{this.state='sit';this.sitting=true;this.pos.x=st.p.x;this.pos.z=st.p.z;this.yaw=this.tyaw=st.yaw;this.timer=rr(12,30);});return;}}
  else if(r<(E.big&&this.home==='res'?.68:.76)){const ex=E.big?EXITS.reduce((m,e)=>Math.hypot(e.x-this.pos.x,e.z-this.pos.z)<Math.hypot(m.x-this.pos.x,m.z-this.pos.z)?e:m):pick(EXITS);this.goTo(ex.x,ex.z,()=>{this.state='gone';this.root.visible=false;this.timer=rr(4,16);this.exit=ex;});return;}
  else if(r<.82&&E.lookSpot){const Ls=E.lookSpot,hz=Math.abs(Math.sin(Ls.yaw))>.5;this.goTo(Ls.x+(hz?0:rr(-Ls.w,Ls.w)),Ls.z+(hz?rr(-Ls.w,Ls.w):0),()=>{this.state='idle';this.timer=rr(4,9);this.tyaw=Ls.yaw;this.headPitch=.15;});return;}
  const p=E.big?randomZonePoint(R()<.85?this.home:pick(['town','res','park','rural'])):randomPlazaPoint();this.goTo(p.x,p.z,()=>{this.state='idle';this.timer=rr(2,5);});}
 patrol(){this.ri=((this.ri??-1)+1)%PATROL.length;const p=PATROL[this.ri];this.walkSpd=1.05;this.goTo(p[0],p[1],()=>{this.state='look';this.timer=rr(3,6);});}
 investigate(x,z){this.release();this.aw=Math.max(this.aw,.4);this.walkSpd=1.5;this.say(E.cop.investigate,true);this.goTo(x,z,()=>{this.state='look';this.timer=6;});}
 follow(dt){
  const w=this.path&&this.path[this.pi];if(!w){this.arrive();return;}
  const dx=w.x-this.pos.x,dz=w.z-this.pos.z,d=Math.hypot(dx,dz);
  if(d<.3){this.pi++;if(this.pi>=this.path.length)this.arrive();return;}
  let vx=dx/d,vz=dz/d,sx=0,sz=0;
  for(const o of chars){if(o===this||o.state==='gone'||o.role==='vendor')continue;const ex=this.pos.x-o.pos.x,ez=this.pos.z-o.pos.z,e2=ex*ex+ez*ez;if(e2<.6&&e2>1e-4){const e=Math.sqrt(e2);sx+=ex/e*(.78-e);sz+=ez/e*(.78-e);}}
  {const ex=this.pos.x-player.pos.x,ez=this.pos.z-player.pos.z,e2=ex*ex+ez*ez;if(e2<.8&&e2>1e-4){const e=Math.sqrt(e2);sx+=ex/e*(.9-e)*1.5;sz+=ez/e*(.9-e)*1.5;}}
  vx+=sx*1.6;vz+=sz*1.6;const n=Math.hypot(vx,vz)||1;vx/=n;vz/=n;
  this.spd+=(this.walkSpd*(this.rainy?1.18:1)-this.spd)*Math.min(1,dt*3);
  this.pos.x+=vx*this.spd*dt;this.pos.z+=vz*this.spd*dt;collide(this.pos,.2);constrainWalk(this.pos,.2);
  this.tyaw=Math.atan2(dx/d+sx*.3,dz/d+sz*.3);
  this.stuckT+=dt;if(this.stuckT>2){const m=Math.hypot(this.pos.x-this.lastP.x,this.pos.z-this.lastP.z);if(m<.3){this.repaths++;if(this.repaths>2){this.arrive();return;}this.path=findPath(this.pos.x,this.pos.z,this.goal.x,this.goal.z);this.pi=0;}this.stuckT=0;this.lastP={x:this.pos.x,z:this.pos.z};}}
 update(dt){
  if(this.bubbleT>0){this.bubbleT-=dt;if(this.bubbleT<=0)this.bub.visible=false;}
  if(E.big)this.mesh.visible=this.pdist<(renderer.xr.isPresenting?55:80);
  if(this.state==='gone'){this.timer-=dt;if(this.timer<=0){this.root.visible=true;this.place(this.exit.x,this.exit.z,0);this.state='idle';this.timer=.1;}return;}
  wxNPC(this,dt);
  if(this.role==='surv')this.survLogic(dt);
  if(this.role==='shopper'&&this.phoneT<=0&&R()<dt/70)this.phoneT=rr(3,7);
  this.timer-=dt;let moving=false;const watching=this.role==='surv'?(this.glance&&this.pdist<35):(this.aw>.35&&this.sees);
  switch(this.state){
   case 'walk':this.follow(dt);moving=true;break;
   case 'sit':if(this.timer<=0){const st=this.seat;this.sitting=false;if(st){this.pos.x=st.ap.x;this.pos.z=st.ap.z;}this.next();}break;
   case 'watch':this.tyaw=this.pang;if(this.timer<=0&&this.aw<.6){this.state='idle';this.timer=.5;}break;
   case 'vend':{this.tyaw=this.stall.vendorYaw;if(this.pdist<4.5&&!player.caught){const d=angDiff(this.stall.vendorYaw,this.pang);if(Math.abs(d)<1.4)this.tyaw=this.stall.vendorYaw+d*.6;}
    if(this.timer<=0){this.timer=rr(3,8);if(R()<.5){this.gestT=1.4;this.gestBoth=R()<.4;}}
    this.callT-=dt;if(this.callT<=0){this.callT=rr(7,16);if(this.pdist<11&&playing){const it=ITEMS[this.stall.item];this.say(R()<.55&&it[2]?it[2]:pick(GENERIC),this.pdist<6);}}break;}
   case 'talk':if(this.timer<=0){this.timer=rr(2,5);if(R()<.5){this.gestT=rr(1,2.2);this.gestBoth=R()<.3;}}break;
   case 'look':if(this.timer<=0){if(this.role==='police'){this.walkSpd=1.05;this.patrol();}else this.next();}break;
   default:if(this.timer<=0)this.next();}
  if(!moving)this.spd=Math.max(0,this.spd-dt*4);
  if(this.role==='police')this.policeLogic(dt);
  const dy=angDiff(this.yaw,this.tyaw);this.yaw+=clamp(dy,-dt*4,dt*4);this.root.rotation.y=this.yaw;
  let hy=0,hp=this.state==='browse'?.35:0;const now=performance.now();
  if(watching){hy=clamp(angDiff(this.yaw,this.pang),-1.2,1.2);hp=0;}
  else if(this.state==='look')hy=Math.sin(now/800+this.phase)*.9;
  else if(this.state==='talk')hp=Math.sin(now/500+this.phase)*.08;
  this.headYaw+=(hy-this.headYaw)*Math.min(1,dt*5);this.headPitch+=(hp-this.headPitch)*Math.min(1,dt*4);
  {const mx=this.pos.x-(this.px??this.pos.x),mz=this.pos.z-(this.pz??this.pos.z),md=Math.hypot(mx,mz);this.px=this.pos.x;this.pz=this.pos.z;if(md<1&&dt>0)this.vAct=(this.vAct||0)+(Math.min(md/dt,3.6)-(this.vAct||0))*Math.min(1,dt*9);}
  this.pAcc=(this.pAcc||0)+dt;if(this.pdist<22||mode==='menu'||((frameNo+(this.lodI??=(Math.random()*3)|0))%3===0&&this.pdist<95)){this.pose(this.pAcc);this.pAcc=0;}}
 policeLogic(dt){
  if(player.caught||!playing)return;
  if(this.aw>.55&&this.sees){this.chaseT=(this.chaseT||0)-dt;
   if(this.pdist>2.4){if(this.chaseT<=0||this.state!=='walk'){this.chaseT=1.5;this.walkSpd=1.35;this.release();this.goTo(player.pos.x,player.pos.z,()=>{this.state='watch';this.timer=3;});}}
   else if(this.state==='walk'){this.path=null;this.state='watch';this.timer=3;}}
  else if(this.state==='watch'&&this.aw<.3){this.walkSpd=1.05;this.patrol();}}
 pose(dt){const b=this.b,s=this.vAct??this.spd,a=Math.min(this.jogger?1.5:1,s/1.1),t=performance.now()/1000;
  for(const n of BONES)b[n].rotation.set(0,0,0);b.hips.position.y=.95;
  if(this.sitting){b.hips.position.y=.5;b.ulL.rotation.x=b.ulR.rotation.x=-1.5;b.llL.rotation.x=b.llR.rotation.x=1.45;b.uaL.rotation.x=b.uaR.rotation.x=-.25;b.faL.rotation.x=b.faR.rotation.x=-.9;b.uaL.rotation.z=.15;b.uaR.rotation.z=-.15;b.spine.rotation.x=.05;this.headRot();return;}
  this.phase+=dt*s*4.9;const p=this.phase,sp=Math.sin(p),cp=Math.cos(p),th=.45*a;
  b.ulL.rotation.x=-sp*th;b.ulR.rotation.x=sp*th;b.llL.rotation.x=(.06+.95*Math.max(0,cp))*a;b.llR.rotation.x=(.06+.95*Math.max(0,-cp))*a;
  b.fL.rotation.x=-(b.ulL.rotation.x+b.llL.rotation.x)*.6;b.fR.rotation.x=-(b.ulR.rotation.x+b.llR.rotation.x)*.6;
  b.hips.position.y=.95-.03*a*Math.abs(sp);b.hips.rotation.y=sp*.1*a;b.spine.rotation.y=-sp*.13*a;b.hips.rotation.z=cp*.03*a;
  b.uaL.rotation.x=sp*.42*a;b.uaR.rotation.x=-sp*.42*a;b.faL.rotation.x=-.12-.3*Math.max(0,-sp)*a;b.faR.rotation.x=-.12-.3*Math.max(0,sp)*a;
  b.uaL.rotation.z=.09;b.uaR.rotation.z=this.o.bag?-.15:-.09;
  if(E.style==='mx'){/* individuality, Mexican pilot only (visual only, no random numbers drawn): each person gets a stable posture, arm hang, elbow bend, stride and idle sway */
   if(this._ps===undefined){const h=Math.sin((this.phase+this.o.scale*100)*12.9898+78.233)*43758.5453;this._ps=h-Math.floor(h);const g=Math.sin(this._ps*937.1+3.7)*24634.6345;this._pq=g-Math.floor(g);}
   const ps=this._ps-.5,pq=this._pq-.5,idle=1-a;
   b.spine.rotation.x+=ps*.07+idle*.025;b.chest.rotation.z+=pq*.05;b.chest.rotation.y+=pq*.06*idle;b.neck.rotation.x+=ps*.05;
   b.uaL.rotation.z+=pq*.07;b.uaR.rotation.z-=pq*.05;b.faL.rotation.x-=(ps+.5)*.16*idle;b.faR.rotation.x-=(pq+.5)*.16*idle;
   b.uaL.rotation.x*=1+pq*.5;b.uaR.rotation.x*=1-pq*.5;b.ulL.rotation.x*=1+ps*.2;b.ulR.rotation.x*=1+ps*.2;
   const sh=Math.sin(t*.35+this.phase*.2+ps*9);b.hips.rotation.z+=sh*.035*idle;b.hips.rotation.y+=sh*.04*idle;b.ulL.rotation.x+=Math.max(0,sh)*.1*idle;b.ulR.rotation.x+=Math.max(0,-sh)*.1*idle;   /* weight shift when standing */
   b.head.rotation.z=pq*.07+Math.sin(t*.5+ps*7)*.015*idle;}
  b.chest.rotation.x=Math.sin(t*1.6+this.phase)*.015;b.hips.rotation.z+=Math.sin(t*.4+this.phase)*.02*(1-a);
  if(this.state==='browse')b.spine.rotation.x=.1;
  if(this.jogger&&s>1.5){b.faL.rotation.x=b.faR.rotation.x=-1.3;b.spine.rotation.x=.12;}
  if(this.gestT>0){this.gestT-=dt;const k=Math.sin(t*7+this.phase)*.25;b.uaR.rotation.x=-.9+k;b.uaR.rotation.z=-.25;b.faR.rotation.x=-.7-k*.5;if(this.gestBoth){b.uaL.rotation.x=-.7-k;b.uaL.rotation.z=.25;b.faL.rotation.x=-.8+k*.5;}}
  if(this.phoneT>0){this.phoneT-=dt;b.uaL.rotation.x=-.35;b.uaL.rotation.z=.32;b.faL.rotation.x=-2.3;}
  if(this.k9||this.leash){b.uaL.rotation.x=-.45;b.faL.rotation.x=-.5;}
  if(this.umbK>.02){const k=this.umbK;b.uaR.rotation.x=lerp(b.uaR.rotation.x,-.35,k);b.uaR.rotation.z=lerp(b.uaR.rotation.z,-.08,k);b.faR.rotation.x=lerp(b.faR.rotation.x,-1.55,k);}
  else if(this.rainy&&this.wk==='hunch'){b.spine.rotation.x+=.12;b.chest.rotation.x+=.06;}
  this.headRot();}
 survLogic(dt){if(!playing)return;const P=player.pos,dx=P.x-this.pos.x,dz=P.z-this.pos.z,d=Math.hypot(dx,dz)||.01;this.pdist=d;this.pang=Math.atan2(dx,dz);this.mesh.castShadow=d<(renderer.xr.isPresenting?0:Q.csd);
  const hx=this.pos.x-headPos.x,hy=1.55*this.o.scale-headPos.y,hz=this.pos.z-headPos.z,hl=Math.hypot(hx,hy,hz);
  if((hx*camFwd.x+hy*camFwd.y+hz*camFwd.z)/hl>.985&&hl<14)this.stareT+=dt;else this.stareT=Math.max(0,this.stareT-dt);
  if(this.stareT>1.6&&this.burnT<=0){this.stareT=0;if(this.tm===TEAMS.amateur){this.burnT=4;this.tyaw=this.pang+Math.PI*.8;}else{this.burnT=14;if(!this.k9&&!this.exitPost)this.cover(true);}}
  if(this.burnT>0)this.burnT-=dt;
  this.sees=d<32&&!sightBlocked(this.pos.x,this.pos.z,P.x,P.z);
  this.glanceT-=dt;if(this.glanceT<=0){const g=this.tm.glance;this.glance=this.burnT>0?false:g==='always'?d<16:g==='often'?R()<.45:R()<.15;this.glanceT=this.glance?rr(1,2.5):rr(3,8);}
  if(this.tm.radio){this.radioT-=dt;if(this.radioT<=0){this.radioT=rr(.6,1.4)/this.tm.radio;if(d<35)this.phoneT=rr(2,4);}}
  this.thinkT-=dt;if(this.thinkT>0)return;this.thinkT=rr(1,1.7);
  if(this.k9){const tp=trailPoint(22);if(Math.hypot(tp.x-this.pos.x,tp.z-this.pos.z)>2.5){this.walkSpd=1.05;this.goTo(tp.x,tp.z,()=>{this.state='idle';this.timer=rr(2,4);});}return;}
  if(!this.active){if(this.state!=='walk'&&(this.exitPost?!this.posted:(d>this.tm.postMax+6||d<this.tm.postMin-3)))this.takePost();return;}
  if(this.burnT>0)return;
  const mul=this.tm===TEAMS.pro?(cctvNow?2.6:1)*(/res|rural/.test(zoneAt(P.x,P.z))?1.7:1):1,dMin=this.dMin*mul,dMax=this.dMax*mul;
  if(d>dMax){this.release();let tp=trailPoint(this.tm.lag*mul);if(Math.hypot(tp.x-P.x,tp.z-P.z)<dMin*.7)tp={x:P.x,z:P.z};this.walkSpd=d>dMax*1.6?this.tm.hurry:this.tm.walk;this.goTo(tp.x,tp.z,()=>{this.state='idle';this.timer=rr(1,2.5);});}
  else if(d<dMin&&this.state==='walk'){this.path=null;this.cover(false);}
  else if(this.state==='walk'&&player.speed<.3&&d<(dMin+dMax)/2){this.path=null;this.cover(false);}}
 cover(far){this.release();if(this.tm===TEAMS.amateur){this.state='idle';this.timer=rr(2,4);this.tyaw=this.pang;return;}
  let best=null,bd=1e9;for(const s of stalls)for(const sp of s.spots){if(sp.used)continue;const ds=Math.hypot(sp.p.x-this.pos.x,sp.p.z-this.pos.z),dp=Math.hypot(sp.p.x-player.pos.x,sp.p.z-player.pos.z);if(dp<this.dMin*.8||(far&&dp<8))continue;if(ds<(far?16:6)&&ds<bd){best=sp;bd=ds;}}
  if(best){best.used=this;this.spot=best;this.walkSpd=this.tm.walk;this.goTo(best.p.x,best.p.z,()=>{this.state='browse';this.timer=rr(5,12);this.tyaw=best.yaw;});}
  else{this.state='idle';this.timer=rr(2,5);this.tyaw=this.pang+(R()<.5?1.4:-1.4);}}
 takePost(){this.release();if(this.exitPost){this.posted=true;this.walkSpd=this.tm.walk;const X=E.exitPost;this.goTo(rr(X.x0,X.x1),rr(X.z0,X.z1),()=>{this.state='idle';this.timer=rr(30,60);this.tyaw=X.yaw+rr(-.6,.6);});return;}
  if(R()<.25){const fs=seats.filter(s=>{if(s.used)return false;const dp=Math.hypot(s.p.x-player.pos.x,s.p.z-player.pos.z);return dp>=this.tm.postMin&&dp<=this.tm.postMax;});if(fs.length){const st=pick(fs);st.used=this;this.seat=st;this.goTo(st.ap.x,st.ap.z,()=>{this.state='sit';this.sitting=true;this.pos.x=st.p.x;this.pos.z=st.p.z;this.yaw=this.tyaw=st.yaw;this.timer=rr(15,30);});return;}}
  const c=[];for(const s of stalls)for(const sp of s.spots){if(sp.used)continue;const dp=Math.hypot(sp.p.x-player.pos.x,sp.p.z-player.pos.z);if(dp>=this.tm.postMin&&dp<=this.tm.postMax)c.push(sp);}
  if(c.length){const sp=pick(c);sp.used=this;this.spot=sp;this.walkSpd=this.tm.walk;this.goTo(sp.p.x,sp.p.z,()=>{this.state='browse';this.timer=rr(10,25);this.tyaw=sp.yaw;});}
  else{const p=spotAt(this.tm.postMin||8,this.tm.postMax||20);this.goTo(p.x,p.z,()=>{this.state='idle';this.timer=rr(6,12);});}}
 headRot(){const b=this.b;b.neck.rotation.y=this.headYaw*.4;b.head.rotation.y=this.headYaw*.6;b.head.rotation.x=this.headPitch;b.neck.rotation.x=this.headPitch*.3;}
}
const PATROL=[[-11.5,-17],[-11.5,0],[-11.5,17],[-4,20],[4,20],[11.5,17],[11.5,0],[11.5,-17],[0,-14],[-5.5,2],[0,7],[5.5,2]];
_seed=(Math.random()*2147483647)|0;
for(const s of stalls){if(s.noVendor)continue;const v=new Char('vendor');v.place(s.vendorPos.x,s.vendorPos.z,s.vendorYaw);v.state='vend';v.stall=s;s.vendor=v;v.timer=rr(1,6);}
await prog(84,'Bringing in the crowd…');
if(E.crowd.zones){for(const[zn,n]of Object.entries(E.crowd.zones))for(let i=0;i<n;i++){const c=new Char('shopper');c.home=zn;const p=randomZonePoint(zn);c.place(p.x,p.z,R()*TAU);c.state='idle';c.timer=rr(0,2);}}
else for(let i=0;i<E.crowd.shoppers;i++){const c=new Char('shopper');const p=randomPlazaPoint();c.place(p.x,p.z,R()*TAU);c.state='idle';c.timer=rr(0,2);}
for(let i=0;i<E.crowd.joggers;i++){const c=new Char('shopper',outfit('jogger'));c.jogger=true;c.home='park';c.walkSpd=rr(2.3,2.8);const p=E.big?randomZonePoint('park'):randomPlazaPoint();c.place(p.x,p.z,R()*TAU);c.state='idle';c.timer=rr(0,2);}
const petOwners=[];for(let i=0;i<E.crowd.dogWalkers;i++){const c=new Char('shopper');c.walkSpd=rr(.9,1.15);c.home=E.big?pick(['park','res']):undefined;const p=E.big?randomZonePoint(c.home):randomPlazaPoint();c.place(p.x,p.z,R()*TAU);c.state='idle';c.timer=rr(0,2);petOwners.push(c);}
for(const[gx,gz]of E.crowd.talk){for(let k=0;k<3;k++){const a=k/3*TAU+.3,c=new Char('shopper');c.place(gx+Math.sin(a)*.75,gz+Math.cos(a)*.75,a+Math.PI);c.state='talk';c.timer=rr(0,3);c.next=function(){this.state='talk';this.timer=rr(2,5);};}}
police=new Char('police');police.place(E.patrol[0][0],E.patrol[0][1],Math.PI);police.state='idle';police.timer=1;
const people=chars.slice();
atlasTex.needsUpdate=true;
