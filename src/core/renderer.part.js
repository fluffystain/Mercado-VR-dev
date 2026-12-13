/* Fragment of the game module. Loaded by src/boot.js in the order of src/game-files.json
   and run as one module together with the other fragments: do not import it directly. */
/* ---------------- renderer, scene, sky ---------------- */
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,Q.pr));
renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=isQuest?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;
renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local-floor');renderer.xr.setFramebufferScaleFactor(E.big?.8:.9);
$('game').appendChild(renderer.domElement);
const ANISO=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const scene=new THREE.Scene();
scene.fog=new THREE.FogExp2(new THREE.Color().setRGB(...E.sky.fog),E.sky.fogD);renderer.toneMappingExposure=E.sky.exp;
const camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.05,600);
const rig=new THREE.Group();rig.add(camera);scene.add(rig);camera.position.y=PH;
const sunDir=new THREE.Vector3(...E.sky.sun).normalize();
const sun=new THREE.DirectionalLight(E.sky.sunC,E.sky.sunI);sun.position.copy(sunDir).multiplyScalar(90);scene.add(sun,sun.target);
sun.castShadow=true;{const c=sun.shadow.camera;const sr=E.sky.shadowR;c.left=-sr;c.right=sr;c.top=sr;c.bottom=-sr;c.near=20;c.far=200;}
sun.shadow.mapSize.set(Q.shadow,Q.shadow);sun.shadow.bias=-.00035;sun.shadow.normalBias=.035;
const hemiL=new THREE.HemisphereLight(0xcfe0ff,0x7a5c40,E.sky.hemi);scene.add(hemiL);
const skyVS=__LOOK.skyVS;
const skyFS=__LOOK.skyFS;
const skyMat=new THREE.ShaderMaterial({uniforms:{sunDir:{value:sunDir},time:{value:0},envMode:{value:0},zen:{value:new THREE.Vector3(...E.sky.zen)},hor:{value:new THREE.Vector3(...E.sky.hor)},gnd:{value:new THREE.Vector3(...E.sky.gnd)},cloud:{value:E.sky.cloud}},vertexShader:skyVS,fragmentShader:skyFS,side:THREE.BackSide,depthWrite:false,fog:false});
const skyMesh=new THREE.Mesh(new THREE.SphereGeometry(400,32,16),skyMat);skyMesh.frustumCulled=false;skyMesh.renderOrder=-1;scene.add(skyMesh);
{const pm=new THREE.PMREMGenerator(renderer);const es=new THREE.Scene();const em=skyMat.clone();em.uniforms.envMode={value:1};em.uniforms.sunDir={value:sunDir};em.uniforms.time={value:0};const m=new THREE.Mesh(new THREE.SphereGeometry(50,32,16),em);m.frustumCulled=false;es.add(m);scene.environment=pm.fromScene(es,.03).texture;pm.dispose();}

await __ASSETS.attach(renderer,{tier:qName});   // asset seam: load what this pack uses (1K builds on Low/VR)
{const ht=__ASSETS.envFor&&__ASSETS.envFor(renderer,E.sky.cloud);if(ht)scene.environment=ht;}   // asset seam: HDRI lighting when the pack has one (clear and fair weather)
