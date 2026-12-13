# Research: realistic NPCs and animation; Meshy automation (December 2026)

Status: research only. No purchases, subscriptions or paid API calls have been made.

## 1. Realistic adult NPCs

The game needs:
- about 20–40 people in view
- realistic adults with diverse ages, body types and skin tones, in everyday clothes
- one shared skeleton, so every animation fits everyone
- crowd rendering on an iPhone and on Quest 3 (WebGL / WebXR, three.js)
- the existing behaviour cues kept: gaze, head turns, browsing, the "watching" state

The current characters are procedural; their gameplay logic (`src/sim/npc.part.js`) stays as it is.

### Character sources compared

| Source | Licence and cost | Realism and diversity | Skeleton and animation | Web/crowd fit | Verdict |
|---|---|---|---|---|---|
| **Microsoft Rocketbox** | MIT (since Nov 2020), free | 115 rigged adults, diverse in race, gender, age and occupation; realistic, slightly dated textures | One shared skeleton for all; MoveBox adds motion tools | Low-poly versions available; FBX, so convert to glTF | **Recommended base**: legal, free, realistic, built for crowds and VR research |
| **MakeHuman / MPFB (Blender)** | Exported characters are CC0; the tool is GPL/AGPL | Parametric bodies: any age, body type, proportions and skin; CC0 clothes and skins | Standard game rigs (including Mixamo-compatible) | Proxy meshes for low poly; we build our own | **Recommended for variety**: generate any number of distinct adults on one skeleton |
| **Reallusion Character Creator 5** | Perpetual about $498 (or CC 365 subscription); Standard content licence allows export to any engine; **in-game character customisation needs an Enterprise licence** | Highest realism of the practical options | Game-ready rigs, auto-rigging, ActorMIXER | Needs manual LOD and texture budgeting for web | Option for hero characters if budget allows; avoid in-game clothing swaps under the Standard licence |
| **MetaHuman (Epic)** | Since June 2025 usable in any engine; free under $1M revenue | Photoreal | Complex facial rig | Far too heavy for a web crowd without major reduction | Not suitable for an iPhone/Quest crowd |
| **Mixamo (Adobe)** | Free with an Adobe ID, royalty-free in games; raw files may not be redistributed as assets | Stock characters are limited and not very realistic | Auto-rigger and a large mocap library | Animations retarget well to a humanoid skeleton | **Use for animations**, not characters |

### Animation sources

- **Mixamo:** walk, idle, talking, gesturing, looking around, picking up, paying, sitting. Free and royalty-free for use in the game. Because the animation files themselves may not be redistributed, we ship them baked into our own compressed glTF clips, not as raw FBX downloads.
- **MoveBox for Rocketbox (Microsoft):** tools for motion capture onto the Rocketbox skeleton.
- **Meshy animation library:** over 500 presets on paid plans. Only relevant if we rig Meshy characters, which we don't recommend for NPCs.

### Recommended pipeline

1. **Base bodies.** Rocketbox adults for the first pass (realistic, licensed, diverse). Add MakeHuman/MPFB bodies to widen ages, body types and faces. Retarget everything to one 50–60-bone humanoid skeleton; Rocketbox is the obvious choice.
2. **Clothing.** Modular layers skinned to the same skeleton (huipil, rebozo, guayabera, shirt, jeans, jacket and so on, per manifest MX-17 to MX-20). Clothing is fitted in Blender and exported per outfit. Swapping happens at load, from a fixed outfit list, not in an in-game editor; this also keeps within Reallusion's licence if CC5 is ever used.
3. **Animation set** (Mixamo or MoveBox, retargeted): walk, slow walk, idle with weight shifts, browse a stall (lean and point), pick up and inspect, pay, talk (2–3 variants), gesture, look around, turn the head to watch, sit, phone. That's 12–16 clips, all in one shared animation file.
4. **Crowd rendering on iPhone and Quest 3:**
   - **Budget:** about 4–6k triangles per person at LOD0 (closest), about 1.5k at LOD1, an impostor or very simple mesh at LOD2.
   - **Textures:** one 1K–2K atlas per outfit set (KTX2).
   - **Draw calls:** batched or instanced skinned meshes.
   - **Animation:** baked to a texture with GPU playback, or skinned with a capped number of animated bones, evaluated at 30 Hz for people beyond 10 m.
   - **Physics:** none.
5. **Gameplay cues stay in code:** gaze and head-turn bones are driven procedurally on top of the clips (look-at), so the existing watching, staring and suspicion logic keeps working.

### Costs

- **£0 / $0:** Rocketbox (MIT), MakeHuman (CC0 output), Mixamo animations.
- **Optional:** Character Creator 5, about $498 perpetual, only if we decide hero characters need it.
- **Time:** about 1–2 weeks of pipeline work for the first 6–8 characters, the clip set and crowd LODs, then roughly a day per extra outfit set.

**Avoid** cartoon, Pixar-like or mannequin-like bases: Quaternius-style low-poly sets, Ready Player Me-style avatars, and Mixamo's stock robots or mannequins.

## 2. Meshy automation

**Facts (Meshy documentation):**
- **API access** needs Pro ($20/month, 1,000 credits) or a higher plan. The free plan has no API and gives 100 credits a month with CC BY 4.0 output.
- **Credits:**
  - Image-to-3D with Meshy 6, mesh only: 20 credits.
  - Image-to-3D with 2K textures: 30 credits.
  - The web app charges 10 credits for Meshy 6 Lite.
  - Remesh: 5 credits through the API; free in the web app.
  - Failed tasks are not charged.
- **Paid plans also give:**
  - private ownership (no attribution)
  - unlimited downloads
  - target polycount at generation (100 to 300,000), which avoids the 860k-triangle exports
- **MCP:** an official MIT-licensed server exists, as an npm package or a hosted server at mcp.meshy.ai. It uses the same API key and credits.

**Proposed automated workflow** (mirrors the Poly Haven pipeline; nothing runs until approved):

| Step | How | Where |
|---|---|---|
| 1. Brief | spec JSON + reference prompt per asset (as in BATCH-02 and BATCH-03) | repo |
| 2. Reference art | ChatGPT image from the prompt, committed to `art-src/.../reference/` | manual |
| 3. Generate | `tools/models/meshy.py generate <id>`: Image-to-3D, mesh only, target polycount 60k, Meshy 6; the key is held in a GitHub secret; a manually started workflow with a per-run credit cap | CI |
| 4. Retrieve | poll the task, download the GLB, store the Meshy task ID and prompt as provenance | CI |
| 5. Validate | `process_model.py`: spec, proportions, Y-up, holes, fragments, LOD budgets | CI |
| 6. Optimise | gltf-transform: weld, simplify to LOD0/1/2, meshopt | CI |
| 7. Preview | `visual-check` artifact: in-game renders from fixed cameras, original vs remastered | CI |
| 8. Approve | a "[Meshy] Approve" issue, as with Poly Haven: pick a variant, lock its checksum | CI |
| 9. Deploy | wire into the pack slot, redeploy Pages | CI |

**Cost estimate for the remaining bespoke models** (about 30 assets):
- Mexico: stall body, two produce pieces, four church kit pieces, three carts
- Shared: kiosk, bins, phone box and postbox where Poly Haven has no fit, ice-cream van, cars, bicycles
- Japan: vending machine, utility pole
- Town: bandstand, memorial, station front

The working assumption is three attempts per asset, mesh only, 20 credits each: about 30 × 3 × 20 = **1,800 credits**. With textures on about a third (30 credits each), call it **about 2,100 credits**.

| Plan | Covers | Cost |
|---|---|---|
| Pro, monthly | 1,000 credits/month: about 2–3 months of production | **about $40–60 total** |
| Studio, one month | 4,000 credits: everything in one month, with headroom | **$60** |
| Free (current) | 100 credits and 10 downloads a month, Meshy 6 Lite untextured only, CC BY 4.0 credit required, no API | $0, but about 5 models a month at best, manual only |

**Recommendation:** stay on the free plan until the fountain has been reviewed on device. If the look is approved, one Pro month ($20) is enough to wire up and test the automated pipeline on the stall and produce kit. It also removes the attribution requirement for new models, and lets us set target polycounts. **This needs your approval first.**

## Sources

- [Microsoft Rocketbox (GitHub)](https://github.com/microsoft/Microsoft-Rocketbox)
- [Microsoft Research: Rocketbox library](https://www.microsoft.com/en-us/research/?p=645864)
- [MakeHuman licence FAQ](https://static.makehumancommunity.org/oldsite/faq/can_i_sell_models_created_with_makehuman.html)
- [Mixamo FAQ (Adobe)](https://helpx.adobe.com/en/creative-cloud/faq/mixamo-faq.html)
- [Reallusion content licence](https://www.reallusion.com/license/content.html)
- [MetaHuman licence](https://www.metahuman.com/en-US/license)
- [Meshy API pricing](https://docs.meshy.ai/api/pricing)
- [Meshy plans](https://meshy.ai/pricing)
- [Meshy MCP server](https://docs.meshy.ai/api/ai)
