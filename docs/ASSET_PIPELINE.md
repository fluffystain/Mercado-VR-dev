# Asset pipeline

How an asset goes from a prompt in the manifest to the game. The brief for whoever produces the
artwork (ChatGPT or a person) is the section **Delivery rules**.

## Flow
1. **Produce** the asset from its manifest ID (`docs/asset-manifest.csv`, column `prompt`).
2. **Deliver** the source file into `art-src/packs/<pack>/<textures|models|…>/` named
   `<manifest stem>_source_v<N>.<ext>`, for example `mx_plaster_limewash_source_v1.png`.
3. **Process** textures: add a recipe `art-src/…/<stem>.recipe.json` and run
   `python3 tools/textures/build_all.py`. This writes the albedo, normal, ORM (and optional neutral albedo)
   into `public/assets/packs/<pack>/textures/`, plus a contact sheet and report in `review/`.
4. **Inspect** in the asset preview (`/preview/?id=MX-02`) under every location look and weather state.
   Copy the validation result into the asset register.
5. **Compress**: GitHub Actions runs `tools/textures/encode_ktx2.sh` on every deploy (toktx, KTX2 with
   mipmaps). Processed PNGs and KTX2 files are build outputs and are not committed.
6. **Integrate** (Phase 2, not yet authorised): name the asset in the pack's `pack.json` `uses` map, run
   the parity and gameplay tests, then check on iPhone, Quest 3 and desktop.

## Recipes (`tools/textures/build_all.py`)
Every processed texture is rebuilt from a recipe next to its source, so outputs never need committing.

| Kind | Fields | Does |
| --- | --- | --- |
| `material` (default) | `id`, `source`, `material`, `strength` | Validates and makes albedo, normal and ORM |
| `variant` | `id`, `source`, `base` | A delivered colour variant: validates it and checks that its surface matches the base. If it matches, only the albedo is produced and the base normal and ORM are shared; if not, it gets its own maps |
| `derive` | `id`, `base`, `colour`, `chroma` | A provisional colour variant made by recolouring the base in Lab space (weathering kept). Replaced automatically when a `variant` recipe exists for the same ID |

## Colour variants and hybrid materials
* Variant IDs are the base ID plus a code: `MX-02-OC`. Their file is `<stem>_albedo_<colour>.ktx2`.
* In `pack.json` a hybrid slot lists `palette` entries with the game colours they stand for (`match`),
  a `neutral` ID for tinted surfaces, optional `hero` materials and `exclude` colours. See ARCHITECTURE.md.
* An ordinary slot with a pre-coloured texture uses `"tint": "lightness"` and a `refTint`.
* `"awaiting": true` keeps a slot wired but skipped until its artwork is delivered.

## Texture processing (`tools/textures/process_texture.py`)
| Step | What it does |
| --- | --- |
| Validation | Aspect, power of two, resolution against the manifest, alpha, seamless edges (edge vs interior difference), baked lighting (low-frequency brightness range), clipping |
| Resize | Lanczos to the manifest size (a warning is recorded when it has to upscale) |
| Seam repair | Optional (`--no-fix-seams` to skip) |
| Height | High-pass of luminance with wrap-around blur, so it tiles |
| Normal | OpenGL / glTF convention (green up), strength per material preset |
| ORM | R = ambient occlusion from the height cavities, G = roughness from the preset and micro detail, B = metalness |
| Neutral albedo | `--neutral`: desaturated, mid-grey version for materials the game tints per building |
| Review | Contact sheet (maps, 2×2 tiling, half-offset seam test) and a JSON report |

## KTX2 settings (`tools/textures/encode_ktx2.sh`)
Every map wider than 1024 px also gets a `.1k.ktx2` build, which the Low and VR tiers load first.

| Map | Encoding | Colour space | Reason |
| --- | --- | --- | --- |
| Albedo | ETC1S, quality 224, mipmaps | sRGB | Smallest files; colour tolerates ETC1S |
| ORM | ETC1S, quality 192, mipmaps | Linear | Data, low detail |
| Normal | UASTC (RDO 1.25) + zstd, mipmaps | Linear | ETC1S blocks show on normals |

## Delivery rules (brief for asset production)
**Production briefs** with exact filenames, scales, colours and prompts: `docs/briefs/` (batch 1 is the
first five Mexican assets).

**Textures (materials, facades, ground)**
* Square, **2048 × 2048** or larger, and a power of two (1024, 2048, 4096). Do not deliver odd sizes
  such as 1254; if the generator cannot output 2048, use a dedicated AI upscaler rather than leaving it
  to the pipeline.
* Seamlessly tiling on both axes. Check by offsetting by half the width and height before delivery.
* Flat, even, shadowless lighting: no sun direction, vignettes, highlights or ambient occlusion baked
  into the colour. The game lights the surface.
* Viewed straight on, no perspective, no objects or people, no text, no watermark, no frame.
* **Albedo only.** The pipeline makes the normal and ORM maps. Supply them only when they come from a
  real scan (for example a CC0 scanned material), named `_normal` (OpenGL, green up) and `_orm`.
* **Two kinds of colour** (the hybrid material system):
  * **Regional, pre-coloured**: authentic pigment and weathering (for example coral pink plaster).
    Colour variants of one material are **edits of the base image** that keep every crack and mark in
    place, so they share its normal and ORM maps.
  * **Universal, tintable**: neutral and low in saturation, for surfaces the game colours itself
    (tarps, ordinary walls). The pipeline can derive the neutral version of a regional material.
  * **Hero**: bespoke materials for landmarks, named in the brief.
* Real-world scale: state roughly how many metres one tile covers (plaster, render: 2 m; cobbles,
  paving: 1.5–2 m; bricks: 1–1.5 m).

**Decals and signs**: PNG with transparency, edges fading to fully transparent, sizes from the manifest.

**3D models**: glTF binary (`.glb`), metres, Y up, origin at the base centre, under the triangle
budget in the manifest, PBR materials with up to 2048 px textures, `LOD0` / `LOD1` nodes where the
manifest asks for LODs. Characters: rigged for Mixamo, adult proportions.

**Style**: cinematic stylised realism: real materials and proportions with gently simplified detail
and a warm, graded palette. Not cartoon, not Pixar-style faces, not toy-like proportions.

**Licences**: record the source and licence of anything not generated (CC0 texture sites, licensed
models). Every asset needs a row in the asset register before it can be integrated.

## Folder conventions
```
art-src/packs/<pack>/textures/<stem>_source_vN.png     as delivered
art-src/packs/<pack>/textures/<stem>.recipe.json       how it is processed
art-src/packs/<pack>/textures/review/                   contact sheets, reports
art-direction/<pack>/                                   boards and references (never shipped)
public/assets/packs/<pack>/textures/                    processed maps (build output)
public/assets/packs/<pack>/models/                      .glb files
```
