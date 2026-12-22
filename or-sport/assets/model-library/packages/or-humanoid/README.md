# OR Humanoid · CC0 model-first pipeline

- characters/: Quaternius Universal Base Characters Standard, 65 joints including fingers. The source GLB is a third-party CC0 conversion (matte jade). Three OR derivatives change material PBR/color only; geometry, skin, bind pose and BIN payload remain unchanged.
- rigs/: KayKit Medium mannequin (21 skin joints).
- animations/: Eight KayKit Medium CC0 animation groups, 139 clip entries, 132 distinct names (repeated T-Pose). The clip assets have 23 joints. They are NOT Mixamo animations; their rig differs from the Quaternius 65-joint rig.
- mixamo-map.mjs: semantic name mapping from Quaternius to Mixamo. A mapping is not a rig conversion, not a completed retarget, and not a guarantee that bone orientations match.
- LICENSE-QUATERNIUS.txt and LICENSE-KAYKIT.txt preserve original notices.

## Mixamo workflow (local only)

1. Sign in to https://www.mixamo.com with your own Adobe ID. Use a CC0 character you have rights to upload, or your existing Mixamo-rigged character.
2. For an already rigged source, download its T-pose FBX with skin and the desired motion FBX (without skin is usually appropriate). Keep raw Adobe files outside this public repository. If Auto-Rig requires unrigged geometry, export an unskinned CC0 mesh from Blender first, then mark chin/wrists/elbows/knees/groin.
3. Load source FBX locally with FBXLoader, target GLB with GLTFLoader. Use inspectHumanoid() to identify skinned meshes, then prepareMixamoRetarget(targetMesh,sourceMesh) to obtain names and options. Three.js SkeletonUtils.retargetClip(targetMesh,sourceMesh,clip,options) may be used as a starting point; use cloned working objects, check target/source rest pose, axes, translation units, hip/root scale, and fingers. Never assume identical skeletons based on names alone. Review bone mapping and calibrate offsets for each rig; use a Blender retarget tool if needed.
4. Preview idle, walk, run, jump, hand grip and foot contact in the intended game. Use in-place/root-motion appropriately; export only in compliance with Adobe terms and do not publish a downloadable raw Mixamo asset library.

Adobe FAQ: https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html
Adobe licensing FAQ: https://community.adobe.com/questions-696/mixamo-faq-licensing-royalties-ownership-eula-and-tos-589400

## CC0 sources

- https://quaternius.com/packs/universalbasecharacters.html
- https://github.com/programasweights/avatar/blob/main/ASSETS.md (source conversion and license)
- https://kaylousberg.itch.io/kaykit-character-animations
- https://github.com/NoLimitNexus/game-models (CC0 KayKit subset ONLY; their custom body and own clips are not imported)

QA: GLB JSON parsed, source copies match blob SHA, modified GLBs preserve original skeleton and binary payload. No live WebGL or actual Mixamo FBX was tested; no direct game migration performed. The mapping is code and not an Adobe asset. 
