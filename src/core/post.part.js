/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- post-processing ---------------- */
const GradeShader={uniforms:{tDiffuse:{value:null},time:{value:0},res:{value:new THREE.Vector2(1,1)},contrast:{value:1.05},saturation:{value:1.12},vignette:{value:.5},lift:{value:0}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
 fragmentShader:`uniform sampler2D tDiffuse;uniform float time;uniform vec2 res;uniform float contrast;uniform float saturation;uniform float vignette;uniform float lift;varying vec2 vUv;
 void main(){vec3 c=texture2D(tDiffuse,vUv).rgb;float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,saturation);c=(c-.5)*contrast+.5;c+=lift*(1.-smoothstep(0.,.45,l));
 c+=vec3(.025,.012,-.02)*smoothstep(.45,1.,l)+vec3(-.012,.004,.018)*(1.-smoothstep(0.,.35,l));vec2 d=vUv-.5;c*=1.-dot(d,d)*vignette;
 float n=fract(sin(dot(vUv*res+time,vec2(12.9898,78.233)))*43758.5453);c+=(n-.5)*.018;gl_FragColor=vec4(clamp(c,0.,1.),1.);}`};
let composer=null,gradePass=null;
async function setupPost(){if(composer){try{composer.dispose();}catch(e){}composer=null;}if(!Q.post)return;
 try{const[{EffectComposer},{RenderPass},{ShaderPass},{OutputPass}]=await Promise.all([import('three/addons/postprocessing/EffectComposer.js'),import('three/addons/postprocessing/RenderPass.js'),import('three/addons/postprocessing/ShaderPass.js'),import('three/addons/postprocessing/OutputPass.js')]);
  const sz=renderer.getDrawingBufferSize(new THREE.Vector2());const rt=new THREE.WebGLRenderTarget(sz.x,sz.y,{type:THREE.HalfFloatType,samples:4});
  const c=new EffectComposer(renderer,rt);c.addPass(new RenderPass(scene,camera));
  if(Q.ao){try{const{GTAOPass}=await import('three/addons/postprocessing/GTAOPass.js');const p=new GTAOPass(scene,camera,innerWidth,innerHeight);p.blendIntensity=.85;c.addPass(p);}catch(e){console.warn('AO off',e);}}
  if(Q.bloom){try{const{UnrealBloomPass}=await import('three/addons/postprocessing/UnrealBloomPass.js');c.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth/2,innerHeight/2),.22,.5,.92));}catch(e){console.warn('bloom off',e);}}
  c.addPass(new OutputPass());gradePass=new ShaderPass(GradeShader);c.addPass(gradePass);
  c.setPixelRatio(renderer.getPixelRatio());c.setSize(innerWidth,innerHeight);gradePass.uniforms.res.value.set(innerWidth,innerHeight);composer=c;
  if(window.__gfx)window.__gfx.set(window.__gfx.remastered);}
 catch(e){console.warn('post-processing disabled',e);composer=null;}}
function applyQuality(n){qName=n;Q=QUALITY[n];try{localStorage.setItem('mercadoQ',n);}catch(e){}
 renderer.setPixelRatio(Math.min(devicePixelRatio,Q.pr));renderer.setSize(innerWidth,innerHeight);
 sun.shadow.mapSize.set(Q.shadow,Q.shadow);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}
 document.querySelectorAll('[data-q]').forEach(b=>{b.classList.toggle('sel',b.dataset.q===n);b.setAttribute('aria-pressed',b.dataset.q===n);});
 $('qNote').textContent=Q.note+(Q.tex!==TX?' Texture detail changes after a reload.':'');setupPost();}
