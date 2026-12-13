/* AssetManager: the one way art enters the game (shared core, Phase 1).
 *
 * - Reads public/assets/manifest.json (every asset ID, file pattern and spec).
 * - A location's pack.json says which assets it USES, by slot:
 *     "uses": {
 *       "materials": { "stucco": "MX-02", "cobble": { "id": "MX-01", "repeat": [1, 1], "vertexTint": false },
 *                      "plaster": { "id": "MX-02", "neutral": "MX-02-N", "palette": [...], "hero": {...} } },   // hybrid, see hybrid.js
 *       "models":    { "bench": "SH-56", "stall.market": "SH-52" }
 *     }
 *   Only those are downloaded (lazy loading); everything else keeps its procedural fallback.
 * - Loads PNG/JPG/WebP, KTX2 (Basis), HDR and glTF/GLB (Meshopt + KTX2) on demand.
 * - Never throws into the game: a missing or broken asset is logged and the fallback is used.
 *
 * The asset preview (preview/) uses the same class, so what passes there loads here.
 */
import * as THREE from 'three';
import { LOOK_MODES, makeResolver, patchBakeable, snapshot, restore, albedoFor, toLinear, luminance } from './hybrid.js';

const LOCAL_ADDONS = new URL('../../vendor/three/addons/', import.meta.url).href;
function addonURL(path) {
  try { if (import.meta.resolve) return import.meta.resolve('three/addons/' + path); } catch (e) { /* fall through */ }
  return LOCAL_ADDONS + path;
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
    this.tier = null;
    this.lowRes = false;              // Low and VR tiers prefer the 1K KTX2 builds
    this.hybrids = new Map();         // slot -> hybrid slot state (hybrid.js)
    this.hyb = new Map();             // game material -> resolver used by put() at build time
    this.look = null;                 // current look mode of the hybrid slots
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
  async attach(renderer, { tier = null } = {}) {
    this.renderer = renderer;
    this.tier = tier;
    this.lowRes = tier === 'low' || tier === 'vr';
    const uses = (this.pack && this.pack.uses) || {};
    const jobs = [];
    for (const [slot, spec] of Object.entries(uses.materials || {})) {
      const o = typeof spec === 'string' ? { id: spec } : spec;
      if (o.awaiting) { this.info(slot, `${o.id} awaiting delivery: procedural look kept`); continue; }
      if (o.palette) { jobs.push(this._hybridAttach(slot, o)); continue; }
      jobs.push(this._sourcedSet(o).then(set => { if (set) this.materialSets.set(slot, { set, options: o }); }));
    }
    for (const [slot, spec] of Object.entries(uses.models || {})) {
      const o = typeof spec === 'string' ? { id: spec } : spec;
      jobs.push(this._modelSlot(slot, this._slotVariant(slot, typeof o === 'string' ? { id: o } : o)));
    }
    if (uses.environment && !uses.environment.awaiting && AssetManager.param('env') !== 'procedural') jobs.push(this._envAttach(uses.environment));
    await Promise.all(jobs);
    if (jobs.length) this.info('attached', `${this.materialSets.size} material sets, ${this.models.size} models`);
    this._credits(uses).catch(() => {});
  }

  /** Original/remastered toggle (core/gfx.part.js): every asset seam goes back to the procedural look and back. */
  setRemastered(r) {
    if (this.remastered === r) return; const first = this.remastered === undefined; this.remastered = r;
    if (first && r) return;   // the remastered state is what attach/applyMaterialSlots already built
    for (const a of this._applied || []) {
      if (r) { applySet(a.m, a.set, a.options); if (a.u) a.u.hBake.value = 1; }
      else { restore(a.m, a.snap); if (a.u) a.u.hBake.value = 0; }
    }
    if (this.hybrids.size) {
      if (!r) { if (this.look !== 'procedural') this._lookRem = this.look; this.setLook('procedural'); }
      else this.setLook(this._lookRem || 'palette');
    }
    for (const f of this._modelToggles || []) f(r);
  }
  static param(name) { try { return new URLSearchParams(location.search).get(name); } catch (e) { return null; } }
  /** A material set from its preferred source. Poly Haven files carry the suffix _ph; the bespoke
   *  files keep the manifest names. ?src=bespoke or ?src=polyhaven overrides the pack for comparison.
   *  If the preferred source has no files, the other one is used. */
  async _sourcedSet(o) {
    const want = AssetManager.param('src') || (o.source === 'polyhaven' ? 'polyhaven' : 'bespoke');
    const order = want === 'polyhaven' ? ['_ph', ''] : ['', '_ph'];
    for (const sfx of order) {
      const set = await this.loadMaterialSet(o.id, sfx, { quiet: sfx !== order[order.length - 1] });
      if (set) { set.source = sfx ? 'polyhaven' : 'bespoke'; this.info(o.id, 'material from ' + set.source); return set; }
    }
    return null;
  }

  /** Credits for the assets in use: licences that ask for credit (ATTRIBUTION.json, written by the model
   *  pipeline, e.g. Meshy free-plan models under CC BY 4.0) and Poly Haven for its CC0 assets. Shown on the start menu. */
  async _credits(uses) {
    const lines = [], used = [...this.models.keys()].map(k => (uses.models[k] || {}).id || uses.models[k]);
    if (used.length && await this._exists(this.base + 'ATTRIBUTION.json')) {
      const a = await (await fetch(this.base + 'ATTRIBUTION.json')).json();
      for (const x of a.items || []) if (used.includes(x.id) && x.credit) lines.push(`${x.title}: ${x.credit}`);
    }
    const ph = [...this.materialSets.values()].some(v => v.set.source === 'polyhaven') || (uses.environment && uses.environment.source === 'polyhaven' && this.env);
    if (ph) lines.push('Textures and sky: Powered by Poly Haven (CC0)');
    this.credits = lines;
    const menu = typeof document !== 'undefined' && document.getElementById('menu');
    if (!lines.length || !menu) return;
    let el = document.getElementById('assetCredits');
    if (!el) { el = document.createElement('p'); el.id = 'assetCredits'; el.className = 'small'; el.style.opacity = '.75'; (menu.firstElementChild || menu).appendChild(el); }
    el.textContent = 'Credits: ' + lines.join(' · ');
  }

  /* ---------- environment (HDRI image-based lighting) ---------- */
  async _envAttach(spec) {
    const e = this.entry(spec.id); if (!e) { this.warn(spec.id, 'not in manifest'); return; }
    let url = this.files(e).main; if (spec.source === 'polyhaven') url = url.replace(/(\.[a-z0-9]+)$/i, '_ph$1');
    const tex = await this.loadTexture(url, false, { float: true });
    if (!tex) return;
    const k = spec.intensity || 1, d = tex.image && tex.image.data, cap = spec.clamp ?? 64;
    let env = tex;
    if (d && typeof d.length === 'number') {
      // Scale to the procedural sky's brightness and clamp the sun disc (the directional light carries the sun; an
      // unclamped disc of 100,000+ makes the pre-filtered map unstable). Then store as half float: 32-bit float
      // textures cannot be filtered linearly on iOS Safari and some GPUs (no OES_texture_float_linear), which
      // leaves the image-based light black. Half float is filterable on every WebGL2 device.
      const half = new Uint16Array(d.length), toH = THREE.DataUtils.toHalfFloat;
      for (let i = 0; i < d.length; i++) half[i] = toH((i & 3) === 3 ? 1 : Math.min(d[i] * k, cap));
      env = new THREE.DataTexture(half, tex.image.width, tex.image.height, THREE.RGBAFormat, THREE.HalfFloatType);
      env.mapping = THREE.EquirectangularReflectionMapping; env.colorSpace = THREE.LinearSRGBColorSpace;
      env.minFilter = env.magFilter = THREE.LinearFilter; env.generateMipmaps = false; env.flipY = tex.flipY; env.needsUpdate = true;
      tex.dispose();
    } else tex.needsUpdate = true;
    this.env = { spec, tex: env, pmrem: null, maxCloud: spec.maxCloud ?? 0.6 };
    this.info('environment', `${spec.id} ${spec.slug || ''} loaded (x${k}, used while cloud cover <= ${this.env.maxCloud})`);
  }
  /** The HDRI environment for the current cloud cover, or null to use the procedural sky's. */
  envFor(renderer, cloud) {
    const v = this.env; if (!v || cloud > v.maxCloud || this.remastered === false) return null;
    if (!v.pmrem) { try { const pm = new THREE.PMREMGenerator(renderer); v.pmrem = pm.fromEquirectangular(v.tex).texture; pm.dispose(); } catch (err) { this.warn('environment', err); this.env = null; return null; } }
    return v.pmrem;
  }

  /* ---------- game-facing ---------- */
  hasModelSlots() { return !!(this.pack && this.pack.uses && Object.keys(this.pack.uses.models || {}).length); }
  model(slot) { return this.models.get(slot) || null; }
  slotOptions(slot) { if (this._slotOpts && this._slotOpts[slot]) return this._slotOpts[slot];
    const o = this.pack && this.pack.uses && this.pack.uses.models && this.pack.uses.models[slot]; return typeof o === 'string' ? { id: o } : (o || null); }
  /** A slot with variants (e.g. fountain: hybrid / meshy) picks one: ?<slot>=<variant>, else its default; 'procedural' = no model. */
  _slotVariant(slot, o) {
    let r = o;
    if (o.variants) { const want = AssetManager.param(slot) || o.default || Object.keys(o.variants)[0];
      r = want === 'procedural' ? { ...o, procedural: true } : { ...o, ...(o.variants[want] || {}), variant: want }; delete r.variants; }
    (this._slotOpts = this._slotOpts || {})[slot] = r; return r;
  }
  /** Replace the maps of procedural materials (by their key in the game's M table). */
  applyMaterialSlots(M) {
    this._applied = [];
    for (const [slot, { set, options }] of this.materialSets) {
      const m = M[slot];
      if (!m) { this.warn('material slot', 'no material named ' + slot); continue; }
      const snap = snapshot(m);   // the procedural look, for the original/remastered toggle
      applySet(m, set, options);
      // a pre-coloured texture on an ordinary slot: keep only the lightness of the game's colour (no double tint)
      let u = null;
      if (options.tint === 'lightness') { u = patchBakeable(m, luminance(toLinear(options.refTint || '#ffffff')), options.minShade ?? 0.62); u.hBake.value = 1; }
      this._applied.push({ m, set, options, snap, u });
    }
    for (const h of this.hybrids.values()) this._hybridBind(h, M);
    if (this.hybrids.size) this._lookControls();
  }

  /* ---------- hybrid material slots (hybrid.js) ---------- */
  _initialLook(spec) {
    let q = null;
    try { q = new URLSearchParams(location.search).get('look'); } catch (e) { /* no location */ }
    if (LOOK_MODES.includes(q)) return q;
    const m = spec.modes || {};
    return (m.tiers && m.tiers[this.tier]) || m.default || 'palette';
  }
  /** Albedo sources of a hybrid slot: key -> manifest ID ('original' is the base asset's own albedo). */
  _albedoIds(spec) {
    const ids = { original: spec.id, neutral: spec.neutral };
    for (const v of spec.palette) ids[v.key] = v.id;
    for (const [name, hv] of Object.entries(spec.hero || {})) if (hv.id) ids['hero:' + name] = hv.id;
    return ids;
  }
  _albedoURL(id) {
    const e = this.entry(id); if (!e) { this.warn(id, 'not in manifest'); return null; }
    const f = this.files(e); return f.albedo || f.main;
  }
  /** Albedo keys a look mode needs on screen. */
  _keysFor(h, mode) {
    if (mode === 'procedural') return [];
    const keys = new Set(['neutral']);
    if (mode === 'original') keys.add('original');
    if (mode === 'palette') { h.spec.palette.forEach(v => keys.add(v.key)); for (const n of Object.keys(h.spec.hero || {})) keys.add('hero:' + n); }
    return [...keys].filter(k => h.ids[k]);
  }
  async _loadAlbedos(h, keys) {
    await Promise.all(keys.filter(k => !h.albedo.has(k)).map(async k => {
      const url = this._albedoURL(h.ids[k]); if (!url) return;
      const own = (h.spec.palette.find(v => v.key === k) || {}).ownMaps;
      const [t, n, o] = await Promise.all([this.loadTexture(url, true),
        own ? this.loadTexture(url.replace('_albedo_' + k, '_normal_' + k), false) : null,
        own ? this.loadTexture(url.replace('_albedo_' + k, '_orm_' + k), false) : null]);
      if (t) { t.userData.assetId = h.ids[k]; h.albedo.set(k, t); }
      if (n || o) h.maps.set(k, { normalMap: n || h.normalMap, orm: o || h.orm });   // a delivered variant with its own surface
    }));
  }
  async _hybridAttach(slot, spec) {
    const f = this.files(this.entry(spec.id) || { file: '' });
    const h = { slot, spec, ids: this._albedoIds(spec), albedo: new Map(), maps: new Map(), resolver: makeResolver(spec), mats: [], heroMats: {}, base: null, proc: null };
    h.mode = this._initialLook(spec);
    const [normalMap, orm] = await Promise.all([f.normal ? this.loadTexture(f.normal, false) : null, f.orm ? this.loadTexture(f.orm, false) : null]);
    h.normalMap = normalMap; h.orm = orm;
    // progressive: the neutral albedo is enough to start; regional colours load in the background
    // and replace it as soon as they arrive (normally while the start menu is still up)
    await this._loadAlbedos(h, ['neutral']);
    h.pending = this._loadAlbedos(h, this._keysFor(h, h.mode));
    this.hybrids.set(slot, h); this.look = h.mode;
    this.info('hybrid ' + slot, `${h.mode} look, ${h.albedo.size} albedos${this.lowRes ? ' (1K builds preferred)' : ''}`);
  }
  _hybridBind(h, M) {
    const base = M[h.slot];
    if (!base) { this.warn('hybrid slot', 'no material named ' + h.slot); return; }
    h.base = base; h.proc = snapshot(base);
    const minShade = h.spec.minShade ?? 0.62;
    h.mats = h.spec.palette.map((v, i) => {
      const m = base.clone(); m.name = h.slot + '@' + v.key; m.userData.hybridKey = v.key;
      patchBakeable(m, h.resolver.refLum[i], minShade); return m;
    });
    for (const [name, hv] of Object.entries(h.spec.hero || {})) {
      const m = base.clone(); m.name = h.slot + '@hero:' + name; m.userData.hybridKey = 'hero:' + name; m.userData.heroFallback = hv.fallback;
      const fi = h.spec.palette.findIndex(v => v.key === hv.fallback);
      patchBakeable(m, fi >= 0 ? h.resolver.refLum[fi] : 1, minShade); h.heroMats[name] = m;
    }
    const resolve = h.resolver.resolve, keys = h.spec.palette.map(v => v.key);
    h.counts = {};   // surfaces built per variant, for the preview stats and tests
    this.hyb.set(base, (tint, hero) => {
      const r = resolve(tint, hero), k = r === -1 ? 'tinted' : typeof r === 'string' ? r : keys[r];
      h.counts[k] = (h.counts[k] || 0) + 1;
      return r === -1 ? base : typeof r === 'string' ? h.heroMats[r.slice(5)] : h.mats[r];
    });
    this._applyLook(h, h.mode);
    h.ready = h.pending.then(() => this._applyLook(h, h.mode));
  }
  /** Resolves when every hybrid slot shows its full look (all albedos loaded). */
  get ready() { return Promise.all([...this.hybrids.values()].map(h => h.ready || h.pending)); }
  _applyLook(h, mode) {
    const avail = new Set(h.albedo.keys());
    const rep = h.spec.repeat ? { repeat: h.spec.repeat } : {};
    const put = (m, key, bakeable) => {
      if (key === null) { restore(m, h.proc); if (bakeable) m.userData.hybridUniforms.hBake.value = 0; m.userData.hybridShows = 'procedural'; return; }
      const mp = h.maps.get(key) || h;   // own normal/ORM for delivered variants, else the shared base maps
      applySet(m, { map: h.albedo.get(key) || null, normalMap: mp.normalMap, orm: mp.orm }, rep);
      if (bakeable) m.userData.hybridUniforms.hBake.value = key === 'neutral' ? 0 : 1;
      m.userData.hybridShows = key;
    };
    put(h.base, mode === 'procedural' ? null : (avail.has('neutral') ? 'neutral' : null), false);
    for (const m of h.mats) put(m, albedoFor(mode, m.userData.hybridKey, avail), true);
    for (const m of Object.values(h.heroMats)) {
      const k = m.userData.hybridKey;
      const key = mode === 'palette' && avail.has(k) ? k : albedoFor(mode, m.userData.heroFallback, avail);
      put(m, key, true);
    }
    // a slot whose neutral albedo is missing cannot tint: fall back to the procedural look for tinted surfaces
    h.mode = mode;
  }
  /** Switch the look of every hybrid slot at run time (same geometry, same lighting). */
  async setLook(mode) {
    if (!LOOK_MODES.includes(mode)) return this.look;
    for (const h of this.hybrids.values()) { await this._loadAlbedos(h, this._keysFor(h, mode)); this._applyLook(h, mode); }
    this.look = mode; this._lookToast(mode);
    return mode;
  }
  /** Materials the asset system created (hybrid colour variants, hero materials), for systems such as wetness. */
  extraMaterials() { const out = []; for (const h of this.hybrids.values()) out.push(...h.mats, ...Object.values(h.heroMats)); return out; }
  sourceState() {
    const mats = {}; for (const [slot, { set }] of this.materialSets) mats[slot] = set.source || 'bespoke';
    return { materials: mats, environment: this.env ? { id: this.env.spec.id, slug: this.env.spec.slug || null, maxCloud: this.env.maxCloud } : null };
  }
  lookState() {
    return [...this.hybrids.values()].map(h => ({ slot: h.slot, mode: h.mode, tier: this.tier, lowRes: this.lowRes, counts: h.counts || {}, albedos: [...h.albedo.keys()],
      materials: [h.base, ...h.mats, ...Object.values(h.heroMats)].filter(Boolean).map(m => {
        const id = m.map && m.map.userData && m.map.userData.assetId, u = m.userData.hybridUniforms;
        const bake = m !== h.base && u && u.hBake ? u.hBake.value : null;   // the base (tinted) material has no bake switch
        const nu = m.normalMap && m.normalMap.userData && m.normalMap.userData.url;
        return { name: m === h.base ? h.slot : m.name, shows: m.userData.hybridShows, bake: typeof bake === 'number' ? bake : null, map: typeof id === 'string' ? id : null,
          normal: typeof nu === 'string' ? nu.split('/').pop() : null };
      }) }));
  }
  _lookControls() {
    if (typeof document === 'undefined' || this._lookUI) return;
    this._lookUI = true;
    const self = this, label = { palette: 'Palette (regional colours)', original: 'Original MX-02 pink', neutral: 'Neutral + game tint', procedural: 'Procedural (live game look)' };
    this._lookLabel = label;
    globalThis.__mercadoLook = { modes: LOOK_MODES, get mode() { return self.look; }, get ready() { return self.ready; }, set: m => self.setLook(m), state: () => self.lookState() };
    const next = () => self.setLook(LOOK_MODES[(LOOK_MODES.indexOf(self.look) + 1) % LOOK_MODES.length]);
    addEventListener('keydown', e => { if (e.code === 'KeyL' && !e.repeat && !(e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName))) next(); });
    let q = null; try { q = new URLSearchParams(location.search); } catch (e) { /* none */ }
    if (q && q.has('compare')) {
      const b = document.createElement('button'); b.id = 'lookBtn';
      b.style.cssText = 'position:fixed;right:10px;top:50%;z-index:60;padding:10px 12px;border-radius:10px;border:0;background:rgba(15,16,20,.78);color:#ffc93c;font:600 13px system-ui';
      b.textContent = 'Look: ' + self.look; b.onclick = e => { e.stopPropagation(); next(); };
      document.body.appendChild(b); this._lookBtn = b;
    }
  }
  _lookToast(mode) {
    if (typeof document === 'undefined') return;
    if (this._lookBtn) this._lookBtn.textContent = 'Look: ' + mode;
    let t = document.getElementById('lookToast');
    if (!t) { t = document.createElement('div'); t.id = 'lookToast'; t.style.cssText = 'position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:60;padding:8px 14px;border-radius:10px;background:rgba(15,16,20,.82);color:#fff;font:600 14px system-ui;pointer-events:none;transition:opacity .4s'; document.body.appendChild(t); }
    t.textContent = 'Look: ' + ((this._lookLabel && this._lookLabel[mode]) || mode) + '  ·  L to switch'; t.style.opacity = 1;
    clearTimeout(this._lookT); this._lookT = setTimeout(() => { t.style.opacity = 0; }, 2500);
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
  async loadMaterialSet(id, suffix = '', { quiet = false } = {}) {
    const e = this.entry(id);
    if (!e) { this.warn(id, 'not in manifest'); return null; }
    const f = this.files(e);
    if (suffix) for (const k in f) f[k] = f[k].replace(/(\.[a-z0-9]+)$/i, suffix + '$1');
    this._quiet = quiet;
    const [map, normalMap, orm] = await Promise.all([
      f.albedo || f.main ? this.loadTexture(f.albedo || f.main, true) : null,
      f.normal ? this.loadTexture(f.normal, false) : null,
      f.orm ? this.loadTexture(f.orm, false) : null]);
    this._quiet = false;
    if (!map && !normalMap && !orm) return null;
    return { id, map, normalMap, orm };
  }
  async loadTexture(url, srgb, opts = {}) {
    if (/\.hdr$/i.test(url)) {
      for (const u of this.lowRes ? [url.replace(/\.hdr$/i, '.1k.hdr'), url] : [url]) {
        if (await this._exists(u)) return this._loadTexture(u, srgb, opts);
      }
      this.warn(url, 'no HDR file found'); return null;
    }
    // A KTX2 file that is not built yet falls back to the processed PNG (or WebP) of the same name,
    // so assets can be tried in the game before compression.
    if (/\.ktx2$/i.test(url)) {
      const tries = [url, url.replace(/\.ktx2$/i, '.png'), url.replace(/\.ktx2$/i, '.webp')];
      if (this.lowRes) tries.unshift(url.replace(/\.ktx2$/i, '.1k.ktx2'));
      for (const u of tries) {
        if (await this._exists(u)) { const t = await this._loadTexture(u, srgb); if (t) return t; }
      }
      if (!this._quiet) this.warn(url, 'no KTX2, PNG or WebP file found');
      return null;
    }
    return this._loadTexture(url, srgb);
  }
  async _exists(url) {
    try { const r = await fetch(url, { method: 'HEAD' }); return r.ok; } catch (e) { return false; }
  }
  async _loadTexture(url, srgb, opts = {}) {
    try {
      let tex;
      if (/\.ktx2$/i.test(url)) tex = await (await this._ktx2()).loadAsync(url);
      else if (/\.hdr$/i.test(url)) {
        const { RGBELoader } = await import(addonURL('loaders/RGBELoader.js'));
        const l = new RGBELoader(); if (opts.float) l.setDataType(THREE.FloatType);
        tex = await l.loadAsync(url); tex.mapping = THREE.EquirectangularReflectionMapping; tex.userData.url = url; return tex;
      }
      else tex = await new THREE.TextureLoader().loadAsync(url);
      tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
      tex.userData.url = url;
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

  /** A model slot: LOD files (<file>, _lod1, _lod2) chosen by tier, normals creased if the export has none,
   *  and an engine material (triplanar stone) for untextured models such as Meshy free-plan exports. */
  async _modelSlot(slot, o) {
    if (o.procedural) { this.info(slot, 'procedural (chosen)'); return; }
    const e = this.entry(o.id); if (!e) { this.warn(o.id, 'not in manifest'); return; }
    const url = this.files(e).main, lod = n => url.replace(/\.glb$/i, `_lod${n}.glb`);
    const want = this.lowRes ? [lod(1), lod(2)] : [url, lod(1), lod(2)];
    const got = [];
    for (const u of want) { if (await this._exists(u)) { const g = await this.loadGLTF(u); if (g) got.push(g.scene); } }
    if (!got.length) { this.info(slot, `${o.id}: no model file yet, procedural kept`); return; }
    let mat = null;
    if (o.material && o.material.type === 'triplanar') mat = await this._triplanar(o.material);
    const named = o.materials ? this._namedMaterials(o.materials) : null;   // by the GLB's material-group names (MX-24: steel, wood, countertop)
    const { toCreasedNormals } = await import(addonURL('utils/BufferGeometryUtils.js')).catch(() => ({}));
    for (const s of got) s.traverse(m => {
      if (!m.isMesh) return;
      if (!m.geometry.attributes.normal && toCreasedNormals) m.geometry = toCreasedNormals(m.geometry, Math.PI / 6);
      else if (!m.geometry.attributes.normal) m.geometry.computeVertexNormals();
      const gn = m.material && m.material.name, nm = named && named[gn];
      if (nm && o.materials[gn].variation) this._pieceTint(m.geometry, o.materials[gn].variation);
      if (nm) m.material = nm; else if (mat) m.material = mat;
      m.castShadow = m.receiveShadow = true;
    });
    if (o.trim) for (const s of got) this._trim(s, o.trim);
    let root;
    const basin = o.basin && mat ? this._latheBasin(o.basin, mat) : null;
    const plinth = o.plinth && mat ? (() => { const p = o.plinth, k = 1 / Math.cos(Math.PI / 8);
      const g = new THREE.CylinderGeometry(p.apothem * k - (p.chamfer ?? .03), p.apothem * k, p.height, 8, 1); g.translate(0, p.height / 2, 0);
      const m = new THREE.Mesh(g, mat); m.rotation.y = Math.PI / 8 + (p.rotate || 0); m.castShadow = false; m.receiveShadow = true; m.name = 'plinth'; return m; })() : null;
    if (got.length > 1) {
      root = new THREE.LOD(); root.autoUpdate = true;
      const dist = this.lowRes ? [0, o.lod2 || 32] : [0, o.lod1 || 14, o.lod2 || 32];
      got.forEach((s, i) => root.addLevel(s, dist[i] ?? 60));
    } else root = got[0];
    if (plinth || basin) { const g = new THREE.Group(); g.add(root); if (plinth) g.add(plinth); if (basin) g.add(basin); root = g; }
    root.name = 'slot:' + slot;
    this.models.set(slot, this._prepModel(root, o));
    this.info(slot, `${o.id}: ${got.length} LOD level(s)${mat ? ', triplanar ' + o.material.ashlar + '/' + (o.material.plain || o.material.ashlar) : ''}`);
  }

  /** Engine materials for the named material groups of a model: { name: { color, roughness, metalness, polygonOffset } }.
   *  polygonOffset pushes a surface back so a procedural layer on top of it (the stall's oilcloth) always wins. */
  _namedMaterials(spec) {
    const out = {};
    for (const [name, d] of Object.entries(spec)) {
      const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(d.color || 0xffffff), roughness: d.roughness ?? .8, metalness: d.metalness ?? 0, vertexColors: !!d.variation });
      if (d.polygonOffset) { m.polygonOffset = true; m.polygonOffsetFactor = d.polygonOffset; m.polygonOffsetUnits = d.polygonOffset; }
      m.name = name; out[name] = m;
    }
    return out;
  }

  /** Per-piece brightness variation as vertex colours: every connected piece (one fruit) gets its own shade, +-v. */
  _pieceTint(g, v) {
    if (g.attributes.color) return;
    const p = g.attributes.position, idx = g.index ? g.index.array : null, n = idx ? idx.length : p.count, key = new Map(), par = [];
    const id = i => { const k = Math.round(p.getX(i) * 2e3) + ',' + Math.round(p.getY(i) * 2e3) + ',' + Math.round(p.getZ(i) * 2e3); let r = key.get(k); if (r === undefined) { r = par.length; par.push(r); key.set(k, r); } return r; };
    const find = a => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a]; } return a; };
    const vid = new Int32Array(p.count); for (let i = 0; i < p.count; i++) vid[i] = id(i);
    for (let f = 0; f < n; f += 3) { const a = vid[idx ? idx[f] : f], b = vid[idx ? idx[f + 1] : f + 1], c = vid[idx ? idx[f + 2] : f + 2]; par[find(b)] = find(a); par[find(c)] = find(a); }
    const col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const r = find(vid[i]), h = Math.sin(r * 12.9898 + 4.1) * 43758.5453, u = (h - Math.floor(h)) * 2 - 1, k = 1 + u * v; col[i * 3] = col[i * 3 + 1] = col[i * 3 + 2] = k; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  }

  /** Keep only part of a model (e.g. a fountain's carved column and bowls without its basin): triangles whose
   *  centroid, in the model's root space, is inside rKeep and (near the axis, inside footR, or above yMin). */
  _trim(scene, t) {
    scene.updateMatrixWorld(true); const v = new THREE.Vector3(), c = new THREE.Vector3();
    scene.traverse(m => {
      if (!m.isMesh) return; const g = m.geometry, p = g.attributes.position, idx = g.index ? g.index.array : null, n = idx ? idx.length : p.count;
      const W = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); W[i * 3] = v.x; W[i * 3 + 1] = v.y; W[i * 3 + 2] = v.z; }
      const keep = [];
      for (let f = 0; f < n; f += 3) { c.set(0, 0, 0);
        for (let k = 0; k < 3; k++) { const i = idx ? idx[f + k] : f + k; c.x += W[i * 3]; c.y += W[i * 3 + 1]; c.z += W[i * 3 + 2]; }
        c.multiplyScalar(1 / 3); const r = Math.hypot(c.x, c.z);
        if (r < t.rKeep && (r < (t.footR ?? 0) || c.y > (t.yMin ?? -1e9))) for (let k = 0; k < 3; k++) keep.push(idx ? idx[f + k] : f + k); }
      const g2 = g.clone(); g2.setIndex(keep); m.geometry = g2;
      m.userData.trimmed = `${n / 3} -> ${keep.length / 3} triangles`;
    });
  }
  /** A moulded octagonal basin (lathe with 8 sides): profile [[apothem, y], ...] from the outer foot, over the
   *  coping, down the inside to the floor. Corners point along the axes, like the original fountain. */
  _latheBasin(b, mat) {
    const k = 1 / Math.cos(Math.PI / 8), pts = b.profile.map(([a, y]) => new THREE.Vector2(a * k, y));
    let g = new THREE.LatheGeometry(pts, 8); g = g.toNonIndexed(); g.computeVertexNormals();
    const m = new THREE.Mesh(g, mat); m.name = 'basin'; m.castShadow = m.receiveShadow = true; m.userData.flatShading = true;
    import(addonURL('utils/BufferGeometryUtils.js')).then(({ toCreasedNormals }) => { if (toCreasedNormals) m.geometry = toCreasedNormals(g, Math.PI / 5); }).catch(() => {});
    return m;
  }

  /** Triplanar stone: world-space projection, so models without UVs (untextured Meshy exports) take our
   *  tileable PBR sets at true scale. Two sets: ashlar blocks in a zone (e.g. the basin walls), plain stone elsewhere. */
  async _triplanar(spec) {
    const A = await this.loadMaterialSet(spec.ashlar); const P = spec.plain ? (await this.loadMaterialSet(spec.plain, '', { quiet: true })) || A : A;
    if (!A) { this.warn('triplanar', 'no ' + spec.ashlar + ' maps'); return null; }
    const wrap = t => { if (t) { t.wrapS = t.wrapT = THREE.RepeatWrapping; } return t; };
    [A.map, A.normalMap, A.orm, P.map, P.normalMap, P.orm].forEach(wrap);
    const z = spec.zone || {}, U = {
      tA: { value: A.map }, nA: { value: A.normalMap }, oA: { value: A.orm }, tP: { value: P.map }, nP: { value: P.normalMap }, oP: { value: P.orm },
      sA: { value: 1 / (spec.scale || 3) }, sP: { value: 1 / (spec.plainScale || spec.scale || 2) },
      zr: { value: z.rMin ?? 1.9 }, zy: { value: z.yMax ?? 0.7 }, zc: { value: new THREE.Vector2(...(z.center || [0, 0])) } };
    const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(spec.tint || 0xffffff), roughness: 1, metalness: 0 });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vTP;varying vec3 vTN;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTP=(modelMatrix*vec4(transformed,1.)).xyz;vTN=normalize(mat3(modelMatrix)*objectNormal);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform sampler2D tA;uniform sampler2D nA;uniform sampler2D oA;uniform sampler2D tP;uniform sampler2D nP;uniform sampler2D oP;
uniform float sA;uniform float sP;uniform float zr;uniform float zy;uniform vec2 zc;varying vec3 vTP;varying vec3 vTN;
vec3 tpW(vec3 N){vec3 b=pow(abs(N),vec3(4.));return b/(b.x+b.y+b.z);}
vec4 tri(sampler2D t,vec3 p,vec3 w,float s){return texture2D(t,p.zy*s)*w.x+texture2D(t,p.xz*s)*w.y+texture2D(t,p.xy*s)*w.z;}
vec3 triN(sampler2D t,vec3 p,vec3 N,vec3 w,float s){vec3 x=texture2D(t,p.zy*s).xyz*2.-1.,y=texture2D(t,p.xz*s).xyz*2.-1.,z=texture2D(t,p.xy*s).xyz*2.-1.;
 x=vec3(x.xy+N.zy,abs(x.z)*N.x);y=vec3(y.xy+N.xz,abs(y.z)*N.y);z=vec3(z.xy+N.xy,abs(z.z)*N.z);return normalize(x.zyx*w.x+y.xzy*w.y+z.xyz*w.z);}
float tZone(){return step(zr,length(vTP.xz-zc))*step(vTP.y,zy);}`)
        .replace('#include <map_fragment>', `{vec3 w=tpW(vTN);float k=tZone();diffuseColor.rgb*=mix(tri(tP,vTP,w,sP).rgb,tri(tA,vTP,w,sA).rgb,k);}`)
        .replace('#include <roughnessmap_fragment>', `float roughnessFactor=roughness;{vec3 w=tpW(vTN);float k=tZone();vec3 o=mix(tri(oP,vTP,w,sP).rgb,tri(oA,vTP,w,sA).rgb,k);roughnessFactor*=o.g;diffuseColor.rgb*=mix(1.,o.r,.7);}`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{vec3 N=normalize(vTN),w=tpW(N);float k=tZone();vec3 wn=normalize(mix(triN(nP,vTP,N,w,sP),triN(nA,vTP,N,w,sA),k));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}`);
    };
    m.customProgramCacheKey = () => 'triplanar-stone-1';
    m.userData.triplanar = spec;
    return m;
  }

  /* ---------- housekeeping ---------- */
  dispose() {
    const seen = new Set();
    const free = t => { if (t && !seen.has(t)) { seen.add(t); t.dispose(); } };
    for (const { set } of this.materialSets.values()) { free(set.map); free(set.normalMap); free(set.orm); }
    for (const h of this.hybrids.values()) { h.albedo.forEach(free); h.maps.forEach(x => { free(x.normalMap); free(x.orm); }); free(h.normalMap); free(h.orm); h.mats.forEach(m => m.dispose()); }
    this.hybrids.clear(); this.hyb.clear();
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
