# OR-SPORT procedural environment integration

Phase 1: original local procedural scenery for Ski, Hunting, Kendo Huashan and Campus. No Golf files are modified. Existing playable terrain and collision logic remain authoritative. Static seeded vegetation/rocks use chunked instancing and lower mobile density. Ski replaces isolated cone peaks with two continuous scenic strips.

## Vision PCG import status
The external Vision PCG website could not be opened or operated in this session. No official export, license or generator source has been obtained. The current assets are original OR-SPORT code, not Vision PCG output. Do not present them as official exports.

For future authorized exports: verify terms and third-party assets; export locally; audit geometry, materials, textures and coordinate units; convert the scene into a Three.js Object3D (or glTF where available); use attachImportedEnvironment with reviewed source metadata, a calibrated transform and scenery-only placement. Never execute unreviewed export scripts or replace gameplay terrain blindly. Record source and terms in ASSET_LICENSES.md before shipping. Keep the local procedural scene as offline fallback.

## Verification pending
Open each game on iPhone Safari and desktop, compare render performance, check slopes and scenery seams, gameplay and replays. Verify campus roads and venue access. No device test has been performed by this commit.

## PCG V3 verification mode
Append `?pcgcheck=1` (or `&pcgcheck=1`) to the campus, ski, hunting or kendo game URL. The diagnostic panel reports registered PCG groups, meshes and instance counts and toggles generated geometry. It confirms module execution and object creation, not visible pixels or rendering correctness; terrain material changes are not toggled. The central promenade now has two scenic woodland belts. The panel is absent in ordinary gameplay. Vision PCG official exports are still unavailable.

## V4 direct venue overhaul
Huashan adds granite formations on both ends outside the fight corridor and a translucent cloud sea. The official kendo entry supports `?venue=huashan&v=pcg4` and its wide lobby preview looks toward the new peaks. Central Park, Fishing and Rowing receive scenic forest and shore landscapes. All are original procedural geometry, not Vision PCG exports. Browser rendering remains unverified.
