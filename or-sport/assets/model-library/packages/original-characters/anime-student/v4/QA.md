# V4 模型檢查紀錄

[使用說明](README.md) · [模型總覽](renders/sheet.jpg) · [眼睛與瀏海近景](renders/match.png) · [動作短片](renders/study.mp4)

## 實際輸出

| 項目 | 完整版 | 網頁版 |
| --- | ---: | ---: |
| GLB 位元組 | 29,410,388 | 7,521,684 |
| 網格 / 骨骼 | 43 / 41 | 43 / 41 |
| 頂點 / 三角面 | 396,035 / 750,393 | 126,629 / 229,327 |
| 靜止狀態全高 | 1.5700002 m | 1.5700002 m |
| 近零面積三角形 | 0 | 0 |
| 頂點權重總和最大誤差 | 3 × 10⁻⁸ | 3 × 10⁻⁸ |
| 動作取樣數 | 180 | 180 |
| 最低鞋底距地面最大絕對誤差 | 0.000290 mm | 0.000264 mm |
| 步行最大抬腳高度 | 40.980 mm | 40.980 mm |
| Khronos 錯誤 / 警告 | 0 / 0 | 0 / 0 |
| Blender 重匯報告 | [完整版](anime_student_rigged_v4.qa.json) | [網頁版](anime_student_rigged_v4_web.qa.json) |
| Three.js 動作與 glTF 驗證 | [完整版](anime_student_rigged_v4.motion.json) | [網頁版](anime_student_rigged_v4_web.motion.json) |

兩份動作報告的 `rigSha256` 相同。計算包含關節順序、名稱、父骨、初始位移、旋轉、縮放與逆綁定矩陣。Khronos glTF Validator 2.0.0-dev.3.10 各有 43 則 `UNUSED_OBJECT` 資訊，因為網格保留 UV，材質直接讀取頂點色。

## 畫面比對

| 原生場景 | GLB 匯回 Cycles | 完整版 WebGL | 網頁版 WebGL |
| --- | --- | --- | --- |
| [![原生檔正面](renders/head.png)](renders/head.png) | [![重匯並套用背面透明節點](renders/glb_cycles.png)](renders/glb_cycles.png) | [![Three.js 完整版](renders/glb_web.png)](renders/glb_web.png) | [![Three.js 網頁版](renders/web_lite.png)](renders/web_lite.png) |

- 從[正面](renders/front.png)、[側面](renders/side.png)、[背面](renders/back.png)和[斜側](renders/three_quarter.png)檢查身形、髮尾和輪廓。另檢查眉睫與瞳孔的遮擋、[托腮](renders/thinking.png)的指尖接觸、[開襟](renders/open.png)的袋口及[交叉腿](renders/relaxed.png)的鞋底。
- 使用同一鏡頭和 Three.js r188 讀取兩版 GLB。上表兩張 WebGL 正面圖的像素平均絕對差約 0.00463（色彩範圍 0 至 1）。這只衡量簡化網格前後的畫面差異。角色與設定圖的相似程度由多視角目視檢查。
- 用 Chromium 的 1392 × 1010 與 393 × 852 檢視區測試素材庫。確認靜態圖庫、延後載入、臉部與制服鏡頭、六個片段、暫停、繼續、重設和檔案連結。窄螢幕測試未涵蓋實體手機的耗電或幀率。

## 檢查範圍

1. [原生場景測試](../../../../source-snapshots/or-original/qa_anime_student_v4_blend.py.txt)重新開啟檔案，核對 9 個集合、7 台相機、初始姿勢、五個滑桿和各動作的代表幀。外套連動涵蓋八個網格。
2. [重匯測試](../../../../source-snapshots/or-original/qa_anime_student_v4.py.txt)解析 GLB 內容，逐面檢查靜止狀態下面積小於 10⁻¹⁰ mm² 的三角形。匯入 Blender 4.3.2 後再檢查高度、權重、UV、頂點色與形態鍵。完整版另以 [Cycles 輪廓修正](../../../../source-snapshots/or-original/cycles_contour_v3.py.txt)重繪正面。
3. [動作測試](../../../../source-snapshots/or-original/qa_anime_student_v4.mjs.txt)在 24 fps 下取樣六個片段，包含各自起訖點。核對骨骼矩陣、首尾銜接、表情峰值及開襟狀態，並計算兩隻鞋所有蒙皮頂點的世界座標。接地誤差取每幀兩鞋中最低點與地面間的絕對距離。這項測試不涵蓋任意新姿勢的衣物碰撞。

## 從來源重建

在儲存庫根目錄執行。需要 Blender 4.3.2、Node.js 與 npm。以下將兩個 GLB、原生場景及測試結果寫到同一個暫存資料夾，保留既有發行檔。

```sh
set -eu
src=or-sport/assets/model-library/source-snapshots/or-original
out=$(mktemp -d)
export STUDENT_OUT="$out"
PUBLISH=1 VIEWS='' blender -b --factory-startup --python-exit-code 1 -P "$src/anime_student_v4.py.txt"
PUBLISH=1 WEB=1 blender -b --factory-startup --python-exit-code 1 -P "$src/anime_student_v4.py.txt"
blender -b "$out/anime_student_rigged_v4.blend" --python-exit-code 1 -P "$src/qa_anime_student_v4_blend.py.txt"
blender -b --factory-startup --python-exit-code 1 -P "$src/qa_anime_student_v4.py.txt" -- "$out/anime_student_rigged_v4.glb" --render
blender -b --factory-startup --python-exit-code 1 -P "$src/qa_anime_student_v4.py.txt" -- "$out/anime_student_rigged_v4_web.glb"
cp "$src/qa_anime_student_v4.mjs.txt" "$out/check.mjs"
npm install --prefix "$out" three@0.188.0 gltf-validator@2.0.0-dev.3.10
node "$out/check.mjs" "$out"/anime_student_rigged_v4*.glb
printf '%s\n' "$out"
```

[建模程式](../../../../source-snapshots/or-original/anime_student_v4.py.txt)預設含 26 個鏡頭與動作取景。以上的 `VIEWS=''` 略過這些渲染。若要重建靜態圖，將第一個 Blender 指令的 `VIEWS=''` 換成 `SAMPLES=12 RENDER_SIZE=135`，也可指定 `VIEWS='match relaxed badge'` 只看三張。上方的 WebGL 實拍、總覽排版、循環預覽與影片為另外製作的展示內容。

## 離線預覽

在停用網路的 Chromium 測試頁載入完整 HTML 內容，檢查 320、393、820、1380 與 1810 像素寬的版面。另在 393 和 1380 像素寬的頁面切換鏡頭及動作，調整滑桿、旋轉、變焦、重設，並讀回透明 PNG。測試期間沒有 HTTP 請求。雲端瀏覽器政策限制直接導覽到本機檔案，因此這項測試沒有涵蓋作業系統雙擊開檔。

以下指令可單獨執行。輸出檔內含 Three.js r188、GLTFLoader、MIT 授權文字、網頁版 GLB 和靜態總覽。建置時會核對模型與重匯報告的 SHA-256。開啟時不需連線或啟動伺服器。若瀏覽器環境限制本機 HTML 或 WebGL，可改看[造型總覽](renders/sheet.jpg)與[短片](renders/study.mp4)。

```sh
src=or-sport/assets/model-library/source-snapshots/or-original
pkg=or-sport/assets/model-library/packages/original-characters/anime-student/v4
tmp=$(mktemp -d)
cp "$src/preview_anime_student_v4.mjs.txt" "$tmp/preview.mjs"
npm install --prefix "$tmp" three@0.188.0 esbuild@0.25.12
node "$tmp/preview.mjs" "$pkg" "$tmp/Student-V4.html"
printf '%s\n' "$tmp/Student-V4.html"
```
