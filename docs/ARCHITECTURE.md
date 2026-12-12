# Architecture (Phase 0 and 1)

## Goal
Separate **assets** from **game logic** so artwork can be swapped in per location without touching
gameplay, while the game stays byte-for-byte equivalent in behaviour to the live v6.

## Layout
```
index.html            page shell and UI (unchanged markup from v6)
src/boot.js           loads packs, creates the AssetManager, then loads the game code
src/game-files.json   ordered list of the 49 game code fragments
src/core/             renderer, materials, kit builders, audio, UI ...   (*.part.js)
src/core/look.js      shared shaders, weather states, weatherLook(), makeSkyMaterial()  (ES module)
src/core/assets.js    AssetManager: manifest, KTX2/PNG/HDR/glTF loading, material and model slots
src/sim/              people, police, surveillance, CCTV, tasks, weather simulation
src/platform/         desktop, phone, VR controls and the main loop
src/packs/<pack>/     pack.json (look + asset choices), env.part.js (location data), build.part.js
public/assets/        manifest.json and the asset files, by pack
preview/              standalone asset preview
data/locations/       layout exports used as the parity reference
```

## Why fragments instead of separate modules
The live game is one script whose functions share names and rely on hoisting and top-level await.
`boot.js` joins the fragments in order and imports them as **one** module (with a source URL for
debugging), so behaviour cannot drift. Fragments can be turned into true modules one at a time later.

## Packs
| Pack | envId | Manifest prefix |
| --- | --- | --- |
| mercado | mercado | MX |
| japan | suburb | JP |
| london | city | LN |
| woodland | woods | WD |
| town | town | TN |

`pack.json` holds the location's sky, sun, fog and weather sequence (`look`), and `uses`:
```json
"uses": {
  "materials": { "plaster": "MX-02", "cobble": { "id": "MX-01", "repeat": [2, 2], "vertexTint": false } },
  "models":    { "bench": "SH-56", "stall.market": "SH-52" }
}
```
Both maps are **empty** in every pack today, so the procedural look is what ships. Filling them is Phase 2.

## Asset seams
* **Material slots.** After the game creates its materials, `__ASSETS.applyMaterialSlots(M)` puts the
  loaded albedo, normal and ORM maps onto the named material (`M.plaster`, `M.cobble`, ...).
* **Model slots.** Builders such as bench, picnic table, trees, cars, lamp posts, poles, bikes, stalls
  and CCTV cameras go through `__slot(name, ...)`. When a model is loaded for that slot, the procedural
  geometry is skipped and the model is placed instead. Obstacles, navigation, seats and random numbers
  are still produced exactly as before, so **gameplay is unchanged** (the layout checksum proves it).
* **Loading.** The game asks for `.ktx2` first and falls back to `.png` / `.webp` with the same name, so
  artwork can be tested before compression.

## Parity instrumentation (dev only)
`window.__mercadoDev` exposes a hash of every static draw, a draw count and a layout checksum (collision,
stalls, seats, exits, cameras). `tests/test_parity.py` compares these with the live game for all five
locations, plus the seeded shopping list and crowd.

## Not done here (needs network access)
* three.js stays at r160 from the jsDelivr CDN, exactly as live. The upgrade and a Vite build were
  deferred because this workspace cannot install packages; the import map is the single place to change.
