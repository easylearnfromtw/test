# First-person hand mesh
Derived for EXODUS from the author-authorized hand asset in
`../author-authorized-converted/first-person-hand-preview.glb`. This is not a CC0
asset. `HandGrip` and `HandOpen` are Blender-baked shapes from the supplied rig,
using one valid weighted hand and mirroring it in the renderer for the other
side. `hands-skin.glb` uses a matte skin material; the renderer joins the
pose-specific wrist rim to a tapered sleeve. The old glove mesh is kept for
previous builds. Gameplay mechanics and controls are unchanged. The previous procedural hands remain as a load-error and Canvas
fallback.

## 第一人稱握持模型

`hands-fitted.glb` 是遊戲既有授權素材 `hands-skin.glb` 的衍生版本，沿用原授權。請勿以 CC0 重新發行。用 Blender 4.3.2 從 GUN 目錄執行 `blender -b -t 2 -P tools/hand-bake.py`。腳本焊接接縫、重建部分四邊面、做兩級曲面細分，以每頂點 24 條半球射線計算 28 mm 內的環境遮蔽，輸出至 COLOR_0。未啟用 Draco。

握持姿勢輸出 9,154 頂點、16,944 三角面，另有張手姿勢。握持點以模型底部中心為基準，利用相同的縮放、偏航與旋轉去定位掌心。握把與手同動，換彈時左手另有位移。袖口、腕帶和手錶為即時幾何。姿勢仍為烘焙網格，未提供逐指碰撞或骨架反向運動學。Canvas 路徑保留簡化手部。

使用 `CHROMIUM=/usr/bin/chromium SHOTS=/tmp/hands node tests/grip-browser.cjs` 檢查七種視角。請先建立輸出目錄。近照使用中性背景和遊戲繪製程式，便於檢查手指、袖口和握把是否分離。

## IRIS foreground parts

The three original accessories `iris-halo.glb`, `iris-lily.glb` and
`iris-reed.glb` are generated using only the mesh profiles in
`tools/iris.py`. Run `blender -b -t 2 -P tools/iris.py` from GUN with
Blender 4.3. They contain no third-party geometry or textures. Keep the
socket origin when importing these parts. They layer over the existing
sidearm, blade and club. The hand and the base weapons retain their
respective licenses.

The brass pan is a separate CC0 asset by Rico Cilliers from
[Poly Haven](https://polyhaven.com/a/brass_pan_01). The importer preserves
the source mesh and base color, rotating the node for upright use.
See `../taipei/models.json` for the exact sources and checksums.

## M-06 articulated arm

The original M-06 uses three additional Blender meshes generated in
`tools/iris.py`. The palm and cuff are in `iris-aegis.glb`. Each of three
fingers reuses `iris-servo.glb` and `iris-talon.glb`. Their local origins
are the two hinge centres. The joint spacing in `combat.js` matches the
112-unit pitch in Blender after conversion to metres. All geometry and
materials are generated locally without external textures.

Mk II uses rounded cross sections and weighted normals. Contact occlusion is
baked per rigid link into a vertex color attribute. Blender 4.3 exports a
white COLOR_0 followed by the Contact channel in COLOR_1 for these meshes.
The loader batches finishes per link and uses one 256 × 512 texture for
the two instrument faces and casing labels. Dynamic leads follow the
outside joints. Hold V on slot 6 to inspect the assembly.

The revised Halo chassis uses the same weighted normals and Contact bake
as the M-06 links. Run `blender -b -t 2 -P tools/iris.py -- --halo-only`
to regenerate this part alone. The nine material groups are combined into
one indexed draw at load time. The moving power cell is generated in
`drawPowerCell` in index.html and is excluded from static occlusion.
