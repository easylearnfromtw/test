# 灰城撤離 V3.0　台北長程撤離驗證

這是 GitHub 功能分支上的可玩原型。沿用現有靜態 HTML、JavaScript、WebGL 2 與相容模式，沒有加入遊戲執行依賴。台北長程需 WebGL 2 和瀏覽器 gzip 解壓，舊版 Canvas 可玩 12 分鐘松山模式。45 分鐘、起點分布、河寬、救援交通與虛構災害的數值是這版的設計選擇。

## 實機畫面

| 雨後街道 | 左駕座艙 |
| --- | --- |
| ![復興南路](docs/screens/city.webp) | ![汽車](docs/screens/cockpit.webp) |
| 民俗異常體 | 破樓寄生體 |
| ![五種怪物](docs/screens/folklore.webp) | ![觸手](docs/screens/eye.webp) |
| 爆炸與火場 | 都市巨獸 |
| ![火場](docs/screens/blast.webp) | ![巨大異常體](docs/screens/giant.webp) |
| 河中巨臉 | 河底氧氣表 |
| ![河面](docs/screens/river.webp) | ![潛水](docs/screens/dive.webp) |
| 角落怪臉 | 捷運救援線 |
| ![室內](docs/screens/room.webp) | ![隧道](docs/screens/metro.webp) |

上圖由 Chromium 以 1120 × 630 直接渲染，再轉成 WebP。使用固定時間、測試鏡位和演員站位，有些畫面隱藏 HUD。民俗怪物合照是測試排演。實際遊戲的出生點與遭遇順序不同。

## 對照與調整

只查閱公開圖像與使用者參考圖。圖像沒有被匯入遊戲，也沒有把競品當成效能實測。

| 畫面來源 | 我檢查的問題與改動 | 仍有的差距 |
| --- | --- | --- |
| [Apex Legends 官方商店圖片](https://store.steampowered.com/app/1172470/) | 小地圖原先擋住倒數下方資訊。縮減重複距離文字，分開顯示追擊、轉乘、氧氣與車況 | 部分窄螢幕未驗證，角色動作細節有限 |
| [PUBG 官方商店圖片](https://store.steampowered.com/app/578080/) 與使用者提供的火場照 | 爆炸有瞬間亮光、熱核心、煙柱、落地碎片與碰撞。降低近景過曝 | 火焰依據畫面深度混合，煙柱沒有流體解算。只保留最近一個主要火場 |
| [任天堂薩爾達官方畫面](https://www.nintendo.com/jp/zelda/botw/assets/img/top/top_movie_cover.jpg) | 使用遠景霧、山稜剪影、辨識度不同的地標和背光巨獸。移除破壞天際線的跨路假車站 | 山區地形仍是平面近似，沒有實測高程 |
| [Rockstar GTA VI 官方站](https://www.rockstargames.com/VI) | 比對城市遠近光色、玻璃與水面反射。加強濕路倒影、車艙與城市明暗分層 | 遠景密度、材質、光照和角色動作仍與商用 AAA 有明顯差距 |
| [迪化街照片](https://commons.wikimedia.org/wiki/File:Buildings_along_Dihua_Street_07.23_(6).jpg) 和 [忠孝東路夜景](https://commons.wikimedia.org/wiki/File:Pacific_Sogo_Taipei_Zhongxiao_Store_20091124_night.jpg) | 改成依地塊朝向配置店面、騎樓、樓層飾帶、立招、鐵窗與冷氣機，使用街道資料決定走向 | 沒有逐棟實景貼圖、地籍測量或保證完全一致的道路寬度 |
| 使用者新增的怪物與汽車圖 | 原創符紙殭屍、神龕背負者、長耳提燈客、斗笠行者、蜥蜴人，另有三類巨獸、八腕寄生體、河中巨臉與室內怪臉。座艙增加左側方向盤、數位車速、中控螢幕與後視鏡 | 模型採程序網格，沒有完整角色骨架、布料解算、真實後視攝影或可操作的中控系統 |

## 遊戲系統與驗收界線

- 地圖輸入約 1.26 MiB，載入長程模式才下載和解壓縮。常駐的是數字索引，幾何以 64 公尺為單位建立與釋放。完整資料說明與 ODbL 連結見 [地圖說明](assets/taipei/README.md)。
- 依市界及本地公尺座標重建約 269.9 km² 範圍。28,198 筆道路折線、69,022 筆建物外框、12 段河道、文湖線 24 站。站間距離近似真實。101 與航廈是簡化地標。市界以外、缺圖區域和山地不保證可通行。
- 建物按鄰近道路和空間選擇入口。初測 301 個樣本中 11 個入口受阻。修改後同範圍保留 296 個，全部通過。全圖共產生 140,389 個候選位置，排除重疊及空間不足的 768 個，保留 139,621 棟。含程序補建，與真實建物數不同。全圖每個一般建物門口都在門線前後 1.4 公尺取 15 點，測試半徑 0.38 公尺，碰撞阻塞為 0。這不驗證每棟都能從街道抵達，也沒有開放各樓層、地標內部或每一間房。渲染遮擋和人車阻擋另計。
- 13 類地面敵人及場景異常體。車速、引擎和災變影響聚集，近距離使用分散及障礙物迴避。沒有完整尋路網、全市所有 NPC 持續演算或保證每種敵人都有獨立行為樹。
- 雨天地面抓地、車身慣性、河流漂移、浮力、氧氣、受損外牆、爆炸衝擊與碎片反彈使用簡化模型。房屋破壞替換局部外觀。碰撞以地面簡化形體為主。生命值、車輛、怪物和行程可儲存，加入可選的 taipei 存檔欄位，舊版 exodus-v1 仍可讀取。短暫碎片不持久保存。
- 文湖線救援列車使用虛構的隧道及自動停站路線，並非每段真實軌道。直升機、飛行船提供自動接駁。河底加入魚群、岩石、水草與異常體。沒有台灣以外的遠洋場景，也沒有模擬所有橋樑高差。
- 長程模式未實作完整車流、每條路口號誌或可供玩家駕駛的飛行器。短程模式仍保有原本車流與號誌。未驗證長時間遊玩、行動裝置真機、WebGPU 或實體 GPU 的 1080p60。

## 如何重跑

從 GUN 目錄執行。開發環境使用 Node 24、TypeScript 5.9.3 與 Playwright 1.62.1，測試工具不會載入瀏覽器遊戲。第一行伺服器在另一個終端機運行。

```sh
python3 -m http.server 3000
export CHROMIUM=/usr/bin/chromium
export EXODUS_ORIGIN=http://127.0.0.1:3000
node tools/check-js.cjs
node tests/taipei-world.cjs --all
node tests/taipei-browser.cjs
node tests/songshan-browser.cjs
node tests/visual-regression.cjs
node tests/scenery-models.cjs
node tests/skin-material.cjs
node tests/scenery-browser.cjs
node tests/first-person-browser.cjs
node tests/first-person-hands.cjs
SCREEN_DIR=/tmp/taipei-gallery node tests/taipei-gallery.cjs
node tests/frame-sample.cjs
node tests/frame-sample.cjs --city
git diff --check
```

六個外部 JS 模組使用 `@ts-check` 檢查。舊版內嵌程式只做語法檢查並提供型別推論。靜態網站無 package.json 或獨立建置腳本。伺服器冷啟動、瀏覽器資源與 WebGL 載入作為交付驗證。

新增測試涵蓋 16 個候選起點、13 個資源摘要、建物串流、13 種敵人、眼球跟隨、室內外連續移動、事件、存讀、氧氣及三種接駁抵達與登機。長程 31 項檢查通過，另驗證四個新模型載入。測試使用受控時間步進，長程交通測試從站點上車，未逐幀渲染整趟行程。短程測試含步行、騎車、轉向、煞停、下車、登機、超時和 Canvas 相容讀檔。舊版 485 項模擬檢查、33 個 GLB、手部、場景及第一人稱測試通過。

本次曾發現舊版西側邊界會錯誤觸發長程車輛減速。現在只在短程模式使用該界線。測試時鐘也已改成跨存讀檔時保持單調遞增。

## 效能量測

[原始逐幀資料及記憶體取樣](docs/frame-samples.json)

Linux 雲端配額 2 CPU，Chromium 156.0.8078.79，ANGLE SwiftShader 軟體渲染，800 × 450，高精細、1080p 上限。暖機四幀後記八幀，每幀使用 readPixels 等待畫面完成。相同工作階段以封存的 V2.2 HTML 和兩個腳本替換現有入口，比對相同短程雨天鏡位、相同的 13 個模型。短程測試確認載入後停止新增模型。長程另測固定科技大樓起點，繼續載入街區，不能當作同場景前後比較。

| 測試 | 提交平均 ms | 整幀平均 ms | 同步平均 FPS | p1 幀時 ms | 最慢幀 ms | 回收後 JS heap bytes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| V2.2 短程同輪對照 | 57.16 | 1138.06 | 0.879 | 1097.80 | 1183.20 | 2660648 |
| V3.0 短程同輪對照 | 21.64 | 1203.80 | 0.831 | 1184.50 | 1247.90 | 2577312 |
| V3.0 短程較早單次 | 19.58 | 1480.95 | 0.675 | 1128.90 | 2184.80 | 2576216 |
| V3.0 長程 | 49.53 | 836.40 | 1.196 | 799.00 | 886.50 | 29800104 |

相同短程場景的配對測試，提交均值下降 62.1%，整幀均值增加 5.8%。較早的單獨測試出現約 2.18 秒的慢幀，因此不能以配對均值推論長期穩定。p1 採最近順位法，八幀只有最小值可列，無統計代表性。樣本數不足以報告可靠的 1% low。獨立 CPUTime、GPUTime、完整記憶體與實體硬體效能為 NOT MEASURED。下階段應優先量測真機長程載入、記憶體及最慢幀，再擴充地圖細節。

## 檔案分工

- `index.html` 與 `songshan.js` 負責入口、兩種模式、舊存檔相容、攝影機、HUD、駕駛艙及短程場景。
- `taipei-world.js`、`taipei-scene.js`、`district-renderer.js` 負責地圖查詢、建物、載入與釋放、延遲渲染、局部陰影、反射與爆炸效果。
- `taipei-run.js` 與 `apparitions.js` 負責長程行程、災變、氧氣、追擊與怪物建模。
- `assets/songshan`、`assets/taipei` 保存本機資產、資料與授權。`tools` 含地圖、GLB 封裝和型別檢查工具。`tests` 新增兩種模式的瀏覽器測試、入口掃描、效能取樣和畫面擷取。`docs/screens` 是 QA 實機圖。
