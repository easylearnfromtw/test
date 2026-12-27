# Anime Student V2 QA Report

Build target: `anime_student_rigged_v2.glb`
Build source: `source-snapshots/or-original/anime_student_rigged_v2.py.txt`
Reference: user-supplied character design sheet

## Automated GLB round-trip

The GLB was imported into a fresh Blender 4.3.2 background scene and checked after export.

| Check | Result |
|---|---|
| Finite geometry | PASS |
| Metric height | PASS — 1.631 m including hair |
| Ground clearance | PASS — minimum z 0.033 m |
| Armature | PASS — 41 bones |
| Facial blend shapes | PASS — `Smile`, `Blink` |
| Actions | PASS — `Idle`, `Wave`, `Walk` |
| UV channels | PASS — no missing mesh UVs |
| Required materials | PASS — hair, eye, skin, blazer, tie, slacks, shoes and crest |
| Studio helpers excluded | PASS |

The Blender importer creates an unreferenced unit `Icosphere` helper during this particular round-trip. It is not present in the GLB JSON and is excluded from the bounds calculation by the QA script.

## Visual review

- Front: school uniform silhouette, tie, crest, cuffs, buttons and loafers are visible.
- Three-quarter: lapels, pocket flaps, sleeve taper and layered hair read in depth.
- Side: nose, fringe depth, torso depth, cuffs, hands and shoe profile are present.
- Back: rear hair locks, jacket panel, cuffs, trouser legs and shoe soles are present.
- Head close-up: warm gray-brown irises, black pupils/catchlights, upper lids, subtle blush, nose and neutral mouth are visible.

## Known limits

This is a stylized, assembled production base rather than a film/VFX sculpt. The jacket back and hair cap are intentionally economical, and the part-weighted rig is suitable for basic pose/preview work; deformation and target-engine rendering still need validation in the receiving game or viewer. The preview lights are not part of the GLB.

## Provenance decision

The model is an original procedural reconstruction from the supplied sheet. The repository's existing catalog entry keeps the conservative private-preview warning: public redistribution of the raw GLB/Blend is not assumed by this build.
