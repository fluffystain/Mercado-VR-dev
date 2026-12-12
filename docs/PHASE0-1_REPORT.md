# Phase 0 and Phase 1 report

Date: 2026-12-12 · Live game untouched (fluffystain/Mercado-VR, index.html sha1 86ca1ba9…).

## Phase 0: separate repository, modular structure, parity
| Acceptance criterion | Result |
| --- | --- |
| Separate development repository; live game not modified | Done. This repo; nothing is pushed to Mercado-VR |
| Code split into shared core, simulation, platform and five location packs | 49 fragments, 5 `pack.json` files, shared `look.js` |
| Identical world in all five locations (draw list hash, layout checksum, characters, stalls, shopping list, crowd) | **Pass**, all five, against the live v6 file |
| Gameplay and controls unchanged (runs, peek, end run, reachability, win flow, CCTV photos, VR controls and prompts, weather and umbrellas) | **Pass**, all suites on the dev build, no errors |

| Location | Draws | Draw hash | Layout checksum |
| --- | --- | --- | --- |
| Mexican marketplace | 5135 | 6696d6ca | 6bb83032 |
| Japanese shopping district | 2725 | 31ed6fa3 | 894b3626 |
| London | 3531 | 5b309fb9 | 87fa1cd2 |
| European woodland | 1722 | 687ddd33 | 8bbf2344 |
| British town | 5526 | b0353df | 239537fc |

## Phase 1: asset pipeline and seams
| Acceptance criterion | Result |
| --- | --- |
| Manifest in machine-readable form (149 assets) | `public/assets/manifest.json` |
| AssetManager: KTX2, PNG/WebP fallback, HDR, glTF with Meshopt and KTX2 | Done |
| Material slots and model slots that change visuals only | **Pass**: with test assets, draws fall from 5135 to 2751 and the layout checksum stays 6bb83032 |
| Texture processing: validation, normal, ORM, neutral albedo, review sheet | Done, `tools/textures/` |
| KTX2 compression | Script and CI step written; runs on GitHub Actions (toktx is not installable in this workspace) |
| Asset preview page with the game's lighting and weather | `preview/` (smoke test passes) |
| Asset register | Claude Sheet, 149 rows |

## Deviations
* **three.js stays at r160 from the CDN and there is no Vite build.** This workspace cannot install
  packages, so the upgrade waits for a machine with network access. The import map is the single place to change.
* **No GPU here.** Tests use a mocked three.js. Visual comparison, frame rate and device checks on iPhone,
  Quest 3 and desktop must be done on the devices, from the Pages build.

## Not yet authorised
Phase 2: naming assets in `pack.json` so they appear in the game. All `uses` maps are empty.
