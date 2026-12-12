const _ss = x => x * x * (3 - 2 * x), _cl = (v, a, b) => v < a ? a : v > b ? b : v, _lp = (a, b, t) => a + (b - a) * t;
/** The lighting a location gets in a weather state. Mirrors wxApply() in the game.
 *  sky: a pack's look.sky. wx: {c, r, f, w, wet, flash} (WSTATES entries supply c, r, f, w).
 *  Returns plain numbers and arrays, so any renderer can use it. */
export function weatherLook(sky, wx) {
  const c = wx.c ?? 0, r = wx.r ?? 0, f = wx.f ?? 0, wet = wx.wet ?? (r > 0 ? 0.9 : 0), flash = wx.flash ?? 0;
  const g = _ss(_cl((c - .45) / .55, 0, 1)), dark = 1 - .28 * r, mist = _cl(f / 3, 0, 1);
  const zt = [.40 * dark, .44 * dark, .5 * dark], ht = [.64 * dark, .66 * dark, .68 * dark], hk = Math.max(g, mist);
  const fk = Math.min(1, g * .8 + mist * .9), ft = [.6 * dark, .62 * dark, .64 * dark];
  return {
    cloud: Math.max(sky.cloud, c),
    zen: [0, 1, 2].map(i => _lp(sky.zen[i], zt[i], g)),
    hor: [0, 1, 2].map(i => _lp(sky.hor[i], ht[i], hk)),
    fogDensity: sky.fogD * (1 + f),
    fog: [0, 1, 2].map(i => _lp(sky.fog[i], ft[i], fk)),
    sunIntensity: sky.sunI * (1 - .87 * _ss(_cl((c - .5) / .45, 0, 1))) * (1 - .5 * mist),
    hemiIntensity: sky.hemi * (1 + .4 * g) + flash * 1.6,
    wet,
    roughness: r0 => r0 * (1 - .55 * wet) + .02 * wet,   // applied to every standard material
    darken: 1 - .22 * wet,                               // colour multiplier for wet surfaces
    puddleOpacity: _ss(_cl((wet - .15) / .7, 0, 1)) * .92,
    rain: r,
    wind: [(wx.w ?? .3) * 1.6, (wx.w ?? .3) * .5],
  };
}
/** Sky dome material exactly as the game builds it. */
export function makeSkyMaterial(THREE, sky, sunDir) {
  return new THREE.ShaderMaterial({ uniforms: { sunDir: { value: sunDir }, time: { value: 0 }, envMode: { value: 0 },
    zen: { value: new THREE.Vector3(...sky.zen) }, hor: { value: new THREE.Vector3(...sky.hor) }, gnd: { value: new THREE.Vector3(...sky.gnd) },
    cloud: { value: sky.cloud } }, vertexShader: skyVS, fragmentShader: skyFS, side: THREE.BackSide, depthWrite: false, fog: false });
}
