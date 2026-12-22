# OR AAA Asset Pipeline

Imported 26 real files: 15 Kenney GLBs, 6 sound effects, 1 texture dependency, 4 Khronos reference GLBs. 43 provider/tool references are discovery records, not downloaded or approved asset collections. All file copies use matching Git blob SHA. See [sources.json](sources.json), [CREDITS.md](CREDITS.md), and [catalog](../index.html).

## Production requirements

- Geometry: PBR, meters, consistent axes, collision proxy, LOD0–3, instancing, UVs, material budgets. Prefer scanned surfaces + modular original design, not mere low-poly reuse.
- Character: clean topology, deformation weights, facial blendshapes, compatible skeleton, IK, retarget, root motion; Mixamo source files remain private per Adobe terms.
- Rendering: HDRI/IBL, normal/roughness/metallic/occlusion, anisotropy, clearcoat, transmission, shadows, post-processing; test on actual target engine and device.
- Optimization: KTX2/Basis, meshopt, streaming, pooling, culling, GPU frame time, memory and mobile quality tiers. Do not blindly upgrade existing Three.js import maps.
- Audio: spatial ambience, Foley, UI, footsteps, impact, music; track source and license per recording.
- Rights: CC0 preferred, CC BY requires author/title/source/license/changes credits; MIT/Apache/BSD/Zlib keep notices; GPL/LGPL/CC BY-SA/ODbL review distribution duties. No NC/ND for the intended modification/commercial workflow, no unlicensed or raw restricted redistribution. Trademark/personality/cultural rights may be separate. Provider discovery does not authorize any download.
- Before import: verify exact asset-level license and source version, preserve license evidence, hash, dependencies, modifications, and credits. Before release: verify asset and package notices, QA render, physics, audio, mobile and desktop performance. Current files are starter/test assets, not AAA-ready art; no game integration or visual QA performed.
