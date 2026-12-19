# Golf 區域球場圖資

基隆、台北、花蓮太魯閣、澎湖和香港採公尺座標。每洞前後沿用同一個地理位置，球道可從「巡覽」查看。世界範圍涵蓋各地周邊，精細的街道和建築集中於擊球路線附近。球道有界外規則。遊戲不適用於導航、測量或規劃登山行程。

## 道路、水域、綠地、建築外框與地標位置

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。
採用 Geofabrik 的[台灣](https://download.geofabrik.de/asia/taiwan.html)及[香港](https://download.geofabrik.de/asia/china/hong-kong.html)公開摘錄。各區的 `street.json` 為裁切、簡化、投影及篩選後的衍生資料庫，依 [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。可從本目錄直接下載同一份機器可讀資料。

- `roads` 先記錄按道路類型推估的寬度，接著記錄折線的 X、Z 座標對。
- `blocks` 第一個數為建築高度或樓層推估值，缺少時為 0，後續的座標對為閉合外框。
- `water`、`parks` 以座標對代表水域、綠地邊界。`bends` 是依路網簡化的球道轉折，空陣列由遊戲產生彎道。
- 座標原點與起訖點見 [regional-routes.js](../../engine/regional-routes.js)，X 軸向東，Z 軸向南。基隆沿用原有網址識別碼 heping。

## 高程

`elevation.bin` 來自 [Mapzen Terrain Tiles on AWS](https://registry.opendata.aws/terrain-tiles/)，使用 Terrarium 格式第 12 級資料。來源包括 NASA SRTM 及其他公開地形資料，詳見 [Mapzen 地形資料來源與授權](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。東京亦使用相同格式。

依公尺座標重採樣至約 45 公尺的格距，從西北角向東逐列排列，儲存為 little-endian 有號 16 位整數。格點數為 `(nx + 1) × (nz + 1)`，每一單位為 0.25 公尺。海岸雜訊已清理。遊戲會調整球道坡度、橋面、發球臺與果嶺，並在近景細分網格。

## 遊戲場景

旅程的水平尺度以實地經緯度換算。建築缺少的高度、補充街屋、外牆、店招、球場設施、植被及地標造型由程式建模。台北雙星為完工想像，天壇大佛為依手勢與材質參考重新設計的立體雕像。場景和路線不代表實際道路通行狀態。

上海、南京和京都大阪的道路、水體、公園與建物輪廓分別取自 Geofabrik 的[上海](https://download.geofabrik.de/asia/china/shanghai.html)、[江蘇](https://download.geofabrik.de/asia/china/jiangsu.html)與[日本關西](https://download.geofabrik.de/asia/japan/kansai.html)摘錄。上海使用約 58% 水平比例，京都大阪使用約 88%，南京採公尺投影原尺度。源資料缺少高度時按場地建模。球場以圖資、景觀和建築外形重現遊戲街景，另設果嶺、發球臺及可打的轉折。

### 上海與南京街景

兩地的 `street.json` 保留同一批 OpenStreetMap 摘錄中的道路名稱、類型、車道數、路面、路口和建築標籤，資料收在 `city` 欄位。道路及建築標籤依各自陣列的索引對應。`crossings` 為路口與行人穿越點的投影座標。主要鋪面與路標由這批資料定位，門面、車輛和部分沿街街屋為場景建模。

兩地的都市高程經鄰域低分位數與平滑處理，以減少高程網格中的屋頂凸起，保留南京鐘山外圍的地形。上海水面依河道輪廓分隔，場地仍沿原有比例與前後洞路線。
