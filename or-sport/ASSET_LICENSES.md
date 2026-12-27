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

## Nature Engine v0.7
Five local CC0 GLBs copied byte-for-byte from verified upstream asset repositories. Kenney models are stylized low-poly, Quaternius CommonTree and Bush are textured stylized models, not photogrammetry. Credits: [Kenney Nature Kit](https://kenney.nl/assets/nature-kit), [pinned upstream README](https://github.com/syuhei176/ai-game-assets/blob/ebfd758dea8db5793c765cc72564efadb36a4ed0/README.md); [Quaternius Stylized Nature MegaKit](https://quaternius.itch.io/stylized-nature-megakit), [pinned upstream CREDITS](https://github.com/anshaneja5/skyline-run/blob/0c41526d8d4130c37c15e219c2c3737fa8cb4ad8/CREDITS.md).
- or-sport/assets/vegetation/pine.glb — Kenney CC0; 17220 bytes; Git blob f1217a9ee5b1d8f2027d39fe6bd151d20be5ab84; [source binary](https://github.com/syuhei176/ai-game-assets/blob/ebfd758dea8db5793c765cc72564efadb36a4ed0/models/environment/tree_pine.glb).
- or-sport/assets/vegetation/palm.glb — Kenney CC0; 13616 bytes; Git blob f9bcf4d90cfde7ef2863258442545e983740b2e4; [source binary](https://github.com/syuhei176/ai-game-assets/blob/ebfd758dea8db5793c765cc72564efadb36a4ed0/models/environment/tree_palm.glb).
- or-sport/assets/vegetation/oak.glb — Kenney CC0; 14644 bytes; Git blob b136723ada4b5574b71f727120ab21fa579bf2fb; [source binary](https://github.com/syuhei176/ai-game-assets/blob/ebfd758dea8db5793c765cc72564efadb36a4ed0/models/environment/tree_oak.glb).
- or-sport/assets/vegetation/common-tree.glb — Quaternius CC0; 332440 bytes; Git blob 828786b4bdb5224a8b3672f5e5d6cebe1c65bd93; [source binary](https://github.com/anshaneja5/skyline-run/blob/0c41526d8d4130c37c15e219c2c3737fa8cb4ad8/public/assets/models/tree3.glb).
- or-sport/assets/vegetation/bush.glb — Quaternius CC0; 108520 bytes; Git blob 84b4153c17e988a658e56d4093b0028d1b034c3f; [source binary](https://github.com/anshaneja5/skyline-run/blob/0c41526d8d4130c37c15e219c2c3737fa8cb4ad8/public/assets/models/bush.glb).

## Urban Reality v0.8
Local Quaternius CC0 assets: [Street Pack license](https://github.com/tilakpatell/tilakverse-assets/blob/85064399bbdacc0e8cc50807179490314bc4ff1c/quaternius/street-pack/License.txt) and [Downtown City MegaKit source credits](https://github.com/anshaneja5/skyline-run/blob/0c41526d8d4130c37c15e219c2c3737fa8cb4ad8/CREDITS.md). Original street props are OBJ/MTL; building is optimized upstream GLB. These are generic stylized assets, not actual Ginza or Heping Island photogrammetry.
- or-sport/assets/architecture/Streetlight_Single.obj — 46472 bytes; 9a439b067fb07fe1c414ca5b2ee1d6bcdae0eebc; [source](https://github.com/tilakpatell/tilakverse-assets/blob/85064399bbdacc0e8cc50807179490314bc4ff1c/quaternius/street-pack/OBJ/Streetlight_Single.obj).
- or-sport/assets/architecture/Streetlight_Single.mtl — 601 bytes; 24ddb3e880ee620162fa2ac24e2f74e5a1ace7a3; [source](https://github.com/tilakpatell/tilakverse-assets/blob/85064399bbdacc0e8cc50807179490314bc4ff1c/quaternius/street-pack/OBJ/Streetlight_Single.mtl).
- or-sport/assets/architecture/TrafficLight.obj — 15634 bytes; 388d3b8f86528419c9bb7dd97a67fa0f6f1873f2; [source](https://github.com/tilakpatell/tilakverse-assets/blob/85064399bbdacc0e8cc50807179490314bc4ff1c/quaternius/street-pack/OBJ/TrafficLight.obj).
- or-sport/assets/architecture/TrafficLight.mtl — 964 bytes; 034c40db3dd0a8b033557a77d74fe3973f9c1743; [source](https://github.com/tilakpatell/tilakverse-assets/blob/85064399bbdacc0e8cc50807179490314bc4ff1c/quaternius/street-pack/OBJ/TrafficLight.mtl).
- or-sport/assets/architecture/Street_Bridge.obj — 43279 bytes; 012732fae39777c680b83afcd670e64e08454e6c; [source](https://github.com/tilakpatell/tilakverse-assets/blob/85064399bbdacc0e8cc50807179490314bc4ff1c/quaternius/street-pack/OBJ/Street_Bridge.obj).
- or-sport/assets/architecture/Street_Bridge.mtl — 773 bytes; ef117f59fc750944eeb7e08c17e761b8958c4a13; [source](https://github.com/tilakpatell/tilakverse-assets/blob/85064399bbdacc0e8cc50807179490314bc4ff1c/quaternius/street-pack/OBJ/Street_Bridge.mtl).
- or-sport/assets/architecture/Sign_NoParking.obj — 8560 bytes; a1807a7358238fba436dbbb4a4bbac613cde0dd5; [source](https://github.com/tilakpatell/tilakverse-assets/blob/85064399bbdacc0e8cc50807179490314bc4ff1c/quaternius/street-pack/OBJ/Sign_NoParking.obj).
- or-sport/assets/architecture/Sign_NoParking.mtl — 784 bytes; e6b2ff8a6309546f6065e2daafdd4f15f06138b9; [source](https://github.com/tilakpatell/tilakverse-assets/blob/85064399bbdacc0e8cc50807179490314bc4ff1c/quaternius/street-pack/OBJ/Sign_NoParking.mtl).
- or-sport/assets/architecture/building-small.glb — 1202148 bytes; 8f8edb201fc44f8b9eb7a4d4778cd1272e28c0e4; [source](https://github.com/anshaneja5/skyline-run/blob/0c41526d8d4130c37c15e219c2c3737fa8cb4ad8/public/assets/models/b_small.glb).

## Environmental Realism v0.9
Five local WebP maps copied byte-for-byte from pinned [upstream ASSETS.md](https://github.com/marginsystems/the-lost-storm/blob/89ec37e9bf6f9ff70f79e72b713c59705fcacdaa/ASSETS.md). Poly Haven Forest Ground 04 (Rob Tuytel, Rico Cilliers) and Gravel Stones (Amal Kumar), CC0. Sky, clouds, grass detail, environment texture and synthesized ambient audio are original code, not recordings or photographic HDRIs.
- or-sport/assets/materials/forest_color.webp — 88250 bytes; 11eb5cc2ac94dca26769869eaa4f13b44d29c7db; [source](https://github.com/marginsystems/the-lost-storm/blob/89ec37e9bf6f9ff70f79e72b713c59705fcacdaa/public/textures/half/forest_color.webp).
- or-sport/assets/materials/forest_normal.webp — 104798 bytes; cbc1655acab02a59d23b1366bf47fed97726b30b; [source](https://github.com/marginsystems/the-lost-storm/blob/89ec37e9bf6f9ff70f79e72b713c59705fcacdaa/public/textures/half/forest_normal.webp).
- or-sport/assets/materials/grit_color.webp — 58304 bytes; ad6909466d246d82a08ebbf8a2445918fa4ec985; [source](https://github.com/marginsystems/the-lost-storm/blob/89ec37e9bf6f9ff70f79e72b713c59705fcacdaa/public/textures/half/grit_color.webp).
- or-sport/assets/materials/grit_normal.webp — 142776 bytes; 47b5035779a5ee802ddb1c2249e20b52782df05f; [source](https://github.com/marginsystems/the-lost-storm/blob/89ec37e9bf6f9ff70f79e72b713c59705fcacdaa/public/textures/half/grit_normal.webp).
- or-sport/assets/materials/grit_orm.webp — 81632 bytes; 764c5ffe063a9c21ab6762df5da548ec7e5cd917; [source](https://github.com/marginsystems/the-lost-storm/blob/89ec37e9bf6f9ff70f79e72b713c59705fcacdaa/public/textures/half/grit_orm.webp).

## v1.1 Model detail
Additional Poly Haven CC0 photogrammetry assets from [pinned source credits](https://github.com/marginsystems/the-lost-storm/blob/89ec37e9bf6f9ff70f79e72b713c59705fcacdaa/ASSETS.md).
- or-sport/assets/rocks/rock-face-01.glb — Dario Barresi; 182496 bytes; b3bace0da9bcc6216c92549cffcf1f046a6242db; [original](https://polyhaven.com/a/rock_face_01), [binary](https://github.com/marginsystems/the-lost-storm/blob/89ec37e9bf6f9ff70f79e72b713c59705fcacdaa/public/models/cave/rock_face_a.glb).
- or-sport/assets/rocks/rock-09.glb — Jenelle van Heerden; 108092 bytes; fe164548304abe2ad3efdd76be715b461c52ca7f; [original](https://polyhaven.com/a/rock_09), [binary](https://github.com/marginsystems/the-lost-storm/blob/89ec37e9bf6f9ff70f79e72b713c59705fcacdaa/public/models/cave/rock_chunk_b.glb).
- or-sport/assets/rocks/rock-moss-set-02.glb — Kless Gyzen; 149440 bytes; 78cf6cea444be94c929e6db534c87684a0f6d797; [original](https://polyhaven.com/a/rock_moss_set_02), [binary](https://github.com/marginsystems/the-lost-storm/blob/89ec37e9bf6f9ff70f79e72b713c59705fcacdaa/public/models/cave/scree_shards.glb).
- or-sport/assets/rocks/root-cluster-01.glb — Jenelle van Heerden, Rico Cilliers; 210084 bytes; ff0c76aaaf1bc19d7f8c2d0571d25f3616a81021; [original](https://polyhaven.com/a/root_cluster_01), [binary](https://github.com/marginsystems/the-lost-storm/blob/89ec37e9bf6f9ff70f79e72b713c59705fcacdaa/public/models/cave/earth_roots_a.glb).
Existing Quaternius athlete reused from ../ball/assets/athlete-quaternius.glb; original foliage, mountain and villa geometry. Not scanned terrain or buildings.

## Golf V1.8.0 地形與街道

- 基隆、台北、花蓮太魯閣、澎湖、香港為 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，衍生資料庫以 ODbL 1.0 提供，詳見[可下載圖資和授權](assets/regions/README.md)。
- 東京採用[日本國土地理院向量圖資加工](assets/tokyo/README.md)。
- 區域球場高程由 [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) 重採樣。[原始資料來源與授權](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)

## Golf V1.9.0 東亞球場、動物與推桿場

上海、京都大阪、南京的圖資來源與比例列在 [區域地圖資料](assets/regions/README.md)。東京新增本鄉到淺草的道路及建築同樣採用國土地理院 Vector。景觀地標為遊戲建模。

[動物模型清單](assets/wildlife-cc0/README.md)列出飛燕、鹿、綿羊和雞的原始作者、來源及 CC0 授權。推桿訓練場的建築與遊戲路線由程式建模。

## Golf V2.0.2 長線球場景觀

[場景素材清單](assets/field/README.md)列出 Poly Haven 的六個模型、兩種樹木、九組地表與建築材質、四組天空的原始作者、來源、CC0 授權與加工方式。街道和建築輪廓的資料來源見[區域圖資與授權](assets/regions/README.md)。

## Golf V2.1.0 世界巡迴新球場

倫敦、開普敦、拉斯維加斯、澳門、台南、重慶、高雄及邁阿密的街道、水系、綠地和建物外框 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。衍生圖資採 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。高程取自 [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)。各地摘錄、格距及調整詳見[區域地圖資料](assets/regions/README.md)。地標由程式建模，選場縮圖取自遊戲畫面，沿用[場景素材清單](assets/field/README.md)中的天空、植栽和表面材質。

## 00GameDevs VFX Library（程序式 3D 特效）

- 100 款特效及 39 個共用 JavaScript runtime 模組，MIT，作者 00GameDevs (@00vchannel)。固定 [上游 commit 2063c0566506](https://github.com/00vchannel/00GameDevs-VFX-Library/tree/2063c0566506f07b13683a44d5ee2d035ed3058b)。
- 本地 [素材目錄](assets/vfx/00gamedevs/catalog.html)、[LICENSE](assets/vfx/00gamedevs/LICENSE)、[NOTICE](assets/vfx/00gamedevs/NOTICE.md)。原始 JS 雜湊已核對；未匯入宣傳素材或原站品牌 UI。
- Three.js r186+，建議 r187；不直接混用現有 r170 遊戲。匯入素材，不代表已完成遊戲整合或瀏覽器實測。

## OR 共用 3D 建模素材庫

[模型目錄](assets/model-library/catalog.json)保留來源、Git blob SHA、授權及重用狀態。EXODUS 專案限定授權僅索引，未授予跨遊戲使用權。程序式來源尚未拆分或實機測試。

## OR Humanoid CC0

[Humanoid package](assets/model-library/packages/or-humanoid/README.md)：Quaternius CC0 65-joint base + 3 material derivatives; KayKit CC0 mannequin and eight animation groups. Original notices retained. Mixamo is not CC0; only semantic mapping is published, not Adobe raw files. Actual retargeting and device QA pending.

## Mixamo 受限來源

Mixamo 非 CC0。可用於符合 Adobe 條款的成品遊戲；不得將原始角色或動畫作為公開可下載素材庫重新散布。請使用自己的 Adobe 帳號下載，於私有工作區管理，發佈前審查。
[Adobe FAQ](https://helpx.adobe.com/tw/creative-cloud/faq/mixamo-faq.html) · [OR 使用規則](assets/model-library/packages/mixamo-restricted/README.md)

## AAA 擴充素材

[AAA 資產來源與管線](assets/model-library/aaa/README.md)。Kenney 模型與音效 CC0；Khronos 個別模型 CC0 或 CC BY 4.0；[必要署名](assets/model-library/aaa/CREDITS.md)。外部索引並非已取得所有素材或授權。CC BY 使用時須提醒並保存署名及修改記錄。

## 00GameDevs 官網匯出物件與 Shader

[來源與匯入流程](assets/model-library/packages/00gamedevs-web/README.md)。原始匯出程式 MIT，保留原始授權及第三方聲明。官網 UI、品牌不屬授權範圍。已登錄但未校驗下載的項目不得當作本地素材使用。

## AAA 人物與街景 CC0 套件

[來源及匯入規格](assets/model-library/aaa/packages/people-streets/README.md)：Kenney 與 Kay Lousberg 的 CC0 模型保留原始授權和來源，按固定 Git SHA 校驗。材質／骨架修改及遊戲整合另行 QA。Mixamo 規則不變。

## AAA 寫實人體與街景材質

[素材包](assets/model-library/aaa/packages/realism/README.md)：MakeHuman／MPFB 與 CharacterCreator 僅匯入 CC0 資料，Khronos CC BY 道具保留作者及授權連結；ambientCG CC0 材質。Mixamo 相容骨架不代表 Adobe 原始素材。實際匯入以 catalog.json 為準。
