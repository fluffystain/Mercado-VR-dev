/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
function buildCity(){
 put(floorGeo(63,67,2.4),M.slab,null,0,0,0,0,0,0,1,1,1,'#d8d4cc');
 const cb=(x,z,w,ry)=>cityBuilding(x,z,w,12,rr(11,16),ry);
 row(-33.5,-4,(z,w)=>cb(-14.5,z,w,Math.PI/2));row(4,33.5,(z,w)=>cb(-14.5,z,w,Math.PI/2));row(-33.5,-4,(z,w)=>cb(14.5,z,w,-Math.PI/2));row(4,33.5,(z,w)=>cb(14.5,z,w,-Math.PI/2));
 row(-31.5,-20.5,(x,w)=>cb(x,-10,w,0),4.5,6.5);row(20.5,31.5,(x,w)=>cb(x,-10,w,0),4.5,6.5);row(-31.5,-20.5,(x,w)=>cb(x,10,w,Math.PI),4.5,6.5);row(20.5,31.5,(x,w)=>cb(x,10,w,Math.PI),4.5,6.5);
 for(const o of[[-60,-8.5,-60,-4],[-60,-8.5,4,60],[8.5,60,-60,-4],[8.5,60,4,60],[-8.5,8.5,-60,-33.2],[-8.5,8.5,33.2,60],[-60,-31.2,-4,4],[31.2,60,-4,4]])obs(o[0],o[1],o[2],o[3],{sight:true});
 put(B(17,10,.1),M.glow,null,0,5,-33.6);put(B(17,10,.1),M.glow,null,0,5,33.6);put(B(.1,10,8),M.glow,null,-31.6,5,0);put(B(.1,10,8),M.glow,null,31.6,5,0);
 {const P=mat4(-7.75,0,10,0,Math.PI/2,0),red='#c8102e';wbox(P,M.paint,-.5,.5,0,2.5,-.5,.5,red,1);for(const r of[0,Math.PI/2,Math.PI,-Math.PI/2])put(B(.72,1.55,.02),M.glass,P,Math.sin(r)*.51,1.4,Math.cos(r)*.51,0,r,0);
  put(B(1.06,.25,1.06),M.paint,P,0,2.62,0,0,0,0,1,1,1,red);put(C(.35,.5,.22,4),M.paint,P,0,2.85,0,0,Math.PI/4,0,1,1,1,red);for(const r of[0,Math.PI/2,Math.PI,-Math.PI/2])put(B(.6,.1,.01),M.glow,P,Math.sin(r)*.535,2.3,Math.cos(r)*.535,0,r,0);obs(-8.3,-7.2,9.45,10.55);}
 put(C(.27,.27,1.25,16),M.gloss,null,7.85,.62,-12,0,0,0,1,1,1,'#c8102e');put(C(.32,.29,.14,16),M.gloss,null,7.85,1.3,-12,0,0,0,1,1,1,'#c8102e');put(B(.25,.04,.05),M.dark,null,7.85,1.05,-11.73);obs(7.55,8.15,-12.3,-11.7);
 for(const z of[-28,-18,-8,8,18,28])for(const x of[-7.9,7.9])lampPost(x,z,'london');
 for(const[x,z]of[[-7.4,-24],[7.4,24],[-7.4,22],[7.4,-30]])broadTree(x,z,1.05,CLUMPS,6);
 bench(7.4,18,-Math.PI/2);bench(-7.4,-17,Math.PI/2);bench(-7.4,16,Math.PI/2);
 put(B(3,.08,1.4),M.steel,null,7.85,2.5,-24.5,0,0,0,1,1,1,'#3a3a3a');put(B(.04,2.2,3),M.glass,null,8.45,1.3,-24.5);put(B(1.3,2.2,.04),M.glass,null,7.85,1.3,-26);for(const z of[-25.95,-23.05])put(C(.04,.04,2.5,6),M.steel,null,7.25,1.25,z);obs(7.9,8.6,-26.1,-23);
 for(let k=0;k<3;k++)bike(-7.9,-20.5+k*.7,Math.PI/2,pick(['#1565c0','#2a2a2a','#c62828','#e0e0e0']));obs(-8.5,-7.2,-21,-18.6);
 for(const[x,z]of[[7.9,-6],[-7.9,6],[7.9,13]]){put(C(.25,.22,.9,12),M.matte,null,x,.45,z,0,0,0,1,1,1,'#1a1a1a');obs(x-.25,x+.25,z-.25,z+.25);}
 const gz=[-22,-13,13,22];['apples','tulips','cheese','vinyl'].forEach((t,i)=>stall(-1.6,gz[i],-Math.PI/2,t,{back:true,tarp:true,tarpC:pick(['#f4f4f0','#2e6b3a','#f4f4f0','#1d3a6a'])}));
 ['oranges','sourdough','pasty','doughnut'].forEach((t,i)=>stall(1.6,gz[i],Math.PI/2,t,{back:true,tarp:true,tarpC:pick(['#f4f4f0','#2e6b3a','#f4f4f0','#7a1f2a']),steam:t==='pasty'||t==='doughnut',food:t==='pasty'}));
 stall(-15,-1.9,0,'coffee',{style:'cart',steam:true,tint:'#1f3b2c',sign:['COFFEE','#1f3b2c','#e8d08a']});
 stall(15,1.6,Math.PI,'paper',{style:'kiosk',tint:'#1f4a2c',sign:['NEWS','#1f4a2c','#e8d08a']});
 E.covered=p=>p.x>7.6&&p.x<8.5&&p.z>-26&&p.z<-23;}
