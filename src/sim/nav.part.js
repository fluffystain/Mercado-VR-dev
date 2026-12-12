/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- nav grid ---------------- */
const NG={x0:E.bounds[0],z0:E.bounds[2],cs:E.cs||.5};NG.nx=Math.ceil((E.bounds[1]-NG.x0)/NG.cs);NG.nz=Math.ceil((E.bounds[3]-NG.z0)/NG.cs);
{const g=new Uint8Array(NG.nx*NG.nz).fill(1);
 for(let j=0;j<NG.nz;j++)for(let i=0;i<NG.nx;i++){const x=NG.x0+(i+.5)*NG.cs,z=NG.z0+(j+.5)*NG.cs;let ok=walkable(x,z,.3);
  g[j*NG.nx+i]=ok?0:1;}
 for(const o of obstacles){if(!o.nav||o.x1-o.x0>15)continue;const i0=Math.max(0,Math.floor((o.x0-.32-NG.x0)/NG.cs-.5)),i1=Math.min(NG.nx-1,Math.ceil((o.x1+.32-NG.x0)/NG.cs-.5)),j0=Math.max(0,Math.floor((o.z0-.32-NG.z0)/NG.cs-.5)),j1=Math.min(NG.nz-1,Math.ceil((o.z1+.32-NG.z0)/NG.cs-.5));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const x=NG.x0+(i+.5)*NG.cs,z=NG.z0+(j+.5)*NG.cs;if(x>o.x0-.32&&x<o.x1+.32&&z>o.z0-.32&&z<o.z1+.32)g[j*NG.nx+i]=1;}}NG.g=g;}
const cellOf=(x,z)=>[Math.floor((x-NG.x0)/NG.cs),Math.floor((z-NG.z0)/NG.cs)];
const blocked=(i,j)=>i<0||j<0||i>=NG.nx||j>=NG.nz||NG.g[j*NG.nx+i]===1;
const cellPos=(i,j)=>({x:NG.x0+(i+.5)*NG.cs,z:NG.z0+(j+.5)*NG.cs});
function nearestFree(i,j){if(!blocked(i,j))return[i,j];for(let r=1;r<10;r++)for(let dj=-r;dj<=r;dj++)for(let di=-r;di<=r;di++){if(Math.max(Math.abs(di),Math.abs(dj))!==r)continue;if(!blocked(i+di,j+dj))return[i+di,j+dj];}return null;}
function losGrid(a,b){const dx=b.x-a.x,dz=b.z-a.z,n=Math.ceil(Math.hypot(dx,dz)/.2);for(let k=1;k<n;k++){const c=cellOf(a.x+dx*k/n,a.z+dz*k/n);if(blocked(c[0],c[1]))return false;}return true;}
const PF={st:0};
function findPath(sx,sz,tx,tz){
 let s=cellOf(sx,sz),t=cellOf(tx,tz);const tFree=!blocked(t[0],t[1]);s=nearestFree(s[0],s[1]);t=nearestFree(t[0],t[1]);if(!s||!t)return[{x:tx,z:tz}];
 const NX=NG.nx,N=NX*NG.nz;if(!PF.g){PF.g=new Float32Array(N);PF.c=new Int32Array(N);PF.v=new Uint32Array(N);PF.cl=new Uint32Array(N);}
 const st=++PF.st,gS=PF.g,came=PF.c,vis=PF.v,cl=PF.cl,si=s[1]*NX+s[0],ti=t[1]*NX+t[0];vis[si]=st;gS[si]=0;came[si]=-1;const heap=[[0,si]];
 const hf=i=>{const x=i%NX,z=(i/NX)|0,dx=Math.abs(x-t[0]),dz=Math.abs(z-t[1]);return Math.max(dx,dz)+.414*Math.min(dx,dz);};
 const push=n=>{heap.push(n);let i=heap.length-1;while(i>0){const q=(i-1)>>1;if(heap[q][0]<=heap[i][0])break;[heap[q],heap[i]]=[heap[i],heap[q]];i=q;}};
 const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m;}}return top;};
 let found=false,iter=0;const cap=E.big?90000:20000;
 while(heap.length&&iter++<cap){const[,cur]=pop();if(cl[cur]===st)continue;cl[cur]=st;if(cur===ti){found=true;break;}const cx=cur%NX,cz=(cur/NX)|0;
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz)continue;const nx=cx+dx,nz=cz+dz;if(blocked(nx,nz))continue;if(dx&&dz&&(blocked(cx+dx,cz)||blocked(cx,cz+dz)))continue;const ni=nz*NX+nx;if(cl[ni]===st)continue;const ng=gS[cur]+(dx&&dz?1.414:1);if(vis[ni]!==st||ng<gS[ni]){vis[ni]=st;gS[ni]=ng;came[ni]=cur;push([ng+hf(ni),ni]);}}}
 if(!found)return[{x:tx,z:tz}];
 const cells=[];for(let c=ti;c!==-1;c=came[c])cells.push(cellPos(c%NX,(c/NX)|0));cells.reverse();if(tFree)cells[cells.length-1]={x:tx,z:tz};
 const out=[];let i=0,cur={x:sx,z:sz};while(i<cells.length){let j=cells.length-1;while(j>i&&!losGrid(cur,cells[j]))j--;out.push(cells[j]);cur=cells[j];i=j+1;}return out;}
function zoneAt(x,z){return E.zoneAt?E.zoneAt(x,z):'main';}
function randomZonePoint(zn){if(!E.zoneAt||!zn)return randomPlazaPoint();for(let k=0;k<300;k++){const q=randomPlazaPoint();if(E.zoneAt(q.x,q.z)===zn)return q;}return randomPlazaPoint();}
function randomPlazaPoint(){for(let k=0;k<120;k++){const x=rr(E.bounds[0],E.bounds[1]),z=rr(E.bounds[2],E.bounds[3]),c=cellOf(x,z);if(!blocked(c[0],c[1]))return{x,z};}return{x:E.start.x,z:E.start.z};}
