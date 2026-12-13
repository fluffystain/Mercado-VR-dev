# Phase 2 report: Mexican marketplace pilot (first iteration)

Date: 2026-12-13 · Live game untouched.

## Delivered
| Item | Result |
| --- | --- |
| Hybrid material system: tinted neutral, regional pre-coloured and hero materials in one slot | `src/core/hybrid.js`, wired through the AssetManager |
| No double tinting of pre-coloured materials | Shader patch: the game colour keeps only its lightness on baked surfaces. Compiled in a real WebGL compiler |
| Shared normal and ORM maps across colour variants | All six variants share MX-02's maps |
| Mexican palette (coral, ochre, terracotta, turquoise, limestone, limewash) | Coral is the original MX-02. The other five are **provisional** recolours of MX-02 until artwork arrives |
| MX-02 original pink and its neutral derivative kept | Both are in use. The neutral was re-derived without its pink cast (it would have tinted twice) |
| Neutral as a fallback, not a restriction | Low tier only. VR keeps the palette at 1K; Medium to Ultra use 2K |
| Comparison under identical lighting | In the marketplace: **L** key, `?look=`, `?compare` button. In the preview: side-by-side walls |
| Progressive loading | The game starts on the neutral albedo; regional colours swap in when loaded |
| Next five assets | `docs/briefs/BATCH-01.md` and the brief doc. Slots for MX-01, MX-03 and SH-03 are pre-wired (`awaiting`) |

## Checks
| Check | Result |
| --- | --- |
| Draw list and layout identical to the live game, all five locations (with the palette active in Mexico) | Pass |
| Gameplay suites (runs, reachability, win flow, VR controls, weather) | Pass |
| Hybrid suite (19 checks: variants, looks, tiers, 1K builds, progressive load, layout) | Pass |
| Colour mapping (26 game colours) | Pass |
| Asset preview incl. comparison | Pass |

## Surfaces per look (Mexico)
* Regional: every wall whose stucco colour is pink, ochre, orange, terracotta, teal, limestone or white, plus the trims.
* Tinted neutral: blue and green stucco, dark plinths, painted food counters.
* Hero: the church (ochre until MX-07).

## Still needed from devices
Visual comparison, frame rate and memory on iPhone, Quest 3 and desktop, using the Pages build once Pages is enabled.
