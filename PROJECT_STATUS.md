# PROJECT_STATUS (rewrite the "Latest task" block at the end of every task)

## Implemented (all in main, dev repo only)
- Dev game + packs for 5 locations; parity with live v6 proven by tests; original/remastered toggle (G, `?gfx=original`).
- Hybrid materials, Poly Haven pipeline (audit/shortlist/approve/materialise, location batches), Real-ESRGAN x2 on
  cobble/cantera, Kloofendal HDR + Qwantani alternate, remastered lighting, rain/wetness/puddles/fountain FX.
- Comparison mode with fixed cameras in all 5 packs; dev panel + `?diag=1` diagnostics; HUD portrait-phone fixes.
- Fountain MX-08: Meshy model integrated with LODs (CI: 11,996 / 4,998 / 1,496 tris; 56 / 25 / 9 KB; source
  860,648 tris, 20 MB), water fitted to bowls, 3 variants, default Meshy-only (user choice). Validation notes in DECISIONS.md.
- Multi-supplier model sourcing (Sketchfab search CC0/CC BY, vinish.dev birds, Mint pigeon), review UI, approvals.

## Verification level (do not overstate)
- Automated tests: full suite passed at last full run (before the sourcing commits; sourcing only touched tools/ and preview/).
- Software-rendered (SwiftShader) checks: fountain variants, overcast sky. Sunny-sky sheets pending (Visual check run).
- Real device (iPhone / Quest 3): NOT tested. Nothing is validated there.

## Latest task: MX-11A/B produce models + small people and pigeon pass (Mexican pilot)
- MX-11A crate (2,204 tris) and MX-11B basket (2,688 tris, source above the 2,500 LOD0 max, so LOD0 is simplified to 1,500): validated as props
  (Y-up, ground origin, groups container + produce). ChatGPT programmatic geometry, not Meshy; no credit needed. Used by mangos (baskets),
  jitomates, aguacates, apples (crates): procedural piles/slabs suppressed (hidden original kept), models tile the same counter area at 0.855 m,
  'produce' material swapped per stall type (colour + gloss/matte), per-fruit shade by vertex colour. Container colours are the model's own wood/wicker
  until SH-11 / a wicker map exist. Other goods (limones, chiles, nopales, oranges...) unchanged. No random numbers drawn, layout checksum unchanged.
- People (Mexican only, `E.style==='mx'`, src/sim/npc.part.js + skinned.part.js): per-person stable posture lean, arm hang, elbow bend, stride and
  idle weight shift / head tilt (no RNG); gestures, phone, leash, umbrella, police/PI looks untouched. Skin palette 7 -> 10 tones (warmer mestizo range),
  4 new shirt colours, slightly wider height range. Software-render check only showed no crash; I did not inspect the people close up.
- Pigeons: a rigged GLB needs skinned LODs and animation infrastructure (vinish.dev Pigeon is 46k tris, 53 bones): deferred to ROADMAP #4.
  Instead the existing pigeons (Mexican only) got a better mesh: iridescent neck, pale rump, wing bars, tail band, eye, pink legs; same behaviour.
- LODs of the three props are made by CI. Their budget overrun is a warning (`lod_budget: warn`), not a build failure, because the optimiser limits are untested.
- Tests: targeted test_produce (new), test_stallbody, assets, hybrid, layout, models, polyhaven, preview, runs, sources, weather, winflow, parity passed locally;
  automated plus one software-rendered frame. No real device.
- Commits: 649aca6 (produce) and the people/pigeon commit that follows. Deployment: Pages deploy and Visual check run on push. https://github.com/fluffystain/Mercado-VR-dev/actions
- Blockers: user real-device check; stall/produce need a look in the CI sheets or preview.

## Recommended next task
Look at the new stalls, produce, people and pigeons in the preview; fix whatever looks wrong (one focused visual pass). Preview:
https://fluffystain.github.io/Mercado-VR-dev/#mercado (market lanes; `?gfx=original` or G shows the old look).
