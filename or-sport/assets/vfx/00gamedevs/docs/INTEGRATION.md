# integration.

all effects in `00gamedevs-vfx` target three.js `0.187.0` (`peerDependencies: { "three": ">=0.186.0" }`) and webgl2. every module is plain javascript with zero runtime dependencies and zero external assets.

## install.

copy a single self-contained file plus `.d.ts` types into your project:

```bash
npx github:00vchannel/00GameDevs-VFX-Library add fireball --dir ./src/vfx
npx github:00vchannel/00GameDevs-VFX-Library list --school fire
npx github:00vchannel/00GameDevs-VFX-Library search lightning
npx github:00vchannel/00GameDevs-VFX-Library info black-hole
```

or install the full deduplicated package:

```bash
npm i github:00vchannel/00GameDevs-VFX-Library
```

## standard scene effects.

```js
import * as THREE from 'three';
import createBlackHole from '00gamedevs-vfx/effects/black-hole';
// category path also works: '00gamedevs-vfx/effects/area/black-hole'

const fx = createBlackHole({ size: 1.2, speed: 1.0 });
fx.group.position.set(0, 2, 0);
scene.add(fx.group);

function animate(dt) {
  fx.update(dt);
  renderer.render(scene, camera);
  if (fx.finished) {
    scene.remove(fx.group);
    fx.dispose();
  }
}
```

## special contracts.

run `npx github:00vchannel/00GameDevs-VFX-Library info <id>` or check [CATALOG.md](./CATALOG.md) for per-effect hooks:

| contract | wiring | examples |
|---|---|---|
| standard (`scene-object`) | `scene.add(fx.group)`, call `fx.update(dt)`, render normally. | `black-hole`, `dimensional-rend`, `darkchain-detonation`, `precision-sword-rain` |
| render hook (`fx.render*`) | `scene.add(fx.group)`, call `fx.update(dt)` on all instances, then call `fx.render(renderer, scene, camera)` once per scene in place of `renderer.render`. | `fireball`, `rainbow-flame`, `rainbow-black-hole`, `thunderstorm`, `fire-god-sword`, `verdant-restoration`, `ice-lance-study` |
| weapon trail (`attachWeapon`) | call `fx.attachWeapon(weaponMesh, { base, tip })` in weapon-local coordinates; update weapon world matrices before `fx.update(dt)`. | `weapon-smear`, `spatial-smear`, `azure-sweep`, `spatial-sweep` |
| ground fog (`prepare`) | call `fx.prepare(renderer)` once at load (optional `fx.setTerrain(heightAt)`), then `fx.update(dt)` and `fx.render(renderer, scene, camera)`. | `interactive-ground-fog` |
| post-process (`EffectComposer`) | insert `createImpactFramePass()` before `OutputPass`; call `impact.update(dt)` and `impact.trigger({ x, y })` on hit (bottom-left uv `0..1`). requires `three/addons/postprocessing/Pass.js`. | `impact-frame` |

## react three fiber.

see [`examples/react-three-fiber/EffectDemo.jsx`](../examples/react-three-fiber/EffectDemo.jsx) for a lifecycle-safe wrapper with `useMemo`, `useFrame`, and `dispose()`.

## local preview after cloning.

```bash
git clone https://github.com/00vchannel/00GameDevs-VFX-Library.git
cd 00GameDevs-VFX-Library
npm run preview
```

## ownership and lifecycle.

- **your game owns gameplay.** damage, collisions, hit-stop, camera shake, cooldowns, and physics stay in your code.
- **one frame loop.** call `fx.update(deltaSeconds)` inside your existing loop. effects never spawn hidden `requestAnimationFrame` loops.
- **coordinate space.** `setDirection()` and `setEndpoints()` use parent-local space; `hit(worldPos, worldNormal)` uses world space.
- **reuse and teardown.** call `fx.reset()` to replay without reallocating gpu buffers; call `fx.dispose()` when removing permanently.
- **color space.** authored for `SRGBColorSpace` and `NoToneMapping`. other tone mapping or post-processing pipelines may shift glow intensity.

## load ratings.

newer effects are benchmarked on a desktop rtx 3090 at 1080p across three independent valid runs (peak-phase p95 frame-time delta averaged). earlier entries are labeled `quick-measured`, `estimated`, `assigned`, or `unassessed` in [CATALOG.md](./CATALOG.md).

[gallery](https://00gamedevs.com/en/) · [effects](../effects/) · [repo](https://github.com/00vchannel/00GameDevs-VFX-Library)
