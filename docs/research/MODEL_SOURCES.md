# Model sources beyond Meshy and Poly Haven (December 2026)

**The constraint that decides everything:** El Mercado is a public browser game. Every GLB it loads can be downloaded by anyone who opens the developer tools. A licence must therefore allow the model to be **served publicly as a file**, not only "used in a game".

- **CC0:** allowed.
- **CC BY:** allowed, with credit in the game. That's handled already: `public/assets/ATTRIBUTION.json` feeds the start-menu credits.
- **CC BY-SA:** flagged. It's allowed, but our modified model must carry the same licence.
- **Refused:** NonCommercial (NC), NoDerivatives (ND; LODs and decimation are derivatives), editorial licences, and store licences that forbid making the files available to end users.

| Library | Free models | Licence for free models | Fit for a public web game | Official automated access | Pipeline status |
|---|---|---|---|---|---|
| **Sketchfab** | large catalogue of downloadable models | CC0, CC BY, BY-SA, BY-NC, BY-ND (per model) | **Yes for CC0 / CC BY** (filtered by licence) | **Data API v3:** search is public with no key, with filters for licence, downloadable, animated and polygon count. The Download API needs a free account's API token. API terms: credit Sketchfab and show each model's licence. | **Integrated:** `tools/sourcing/models.py search`, `models.yml`; downloads once the `SKETCHFAB_TOKEN` secret is added |
| **vinish.dev birds** | 12 rigged and animated birds (pigeon, sparrow, crow, gull and others) | CC BY 4.0 (credit; games explicitly allowed) | **Yes** | stable direct GLB URLs, no login | **Integrated** as a registered supplier |
| **Mint (mint.gg)** | free model library (e.g. City Pigeon) | CC0 1.0 | **Yes** | direct GLB URL, no login | **Integrated** as a registered supplier |
| **Fab (Epic)** | free assets under CC BY or the Fab Standard licence | Standard: royalty-free use in projects, but no redistribution of the raw asset; CC BY on Fab is reported to be limited | Standard: **risky** (the GLB is publicly downloadable). CC BY: check each listing. | No public catalogue or download API; downloads through an Epic account | Manual review only |
| **CGTrader** | free and paid models | "Royalty Free": commercial use, but redistribution of downloaded models is prohibited | **Risky** for public GLBs | No public API for buyers | Manual only; not recommended |
| **TurboSquid** | mostly paid | Royalty-free licence: WebGL allowed only if converted to a non-standard format (glTF is standard) | **No** under the standard terms | No public API | Excluded |
| **Mixamo (Adobe)** | characters and animations | Royalty-free in games; raw files may not be redistributed as assets | **Animations: yes**, baked into our own glTF clips. Characters: stylised. | No official API (web app only) | Manual: animation clips for the NPC skeleton |
| **Smithsonian Open Access** | about 2,000+ scanned objects | CC0 | Yes (museum objects, not street furniture) | 3D API (alpha) | Not a priority |
| **BlenderKit** | 60,000+ free assets | Royalty-free or CC0 | CC0: yes. RF: check redistribution. | API exists, but tied to its add-ons | Possible later |
| **Microsoft Rocketbox** | 115 rigged realistic adults | MIT | **Yes** | GitHub repository | Recommended NPC base (see NPC_AND_MESHY.md) |
| **MakeHuman / MPFB** | parametric humans | CC0 output | **Yes** | local tool | Recommended for NPC variety |

**Avoided for style** (cartoon or low-poly, against the art direction): Kenney, Quaternius, Poly Pizza.

## Birds: can they replace the procedural pigeons?

| | vinish.dev Pigeon | Mint City Pigeon |
|---|---|---|
| Licence | CC BY 4.0 (credit "vinish.dev"), games allowed | CC0 1.0 |
| Made by | not stated | AI-generated (Mint Modeler) |
| Triangles | 46,062 | 19,914 |
| Rig and animation | full bird rig; Idle, Walk (head-bob), Peck, Call, Fly, Glide | none (static) |
| Size | about 2.2 MB GLB | 1.7 MB GLB, 3 embedded textures |
| Verdict | **Best fit.** The clips cover the game's pigeon behaviour (walk, peck, take off, fly). Needs LODs: about 4k triangles close up, about 800 beyond 10 m, plus a simple flock imposter. | Static only: it would need rigging, so it doesn't replace animated birds |

**Technical plan for the pigeon:**
- **Pipeline:** the model goes through `process_model.py` with a bird spec. Skinned meshes simplify with gltf-transform and the skeleton is kept.
- **Clips:** keep Idle, Walk, Peck, Fly and Glide, and drop Call.
- **Flock:** instanced, with up to 9 visible in the plaza. That's about 36k triangles total at LOD0 instead of today's boxes, which is acceptable on Quest 3.
- **Behaviour:** the procedural bird logic stays (positions, scatter when the player runs). Only the mesh and its animation change.

To be verified when the files are downloaded in CI: texture count and size, actual clip names, scale and orientation.

## Sources

- [Sketchfab Data API](https://sketchfab.com/developers/data-api/v3)
- [Sketchfab Download API guidelines](https://sketchfab.com/developers/download-api/guidelines)
- [Sketchfab API agreement](https://sketchfab.com/developers/terms)
- [Fab licences](https://dev.epicgames.com/documentation/fab/licenses-and-pricing-in-fab)
- [TurboSquid licence](https://www.turbosquid.com/licensing)
- [CGTrader fair-use policy](https://www.cgtrader.com/pages/subscription-fair-use-policy)
- [Mixamo FAQ](https://helpx.adobe.com/en/creative-cloud/faq/mixamo-faq.html)
- [Smithsonian 3D API](https://3d.si.edu/open-source-resources)
- [vinish.dev birds](https://vinish.dev/free-3d-models/birds)
- [Mint City Pigeon](https://mint.gg/free-3d-models/city-pigeon)
