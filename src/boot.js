/* Boot loader for the El Mercado dev build.
 *
 * 1. Loads the five location pack files (src/packs/<pack>/pack.json).
 * 2. Works out which location will run (same rule as the game: #hash, then the last one played).
 * 3. Creates the AssetManager for that location's pack (it loads nothing until a pack names assets).
 * 4. Fetches the game fragments listed in src/game-files.json and runs them as ONE module.
 *    Running them as one module keeps the live game's behaviour exactly (hoisting, top-level
 *    await, shared names), while the source lives in separate files by layer.
 */
import * as LOOK from './core/look.js';
import { AssetManager } from './core/assets.js';

const BASE = new URL('../', import.meta.url);           // repository root, works on GitHub Pages sub-paths
const PACK_IDS = ['mercado', 'japan', 'london', 'woodland', 'town'];

async function getJSON(path) {
  const r = await fetch(new URL(path, BASE));
  if (!r.ok) throw new Error(path + ': HTTP ' + r.status);
  return r.json();
}

/* what the loader is waiting for, shown by index.html if start-up is slow */
const step = s => { globalThis.__bootStep = s; };

async function boot() {
  step('location files');
  const packs = {};
  await Promise.all(PACK_IDS.map(async id => { packs[id] = await getJSON(`src/packs/${id}/pack.json`); }));

  // comparison mode: the same crowd, stalls and shopping list on every load
  {
    let cmp = false; try { cmp = new URLSearchParams(location.search).has('compare'); } catch (e) { /* none */ }
    if (cmp) { let a = 0x4d455243; Math.random = function mulberry32() { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  }
  // a pack lit by an HDRI takes its sun direction from it, so shadows match the image-based light
  let envParam = null; try { envParam = new URLSearchParams(location.search).get('env'); } catch (e) { /* none */ }
  let skyParam = null; try { skyParam = new URLSearchParams(location.search).get('sky'); } catch (e) { /* none */ }
  for (const p of Object.values(packs)) {   // ?sky=<key>: an alternative HDRI from environment.alternates (e.g. qwantani)
    const env = p.uses && p.uses.environment, alt = env && env.alternates && skyParam && env.alternates[skyParam];
    if (alt) p.uses.environment = { ...env, ...alt, maxCloud: alt.maxCloud ?? env.maxCloud, sky: skyParam };
  }
  for (const p of Object.values(packs)) {
    const env = p.uses && p.uses.environment;
    if (env && env.sun && !env.awaiting && envParam !== 'procedural') { p.look.sky.sunOriginal = [...p.look.sky.sun]; p.look.sky.sun = env.sun; }
  }
  const byEnv = Object.fromEntries(Object.values(packs).map(p => [p.envId, p]));
  let envId = decodeURIComponent((location.hash || '').slice(1));
  if (!byEnv[envId]) { try { envId = localStorage.getItem('mercadoEnv') || ''; } catch (e) { envId = ''; } }
  if (!byEnv[envId]) envId = 'mercado';

  step('asset list');
  const assets = new AssetManager({ base: new URL('public/assets/', BASE).href });
  await assets.init(byEnv[envId]);

  globalThis.__LOOK = LOOK;
  globalThis.__PACKS = packs;
  globalThis.__ASSETS = assets;

  step('game files');
  const files = await getJSON('src/game-files.json');
  const parts = await Promise.all(files.map(async f => {
    const r = await fetch(new URL('src/' + f, BASE));
    if (!r.ok) throw new Error('src/' + f + ': HTTP ' + r.status);
    return `/* ===== src/${f} ===== */\n` + await r.text();
  }));
  const code = parts.join('\n') + '\n//# sourceURL=el-mercado-game.js\n';
  const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
  step('3D engine from cdn.jsdelivr.net');
  await import(url);
}

boot().catch(e => {
  console.error(e);
  const t = document.getElementById('loadTxt');
  if (t) t.textContent = 'Could not start: ' + (e && e.message || e);
});
