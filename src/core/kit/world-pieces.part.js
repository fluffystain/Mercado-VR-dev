/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- shared world pieces ---------------- */
const STUCCO=['#d9a441','#c9563e','#e9d3a6','#3f8f8a','#d77091','#6c90bf','#ece6d6','#a6c262','#b84a6b','#e58a3a','#f0c75a','#8fb6a8'];
const ZOC=['#7a2e2a','#2f4f6f','#3b5e3b','#6b4a2a','#3d3d3d','#8a1f3a','#5a2f4f'];
const SHUT=['#2f6b4a','#2a557a','#6b3a22','#7a2a2a','#3a3a3a','#4a7a8a'];
const SIGNS=[['ABARROTES LA LUPITA','#f2e6c8','#a3171d'],['TORTILLERÍA EL MAÍZ','#ffd23f','#1a3e8a'],['FARMACIA SAN JUAN','#e9f3ea','#1d7a3a'],['PAPELERÍA','#ffffff','#c2185b'],['CARNICERÍA DON PEPE','#c62828','#ffffff'],['REFRESCOS · BOTANAS','#1565c0','#ffffff'],['ZAPATERÍA','#f5f0e0','#333333'],['FERRETERÍA LA LLAVE','#ffb300','#222222'],['PELUQUERÍA','#ffffff','#2e7d32'],['MERCERÍA','#fce4ec','#880e4f']];
let signI=0;
function wallRects(w,h,ops){const xs=new Set([-w/2,w/2]);ops.forEach(o=>{xs.add(o.x0);xs.add(o.x1);});const X=[...xs].sort((a,b)=>a-b),out=[];
 for(let i=0;i<X.length-1;i++){const a=X[i],b=X[i+1];if(b-a<1e-4)continue;const mid=(a+b)/2;const cov=ops.filter(o=>o.x0<mid&&o.x1>mid).map(o=>[o.y0,o.y1]).sort((p,q)=>p[0]-q[0]);let y=0;for(const[y0,y1]of cov){if(y0>y+1e-4)out.push([a,b,y,y0]);y=Math.max(y,y1);}if(h>y+1e-4)out.push([a,b,y,h]);}return out;}
function plant(P,x,y,z,s=1,flower){put(G.pot,M.matte,P,x,y,z,0,0,0,.13*s,.15*s,.13*s,vary('#a8542c'));put(pick(CLUMPS),M.leaf,P,x,y+.28*s,z,0,R()*6,0,.2*s,.2*s,.2*s,vary('#3f6b2c',.08));
 if(flower)for(let k=0;k<5;k++)put(G.sph,M.small,P,x+rr(-.14,.14)*s,y+.32*s+rr(0,.12)*s,z+rr(-.12,.12)*s,0,0,0,.035*s,.035*s,.035*s,flower);}
function bougain(P,x,z,h){for(let k=0;k<14;k++){const y=rr(1.2,h+.2);put(pick(CLUMPS),M.leaf,P,x+rr(-.6,.6),y,z+rr(.05,.35),0,R()*6,0,rr(.35,.6),rr(.3,.5),rr(.25,.4),R()<.65?vary('#c2187a',.08):vary('#3f6b2c',.06));}
 put(C(.04,.06,h,5),M.matte,P,x,h/2,z+.1,0,0,0,1,1,1,'#4a3424');}
function building(cx,cz,w,d,h,ry,opt={}){
 const P=mat4(cx,0,cz,0,ry,0),fz=d/2,T=.3;const wall=vary(opt.wall||pick(STUCCO),.03,.03),base=pick(ZOC),trim=R()<.55?'#efe7d6':sh(wall,-.1),shutC=pick(SHUT);
 wbox(P,M.plaster,-w/2,w/2,0,h,-d/2,fz-T,wall);
 const ops=[],n=Math.max(1,Math.floor(w/3.3)),sw=w/n;
 for(let i=0;i<n;i++){const x=-w/2+sw*(i+.5),r=R();const kind=r<.33?'door':r<.63&&!opt.noShop?'shop':'win';
  if(kind==='door')ops.push({x0:x-.6,x1:x+.6,y0:0,y1:2.45,kind,x});else if(kind==='shop')ops.push({x0:x-1.15,x1:x+1.15,y0:0,y1:2.75,kind,x});else ops.push({x0:x-.55,x1:x+.55,y0:.95,y1:2.35,kind,x});
  if(h>6.2)ops.push({x0:x-.55,x1:x+.55,y0:h-2.95,y1:h-1.4,kind:'up',x,bal:R()<.55});}
 for(const[x0,x1,y0,y1]of wallRects(w,h,ops)){wbox(P,M.plaster,x0,x1,y0,y1,fz-T,fz,wall);if(y0<1)wbox(P,M.plaster,x0,x1,y0,Math.min(1,y1),fz,fz+.015,base);}
 for(const s of[-1,1])wbox(P,M.plaster,s>0?w/2-.28:-w/2,s>0?w/2:-w/2+.28,1,h-.4,fz,fz+.06,trim);
 wbox(P,M.plaster,-w/2,w/2,h-.42,h-.3,-d/2,fz+.06,trim);wbox(P,M.plaster,-w/2-.05,w/2+.05,h-.3,h-.2,-d/2,fz+.13,trim);wbox(P,M.plaster,-w/2-.08,w/2+.08,h-.2,h-.06,-d/2,fz+.2,trim);wbox(P,M.stone,-w/2-.1,w/2+.1,h-.06,h,-d/2,fz+.22,'#d8cfbe');
 const rz=fz-T;
 for(const o of ops){const{x0,x1,y0,y1,x}=o;
  if(o.kind==='door'){wbox(P,M.paint,x0,x1,0,y1,rz,rz+.06,shutC,1);wbox(P,M.paint,x-.01,x+.01,.05,y1-.05,rz+.06,rz+.08,sh(shutC,-.1),1);
   wbox(P,M.plaster,x0-.14,x0,0,y1+.14,fz,fz+.05,trim);wbox(P,M.plaster,x1,x1+.14,0,y1+.14,fz,fz+.05,trim);wbox(P,M.plaster,x0-.14,x1+.14,y1,y1+.16,fz,fz+.07,trim);wbox(P,M.stone,x0,x1,0,.04,rz,fz+.12,'#cfc6b4');
   put(C(.015,.015,.03,6),M.bronze,P,x+.12,1.05,rz+.09,Math.PI/2);put(C(.015,.015,.03,6),M.bronze,P,x-.12,1.05,rz+.09,Math.PI/2);
   if(R()<.3){put(B(.05,.3,.05),M.iron,P,x0-.35,2.75,fz+.18);put(B(.05,.05,.3),M.iron,P,x0-.35,2.9,fz+.12);put(B(.2,.3,.2),M.glass,P,x0-.35,2.55,fz+.25);put(C(.01,.14,.12,4),M.iron,P,x0-.35,2.76,fz+.25,0,Math.PI/4);}
   if(R()<.4)put(B(.25,.35,.12),M.matte,P,x1+.45,1.55,fz+.06,0,0,0,1,1,1,'#9aa0a5');}
  else if(o.kind==='shop'){put(B(x1-x0,y1,.04),pick(M.shop),P,x,y1/2,rz+.03);wbox(P,M.shutter,x0,x1,y1-.75,y1,rz+.05,rz+.12,'#ffffff',1);put(C(.06,.06,x1-x0,10),M.shutter,P,x,y1-.04,rz+.1,0,0,Math.PI/2);
   wbox(P,M.steel,x0-.06,x1+.06,y1,y1+.12,rz,fz+.04,'#55585c');
   if(signI<40&&R()<.85){const s=SIGNS[signI++%SIGNS.length];put(B(Math.min(3,sw*.92),.62,.05),signMat(s[0],s[1],s[2]),P,x,y1+.55,fz+.04);}
   if(R()<.5){for(let k=0;k<3;k++)put(B(.4,.3,.3),M.gloss,P,x1+.35,.15+k*.3,fz+.25,0,rr(-.1,.1),0,1,1,1,vary(pick(['#c62828','#1565c0','#f9a825']))); }}
  else{const gl=o.kind==='win'||o.kind==='up';if(gl){wbox(P,M.glass,x0,x1,y0,y1,rz+.05,rz+.08,'#ffffff');wbox(P,M.paint,x-.025,x+.025,y0,y1,rz+.08,rz+.11,'#f0ece2',1);wbox(P,M.paint,x0,x1,(y0+y1)/2+.2,(y0+y1)/2+.24,rz+.08,rz+.11,'#f0ece2',1);}
   wbox(P,M.plaster,x0-.13,x0,y0,y1+.13,fz,fz+.05,trim);wbox(P,M.plaster,x1,x1+.13,y0,y1+.13,fz,fz+.05,trim);wbox(P,M.plaster,x0-.2,x1+.2,y1,y1+.18,fz,fz+.09,trim);wbox(P,M.stone,x0-.16,x1+.16,y0-.09,y0,fz-.05,fz+.12,'#d8cfbc');
   for(const s of[-1,1]){const sx0=s<0?x0-.13-.56:x1+.13,sx1=sx0+.56;wbox(P,M.paint,sx0,sx1,y0,y1,fz+.01,fz+.05,shutC,1);for(let k=1;k<6;k++)wbox(P,M.paint,sx0+.04,sx1-.04,y0+k*(y1-y0)/6-.012,y0+k*(y1-y0)/6+.012,fz+.05,fz+.065,sh(shutC,-.08),1);}
   if(o.kind==='win'&&R()<.75){for(let k=-4;k<=4;k++)put(C(.011,.011,y1-y0+.1,5),M.iron,P,x+k*.12,(y0+y1)/2,fz+.09);for(const yy of[y0+.12,y1-.12,(y0+y1)/2])put(B(x1-x0+.1,.025,.025),M.iron,P,x,yy,fz+.09);}
   if(o.kind==='up'&&o.bal){const by=y0-.08;wbox(P,M.plaster,x-.9,x+.9,by-.12,by,fz,fz+.62,trim);wbox(P,M.plaster,x-.82,x+.82,by-.22,by-.12,fz,fz+.5,trim);
    for(let k=-.84;k<=.841;k+=.14)put(C(.01,.01,.9,5),M.iron,P,x+k,by+.45,fz+.58);for(let k=.1;k<.6;k+=.14){put(C(.01,.01,.9,5),M.iron,P,x-.84,by+.45,fz+k);put(C(.01,.01,.9,5),M.iron,P,x+.84,by+.45,fz+k);}
    put(B(1.72,.035,.035),M.iron,P,x,by+.9,fz+.58);put(B(.035,.035,.6),M.iron,P,x-.84,by+.9,fz+.3);put(B(.035,.035,.6),M.iron,P,x+.84,by+.9,fz+.3);
    if(R()<.7){plant(P,x-.55,by,fz+.35,1,pick(['#e53950','#ffffff','#e5398f','#ff9800']));plant(P,x+.5,by,fz+.32,.8,R()<.5?'#e53950':null);}}}
 }
 if(R()<.45)put(G.tinaco,M.matte,P,rr(-w/2+1,w/2-1),h,fz-1.6,0,0,0,1,1,1,'#2a2a2a');
 if(R()<.3){const dx=rr(-w/2+.8,w/2-.8);put(G.hemi,M.matte,P,dx,h+.7,fz-.6,-1.1,.4,0,.32,.08,.32,'#d9d9d9');put(C(.02,.02,.7,5),M.steel,P,dx,h+.35,fz-.7);}
 if(R()<.25){for(let k=0;k<5;k++)put(C(.008,.008,rr(.8,1.4),4),M.iron,P,w/2-.35-k*.12,h+.5,-d/2+.6,rr(-.08,.08),0,rr(-.08,.08));put(B(.4,.2,.2),M.matte,P,w/2-1,h+.1,-d/2+1,0,.3,0,1,1,1,'#8d8d86');}
 if(R()<.35){put(B(w+.3,.06,1.1),M.roof,P,0,h-.1,fz+.4,.42,0,0);}
 if(R()<.16)bougain(P,R()<.5?-w/2+.5:w/2-.5,fz,h);
}
function row(a,b,fn,mn=4.6,mx=8){let p=a;while(p<b-.1){let w=rr(mn,mx);if(b-p-w<mn)w=b-p;fn(p+w/2,w);p+=w;}}
function archShape(r,y0,top){const s=new THREE.Shape();s.moveTo(-r,y0);s.absarc(0,y0,r,Math.PI,0,true);s.lineTo(r,top);s.lineTo(-r,top);s.lineTo(-r,y0);return s;}
function archBand(ri,ro,spr){const s=new THREE.Shape();s.moveTo(-ro,0);s.lineTo(-ro,spr);s.absarc(0,spr,ro,Math.PI,0,true);s.lineTo(ro,0);s.lineTo(ri,0);s.lineTo(ri,spr);s.absarc(0,spr,ri,0,Math.PI,false);s.lineTo(-ri,0);s.lineTo(-ro,0);return s;}
const ext=(s,d)=>{const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:16});const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/3,uv.getY(i)/3);return g;};
function cable(a,b,sag,r=.012){const pts=[];for(let i=0;i<=16;i++){const t=i/16;pts.push(new THREE.Vector3(lerp(a[0],b[0],t),lerp(a[1],b[1],t)-sag*4*t*(1-t),lerp(a[2],b[2],t)));}put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,r,4,false),M.iron,null);}
function laundry(a,b){cable(a,b,.25,.008);for(let i=1;i<6;i++){const t=i/6,x=lerp(a[0],b[0],t),y=lerp(a[1],b[1],t)-.25*4*t*(1-t),z=lerp(a[2],b[2],t);const w=rr(.35,.55),h=rr(.45,.7);put(B(w,h,.012),M.matte,null,x,y-h/2,z,0,Math.atan2(b[0]-a[0],b[2]-a[2])+Math.PI/2,0,1,1,1,vary(pick(['#e53935','#1e88e5','#fdd835','#ffffff','#43a047','#8e24aa','#f4511e'])));}}
const seats=[],TREES=[];
function walkable(x,z,m=.3){const W=E.walk;for(const h of W.holes||[])if(Math.hypot(x-h[0],z-h[1])<h[2]+m)return false;for(const r of W.rects||[])if(x>r[0]+m&&x<r[1]-m&&z>r[2]+m&&z<r[3]-m)return true;for(const c of W.circles||[])if(Math.hypot(x-c[0],z-c[1])<c[2]-m)return true;
 for(const s of W.segs||[]){const[x1,z1,x2,z2,hw]=s,dx=x2-x1,dz=z2-z1,L2=dx*dx+dz*dz;const t=clamp(((x-x1)*dx+(z-z1)*dz)/L2,0,1);if(Math.hypot(x-(x1+dx*t),z-(z1+dz*t))<hw-m)return true;}return false;}
function constrainWalk(p,r){if(!E.constrain||walkable(p.x,p.z,r))return;const W=E.walk;let bx=p.x,bz=p.z,bd=1e9;const tryP=(x,z)=>{const d=(x-p.x)**2+(z-p.z)**2;if(d<bd&&walkable(x,z,r-.02)){bd=d;bx=x;bz=z;}};
 for(const q of W.rects||[])tryP(clamp(p.x,q[0]+r,q[1]-r),clamp(p.z,q[2]+r,q[3]-r));
 for(const c of W.circles||[]){const dx=p.x-c[0],dz=p.z-c[1],d=Math.hypot(dx,dz)||1,R2=c[2]-r;tryP(d>R2?c[0]+dx/d*R2:p.x,d>R2?c[1]+dz/d*R2:p.z);}
 for(const sg of W.segs||[]){const[x1,z1,x2,z2,hw]=sg,dx=x2-x1,dz=z2-z1,L2=dx*dx+dz*dz,t=clamp(((p.x-x1)*dx+(p.z-z1)*dz)/L2,0,1),cx=x1+dx*t,cz=z1+dz*t,ox=p.x-cx,oz=p.z-cz,d=Math.hypot(ox,oz)||1,R2=hw-r;tryP(d>R2?cx+ox/d*R2:p.x,d>R2?cz+oz/d*R2:p.z);}
 for(const h of W.holes||[]){const dx=p.x-h[0],dz=p.z-h[1],d=Math.hypot(dx,dz)||1,R2=h[2]+r+.05;if(d<R2)tryP(h[0]+dx/d*R2,h[1]+dz/d*R2);}
 if(bd<1e9){p.x=bx;p.z=bz;}}
function bench(x,z,ry){const P=mat4(x,0,z,0,ry,0);
 for(let k=0;k<4;k++)put(B(1.8,.035,.09),M.wood,P,0,.45,-.15+k*.1,0,0,0,1,1,1,'#7a5233');for(let k=0;k<3;k++)put(B(1.8,.09,.03),M.wood,P,0,.6+k*.13,-.22,-.1,0,0,1,1,1,'#7a5233');
 for(const lx of[-.8,.8]){put(B(.04,.45,.4),M.iron,P,lx,.22,0);put(B(.04,.95,.04),M.iron,P,lx,.5,-.24,-.1);}obsL(P,-.95,.95,-.3,.25);
 for(const lx of[-.45,.45])seats.push({p:wp(P,lx,.04),ap:wp(P,lx,Math.abs(Math.sin(2*ry))>.1?1.6:1.1),yaw:ry,used:null});}
function picnic(x,z){const P=mat4(x,0,z,0,0,0);put(B(1.8,.06,.8),M.wood,P,0,.75,0,0,0,0,1,1,1,'#8a6a45');
 for(const s of[-1,1]){put(B(1.8,.05,.3),M.wood,P,0,.45,s*.65,0,0,0,1,1,1,'#8a6a45');put(B(.06,.75,1.6),M.wood,P,s*.7,.37,0,0,0,0,1,1,1,'#6a5035');}obsL(P,-.95,.95,-.85,.85);
 for(const s of[-1,1])for(const lx of[-.45,.45])seats.push({p:wp(P,lx,s*.65),ap:wp(P,lx,s*1.45),yaw:s>0?Math.PI:0,used:null});}
function mountains(){const g=new THREE.CylinderGeometry(230,230,1,128,1,true);const p=g.attributes.position;for(let i=0;i<p.count;i++){if(p.getY(i)>0){const a=Math.atan2(p.getX(i),p.getZ(i))/TAU+.5;p.setY(i,8+48*fbm(a,0,7,1,4,99));}else p.setY(i,-4);}g.computeVertexNormals();
 scene.add(new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:0x6a7a6a,side:THREE.BackSide})));}
function broadTree(x,z,s=1,cl=CLUMPS,n=5){put(C(.12*s,.2*s,3*s,7),M.matte,null,x,1.5*s,z,0,0,0,1,1,1,'#5b4330');
 for(let k=0;k<n;k++){const a=R()*TAU,rd=rr(0,1.3)*s;put(pick(cl),M.leaf,null,x+Math.cos(a)*rd,rr(3,4.6)*s,z+Math.sin(a)*rd,0,R()*6,0,rr(1,1.5)*s,rr(.75,1.05)*s,rr(1,1.5)*s,vary(pick(['#3b6a2a','#46772f','#335d25','#4f7a2a']),.06));}
 obs(x-.3*s,x+.3*s,z-.3*s,z+.3*s);TREES.push([x,z,1.9*s,1]);}
function conifer(x,z,s=1){put(C(.08*s,.15*s,2.4*s,6),M.matte,null,x,1.2*s,z,0,0,0,1,1,1,'#4a3a2a');
 for(let k=0;k<3;k++)put(G.cone,M.leaf,null,x,(1.9+k*1.25)*s,z,0,R()*6,0,(1.7-k*.45)*s,2.3*s,(1.7-k*.45)*s,vary('#2f4f2a',.05));obs(x-.25*s,x+.25*s,z-.25*s,z+.25*s);TREES.push([x,z,1.4*s,1]);}
function car(x,z,ry,c,noObs){const P=mat4(x,0,z,0,ry,0);wbox(P,M.paint,-.9,.9,.3,.95,-2.1,2.1,c,1);wbox(P,M.glass,-.82,.82,.95,1.42,-1.0,.9,'#ffffff');wbox(P,M.paint,-.84,.84,1.42,1.5,-.95,.85,c,1);
 for(const sx of[-.8,.8])for(const sz of[-1.35,1.35])put(C(.33,.33,.22,14),M.iron,P,sx,.33,sz,0,0,Math.PI/2);
 for(const sx of[-.6,.6]){put(B(.3,.12,.04),M.glow,P,sx,.75,2.11);put(B(.3,.12,.04),M.matte,P,sx,.75,-2.11,0,0,0,1,1,1,'#b71c1c');}if(!noObs)obsL(P,-.95,.95,-2.15,2.15);}
function lampPost(x,z,kind){if(kind==='jp'){const d=x<0?1:-1;put(C(.05,.07,5.5,8),M.steel,null,x,2.75,z);put(C(.03,.03,1.2,6),M.steel,null,x+d*.55,5.4,z,0,0,Math.PI/2);put(B(.45,.08,.2),M.glow,null,x+d*1.1,5.35,z);}
 else{put(C(.06,.09,3.6,8),M.iron,null,x,1.8,z);put(C(.14,.18,.4,8),M.iron,null,x,.2,z);put(B(.3,.45,.3),M.glass,null,x,3.85,z);put(B(.34,.04,.34),M.iron,null,x,3.62,z);put(C(.02,.25,.2,4),M.iron,null,x,4.17,z,0,Math.PI/4);}
 obs(x-.15,x+.15,z-.15,z+.15);}
function utilPole(x,z){put(C(.13,.17,9,10),M.matte,null,x,4.5,z,0,0,0,1,1,1,'#a8a8a0');put(B(.1,.1,1.6),M.steel,null,x,8.2,z);put(C(.25,.25,.7,10),M.matte,null,x+(x<0?.35:-.35),7.1,z,0,0,0,1,1,1,'#8d9196');obs(x-.2,x+.2,z-.2,z+.2);}
function bike(x,z,ry,c){const P=mat4(x,0,z,0,ry,0);for(const s of[-.5,.5])put(G.ring,M.iron,P,0,.33,s,0,Math.PI/2,0,.33,.33,.33);
 put(B(.04,.04,.9),M.paint,P,0,.55,0,-.3,0,0,1,1,1,c);put(B(.04,.5,.04),M.paint,P,0,.55,-.2,.3,0,0,1,1,1,c);put(B(.18,.05,.1),M.iron,P,0,.85,-.3);put(B(.5,.03,.03),M.steel,P,0,.95,.42);if(R()<.5)put(B(.3,.22,.25),M.steel,P,0,.85,.55,0,0,0,1,1,1,'#9aa0a5');}
function plantPot(P,x,z,s=1){put(G.pot,M.matte,P,x,0,z,0,0,0,.16*s,.2*s,.16*s,vary(pick(['#a8542c','#5a5a5a','#2a3a5a','#c8b8a0'])));put(pick(CLUMPS),M.leaf,P,x,.34*s,z,0,R()*6,0,.22*s,.25*s,.22*s,vary('#3f6b2c',.08));}
function pathSide(sg,t,off){const[x1,z1,x2,z2]=sg,dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz),px=x1+dx*t,pz=z1+dz*t,nx=dz/L,nz=-dx/L,sg2=Math.sign(off);return{x:px+nx*off,z:pz+nz*off,ry:Math.atan2(-nx*sg2,-nz*sg2)};}
