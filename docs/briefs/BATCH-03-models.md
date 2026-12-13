# Batch 3: next bespoke 3D models (Meshy image-to-3D)

Three briefs, designed for reuse: each model is one kit piece that the game places many times. Every model goes through the same intake as the fountain:
- validation against a spec
- rescaling and recentring
- three LODs
- triplanar or zone materials
- the original/remastered toggle

Lessons from the fountain (MX-08 v1) apply to all three:

1. **Proportions matter more than size.** Meshy keeps the proportions of the reference image and normalises the size, so the reference must show the object in the proportions in the table, from a viewpoint where nothing is hidden.
2. **Meshy 6 Lite exports are very dense** (the fountain was 860k triangles). That's fine, because the build decimates them, but it pushes the source file to about 20 MB. On a paid plan, set the target polycount at generation (100 to 300,000) to about 60k.
3. **Untextured models get their materials from the engine.** Stone and wood use triplanar projection; parts that need different materials are separated by zones (height or position) in the spec. The reference should therefore show clean, simple material regions.
4. **Dry, empty and plain.** The reference shows no water, no people, no signs or text, and no loose clutter fused to the object.

Common reference-image rules (all three):
- square, 1024–2048 px
- the whole object with 10% margin
- a three-quarter view from about 25–30° above
- plain light-grey background, soft even studio light, no cast shadow, no ground plane
- realistic materials, cinematic stylised realism (slightly simplified shapes, clean silhouettes, restrained colour)

Common export rules:
- glTF 2.0 GLB, +Y up, no Draco
- no cameras, lights, rigs or animations
- file at `art-src/packs/mercado/models/<name>_meshy_source_v1.glb`

---

## MX-24: Mexican market stall body (replaces the box-built market stall, SH-52 style "market")

**Why a body only:** the canvas canopy stays procedural, so it keeps its per-stall colours (SH-03 tintable canvas), the palette and the shading the remaster already gives it. The model is the timber and steel structure, the counter and the crates. One model serves all 20 market stalls; variety comes from the canopy colour, the oilcloth colour and the goods.

| Part | Dimensions (metres, from the game's stall code) |
|---|---|
| Footprint | 3.5 wide (x −1.75 to 1.75) × 2.85 deep (z −1.30 to 1.55); the customer side is +z |
| Corner posts | 4 thin steel or timber posts: front pair 2.20 m tall at z 1.55, back pair 2.55 m tall at z −1.30 (the canopy slopes down to the front) |
| Canopy rails | horizontal rails joining the post tops (front at 2.18 m, back at 2.53 m); **no canopy cloth** |
| Counter | 3.0 wide × 0.80 deep, top at **0.82–0.85 m**, front edge at z 1.10, back edge at z 0.30; four thin legs; open underneath at the back |
| Crates | two stacked wooden crates each side at the back (x ±1.35, z −0.95), each about 0.55 × 0.40 × 0.42 |
| Overall height | 2.55 m (top of the back posts) |
| Origin | ground level, centre of the footprint; +z faces the customers |

- **Gameplay is unchanged.** The counter's collision (x ±1.53, z 0.27–1.14), the crates' collision, the vendor position (z −0.42), the customer spots (z 1.9) and the sight-blocking back panel all stay in code. The model must sit inside these and leave the vendor space (z −1.0 to 0.2) clear.
- **Triangles:** LOD0 **6,000** (max 9,000), LOD1 **2,500** (max 4,000) for mobile and Quest 3, LOD2 **800** (max 1,200). There are 20 stalls in view, so the model is instanced, one draw call per LOD and material zone.
- **Materials (zones in model space):**
  - wood (SH-11 oak planks, triplanar) for the counter, crates and anything below 0.9 m
  - steel (matte painted metal) for parts thinner than about 6 cm above 0.9 m (posts and rails)
  - the counter top takes the stall's oilcloth (hule) pattern, as now
- **Reference prompt:**
  > Product-style 3D modelling reference of a single Mexican street-market stall frame, three-quarter front view from about 25 degrees above, the whole object with a 10% margin, plain light grey background, soft even studio lighting, no cast shadow, no text, no branding, no people. A simple rectangular stall 3.5 metres wide and 2.85 metres deep: four thin painted steel posts, the back pair taller (2.55 m) than the front pair (2.2 m), joined by thin horizontal rails at the top, with NO canopy cloth. A plain wooden counter 3 m long, 0.8 m deep and 0.85 m high across the front, on four thin legs, empty on top. Two small stacked wooden fruit crates at each back corner. Weathered pale timber, chipped blue-green paint on the steel. Clean simple shapes, realistic proportions, cinematic stylised realism.

---

## MX-11: market produce displays (replaces the piled goods)

**Why a kit:** one display shape (a shallow crate or basket heaped with produce) is reused for all fruit and vegetable stalls. The engine colours the produce per stall type (mangos, limes, tomatoes, avocados, chiles, oranges, onions), so one or two generations cover the whole market.

| Piece | Dimensions |
|---|---|
| A. Shallow wooden crate, heaped | 0.55 × 0.38 m; crate sides 0.14 m high; produce heaped to about 0.26 m above the base |
| B. Round woven basket, heaped | 0.45 m across, rim at 0.16 m, produce to about 0.28 m |
| Produce units | round fruit about 8–10 cm across (mango and tomato size); individual pieces clearly separated, not fused into one blob |

- **Placement:** three to five pieces per counter, on the counter top at 0.85 m. No collision; they're decoration on the counter, which already has collision.
- **Triangles per piece:** LOD0 **1,500** (max 2,500), LOD1 **600** (max 900), LOD2 **150** (a coloured box). Up to about 80 pieces are visible, all instanced.
- **Materials (zones):** the crate or basket is below the rim height (wood or wicker, triplanar). The produce is above the rim, tinted per stall type, with a slight per-piece hue variation and a glossy or matte finish per type (tomatoes and chiles glossy, avocados matte).
- **Note:** produce colour is the one place where Meshy's textured output (paid plan) would be visibly better. The engine tinting is designed so that the free untextured export works.
- **Reference prompt (one image per piece):**
  > Product-style 3D modelling reference of a single shallow wooden market crate heaped with round fruit, three-quarter view from about 30 degrees above, the whole object with a 10% margin, plain light grey background, soft even studio lighting, no cast shadow, no text, no labels. The crate is 55 cm by 38 cm with low slatted sides 14 cm high; it is heaped with about 25 round fruits the size of mangos, each piece clearly separate and rounded, forming a gentle mound. Plain unpainted timber, uniform matte fruit colour. Clean simple shapes, realistic proportions.

  For piece B, use the same prompt with: "a single round shallow woven-palm market basket, 45 cm across with a low rim, heaped with round fruit…"

---

## MX-07a: church doorway and decorative stonework (parts of the church front)

**Why parts, not the whole church:** the facade wall stays procedural, with the MX-02 ochre plaster and the hybrid palette. The carved stone is what reads as primitive today. Four kit pieces are reused across the church, the arcade and other buildings.

| Piece | Dimensions (from the current church front) |
|---|---|
| 1. Main portal surround | Opening 3.2 m wide, semicircular arch springing at 4.2 m, crown at 5.8 m. The moulded surround is 0.5 m wide (outer radius 2.1 m), with flanking half-columns or pilasters, a keystone and a simple cornice above at about 6.4 m. Overall about 4.6 wide × 6.6 high × 0.45 deep. **The opening is empty:** the wooden doors stay in the game. |
| 2. Niche with saint figure | Niche 1.0 m wide, from 2.5 m to 4.7 m high, shell-shaped head, small projecting sill; the figure about 0.9 m tall inside; 0.35 m deep |
| 3. Pilaster with capital and base | 0.64 m wide × 11.6 m tall × 0.22 m deep. A model of the base (0.6 m) and capital (0.6 m) only; the shaft stays procedural, so one piece fits any height. |
| 4. Cornice segment | 2.0 m long, 0.5 m tall, 0.35 m projection; repeats seamlessly end to end |

- **Origin:** each piece at the centre of its back face (the wall plane), at ground level for 1 and at the bottom for 2–4, with +z facing out from the wall.
- **Collision:** none new. The facade's collision stays, and the pieces project at most 0.45 m from the wall, inside the existing church obstacle.
- **Triangles:** portal LOD0 **8,000** (max 12,000) / LOD1 3,000 / LOD2 800; niche 3,000 / 1,200 / 300; pilaster ends 1,200 / 500 / 150 each; cornice segment 1,000 / 400 / 100.
- **Materials:** carved surfaces take MX-03-P plain cantera; flat panels within 2 cm of the wall plane take MX-03 ashlar (triplanar, no UVs). The saint figure takes painted or limewashed plaster, tinted.
- **Reference prompt (portal):**
  > Architectural 3D modelling reference of a single carved stone church doorway surround, colonial Mexican baroque, straight-on front view rotated slightly to three-quarter (about 20 degrees) and 10 degrees above, the whole object with a 10% margin, plain light grey background, soft even studio lighting, no cast shadow, no wall around it, no doors, the arched opening empty and see-through, no text. A semicircular arch 3.2 m wide springing at 4.2 m, framed by a moulded stone band 0.5 m wide with a carved keystone, flanked by two engaged half-columns on plinths, topped by a simple projecting cornice. Weathered green-grey cantera stone, crisp but softened carving, restrained ornament. Clean readable silhouette, realistic proportions, cinematic stylised realism.

  Niche, pilaster ends and cornice use the same opening and closing sentences, with the dimensions from the table.

---

## Order and reuse

1. Stall body (MX-24). Highest visual return: 20 instances fill most of the view.
2. Produce crate and basket (MX-11 A, B). They sit on every counter.
3. Portal (MX-07a-1), then niche, pilaster ends and cornice.

All three reuse:
- the cantera sets (MX-03, MX-03-P)
- the oak planks (SH-11, Poly Haven candidate)
- the tintable canvas (SH-03)
- the model pipeline (`tools/models/process_model.py`): spec, validation, LODs, attribution

A spec file per piece, like `mx_fountain.spec.json`, is added when the source GLB is delivered. The dimensions above are the spec.

## MX-08 fountain v2 (optional)

The v1 model is integrated. It is a compact garden fountain (3.3 m basin at the 2.8 m height), and a low cantera plinth fills the space to the collision boundary. If you want the wide plaza basin in the original brief instead, regenerate with this reference prompt:

> Product-style 3D modelling reference: a single colonial Mexican plaza fountain, three-quarter view from about 30 degrees above, the whole object with a 10% margin, plain light grey background, soft even studio lighting, no cast shadow, completely dry, no text. A VERY WIDE, LOW octagonal stone basin, nearly twice as wide as the fountain is tall (5.1 m across, only 0.63 m high), with a moulded coping; in its centre a turned baluster column carrying a wide shallow bowl (2.1 m across, about 40% of the basin's width) at 1.6–2.0 m, a slender upper column, a small upper bowl (1.0 m across) at 2.4–2.6 m and a carved finial; overall height 2.8 m. The bowls are visibly hollow. Weathered green-grey cantera stone. Cinematic stylised realism.
