# ASHFALL — Visual QA / Reference Bible (v0.8)

## Sources inspected 2026-12-16
Reference-only, do not ship or directly copy screenshots or proprietary game assets.

| Reference | Observation from image / official text | Our application |
|---|---|---|
| [PUBG Erangel official map](https://pubg.com/en-us/game-info/maps/erangel) | Gravelly road, irregular grass edge, aged storefronts, overhead lines, coherent sun and clouds | Asphalt aggregate and road-edge dust; soil/grass transition and facade moisture stains |
| [VALORANT environment art](https://playvalorant.com/en-us/news/dev/the-art-of-valorant-map-environments/) | Official objective is gameplay clarity and visible characters | Keep cover and route readable; no detail on lane center; retain combat clarity profile |
| [VALORANT gameplay screenshot](https://steelseries.com/blog/how-rank-faster-valorant-308) | Layered facade surfaces, large silhouette shapes and restrained background palette | Review facade composition and foreground silhouette at fixed street and ADS cameras |
| [Apex E-District official design](https://www.ea.com/news/apex-edistrict-deep-dive) | Lived-in layered urban environment as storytelling | Review architectural hierarchy and public space; retain original setting |
| [Apex E-District screenshot](https://www.oneesports.gg/apex-legends/apex-legends-e-district-map-guide/) | Multi-height structures, local accent colors, illuminated signs | Check terminal and urban silhouette; do not clone map or UI |
| User-provided vehicle and FPS visual references | Continuous body form, asphalt and fallen leaves, reflected environment, foreground weapon | QA presets for car, motorcycle and ADS; no original brand geometry or logos copied |

## Repeatable visual test
Use the same viewport, DPR, rendering backend, graphics profile, device and quality mode on every capture. Set `?qa=street`, `?qa=rain`, `?qa=car`, `?qa=moto`, `?qa=ads`, `?qa=river`, `?qa=terminal`. Each scene freezes simulation and fixes camera, seed and weather. QA has no save action and does not run gameplay timer. The capture button requests a PNG of the render canvas plus weather canvas; browser screenshots are required for UI testing. The QA loop is limited to 12 fps; never use it as a performance benchmark. Compare actual frames at native output and 100% crop. Record device, OS/browser, renderer, output resolution, date, commit, artifact filename. For mobile test both landscape and portrait. Use a separate live-game session to measure frame timing and input.

| ID | Review question | Acceptance criteria | v0.8 status |
|---|---|---|---|
| Q01 street | Does ground look continuous rather than a flat plane? | Curb and road transition; fine detail visible nearby but not flickering at distance; no floating grass | Implemented; visual review pending |
| Q02 rain | Is wetness physically plausible? | Dry/wet difference visible in identical framing; puddles and sky cues coherent; no excessive glare | Shader/logic implemented; GPU review pending |
| Q03 car | Does vehicle have a plausible shape? | Silhouette reads as vehicle from multiple views; wheels meet road; no gaps, floating components or implausible mirror reflections | Existing mesh; visual review pending |
| Q04 moto | Is ride framing legible? | Dashboard and controls readable; no major intersections; view not blocked | Existing mesh; visual review pending |
| Q05 ADS | Does sight align with rendered reticle? | Verify at landscape and portrait, with movement, reload and touch hold; no clipping | Logic tested; pixel alignment pending |
| Q06 river | Does landscape have coherent scale and water cues? | Continuous ridge, river bank, shoreline detail; consistent lighting; no abrupt mesh seams | Ridge mesh and shoreline updated; visual review pending |
| Q07 terminal | Does architecture have layered depth? | Facade and distant skyline legible; no z-fighting or visual occlusion of objective | Existing fictional building; visual review pending |
| Q08 mobile | Can the actual user start and operate? | Safari/iOS and Android Chrome, native multi-touch, ADS, vehicle controls; live session performance | Pending real device test |

## Tests actually executed
JavaScript syntax check and `runVisualChecks` against v0.8, mock browser APIs: no WebGL 37, simulated shader error 37, safe mode 37, mock GPU 38 = 149 checks. Seven QA presets initialized, invalid preset rejected, fixed ADS and rain state verified, vehicle view built, numeric camera and geometry verified. The test is runnable via `node tests/visual-regression.cjs`. This is not a screenshot comparison, GPU shader compile test, or iOS hardware test.

## Release gate
Do not describe the game as AAA or mark visual items as passed until actual screenshots and real device tests meet the criteria. Do not use polygon counts as a proxy for quality. Prioritize captured image differences and fix one measurable issue at a time. Real Taipei GIS remains out of scope for this phase.
