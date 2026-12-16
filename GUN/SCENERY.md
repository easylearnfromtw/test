# EXODUS streamed scenery
The normal WebGL2 build uses 33 real GLBs from the existing GUN assets. Play normally to see ten replacement residences, eight trees, a Koenigsegg on the existing drivable car entity, and static exhibits. For a close-up, use `?qa=car` or `?qa=assets`. The west district includes staged recovered models; the terminal area includes the aircraft, shuttle and tower. Preview models with missing maps look like simple solid materials. No enemy behavior, controls, weapon mechanics, or new drivable vehicles were added.

The WebGL2 loader resolves the embedded mesh/accessor hierarchy, node transforms, base color textures and UV transforms, and common alpha cutouts. It ignores animation and uses bind-pose geometry (wolf, hand and similar previews are static). Ground planes and legacy authoring controls are filtered for named preview files. The original collision footprint of procedural houses is retained, as is the underlying car controller. Exterior assets load on view with bounded concurrency, texture resolution, residency and per-frame geometry budgets. Procedural city geometry is retained on Canvas safe mode and as the WebGL fallback for streamed houses, trees, and vehicles. Original assets and notices remain unchanged.

Tests:
- `node tests/visual-regression.cjs` exercises the existing engine across four mocked rendering modes.
- `node tests/scenery-models.cjs` validates all 33 committed models with the actual loader.
- `node tests/scenery-browser.cjs` with Playwright and a served GUN directory verifies WebGL2, model network requests, gameplay and safe mode. Set EXODUS_ORIGIN and optionally CHROMIUM. It is not a physical-device or frame-rate benchmark.
