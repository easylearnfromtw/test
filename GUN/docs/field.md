# 灰城撤離｜戰鬥介面、背包與地形圖

## 操作

| 入口 | 功能 |
| --- | --- |
| Tab 或小地圖下的輪盤 | 八個方向選擇，移動滑鼠預覽，點按扇區立即使用。鍵盤用方向鍵、Enter 或格內快捷鍵。 |
| B 或背包圖示 | 分類檢視道具、數量、技能冷卻及用途。點選後按裝備、治療、施放或換彈。職業與職業技能入口在清單下方。 |
| M 或摺圖圖示 | 長程模式可切換全市地形與附近街道。松山街區模式顯示該關卡平面圖。 |
| Esc、同一快捷鍵或右上角 × | 返回遊戲。單人選單開啟時暫停世界時間與撤離倒數。 |
| 手機右側 | 近戰按住重擊再放開，點閃避位移。法術與精靈可從輪盤使用。駕駛時切換為油門、煞車和下車。 |
| 松山街區補給站 | 在原有 E 鍵購買位置開啟背包，補給類可出售一包醫療用品或 12 發備彈。每次分別取得 NT$60 或 NT$30。 |

顯示的現金、生命和裝備沿用既有存檔。價格是遊戲設定。沒有新增可交易 NPC、合成、配件改造或多人連線。

## 介面驗收圖

| 橫向觸控 | 專注視野 |
| --- | --- |
| ![橫向介面](screens/field-mobile.webp) | ![專注視野](screens/field-ads.webp) |
| 八向輪盤 | 背包與分類 |
| ![輪盤](screens/field-wheel.webp) | ![背包](screens/field-bag.webp) |
| 機車導航 | 長程模式地形圖 |
| ![駕駛](screens/field-drive.webp) | ![地形](screens/field-terrain.webp) |

[直向背包截圖](screens/field-portrait.webp)

## 參考畫面與採用原則

玩家提供的十張圖直接用來檢視左上地圖、右拇指操作區、環形選單、物品詳情、首領狀態列、鏡片邊界和車輛導航。另對照下列十款作品各三張公開商店圖片。多數商店圖隱藏了 HUD，故按鍵位置取自玩家參考圖與可操作區測試，沒有從宣傳圖推測原作操作機制。所有介面圖形以本專案 SVG 和 CSS 繪製。

| 畫面觀察 | 實作與取捨 |
| --- | --- |
| Apex、PUBG、Call of Duty 的環境反差大，中心常有明亮特效 | 準星周圍保留空間，生命與彈量使用深色襯底。專注時消去中央目的地提示。 |
| Days Gone、ARK 的戶外環境有大量材質細節 | 打開背包時壓低背景彩度與細節，保留當前街道輪廓。用分類和圖示區分物品。 |
| Elden Ring、黑神話與地平線的大型敵人輪廓 | 在可見的灰殼異種接近 28 公尺時顯示其真實生命值。純場景巨獸不顯示虛構血量。 |
| Cyberpunk 與 GTA 的城市光源炫目 | 儀表與地圖以琥珀色標示撤離方向，淺青色表示體力或車況。行駛箭頭只指向目標，不會避開障礙。 |
| [迪化街](https://en.wikipedia.org/wiki/Dihua_Street)、[忠孝路](https://en.wikipedia.org/wiki/Zhongxiao_Road) 與 [GTA VI](https://www.rockstargames.com/VI) 的街角、夜間招牌、城市天際線 | 用現有遊戲的招牌、逆光街景檢查透明按鈕的辨識度。未把照片貼到建築上。 |

### 商店圖片索引

- [PUBG: BATTLEGROUNDS](https://store.steampowered.com/app/578080/)　[圖 1](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/578080/c16e2f2d122cae77a1cbaca19263df0f2d2214fa/ss_c16e2f2d122cae77a1cbaca19263df0f2d2214fa.600x338.jpg?t=1796284799) · [圖 3](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/578080/bf9b3de5896d4ec7ef9531938b26946cded81fdf/ss_bf9b3de5896d4ec7ef9531938b26946cded81fdf.600x338.jpg?t=1796284799) · [圖 5](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/578080/3ae78fac4c07e9a2e2955286014355d6b7f3c8c7/ss_3ae78fac4c07e9a2e2955286014355d6b7f3c8c7.600x338.jpg?t=1796284799)
- [Apex Legends™](https://store.steampowered.com/app/1172470/)　[圖 1](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1172470/61bab081f3fdc1373da42fa962497ed2ea760890/ss_61bab081f3fdc1373da42fa962497ed2ea760890.600x338.jpg?t=1794958367) · [圖 3](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1172470/f591a8185a61079f0d43ef2a59002f00ef496ffd/ss_f591a8185a61079f0d43ef2a59002f00ef496ffd.600x338.jpg?t=1794958367) · [圖 5](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1172470/990eed82d89b5c403168804b6b891cb7acc93426/ss_990eed82d89b5c403168804b6b891cb7acc93426.600x338.jpg?t=1794958367)
- [Call of Duty®](https://store.steampowered.com/app/1938090/)　[圖 1](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1938090/ee5f6b6aebe4dc9e86b49c4e309d361b132df308/ss_ee5f6b6aebe4dc9e86b49c4e309d361b132df308.600x338.jpg?t=1797010951) · [圖 3](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1938090/10d6a60711209aa8019cedab4667532af49f5d2a/ss_10d6a60711209aa8019cedab4667532af49f5d2a.600x338.jpg?t=1797010951) · [圖 5](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1938090/22eeb7b79a4053916a834d83330fe3934bd9650b/ss_22eeb7b79a4053916a834d83330fe3934bd9650b.600x338.jpg?t=1797010951)
- [Days Gone](https://store.steampowered.com/app/1259420/)　[圖 1](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1259420/ss_8d958e566d5315463d099b21eae729d0f462caad.600x338.jpg?t=1750947718) · [圖 3](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1259420/ss_364f3048399fcb95df5e878c708c94e934cd53d4.600x338.jpg?t=1750947718) · [圖 5](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1259420/ss_a947f551335679fbffcbe64a3ffcb939429ed533.600x338.jpg?t=1750947718)
- [ELDEN RING](https://store.steampowered.com/app/1245620/)　[圖 1](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1245620/ss_943bf6fe62352757d9070c1d33e50b92fe8539f1.600x338.jpg?t=1790290043) · [圖 3](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1245620/ss_3c41384a24d86dddd58a8f61db77f9dc0bfda8b5.600x338.jpg?t=1790290043) · [圖 5](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1245620/ss_ef61b771ee6b269b1f0cb484233e07a0bfb5f81b.600x338.jpg?t=1790290043)
- [Black Myth: Wukong](https://store.steampowered.com/app/2358720/)　[圖 1](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2358720/ss_86c4b7462bba219a0d0b89931a35812b9f188976.600x338.jpg?t=1760601605) · [圖 3](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2358720/ss_524a39da392ee83dde091033562bc719d46b5838.600x338.jpg?t=1760601605) · [圖 5](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2358720/ss_415397426d4c939ebb8a93ac66831f28ee7199be.600x338.jpg?t=1760601605)
- [Horizon Forbidden West™ Complete Edition](https://store.steampowered.com/app/2420110/)　[圖 1](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2420110/ss_7c1ead4b3d952fd0fb92735397945bd8732bba53.600x338.jpg?t=1789585745) · [圖 3](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2420110/ss_87750b2dbc34d82d1ffef7aaab40a9f46d970d99.600x338.jpg?t=1789585745) · [圖 5](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2420110/ss_16055ecb20ad2879811db3e97375aef43eef0a8c.600x338.jpg?t=1789585745)
- [Cyberpunk 2077](https://store.steampowered.com/app/1091500/)　[圖 1](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1091500/ss_2f649b68d579bf87011487d29bc4ccbfdd97d34f.600x338.jpg?t=1794474878) · [圖 3](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1091500/f678ed77c2fe7060ac9c64e32e1472e3ec3ab7dc/ss_f678ed77c2fe7060ac9c64e32e1472e3ec3ab7dc.600x338.jpg?t=1794474878) · [圖 5](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1091500/ss_0e64170751e1ae20ff8fdb7001a8892fd48260e7.600x338.jpg?t=1794474878)
- [Grand Theft Auto V Legacy](https://store.steampowered.com/app/271590/)　[圖 1](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/271590/ss_32aa18ab3175e3002217862dd5917646d298ab6b.600x338.jpg?t=1765387725) · [圖 3](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/271590/ss_da39c16db175f6973770bae6b91d411251763152.600x338.jpg?t=1765387725) · [圖 5](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/271590/ss_b1a1cb7959d6a0e6fcb2d06ebf97a66c9055cef3.600x338.jpg?t=1765387725)
- [ARK: Survival Ascended](https://store.steampowered.com/app/2399830/)　[圖 1](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2399830/ss_44f74e86ebd6620a4f0a1f3f8ea97f73dc215e69.600x338.jpg?t=1797457053) · [圖 3](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2399830/ss_0ce49e629369dbf9e8fba324667167568c05c66f.600x338.jpg?t=1797457053) · [圖 5](https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/2399830/ss_37b5cb9485658f91b856a0714a8cbdc69f1802b1.600x338.jpg?t=1797457053)

## 開源實作與資料比較

- [NippleJS](https://github.com/yoannmoinet/nipplejs) 的觸控區域、多指與閾值設定可供比對。本版沿用原有 Pointer Events 和雙指操作，沒有引入第二個搖桿套件。
- [Godot GUI 範例](https://github.com/godotengine/godot-demo-projects/tree/master/gui/drag_and_drop) 展示複製與直接調整。這版改用選取後明確按鍵，避免拖動時誤售。
- [MapLibre GL JS](https://github.com/maplibre/maplibre-gl-js) 提供向量圖磚方案。遊戲有本地公尺座標與路網，採用 Canvas 快取一張 1000 × 1000 底圖，開啟長程地圖時才載入高程圖。
- 查閱 [NASA GIBS](https://nasa-gibs.github.io/gibs-api-docs/access-basics/)、[ESA WorldCover](https://esa-worldcover.org/en/data-access)、[Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) 及 [Copernicus DEM](https://registry.opendata.aws/copernicus-dem/)。另下載台北附近九塊 Terrarium 圖磚與一塊 Skadi 高程檔檢查可用性。全市地圖採用有明確版本摘要與使用標示的 Copernicus GLO-30 兩格資料，其他資料不隨遊戲發行。
- [地圖來源、投影、署名與重建](../assets/taipei/README.md)。地圖標示的虛線為直線。河道和道路為簡化符號，線寬不代表實際寬度。地表高程僅供地圖辨讀，沒有改動角色碰撞與道路坡度。

## 重現

在 GUN 目錄啟動靜態伺服器並安裝 Playwright。使用現有截圖目錄執行 `CHROMIUM=/usr/bin/chromium SHOTS=/tmp/field node tests/field-browser.cjs`。測試使用 Chromium 模擬觸控、固定時間步與指定位置，沒有測量實機幀率。

## 第一人稱近照與模型驗收

| 持槍 | 瞄準 | 換彈 |
| --- | --- | --- |
| ![持槍](screens/grip-sidearm.webp) | ![瞄準](screens/grip-ads.webp) | ![換彈](screens/grip-reload.webp) |
| 爪刀 | 揮擊 | 鐵鍋 |
| ![爪刀](screens/grip-blade.webp) | ![揮擊](screens/grip-swing.webp) | ![鐵鍋](screens/grip-pan.webp) |

[球棒握持](screens/grip-club.webp) · [手部網格與重建程式](../assets/viewmodel/README.md)

![九件模型驗收](screens/field-props.webp)

用遊戲主著色器分九格渲染。上排是配電箱、手推車、鐵桶，中排是木椅、紙箱、塑膠籃，下排是醫療箱、彈藥箱、工具箱。本次從 Poly Haven 下載並試封裝 14 個候選，9 件新模型納入遊戲，新增 7,634,404 位元組。其餘 5 件未納入這批，原因見[製作紀錄](../pipeline/production_queue.json)。原有的消防栓是其他提交已整合的獨立版本。

[資產索引](../pipeline/asset_registry.json) · [逐格渲染記錄](../pipeline/quality_control.json) · [授權](../pipeline/licenses.json) · [放置方式](../pipeline/scene_registry.json)

測試時附加 `SHOTS=/tmp/field` 執行 `node tests/props-browser.cjs`。程式逐件確認材質、非背景像素與 WebGL 錯誤。街景物件未必同時在玩家視野內。抽樣入口通行測試覆蓋 16 個出生區附近的 296 個建築入口。未實測 MacBook、手機實機或長時間幀率。
