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

## Latest task: MX-24 market stall body integrated (ChatGPT programmatic GLB, not Meshy)
- Changed: model validated (4,620 tris, 3.5 x 2.552 x 2.85 m, Y-up, game-coordinate origin kept, 0 open edges, 57 separate
  parts by design, 188 non-manifold edges where parts touch: warnings only, no defects). Spec/recipe/manifest entry MX-24; pipeline
  gained prop validation (`keep_origin`, no rescale, named-material check, per-LOD simplify error); engine maps the GLB's named groups
  (steel, wood, countertop) to engine materials (`pack.json uses.models.stallbody.materials`); `stall()` in market style suppresses only
  posts, rails, counter board, legs and crates (kept hidden for the original look). Canopy, oilcloth, back panel, goods, collision, NPC
  spots and RNG order untouched. Provenance: ChatGPT programmatic geometry, no third-party licence, no credit needed.
- LODs (6k / 2.5k / 0.8k targets, max 9k / 4k / 1.2k) are made by CI (gltf-transform); numbers appear in the Pages build log and
  `art-src/.../review/mx_stall_body_source_v1_model_report.json` after CI. A LOD over budget fails the build.
- Tests: targeted test_stallbody (new) + full local suite passed (assets, hybrid, layout, models, parity, polyhaven, preview, runs,
  sources, weather, winflow, xr, resolver). Automated tests only; no render of the stall yet; no real device.
- Known: each stall body is a separate clone (about 3 draws x 22 market stalls), not GPU-instanced; wood uses the model colour until SH-11
  oak planks exist. Original/remastered toggle restores the procedural stall exactly.
- Deployment: pushed to main; Pages deploy and the Visual check run on their own. https://github.com/fluffystain/Mercado-VR-dev/actions
- Blockers: user real-device check; fountain was closed earlier (Meshy-only default).

## Recommended next task
Look at the stall in the visual-review sheets / preview, then MX-11 produce displays (needs the user's model, brief in docs/briefs/BATCH-03-models.md).
Preview: https://fluffystain.github.io/Mercado-VR-dev/#mercado (stalls along the market lanes; `?gfx=original` shows the old stalls, G key toggles).
