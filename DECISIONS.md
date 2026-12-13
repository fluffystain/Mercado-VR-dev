# DECISIONS (append only, one line each: decision, reason)

- Dev repo separate from live game; live never touched. (Safety.)
- Fragment-concat build-free architecture (`src/boot.js`). (Gameplay parity with live v6; tests prove parity.)
- Hybrid materials: bespoke ChatGPT plaster + Poly Haven where it fits; MX-01 basalt cobble default, Poly Haven
  `cobblestone_floor_001` alternate. (User-approved.)
- Original/remastered toggle keeps procedural geometry in a hidden alt root so "original" is exact. (Comparison.)
- Lighting: Kloofendal HDR default, Qwantani Noon alternate (`?sky=qwantani`); HDR stored as half-float, sun
  disc clamped. (iOS float-filter support; black-render fix.)
- Fountain MX-08: three variants, default = MESHY-ONLY (user decision 2026-12-13; hybrid and procedural remain via `?fountain=`). Hybrid was: (procedural octagonal basin at original footprint + Meshy
  carved column/bowls/finial, MX-03 on basin, MX-03-P on carvings). The Meshy-only model is 3.31 m wide at 2.8 m
  tall (spec basin 5.1 m); accepted explicitly via recipe `accept`, never silently distorted.  Meshy CC BY 4.0 credit recorded.
- Model licences: public game serves GLBs, so CC0/CC BY only; Fab/CGTrader/TurboSquid excluded. (docs/research/MODEL_SOURCES.md)
- Birds: vinish.dev Pigeon (CC BY, animated, 46k tris) is the best candidate to replace procedural birds; Mint
  City Pigeon (CC0) is static. Needs LOD/decimation before use.
- Meshy only for bespoke models not sourceable elsewhere; free plan has no API; Pro ($20/mo) needed for API. No
  spend without approval.
- NPCs: Rocketbox (MIT) / MakeHuman (CC0 output) recommended, Mixamo animations baked into own clips. (docs/research/NPC_AND_MESHY.md)
- 2026-12-13: user approved MIT-licensed Rocketbox people for the dev repo and site (tools/models/rocketbox).
- Heavy processing in CI (`pages.yml`, `visual.yml` separate so renders never block deploys).
- MX-24 stall body: ChatGPT programmatic GLB (boxes/cylinders, named groups steel/wood/countertop), no Meshy. Only the structure is replaced; canopy, oilcloth, back panel, goods, collision stay procedural so per-stall variety and gameplay are kept. Procedural crates (random colours) are replaced by the model's four fixed crates.
- MX-11A/B produce: ChatGPT programmatic GLBs, models replace the piled goods only for mangos, tomatoes, avocados, apples; fruit recoloured per stall type in engine. Prop LOD budget overrun is a warning (optimiser limits untested).
- Pigeon GLB deferred: needs skinned LOD/animation infrastructure; Mexican pigeons get a better procedural mesh instead.
