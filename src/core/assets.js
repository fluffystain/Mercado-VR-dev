/* AssetManager: the one way art enters the game (shared core, Phase 1).
 *
 * - Reads public/assets/manifest.json (every asset ID, file pattern and spec).
 * - A location's pack.json says which assets it USES, by slot:
 *     "uses": {
 *       "materials": { "stucco": "MX-02", "cobble": { "id": "MX-01", "repeat": [1, 1], "vertexTint": false } },
 *       "models":    { "bench": "SH-56", "stall.market": "SH-52" }
 *     }
 *   Only those are downloaded (lazy loading); everything else keeps its procedural fallback.
 * - Loads PNG/JPG/WebP, KTX2 (Basis), HDR and glTF/GLB (Meshopt + KTX2) on demand.
 * - Never throws into the game: a missing or broken asset is logged and the fallback is used.
 *
 * The asset preview (preview/) uses the same class, so what passes there loads here.
 */
import * as THREE from 'three';

const CDN_ADDONS = 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/';
function addonURL(path) {
  try { if (import.meta.resolve) return import.meta.resolve('three/addons/' + path); } catch (e) { /* fall through */ }
  return CDN_ADDONS + path;
}

export class AssetManager {
  constructor({ base = './public/assets/' } = {}) {
    this.base = base.endsWith('/') ? base : base + '/';
    this.manifest = { assets: [] };
    this.byId = new Map();
    this.pack = null;
    this.renderer = null;
    this.materialSets = new Map();   // slot -> { set, options }
    this.models = new Map();         // slot -> THREE.Object3D (template, cloned on use)
    this.log = [];
    this._loaders = {};
  }

  /* ---------- set-up ---------- */
  async init(pack) {
    this.pack = pack || null;
    try {
      const r = await fetch(this.base + 'manifest.json');
      if (r.ok) this.manifest = await r.json();
      else this.warn('manifest', 'HTTP ' + r.status);
    } catch (e) { this.warn('manifest', e); }
    this.byId = new Map((this.manifest.assets || []).map(a => [a.id, a]));
  }
  /** Called by the game once its renderer exists; loads what the pack uses. */
  async attach(renderer) {
    this.renderer = renderer;
    const uses = (this.pack && this.pack.uses) || {};
    const jobs = [];
    for (const [slot, spec] of Object.entries(uses.materials || {})) {
      const o = typeof spec === 'string' ? { id: spec } : spec;
      jobs.push(this.loadMaterialSet(o.id).then(set => { if (set) this.materialSets.set(slot, { set, options: o }); }));
    }
    for (const [slot, spec] of Object.entries(uses.models || {})) {
      const o = typeof spec === 'string' ? { id: spec } : spec;
      jobs.push(this.loadModel(o.id).then(g => { if (g) this.models.set(slot, this._prepModel(g.scene, o)); }));
    }
    await Promise.all(jobs);
    if (jobs.length) this.info('attached', `${this.materialSets.size} material sets, ${this.models.size} models`);
  }

  /* ---------- game-facing ---------- */
  hasModelSlots() { return !!(this.pack && this.pack.uses && Object.keys(this.pack.uses.models || {}).length); }
  model(slot) { return this.models.get(slot) || null; }
  /** Replace the maps of procedural materials (by their key in the game's M table). */
  applyMaterialSlots(M) {
    for (const [slot, { set, options }] of this.materialSets) {
      const m = M[slot];
      if (!m) { this.warn('material slot', 'no material named ' + slot); continue; }
      applySet(m, set, options);
    }
  }

  /* ---------- loading ---------- */
  entry(id) { return this.byId.get(id) || null; }
  /** Expand a manifest file pattern: "x_{albedo,normal,orm}.ktx2" -> {albedo:url,...}. */
  files(entry) {
    const f = entry.file;
    const m = f.match(/^(.*)\{([^}]+)\}(.*)$/);
    if (!m) return { main: this.base + f };
    const out = {};
    for (const k of m[2].split(',')) out[k.trim()] = this.base + m[1] + k.trim() + m[3];
    return out;
  }
  async loadMaterialSet(id) {
    const e = this.entry(id);
    if (!e) { this.warn(id, 'not in manifest'); return null; }
    const f = this.files(e);
    const [map, normalMap, orm] = await Promise.all([
      f.albedo || f.main ? this.loadTexture(f.albedo || f.main, true) : null,
      f.normal ? this.loadTexture(f.normal, false) : null,
      f.orm ? this.loadTexture(f.orm, false) : null]);
    if (!map && !normalMap && !orm) return null;
    return { id, map, normalMap, orm };
  }
  async loadTexture(url, srgb) {
    // A KTX2 file that is not built yet falls back to the processed PNG (or WebP) of the same name,
    // so assets can be tried in the game before compression.
    if (/\.ktx2$/i.test(url)) {
      for (const u of [url, url.replace(/\.ktx2$/i, '.png'), url.replace(/\.ktx2$/i, '.webp')]) {
        if (await this._exists(u)) { const t = await this._loadTexture(u, srgb); if (t) return t; }
      }
      this.warn(url, 'no KTX2, PNG or WebP file found');
      return null;
    }
    return this._loadTexture(url, srgb);
  }
  async _exists(url) {
    try { const r = await fetch(url, { method: 'HEAD' }); return r.ok; } catch (e) { return false; }
  }
  async _loadTexture(url, srgb) {
    try {
      let tex;
      if (/\.ktx2$/i.test(url)) tex = await (await this._ktx2()).loadAsync(url);
      else if (/\.hdr$/i.test(url)) { const { RGBELoader } = await import(addonURL('loaders/RGBELoader.js')); tex = await new RGBELoader().loadAsync(url); tex.mapping = THREE.EquirectangularReflectionMapping; return tex; }
      else tex = await new THREE.TextureLoader().loadAsync(url);
      tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
      if (this.renderer) tex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
      return tex;
    } catch (e) { this.warn(url, e); return null; }
  }
  async loadModel(id) {
    const e = this.entry(id);
    if (!e) { this.warn(id, 'not in manifest'); return null; }
    return this.loadGLTF(this.files(e).main);
  }
  async loadGLTF(url) {
    try { return await (await this._gltf()).loadAsync(url); } catch (e) { this.warn(url, e); return null; }
  }
  async _ktx2() {
    if (!this._loaders.ktx2) {
      const { KTX2Loader } = await import(addonURL('loaders/KTX2Loader.js'));
      const l = new KTX2Loader().setTranscoderPath(addonURL('libs/basis/'));
      if (this.renderer) l.detectSupport(this.renderer);
      this._loaders.ktx2 = l;
    }
    return this._loaders.ktx2;
  }
  async _gltf() {
    if (!this._loaders.gltf) {
      const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([
        import(addonURL('loaders/GLTFLoader.js')), import(addonURL('libs/meshopt_decoder.module.js'))]);
      const l = new GLTFLoader();
      l.setMeshoptDecoder(MeshoptDecoder);
      l.setKTX2Loader(await this._ktx2());
      this._loaders.gltf = l;
    }
    return this._loaders.gltf;
  }
  _prepModel(scene, o) {
    scene.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    if (o.scale) scene.scale.setScalar(o.scale);
    return scene;
  }

  /* ---------- housekeeping ---------- */
  dispose() {
    const seen = new Set();
    const free = t => { if (t && !seen.has(t)) { seen.add(t); t.dispose(); } };
    for (const { set } of this.materialSets.values()) { free(set.map); free(set.normalMap); free(set.orm); }
    for (const s of this.models.values()) s.traverse(m => { if (m.isMesh) { m.geometry.dispose(); [].concat(m.material).forEach(mt => { for (const k in mt) if (mt[k] && mt[k].isTexture) free(mt[k]); mt.dispose(); }); } });
    this.materialSets.clear(); this.models.clear();
  }
  info(what, msg) { this.log.push(['info', what, String(msg)]); }
  warn(what, err) { this.log.push(['warn', what, String(err && err.message || err)]); console.warn('[assets]', what, err); }
}

/** Put a loaded material set on a MeshStandardMaterial. Shared with the preview. */
export function applySet(m, set, options = {}) {
  const rep = options.repeat || [1, 1];
  for (const t of [set.map, set.normalMap, set.orm]) if (t) t.repeat.set(rep[0], rep[1]);
  if (set.map) { m.map = set.map; m.color.set(0xffffff); }
  if (set.normalMap) m.normalMap = set.normalMap;
  if (set.orm) { m.aoMap = set.orm; m.roughnessMap = set.orm; m.metalnessMap = set.orm; m.roughness = 1; m.metalness = 1; }
  if (options.vertexTint === false) m.vertexColors = false;
  m.needsUpdate = true;
}
