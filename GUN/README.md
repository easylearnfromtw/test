# GUN — TAIPEI EXODUS v3.0 • 灰城撤離

大屯山噴發後，台北只剩最後一班撤離航班。到松山機場的 01 登機口，靠近標記後下車按 E。遊戲採用虛構災變及遊戲化建築，請勿用來導航或規劃現實避難。

在儲存庫根目錄執行 `python3 -m http.server 3000 --directory GUN`，以瀏覽器開啟 <http://localhost:3000/>。載入地圖與模型需要 HTTP。網頁無建置步驟，遊戲執行時僅向同一伺服器讀取靜態檔案。

| 模式 | 時間 | 內容 |
| --- | --- | --- |
| 台北長程撤離 | 45 分鐘 | WebGL 2 與 DecompressionStream。從 16 個候選地點隨機出發。步行、騎車、駕車、河川潛泳或搭乘救援交通 |
| 松山街區速逃 | 12 分鐘 | 壓縮街區、原有職業系統與短程路線。可用 `?safe=1` 啟用 Canvas 相容模式 |

**桌機操作**　WASD 移動，滑鼠轉頭，Shift 衝刺，E 互動、上下車或搭乘，空白鍵在車上煞車、持遠程武器時跳躍、近戰時閃避。機車需靠近至 2 公尺內，停至時速 5 公里以下才能下車。X 或 Ctrl 潛水，空白鍵上浮。Esc 暫停後可存檔。

### 介面、地圖與握持細節

按 **Tab** 開九向輪盤，**B** 檢視背包，**M** 開地圖。長程模式可切換附近街道與全市地形。手機使用小地圖下方的三個按鈕。開啟選單時倒數暫停。

[操作與實機截圖、競品圖片索引、衛星資料來源](docs/field.md) · [手部近照及新增模型](docs/field.md#第一人稱近照與模型驗收)

![行動介面](docs/screens/field-mobile.webp)

### 第一人稱戰鬥

[近戰預警、破招與效能測試](docs/encounters.md) · [機爪與即時儀表](docs/m06.md) · [手槍與武器檢視](docs/iris.md)

| 空拳 | 爪刀重擊 | 專注 |
| --- | --- | --- |
| ![空拳](docs/screens/combat-fists.webp) | ![重擊](docs/screens/combat-blade.webp) | ![專注](docs/screens/combat-focus.webp) |
| 靈震 | 治療 | 精靈 |
| ![靈震](docs/screens/combat-spell.webp) | ![治療](docs/screens/combat-heal.webp) | ![精靈](docs/screens/combat-spirit.webp) |

| 桌機輸入 | 遊戲效果 |
| --- | --- |
| 1、右鍵按住或 Q 切換 | 專注環收滿後，下一次遠程攻擊獲得加成。攻擊後重新累積。 |
| 2 鐵鍋、3 球棒、4 爪刀、5 空拳、6 脈衝機爪 | 左鍵連擊，第三擊加強。按住右鍵再放開使出重擊，消耗 22 體力。 |
| 近戰時按空白鍵 | 消耗 18 體力往移動方向閃避，未輸入方向時後退。短暫避開怪物傷害。Alt 跳躍。 |
| Z 靈震 | 震擊周圍 6 公尺內視線可及的敵人，冷卻 5 秒。 |
| G 引路精靈 | 召喚金色飛行精靈，持續 10 秒並定期回復生命，冷卻 16 秒。 |
| H 治療 | 消耗一份醫療用品，最多恢復 35 點生命。 |
| F 職業技能 | 保留原有修練與職業條件。 |

戰鬥回饋設定控制額外光環與粒子。動態效果關閉時會停用弧光和閃避速度線。手機切換鍵可循環切換六種武器，按住右方重擊鍵蓄力，點閃避鍵位移。Z、G 技能也能從輪盤發動。存檔保留裝備，讀檔後重設短暫特效、連段、召喚和冷卻時間。

啟動伺服器後，在 GUN 目錄以安裝了 Playwright 的 Node.js 執行 `CHROMIUM=/usr/bin/chromium node tests/combat-browser.cjs`。可將 `SHOTS` 設為現有目錄輸出六張驗收圖。測試使用固定位置與高生命值敵人，便於檢查連續動作。

**長程路線**　起點附近的藍點提供捷運、直升機和飛行船。接近站牌時按 E 搭乘。捷運上再按一次 E 可預約下一站下車。飛行載具自動前往機場。黃點是可駕駛車輛，紅點是附近怪物。交通與爆炸聲會引來更多異常體。若進入河川，請留意水深及氧氣。

[測試結果、參考畫面、已知差距與重現方式](TAIPEI_QA.md) · [地圖授權與處理說明](assets/taipei/README.md) · [模型清單](assets/taipei/models.json) · [材質清單](assets/songshan/manifest.json)

地圖資料 © [OpenStreetMap 貢獻者](https://www.openstreetmap.org/copyright)，衍生資料庫依 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 提供。新增模型與材質來自 Poly Haven，採 CC0。舊有模型沿用各自的授權。

## 歷史版本紀錄

## v0.2
- 隨遊戲時間變化的降雨、風、路面濕度與暮色。
- 濕地制動及轉向抓地力、交通車輛減速排隊、紅黃綠燈與全紅間隔。
- 水流漂移、游泳體力、水面 Fresnel 與波紋近似；相容模式使用簡化色彩及反光。
- HUD 天候、濕度、遊戲時間。

## 驗證與限制
JavaScript 語法已檢查；未進行此次版本的真實瀏覽器及 WebGL shader 實機測試。非實測流體、氣象、車輛或交通模型；非真實 GIS 台北地圖。尚無完整水下世界、真實反射、碰撞破壞或 AAA 資產。參考短片 https://youtube.com/shorts/sa5UPPSCb7E 本次無法讀取，以上為獨立新增的近似自然系統，不代表已逐項重現短片。

## 開發
`python -m http.server 8000`（於儲存庫根目錄執行），再開啟 `http://localhost:8000/GUN/`。WebGL 2 優先，Canvas 相容模式可用。GitHub Pages 需儲存庫既有發佈設定支援 main 根目錄；本次不更動其他專案或 Pages 設定。

## v0.3 — ATMOSPHERE / 手機優先
- WebGL 程序化天空、雲層、日光與霧色；建築窗戶、玻璃／金屬反射近似、混凝土污漬、植被群與風動 shader。
- 手機安全區、雙指操作、跳躍、駕駛時油門／煞車／下車介面，修正移動手指放開會中斷射擊的問題。
- 30/45/60 FPS 上限及自動解析度調整、像素預算、觸控靈敏度及減少步行鏡頭晃動選項。
- 保留原有玩法與 Canvas 相容模式；部分 WebGL 特效在相容模式會簡化。
- 本版 JavaScript 語法已檢查，未完成瀏覽器／手機真機測試或 GLSL 實機驗證。效能目標不代表實測結果。真實台北 GIS、完整反射及 AAA 美術模型尚未導入。

## v0.4 — CITY OF ASH / 灰城美術
- 修正道路與河面上表面材質標記，使 WebGL 路面、積水與水面 shader 真正套用至上表面。
- 固定方向的預計算靜態建築陰影（深度貼圖、四點採樣，設定可關閉）；不支援時自動降級。尚非動態全域光照。
- 路面輪胎痕、濕潤反光近似、河岸深度色彩與波光近似、天空日光方向一致化。
- 新增騎樓立面細節、捲門、排水管、路緣石、街燈底座、座椅、排水格柵、電箱、架空電線、河岸植被。
- 汽機車及怪物頭部使用削角輪廓，增加車體部件、機械護甲及骨架細節；第一人稱持槍、機車車身輪廓同步改良。煞車優先於油門。
- 保留手機優先、動態解析度、現有射擊與撤離流程；選單、暫停狀態限制更新率以減少負荷。
- 驗證：JavaScript 語法檢查；在模擬 DOM/Canvas API（不含真實 GPU）中測試初始化、重置、遊戲更新、場景繪製邏輯與 HUD。確認 343,512 靜態頂點、10 個道路上表面、1 個水面上表面、37 個敵人、8 部載具。未完成真正的 WebGL shader 編譯、視覺截圖、iOS/Android 實機測試或 FPS 量測。非真實台北 GIS。

## v0.5.1 — MATERIAL & FORM
- 原創超跑的連續截面曲面、車窗、車頂、尾翼、胎面、輪圈、車燈；近距離模型細節分級。非真實品牌車輛資產。
- 1024×1024 程序化微表面紋理，金屬、織物、橡膠、玻璃與瓷磚著色，mipmap 及可用時各向異性採樣；非完整 PBR 貼圖套件。
- 立體建築窗框、窗台、落葉、河岸植被，虛構武器外觀、手部與衣袖細化。
- 161 個靜態空間批次及視錐裁切；直向手機第一人稱構圖修正。高細節靜態場景共 684,048 頂點，近景超跑 10,464 頂點（程序化網格計數，非 FPS 實測）。
- 保留 V0.4.1 啟動備援，JavaScript 語法與無 WebGL、模擬 shader 錯誤、手動相容模式、模擬 GPU 四種啟動路徑均通過模擬測試；確認批次頂點總數不變。未完成真正 GPU shader、iPhone 或畫面驗收，不宣稱達到 AAA／逐像素寫實。測試環境無法連線 GitHub Pages。

## v0.6.1 — PRECISION / ADS
- 手機瞄準鍵可點擊切換或按住，獨立瞄準靈敏度，射擊鍵拖曳視角；電腦右鍵按住或 Q 切換。
- 視野平滑縮放、第一人稱武器與準星對齊、瞄準時減少步行鏡頭晃動；換彈動作及進度提示。
- 換彈、切換武器、上下車、暫停、失焦時解除瞄準；修正多指 pointer ID 與取消事件。
- 驗證：JavaScript 語法檢查，四種模擬環境（無 WebGL、模擬 shader 錯誤、手動相容模式、模擬 GPU）各通過 21 項檢查，包括實際開始按鈕處理函數、ADS 動畫狀態、縮放、靈敏度、觸控、射擊、換彈、載具、暫停及繪製邏輯，共 84 次檢查。不是手機真機測試。本地 Chromium 嘗試建立 WebGL2 軟體 GPU context 回傳 null，因此未驗證真實 shader 編譯。GitHub Pages DNS 無法從本環境解析，未驗證部署後頁面。
- 研究規格為後續驗收基準：WebGPU / WebGL2、分區串流、資產授權及 provenance、deterministic replay、真實 render fps / simulation tick 分離。此版仍為既有 WebGL2 城區原型，沒有完成新引擎遷移、真實 GIS 或 AAA 畫質驗收。

## v0.7.1 — FIELDCRAFT
- 美術研究：Riot 的 [環境美術與戰鬥辨識度](https://playvalorant.com/en-gb/news/dev/the-art-of-valorant-map-environments/)；PUBG 的 [環境與天候更新](https://pubg.com/en/news/9690)；EA 的 [E-District 場景設計](https://www.ea.com/news/apex-edistrict-deep-dive) 及 [戰鬥視覺回饋](https://www.ea.com/able/resources/apex-legends/pc/features)。僅借鑑設計原則，未匯入原遊戲資產。
- 分枝樹幹、葉片遮罩與風動、材質微法線近似、街邊植栽與設備；三種視覺色彩模式，完整／極簡戰鬥資訊切換。
- 命中數字、受傷方向、近景角色曲面與程序化關節，步態隨移動距離變化；第一人稱動態與虛構射擊視覺改善。原有手機 ADS、武器、載具和相容模式保留。
- 靜態場景高畫質網格 786,288 頂點；近景機器人、骷髏、感染者分別 3,216、3,144、2,856 頂點。這些是幾何資料計數，不代表畫質或 FPS 實測。
- 回歸測試：`cd GUN && node tests/visual-regression.cjs`（Node.js 18+）。四種模擬環境總計 69 項檢查通過；涵蓋開始、觸控 ADS、戰鬥回饋、視覺模式、模型數值有效性、步態、繪製邏輯、空間批次、暫停與恢復。測試核心已在同版程式碼上執行，不是 GPU 或 iPhone 真機測試。實際 WebGL2 context 無法在本地 Chromium 建立；GitHub Pages 部署後畫面尚未驗證。仍為程序化原型，尚未完成 WebGPU、真正 PBR 資產管線或 AAA 畫面驗收。

## v0.8 — REFERENCE STUDY
- Reference-led asphalt aggregate, curb dust/soil, moisture stains, grass root height and roadside detail, continuous layered mountain mesh.
- Seven fixed, deterministic art QA scenes (street/rain/car/moto/ads/river/terminal), independent of save data, with PNG export request. See [VISUAL_QA.md](VISUAL_QA.md) for source URLs and acceptance criteria.
- Extended regression harness: 149 mock checks passed (37+37+37+38). Real GPU compilation, screenshot comparison, mobile browser and PNG export on real hardware not yet verified. No claim of AAA quality.

## V1.0.1 — LUMEN
- Procedural environment sky/ground light, roughness-dependent analytic reflections (not a measured HDRI or full physically based global illumination), wetness tint, imported masonry and AO texture atlas support.
- Mobile detail tiers HIGH/BALANCED/ECO; automatic resolution/detail reduction, frustum culling of dynamic entities, reusable vertex buffer capacity, deadline-based 45 FPS pacing. Performance targets, not measured iPhone FPS.
- Residential Buildings 001 and 003 converted locally into `exodus_residential_v1.json`, 7,115 triangles total, original UV/normals, 2048×1024 atlas. User confirmed building-material authorization; binary asset pack is supplied separately, not embedded in public repo. Import from graphics settings or `?qa=buildings`; local storage persistence is best effort. Buildings have collision boxes; static baked shadows do not include newly imported models. GL texture decoding and physical device QA remain pending.
- Tests: 285 mock assertions in four rendering/fallback environments. Run `node tests/visual-regression.cjs`. No claim of real GPU or AAA visual validation.

## V1.1 — AFTERLIGHT
- Vendored Khronos PBR Neutral tone mapper and Apache-2.0 license; blended into the legacy color pipeline for highlight rolloff. Not full HDR/PBR.
- Bounded GGX-style highlights on reflective surfaces and wet asphalt, weighted 9-tap PCF on high quality, 4-tap balanced, 1-tap eco; derivative-filtered asphalt/cracks and nearby ground grain; rain mist and horizon haze.
- Adaptive recovery restores detail before raising resolution. Existing gameplay, mobile quality tiers and Canvas fallback unchanged. See [third-party notices](third_party/khronos-tone-mapping/NOTICE.md).
- This release requires real GPU/browser and device verification; no measured FPS or AAA claim. Asset packs remain separate; no new external binary models installed.

## V1.1 — iOS touch guard
- Suppress browser pinch and double-tap zoom, native gesture events, long-press callouts, text selection on non-editable areas, and native dragging. Keep pointer-based multi-touch gameplay, native control activation and single-finger settings scrolling.
- Mock regression: 341 checks passed across four modes. Requires real iOS Safari confirmation. Website cannot disable system-level accessibility Zoom, AssistiveTouch or OS gestures.

## V2.0 — OTHERWORLD
- Open-ended fantasy progression: XP from creature kills, level 5 first class once, level 15 weighted randomized subclass once. Behavior adds capped weight; 19 subclasses with distinct skills. 56 martial arts (max 5, stationary 60 seconds, damage/movement interrupts, forgetting supported); arts currently feed combo power rather than individually animated move sets.
- Capped enemy reinforcement, pursuing cars, camera shake, temporary procedural ground fissures, local AI companion, healing, shield, shadow, crafting, ninja jump/wall cling. No real multiplayer; teammate is local AI; no mesh deformation or new licensed assets. Existing city, mobile touch and renderer retained. References: Changfeng page controls visible; other URLs inaccessible; effects independently implemented.
- Mock checks: 401 passed. Real device visuals and balancing pending.

## V2.1 — ARCANA
- Small Magic reference: https://patch.gg/play/blendi/small-magic ; https://clipcade.com/projects/small-magic/ ; https://www.youtube.com/watch?v=sHKEsI6gwEM . Public descriptions and previews inform spell readability and procedural effects only. No code, models, audio, UI or assets copied from Small Magic; game frame not directly playable in this environment.
- Eight original spell color families; animated concentric world-space rings, radial motes, earth debris and vertical healing/shield rings; first-person luminous casting orb. Tier-based geometric budgets and max 5 concurrent effects, expiration and reset. No physical destruction, actual bloom, or GPU device verification.
- Mock checks: 421 passed across four modes.
