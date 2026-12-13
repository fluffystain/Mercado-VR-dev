# CLAUDE.md: permanent instructions (read this first, then PROJECT_STATUS.md)

El Mercado: three.js r160 WebGL/WebXR game, five locations (mercado, london, woodland, japan, town). This repo
(`fluffystain/Mercado-VR-dev`, Pages: https://fluffystain.github.io/Mercado-VR-dev/) is the graphics-overhaul dev
home. Goal: "cinematic stylised realism, not simply higher-resolution textures applied to primitive geometry".
Other docs: README.md (layout, run, tests), docs/ARCHITECTURE.md, docs/ASSET_PIPELINE.md, docs/POLYHAVEN.md,
docs/research/MODEL_SOURCES.md. Do not duplicate them here.

## Hard rules
- NEVER modify `fluffystain/Mercado-VR` (live game). Preserve gameplay, controls, collision, sound.
- No live third-party API dependency in the shipped game; approved assets are hosted with it.
- No purchases, paid APIs, subscriptions or paywall bypass without the user's explicit approval (Meshy included).
- Licences: CC0 / CC BY only (credit via ATTRIBUTION.json). Refuse NC/ND/editorial/store licences; CC BY-SA flagged.
  Exception approved by the user (2026-12-13): MIT for Microsoft Rocketbox people, shipped with its licence notice.
- Poly Haven: User-Agent `Mercado-VR-AssetPipeline/1.0 (+https://github.com/fluffystain/Mercado-VR-dev)`, cached.
- Keep bespoke MX-01 basalt cobbles default and bespoke plaster; hybrid material architecture stays.
- Never claim real-device (iPhone / Quest 3) performance is validated. Label results as: automated test /
  software-rendered check (SwiftShader) / real device (user only).

## Working practices
- Do only the requested task. Extra ideas go in ROADMAP.md, not into the work. Never auto-start the next task.
- Complex change: short plan first. Soft target 20-30 min per task; at a safe checkpoint, report the blocker.
- Read only relevant files. No repeated whole-repo or whole-manifest audits. Minimal narration, short reports.
- Priority: finish the Mexican marketplace pilot before upgrading the other four environments; visible game
  improvements over infrastructure.
- Run targeted tests locally; the full suite is the CI release gate (pages.yml). Heavy work (gltf-transform,
  KTX2, LODs, visual renders, sourcing) runs in GitHub Actions. Push, give the workflow link, do NOT poll; look
  at results only when the user asks or the next task needs them.
- Assets are processed incrementally: content hash + recipe version decide what rebuilds (see ROADMAP item 3).
- End of every task: update PROJECT_STATUS.md (changed, commit, tests, deployment, blockers, next task).

## Sandbox facts
- Network is limited: no Poly Haven, Sketchfab, Pages site or Actions blob storage; no package installs.
  Use `gh api` REST (GraphQL blocked). Dispatch workflows:
  `gh api -X POST repos/fluffystain/Mercado-VR-dev/actions/workflows/<file>/dispatches -f ref=main -f 'inputs[k]=v'`.
- CI results come back via branches: `visual-review` (render sheets), `built-files` (via fetch-built.yml).
- Local renders: `tests/render.py` (SwiftShader), real three.js at /home/claude/mrdoob/three.js.

## Test commands
README.md "Tests". Pre-push set: test_assets, test_hybrid, test_layout, test_models, test_parity (TARGET=dev),
test_polyhaven, test_preview, test_runs, test_sources, test_weather, test_winflow, test_xr, test_resolver.mjs.

## Key code map
src/boot.js + src/game-files.json (fragment concat) · src/core/{assets.js,hybrid.js,look.js,gfx.part.js,
devpanel.part.js,compare.part.js,batching.part.js,effects/} · src/packs/<pack>/pack.json (pack->env: mercado,
japan->suburb, london->city, woodland->woods, town->town) · tools/{textures,models,polyhaven,sourcing} ·
sourcing/{polyhaven,models} · preview/batches.html (approval UI; approvals are GitHub issues).
URL switches: `?gfx=original`, `?compare&cam=&wx=&sky=`, `?fountain=hybrid|meshy|procedural`, `?diag=1`, G key.
