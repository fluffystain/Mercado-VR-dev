# ROADMAP (prioritised; only the top item is ever "next")

Phase rule: finish the Mexican marketplace pilot before upgrading other environments.

1. **Mexican pilot next visible win** (fountain MX-08 closed: Meshy-only default). Candidate: stall body MX-24 / produce MX-11.
2. Mexican pilot visible wins, in order: (MX-24 stall body done) produce display MX-11 (briefs in
   docs/briefs/BATCH-03-models.md; user generates in Meshy/ChatGPT), church portal MX-07a, approve Poly Haven
   Mexican batch (preview/batches.html), tune sunny lighting/skin tones/wet cobbles on real devices.
3. Incremental asset cache: hash(inputs)+recipe version -> skip unchanged in `build_all.py`, `process_model.py`,
   HDR step, CI cache. (Verify what exists first; implement only if missing.)
4. Birds (pilot pigeon still procedural; better mesh only): add skinned-model LOD handling in `process_model.py`, flock instancing, replace procedural birds (Mexican
   first). Needs user to add free `SKETCHFAB_TOKEN` secret only if Sketchfab models are wanted.
5. Sourcing refinement (dogs, squirrels, adult NPCs, vehicles, street furniture): extend queries, review in
   preview/batches.html.
6. NPC integration (Rocketbox/MakeHuman + Mixamo clips).
7. Fountain extras: normal-map bake from the 860k-tri source; silhouette check on LODs.
8. Other four environments: Poly Haven location batches, bespoke models, per-location lighting.
9. Meshy API client, dry-run only until user approves Pro plan.
10. Real-device validation pass (user-performed).

11. Stall bodies: GPU-instance or merge the 22 clones (draw calls); SH-11 oak planks on the wood group; extend to other packs' market stalls only after the pilot is approved.
12. People: real rigged adult NPC meshes (Rocketbox/MakeHuman) are the proper fix for mannequin look; the current pass is only posture/palette variation.

- Seen in play, not yet upgraded: the procedural dog; limes, chillies, tomatoes, herbs and onion displays.
- Instance the produce crates; add LODs to the shopper pilot.
