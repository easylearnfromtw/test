# EXODUS asset production pipeline

Target: 10–20 distinct high-fidelity assets per hourly batch, not a guaranteed throughput. Never count duplicate instances or uploads as rendered assets.

## Production gates
1. Inventory relevant sources; record license evidence and SHA-256; quarantine unclear licenses.
2. Extract safely; reject path traversal and incomplete dependencies.
3. Convert with Blender headless; preserve original geometry, UV, normals, rigs and animation.
4. Validate PBR textures and material references.
5. Produce optional LOD and compressed textures without replacing high-fidelity masters.
6. Validate glTF/GLB structure, dependencies, triangles and bytes.
7. Commit actual assets with source attribution; no force push or unrelated changes.
8. Integrate scene placement, collision, lighting and animation; preserve pedestrian routes and verify applicable Taiwan rules.
9. Test actual rendering, loading and frame rate; target 60 FPS on representative MacBook hardware; report unmeasured metrics as unknown.
10. Verify deployment and record evidence; return failures to rework queue.

## Persistent records
Maintain asset_registry.json, production_queue.json, licenses.json, quality_control.json and scene_registry.json. Each record uses a stable asset ID and links source, license, hash, file path, bytes, triangles, commit, scene integration, render evidence and deployment. Never publish unrelated private data.

## Batch report
Report discovered, converted, uploaded, mounted, rendered, blocked and pending separately. Prioritize user-provided licensed assets, then verified CC0 sources. The 40-minute production and 20-minute integration split is a workload target, not claimed elapsed time.

Existing hydrant workflow is the reference implementation. This SOP is documentation, not an executable importer or proof of completed assets.


## Expanded licensing and original production
Accept CC0, CC BY, CC BY-SA, MIT/BSD or explicit redistribution licenses covering the asset and textures. Record attribution and derivative license before publication. Unknown or incompatible assets remain quarantined. Independent original modeling from lawful references is allowed; modification alone does not grant redistribution rights. Each new scene asset requires category-specific placement, spacing, collision and rendered acceptance evidence.
