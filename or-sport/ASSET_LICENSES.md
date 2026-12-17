# OR-sport — asset provenance v0.5

Local binaries copied byte-for-byte from the pinned revision of [the-lost-storm ASSETS.md](https://github.com/marginsystems/the-lost-storm/blob/89ec37e9bf6f9ff70f79e72b713c59705fcacdaa/ASSETS.md), whose documentation expressly marks these optimized [Poly Haven](https://polyhaven.com/license) assets CC0. Embedded WebP, Meshopt geometry.

- `assets/rocks/rock-face-02.glb` — [rock_face_02](https://polyhaven.com/a/rock_face_02), Dario Barresi, Rico Cilliers, CC0 1.0, 229180 bytes, Git blob SHA-1 `f68065fd37f102cad5d0626592afa8cc8a3ace0c`. [Pinned upstream GLB](https://github.com/marginsystems/the-lost-storm/blob/89ec37e9bf6f9ff70f79e72b713c59705fcacdaa/public/models/cave/rock_face_b.glb).
- `assets/rocks/rock-07.glb` — [rock_07](https://polyhaven.com/a/rock_07), Jenelle van Heerden, CC0 1.0, 111356 bytes, Git blob SHA-1 `9796ce01dac9506d9c694abe262ef63d99af4beb`. [Pinned upstream GLB](https://github.com/marginsystems/the-lost-storm/blob/89ec37e9bf6f9ff70f79e72b713c59705fcacdaa/public/models/cave/rock_chunk_a.glb).
- `assets/rocks/boulder-01.glb` — [boulder_01](https://polyhaven.com/a/boulder_01), Rico Cilliers, CC0 1.0, 251864 bytes, Git blob SHA-1 `decb69e8e338f7da2c28ddd8074c1706fb0c5948`. [Pinned upstream GLB](https://github.com/marginsystems/the-lost-storm/blob/89ec37e9bf6f9ff70f79e72b713c59705fcacdaa/public/models/cave/boulder_large.glb).

[Tevy Alpine Mountain Peak](https://tevy.dev/models/mountain-peak), CC0 1.0, pinned v1. Runtime loader uses local files first, then upstream. Peak GLBs not bundled: direct download failed in editing environment.

[Mapzen/AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/), Terrarium PNG, [source-specific attribution and licenses](https://github.com/tilezen/joerd/blob/master/docs/attribution.md). Data is resampled and scaled for scenery; playable course remains original. DEM tiles not bundled. [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) ODbL for existing map layer. [Three.js](https://github.com/mrdoob/three.js) MIT.

CC0: https://creativecommons.org/publicdomain/zero/1.0/

## Ocean Engine v0.6
Original analytic water shader, shoreline field, wave and splash effects written for OR-sport. Planar reflection uses [Three.js r170 Reflector](https://github.com/mrdoob/three.js/blob/r170/examples/jsm/objects/Reflector.js), MIT; [MIT license](https://github.com/mrdoob/three.js/blob/r170/LICENSE). No third-party image or ocean-model binary was added in v0.6. The procedural coast is the game's existing course boundary, not real bathymetry.
