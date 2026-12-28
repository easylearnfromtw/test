# 紫黑髮制服少年 V4

[Blender 原檔](anime_student_rigged_v4.blend) · [完整 GLB](anime_student_rigged_v4.glb) · [網頁 GLB](anime_student_rigged_v4_web.glb) · [18 秒動作短片](renders/study.mp4) · [驗證紀錄](QA.md)

[![模型實際渲染的正側背、開襟插袋、臉部、表情與制服細節](renders/sheet.jpg)](renders/sheet.jpg)

## 這次精修

以設定表的正面輪廓和臉部近照為準。正面圖從鞋底到髮頂約 6.6 頭身，右下角文字另標 5.1 頭身。V4 沿用圖中的肩寬、腰線和腿長，含鞋與髮頂高 157 公分。

- [眉眼與瀏海](renders/match.png)使用弧形上眼線和暖灰棕漸層虹膜。中央髮束垂至兩眼之間，左右的碎髮分別沿眉骨與耳前收尖。可從[斜側](renders/turn.png)、[正側](renders/profile.png)、[後腦](renders/rear.png)和[髮旋](renders/crown.png)查看髮束走向。
- [開襟插袋](renders/relaxed.png)重現設定圖中微偏頭、單腳承重的交叉站姿。外套敞開後能看到[襯衫、斜紋領帶、皮帶扣與袋口](renders/pockets.png)。[整理領帶](renders/portrait.png)保留為另一個姿勢。
- [制服翻領](renders/lapel.png)有細滾邊。左胸[月桂盾徽](renders/badge.png)、[金色鈕釦](renders/buttons.png)、袖口、褲腳摺線、[樂福鞋](renders/shoe.png)的帶片和分層鞋底均有獨立造型。

[![完整版 GLB 的 360 度轉身與眼部近景](renders/turntable.webp)](renders/study.mp4)

短片從左側看全身，右側看局部。依序為轉身與眨眼、開襟插袋、步行、托腮和揮手。影片由完整版 GLB 實際播放與運鏡錄製，無音軌。

## 選擇檔案

| 用途 | 檔案 | 大小 | 三角面 |
| --- | --- | ---: | ---: |
| 在 Blender 編輯、擺姿勢與渲染 | [原生場景](anime_student_rigged_v4.blend) | 15.54 MB | — |
| 眼睛、髮絲、校徽等近距離特寫 | [完整版 GLB](anime_student_rigged_v4.glb) | 29.41 MB | 750,393 |
| 素材庫互動預覽 | [網頁版 GLB](anime_student_rigged_v4_web.glb) | 7.52 MB | 229,327 |

兩個 GLB 共用 41 根骨骼、相同的初始姿勢、形態鍵名稱與六個片段。網頁版重新取樣模型曲線，檔案縮小約 74%。[素材庫](../../../../index.html?asset=or-original%3Aanime-student-rigged-v4)以靜態圖開場，啟動 3D 檢視時才下載網頁版。共用載入器以 `or-original:anime-student-rigged-v4` 取得完整版。直接在 GitHub 瀏覽時可先看上方的圖和短片。

## 離線檢視

[離線預覽產生器](../../../../source-snapshots/or-original/preview_anime_student_v4.mjs.txt)可將網頁版 GLB 和檢視工具打包成一個 HTML 檔，詳見[建置指令](QA.md#離線預覽)。用支援 WebGL 2 的瀏覽器開啟 `Student-V4.html`，即可在本機旋轉角色、調整表情強度與切換衣襟。桌面模式左邊看全身，右邊看選定的部位。窄螢幕一次顯示一個鏡頭。

- 拖曳旋轉、滾輪縮放、按住 Shift 拖曳平移，雙擊恢復該鏡頭。觸控可用雙指縮放和平移。
- 「隨姿勢」沿用動作裡的表情。開襟插袋會固定外套開度。按「儲存 PNG」可匯出透明背景的模型畫面。
- HTML 內含模型資料，適用範圍與 GLB 相同。

## 在 Blender 擺姿勢

1. 用 Blender 4.3.2 開啟原生場景。選取 `Student` 骨架，在「物件屬性 → 自訂屬性」將滑桿設為 0 到 1。場景的文字編輯器內另有 `START • 使用說明`。
2. 到「動作編輯器」選取片段。要改回手動控制，先解除動作連結，再清除骨骼姿勢及滑桿值。動作本身帶有表情關鍵幀。
3. 從 `09 • Cameras` 的七台相機中選取鏡頭，以 Ctrl + 數字鍵盤 0 切換。實體檢視為了編輯方便隱藏了輪廓殼。按 F12 可渲染完整描線。

| 動作 | 表現 |
| --- | --- |
| `Idle`、`Walk`、`Wave` | [待機眨眼](renders/blink.png)、[原地步行](renders/walk.png)、[揮手微笑](renders/wave.png) |
| `Relaxed`、`Thinking`、`Portrait` | [開襟插袋](renders/relaxed.png)、[托腮思考](renders/thinking.png)、[整理領帶](renders/portrait.png)三個定格姿勢 |
| `Blink`、`Smile`、`Surprise`、`Thinking` | 臉部滑桿分別控制閉眼、[微笑](renders/smile.png)、[驚訝](renders/surprise.png)、思考。托腮的手勢由同名動作控制。 |
| `Unbutton` | 連動外套、描線與褲袋口共八個部件。也可將 `CoatOpen` 骨骼沿局部 Y 軸移動 0 至 0.10 m。 |

## 匯入與使用限制

- GLB 以 `COLOR_0` 和 `KHR_materials_unlit` 顯色，不需外部貼圖。主材質雙面，輪廓材質 `Contour` 保持單面。在 Three.js 裁切近景時，如舉起的手突然消失，可更新蒙皮網格的包圍球，或對這個角色的 `SkinnedMesh` 設定 `frustumCulled = false`。
- **Blender 建議直接開啟原生檔。** 將 GLB 匯回 Blender 4.3 時，Cycles 可能忽略背面剔除而使臉部變黑。這時可在文字編輯器執行[輪廓修正腳本](../../../../source-snapshots/or-original/cycles_contour_v3.py.txt)，再按 F12。這支 V3 腳本亦經 V4 重匯測試。
- 網格以畫面呈現和骨架動作為主。髮束與服裝分層，局部 UV 有重疊。若要用單一貼圖繪製全身或做封閉實體列印，須另行展 UV 或整理網格。新增大幅度姿勢時，請複查手指、衣襬與口袋接觸處。

[技術驗證與重建指令](QA.md) · [檔案清單及校驗值](anime_student_rigged_v4.manifest.json) · [上一版 V3](../v3/README.md)

角色網格依委託提供的設定圖製作。套件僅收錄模型、程式與實際模型畫面，未收錄原始參考圖。沿用素材庫的專案預覽用途，未另授予公開再散布權。
