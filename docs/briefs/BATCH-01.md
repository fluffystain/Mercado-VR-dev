# El Mercado: production brief, batch 1

For ChatGPT. Five image assets for the Mexican marketplace pilot, in priority order. Each one goes straight into a slot that is already wired in the game, so it appears as soon as it passes the pipeline checks.

## Rules for all five

| Rule | Requirement |
| --- | --- |
| File | PNG, 8-bit RGB, no transparency, sRGB colour |
| Size | Exactly 2048 × 2048. If the generator's square output is smaller, enlarge it with an AI upscaler (Real-ESRGAN, Upscayl or Topaz) to 2048. Never deliver odd sizes, and never use a plain resize |
| Tiling | Seamless on both axes. Check by offsetting the image by half its width and height: no visible cross |
| View | Orthographic, straight on, no perspective, no vignette |
| Lighting | Flat and even: no sun direction, no cast shadows, no highlights, no baked ambient occlusion |
| Content | The material only: no objects, people, text, logos, watermark, frame or border |
| Maps | Colour (albedo) only. The pipeline makes the normal and ORM maps |
| Style | Cinematic stylised realism: real materials and proportions, gently simplified detail, warm graded colour. Not cartoon |
| Names | Exactly as given below. A revision is `_v2`, `_v3`; never overwrite an earlier version |
| Note | With each file, one line: ID, tool and model used, date, and "Generated for this project" as the licence |

The pipeline checks each file automatically: size, power of two, seamless edges, even lighting, clipping, transparency and naming. Colour variants also get a surface-match check against MX-02.

## 1. MX-01 Basalt cobble plaza

**Why first:** the plaza floor fills more of the screen than anything else, in every view.

| | |
| --- | --- |
| File | `mx_cobble_basalt_source_v1.png` |
| Folder | `art-src/packs/mercado/textures/` |
| Scale | One tile covers 2.5 × 2.5 m of ground: stones 12–22 cm across, about 14–18 stones across the image |
| Colour | Dark grey-brown basalt with about one paler grey cantera stone in six. Average around `#6e6a62`, joints around `#9a8f7c`. No stone darker than sRGB 45 |
| Avoid | Wet look or reflections, leaves or litter, a grid of identical stones, long cracks parallel to the edges |
| In game | Plaza and alley floors. Pre-coloured: the floor has no game tint |

```
Seamless tileable texture, orthographic top-down, flat even lighting, no shadows, no highlights, no perspective, no text, photographic detail, Mexican colonial plaza paving of rounded dark grey-brown basalt cobblestones with occasional paler grey cantera stones, each stone 12 to 22 centimetres across, set in sandy ochre-grey mortar joints, dry and dusty, some stones worn smooth, a few tiny weeds in the joints, irregular natural layout with no repeating grid, square 1:1, cinematic stylised realism: realistic materials and light, slightly simplified shapes and surface detail, clean readable silhouettes, gently heightened colour separation, no photographic noise
```

A CC0 scanned cobble texture is preferred if a good match exists. In that case, record its source and licence instead of using this prompt.

## 2. MX-03 Green cantera stone

**Why:** stone dressings (cornices, sills, columns and the church front) are used 33 times in the marketplace and frame every facade.

| | |
| --- | --- |
| File | `mx_cantera_stone_source_v1.png` |
| Folder | `art-src/packs/mercado/textures/` |
| Scale | One tile covers 3 × 3 m: six courses of three blocks, each block 1.0 × 0.5 m, in running bond (each course offset by half a block). Joints 6–8 mm of pale lime mortar, lining up across the tile edges |
| Colour | Oaxaca green cantera: soft grey-green averaging about `#9fa38c`, with subtle variation between blocks |
| Avoid | Deep pits and large chips, blankets of moss, a darker band along any edge |
| In game | Pre-coloured. The game's cream colours only shade it lighter or darker; they never change its hue |

```
Seamless tileable texture, orthographic front view, flat even lighting, no shadows, no highlights, no perspective, no text, photographic detail, dressed ashlar wall of Oaxaca green cantera volcanic stone, six courses of rectangular blocks in running bond, each block twice as wide as it is tall, thin pale lime mortar joints, soft grey-green stone with subtle block-to-block variation, fine chisel tooling marks, slightly softened weathered edges, faint lichen on a few blocks, square 1:1, cinematic stylised realism: realistic materials and light, slightly simplified shapes and surface detail, clean readable silhouettes, gently heightened colour separation, no photographic noise
```

## 3. MX-02-OC Golden ochre plaster (palette colour)

**Why:** ochre is the most common wall colour in the marketplace, and the church uses it until its hero material arrives.

**Method: an edit, not a new wall.** Attach `mx_plaster_limewash_source_v1.png` (MX-02) and repaint it. Every crack, trowel mark and flaked patch must stay in place, so the variant can share MX-02's normal and ORM maps. If the surface drifts too far, the pipeline processes it as an independent material with its own maps. That still works, but it costs more memory.

| | |
| --- | --- |
| File | `mx_plaster_limewash_ochre_source_v1.png` |
| Folder | `art-src/packs/mercado/textures/` |
| Size | 2048 × 2048: upscale the edit with the same upscaler for every palette colour |
| Colour | Sun-faded golden ochre averaging about `#d6a458`, chalky where the limewash is thin. Flaked patches show older pale limewash |
| In game | Every ochre and yellow building, and the church |

```
Edit the attached image. Keep the wall exactly the same: every crack, trowel mark, flaked patch and stain in the same place and shape, the same framing, the same flat even lighting with no shadows, and still seamlessly tileable. Change only the paint: repaint the limewash a sun-faded golden ochre (yellow earth pigment), slightly uneven and chalky where the limewash is thinner; where paint has flaked away, show older pale limewash beneath. No text, no objects, square 1:1. Cinematic stylised realism: realistic materials and light, slightly simplified surface detail, gently heightened colour separation, no photographic noise.
```

## 4. MX-02-TQ Faded turquoise plaster (palette colour)

**Why:** turquoise is the colour that the pipeline derives least convincingly from the pink, so the provisional version looks least authentic.

| | |
| --- | --- |
| File | `mx_plaster_limewash_turquoise_source_v1.png` |
| Folder | `art-src/packs/mercado/textures/` |
| Method | An edit of MX-02, as for ochre |
| Colour | Faded copper blue-green averaging about `#76ada5`, bleached to pale aqua in places. Flaked patches show white limewash, not ochre |
| In game | Teal and sea-green buildings |

```
Edit the attached image. Keep the wall exactly the same: every crack, trowel mark, flaked patch and stain in the same place and shape, the same framing, the same flat even lighting with no shadows, and still seamlessly tileable. Change only the paint: repaint the limewash a faded turquoise (copper blue-green pigment), sun-bleached towards pale aqua in patches; where paint has flaked away, show white limewash beneath. No text, no objects, square 1:1. Cinematic stylised realism: realistic materials and light, slightly simplified surface detail, gently heightened colour separation, no photographic noise.
```

## 5. SH-03 Tarp canvas (neutral, tintable)

**Why:** tarps cover most market stalls, and the same texture serves all five locations.

| | |
| --- | --- |
| File | `sh_tarp_canvas_source_v1.png` |
| Folder | `art-src/shared/textures/` |
| Size | Deliver 2048 × 2048; the pipeline reduces it to the manifest's 1024 for a sharper result |
| Scale | One tile covers 1 × 1 m: woven strips about 3 mm wide, roughly 330 across the image |
| Colour | Neutral off-white, close to grey, with less than 6% saturation, averaging about `#e2e0db`. Light variation only: the game colours each stall's tarp (blue, pink, orange, green, yellow or purple) |
| Avoid | Grommets, hems, seams, printing, strong creases or shadows |

```
Seamless tileable texture, orthographic top-down, flat even lighting, no shadows, no highlights, no perspective, no text, photographic detail, close-up of woven polyethylene market tarpaulin fabric, flat-woven strips about 3 millimetres wide in a tight even weave, a few soft creases, faint dust, neutral off-white almost grey with no colour cast so it can be tinted in the game, no grommets, no hems, no seams, no printing, square 1:1, cinematic stylised realism: realistic materials and light, slightly simplified shapes and surface detail, clean readable silhouettes, gently heightened colour separation, no photographic noise
```

## After these five

* **Next palette edits:** MX-02-TC weathered terracotta (`mx_plaster_limewash_terracotta_source_v1.png`), MX-02-LS warm limestone (`…_limestone_…`) and MX-02-LW neutral limewash (`…_limewash_…`), using the same edit method.
* **Optional, but it improves seven materials at once:** an AI-upscaled 2048 version of the same pink MX-02 image, named `mx_plaster_limewash_source_v2.png`. Version 1 is kept.
* **Skies (MX-14, SH-31, SH-32):** these must be genuine HDR images from a CC0 library such as Poly Haven, not image generation.
* **Signs and goods (MX-10, MX-11):** they come in the next batch, once the sign and goods atlas seams are built.
