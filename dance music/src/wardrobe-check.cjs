// Run after npm ci in src. Drive the actual stage rig without a GPU.
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const T = require('three')
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8')
const browser = {orchidProgress: {prices: {}, owns: () => true}}
let now = 0
// Simulate both a late atlas load and an already cached image.
let atlas
class TestImage extends EventTarget {
  naturalWidth = 0
  set src(url) { if (url.includes('dailuwei-skin')) atlas = this }
}
new Function('window', 'document', 'performance', 'Image', read('../wardrobe.js'))(
  browser, {getElementById: () => null}, {now: () => now}, TestImage
)
const wardrobe = browser.orchidWardrobe
const stage = read('stage.js')
const model = new Function('T', 'window',
  stage.slice(stage.indexOf('const V='), stage.indexOf('function smoothOrchidShot')) + '\nreturn model'
)(T, browser)

for (const id of ['ace', 'dailuwei', 'lebronbron']) {
  for (const side of [0, -1, 1]) {
    wardrobe.resetExpression()
    assert(wardrobe.choose(side ? 'backup' : 'main', id))
    const scene = new T.Scene()
    const animate = model(scene, side)
    const actor = scene.children[0]
    assert.equal(actor.userData.orchidOutfit, id)
    const spread = 2.085
    const shot = wardrobe.frameShot({height: 5, elevation: 1}, 1, spread)
    const visible = () => {
      const ids = []
      actor.traverseVisible(o => {if (o.isMesh) ids.push(o.id)})
      return ids.join()
    }
    const pose = (beat, move, slip = null) => {
      for (let i = 8; i >= 0; --i) animate(beat - i * .08, move, 1, spread, slip, {})
      scene.updateMatrixWorld(true)
      actor.traverse(o => assert(o.matrixWorld.elements.every(Number.isFinite)))
    }
    pose(2, -1)
    const stockings = actor.children.filter(o => o.userData.paddedLeg)
    assert.equal(stockings.length, id === 'ace' ? 2 : 0)
    let disposedTextures = 0
    const activeFace = () => {
      const panels = []
      actor.traverseVisible(o => {
        if (!o.material?.map || o.material.map.image !== atlas) return
        const {uv, position} = o.geometry.attributes
        assert.equal(uv.count, position.count)
        const panel = Math.floor(uv.getX(0) * 3)
        for (let i = 0; i < uv.count; i++) {
          assert.equal(Math.floor(uv.getX(i) * 3), panel)
          assert(uv.getY(i) >= 0 && uv.getY(i) <= 1)
        }
        panels.push(panel)
      })
      return panels
    }
    if (id === 'dailuwei') {
      if (!side) {
        assert.deepEqual(activeFace(), [])
        atlas.naturalWidth = 1800
        atlas.dispatchEvent(new Event('load'))
      }
      assert.deepEqual(activeFace(), [0])
      actor.traverseVisible(o => o.material?.map?.addEventListener('dispose', () => disposedTextures++))
    }
    const neutral = visible()
    const buffers = new Set()
    actor.traverse(o => {
      if (!o.isMesh || !o.material.vertexColors) return
      buffers.add(o.geometry)
      for (const attr of Object.values(o.geometry.attributes)) assert(attr.array.every(Number.isFinite))
      assert(o.geometry.index.array.every(i => i < o.geometry.attributes.position.count))
      o.geometry.addEventListener('dispose', () => buffers.delete(o.geometry))
    })
    assert(buffers.size > 0)
    wardrobe.onPerfect(3)
    now += 300
    pose(4, 2)
    if (id === 'dailuwei') assert.deepEqual(activeFace(), [side ? 0 : 1])
    const smile = visible()
    assert.equal(smile === neutral, side !== 0)
    wardrobe.onFall()
    pose(6, -1, {downAge: 1, side: 1})
    assert.equal(visible() === neutral, side !== 0)
    if (id === 'dailuwei') assert.deepEqual(activeFace(), [side ? 0 : 2])
    if (!side) assert.notEqual(visible(), smile)
    now += 2000
    for (const move of [0, 1, 2, 3]) {
      for (const beat of [2, 2.5, 3.5, 8]) {
        pose(beat, move)
        assert.equal(visible(), neutral)
        for (const leg of stockings) {
          assert.equal(leg.children.length, 1)
          const {position, normal} = leg.children[0].geometry.attributes
          assert(normal.array.every(Number.isFinite))
          assert(position.array.every(Number.isFinite))
          for (let j = 0; j < position.count; j++) assert(position.getY(j) >= 0)
        }
        const bounds = new T.Box3().setFromObject(actor, true)
        const edge = Math.max(-bounds.min.x, bounds.max.x)
        assert(edge < shot.height / 2, id+' exceeds front frame at '+beat+' / '+move+' / '+side+' / '+edge)
      }
    }
    actor.userData.orchidDispose()
    assert.equal(buffers.size, 0)
    if (id === 'dailuwei') assert.equal(disposedTextures, 1)
    console.log(id, side, 'passed')
  }
}
