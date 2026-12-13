# El Mercado: development repository

This is the development home of the El Mercado graphics overhaul. **It is separate from the live game**
([fluffystain/Mercado-VR](https://github.com/fluffystain/Mercado-VR)), which nothing here changes.

| What | Where |
| --- | --- |
| Game (dev build, same gameplay as live v6) | `index.html` → `src/boot.js` |
| Asset preview (inspect textures and models under the game's lighting and weather) | `preview/index.html` |
| Asset manifest (149 assets, prompts, sizes, budgets) | `public/assets/manifest.json`, `docs/asset-manifest.csv` |
| Source artwork as delivered | `art-src/` |
| Art direction references (not shipped in the game) | `art-direction/` |
| Texture pipeline | `tools/textures/` (see `docs/ASSET_PIPELINE.md`) |
| Architecture | `docs/ARCHITECTURE.md` |
| Phase 0 and 1 report | `docs/PHASE0-1_REPORT.md` |
| Phase 2 report (Mexican pilot) | `docs/PHASE2_REPORT.md` |
| Production briefs for ChatGPT | `docs/briefs/` |
| Poly Haven sourcing (CC0 materials, HDRIs, models) | `docs/POLYHAVEN.md`, `tools/polyhaven/`, `sourcing/polyhaven/` |

## Run locally
Any static server from the repo root, for example `python3 -m http.server 8000`, then open
`http://localhost:8000/` (game) or `http://localhost:8000/preview/` (asset preview).
Pick a location with `#mercado`, `#suburb`, `#city`, `#woods` or `#town`.

## Comparing looks in the marketplace (Phase 2)
Same geometry, same lighting, switched live:
* desktop: press **L** to cycle `palette` → `original` (MX-02 pink) → `neutral` (tinted) → `procedural`
* any device: open `index.html?look=original#mercado` (or `palette`, `neutral`, `procedural`)
* phone: add `?compare` for an on-screen **Look** button
* asset preview: `preview/?compare&a=original&b=neutral` puts two walls side by side
* bespoke against Poly Haven: `?src=bespoke` / `?src=polyhaven`; HDRI lighting off: `?env=procedural`
* Poly Haven candidates: `preview/?ph=MX-01`

## Tests
Python 3 + Playwright + Chrome. three.js is mocked, so no GPU or network is needed.
```
TARGET=live python3 tests/test_parity.py   # writes the reference layouts
TARGET=dev  python3 tests/test_parity.py   # dev must match live exactly
TARGET=dev  python3 tests/test_runs.py      # and test_layout, test_winflow, test_xr, test_weather
python3 tests/test_assets.py                # asset slots replace visuals only
python3 tests/test_preview.py               # asset preview smoke test and comparison
python3 tests/test_hybrid.py                # hybrid materials: variants, looks, tiers, no double tint
node tests/test_resolver.mjs                # which game colours become which regional colour
python3 tests/test_sources.py               # Poly Haven alternates and HDRI environment seams
python3 tests/test_polyhaven.py             # Poly Haven pipeline against a fake API (no network)
```
