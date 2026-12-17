# BALL — third-party assets and research

## Shipped assets
- **Quaternius Animated Men Pack** — rigged athlete with 11 original animation clips, CC0 1.0. Official source: https://quaternius.com/packs/animatedmen.html . Local file `assets/athlete-quaternius.glb`, byte-identical to https://github.com/kendrekaran/striker-3d/blob/main/assets/player.glb (Git blob 2faab1ed245bbe2b28153151d3b301913a216f69, 498212 bytes). The upstream asset's license notice is preserved at `assets/LICENSE-quaternius.txt`. BALL uses original team colors, procedural limb pose adaptations and independent cloned skeletons. No donor game source code copied.
- Kenney Mini Characters and Nature Kit, CC0 1.0: https://kenney.nl/assets/mini-characters and https://kenney.nl/assets/nature-kit . GLB conversions: https://github.com/Hidencod/tge-assets (CC0). Kenney characters are fallback; vegetation remains in use.
- Three.js r170, MIT: https://github.com/mrdoob/three.js/blob/r170/LICENSE . Loaded from jsDelivr. Court, net, ball texture, grass geometry, sound synthesis and UI are original procedural assets.

## Research references (not vendored)
- https://github.com/ron1po/set-lab (MIT): 3D visualization of volleyball set types and ball paths. Inspired distance-dependent outside sets and receiver indicators; original implementation.
- https://github.com/PaulHaardt/Volleyball (MIT code): gravity-based ball trajectories; original fixed-step update in BALL. Third-party Unity assets were not copied.
- https://github.com/kendrekaran/striker-3d : reference for shared asset cloning, material slots and fixed-step ball update. Only the separately CC0-licensed Quaternius binary was copied, not the game code.
- https://github.com/EasyHah/volleyball : public 3v3/6v6 physical-match prototype; no explicit license verified; architecture reference only, no code/assets copied.

## Scope
Offline 1v1/2v2/3v3 with AI, simplified rally rules; no online multiplayer. Full-body volleyball motion capture is not included. The imported athlete animation library supplies generic locomotion; serve, dig, spike, block and fall are procedural pose layers. Browser/device visual QA and GPU profiling remain outstanding.
