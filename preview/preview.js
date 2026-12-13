/* El Mercado asset preview.
 * Same sky shader, weather lighting (weatherLook), tone mapping, pack looks and AssetManager as the
 * game, so an asset that looks right here looks right in a level. Nothing here changes the game. */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as LOOK from '../src/core/look.js';
import { AssetManager, applySet } from '../src/core/assets.js';

const ROOT = new URL('../', import.meta.url);
const $ = id => document.getElementById(id);
const PACK_IDS = ['mercado', 'japan', 'london', 'woodland', 'town'];
const TIERS = { vr: { pr: 1, shadow: 1024 }, low: { pr: 1, shadow: 1024 }, medium: { pr: 1.5, shadow: 2048 }, high: { pr: 2, shadow: 2048 } };
const rad = d => d * Math.PI / 180, deg = r => r * 180 / Math.PI;
const status = t => { $('status').textContent = t; };

/* ---------------- renderer and scene ---------------- */
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
$('view').appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xcccccc, 0.01);
const camera = new THREE.PerspectiveCamera(55, 1, 0.05, 600);
camera.position.set(3.2, 2.1, 5.2);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 1, 0); controls.enableDamping = true;

const sunDir = new THREE.Vector3(0, 1, 0);
const sun = new THREE.DirectionalLight(0xffffff, 3);
sun.castShadow = true;
Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 80 });
sun.shadow.bias = -0.00035; sun.shadow.normalBias = 0.035;
scene.add(sun, sun.target);
const hemi = new THREE.HemisphereLight(0xcfe0ff, 0x7a5c40, 0.4); scene.add(hemi);
let skyMat = null, skyMesh = null, hdrEnv = null;

/* test surfaces: the same kinds of surface the game textures */
const mk = (c = 0xcfcac2) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 });
const mats = { ground: mk(0xb9b2a6), wall: mk(), ball: mk() };
const ground = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), mats.ground); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
const wall = new THREE.Mesh(new THREE.BoxGeometry(8, 3.2, 0.3), mats.wall); wall.position.set(0, 1.6, -3); wall.castShadow = wall.receiveShadow = true;
const ball = new THREE.Mesh(new THREE.SphereGeometry(0.6, 64, 32), mats.ball); ball.position.set(2.4, 0.6, 0.4); ball.castShadow = ball.receiveShadow = true;
const human = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 1.31, 6, 16), new THREE.MeshStandardMaterial({ color: 0x8a8f99, roughness: 0.7 }));
human.position.set(-2.4, 0.875, 0.6); human.castShadow = true;
const puddle = new THREE.Mesh(new THREE.CircleGeometry(1.1, 40), new THREE.MeshStandardMaterial({ color: 0x15181b, roughness: 0.03, metalness: 0.1, transparent: true, opacity: 0 }));
puddle.rotation.x = -Math.PI / 2; puddle.position.set(1.2, 0.01, 2.2);
const stage = new THREE.Group(); scene.add(ground, wall, ball, human, puddle, stage);
/* comparison walls: two materials side by side, same light */
mats.wallA = mk(); mats.wallB = mk();
const wallA = new THREE.Mesh(new THREE.BoxGeometry(3.95, 3.2, 0.3), mats.wallA), wallB = new THREE.Mesh(new THREE.BoxGeometry(3.95, 3.2, 0.3), mats.wallB);
wallA.position.set(-2.0, 1.6, -3); wallB.position.set(2.0, 1.6, -3);
for (const w of [wallA, wallB]) { w.castShadow = w.receiveShadow = true; w.visible = false; scene.add(w); }
for (const k in mats) mats[k].userData.r0 = mats[k].roughness;
mats.wallA.userData.r0 = mats.wallB.userData.r0 = 0.85;

/* rain streaks: the game's shader */
function makeRain(N) {
  const seed = new Float32Array(N * 16), cor = new Float32Array(N * 8), idx = new Uint32Array(N * 6);
  for (let i = 0; i < N; i++) { const s = [Math.random(), Math.random(), Math.random(), Math.random()];
    for (let k = 0; k < 4; k++) { const v = i * 4 + k; seed.set(s, v * 4); cor[v * 2] = k & 1 ? 1 : -1; cor[v * 2 + 1] = k >> 1; }
    idx.set([i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2], i * 6); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 12), 3));
  g.setAttribute('seed', new THREE.BufferAttribute(seed, 4)); g.setAttribute('cor', new THREE.BufferAttribute(cor, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1));
  const m = new THREE.ShaderMaterial({ uniforms: { time: { value: 0 }, cpos: { value: new THREE.Vector3() }, rain: { value: 0 }, wind: { value: new THREE.Vector2() }, col: { value: new THREE.Color(.5, .53, .57) }, lenK: { value: .55 }, widK: { value: .55 }, alphaK: { value: .6 }, soft: { value: 1 } },
    vertexShader: LOOK.RAIN_VS, fragmentShader: LOOK.RAIN_FS, transparent: true, depthWrite: false, fog: false });
  const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.visible = false; scene.add(me); return me;
}
const rain = makeRain(5000);

/* ---------------- data ---------------- */
const packs = {};
const assets = new AssetManager({ base: new URL('public/assets/', ROOT).href });
assets.renderer = renderer;
let manifest = [];

/* ---------------- conditions ---------------- */
let envDirty = true, envRT = null;
function currentPack() { return packs[$('loc').value]; }
function applyConditions() {
  const p = currentPack(); if (!p) return;
  const sky = p.look.sky, ws = LOOK.WSTATES[$('wx').value] || LOOK.WSTATES.fair;
  const look = LOOK.weatherLook(sky, { c: ws.c, r: ws.r, f: ws.f, w: ws.w });
  const el = rad(+$('sun').value), az = rad(+$('sunAz').value);
  sunDir.set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)).normalize();
  sun.position.copy(sunDir).multiplyScalar(40); sun.color.set(sky.sunC); sun.intensity = look.sunIntensity;
  hemi.intensity = look.hemiIntensity;
  if (!skyMat) { skyMat = LOOK.makeSkyMaterial(THREE, sky, sunDir); skyMesh = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), skyMat); skyMesh.renderOrder = -1; skyMesh.frustumCulled = false; scene.add(skyMesh); }
  const U = skyMat.uniforms; U.cloud.value = look.cloud; U.zen.value.set(...look.zen); U.hor.value.set(...look.hor); U.gnd.value.set(...sky.gnd);
  scene.fog.density = look.fogDensity; scene.fog.color.setRGB(...look.fog); renderer.setClearColor(scene.fog.color);
  renderer.toneMappingExposure = sky.exp * (+$('exp').value / 100);
  for (const k in mats) { const m = mats[k]; m.roughness = look.roughness(m.userData.r0 ?? 0.85); }
  puddle.material.opacity = look.puddleOpacity;
  rain.visible = look.rain > 0.01; rain.material.uniforms.rain.value = look.rain; rain.material.uniforms.wind.value.set(...look.wind);
  applyTint();
  const tier = TIERS[$('tier').value];
  renderer.setPixelRatio(Math.min(devicePixelRatio, tier.pr));
  if (sun.shadow.mapSize.x !== tier.shadow) { sun.shadow.mapSize.set(tier.shadow, tier.shadow); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
  envDirty = true; resize();
}
function rebuildEnv() {
  if (hdrEnv) { scene.environment = hdrEnv; return; }
  const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene();
  const em = skyMat.clone(); em.uniforms = THREE.UniformsUtils.clone(skyMat.uniforms); em.uniforms.envMode.value = 1; em.uniforms.sunDir.value = sunDir;
  es.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), em));
  const rt = pm.fromScene(es, 0.03); scene.environment = rt.texture; if (envRT) envRT.dispose(); envRT = rt; pm.dispose();
}

/* ---------------- textures ---------------- */
let texSet = null;          // { map, normalMap, orm, neutral }
const report = { id: null, checks: [], notes: [] };
function targets() { const t = $('target').value; return t === 'all' ? ['wall', 'ground', 'ball'] : [t]; }
function applyTextures() {
  if (!texSet) return;
  const size = +$('tile').value;
  const reps = { ground: [16 / size, 16 / size], wall: [8 / size, 3.2 / size], ball: [Math.max(1, 3.8 / size), Math.max(.5, 1.9 / size)] };
  for (const k of ['wall', 'ground', 'ball']) {
    const m = mats[k];
    if (!targets().includes(k)) { m.map = m.normalMap = m.aoMap = m.roughnessMap = m.metalnessMap = null; m.roughness = m.userData.r0 = 0.85; m.metalness = 0; m.needsUpdate = true; continue; }
    const set = { map: $('neutral').checked && texSet.neutral ? texSet.neutral : texSet.map, normalMap: texSet.normalMap, orm: texSet.orm };
    // each surface gets its own texture objects so it can have its own repeat
    const own = {}; for (const k2 in set) if (set[k2]) { own[k2] = set[k2].clone(); own[k2].needsUpdate = true; }
    applySet(m, own, { repeat: reps[k] });
    m.userData.r0 = m.roughness;
  }
  applyConditions();
}
function applyTint() {
  let c; try { c = new THREE.Color($('tint').value); } catch (e) { c = new THREE.Color(1, 1, 1); }
  for (const k of ['wall', 'ball']) if (mats[k].map) mats[k].color.copy(c);
}
function classify(name) {
  const n = name.toLowerCase();
  if (/_albedo_neutral|_neutral/.test(n)) return 'neutral';
  if (/_normal|_nrm|_nor\b/.test(n)) return 'normalMap';
  if (/_orm/.test(n)) return 'orm';
  if (/_albedo|_basecolor|_base_color|_diffuse|_color|_col\b/.test(n)) return 'map';
  return 'map';
}
async function textureFromFile(file, srgb) {
  const url = URL.createObjectURL(file);
  let tex;
  if (/\.ktx2$/i.test(file.name)) tex = await (await assets._ktx2()).loadAsync(url);
  else tex = await new THREE.TextureLoader().loadAsync(url);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  tex.userData.fileName = file.name; tex.userData.bytes = file.size;
  return tex;
}

/* ---------------- validation ---------------- */
function entryFor(nameOrId) {
  const byId = manifest.find(e => e.id.toLowerCase() === String(nameOrId).toLowerCase());
  if (byId) return byId;
  const base = String(nameOrId).split('/').pop().toLowerCase().replace(/\.(png|jpe?g|webp|ktx2|glb|gltf|hdr|svg)$/, '');
  return manifest.find(e => { const s = e.file.split('/').pop().split('{')[0].replace(/\.[a-z0-9]+$/, '').toLowerCase(); return s && (base === s || base.startsWith(s.replace(/_$/, '') + '_') || base.startsWith(s)); }) || null;
}
function showSpec(e) {
  $('spec').textContent = e ? `${e.id} · ${e.category} · ${e.priority}\nFile: ${e.file}\nSize: ${e.size}\nFormat: ${e.format}\nAlpha: ${e.alpha}\nLOD: ${e.lod}\nSource: ${e.source}\nUsed by: ${e.usedBy}\n\nPrompt: ${e.prompt}` : 'No matching manifest entry.';
}
function addCheck(name, result, detail) { report.checks.push({ name, result, detail }); renderChecks(); }
function renderChecks() {
  $('hudT').textContent = report.id ? `${report.id}${report.title ? ' · ' + report.title : ''}` : (report.title || 'Unlisted asset');
  $('checks').innerHTML = report.checks.map(c => `<div class="${c.result}">${c.result === 'pass' ? '✓' : c.result === 'warn' ? '!' : '✗'} ${c.name}: <span style="color:var(--dim)">${c.detail}</span></div>`).join('');
}
function verdict() {
  if (!report.checks.length) return 'Not checked';
  if (report.checks.some(c => c.result === 'fail')) return 'Failed';
  return report.checks.some(c => c.result === 'warn') ? 'Passed with warnings' : 'Passed';
}
async function checkImage(file, entry, role) {
  const bmp = await createImageBitmap(file);
  const w = bmp.width, h = bmp.height, pow2 = n => (n & (n - 1)) === 0;
  const label = `${role} ${file.name}`;
  if (entry && entry.width) {
    const up = Math.max(entry.width / w, entry.height / h);
    addCheck(label + ' size', up <= 1 ? 'pass' : up <= 1.7 ? 'warn' : 'fail', `${w}x${h}, manifest ${entry.width}x${entry.height}` + (up > 1 ? `, needs upscaling x${up.toFixed(2)}` : ''));
  }
  addCheck(label + ' power of two', pow2(w) && pow2(h) ? 'pass' : 'warn', `${w}x${h}`);
  const c = new OffscreenCanvas(256, 256), g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(bmp, 0, 0, 256, 256); const d = g.getImageData(0, 0, 256, 256).data;
  let minA = 255; for (let i = 3; i < d.length; i += 4) minA = Math.min(minA, d[i]);
  const wantAlpha = entry ? /^(yes|alpha)/i.test(entry.alpha) : null;
  if (wantAlpha !== null) addCheck(label + ' transparency', (minA < 255) === wantAlpha || (!wantAlpha && minA === 255) ? 'pass' : (wantAlpha ? 'fail' : 'warn'), `has transparency: ${minA < 255}, manifest: ${entry.alpha}`);
  if (role !== 'model texture' && (!entry || /Material|Facade|Vegetation|Character/.test(entry.category))) {
    const px = (x, y) => { const i = (y * 256 + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
    const diff = (a, b) => (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2])) / 3;
    let edge = 0, inner = 0;
    for (let y = 0; y < 256; y++) { edge += diff(px(0, y), px(255, y)); inner += diff(px(127, y), px(128, y)); }
    for (let x = 0; x < 256; x++) { edge += diff(px(x, 0), px(x, 255)); inner += diff(px(x, 127), px(x, 128)); }
    const ratio = edge / Math.max(1, inner);
    if (!entry || /Material|tileable|swatch/i.test(entry.category + entry.prompt)) addCheck(label + ' seamless tiling', ratio < 1.6 ? 'pass' : ratio < 2.4 ? 'warn' : 'fail', `edge/interior ${ratio.toFixed(2)} (1.0 is perfect)`);
  }
  if (entry) {
    const stem = entry.file.split('/').pop().split('{')[0].replace(/\.[a-z0-9]+$/, '');
    addCheck(label + ' file name', file.name.toLowerCase().startsWith(stem.toLowerCase()) ? 'pass' : 'warn', `expected to start with ${stem}`);
  }
}
function modelStats(root) {
  let tris = 0, meshes = 0, skinned = false; const texs = new Set(), mtls = new Set(), lods = [];
  root.traverse(o => {
    if (/^LOD\d/i.test(o.name)) lods.push(o.name);
    if (!o.isMesh) return; meshes++; if (o.isSkinnedMesh) skinned = true;
    const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3;
    [].concat(o.material).forEach(m => { mtls.add(m); for (const k in m) if (m[k] && m[k].isTexture) texs.add(m[k]); });
  });
  const box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3());
  let maxTex = 0; texs.forEach(t => { const im = t.image; if (im && im.width) maxTex = Math.max(maxTex, im.width, im.height); });
  return { tris: Math.round(tris), meshes, materials: mtls.size, textures: texs.size, maxTex, size, skinned, lods };
}
function checkModel(gltf, entry, name) {
  const s = modelStats(gltf.scene);
  report.stats = s;
  const n = (entry && /Set of (\d+)/i.exec(entry.size)) ? +RegExp.$1 : 1;
  const budget = entry && entry.trisBudget ? entry.trisBudget * (/each/i.test(entry.size) ? n : 1) : null;
  if (budget) addCheck('triangles', s.tris <= budget * 1.1 ? 'pass' : s.tris <= budget * 1.5 ? 'warn' : 'fail', `${s.tris.toLocaleString()} vs budget ${budget.toLocaleString()}`);
  else addCheck('triangles', 'pass', s.tris.toLocaleString());
  addCheck('size in metres', s.size.y > 0.05 && s.size.y < 40 ? 'pass' : 'fail', `${s.size.x.toFixed(2)} x ${s.size.y.toFixed(2)} x ${s.size.z.toFixed(2)} m (check the scale against the 1.75 m person)`);
  addCheck('draw calls', s.meshes * Math.max(1, s.materials) <= 12 ? 'pass' : 'warn', `${s.meshes} meshes, ${s.materials} materials`);
  addCheck('textures', s.maxTex <= 2048 ? 'pass' : 'warn', `${s.textures} textures, largest ${s.maxTex || '?'} px`);
  if (entry && /LOD/.test(entry.lod)) addCheck('LOD levels', s.lods.length >= 2 ? 'pass' : 'warn', s.lods.length ? s.lods.join(', ') : 'no LOD0/LOD1 nodes found');
  if (entry && entry.category === 'Character') addCheck('rigged', s.skinned ? 'pass' : 'fail', s.skinned ? 'skinned mesh found' : 'no skinned mesh');
  const clips = gltf.animations || [];
  if (clips.length) report.notes.push('animations: ' + clips.map(c => c.name).join(', '));
  if (name && entry) { const stem = entry.file.split('/').pop().replace(/\.[a-z0-9]+$/, ''); addCheck('file name', name.toLowerCase().startsWith(stem.toLowerCase()) ? 'pass' : 'warn', `expected ${stem}.glb`); }
}

/* ---------------- loading ---------------- */
let mixer = null;
function resetReport(id, title) { report.id = id; report.title = title; report.checks = []; report.notes = []; report.stats = null; renderChecks(); }
function showModel(gltf) {
  stage.clear(); mixer = null;
  const root = gltf.scene; root.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } });
  const box = new THREE.Box3().setFromObject(root); root.position.y -= box.min.y; stage.add(root);
  if (gltf.animations && gltf.animations.length) { mixer = new THREE.AnimationMixer(root); mixer.clipAction(gltf.animations[0]).play(); }
  updateStats();
}
async function loadFiles(files) {
  files = [...files];
  const models = files.filter(f => /\.(glb|gltf)$/i.test(f.name)), imgs = files.filter(f => /\.(png|jpe?g|webp|ktx2)$/i.test(f.name)), hdrs = files.filter(f => /\.hdr$/i.test(f.name));
  const entry = entryFor((models[0] || imgs[0] || hdrs[0] || {}).name || '');
  resetReport(entry && entry.id, (models[0] || imgs[0] || hdrs[0] || {}).name); showSpec(entry);
  if (entry) $('assetId').value = entry.id;
  if (hdrs.length) {
    const { RGBELoader } = await import('three/addons/loaders/RGBELoader.js');
    const t = await new RGBELoader().loadAsync(URL.createObjectURL(hdrs[0])); t.mapping = THREE.EquirectangularReflectionMapping;
    const pm = new THREE.PMREMGenerator(renderer); hdrEnv = pm.fromEquirectangular(t).texture; pm.dispose(); scene.background = t;
    addCheck('HDR sky', t.image && t.image.width >= 2048 ? 'pass' : 'warn', `${t.image.width}x${t.image.height}; lighting now comes from this HDR (choose a location to return)`);
    envDirty = true;
  }
  if (imgs.length) {
    const set = texSet || {};
    for (const f of imgs) {
      const role = classify(f.name);
      set[role] = await textureFromFile(f, role === 'map' || role === 'neutral');
      if (!/\.ktx2$/i.test(f.name)) await checkImage(f, entry, role === 'normalMap' ? 'normal' : role);
      if (role === 'normalMap') await checkNormal(f);
    }
    texSet = set;
    if (entry && entry.width) $('tile').value = Math.min(8, entry.width / 512);   // 512 px per metre
    applyTextures();
  }
  if (models.length) {
    const main = models.find(f => /\.glb$/i.test(f.name)) || models[0];
    const urls = new Map(files.map(f => [f.name, URL.createObjectURL(f)]));
    const loader = await assets._gltf();
    loader.manager.setURLModifier(u => { const n = decodeURIComponent(u.split('/').pop()); return urls.get(n) || u; });
    const gltf = await loader.loadAsync(urls.get(main.name));
    loader.manager.setURLModifier(null);
    showModel(gltf); checkModel(gltf, entry, main.name);
  }
  status('Loaded ' + files.map(f => f.name).join(', '));
}
async function checkNormal(file) {
  const bmp = await createImageBitmap(file), c = new OffscreenCanvas(128, 128), g = c.getContext('2d');
  g.drawImage(bmp, 0, 0, 128, 128); const d = g.getImageData(0, 0, 128, 128).data;
  let b = 0, gsum = 0; for (let i = 0; i < d.length; i += 4) { b += d[i + 2]; gsum += d[i + 1]; }
  const n = d.length / 4;
  addCheck('normal map encoding', b / n > 180 ? 'pass' : 'fail', `average blue ${(b / n).toFixed(0)} (tangent-space maps are mostly blue)`);
  addCheck('normal map green channel', Math.abs(gsum / n - 128) < 18 ? 'pass' : 'warn', `average green ${(gsum / n).toFixed(0)}; glTF expects OpenGL (green up). If bumps look inverted, flip green.`);
}
async function loadId(id) {
  const e = entryFor(id); showSpec(e);
  if (!e) { status('No manifest entry ' + id); return; }
  resetReport(e.id, e.replaces);
  status('Loading ' + e.id + ' from the repository…');
  if (/\{/.test(e.file)) {
    const set = await assets.loadMaterialSet(e.id);
    if (!set) { status(`${e.id}: no files yet at public/assets/${e.file.replace(/\{.*\}/, '…')} (KTX2 or PNG)`); addCheck('files present', 'fail', 'nothing found in the repository'); return; }
    const f = assets.files(e);
    const neutral = f.albedo ? await assets.loadTexture(f.albedo.replace('_albedo.', '_albedo_neutral.'), true) : null;
    texSet = { map: set.map, normalMap: set.normalMap, orm: set.orm, neutral };
    addCheck('files present', set.map && set.normalMap && set.orm ? 'pass' : 'warn', ['albedo', 'normal', 'orm'].filter((k, i) => [set.map, set.normalMap, set.orm][i]).join(', ') + (neutral ? ', neutral albedo' : ''));
    for (const [role, url] of Object.entries(f)) {           // validate the PNGs when they are there
      const png = url.replace(/\.ktx2$/, '.png');
      try { const r = await fetch(png); if (r.ok) { const b = await r.blob(); const file = new File([b], png.split('/').pop()); await checkImage(file, e, role); if (role === 'normal') await checkNormal(file); } } catch (err) { /* KTX2 only */ }
    }
    if (e.width) $('tile').value = Math.min(8, e.width / 512);
    applyTextures();
  } else if (/\.(glb|gltf)$/i.test(e.file)) {
    const g = await assets.loadModel(e.id);
    if (!g) { status(`${e.id}: no model yet at public/assets/${e.file}`); addCheck('files present', 'fail', 'nothing found in the repository'); return; }
    showModel(g); checkModel(g, e);
  } else if (/\.hdr$/i.test(e.file)) {
    const t = await assets.loadTexture(assets.files(e).main, false);
    if (!t) { status(`${e.id}: no HDR yet`); addCheck('files present', 'fail', 'nothing found'); return; }
    const pm = new THREE.PMREMGenerator(renderer); hdrEnv = pm.fromEquirectangular(t).texture; pm.dispose(); scene.background = t; envDirty = true;
    addCheck('HDR sky', 'pass', 'lighting now comes from this HDR');
  } else {
    const t = await assets.loadTexture(assets.files(e).main, true);
    if (!t) { status(`${e.id}: no file yet`); return; }
    texSet = { map: t }; $('target').value = 'wall'; applyTextures();
  }
  status('Loaded ' + e.id);
}

/* ---------------- material comparison (hybrid system) ---------------- */
let hybridSpec = null;
const cmpCache = new Map();
function cmpOptions() {
  if (!hybridSpec) return [];
  return [{ v: 'original', label: 'Original MX-02 pink (as delivered)' },
    ...hybridSpec.palette.filter(p => p.key !== 'coral').map(p => ({ v: p.key, label: `${p.name} (${p.id}${(manifest.find(e => e.id === p.id) || {}).source?.startsWith('AI image (edit') ? ', provisional until delivered' : ''})` })),
    { v: 'neutral', label: 'Neutral + game colour (MX-02-N)' }, { v: 'procedural', label: 'Procedural (live game)' }];
}
async function cmpTexture(key) {
  if (cmpCache.has(key)) return cmpCache.get(key);
  const id = key === 'original' ? hybridSpec.id : key === 'neutral' ? hybridSpec.neutral : (hybridSpec.palette.find(p => p.key === key) || {}).id;
  const e = manifest.find(x => x.id === id); if (!e) return null;
  const f = assets.files(e), t = await assets.loadTexture(f.albedo || f.main, true);
  cmpCache.set(key, t); return t;
}
async function applyCompare() {
  const on = $('cmpOn').checked; wall.visible = !on; wallA.visible = wallB.visible = on;
  if (!on || !hybridSpec) { $('cmpNote').textContent = ''; return; }
  const base = assets.files(manifest.find(x => x.id === hybridSpec.id));
  if (!cmpCache.has('_n')) cmpCache.set('_n', [await assets.loadTexture(base.normal, false), await assets.loadTexture(base.orm, false)]);
  const [normalMap, orm] = cmpCache.get('_n'), size = +$('tile').value, tint = new THREE.Color($('cmpTint').value);
  for (const [m, key] of [[mats.wallA, $('cmpA').value], [mats.wallB, $('cmpB').value]]) {
    if (key === 'procedural') { Object.assign(m, { map: null, normalMap: null, aoMap: null, roughnessMap: null, metalnessMap: null, roughness: .85, metalness: 0 }); m.color.copy(tint); m.userData.r0 = .85; m.needsUpdate = true; continue; }
    const map = await cmpTexture(key); if (!map) continue;
    const own = { map: map.clone(), normalMap: normalMap && normalMap.clone(), orm: orm && orm.clone() };
    for (const k in own) if (own[k]) own[k].needsUpdate = true;
    applySet(m, own, { repeat: [3.95 / size, 3.2 / size] }); m.userData.r0 = 1;
    if (key === 'neutral') m.color.copy(tint);   // the game multiplies the neutral texture by the building colour; pre-coloured ones are never tinted
  }
  $('cmpNote').textContent = `Left: ${$('cmpA').selectedOptions[0].text}. Right: ${$('cmpB').selectedOptions[0].text}. Both share MX-02's normal and ORM maps.`;
  applyConditions();
}

/* ---------------- Poly Haven candidate browser ---------------- */
const REPO = 'https://github.com/fluffystain/Mercado-VR-dev';
const TILE_M = { 'MX-01': 2.5, 'MX-03': 3, 'MX-02': 2, 'SH-03': 1, 'SH-05': 2, 'SH-06': 4, 'SH-08': 3, 'SH-09': 3 };   // game UV scale per material
let phShort = {}, phLock = {}, phSel = null, phEnvSaved = null;
const mats2 = { gA: mk(), gB: mk() };
const groundA = new THREE.Mesh(new THREE.PlaneGeometry(8, 16), mats2.gA), groundB = new THREE.Mesh(new THREE.PlaneGeometry(8, 16), mats2.gB);
for (const [g, x] of [[groundA, -4], [groundB, 4]]) { g.rotation.x = -Math.PI / 2; g.position.set(x, 0.002, 0); g.receiveShadow = true; g.visible = false; scene.add(g); }
mats.gA = mats2.gA; mats.gB = mats2.gB; mats.gA.userData.r0 = mats.gB.userData.r0 = 1;
const isFloor = id => /cobble|paving|ground|floor|road|path|lawn|slab|asphalt/i.test(((manifest.find(e => e.id === id) || {}).replaces || '') + ' ' + ((manifest.find(e => e.id === id) || {}).file || ''));
async function phLoad() {
  try { phShort = await (await fetch(new URL('sourcing/polyhaven/shortlist.json', ROOT))).json(); } catch (e) { phShort = {}; }
  try { phLock = await (await fetch(new URL('sourcing/polyhaven/approved.json', ROOT))).json(); } catch (e) { phLock = {}; }
  const ids = Object.keys(phShort).sort();
  if (ids.length) $('phId').innerHTML = ids.map(i => `<option value="${i}">${i} · ${phShort[i].type} · ${phShort[i].fit}${phLock[i] ? ' · ' + phLock[i].status + ': ' + phLock[i].slug : ''}</option>`).join('');
  const want = new URLSearchParams(location.search).get('ph'); if (want && phShort[want]) $('phId').value = want;
  phShow();
}
function phShow() {
  const i = $('phId').value, s = phShort[i]; phSel = null; $('phApprove').disabled = true;
  if (!s) { $('phGrid').innerHTML = ''; $('phInfo').textContent = ''; return; }
  $('phInfo').textContent = `Search "${s.query}" · fit ${s.fit} · ${s.candidates.length} candidates` + (phLock[i] ? ` · ${phLock[i].status}: ${phLock[i].slug} @${phLock[i].res}` : '');
  $('phGrid').innerHTML = s.candidates.map((c, k) => `<div class="phc" data-k="${k}"><img loading="lazy" alt="" src="${c.thumb ? new URL(c.thumb, ROOT).href : ''}">
    <b>${c.name}</b>${c.score} · ${(c.dimensions_mm || [])[0] ? (c.dimensions_mm[0] / 1000) + ' m' : ''} ${(c.max_resolution || [])[0] ? '· ' + c.max_resolution[0] / 1024 + 'K max' : ''}
    ${phLock[i] && phLock[i].slug === c.slug ? '<div class="st">' + phLock[i].status + '</div>' : ''}<div><a href="${c.url}" target="_blank" rel="noopener" style="color:var(--dim)">polyhaven.com</a></div></div>`).join('');
  for (const el of $('phGrid').children) el.onclick = e => { if (e.target.tagName === 'A') return; phPick(i, +el.dataset.k).catch(err => status('Candidate: ' + err.message)); };
}
async function phFiles(slug) {
  const base = new URL(`public/polyhaven-candidates/${slug}/`, ROOT);
  const r = await fetch(new URL('info.json', base)); if (!r.ok) return null;
  const info = await r.json(); info.base = base; return info;
}
async function phPick(i, k) {
  const s = phShort[i], c = s.candidates[k]; phSel = { i, c };
  [...$('phGrid').children].forEach((el, j) => el.classList.toggle('sel', j === k)); $('phApprove').disabled = false;
  const info = await phFiles(c.slug);
  if (!info) { status(`${c.slug}: candidate files not on this site yet (the Pages build downloads them for IDs in the review queue)`); return; }
  resetReport(i, `Poly Haven ${c.name}`); showSpec(manifest.find(e => e.id === i));
  if (s.type === 'hdris') {
    const { RGBELoader } = await import('three/addons/loaders/RGBELoader.js');
    const t = await new RGBELoader().loadAsync(new URL(info.files.hdr, info.base).href); t.mapping = THREE.EquirectangularReflectionMapping;
    const pm = new THREE.PMREMGenerator(renderer); hdrEnv = pm.fromEquirectangular(t).texture; pm.dispose(); scene.background = t; envDirty = true;
    addCheck('HDRI', 'pass', `${c.name}, ${info.res} preview (the game uses 2K, 1K on Low/VR). Choose a location to return to the procedural sky.`);
    status(`Lighting with ${c.slug}`); return;
  }
  if (s.type === 'models') {
    const g = await (await assets._gltf()).loadAsync(new URL(info.files.glb, info.base).href);
    showModel(g); checkModel(g, manifest.find(e => e.id === i), null); status(`Model ${c.slug}`); return;
  }
  // textures: bespoke (left) against the candidate (right), at the same real-world scale
  const load = async (f, srgb) => {
    if (!f) return null;
    const t = await new THREE.TextureLoader().loadAsync(new URL(f, info.base).href);
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
  };
  const [map, normalMap, orm] = await Promise.all([load(info.files.albedo, true), load(info.files.normal, false), load(info.files.arm, false)]);
  const e = manifest.find(x => x.id === i), mine = await assets.loadMaterialSet(i);
  const gameM = TILE_M[i] || 2, phM = ((c.dimensions_mm || [2000])[0]) / 1000, floor = isFloor(i);
  const [mA, mB, W, Hh] = floor ? [mats.gA, mats.gB, 8, 16] : [mats.wallA, mats.wallB, 3.95, 3.2];
  if (mine) applySet(mA, { map: mine.map.clone(), normalMap: mine.normalMap && mine.normalMap.clone(), orm: mine.orm && mine.orm.clone() }, { repeat: [W / gameM, Hh / gameM] });
  for (const t of [mine && mine.map]) if (t) t.needsUpdate = true;
  applySet(mB, { map, normalMap, orm }, { repeat: [W / phM, Hh / phM] });
  for (const m of [mA, mB]) { m.userData.r0 = 1; m.color.set(0xffffff); m.needsUpdate = true; }
  ground.visible = !floor; groundA.visible = groundB.visible = floor;
  if (!floor) { $('cmpOn').checked = true; wall.visible = false; wallA.visible = wallB.visible = true; }
  addCheck('comparison', 'pass', `left: ${mine ? 'bespoke ' + i : 'procedural (no bespoke maps)'} at ${gameM} m per tile · right: ${c.name} at its real ${phM} m`);
  addCheck('maps supplied', info.files.normal && info.files.arm ? 'pass' : 'warn', Object.keys(info.files).join(', ') + ' (used as delivered, not regenerated)');
  applyConditions(); status(`${i}: bespoke (left) vs ${c.slug} (right)`);
}
$('phId').onchange = phShow;
$('phApprove').onclick = () => {
  if (!phSel) return;
  const { i, c } = phSel, alt = $('phAlt').checked;
  const title = `[Poly Haven] Approve ${i} = ${c.slug}`;
  const body = `- ${i} = ${c.slug} @2k\n${alt ? 'alternate: yes\n' : ''}\nSource: ${c.url} (CC0)\nScore ${c.score}, search "${phShort[i].query}".\n\nSubmitting this issue runs the Poly Haven approval workflow: download at locked checksums, process, wire into the game, redeploy.`;
  window.open(`${REPO}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`, '_blank', 'noopener');
};

/* ---------------- UI ---------------- */
function updateStats() {
  const i = renderer.info.render, s = report.stats;
  $('stats').textContent = `${i.calls} draw calls · ${i.triangles.toLocaleString()} triangles on screen` + (s ? ` · model ${s.tris.toLocaleString()} tris` : '') + (report.notes.length ? ' · ' + report.notes.join(' · ') : '');
}
$('copyRow').onclick = async () => {
  const notes = report.checks.filter(c => c.result !== 'pass').map(c => `${c.name}: ${c.detail}`).join('; ') || 'all checks passed';
  const row = [report.id || '', verdict(), notes, new Date().toISOString().slice(0, 10)].join('\t');
  try { await navigator.clipboard.writeText(row); status('Copied: ID, validation status, notes, date (paste into the register row)'); }
  catch (e) { prompt('Copy this row:', row); }
};
const dz = $('drop');
['dragenter', 'dragover'].forEach(t => addEventListener(t, e => { e.preventDefault(); dz.classList.add('on'); }));
['dragleave', 'drop'].forEach(t => addEventListener(t, e => { e.preventDefault(); dz.classList.remove('on'); }));
addEventListener('drop', e => { texSet = null; loadFiles(e.dataTransfer.files).catch(err => status('Could not load: ' + err.message)); });
dz.onclick = () => { const i = document.createElement('input'); i.type = 'file'; i.multiple = true; i.onchange = () => { texSet = null; loadFiles(i.files).catch(err => status('Could not load: ' + err.message)); }; i.click(); };
$('loadId').onclick = () => { texSet = null; loadId($('assetId').value.trim()).catch(err => status('Could not load: ' + err.message)); };
$('assetId').onkeydown = e => { if (e.key === 'Enter') $('loadId').click(); };
$('loc').onchange = () => {
  const p = currentPack(); hdrEnv = null; scene.background = null; ground.visible = true; groundA.visible = groundB.visible = false;
  const s = new THREE.Vector3(...p.look.sky.sun).normalize();
  $('sun').value = Math.round(deg(Math.asin(s.y))); $('sunAz').value = Math.round((deg(Math.atan2(s.x, s.z)) + 360) % 360);
  $('wx').innerHTML = Object.keys(LOOK.WSTATES).map(k => `<option value="${k}"${p.look.weather.includes(k) ? '' : ' style="color:#777"'}>${k}${p.look.weather.includes(k) ? '' : ' (not used here)'}</option>`).join('');
  $('wx').value = p.look.weather.includes('fair') ? 'fair' : p.look.weather[0];
  applyConditions();
};
for (const id of ['wx', 'sun', 'sunAz', 'tier', 'exp']) $(id).oninput = applyConditions;
for (const id of ['target', 'tile', 'neutral']) $(id).oninput = applyTextures;
$('tint').onchange = applyTint;
for (const id of ['cmpOn', 'cmpA', 'cmpB', 'cmpTint']) $(id).onchange = () => applyCompare().catch(e => status('Compare: ' + e.message));
$('tile').addEventListener('input', () => { if ($('cmpOn').checked) applyCompare(); });
$('wire').onchange = () => { scene.traverse(o => { if (o.isMesh && o !== skyMesh) [].concat(o.material).forEach(m => { m.wireframe = $('wire').checked; }); }); };
$('human').onchange = () => { human.visible = $('human').checked; };

function resize() {
  const v = $('view'), w = v.clientWidth, h = v.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

/* ---------------- start ---------------- */
async function start() {
  await Promise.all(PACK_IDS.map(async id => { packs[id] = await (await fetch(new URL(`src/packs/${id}/pack.json`, ROOT))).json(); }));
  await assets.init(null);
  manifest = assets.manifest.assets || [];
  $('ids').innerHTML = manifest.map(e => `<option value="${e.id}">${e.id} · ${e.replaces}</option>`).join('');
  $('loc').innerHTML = PACK_IDS.map(id => `<option value="${id}">${packs[id].name}</option>`).join('');
  $('loc').onchange();
  hybridSpec = (((packs.mercado.uses || {}).materials || {}).plaster) || null;
  if (hybridSpec && hybridSpec.palette) {
    const o = cmpOptions().map(x => `<option value="${x.v}">${x.label}</option>`).join('');
    $('cmpA').innerHTML = o; $('cmpB').innerHTML = o; $('cmpA').value = 'original'; $('cmpB').value = 'neutral';
    const stucco = ['#d77091', '#b84a6b', '#d9a441', '#c9563e', '#e9d3a6', '#3f8f8a', '#6c90bf', '#ece6d6', '#a6c262', '#e58a3a', '#f0c75a', '#8fb6a8'];
    $('cmpTint').innerHTML = stucco.map(c => `<option value="${c}" style="background:${c}">${c}${c === '#d77091' ? ' (the game\'s pink stucco)' : ''}</option>`).join('');
  } else { $('cmpOn').disabled = true; }
  const P = new URLSearchParams(location.search);
  if (P.has('compare')) { $('cmpOn').checked = true; if (P.get('a')) $('cmpA').value = P.get('a'); if (P.get('b')) $('cmpB').value = P.get('b'); applyCompare(); }
  phLoad();
  const q = new URLSearchParams(location.search).get('id');
  if (q) { $('assetId').value = q; $('loadId').click(); }
  status(`${manifest.length} manifest entries · drop files or load an ID`);
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const dt = clock.getDelta(), t = clock.elapsedTime;
    if (envDirty) { envDirty = false; rebuildEnv(); }
    if ($('turn').checked) stage.rotation.y += dt * 0.35;
    if (mixer) mixer.update(dt);
    skyMat.uniforms.time.value = t;
    rain.material.uniforms.time.value = t; camera.getWorldPosition(rain.material.uniforms.cpos.value);
    controls.update(); renderer.render(scene, camera);
    if ((t * 4 | 0) !== ((t - dt) * 4 | 0)) updateStats();
  });
}
resize();
start().catch(e => { console.error(e); status('Could not start: ' + e.message); });
