# 台北市街區與開放資產

## 地圖

© [OpenStreetMap 貢獻者](https://www.openstreetmap.org/copyright)。來源是 [Geofabrik 台灣摘錄](https://download.geofabrik.de/asia/taiwan.html)。本目錄直接提供 [街道衍生資料庫](streets.bin)，依 [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 授權。分享衍生資料庫時，請保留作者、授權及可取得資料的連結。版本、擷取日、雜湊與統計見 [source.json](source.json)。

檔案採 gzip 壓縮的 UTF-8 JSON。每筆數字以松山機場附近 121.5519°E、25.0630°N 為原點，東向為 X，北向為 Z。用固定的每度公尺數做局部近似。距離接近現實比例。投影、取整、過濾、遊戲化站點及建物簡化都會產生誤差。

| 欄位 | 格式及限制 |
| --- | --- |
| border | 行政邊界主要多邊形的簡化頂點，沒有重建高程 |
| roads | 道路寬度、橋梁旗標、路名索引、連續 X、Z 公尺座標。寬度依道路分類推估，排除部分隧道及私人道路 |
| names | 路名表 |
| houses | 建物中心 X、Z、寬深分米、角度毫弧度、層數。以面積縮放的旋轉外框近似，缺層數時按位置生成。無完整地籍或寫實立面 |
| rivers | 估計河寬、河名、河道中心線 X、Z。僅涵蓋選取河流，沒有實際測深資料 |
| metro | 文湖線站名與站點 X、Z。轉乘點調到鄰近可達道路，站間採簡化連線。救援線為虛構設定 |

重建工具採 Python 3.12、osmium 4.4.0、Shapely 2.2.0 與 NumPy。osmium 用來讀取 OSM PBF，Shapely 與 NumPy 用來整理邊界、簡化折線與計算建物方向。這些是離線工具，遊戲本身不必安裝。

從 GUN 目錄執行 `python tools/taipei.py /path/to/taiwan-261215.osm.pbf /tmp/tpe-local-cache`。請使用自己產生的空白暫存路徑，版本不同時更換路徑。只使用來自可信來源的原始 PBF，切勿載入外部 pickle 暫存檔。Geofabrik 可能不再提供舊的每日版本，改用新版本時需重新驗證地圖與雜湊。

## 模型

[Poly Haven](https://polyhaven.com/license) 的街燈、垃圾袋、覆蓋防塵布的汽車及老鼠採 CC0 1.0。作者、來源與每個檔案的輸入及輸出摘要在 [models.json](models.json)。以 `python tools/pack-cc0.py /tmp/tpe-polyhaven` 下載與重封裝。保留網格、UV、法線及基礎色貼圖。未散布競品截圖、街景照片或參考圖原檔。角色與駕駛艙為本遊戲的程序模型。

## 衛星高程圖

[Copernicus GLO-30](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM) 衍生資料，使用 [AWS 開放資料鏡像](https://registry.opendata.aws/copernicus-dem/) N24E121 與 N25E121。必要標示如下。

> produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.

[來源、輸入與輸出 SHA-256](relief.json)。離線使用 Python 3、NumPy、Pillow 執行 `python tools/relief.py`。按遊戲座標取樣 30 公尺格網，由坡向、高度和坡度產生陰影色階。這是數值地表模型，會受到建築物和植被影響。遊戲在讀取地圖後疊加 OSM 線段和站點，並未使用衛星真彩照片或逐棟測量資料。

## 新增的 CC0 物件

[模型來源和作者](models.json) · [驗收圖](../../docs/screens/field-props.webp)

長程模式按建物寬度、隨機種子、鄰棟間距和路寬選擇配電箱、手推車、鐵桶、長椅、紙箱或塑膠籃。使用與物件對齊的矩形碰撞，模型未載入時仍保留碰撞。彈藥箱、醫療箱及工具箱分別對應彈藥、醫療及現金拾取區。模型採 1K 基礎色貼圖，未封裝完整的金屬度、粗糙度或法線貼圖。
