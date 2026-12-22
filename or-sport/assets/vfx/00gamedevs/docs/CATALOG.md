# catalog. (100 effects)

every effect is a standalone procedural three.js module under the mit license. no png textures, no glb models, no runtime dependencies. click any thumbnail or name to preview and tweak live on [00gamedevs.com](https://00gamedevs.com/en/).

copy one into your project: `npx github:00vchannel/00GameDevs-VFX-Library add <id>` · inspect options and hooks: `npx github:00vchannel/00GameDevs-VFX-Library info <id>`

load key: `low` / `medium` / `high` / `unassessed` · `(p95)` 3-run desktop rtx 3090 1080p p95 benchmark · `(quick)` quick-measured · `(est.)` estimated or assigned · `*` call `fx.render(renderer, scene, camera)` in place of `renderer.render`.

## projectiles. (10)

<table>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/fireball/"><img src="../assets/thumbs/fireball.webp" alt="blazing fireball" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/fireball/">blazing fireball</a></strong><br><sub><a href="../effects/projectiles/fireball.js">code</a> · medium · fx.render</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/plasma-bolt/"><img src="../assets/thumbs/plasma-bolt.webp" alt="plasma dart" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/plasma-bolt/">plasma dart</a></strong><br><sub><a href="../effects/projectiles/plasma-bolt.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/ice-shard/"><img src="../assets/thumbs/ice-shard.webp" alt="frostcrystal dart" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/ice-shard/">frostcrystal dart</a></strong><br><sub><a href="../effects/projectiles/ice-shard.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/arcane-missile/"><img src="../assets/thumbs/arcane-missile.webp" alt="runic crystal missiles" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/arcane-missile/">runic crystal missiles</a></strong><br><sub><a href="../effects/projectiles/arcane-missile.js">code</a> · low</sub></td>
  </tr>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/frost-wheel/"><img src="../assets/thumbs/frost-wheel.webp" alt="crystal-toothed ice wheel" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/frost-wheel/">crystal-toothed ice wheel</a></strong><br><sub><a href="../effects/projectiles/frost-wheel.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/shadow-glaive/"><img src="../assets/thumbs/shadow-glaive.webp" alt="afterimage glaive" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/shadow-glaive/">afterimage glaive</a></strong><br><sub><a href="../effects/projectiles/shadow-glaive.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/spiral-gale/"><img src="../assets/thumbs/spiral-gale.webp" alt="spiraling wind spear" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/spiral-gale/">spiraling wind spear</a></strong><br><sub><a href="../effects/projectiles/spiral-gale.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/electric-magic-arrow-strike/"><img src="../assets/thumbs/electric-magic-arrow-strike.webp" alt="golden-bladed lightning arrow" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/electric-magic-arrow-strike/">golden-bladed lightning arrow</a></strong><br><sub><a href="../effects/projectiles/electric-magic-arrow-strike.js">code</a> · low</sub></td>
  </tr>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/ice-lance-study/"><img src="../assets/thumbs/ice-lance-study.webp" alt="ice lance" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/ice-lance-study/">ice lance</a></strong><br><sub><a href="../effects/projectiles/ice-lance-study.js">code</a> · medium · fx.render</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/flame-magic-bolt/"><img src="../assets/thumbs/flame-magic-bolt.webp" alt="flame magic bolt" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/flame-magic-bolt/">flame magic bolt</a></strong><br><sub><a href="../effects/projectiles/flame-magic-bolt.js">code</a> · low</sub></td>
    <td width="25%"></td>
    <td width="25%"></td>
  </tr>
</table>

<details>
<summary>table view (10 projectiles)</summary>

| # | effect | file | load | hook | install |
|---|---|---|---|---|---|
| 01 | [blazing fireball](https://00gamedevs.com/en/effects/fireball/) | [`fireball.js`](../effects/projectiles/fireball.js) | medium (quick) | `fx.render`* | `npx github:00vchannel/00GameDevs-VFX-Library add fireball` |
| 02 | [plasma dart](https://00gamedevs.com/en/effects/plasma-bolt/) | [`plasma-bolt.js`](../effects/projectiles/plasma-bolt.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add plasma-bolt` |
| 03 | [frostcrystal dart](https://00gamedevs.com/en/effects/ice-shard/) | [`ice-shard.js`](../effects/projectiles/ice-shard.js) | low (est.) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add ice-shard` |
| 04 | [runic crystal missiles](https://00gamedevs.com/en/effects/arcane-missile/) | [`arcane-missile.js`](../effects/projectiles/arcane-missile.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add arcane-missile` |
| 26 | [crystal-toothed ice wheel](https://00gamedevs.com/en/effects/frost-wheel/) | [`frost-wheel.js`](../effects/projectiles/frost-wheel.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add frost-wheel` |
| 32 | [afterimage glaive](https://00gamedevs.com/en/effects/shadow-glaive/) | [`shadow-glaive.js`](../effects/projectiles/shadow-glaive.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add shadow-glaive` |
| 36 | [spiraling wind spear](https://00gamedevs.com/en/effects/spiral-gale/) | [`spiral-gale.js`](../effects/projectiles/spiral-gale.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add spiral-gale` |
| 54 | [golden-bladed lightning arrow](https://00gamedevs.com/en/effects/electric-magic-arrow-strike/) | [`electric-magic-arrow-strike.js`](../effects/projectiles/electric-magic-arrow-strike.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add electric-magic-arrow-strike` |
| 70 | [ice lance](https://00gamedevs.com/en/effects/ice-lance-study/) | [`ice-lance-study.js`](../effects/projectiles/ice-lance-study.js) | medium (p95) | `fx.render`* | `npx github:00vchannel/00GameDevs-VFX-Library add ice-lance-study` |
| 81 | [flame magic bolt](https://00gamedevs.com/en/effects/flame-magic-bolt/) | [`flame-magic-bolt.js`](../effects/projectiles/flame-magic-bolt.js) | low (p95) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add flame-magic-bolt` |

</details>

## beams. (11)

<table>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/continuous-beam/"><img src="../assets/thumbs/continuous-beam.webp" alt="threadwoven beam" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/continuous-beam/">threadwoven beam</a></strong><br><sub><a href="../effects/beams/continuous-beam.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/pulse-beam/"><img src="../assets/thumbs/pulse-beam.webp" alt="ringpulse ray" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/pulse-beam/">ringpulse ray</a></strong><br><sub><a href="../effects/beams/pulse-beam.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/charged-beam/"><img src="../assets/thumbs/charged-beam.webp" alt="charged light cannon" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/charged-beam/">charged light cannon</a></strong><br><sub><a href="../effects/beams/charged-beam.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/arc-ray/"><img src="../assets/thumbs/arc-ray.webp" alt="forked lightning stream" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/arc-ray/">forked lightning stream</a></strong><br><sub><a href="../effects/beams/arc-ray.js">code</a> · low</sub></td>
  </tr>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/radiant-beam/"><img src="../assets/thumbs/radiant-beam.webp" alt="solar halo beam" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/radiant-beam/">solar halo beam</a></strong><br><sub><a href="../effects/beams/radiant-beam.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/soul-siphon/"><img src="../assets/thumbs/soul-siphon.webp" alt="dark energy siphon" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/soul-siphon/">dark energy siphon</a></strong><br><sub><a href="../effects/beams/soul-siphon.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/venom-stream/"><img src="../assets/thumbs/venom-stream.webp" alt="corrosive venom jet" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/venom-stream/">corrosive venom jet</a></strong><br><sub><a href="../effects/beams/venom-stream.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/sustained-arc/"><img src="../assets/thumbs/sustained-arc.webp" alt="sustained arc" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/sustained-arc/">sustained arc</a></strong><br><sub><a href="../effects/beams/sustained-arc.js">code</a> · medium · fx.render</sub></td>
  </tr>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/starblade-cataclysm/"><img src="../assets/thumbs/starblade-cataclysm.webp" alt="starblade cataclysm" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/starblade-cataclysm/">starblade cataclysm</a></strong><br><sub><a href="../effects/beams/starblade-cataclysm.js">code</a> · medium</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/anime-flame-shield/"><img src="../assets/thumbs/anime-flame-shield.webp" alt="anime flame flow" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/anime-flame-shield/">anime flame flow</a></strong><br><sub><a href="../effects/beams/anime-flame-shield.js">code</a> · medium · fx.render</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/dark-annihilation-beam/"><img src="../assets/thumbs/dark-annihilation-beam.webp" alt="dark annihilation beam" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/dark-annihilation-beam/">dark annihilation beam</a></strong><br><sub><a href="../effects/beams/dark-annihilation-beam.js">code</a> · medium</sub></td>
    <td width="25%"></td>
  </tr>
</table>

<details>
<summary>table view (11 beams)</summary>

| # | effect | file | load | hook | install |
|---|---|---|---|---|---|
| 05 | [threadwoven beam](https://00gamedevs.com/en/effects/continuous-beam/) | [`continuous-beam.js`](../effects/beams/continuous-beam.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add continuous-beam` |
| 06 | [ringpulse ray](https://00gamedevs.com/en/effects/pulse-beam/) | [`pulse-beam.js`](../effects/beams/pulse-beam.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add pulse-beam` |
| 07 | [charged light cannon](https://00gamedevs.com/en/effects/charged-beam/) | [`charged-beam.js`](../effects/beams/charged-beam.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add charged-beam` |
| 08 | [forked lightning stream](https://00gamedevs.com/en/effects/arc-ray/) | [`arc-ray.js`](../effects/beams/arc-ray.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add arc-ray` |
| 29 | [solar halo beam](https://00gamedevs.com/en/effects/radiant-beam/) | [`radiant-beam.js`](../effects/beams/radiant-beam.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add radiant-beam` |
| 42 | [dark energy siphon](https://00gamedevs.com/en/effects/soul-siphon/) | [`soul-siphon.js`](../effects/beams/soul-siphon.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add soul-siphon` |
| 45 | [corrosive venom jet](https://00gamedevs.com/en/effects/venom-stream/) | [`venom-stream.js`](../effects/beams/venom-stream.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add venom-stream` |
| 64 | [sustained arc](https://00gamedevs.com/en/effects/sustained-arc/) | [`sustained-arc.js`](../effects/beams/sustained-arc.js) | medium (quick) | `fx.render`* | `npx github:00vchannel/00GameDevs-VFX-Library add sustained-arc` |
| 65 | [starblade cataclysm](https://00gamedevs.com/en/effects/starblade-cataclysm/) | [`starblade-cataclysm.js`](../effects/beams/starblade-cataclysm.js) | medium (p95) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add starblade-cataclysm` |
| 73 | [anime flame flow](https://00gamedevs.com/en/effects/anime-flame-shield/) | [`anime-flame-shield.js`](../effects/beams/anime-flame-shield.js) | medium (est.) | `fx.render`* | `npx github:00vchannel/00GameDevs-VFX-Library add anime-flame-shield` |
| 91 | [dark annihilation beam](https://00gamedevs.com/en/effects/dark-annihilation-beam/) | [`dark-annihilation-beam.js`](../effects/beams/dark-annihilation-beam.js) | medium (p95) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add dark-annihilation-beam` |

</details>

## area effects. (45)

<table>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/healing-field/"><img src="../assets/thumbs/healing-field.webp" alt="healing sigil" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/healing-field/">healing sigil</a></strong><br><sub><a href="../effects/area/healing-field.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/burning-ground/"><img src="../assets/thumbs/burning-ground.webp" alt="flame-etched ground" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/burning-ground/">flame-etched ground</a></strong><br><sub><a href="../effects/area/burning-ground.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/frost-field/"><img src="../assets/thumbs/frost-field.webp" alt="sixfold frost sigil" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/frost-field/">sixfold frost sigil</a></strong><br><sub><a href="../effects/area/frost-field.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/magic-barrier/"><img src="../assets/thumbs/magic-barrier.webp" alt="runic mesh barrier" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/magic-barrier/">runic mesh barrier</a></strong><br><sub><a href="../effects/area/magic-barrier.js">code</a> · low</sub></td>
  </tr>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/arcane-matrix/"><img src="../assets/thumbs/arcane-matrix.webp" alt="floating rune matrix" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/arcane-matrix/">floating rune matrix</a></strong><br><sub><a href="../effects/area/arcane-matrix.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/binding-curse/"><img src="../assets/thumbs/binding-curse.webp" alt="hooked binding sigil" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/binding-curse/">hooked binding sigil</a></strong><br><sub><a href="../effects/area/binding-curse.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/thorn-crown/"><img src="../assets/thumbs/thorn-crown.webp" alt="thornvine blossom crown" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/thorn-crown/">thornvine blossom crown</a></strong><br><sub><a href="../effects/area/thorn-crown.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/quicksand-seal/"><img src="../assets/thumbs/quicksand-seal.webp" alt="sand-gathering sigil" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/quicksand-seal/">sand-gathering sigil</a></strong><br><sub><a href="../effects/area/quicksand-seal.js">code</a> · low</sub></td>
  </tr>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/venom-pool/"><img src="../assets/thumbs/venom-pool.webp" alt="bubbling venom sigil" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/venom-pool/">bubbling venom sigil</a></strong><br><sub><a href="../effects/area/venom-pool.js">code</a> · medium</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/dimensional-rend/"><img src="../assets/thumbs/dimensional-rend.webp" alt="rift-shattering slashes" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/dimensional-rend/">rift-shattering slashes</a></strong><br><sub><a href="../effects/area/dimensional-rend.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/black-hole/"><img src="../assets/thumbs/black-hole.webp" alt="luminous vortex black hole" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/black-hole/">luminous vortex black hole</a></strong><br><sub><a href="../effects/area/black-hole.js">code</a> · medium</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/azure-sweep/"><img src="../assets/thumbs/azure-sweep.webp" alt="azure blade sweep" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/azure-sweep/">azure blade sweep</a></strong><br><sub><a href="../effects/area/azure-sweep.js">code</a> · low</sub></td>
  </tr>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/weapon-smear/"><img src="../assets/thumbs/weapon-smear.webp" alt="gleaming blade trail" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/weapon-smear/">gleaming blade trail</a></strong><br><sub><a href="../effects/area/weapon-smear.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/spatial-sweep/"><img src="../assets/thumbs/spatial-sweep.webp" alt="riftblade sweep" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/spatial-sweep/">riftblade sweep</a></strong><br><sub><a href="../effects/area/spatial-sweep.js">code</a> · medium</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/spatial-smear/"><img src="../assets/thumbs/spatial-smear.webp" alt="riftblade trail" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/spatial-smear/">riftblade trail</a></strong><br><sub><a href="../effects/area/spatial-smear.js">code</a> · medium</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/darkchain-detonation/"><img src="../assets/thumbs/darkchain-detonation.webp" alt="darkchain sigil rupture" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/darkchain-detonation/">darkchain sigil rupture</a></strong><br><sub><a href="../effects/area/darkchain-detonation.js">code</a> · low</sub></td>
  </tr>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/golden-chain-rain/"><img src="../assets/thumbs/golden-chain-rain.webp" alt="golden chain rain" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/golden-chain-rain/">golden chain rain</a></strong><br><sub><a href="../effects/area/golden-chain-rain.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/spell-indicator-circle/"><img src="../assets/thumbs/spell-indicator-circle.webp" alt="red circle spell indicator" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/spell-indicator-circle/">red circle spell indicator</a></strong><br><sub><a href="../effects/area/spell-indicator-circle.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/spell-indicator-sector/"><img src="../assets/thumbs/spell-indicator-sector.webp" alt="red sector spell indicator" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/spell-indicator-sector/">red sector spell indicator</a></strong><br><sub><a href="../effects/area/spell-indicator-sector.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/spell-indicator-rectangle/"><img src="../assets/thumbs/spell-indicator-rectangle.webp" alt="red rectangle spell indicator" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/spell-indicator-rectangle/">red rectangle spell indicator</a></strong><br><sub><a href="../effects/area/spell-indicator-rectangle.js">code</a> · low</sub></td>
  </tr>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/sacred-relic-descent/"><img src="../assets/thumbs/sacred-relic-descent.webp" alt="sacred relic descent" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/sacred-relic-descent/">sacred relic descent</a></strong><br><sub><a href="../effects/area/sacred-relic-descent.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/verdant-restoration/"><img src="../assets/thumbs/verdant-restoration.webp" alt="verdant restoration" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/verdant-restoration/">verdant restoration</a></strong><br><sub><a href="../effects/area/verdant-restoration.js">code</a> · medium · fx.render</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/ground-freeze-study/"><img src="../assets/thumbs/ground-freeze-study.webp" alt="ground ice eruption" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/ground-freeze-study/">ground ice eruption</a></strong><br><sub><a href="../effects/area/ground-freeze-study.js">code</a> · medium · fx.render</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/ice-pillar-skill/"><img src="../assets/thumbs/ice-pillar-skill.webp" alt="ice pillar skill" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/ice-pillar-skill/">ice pillar skill</a></strong><br><sub><a href="../effects/area/ice-pillar-skill.js">code</a> · low</sub></td>
  </tr>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/arcane-arrow-rain/"><img src="../assets/thumbs/arcane-arrow-rain.webp" alt="arcane arrow rain" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/arcane-arrow-rain/">arcane arrow rain</a></strong><br><sub><a href="../effects/area/arcane-arrow-rain.js">code</a> · medium</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/celestial-arrow-rain/"><img src="../assets/thumbs/celestial-arrow-rain.webp" alt="celestial arrow rain" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/celestial-arrow-rain/">celestial arrow rain</a></strong><br><sub><a href="../effects/area/celestial-arrow-rain.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/hellfire-pillar/"><img src="../assets/thumbs/hellfire-pillar.webp" alt="hellfire pillar" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/hellfire-pillar/">hellfire pillar</a></strong><br><sub><a href="../effects/area/hellfire-pillar.js">code</a> · unassessed</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/energy-sword-wave/"><img src="../assets/thumbs/energy-sword-wave.webp" alt="energy sword wave" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/energy-sword-wave/">energy sword wave</a></strong><br><sub><a href="../effects/area/energy-sword-wave.js">code</a> · medium</sub></td>
  </tr>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/meteor-strike/"><img src="../assets/thumbs/meteor-strike.webp" alt="meteor strike" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/meteor-strike/">meteor strike</a></strong><br><sub><a href="../effects/area/meteor-strike.js">code</a> · medium</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/dark-pillar-burst/"><img src="../assets/thumbs/dark-pillar-burst.webp" alt="dark pillar burst" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/dark-pillar-burst/">dark pillar burst</a></strong><br><sub><a href="../effects/area/dark-pillar-burst.js">code</a> · medium</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/lightning-fire-tornado/"><img src="../assets/thumbs/lightning-fire-tornado.webp" alt="lightning fire tornado" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/lightning-fire-tornado/">lightning fire tornado</a></strong><br><sub><a href="../effects/area/lightning-fire-tornado.js">code</a> · medium</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/thousand-slashes/"><img src="../assets/thumbs/thousand-slashes.webp" alt="thousand slashes" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/thousand-slashes/">thousand slashes</a></strong><br><sub><a href="../effects/area/thousand-slashes.js">code</a> · medium</sub></td>
  </tr>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/dark-lightning/"><img src="../assets/thumbs/dark-lightning.webp" alt="dark lightning" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/dark-lightning/">dark lightning</a></strong><br><sub><a href="../effects/area/dark-lightning.js">code</a> · medium</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/energy-blade-flying-slash/"><img src="../assets/thumbs/energy-blade-flying-slash.webp" alt="azure blade barrage" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/energy-blade-flying-slash/">azure blade barrage</a></strong><br><sub><a href="../effects/area/energy-blade-flying-slash.js">code</a> · medium</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/hyperdimensional-meteor-arrow/"><img src="../assets/thumbs/hyperdimensional-meteor-arrow.webp" alt="hyperdimensional meteor arrow" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/hyperdimensional-meteor-arrow/">hyperdimensional meteor arrow</a></strong><br><sub><a href="../effects/area/hyperdimensional-meteor-arrow.js">code</a> · medium</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/doomsday-meteor/"><img src="../assets/thumbs/doomsday-meteor.webp" alt="colossal doomsday meteor impact" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/doomsday-meteor/">colossal doomsday meteor impact</a></strong><br><sub><a href="../effects/area/doomsday-meteor.js">code</a> · medium</sub></td>
  </tr>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/fire-god-sword/"><img src="../assets/thumbs/fire-god-sword.webp" alt="fire god sword descent" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/fire-god-sword/">fire god sword descent</a></strong><br><sub><a href="../effects/area/fire-god-sword.js">code</a> · medium</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/dark-gravity-sphere/"><img src="../assets/thumbs/dark-gravity-sphere.webp" alt="dark gravity sphere" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/dark-gravity-sphere/">dark gravity sphere</a></strong><br><sub><a href="../effects/area/dark-gravity-sphere.js">code</a> · medium</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/colorful-big-explosion/"><img src="../assets/thumbs/colorful-big-explosion.webp" alt="rainbow meteor" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/colorful-big-explosion/">rainbow meteor</a></strong><br><sub><a href="../effects/area/colorful-big-explosion.js">code</a> · medium</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/thunderstorm/"><img src="../assets/thumbs/thunderstorm.webp" alt="thunderstorm" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/thunderstorm/">thunderstorm</a></strong><br><sub><a href="../effects/area/thunderstorm.js">code</a> · medium · fx.render</sub></td>
  </tr>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/five-thunder-lances/"><img src="../assets/thumbs/five-thunder-lances.webp" alt="ultimate thunder lance array" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/five-thunder-lances/">ultimate thunder lance array</a></strong><br><sub><a href="../effects/area/five-thunder-lances.js">code</a> · medium</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/rainbow-black-hole/"><img src="../assets/thumbs/rainbow-black-hole.webp" alt="rainbow black hole" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/rainbow-black-hole/">rainbow black hole</a></strong><br><sub><a href="../effects/area/rainbow-black-hole.js">code</a> · medium · fx.render</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/watercolor-rose/"><img src="../assets/thumbs/watercolor-rose.webp" alt="watercolor rose" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/watercolor-rose/">watercolor rose</a></strong><br><sub><a href="../effects/area/watercolor-rose.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/rainbow-flame/"><img src="../assets/thumbs/rainbow-flame.webp" alt="rainbow flame" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/rainbow-flame/">rainbow flame</a></strong><br><sub><a href="../effects/area/rainbow-flame.js">code</a> · medium · fx.render</sub></td>
  </tr>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/precision-sword-rain/"><img src="../assets/thumbs/precision-sword-rain.webp" alt="precision sword rain" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/precision-sword-rain/">precision sword rain</a></strong><br><sub><a href="../effects/area/precision-sword-rain.js">code</a> · medium · fx.render</sub></td>
    <td width="25%"></td>
    <td width="25%"></td>
    <td width="25%"></td>
  </tr>
</table>

<details>
<summary>table view (45 area effects)</summary>

| # | effect | file | load | hook | install |
|---|---|---|---|---|---|
| 09 | [healing sigil](https://00gamedevs.com/en/effects/healing-field/) | [`healing-field.js`](../effects/area/healing-field.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add healing-field` |
| 10 | [flame-etched ground](https://00gamedevs.com/en/effects/burning-ground/) | [`burning-ground.js`](../effects/area/burning-ground.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add burning-ground` |
| 11 | [sixfold frost sigil](https://00gamedevs.com/en/effects/frost-field/) | [`frost-field.js`](../effects/area/frost-field.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add frost-field` |
| 12 | [runic mesh barrier](https://00gamedevs.com/en/effects/magic-barrier/) | [`magic-barrier.js`](../effects/area/magic-barrier.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add magic-barrier` |
| 27 | [floating rune matrix](https://00gamedevs.com/en/effects/arcane-matrix/) | [`arcane-matrix.js`](../effects/area/arcane-matrix.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add arcane-matrix` |
| 30 | [hooked binding sigil](https://00gamedevs.com/en/effects/binding-curse/) | [`binding-curse.js`](../effects/area/binding-curse.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add binding-curse` |
| 31 | [thornvine blossom crown](https://00gamedevs.com/en/effects/thorn-crown/) | [`thorn-crown.js`](../effects/area/thorn-crown.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add thorn-crown` |
| 34 | [sand-gathering sigil](https://00gamedevs.com/en/effects/quicksand-seal/) | [`quicksand-seal.js`](../effects/area/quicksand-seal.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add quicksand-seal` |
| 37 | [bubbling venom sigil](https://00gamedevs.com/en/effects/venom-pool/) | [`venom-pool.js`](../effects/area/venom-pool.js) | medium (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add venom-pool` |
| 47 | [rift-shattering slashes](https://00gamedevs.com/en/effects/dimensional-rend/) | [`dimensional-rend.js`](../effects/area/dimensional-rend.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add dimensional-rend` |
| 48 | [luminous vortex black hole](https://00gamedevs.com/en/effects/black-hole/) | [`black-hole.js`](../effects/area/black-hole.js) | medium (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add black-hole` |
| 49 | [azure blade sweep](https://00gamedevs.com/en/effects/azure-sweep/) | [`azure-sweep.js`](../effects/area/azure-sweep.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add azure-sweep` |
| 50 | [gleaming blade trail](https://00gamedevs.com/en/effects/weapon-smear/) | [`weapon-smear.js`](../effects/area/weapon-smear.js) | low (quick) | `attachWeapon` | `npx github:00vchannel/00GameDevs-VFX-Library add weapon-smear` |
| 51 | [riftblade sweep](https://00gamedevs.com/en/effects/spatial-sweep/) | [`spatial-sweep.js`](../effects/area/spatial-sweep.js) | medium (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add spatial-sweep` |
| 52 | [riftblade trail](https://00gamedevs.com/en/effects/spatial-smear/) | [`spatial-smear.js`](../effects/area/spatial-smear.js) | medium (quick) | `attachWeapon` | `npx github:00vchannel/00GameDevs-VFX-Library add spatial-smear` |
| 53 | [darkchain sigil rupture](https://00gamedevs.com/en/effects/darkchain-detonation/) | [`darkchain-detonation.js`](../effects/area/darkchain-detonation.js) | low (p95) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add darkchain-detonation` |
| 55 | [golden chain rain](https://00gamedevs.com/en/effects/golden-chain-rain/) | [`golden-chain-rain.js`](../effects/area/golden-chain-rain.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add golden-chain-rain` |
| 57 | [red circle spell indicator](https://00gamedevs.com/en/effects/spell-indicator-circle/) | [`spell-indicator-circle.js`](../effects/area/spell-indicator-circle.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add spell-indicator-circle` |
| 58 | [red sector spell indicator](https://00gamedevs.com/en/effects/spell-indicator-sector/) | [`spell-indicator-sector.js`](../effects/area/spell-indicator-sector.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add spell-indicator-sector` |
| 59 | [red rectangle spell indicator](https://00gamedevs.com/en/effects/spell-indicator-rectangle/) | [`spell-indicator-rectangle.js`](../effects/area/spell-indicator-rectangle.js) | low (p95) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add spell-indicator-rectangle` |
| 60 | [sacred relic descent](https://00gamedevs.com/en/effects/sacred-relic-descent/) | [`sacred-relic-descent.js`](../effects/area/sacred-relic-descent.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add sacred-relic-descent` |
| 62 | [verdant restoration](https://00gamedevs.com/en/effects/verdant-restoration/) | [`verdant-restoration.js`](../effects/area/verdant-restoration.js) | medium (quick) | `fx.render`* | `npx github:00vchannel/00GameDevs-VFX-Library add verdant-restoration` |
| 72 | [ground ice eruption](https://00gamedevs.com/en/effects/ground-freeze-study/) | [`ground-freeze-study.js`](../effects/area/ground-freeze-study.js) | medium (p95) | `fx.render`* | `npx github:00vchannel/00GameDevs-VFX-Library add ground-freeze-study` |
| 74 | [ice pillar skill](https://00gamedevs.com/en/effects/ice-pillar-skill/) | [`ice-pillar-skill.js`](../effects/area/ice-pillar-skill.js) | low (est.) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add ice-pillar-skill` |
| 75 | [arcane arrow rain](https://00gamedevs.com/en/effects/arcane-arrow-rain/) | [`arcane-arrow-rain.js`](../effects/area/arcane-arrow-rain.js) | medium (est.) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add arcane-arrow-rain` |
| 76 | [celestial arrow rain](https://00gamedevs.com/en/effects/celestial-arrow-rain/) | [`celestial-arrow-rain.js`](../effects/area/celestial-arrow-rain.js) | low (est.) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add celestial-arrow-rain` |
| 77 | [hellfire pillar](https://00gamedevs.com/en/effects/hellfire-pillar/) | [`hellfire-pillar.js`](../effects/area/hellfire-pillar.js) | unassessed | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add hellfire-pillar` |
| 78 | [energy sword wave](https://00gamedevs.com/en/effects/energy-sword-wave/) | [`energy-sword-wave.js`](../effects/area/energy-sword-wave.js) | medium (p95) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add energy-sword-wave` |
| 79 | [meteor strike](https://00gamedevs.com/en/effects/meteor-strike/) | [`meteor-strike.js`](../effects/area/meteor-strike.js) | medium (est.) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add meteor-strike` |
| 80 | [dark pillar burst](https://00gamedevs.com/en/effects/dark-pillar-burst/) | [`dark-pillar-burst.js`](../effects/area/dark-pillar-burst.js) | medium (p95) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add dark-pillar-burst` |
| 82 | [lightning fire tornado](https://00gamedevs.com/en/effects/lightning-fire-tornado/) | [`lightning-fire-tornado.js`](../effects/area/lightning-fire-tornado.js) | medium (p95) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add lightning-fire-tornado` |
| 83 | [thousand slashes](https://00gamedevs.com/en/effects/thousand-slashes/) | [`thousand-slashes.js`](../effects/area/thousand-slashes.js) | medium (p95) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add thousand-slashes` |
| 84 | [dark lightning](https://00gamedevs.com/en/effects/dark-lightning/) | [`dark-lightning.js`](../effects/area/dark-lightning.js) | medium (p95) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add dark-lightning` |
| 85 | [azure blade barrage](https://00gamedevs.com/en/effects/energy-blade-flying-slash/) | [`energy-blade-flying-slash.js`](../effects/area/energy-blade-flying-slash.js) | medium (p95) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add energy-blade-flying-slash` |
| 87 | [hyperdimensional meteor arrow](https://00gamedevs.com/en/effects/hyperdimensional-meteor-arrow/) | [`hyperdimensional-meteor-arrow.js`](../effects/area/hyperdimensional-meteor-arrow.js) | medium (p95) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add hyperdimensional-meteor-arrow` |
| 88 | [colossal doomsday meteor impact](https://00gamedevs.com/en/effects/doomsday-meteor/) | [`doomsday-meteor.js`](../effects/area/doomsday-meteor.js) | medium (p95) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add doomsday-meteor` |
| 89 | [fire god sword descent](https://00gamedevs.com/en/effects/fire-god-sword/) | [`fire-god-sword.js`](../effects/area/fire-god-sword.js) | medium (p95) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add fire-god-sword` |
| 90 | [dark gravity sphere](https://00gamedevs.com/en/effects/dark-gravity-sphere/) | [`dark-gravity-sphere.js`](../effects/area/dark-gravity-sphere.js) | medium (p95) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add dark-gravity-sphere` |
| 92 | [rainbow meteor](https://00gamedevs.com/en/effects/colorful-big-explosion/) | [`colorful-big-explosion.js`](../effects/area/colorful-big-explosion.js) | medium (p95) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add colorful-big-explosion` |
| 94 | [thunderstorm](https://00gamedevs.com/en/effects/thunderstorm/) | [`thunderstorm.js`](../effects/area/thunderstorm.js) | medium (p95) | `fx.render`* | `npx github:00vchannel/00GameDevs-VFX-Library add thunderstorm` |
| 95 | [ultimate thunder lance array](https://00gamedevs.com/en/effects/five-thunder-lances/) | [`five-thunder-lances.js`](../effects/area/five-thunder-lances.js) | medium (p95) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add five-thunder-lances` |
| 96 | [rainbow black hole](https://00gamedevs.com/en/effects/rainbow-black-hole/) | [`rainbow-black-hole.js`](../effects/area/rainbow-black-hole.js) | medium (p95) | `fx.render`* | `npx github:00vchannel/00GameDevs-VFX-Library add rainbow-black-hole` |
| 97 | [watercolor rose](https://00gamedevs.com/en/effects/watercolor-rose/) | [`watercolor-rose.js`](../effects/area/watercolor-rose.js) | low (p95) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add watercolor-rose` |
| 100 | [rainbow flame](https://00gamedevs.com/en/effects/rainbow-flame/) | [`rainbow-flame.js`](../effects/area/rainbow-flame.js) | medium (p95) | `fx.render`* | `npx github:00vchannel/00GameDevs-VFX-Library add rainbow-flame` |
| 101 | [precision sword rain](https://00gamedevs.com/en/effects/precision-sword-rain/) | [`precision-sword-rain.js`](../effects/area/precision-sword-rain.js) | medium (est.) | `fx.render`* | `npx github:00vchannel/00GameDevs-VFX-Library add precision-sword-rain` |

</details>

## explosions. (17)

<table>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/fire-explosion/"><img src="../assets/thumbs/fire-explosion.webp" alt="white-hot fireburst" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/fire-explosion/">white-hot fireburst</a></strong><br><sub><a href="../effects/explosions/fire-explosion.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/energy-burst/"><img src="../assets/thumbs/energy-burst.webp" alt="lightning arc burst" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/energy-burst/">lightning arc burst</a></strong><br><sub><a href="../effects/explosions/energy-burst.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/shockwave/"><img src="../assets/thumbs/shockwave.webp" alt="dust-raising shockwave" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/shockwave/">dust-raising shockwave</a></strong><br><sub><a href="../effects/explosions/shockwave.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/ice-shatter/"><img src="../assets/thumbs/ice-shatter.webp" alt="shattering frostburst" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/ice-shatter/">shattering frostburst</a></strong><br><sub><a href="../effects/explosions/ice-shatter.js">code</a> · low</sub></td>
  </tr>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/flame-surge/"><img src="../assets/thumbs/flame-surge.webp" alt="surging flame tide" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/flame-surge/">surging flame tide</a></strong><br><sub><a href="../effects/explosions/flame-surge.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/thunder-strike/"><img src="../assets/thumbs/thunder-strike.webp" alt="vortex lightning strike" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/thunder-strike/">vortex lightning strike</a></strong><br><sub><a href="../effects/explosions/thunder-strike.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/tidal-surge/"><img src="../assets/thumbs/tidal-surge.webp" alt="breaking tidal surge" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/tidal-surge/">breaking tidal surge</a></strong><br><sub><a href="../effects/explosions/tidal-surge.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/astral-convergence/"><img src="../assets/thumbs/astral-convergence.webp" alt="astral ring detonation" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/astral-convergence/">astral ring detonation</a></strong><br><sub><a href="../effects/explosions/astral-convergence.js">code</a> · low</sub></td>
  </tr>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/magma-fissure/"><img src="../assets/thumbs/magma-fissure.webp" alt="molten vein fissure" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/magma-fissure/">molten vein fissure</a></strong><br><sub><a href="../effects/explosions/magma-fissure.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/revival-bloom/"><img src="../assets/thumbs/revival-bloom.webp" alt="vitality blossom" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/revival-bloom/">vitality blossom</a></strong><br><sub><a href="../effects/explosions/revival-bloom.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/frost-lance-rain/"><img src="../assets/thumbs/frost-lance-rain.webp" alt="falling frost spear array" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/frost-lance-rain/">falling frost spear array</a></strong><br><sub><a href="../effects/explosions/frost-lance-rain.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/billowing-airburst/"><img src="../assets/thumbs/billowing-airburst.webp" alt="billowing airburst" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/billowing-airburst/">billowing airburst</a></strong><br><sub><a href="../effects/explosions/billowing-airburst.js">code</a> · low</sub></td>
  </tr>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/starblade-explosion/"><img src="../assets/thumbs/starblade-explosion.webp" alt="starfire explosion" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/starblade-explosion/">starfire explosion</a></strong><br><sub><a href="../effects/explosions/starblade-explosion.js">code</a> · medium</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/rolling-fireburst/"><img src="../assets/thumbs/rolling-fireburst.webp" alt="rolling flame burst" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/rolling-fireburst/">rolling flame burst</a></strong><br><sub><a href="../effects/explosions/rolling-fireburst.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/comic-ink-arcs/"><img src="../assets/thumbs/comic-ink-arcs.webp" alt="comic ink arcs" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/comic-ink-arcs/">comic ink arcs</a></strong><br><sub><a href="../effects/explosions/comic-ink-arcs.js">code</a> · medium</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/fireworks-bloom/"><img src="../assets/thumbs/fireworks-bloom.webp" alt="fireworks bloom" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/fireworks-bloom/">fireworks bloom</a></strong><br><sub><a href="../effects/explosions/fireworks-bloom.js">code</a> · medium</sub></td>
  </tr>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/stellar-explosion/"><img src="../assets/thumbs/stellar-explosion.webp" alt="stellar explosion magic" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/stellar-explosion/">stellar explosion magic</a></strong><br><sub><a href="../effects/explosions/stellar-explosion.js">code</a> · medium</sub></td>
    <td width="25%"></td>
    <td width="25%"></td>
    <td width="25%"></td>
  </tr>
</table>

<details>
<summary>table view (17 explosions)</summary>

| # | effect | file | load | hook | install |
|---|---|---|---|---|---|
| 13 | [white-hot fireburst](https://00gamedevs.com/en/effects/fire-explosion/) | [`fire-explosion.js`](../effects/explosions/fire-explosion.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add fire-explosion` |
| 14 | [lightning arc burst](https://00gamedevs.com/en/effects/energy-burst/) | [`energy-burst.js`](../effects/explosions/energy-burst.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add energy-burst` |
| 15 | [dust-raising shockwave](https://00gamedevs.com/en/effects/shockwave/) | [`shockwave.js`](../effects/explosions/shockwave.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add shockwave` |
| 16 | [shattering frostburst](https://00gamedevs.com/en/effects/ice-shatter/) | [`ice-shatter.js`](../effects/explosions/ice-shatter.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add ice-shatter` |
| 25 | [surging flame tide](https://00gamedevs.com/en/effects/flame-surge/) | [`flame-surge.js`](../effects/explosions/flame-surge.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add flame-surge` |
| 28 | [vortex lightning strike](https://00gamedevs.com/en/effects/thunder-strike/) | [`thunder-strike.js`](../effects/explosions/thunder-strike.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add thunder-strike` |
| 33 | [breaking tidal surge](https://00gamedevs.com/en/effects/tidal-surge/) | [`tidal-surge.js`](../effects/explosions/tidal-surge.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add tidal-surge` |
| 35 | [astral ring detonation](https://00gamedevs.com/en/effects/astral-convergence/) | [`astral-convergence.js`](../effects/explosions/astral-convergence.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add astral-convergence` |
| 38 | [molten vein fissure](https://00gamedevs.com/en/effects/magma-fissure/) | [`magma-fissure.js`](../effects/explosions/magma-fissure.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add magma-fissure` |
| 43 | [vitality blossom](https://00gamedevs.com/en/effects/revival-bloom/) | [`revival-bloom.js`](../effects/explosions/revival-bloom.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add revival-bloom` |
| 44 | [falling frost spear array](https://00gamedevs.com/en/effects/frost-lance-rain/) | [`frost-lance-rain.js`](../effects/explosions/frost-lance-rain.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add frost-lance-rain` |
| 56 | [billowing airburst](https://00gamedevs.com/en/effects/billowing-airburst/) | [`billowing-airburst.js`](../effects/explosions/billowing-airburst.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add billowing-airburst` |
| 66 | [starfire explosion](https://00gamedevs.com/en/effects/starblade-explosion/) | [`starblade-explosion.js`](../effects/explosions/starblade-explosion.js) | medium (est.) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add starblade-explosion` |
| 68 | [rolling flame burst](https://00gamedevs.com/en/effects/rolling-fireburst/) | [`rolling-fireburst.js`](../effects/explosions/rolling-fireburst.js) | low (est.) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add rolling-fireburst` |
| 69 | [comic ink arcs](https://00gamedevs.com/en/effects/comic-ink-arcs/) | [`comic-ink-arcs.js`](../effects/explosions/comic-ink-arcs.js) | medium (est.) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add comic-ink-arcs` |
| 93 | [fireworks bloom](https://00gamedevs.com/en/effects/fireworks-bloom/) | [`fireworks-bloom.js`](../effects/explosions/fireworks-bloom.js) | medium (p95) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add fireworks-bloom` |
| 98 | [stellar explosion magic](https://00gamedevs.com/en/effects/stellar-explosion/) | [`stellar-explosion.js`](../effects/explosions/stellar-explosion.js) | medium (p95) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add stellar-explosion` |

</details>

## vortices. (4)

<table>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/wind-vortex/"><img src="../assets/thumbs/wind-vortex.webp" alt="leaf-swept vortex" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/wind-vortex/">leaf-swept vortex</a></strong><br><sub><a href="../effects/vortices/wind-vortex.js">code</a> · medium</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/dust-devil/"><img src="../assets/thumbs/dust-devil.webp" alt="sand-swept vortex" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/dust-devil/">sand-swept vortex</a></strong><br><sub><a href="../effects/vortices/dust-devil.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/fire-vortex/"><img src="../assets/thumbs/fire-vortex.webp" alt="flame-swept vortex" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/fire-vortex/">flame-swept vortex</a></strong><br><sub><a href="../effects/vortices/fire-vortex.js">code</a> · medium</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/energy-vortex/"><img src="../assets/thumbs/energy-vortex.webp" alt="runic ring vortex" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/energy-vortex/">runic ring vortex</a></strong><br><sub><a href="../effects/vortices/energy-vortex.js">code</a> · low</sub></td>
  </tr>
</table>

<details>
<summary>table view (4 vortices)</summary>

| # | effect | file | load | hook | install |
|---|---|---|---|---|---|
| 17 | [leaf-swept vortex](https://00gamedevs.com/en/effects/wind-vortex/) | [`wind-vortex.js`](../effects/vortices/wind-vortex.js) | medium (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add wind-vortex` |
| 18 | [sand-swept vortex](https://00gamedevs.com/en/effects/dust-devil/) | [`dust-devil.js`](../effects/vortices/dust-devil.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add dust-devil` |
| 19 | [flame-swept vortex](https://00gamedevs.com/en/effects/fire-vortex/) | [`fire-vortex.js`](../effects/vortices/fire-vortex.js) | medium (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add fire-vortex` |
| 20 | [runic ring vortex](https://00gamedevs.com/en/effects/energy-vortex/) | [`energy-vortex.js`](../effects/vortices/energy-vortex.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add energy-vortex` |

</details>

## smoke. (5)

<table>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/smoke-column/"><img src="../assets/thumbs/smoke-column.webp" alt="billowing smoke column" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/smoke-column/">billowing smoke column</a></strong><br><sub><a href="../effects/smoke/smoke-column.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/ground-fog/"><img src="../assets/thumbs/ground-fog.webp" alt="ground-hugging mist" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/ground-fog/">ground-hugging mist</a></strong><br><sub><a href="../effects/smoke/ground-fog.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/steam-jet/"><img src="../assets/thumbs/steam-jet.webp" alt="rising steam jet" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/steam-jet/">rising steam jet</a></strong><br><sub><a href="../effects/smoke/steam-jet.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/smoke-puff/"><img src="../assets/thumbs/smoke-puff.webp" alt="dispersing smoke puff" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/smoke-puff/">dispersing smoke puff</a></strong><br><sub><a href="../effects/smoke/smoke-puff.js">code</a> · low</sub></td>
  </tr>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/interactive-ground-fog/"><img src="../assets/thumbs/interactive-ground-fog.webp" alt="interactive ground fog" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/interactive-ground-fog/">interactive ground fog</a></strong><br><sub><a href="../effects/smoke/interactive-ground-fog.js">code</a> · medium · fx.render</sub></td>
    <td width="25%"></td>
    <td width="25%"></td>
    <td width="25%"></td>
  </tr>
</table>

<details>
<summary>table view (5 smoke)</summary>

| # | effect | file | load | hook | install |
|---|---|---|---|---|---|
| 21 | [billowing smoke column](https://00gamedevs.com/en/effects/smoke-column/) | [`smoke-column.js`](../effects/smoke/smoke-column.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add smoke-column` |
| 22 | [ground-hugging mist](https://00gamedevs.com/en/effects/ground-fog/) | [`ground-fog.js`](../effects/smoke/ground-fog.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add ground-fog` |
| 23 | [rising steam jet](https://00gamedevs.com/en/effects/steam-jet/) | [`steam-jet.js`](../effects/smoke/steam-jet.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add steam-jet` |
| 24 | [dispersing smoke puff](https://00gamedevs.com/en/effects/smoke-puff/) | [`smoke-puff.js`](../effects/smoke/smoke-puff.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add smoke-puff` |
| 67 | [interactive ground fog](https://00gamedevs.com/en/effects/interactive-ground-fog/) | [`interactive-ground-fog.js`](../effects/smoke/interactive-ground-fog.js) | medium (est.) | `fx.render`* | `npx github:00vchannel/00GameDevs-VFX-Library add interactive-ground-fog` |

</details>

## shields. (4)

<table>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/prism-guard/"><img src="../assets/thumbs/prism-guard.webp" alt="prismatic crystal bulwark" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/prism-guard/">prismatic crystal bulwark</a></strong><br><sub><a href="../effects/shields/prism-guard.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/prism-parry/"><img src="../assets/thumbs/prism-parry.webp" alt="prismatic crystal block" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/prism-parry/">prismatic crystal block</a></strong><br><sub><a href="../effects/shields/prism-parry.js">code</a> · low</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/aegis-weave/"><img src="../assets/thumbs/aegis-weave.webp" alt="aegis weave" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/aegis-weave/">aegis weave</a></strong><br><sub><a href="../effects/shields/aegis-weave.js">code</a> · medium · fx.render</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/ice-shield-study/"><img src="../assets/thumbs/ice-shield-study.webp" alt="crystal ice shield" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/ice-shield-study/">crystal ice shield</a></strong><br><sub><a href="../effects/shields/ice-shield-study.js">code</a> · medium · fx.render</sub></td>
  </tr>
</table>

<details>
<summary>table view (4 shields)</summary>

| # | effect | file | load | hook | install |
|---|---|---|---|---|---|
| 39 | [prismatic crystal bulwark](https://00gamedevs.com/en/effects/prism-guard/) | [`prism-guard.js`](../effects/shields/prism-guard.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add prism-guard` |
| 40 | [prismatic crystal block](https://00gamedevs.com/en/effects/prism-parry/) | [`prism-parry.js`](../effects/shields/prism-parry.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add prism-parry` |
| 63 | [aegis weave](https://00gamedevs.com/en/effects/aegis-weave/) | [`aegis-weave.js`](../effects/shields/aegis-weave.js) | medium (quick) | `fx.render`* | `npx github:00vchannel/00GameDevs-VFX-Library add aegis-weave` |
| 71 | [crystal ice shield](https://00gamedevs.com/en/effects/ice-shield-study/) | [`ice-shield-study.js`](../effects/shields/ice-shield-study.js) | medium (p95) | `fx.render`* | `npx github:00vchannel/00GameDevs-VFX-Library add ice-shield-study` |

</details>

## portals. (1)

<table>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/astral-gate/"><img src="../assets/thumbs/astral-gate.webp" alt="gate of astral tracery" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/astral-gate/">gate of astral tracery</a></strong><br><sub><a href="../effects/portals/astral-gate.js">code</a> · low</sub></td>
    <td width="25%"></td>
    <td width="25%"></td>
    <td width="25%"></td>
  </tr>
</table>

<details>
<summary>table view (1 portals)</summary>

| # | effect | file | load | hook | install |
|---|---|---|---|---|---|
| 41 | [gate of astral tracery](https://00gamedevs.com/en/effects/astral-gate/) | [`astral-gate.js`](../effects/portals/astral-gate.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add astral-gate` |

</details>

## environment. (1)

<table>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/painterly-grass/"><img src="../assets/thumbs/painterly-grass.webp" alt="windswept meadow" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/painterly-grass/">windswept meadow</a></strong><br><sub><a href="../effects/environment/painterly-grass.js">code</a> · low</sub></td>
    <td width="25%"></td>
    <td width="25%"></td>
    <td width="25%"></td>
  </tr>
</table>

<details>
<summary>table view (1 environment)</summary>

| # | effect | file | load | hook | install |
|---|---|---|---|---|---|
| 46 | [windswept meadow](https://00gamedevs.com/en/effects/painterly-grass/) | [`painterly-grass.js`](../effects/environment/painterly-grass.js) | low (quick) | `scene.add` | `npx github:00vchannel/00GameDevs-VFX-Library add painterly-grass` |

</details>

## screen effects. (2)

<table>
  <tr>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/impact-frame/"><img src="../assets/thumbs/impact-frame.webp" alt="impact frame" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/impact-frame/">impact frame</a></strong><br><sub><a href="../effects/screen/impact-frame.js">code</a> · high · composer</sub></td>
    <td width="25%" align="center" valign="top"><a href="https://00gamedevs.com/en/effects/impact-frame-2/"><img src="../assets/thumbs/impact-frame-2.webp" alt="impact frame 2" width="210"></a><br><strong><a href="https://00gamedevs.com/en/effects/impact-frame-2/">impact frame 2</a></strong><br><sub><a href="../effects/screen/impact-frame-2.js">code</a> · high · fx.render</sub></td>
    <td width="25%"></td>
    <td width="25%"></td>
  </tr>
</table>

<details>
<summary>table view (2 screen effects)</summary>

| # | effect | file | load | hook | install |
|---|---|---|---|---|---|
| 61 | [impact frame](https://00gamedevs.com/en/effects/impact-frame/) | [`impact-frame.js`](../effects/screen/impact-frame.js) | high (p95) | `EffectComposer` | `npx github:00vchannel/00GameDevs-VFX-Library add impact-frame` |
| 99 | [impact frame 2](https://00gamedevs.com/en/effects/impact-frame-2/) | [`impact-frame-2.js`](../effects/screen/impact-frame-2.js) | high (p95) | `fx.render`* | `npx github:00vchannel/00GameDevs-VFX-Library add impact-frame-2` |

</details>
