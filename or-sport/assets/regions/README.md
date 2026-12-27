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

### 冰島南岸、紐約與底特律

三地使用公尺投影，起點、各洞銜接位置與地圖範圍見 [atlantic-routes.js](../../engine/atlantic-routes.js)。長度按實際球道折線計算。建築與街道集中在球道周圍，為擊球保留通道。地標以遊戲模型重建，缺少樓層或高度的建物按周圍街區估算。

- 道路、街名、水體、綠地和建築輪廓 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，取自 Geofabrik 的[冰島](https://download.geofabrik.de/europe/iceland.html)、[密西根州](https://download.geofabrik.de/north-america/us/michigan.html)及 BBBike 的[紐約](https://download.bbbike.org/osm/bbbike/NewYork/)摘錄。三地的 `street.json` 衍生資料庫依 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。
- 高程使用上述 Mapzen Terrarium 第 12 級資料，重採樣至約 32 公尺格距。紐約及底特律平滑都市屋頂雜訊。底特律以約海拔 175 公尺的河面作為場內零點，計算空氣密度時加回海拔。冰島南岸校正海岸基準並局部重塑燈塔海岬和斯科加瀑布的落差。
- 麥克阿瑟橋的橋面和橋下河道分開判定。瀑布、玄武岩柱、冰舌、海拱、世貿一號樓塔身與大使橋使用同一套三角網格渲染和計算碰撞。

### 五座地標長線球場

每座長線球場有 18 洞。一般賽事採公尺投影，前一洞果嶺接下一洞發球點。地標起訖位置與場地範圍見 [heritage-routes.js](../../engine/heritage-routes.js)。推桿訓練沿用獨立的局部場景、限桿和停球目標。

| 球場 | 長線識別碼 | 推桿識別碼 | 路線 |
| --- | --- | --- | --- |
| 羅馬競技場 | colosseum | rome | 內場、台伯河、老城、聖彼得廣場 |
| 巴黎凱旋門 | etoile | arc | 凱旋門頂、蒙梭公園、歌劇院、蒙馬特 |
| 萬里長城 | mutianyu | wall | 慕田峪至箭扣一帶山脊 |
| 北京故宮 | forbidden | palace | 太和殿南簷、景山、北海、什剎海、雍和宮 |
| 羅浮宮玻璃金字塔 | pyramid | louvre | 拿破崙庭院、塞納河、左岸、艾菲爾鐵塔 |

街道、建物外框、綠地、水系與長城走向 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。資料取自 Geofabrik 的[義大利中部](https://download.geofabrik.de/europe/italy/centro.html)、[北京](https://download.geofabrik.de/asia/china/beijing.html)和 BBBike 的[巴黎](https://download.bbbike.org/osm/bbbike/Paris/)摘錄。各區的 `street.json` 為簡化、投影與篩選後的衍生資料庫，依 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。塞納河與台伯河部分岸線依水道中心線和估計寬度重建。

高程使用上述 Mapzen Terrarium 第 12 級資料，格距約 32 公尺。城市平滑屋頂雜訊後，以當地水面近似高度為零點，計算空氣密度與顯示海拔時加回基準。競技場出入口、宮殿屋頂、橋面和塔下果嶺均為遊戲設計。長城以圖資中的城牆折線取樣，簡化急彎並調整寬度及坡度，敵樓依擊球安全距離配置。沿途建築、樹木和地標為程式化重建。

## 吉薩・古夫金字塔

範圍約 6.2 × 5.4 公里，以古夫金字塔為中心。道路、建築、遺址外框（`ruins`）等取自 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，經 [BBBike Cairo](https://download.bbbike.org/osm/bbbike/Cairo/) 取得，裁切、簡化並移除與球道或地標重疊的建物及遺址。`giza/street.json` 衍生資料庫以 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。
高程來自 [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)（Terrarium，約 32 公尺取樣），已修平塔基以免重複計算建物高度。金字塔、獅身人面像及神殿為遊戲近似模型。18 洞球道和沙丘起伏是原創設計。

### 月夜與柱廊

柱廊、阿努比斯守像、王座、駝隊與西側砂岩峽谷屬於球場創作。柱身字形用於裝飾，無特定文意。滿月的視直徑為配合開球構圖而放大。

- `giza/moon.jpg` 取自 [NASA Scientific Visualization Studio, Moon Phase and Libration, 2024](https://svs.gsfc.nasa.gov/5187/) 第 610 幀。製作為 NASA’s Scientific Visualization Studio, Ernie Wright，月球資料來自 Lunar Reconnaissance Orbiter。
- `giza/signs.ttf` 是 [Noto Sans Egyptian Hieroglyphs](https://github.com/google/fonts/tree/main/ofl/notosansegyptianhieroglyphs) 的字形子集。Copyright 2022 The Noto Project Authors，使用 [SIL Open Font License 1.1](giza/OFL.txt)。

### 倫敦、開普敦、拉斯維加斯、澳門、台南、高雄、重慶與邁阿密

這八座場地各有 18 洞。起訖點與投影中心見 [voyage-routes.js](../../engine/voyage-routes.js)。每洞的果嶺接續下一洞的發球臺。路線長度按球道中心線計算。以 `golf.html?course=miami` 可直接進入球場，附加 `&hole=2` 可單獨遊玩第二洞。

| 球場 | 識別碼 | 長度 | 起點與終點 |
| --- | --- | ---: | --- |
| 英國・倫敦 | london | 8.5 km | 泰晤士河南岸至倫敦塔橋 |
| 南非・開普敦 | capetown | 11.8 km | 綠點海濱至桌山纜車下站 |
| 拉斯維加斯 | lasvegas | 11.0 km | 大道南端至巨型球幕 |
| 澳門 | macau | 13.5 km | 大三巴街至路氹金光大道 |
| 台南 | tainan | 18.0 km | 安平老街至奇美博物館 |
| 高雄 | kaohsiung | 16.1 km | 蓮池潭至八五大樓 |
| 重慶 | chongqing | 9.9 km | 嘉陵江濱江路至李子壩 |
| 邁阿密 | miami | 11.5 km | 南灘至布里克爾金融區 |

道路、水體、綠地及建築輪廓 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)。來源為 Geofabrik 的[大倫敦](https://download.geofabrik.de/europe/united-kingdom/england/greater-london.html)、[內華達州](https://download.geofabrik.de/north-america/us/nevada.html)、[澳門](https://download.geofabrik.de/asia/china/macau.html)、[台灣](https://download.geofabrik.de/asia/taiwan.html)、[重慶](https://download.geofabrik.de/asia/china/chongqing.html)與 BBBike 的[開普敦](https://download.bbbike.org/osm/bbbike/CapeTown/)和[邁阿密](https://download.bbbike.org/osm/bbbike/Miami/)摘錄。各場地的 `street.json` 為投影、簡化與裁切後的衍生資料庫，依 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。建築和街道的細節集中在球道沿線。部分高度、外觀和街屋為估算與場景創作。

高程使用上述 Mapzen Terrarium 第 12 級資料，重採樣至約 22 公尺格距。都市區平滑屋頂雜訊，橋面與水面分開處理。重慶及拉斯維加斯分別以海拔 155 與 550 公尺為區域零點。果嶺、坡度、岸線、橋接道路和球道彎折經遊戲調整。

地標由各地的 `*-landmarks.js` 程式建模，網格同時供畫面和碰撞使用。噴泉水花和光柱僅用於顯示。八張選場圖片皆為遊戲內場景取景。
