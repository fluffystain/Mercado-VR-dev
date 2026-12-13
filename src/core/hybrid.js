/* Hybrid material system (Phase 2).
 *
 * One game material slot (for example M.plaster) can be drawn three ways:
 *   - TINTED:  a neutral albedo multiplied by each building's colour (the game's vertex colour).
 *              Universal, cheap, one texture for every colour. Used for ordinary surfaces.
 *   - BAKED:   a pre-coloured regional albedo (coral pink, golden ochre ...). The building's hue is
 *              ignored so the pigment is never tinted twice; only its relative lightness is kept,
 *              so darker trims and paler walls still differ.
 *   - HERO:    a bespoke material for a named landmark (the builder marks it with __VS.hero).
 * All variants share the base material's normal and ORM maps when their surfaces match.
 *
 * How a surface is assigned: each palette variant lists the game colours it stands for ("match").
 * At build time every put() of the slot's material asks resolve(tint, hero): the nearest matching
 * colour (CIE Lab distance) picks the variant; anything further than maxDistance stays TINTED.
 *
 * Look modes (switchable at run time, identical geometry and lighting):
 *   palette    baked regional colours where they match, tinted neutral elsewhere (default)
 *   original   every matched surface uses the original MX-02 pink (for comparison)
 *   neutral    everything tinted neutral (the Low and VR default: one albedo in memory)
 *   procedural the original game's generated textures
 * This file has no game state; the AssetManager owns it. Colour maths does not need three.js.
 */
export const LOOK_MODES = ['palette', 'original', 'neutral', 'procedural'];

/* ---------- colour ---------- */
const s2l = c => c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
/** Any game colour (THREE.Color in linear space, '#rrggbb', 0xrrggbb) -> linear RGB. */
export function toLinear(c) {
  if (c && typeof c === 'object' && typeof c.r === 'number') return [c.r, c.g, c.b];
  if (typeof c === 'string' && /^#?[0-9a-f]{6}$/i.test(c)) c = parseInt(c.replace('#', ''), 16);
  if (typeof c === 'number') return [s2l((c >> 16 & 255) / 255), s2l((c >> 8 & 255) / 255), s2l((c & 255) / 255)];
  return [1, 1, 1];
}
export const luminance = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
export function toLab(rgb) {
  const [r, g, b] = rgb;
  const f = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047), y = f(0.2126 * r + 0.7152 * g + 0.0722 * b), z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
  return [116 * y - 16, 500 * (x - y), 200 * (y - z)];
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** Builds the resolver for one slot spec. Returns {resolve(tint, hero) -> index|-1|'hero:<name>', anchors}. */
export function makeResolver(spec) {
  const max = spec.maxDistance ?? 26;
  const anchors = [];
  (spec.palette || []).forEach((v, i) => (v.match || []).forEach(h => {
    const rgb = toLinear(h); anchors.push({ i, hex: h, lab: toLab(rgb), lum: luminance(rgb) });
  }));
  const refLum = (spec.palette || []).map((_, i) => Math.max(1e-3, ...anchors.filter(a => a.i === i).map(a => a.lum)));
  const minShade = spec.minShade ?? 0.62;
  const exclude = (spec.exclude || []).map(h => toLab(toLinear(h)));   // colours that always stay tinted
  const cache = new Map();
  function resolve(tint, hero) {
    if (hero && spec.hero && spec.hero[hero]) return 'hero:' + hero;
    const rgb = toLinear(tint), key = rgb.map(v => Math.round(v * 4096)).join(',');
    if (cache.has(key)) return cache.get(key);
    const lab = toLab(rgb), lum = luminance(rgb);
    let best = -1, bd = max;
    if (!exclude.some(x => dist(lab, x) < 6))
      for (const a of anchors) {
        const d = dist(lab, a.lab);
        // much darker than the colour it resembles (e.g. a dark plinth or a deep shadow trim): keep it tinted
        if (d <= bd && lum / a.lum >= 0.6) { bd = d; best = a.i; }
      }
    cache.set(key, best); return best;
  }
  return { resolve, anchors, refLum };
}

/** Patch a MeshStandardMaterial so its vertex colour can act as lightness only (uniform hBake = 1). */
export function patchBakeable(m, refLum, minShade = 0.62) {
  const u = { hBake: { value: 0 }, hRefLum: { value: refLum }, hMinShade: { value: minShade } };
  m.userData.hybridUniforms = u;
  m.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, u);
    const decl = 'uniform float hBake;\nuniform float hRefLum;\nuniform float hMinShade;\n';
    let fs = shader.fragmentShader;
    fs = fs.includes('#include <common>') ? fs.replace('#include <common>', '#include <common>\n' + decl) : decl + fs;
    shader.fragmentShader = fs.replace('#include <color_fragment>',
        '#if defined( USE_COLOR )\n' +
        ' { float hl = dot( vColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) );\n' +
        '   vec3 hs = vec3( clamp( hl / hRefLum, hMinShade, 1.0 ) );\n' +
        '   diffuseColor.rgb *= mix( vColor.rgb, hs, hBake ); }\n' +
        '#endif');
  };
  m.customProgramCacheKey = () => 'hybrid-bake-1';
  return u;
}

/** Snapshot of the procedural maps, so the 'procedural' mode can put them back. */
export function snapshot(m) {
  return { map: m.map, normalMap: m.normalMap, roughnessMap: m.roughnessMap, aoMap: m.aoMap, metalnessMap: m.metalnessMap,
    roughness: m.roughness, metalness: m.metalness, vertexColors: m.vertexColors,
    color: m.color && m.color.clone ? m.color.clone() : m.color, normalScale: m.normalScale && m.normalScale.clone ? m.normalScale.clone() : m.normalScale };
}
export function restore(m, s) {
  const { color, normalScale, ...rest } = s; Object.assign(m, rest);
  if (color && m.color && m.color.copy) m.color.copy(color);
  if (normalScale && m.normalScale && m.normalScale.copy) m.normalScale.copy(normalScale);
  m.needsUpdate = true;
}
/** Which albedo key a surface shows in a mode: 'neutral', 'original', a palette key, or null (procedural). */
export function albedoFor(mode, variantKey, available) {
  if (mode === 'procedural') return null;
  if (variantKey == null || mode === 'neutral') return 'neutral';
  if (mode === 'original') return available.has('original') ? 'original' : 'neutral';
  return available.has(variantKey) ? variantKey : 'neutral';
}
