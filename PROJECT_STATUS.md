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

## Latest task: mobile visual diagnostic (stalls, produce, people, pigeons)
- Findings (from CI logs and CI renders; not from the phone): MX-24 and MX-11A/B built in the last Pages run, all LODs within budget (stall 4,620 / 2,490 / 798 tris;
  crate 1,516 / 598 / 140; basket 2,348 / 598 / 148). The CI render shows the teal stall frame and crates, so models load and materials are assigned on the full tier.
  No bug found in loading or material assignment. The mobile tier loads LOD1 + LOD2 only (same files, same materials).
- Why stalls still look simple: the model only replaces posts, rails, counter, crates; the visible mass is the flat canopy and the 3.5 x 1.95 m back panels,
  which are untextured flat colours because SH-03 (canvas) and SH-11 (planks) were never delivered, and the produce on most stall types (limes, chiles, flowers,
  pottery, bread...) is still procedural spheres. The back panels do not hide the frame (they sit behind the vendor at z -1.32).
- People/pigeons: pose code styles all 51 people when it runs (checked in a test); pigeons build the new mesh (checked). Confirm on the phone with `?diag=1`.
- Added `?diag=1` asset readout: build commit (from build.json written by the Pages build), tier, slots with asset IDs, LOD counts, materials missing (flat colour),
  fallback status, people styled n/N, pigeon mesh. Targeted tests pass (stallbody incl. readout, produce, assets, layout, runs, hybrid). Automated only.
- Next (user decision): textures for the canopy canvas SH-03 and timber SH-11, then produce models for the remaining stall types.
