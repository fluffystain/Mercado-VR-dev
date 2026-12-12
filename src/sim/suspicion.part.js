/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- suspicion ---------------- */
const F={run:0,loiter:0,back:0,nervous:0,trespass:null,cover:1,browsing:false,off:0};
let maxAw=0,watchers=0,stareAny=false;
function factors(){let sum=0,n=0;for(const c of chars)if(c.state==='walk'&&c.role==='shopper'&&!c.jogger){sum+=c.spd;n++;}if(n)baseline+=(sum/n-baseline)*.02;
 F.run=Math.max(0,player.speed-(baseline+.9+E.runTol+WX.r*.7));F.off=E.offPath&&!walkable(player.pos.x,player.pos.z,0)?1:0;const near=buyTarget();F.browsing=!!near&&player.speed<.6;
 const nearBench=seats.some(s=>Math.hypot(s.ap.x-player.pos.x,s.ap.z-player.pos.z)<1.6),nearChurch=!!E.lookSpot&&Math.hypot(player.pos.x-E.lookSpot.x,player.pos.z-E.lookSpot.z)<E.lookSpot.r;
 F.loiter=(player.still>12&&!F.browsing&&!nearBench&&!nearChurch&&!player.buying)?Math.min(1,(player.still-12)/6+.4):0;
 F.back=0;if(player.speed>.4){const d=(player.vel.x*player.fwd.x+player.vel.z*player.fwd.z)/player.speed;F.back=d<-.3?1:0;}
 F.nervous=clamp((player.yawRate-2.3)/1.6,0,1);
 F.trespass=stalls.find(s=>s.zone&&player.pos.x>s.zone.x0&&player.pos.x<s.zone.x1&&player.pos.z>s.zone.z0&&player.pos.z<s.zone.z1)||null;
 let k=0;for(const c of chars)if(c.state!=='gone'&&Math.hypot(c.pos.x-player.pos.x,c.pos.z-player.pos.z)<3.5)k++;F.cover=clamp(1-k*.09,.55,1);}
function updateAwareness(dt){camera.getWorldPosition(headPos);camera.getWorldDirection(camFwd);
 const om=outfitSel==='tourist'?1.6:1,bm=Math.max(.7,1-player.bags*.1);maxAw=0;watchers=0;stareAny=false;
 for(const c of people){
  if(c.state==='gone'){c.aw=0;c.ind.visible=false;continue;}
  const dx=headPos.x-c.pos.x,dz=headPos.z-c.pos.z,dist=Math.hypot(dx,dz)||.01;c.pdist=dist;c.pang=Math.atan2(dx,dz);
  let sees=false;if(dist<17){const fy=c.yaw+c.headYaw,dot=(dx*Math.sin(fy)+dz*Math.cos(fy))/dist;sees=(dot>.4||dist<2.2)&&!sightBlocked(c.pos.x,c.pos.z,headPos.x,headPos.z);}c.sees=sees;
  const hx=c.pos.x-headPos.x,hy=1.55*c.o.scale-headPos.y,hz=c.pos.z-headPos.z,hl=Math.hypot(hx,hy,hz);
  if((hx*camFwd.x+hy*camFwd.y+hz*camFwd.z)/hl>.985&&hl<9&&sees)c.stareT+=dt;else c.stareT=Math.max(0,c.stareT-dt*1.5);if(c.stareT>1.2)stareAny=true;
  let s=0,passive=0;
  if(sees&&playing&&!player.caught){s=F.run*2.2+F.back*.8+F.nervous*.8+F.loiter*.7+(c.stareT>1.2?1:0);if(F.trespass)s+=F.trespass===c.stall?3:1.1;s+=F.off*.9;
   if(c.role==='police'&&dist<7&&c.aw>.55)s+=F.browsing||player.buying?-.9:.12;if(outfitSel==='tourist'&&dist<4)passive=.25;}
  const k=c.vig*om*bm*F.cover/(1+dist*.12)*(c.role==='police'?.3:.26),gain=s*k;
  if(gain>.0005){c.aw+=gain*dt;c.calm=0;}else{if(gain<0)c.aw+=gain*dt;c.calm+=dt;if(c.calm>1.5)c.aw-=dt*(sees?.045:.08);}
  if(passive>0&&c.aw<.5)c.aw=Math.min(.5,c.aw+passive*k*dt);c.aw=clamp(c.aw,0,(c.role==='vendor'&&F.trespass===c.stall)?1:c.cap);if(c.role==='police'&&c.aw>=1&&dist>3)c.aw=.99;
  if(c.aw>=1&&!c.alerted){c.alerted=true;if(c.role==='police')policeStop(c);else{stats.shouts++;c.say(pick(E.alerts),true);sting();if(police.aw<.5)police.investigate(headPos.x,headPos.z);}}
  if(c.alerted&&c.aw<.5)c.alerted=false;
  if(c.role==='shopper'&&c.aw>.65&&!['watch','sit','talk'].includes(c.state)){c.release();c.path=null;c.state='watch';c.timer=rr(3,5);}
  c.ind.visible=c.aw>.6;c.ind.material=c.aw>=.98?exMat:qMat;if(c.aw>maxAw)maxAw=c.aw;if(c.aw>.35)watchers++;
  c.mesh.castShadow=dist<(renderer.xr.isPresenting?0:Q.csd);}
 player.peak=Math.max(player.peak,maxAw);}
