// Colour mapping of the hybrid plaster in the Mexican marketplace (node tests/test_resolver.mjs).
// Every game colour that the marketplace uses with M.plaster must land where the art direction says.
import { makeResolver } from '../src/core/hybrid.js';
import fs from 'fs';
const spec = JSON.parse(fs.readFileSync(new URL('../src/packs/mercado/pack.json', import.meta.url))).uses.materials.plaster;
const r = makeResolver(spec), key = i => i === -1 ? 'tinted' : typeof i === 'string' ? i : spec.palette[i].key;
const expect = {
  '#d77091': 'coral', '#b84a6b': 'coral', '#d9a441': 'ochre', '#f0c75a': 'ochre', '#e2b54e': 'ochre',
  '#c9563e': 'terracotta', '#e58a3a': 'terracotta', '#3f8f8a': 'turquoise', '#8fb6a8': 'turquoise',
  '#e9d3a6': 'limestone', '#ece6d6': 'limewash', '#efe7d6': 'limewash', '#f1e9d6': 'limewash',
  '#6c90bf': 'tinted', '#a6c262': 'tinted',                                   // blue and green stucco stay tintable
  '#7a2e2a': 'tinted', '#2f4f6f': 'tinted', '#3b5e3b': 'tinted', '#6b4a2a': 'tinted', '#3d3d3d': 'tinted', '#8a1f3a': 'tinted', '#5a2f4f': 'tinted', // dark plinths
  '#c62828': 'tinted', '#1565c0': 'tinted', '#2e7d32': 'tinted',             // painted food counters
};
let bad = 0;
for (const [c, want] of Object.entries(expect)) { const got = key(r.resolve(c)); if (got !== want) { bad++; console.log('FAIL', c, 'got', got, 'want', want); } }
const hero = key(r.resolve('#e2b54e', 'church'));
if (hero !== 'hero:church') { bad++; console.log('FAIL church hero', hero); }
console.log(bad ? `resolver: ${bad} FAIL` : `resolver: ALL PASS (${Object.keys(expect).length + 1} colours)`);
process.exit(bad ? 1 : 0);
