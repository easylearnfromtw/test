# Golf 2.0.2 場景素材

下列模型、材質與全景天空取自 [Poly Haven](https://polyhaven.com/license)，原始素材均以 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 釋出。遊戲依球場載入本機檔案。道路、建築輪廓與高程另見[區域圖資與授權](../regions/README.md)。球場景觀為重建與創作，素材拍攝地可能與球場不同。

## 八座長線球場

以下為遊戲引擎渲染的場景，點選圖片可進入對應球場。

| 冰島 · 斯科加瀑布極光夜 | 萬里長城 · 慕田峪 |
| --- | --- |
| [![斯科加瀑布](../course-views/iceland.jpg)](https://easylearnfromtw.github.io/test/or-sport/golf?course=iceland&v=203) | [![慕田峪](../course-views/mutianyu.jpg)](https://easylearnfromtw.github.io/test/or-sport/golf?course=mutianyu&v=202) |
| **紐約 · 時代廣場** | **底特律 · 文藝復興中心** |
| [![時代廣場](../course-views/newyork.jpg)](https://easylearnfromtw.github.io/test/or-sport/golf?course=newyork&hole=6&v=202) | [![文藝復興中心](../course-views/detroit.jpg)](https://easylearnfromtw.github.io/test/or-sport/golf?course=detroit&hole=9&v=202) |
| **北京故宮 · 太和殿** | **羅馬 · 競技場** |
| [![太和殿](../course-views/forbidden.jpg)](https://easylearnfromtw.github.io/test/or-sport/golf?course=forbidden&v=202a) | [![競技場](../course-views/colosseum.jpg)](https://easylearnfromtw.github.io/test/or-sport/golf?course=colosseum&v=202) |
| **巴黎 · 凱旋門** | **巴黎 · 羅浮宮** |
| [![凱旋門](../course-views/etoile.jpg)](https://easylearnfromtw.github.io/test/or-sport/golf?course=etoile&v=202) | [![羅浮宮](../course-views/pyramid.jpg)](https://easylearnfromtw.github.io/test/or-sport/golf?course=pyramid&v=202) |

## 街景與自然模型

用 Blender 簡化網格，將貼圖嵌入 GLB。兩種樹木用不同角度渲染成帶透明通道的雙視圖貼圖，供遠近林木共用。

| 遊戲檔案 | 原始素材 | 作者 |
| --- | --- | --- |
| `lantern.glb` | [Street Lamp 01](https://polyhaven.com/a/street_lamp_01) | Josh Dean |
| `bench.glb` | [Painted Wooden Bench](https://polyhaven.com/a/painted_wooden_bench) | Kirill Sannikov |
| `hydrant.glb` | [Fire Hydrant](https://polyhaven.com/a/fire_hydrant) | Gonçalo Felício |
| `grass.glb` | [Grass Bermuda 01](https://polyhaven.com/a/grass_bermuda_01) | Rico Cilliers |
| `shrub.glb` | [Shrub 02](https://polyhaven.com/a/shrub_02) | Rico Cilliers |
| `cliff.glb` | [Coastal Cliff 01](https://polyhaven.com/a/coastal_cliff_01) | Rob Tuytel、Rico Cilliers |
| `fir.webp` | [Fir Sapling Medium](https://polyhaven.com/a/fir_sapling_medium) | Rob Tuytel、Rico Cilliers |
| `broadleaf.webp` | [Tree Small 02](https://polyhaven.com/a/tree_small_02) | Rico Cilliers |

## 場地與建築材質

取用漫反射與 OpenGL 切線空間法線貼圖，縮小至 768 和 512 像素並轉存 WebP。屋瓦僅取用漫反射。

| 遊戲檔案 | 原始素材 | 作者 |
| --- | --- | --- |
| `turf.webp`、`turf-n.webp` | [Grass Ground](https://polyhaven.com/a/grass_ground) | Charlotte Baglioni |
| `brick.webp`、`brick-n.webp` | [Brick Wall 08](https://polyhaven.com/a/brick_wall_08) | Amal Kumar |
| `lava.webp`、`lava-n.webp` | [Mossy Rock](https://polyhaven.com/a/mossy_rock) | Rob Tuytel |
| `stone.webp`、`stone-n.webp` | [White Sandstone Bricks 03](https://polyhaven.com/a/white_sandstone_bricks_03) | Rob Tuytel |
| `ancient.webp`、`ancient-n.webp` | [Castle Brick 01](https://polyhaven.com/a/castle_brick_01) | Rob Tuytel |
| `asphalt.webp`、`asphalt-n.webp` | [Asphalt 02](https://polyhaven.com/a/asphalt_02) | Rob Tuytel |
| `plaza.webp`、`plaza-n.webp` | [Concrete Pavement 02](https://polyhaven.com/a/concrete_pavement_02) | Charlotte Baglioni |
| `cobble.webp`、`cobble-n.webp` | [Cobblestone Floor 08](https://polyhaven.com/a/cobblestone_floor_08) | Rob Tuytel |
| `roof.webp` | [Grey Roof Tiles](https://polyhaven.com/a/grey_roof_tiles) | Rob Tuytel |

## 天空

以 Blender 做 HDRI 色調映射，擷取上半球並轉存 2048 × 512 WebP。

| 遊戲檔案 | 原始素材 | 作者 |
| --- | --- | --- |
| `day.webp` | [Kloofendal 48d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) | Greg Zaal、Jarod Guest |
| `dusk.webp` | [Belfast Sunset (Pure Sky)](https://polyhaven.com/a/belfast_sunset_puresky) | Greg Zaal、Dimitrios Savva、Jarod Guest |
| `night.webp` | [Qwantani Night (Pure Sky)](https://polyhaven.com/a/qwantani_night_puresky) | Greg Zaal、Jarod Guest |
| `overcast.webp` | [Kloofendal Overcast (Pure Sky)](https://polyhaven.com/a/kloofendal_overcast_puresky) | Greg Zaal |
