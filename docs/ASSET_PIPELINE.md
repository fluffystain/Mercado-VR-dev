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
| Map | Encoding | Colour space | Reason |
| --- | --- | --- | --- |
| Albedo | ETC1S, quality 224, mipmaps | sRGB | Smallest files; colour tolerates ETC1S |
| ORM | ETC1S, quality 192, mipmaps | Linear | Data, low detail |
| Normal | UASTC (RDO 1.25) + zstd, mipmaps | Linear | ETC1S blocks show on normals |

## Delivery rules (brief for asset production)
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
* **Tintable materials** (plaster, paint, render, stucco, tarps, awnings, plain fabric): deliver a
  **neutral, low-saturation** version (near white or light grey with the texture's tonal variation),
  because the game colours each building itself. A coloured version may come as well, named
  `…_hero`, for single landmark buildings.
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
