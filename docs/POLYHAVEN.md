# Poly Haven sourcing

CC0 materials, HDRIs and models from [Poly Haven](https://polyhaven.com), found, downloaded, processed and
integrated automatically. You approve; the pipeline does the rest. The published game never calls the
Poly Haven API: approved assets are processed into `public/assets` and hosted with the game.

## Flow
| Step | Who | How |
| --- | --- | --- |
| 1. Audit | pipeline | `ph.py audit`: every manifest entry is classed as textures, HDRIs, models or not suitable |
| 2. Shortlist | pipeline | `ph.py shortlist`: catalogue search (several queries per asset where useful), scored by search relevance, tag match and resolution; thumbnails saved |
| 3. Candidates | pipeline | `ph.py candidates`: 1K maps of the top candidates for the preview (review queue only) |
| 4. Compare | you | Asset preview, **Poly Haven candidates** panel: side by side with the bespoke asset at the same real-world scale, under every location look and weather |
| 5. Approve | you | **Approve** in the preview opens a prefilled GitHub issue; submitting it runs the approval workflow |
| 6. Lock | pipeline | `ph.py approve`: exact files, sizes, MD5 and SHA-256 recorded in `sourcing/polyhaven/approved.json` |
| 7. Materialise | pipeline | `ph.py materialise`: files fetched at the locked checksums, validated and processed (below), wired into the pack |
| 8. Register | pipeline | `sourcing/polyhaven/register.csv` and the asset register sheet |
| 9. Test | you | Play the location on iPhone, Quest 3 and desktop |

## Processing
* **Materials**: Poly Haven's colour map is validated like any other albedo. Their OpenGL normal map and
  ARM map (R = AO, G = roughness, B = metalness, the same layout as our ORM) are used as delivered, not
  regenerated. Displacement is downloaded and recorded but not used: the renderer has no parallax.
  Outputs are named `<stem>_albedo_ph`, `_normal_ph`, `_orm_ph` and compressed to KTX2 with 1K builds.
* **HDRIs**: 2K `.hdr` for Medium to Ultra, 1K for Low and VR. The pipeline finds the sun in the image and
  sets the location's sun to match, so shadows agree with the image-based light, and scales the HDRI to
  the brightness of the game's procedural sky. The HDRI lights the scene in clear and fair weather;
  cloudier weather returns to the procedural sky light. The visible sky dome stays procedural, so clouds
  and weather still animate.
* **Models**: glTF and its buffers and textures packed into one GLB.

## Keeping bespoke artwork
* MX-02 and its colour variants (pink, ochre, turquoise and the palette) are never replaced.
* An approval can be an **alternate**: processed and available with `?src=polyhaven`, while the bespoke
  asset stays the default. `?src=bespoke` shows the bespoke one wherever Poly Haven is the default.
* `?env=procedural` turns the HDRI lighting off for comparison.

## Running it
* **Actions → Poly Haven sourcing → Run workflow** (task: `pilot`, `shortlist`, `candidates`, `approve`,
  `audit-all`). Results are committed and Pages redeploys.
* **Approve** from the preview (issue titled `[Poly Haven] Approve …`, opened by the repository owner).
* Locally (with network access): `python3 tools/polyhaven/ph.py --help`.

## API terms
* Every request sends `User-Agent: Mercado-VR-AssetPipeline/1.0 (+https://github.com/fluffystain/Mercado-VR-dev)`.
* Responses are cached in `.cache/polyhaven` (metadata 12 hours, files permanently, MD5-verified) and in
  the GitHub Actions cache, so nothing is requested twice; searches are throttled below 150 a minute and
  429 responses are retried after `Retry-After`.
* Assets are CC0. The credit requirement applies to live use of the API; the preview's candidate browser
  shows live catalogue content, so it carries a "Powered by Poly Haven" credit.

## Files
| File | Contents |
| --- | --- |
| `sourcing/polyhaven/audit.json` | Class, query and reason for every manifest entry |
| `sourcing/polyhaven/shortlist.json` | Candidates per entry with scores, tags, sizes, resolutions, links |
| `sourcing/polyhaven/thumbs/` | Candidate thumbnails for the preview |
| `sourcing/polyhaven/review.json` | Entries whose candidates the Pages build downloads for review |
| `sourcing/polyhaven/approved.json` | Locked approvals (files, sizes, checksums, status) |
| `sourcing/polyhaven/register.csv` | Register rows for every candidate and approval |
| `sourcing/polyhaven/REPORT.md` | Coverage of the manifest |
| `sourcing/polyhaven/compare/` | Same-scale lit comparisons against bespoke assets |
