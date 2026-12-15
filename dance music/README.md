# ORトウオン 節奏舞台

ORCHID 製作。

[開始遊戲](https://easylearnfromtw.github.io/test/dance%20music/)

手機直向操作，或用電腦瀏覽器開啟。需要 WebGL 2。箭頭落入圓圈時點擊對應方向，或按 ← ↓ ↑ →、D F J K。左右控制側伸，下控制蹲姿，上控制抬膝與踢腿。按 Esc 暫停。收藏與紀錄保存在瀏覽器本機。

## 三種難度（每首均可選）

- 簡單：基礎單點、較寬判定與較慢下落。
- 中等：雙指同押、長按、較密集的節奏。
- 困難：三至四指同押、雙長按與其餘兩指不規則連打、切分節奏；判定較嚴格。手機建議平放。長按必須持續到尾端；提早放開會斷連擊。鍵盤可用方向鍵或 D F J K，同時按住多鍵。
- 30 套以歌曲 BPM 為基礎的原創程式譜面，未逐音人工校譜。每首每難度獨立保存最佳分數，原版紀錄保留。

## 連續判定

- 連續 7 次 Excellent 進入藍紫色的 Zone 1，連續 15 次進入有煙火的 Zone 2。Good 保留一般連擊，但會和失誤一樣中斷 Excellent 連段。
- 連續 4 次失誤會摔倒，舞步按鈕與鍵盤會鎖住 3 秒。倒地時音樂繼續，跳過的音符不列入命中率。暫停遊戲會凍結倒數。

## 音樂

10 首原作均為 SUPERARE，取自 [CITYMUS 曲庫](https://github.com/easylearnfromtw/musictown)，曲庫標註為 CC0 1.0 Universal。每首擷取四段各 32 拍，重新編排鼓組、濾波與轉場，並配置舞步譜。逐曲來源見 [sources.json](sources.json)。封面為生成插畫。程式和字型授權見 [LICENSES.txt](LICENSES.txt)。

## 開發

此目錄包含可直接發佈的靜態檔案。進入 src 執行 npm ci 和 npm start 即可在 http://localhost:3000 測試。修改 app.js 或 stage.js 後執行 npm run build。若要重製音樂，需先安裝 NumPy、SciPy 和 FFmpeg，然後在 src 執行 python3 arrange.py 和 npm run build。
