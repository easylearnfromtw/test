# Hunting wildlife — verified CC0 assets

The files in this directory are **external GLB model assets** (not the procedural placeholder geometry). Each was checked against its origin's CC0 declaration before being copied into this public repository. CC0 1.0 deed: https://creativecommons.org/publicdomain/zero/1.0/

| Local asset | Original creator / asset | Model source | License source |
| --- | --- | --- | --- |
| deer.glb | Quaternius / Deer | https://github.com/trebeljahr/quaternius-showcase/blob/main/public/glb/animals_pack/Deer.glb | https://quaternius.com/packs/ultimateanimatedanimals.html |
| cow.glb | Quaternius / Cow | https://github.com/trebeljahr/quaternius-showcase/blob/main/public/glb/animals_pack/Cow.glb | https://quaternius.com/packs/ultimateanimatedanimals.html |
| sheep.glb | OpenGameArt / Sheep | https://github.com/oosawak/cc0-monsters/blob/main/files/converted/sheep/owca.glb | https://opengameart.org/content/sheep |
| chicken.glb | OpenGameArt / Chicken (animated) | https://github.com/oosawak/cc0-monsters/blob/main/files/converted/chicken-animated/chickenv2.glb | https://opengameart.org/content/chicken-animated |
| bird.glb | OpenGameArt / Bird (Yellow-Billed Shrike) | https://github.com/oosawak/cc0-monsters/blob/main/files/converted/bird-yellow-billed-shrike/bird_shrike1.glb | https://opengameart.org/content/bird-yellow-billed-shrike |

Quaternius asset pack's license is listed as **CC0 1.0** by both its official pack page and the showcase's [LICENSES.md](https://github.com/trebeljahr/quaternius-showcase/blob/main/LICENSES.md). OpenGameArt conversions are listed with original sources and CC0 in the [CC0 Monsters catalog](https://github.com/oosawak/cc0-monsters/blob/main/catalog.json).

## Externally streamed CC0 species

These models are loaded at runtime from their originating host with a **procedural fallback** if the request fails. They have not been committed as binary files here.

| Species | Creator / source | CC0 / source page | Asset URL |
| --- | --- | --- | --- |
| Wild boar | Mint / Wild Boar (19,102 triangles, static) | https://mint.gg/free-3d-models/wild-boar | https://cdn.mint.gg/owned-artifacts/b5649c47975ba42e257e5c17b38a1631e60ce3f12bbac99d652b9b39314e8f1c |
| Barn swallow | Mint / Barn Swallow (18,920 triangles, static) | https://mint.gg/free-3d-models/barn-swallow | https://cdn.mint.gg/owned-artifacts/38ac642ea44851e91f237a3d038ae975c1ab73e16d7f6b2320d34432a4fa3ca2 |

## Implementation

- The original procedural meshes remain as a fallback **until** the GLB finishes loading.
- GLB models retain their own mesh geometry and materials; skinning and embedded animation clips use Three.js SkeletonUtils and AnimationMixer.
- Existing invisible body/head hitboxes, independent HP bars, herd escape AI, and flight paths are retained.
- High-detail assets share geometries across clones; animation mixers update only when animals are within 135 meters of the player.
- Models may differ in artistic style; CC0 licensing does not imply photorealistic textures or high polygon density.

Golf also bundles `swallow.glb` from the Barn Swallow URL above under CC0. The game adds a wingbeat to its original static mesh. Golf shares the deer, sheep and chicken assets listed above for the mountain habitats and interactive pastures.
