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

## Latest task: overnight Mexican visual upgrade (tasks 1-5)
- Deploys of c273a48 and 8dc9940 had FAILED (Pages timeout, ~850 MB site). Fixed: source PNGs are dropped after KTX2
  encoding; Poly Haven preview candidates only publish when the workflow input `candidates` is ticked (the preview
  page's `?ph=` candidate view is empty otherwise).
- Integrated MX-25 bench, MX-26/27/28 mango, watermelon and corn crates, MX-29 animated pigeon (tools/models/
  derive_props.py). Faded canvas back sheets and canopy creases. iOS refused-audio error box fixed.
- MX-30 realistic people (user approved MIT for Microsoft Rocketbox, 2026-12-13): 18 rigged adults matched to the
  Mexican character profiles, all roles from the same pool, hats / aprons / bags / shades kept, procedural fallback
  and original look unchanged, `?people=procedural` to switch off. Loads in the background (~10 MB).
  Female police keep the procedural figure (no suitable uniform). Repeats: about 3 characters share a person.
  SwiftShader, medium, surveillance run: about 458 draw calls and 2.4M triangles (292 and 1.35M before), measured
  before the far-detail distance was tightened. Real-device frame rate NOT tested.
- Stuck start on the user's iPhone (normal Safari, loader script never ran): three.js r160 is now hosted in vendor/three
  (no jsdelivr), and the slow-start message names missing files. Cause not confirmed; a private tab had worked.
- Not done: tree pilot, contact shadows, fountain water. Draw calls about 220 -> 292 (SwiftShader, medium); crates are
  not instanced. Real devices: NOT tested.

## Previous task: Mexican market stall presentation (cloth, wood, variation)
- Remastered look only (`?gfx=original` keeps the old canopy and back boxes exactly, via the hidden alt batches): faded canvas colours (tinted toward warm grey), a rougher
  fabric material (roughness .94; the existing procedural weave stays, SH-03 is still undelivered), canopies with sag, pleats and drooping edges (3 variants per stall by position hash),
  back sheets with hanging folds (only toward the vendor, sight-blocking box and collision unchanged), awnings keep their stripes but dulled. All cloth merged into one mesh per material.
  There are no side panels in the game, so none were added. Wood (counter, legs, crates, crates of produce) richer and darker; per-stall variation in timber tone and steel paint
  (teal / dusty blue / olive-grey) by position hash. No random numbers drawn.
- Bug fixed on the way: cloth geometry had NaN vertices (pow of -1e-16) and rendered black; clamped.
- Parity regression found and fixed: the earlier people palette expansion (skins, shirts) changed the random stream through texture caches (shopping list differed from live). Skin and
  shirt palettes are back to the original; height widening and posture variation stay (parity passes again). Produce draw order restored for mangos and tomatoes.
- Tests: parity, stallbody (incl. readout), produce, assets, layout, runs, hybrid, preview, models pass locally. Software render of stall, back-panel and plaza views checked by eye (remastered). No real device.
- Deployment: pushed; Pages and Visual check run on their own.

## Recommended next task
Look at it on the phone (`?diag=1` shows build commit), then decide on canvas (SH-03) and timber (SH-11) textures and produce models for the other stall types.
