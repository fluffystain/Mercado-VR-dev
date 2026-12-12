export function mk(){const st={};const f=function(){};return new Proxy(f,{get(t,p){if(p===Symbol.toPrimitive)return()=>1;if(p==='then')return undefined;if(p===Symbol.iterator)return function*(){};if(p==='prototype')return t.prototype;if(p in st)return st[p];return st[p]=mk();},set(t,p,v){st[p]=v;return true;},apply(){return mk();},construct(){return mk();}});}
export const ACESFilmicToneMapping=mk();
export const BackSide=mk();
export const Bone=mk();
export const BoxGeometry=mk();
export const BufferAttribute=mk();
export const BufferGeometry=mk();
export const CanvasTexture=mk();
export const CapsuleGeometry=mk();
export const CatmullRomCurve3=mk();
export const CircleGeometry=mk();
export const Color=mk();
export const ConeGeometry=mk();
export const CylinderGeometry=mk();
export const DataTexture=mk();
export const DirectionalLight=mk();
export const DoubleSide=mk();
export const ExtrudeGeometry=mk();
export const Float32BufferAttribute=mk();
export const FogExp2=mk();
export const Group=mk();
export const HalfFloatType=mk();
export const HemisphereLight=mk();
export const IcosahedronGeometry=mk();
export const InstancedMesh=mk();
export const LatheGeometry=mk();
export const Line=mk();
export const LineBasicMaterial=mk();
export const LinearFilter=mk();
export const LinearMipmapLinearFilter=mk();
export const MathUtils={degToRad:d=>d*Math.PI/180};
export const Mesh=mk();
export const MeshBasicMaterial=mk();
export const MeshLambertMaterial=mk();
export const MeshStandardMaterial=mk();
export const Object3D=mk();
export const PCFSoftShadowMap=mk();
export const PMREMGenerator=mk();
export const Path=mk();
export const PerspectiveCamera=mk();
export const PlaneGeometry=mk();
export const Points=mk();
export const PointsMaterial=mk();
export const RGBAFormat=mk();
export const RepeatWrapping=mk();
export const RingGeometry=mk();
export const SRGBColorSpace=mk();
export const Scene=mk();
export const ShaderMaterial=mk();
export const Shape=mk();
export const Skeleton=mk();
export const SkinnedMesh=mk();
export const SphereGeometry=mk();
export const Sprite=mk();
export const SpriteMaterial=mk();
export const TorusGeometry=mk();
export const TubeGeometry=mk();
export const Uint16BufferAttribute=mk();
export const Vector2=mk();
export const WebGLRenderTarget=mk();
export function WebGLRenderer(){const r=mk();r.setAnimationLoop=cb=>{window.__loop=cb;};r.domElement=document.createElement('canvas');r.xr={enabled:true,isPresenting:false,setReferenceSpaceType(){},setFramebufferScaleFactor(){},getController(i){const c=mk();c.__ev={};c.addEventListener=(n,fn)=>{c.__ev[n]=fn;};(window.__ctrls=window.__ctrls||[])[i]=c;return c;},getControllerGrip(){return mk();},setFoveation(){},getSession(){return window.__xrs||null;},async setSession(s){window.__xrs=s;r.xr.isPresenting=true;},getCamera(){return mk();}};r.getPixelRatio=()=>1;return r;}
export class Vector3{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;}set(x,y,z){this.x=x;this.y=y;this.z=z;return this;}copy(v){this.x=v.x;this.y=v.y;this.z=v.z;return this;}clone(){return new Vector3(this.x,this.y,this.z);}
 applyMatrix4(m){const e=m.elements,x=this.x,y=this.y,z=this.z,w=1/(e[3]*x+e[7]*y+e[11]*z+e[15]);this.x=(e[0]*x+e[4]*y+e[8]*z+e[12])*w;this.y=(e[1]*x+e[5]*y+e[9]*z+e[13])*w;this.z=(e[2]*x+e[6]*y+e[10]*z+e[14])*w;return this;}
 applyQuaternion(q){const x=this.x,y=this.y,z=this.z,qx=q.x,qy=q.y,qz=q.z,qw=q.w;const tx=2*(qy*z-qz*y),ty=2*(qz*x-qx*z),tz=2*(qx*y-qy*x);this.x=x+qw*tx+qy*tz-qz*ty;this.y=y+qw*ty+qz*tx-qx*tz;this.z=z+qw*tz+qx*ty-qy*tx;return this;}
 applyEuler(e){return this.applyQuaternion(new Quaternion().setFromEuler(e));}
 normalize(){const l=Math.hypot(this.x,this.y,this.z)||1;this.x/=l;this.y/=l;this.z/=l;return this;}multiplyScalar(s){this.x*=s;this.y*=s;this.z*=s;return this;}
 distanceTo(v){return Math.hypot(this.x-v.x,this.y-v.y,this.z-v.z);}lerpVectors(a,b,t){this.x=a.x+(b.x-a.x)*t;this.y=a.y+(b.y-a.y)*t;this.z=a.z+(b.z-a.z)*t;return this;}}
export class Euler{constructor(x=0,y=0,z=0,o='XYZ'){this.x=x;this.y=y;this.z=z;this.order=o;}set(x,y,z,o){this.x=x;this.y=y;this.z=z;if(o)this.order=o;return this;}}
export class Quaternion{constructor(x=0,y=0,z=0,w=1){this.x=x;this.y=y;this.z=z;this.w=w;}
 setFromEuler(e){const c1=Math.cos(e.x/2),c2=Math.cos(e.y/2),c3=Math.cos(e.z/2),s1=Math.sin(e.x/2),s2=Math.sin(e.y/2),s3=Math.sin(e.z/2);
  if((e.order||'XYZ')==='XYZ'){this.x=s1*c2*c3+c1*s2*s3;this.y=c1*s2*c3-s1*c2*s3;this.z=c1*c2*s3+s1*s2*c3;this.w=c1*c2*c3-s1*s2*s3;}else{this.x=s1*c2*c3+c1*s2*s3;this.y=c1*s2*c3-s1*c2*s3;this.z=c1*c2*s3-s1*s2*c3;this.w=c1*c2*c3+s1*s2*s3;}return this;}
 setFromAxisAngle(a,ang){const s=Math.sin(ang/2);this.x=a.x*s;this.y=a.y*s;this.z=a.z*s;this.w=Math.cos(ang/2);return this;}multiply(){return this;}copy(q){this.x=q.x;this.y=q.y;this.z=q.z;this.w=q.w;return this;}identity(){this.x=this.y=this.z=0;this.w=1;return this;}}
export class Matrix4{constructor(){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];}
 compose(p,q,s){const e=this.elements,x=q.x,y=q.y,z=q.z,w=q.w,x2=x+x,y2=y+y,z2=z+z,xx=x*x2,xy=x*y2,xz=x*z2,yy=y*y2,yz=y*z2,zz=z*z2,wx=w*x2,wy=w*y2,wz=w*z2,sx=s.x,sy=s.y,sz=s.z;
  e[0]=(1-(yy+zz))*sx;e[1]=(xy+wz)*sx;e[2]=(xz-wy)*sx;e[3]=0;e[4]=(xy-wz)*sy;e[5]=(1-(xx+zz))*sy;e[6]=(yz+wx)*sy;e[7]=0;e[8]=(xz+wy)*sz;e[9]=(yz-wx)*sz;e[10]=(1-(xx+yy))*sz;e[11]=0;e[12]=p.x;e[13]=p.y;e[14]=p.z;e[15]=1;return this;}
 multiplyMatrices(a,b){const ae=a.elements,be=b.elements,te=new Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=ae[k*4+i]*be[j*4+k];te[j*4+i]=s;}this.elements=te;return this;}
 premultiply(m){return this.multiplyMatrices(m,this);}multiply(m){return this.multiplyMatrices(this,m);}}
export class Vector4{constructor(x=0,y=0,z=0,w=0){this.x=x;this.y=y;this.z=z;this.w=w;}set(x,y,z,w){this.x=x;this.y=y;this.z=z;this.w=w;return this;}}
export const Texture=mk();
export const TextureLoader=mk();
export const NoColorSpace=mk();
export const EquirectangularReflectionMapping=mk();
export const Clock=mk();export const AnimationMixer=mk();export const UniformsUtils=mk();
