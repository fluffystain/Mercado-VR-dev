# MX-08 Mexican plaza fountain: production brief (Meshy 6 Lite, free plan)

The first bespoke 3D model. It replaces the procedural fountain at the centre of the Mexican marketplace. Gameplay, collision and the benches stay exactly as they are.

## 1. What the model is

- **The model is dry carved stone only.** It has no water, spray or splashes: the game animates those itself (section 6).
- **It is untextured.** The engine applies our cantera stone (section 7).
- **Style:** colonial Oaxaca plaza fountain in green-grey cantera. Octagonal basin with a moulded coping, a turned baluster column, two hollow bowls and a carved finial. Weathered, softened edges; restrained, believable proportions (cinematic stylised realism).

## 2. Dimensions (metres, measured from the current game)

| Part | Value |
|---|---|
| Overall height | **2.8 m** (accepted 2.6–3.1) |
| Tiers | **3:** octagonal basin, lower bowl, upper bowl, plus a finial |
| Basin shape | Regular octagon. Corners point north, south, east and west (the church is to the north). |
| Basin, across the flats (outside of the coping) | **5.12 m** |
| Basin, across the corners | **5.54 m** |
| Basin, inside the wall | 4.28 m across the flats |
| Basin wall | 0.55 m high, 0.34 m thick |
| Coping | top at **0.63 m**, 0.46 m deep, slightly overhanging both faces |
| Central column | 1.1 m wide at the base, about 0.6 m at the waist, rising to 1.6 m |
| Lower bowl | **2.1 m** across; underside at 1.62 m, rim at 1.99 m, hollow about 0.15 m deep |
| Upper column | 0.45 m across, from 1.75 m to 2.45 m |
| Upper bowl | **1.0 m** across; underside at 2.42 m, rim at 2.66 m, hollow |
| Finial | about 0.24 m across, top at **2.78 m** |

The scale doesn't need to be exact. Meshy exports are normalised, so the pipeline rescales the model to 2.8 m. **The proportions do matter.** A model that is too wide for its height, or has a basin much smaller than 5.1 m once rescaled, fails validation.

## 3. Origin, pivot and orientation

- The origin is at the centre of the basin, at ground level (the bottom of the basin is at y = 0).
- glTF convention: **+Y up**, metres, front facing +Z. The fountain is symmetrical, so the rotation around Y is free.
- All transforms applied. One mesh, or a few meshes under one root.
- The pipeline recentres the model and drops it to the ground if it is slightly off. It can't fix a Z-up export, which fails validation.

## 4. Collision (unchanged)

- Gameplay keeps its existing collision box: **5.2 × 5.2 m, centred on the origin**.
- Benches face the fountain 5 m from its centre on all four sides, and nothing may come within 2.85 m of the centre.
- The model is visual only and never changes where players and NPCs can walk.

## 5. Triangle budgets

| Level | Used for | Target | Maximum |
|---|---|---|---|
| Source (Meshy export) | intake only | any | 300,000 |
| LOD0 | desktop, within 14 m | **12,000** | 20,000 |
| LOD1 | desktop 14–32 m; **mobile and Quest 3** within 32 m | **5,000** | 8,000 |
| LOD2 | beyond 32 m (all devices) | **1,500** | 2,500 |

The pipeline generates all three LODs from the Meshy export (meshoptimizer simplification), so one high-detail export is enough. A Meshy 6 Lite export of about 30k faces is fine.

## 6. Stone and water are separate

- **Export dry stone only:** no water surfaces, droplets or spray, so no transparent or flat water planes inside the bowls.
- The bowls and basin must be **hollow and open at the top**. The game places animated water at these levels:

| Water | Level | Size |
|---|---|---|
| Basin | 0.42 m | octagon, 2.2 m radius |
| Lower bowl | 1.9 m | radius about 0.98 m |
| Upper bowl | 2.6 m | radius about 0.45 m |
| Falling sheet | from the lower bowl rim (about 1.67 m) to the basin (0.45 m) | radius 1.02 m at the top, 1.12 m at the bottom |

- The game keeps the remastered effects (water ripples, the falling sheet, fine spray, sound). Water levels can be tuned per model if the rims sit differently.
- Spouts (optional): small carved spouts under the lower bowl rim are welcome. They must be solid stone, with no water.

## 7. Materials and UVs

- **Untextured is expected.** The free plan exports untextured models, and that's what we want.
- **UVs are not required.** The engine projects the stone in world space (triplanar mapping), so it lands at real-world scale whatever the UVs are.
- **MX-03 cantera ashlar** (blocks and mortar joints) goes on the basin walls: outside 1.95 m from the centre and below 0.7 m.
- **MX-03-P plain cantera** goes on all carved parts (column, bowls, finial, mouldings). It is the same stone with the joints removed.
- Any materials or textures in the export are ignored.

## 8. GLB export requirements

- glTF 2.0 binary (`.glb`), metres, +Y up, transforms applied.
- No Draco compression; the pipeline applies its own compression.
- No cameras, lights, animations or skins.
- Normals are welcome; they're generated if missing.
- File name: `art-src/packs/mercado/models/mx_fountain_meshy_source_v1.glb`. Use `_v2` and so on for retries, and update the recipe's `source`.

## 9. Reference image for image-to-3D (for ChatGPT)

- One image, **square, 1024–2048 px**, showing the **whole fountain** with about 10% margin on every side.
- **Three-quarter view from about 30° above**, so the hollow insides of both bowls are visible.
- **Dry:** no water, spray, reflections or wet streaks.
- Plain light-grey background, soft even studio lighting, no cast shadow on the ground, no ground texture, no people, no text.
- Proportions as in section 2: a wide, low octagonal basin (about 5 : 0.6), the lower bowl about 40% of the basin's width, the upper bowl about half the lower bowl's.
- Prompt (also in the asset manifest as MX-08):

> Product-style 3D modelling reference: a single colonial Mexican plaza fountain, three-quarter view from about 30 degrees above, the whole object with a 10% margin, plain light grey background, soft even studio lighting, no cast shadow, no water, completely dry, no text, no branding, carved cantera stone, octagonal basin 5.1 m across and 0.63 m high with a moulded coping, a turned baluster column rising from the centre carrying a wide shallow lower bowl 2.1 m across at 1.6 to 1.95 m, a slender upper column carrying a small upper bowl 1.0 m across at 2.4 to 2.6 m, a carved finial on top, overall height 2.8 m, the bowls visibly hollow and open at the top, weathered softened edges, cinematic stylised realism: realistic materials and light, slightly simplified shapes and surface detail, clean readable silhouettes

## 10. Licence

- Meshy free-plan models are **CC BY 4.0**.
- The pipeline records the credit "Model created with Meshy – CC BY 4.0 License" in `public/assets/ATTRIBUTION.json` and `docs/ATTRIBUTION.md`, and the game shows it on the start menu while the model is in use.
- If the model is regenerated on a paid plan, change `licence.type` in `mx_fountain.recipe.json`. The credit is then optional.

## 11. Intake (what happens when the GLB is committed)

1. `tools/models/process_model.py` validates the file against `mx_fountain.spec.json`: format, Y-up, proportions at spec height, footprint against the collision box and benches, and triangle count. It then writes `review/<file>_model_report.json`.
2. It rescales to 2.8 m, recentres, and runs weld, dedup and prune; then simplifies to LOD0, LOD1 and LOD2 and applies Meshopt compression (gltf-transform, in the Pages build). The results go to `public/assets/packs/mercado/models/mx_fountain{,_lod1,_lod2}.glb`.
3. In the game:
   - The model replaces the procedural stone, with LODs chosen by distance and device tier.
   - It gets triplanar MX-03 / MX-03-P.
   - Water, spray, sound and collision are unchanged.
   - The original-versus-remastered toggle (G) switches back to the procedural fountain exactly.
4. To check locally: `python3 tools/models/process_model.py art-src/packs/mercado/models/mx_fountain.recipe.json --no-optimise`.
