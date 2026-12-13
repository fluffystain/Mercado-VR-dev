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

## Latest task: sourcing refinement + efficiency docs checkpoint
- Changed: refused third-party characters/suggestive results in model search, flagged real car brands; added
  CLAUDE.md, PROJECT_STATUS.md, ROADMAP.md, DECISIONS.md.
- Commit: 23930c5 (sourcing) + docs commit that follows it.
- Tests: tools syntax-checked; full pre-push suite not re-run for the docs/tools-only change; CI runs it on deploy.
- Deployment: Pages deploy run 49145199138 and Visual check 49145362719 in progress at last look.
  https://github.com/fluffystain/Mercado-VR-dev/actions
- Blockers: real-device check of fountain by user; optional free `SKETCHFAB_TOKEN` repo secret for Sketchfab downloads.
- Candidate lists: sourcing/models/MODELS.md (generated). Dogs/squirrels/NPC results still weak.

## Recommended next task
ROADMAP #1: next Mexican visible win (stall body MX-24 / produce MX-11; needs user-generated Meshy models per docs/briefs/BATCH-03-models.md).
Fountain preview (default now Meshy-only): https://fluffystain.github.io/Mercado-VR-dev/#mercado ; `?fountain=hybrid|procedural` for others.
