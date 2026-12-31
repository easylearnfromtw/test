# 紫黑髮制服少年 V4.5

[滑動比較 V4.4 與 V4.5](compare.html) · [抬眼微笑](renders/soft_smile.mp4) · [正面精修](renders/front_comparison.jpg) · [視線與髮流](renders/gaze.mp4) · [Blender 原檔](anime_student_rigged_v4.blend) · [完整 GLB](anime_student_rigged_v4.glb) · [網頁 GLB](anime_student_rigged_v4_web.glb) · [驗證紀錄](QA.md)

[![模型實際渲染的正側背、開襟插袋、臉部、表情與制服細節](renders/sheet.jpg)](renders/sheet.jpg)

## 正面與眼神

[![左邊為 V4.4 製作稿，右邊為 V4.5。兩版使用相同正交鏡頭，下方放大眉眼、嘴形和下巴](renders/front_comparison.jpg)](renders/front_comparison.jpg)

這次讓五官比例更接近真人，保留設定圖的紫黑髮、暖灰棕虹膜和微微上挑的眼尾。單眼寬度由 39.2 縮至 31.0 mm，虹膜寬度由 20.3 縮至 13.7 mm。上眼瞼隨視線沿眼窩移動。嘴角往兩側展開，下巴末端修圓，耳下仍看得見下顎角。

[在同一鏡位滑動比較](compare.html)可看前一稿 V4.4 與新版 V4.5 的九組渲染圖。按「僅看新版」或「僅看前稿」可看完整的正臉，也可選「微笑」「閉眼」或「驚訝」檢查表情。下載後請保留同目錄的 `renders` 資料夾。GitHub 原始碼頁面可直接看上方的靜態對照圖。設計依據與量法見[正面參考與量測](QA.md#正面參考與量測)。

**在檢視器的「姿勢」選「抬眼」**，可從正面播放 [六秒的抬眼微笑](renders/soft_smile.mp4)。視線先往左下移，頭部和肩膀跟著轉動。眨眼後視線回到鏡頭，頭部略偏，再露出微笑。這段 `SoftSmile` 也收錄在 Blender 和兩份 GLB 裡。

## 試看視線與髮流

開啟[素材庫](../../../../index.html?asset=or-original%3Aanime-student-rigged-v4)的「視線與髮流」，或在本機開啟隨附的離線 HTML。直接在 GitHub 閱讀時，可播放 [8 秒近景](renders/gaze.mp4)。前半示範眼神移動與眨眼，後半由耳側轉向後頸，顯示髮束揚起和回落的時間差。

[九向視線與眨眼對照圖](renders/gaze_study.jpg)固定鏡頭與頭部，依序呈現九個視線方向。最下排可對照眼瞼遮住虹膜的過程。素材庫內按「載入互動 3D」，再選「眼部特寫」，可放大眉眼並從側面檢查眼瞼。

| 想看的部位 | 操作 |
| --- | --- |
| 眼睛 | 按「視線」，在方格內點選或拖曳。方向鍵可微調，按住 Shift 可縮小步幅。「回正」固定看向前方。 |
| 追視 | 開啟「跟隨游標」並在模型上移動滑鼠。手機可用「跟隨觸點」。選「隨動作」恢復動作原有的視線。 |
| 表情 | 視線可配合微笑、驚訝、思考或閉眼。選「眉眼」可放大檢查虹膜與眼皮的交界。 |
| 髮流 | 選「髮流」後可直接切換正面、側面、後斜及背面，並用「微風」試看髮尾回彈。 |

| [正面](renders/head.png) | [斜側](renders/turn.png) | [後斜](renders/rear.png) | [後頸](renders/backhead.png) |
| --- | --- | --- | --- |
| ![正面](renders/head.png) | ![斜側](renders/turn.png) | ![後斜](renders/rear.png) | ![後頸](renders/backhead.png) |

外層髮束由髮旋向下彎，穿插長短不同的細束。鬢髮向內收，耳側使用固定的內層遮住耳廓，外層髮尾隨動作回擺。後腦分三層，越接近後頸，髮束越短、厚度越薄。抬眼、待機、步行和揮手時，瀏海、鬢髮、後髮和呆毛各自彎曲，髮尾比主要髮束稍晚回落。

## 這次的臉型

[![V4.2 與 V4.5 使用相同的正交鏡頭，右圖實線為新版皮膚輪廓](renders/profile_comparison.jpg)](renders/profile_comparison.jpg)

以閉口唇線到下巴最低點的垂直距離為準，V4.2 是 23.4 mm、V4.4 是 30.8 mm，這版是 28.8 mm。下巴最低點上方 10 mm 處的寬度從前一稿的 37.7 mm 增至 50.6 mm，臉頰在上方 70 mm 處維持 131.7 mm。[鼻唇與下顎](renders/jaw.png)可看出鼻尖、唇峰、唇下凹處和頸部的銜接。[托腮](renders/thinking.png)的手腕和指尖也配合新位置調整。設計時參看了 [17 份公開 VRM 範例](QA.md#側臉參考範例)。

[![V4 與 V4.5 正面、斜側與側面比較](renders/face_comparison.jpg)](renders/face_comparison.jpg)

這張圖與[同步轉面短片](renders/face_turn.mp4)的對照基準是[原始 V4](https://github.com/easylearnfromtw/test/blob/1ec0c7456fa5ddf4bca4b1ed93b61c16e48c3c5d/or-sport/assets/model-library/packages/original-characters/anime-student/v4/README.md)。從下巴最低點往上 70 mm 量測，皮膚寬度由 169.9 mm 收至 131.7 mm。這個截面的位置也隨下巴延長而改變。V4.5 沿用原本的資料夾、素材 ID 和骨架。

## 造型與比例

以設定表的正面輪廓和臉部近照為準。正面圖從鞋底到髮頂約 6.6 頭身，右下角文字另標 5.1 頭身。V4.5 沿用圖中的肩寬、腰線和腿長，含鞋與髮頂高 157 公分。

- [透明半身像](renders/studio.png)由 Blender 場景直接渲染，尺寸為 2048 × 2560 像素，包含髮頂與胸前校徽。可將 PNG 放到任意底色上檢視髮尾。
- [眉眼與瀏海](renders/match.png)使用弧形上眼線和暖灰棕漸層虹膜。中央髮束垂至兩眼之間，左右的碎髮分別沿眉骨與耳前收尖。可從[斜側](renders/turn.png)、[正側](renders/profile.png)、[後腦](renders/rear.png)和[髮旋](renders/crown.png)查看髮束走向。
- [開襟插袋](renders/relaxed.png)重現設定圖中微偏頭、單腳承重的交叉站姿。外套敞開後能看到[襯衫、斜紋領帶、皮帶扣與袋口](renders/pockets.png)。[整理領帶](renders/portrait.png)保留為另一個姿勢。
- [制服翻領](renders/lapel.png)有細滾邊。左胸[月桂盾徽](renders/badge.png)、[金色鈕釦](renders/buttons.png)、袖口、褲腳摺線、[樂福鞋](renders/shoe.png)的帶片和分層鞋底均有獨立造型。

[![完整版 GLB 的 360 度轉身與眼部近景](renders/turntable.webp)](renders/study.mp4)

短片從左側看全身，右側看局部。依序為轉身與眨眼、開襟插袋、步行、托腮和揮手。影片由完整版 GLB 實際播放與運鏡錄製，無音軌。

## 選擇檔案

| 用途 | 檔案 | 大小 | 三角面 |
| --- | --- | ---: | ---: |
| 在 Blender 編輯、擺姿勢與渲染 | [原生場景](anime_student_rigged_v4.blend) | 31.21 MB | — |
| 眼睛、髮絲、校徽等近距離特寫 | [完整版 GLB](anime_student_rigged_v4.glb) | 49.57 MB | 1,138,173 |
| 素材庫互動預覽 | [網頁版 GLB](anime_student_rigged_v4_web.glb) | 14.73 MB | 369,629 |

兩個 GLB 共用 41 根骨骼、相同的初始姿勢、形態鍵名稱與七個片段。網頁版重新取樣模型曲線，檔案縮小約 70%。[素材庫](../../../../index.html?asset=or-original%3Aanime-student-rigged-v4)以靜態圖開場，啟動 3D 檢視時才下載網頁版，可按「側臉特寫」直接轉至 90°。共用載入器以 `or-original:anime-student-rigged-v4` 取得完整版。直接在 GitHub 瀏覽時可先看上方的圖和短片。

## 離線檢視

[離線預覽產生器](../../../../source-snapshots/or-original/preview_anime_student_v4.mjs.txt)可將網頁版 GLB 和檢視工具打包成一個 HTML 檔，詳見[建置指令](QA.md#離線預覽)。用支援 WebGL 2 的瀏覽器開啟 `Student-V4.5.html`，即可在本機旋轉角色、調整表情強度與切換衣襟。桌面模式左邊看全身，右邊看選定的部位。窄螢幕一次顯示一個鏡頭。

- 含舊版模型的檔案可按「臉型對照」。桌面上左邊是 V4，右邊是 V4.5。對照時暫停手動追視，讓兩版使用相同的表情。拖曳任一邊可同步旋轉，兩邊共用表情。手機按「對照」，再用「調整前」和「調整後」在同一角度切換。按「左側」或「右側」看兩面輪廓，按「下顎」放大鼻唇和下巴。
- 拖曳旋轉、滾輪縮放、按住 Shift 拖曳平移，雙擊恢復該鏡頭。觸控可用雙指縮放和平移。
- 「隨姿勢」沿用動作裡的表情。開襟插袋會固定外套開度。按「儲存 PNG」可匯出透明背景的模型畫面。
- HTML 內含模型資料，適用範圍與 GLB 相同。

## 在 Blender 擺姿勢

1. 用 Blender 4.3.2 開啟原生場景。選取 `Student` 骨架，在「物件屬性 → 自訂屬性」將滑桿設為 0 到 1。場景的文字編輯器內另有 `START • 使用說明`。
2. 到「動作編輯器」選取片段。要改回手動控制，先解除動作連結，再清除骨骼姿勢及滑桿值。動作本身帶有表情關鍵幀。
3. 從 `09 • Cameras` 的八台相機中選取鏡頭，以 Ctrl + 數字鍵盤 0 切換。`04 • Profile` 為側面，`08 • Nose and jaw` 為下顎特寫。實體檢視為了編輯方便隱藏了輪廓殼。按 F12 可渲染完整描線。

| 動作 | 表現 |
| --- | --- |
| `SoftSmile` | [抬眼微笑](renders/soft_smile.mp4)。建議用 02 號鏡頭，將時間軸設為第 1 到 144 幀，24 fps。第 145 幀回到起點。 |
| `Idle`、`Walk`、`Wave` | [待機眨眼](renders/blink.png)、[原地步行](renders/walk.png)、[揮手微笑](renders/wave.png) |
| `Relaxed`、`Thinking`、`Portrait` | [開襟插袋](renders/relaxed.png)、[托腮思考](renders/thinking.png)、[整理領帶](renders/portrait.png)三個定格姿勢 |
| `Blink`、`Smile`、`Surprise`、`Thinking` | 臉部滑桿分別控制閉眼、[微笑](renders/smile.png)、[驚訝](renders/surprise.png)、思考。托腮的手勢由同名動作控制。 |
| `LookLeft`、`LookRight`、`LookUp`、`LookDown` | 依正面觀看者的左右上下控制雙眼。每軸一次選一個方向，可水平與垂直同時使用。 |
| `Breeze`、`Flutter` | 髮束揚起與髮尾延遲回落。四組髮片共用這兩個控制。 |
| `Unbutton` | 連動外套、描線與褲袋口共八個部件。也可將 `CoatOpen` 骨骼沿局部 Y 軸移動 0 至 0.10 m。 |

## 在引擎控制眼睛

GLB 的 `Expression` 有八個形態鍵。若用 Three.js 同時播放動作與控制視線，每幀先執行 `mixer.update(dt)`，再寫入視線權重。以下的 `x` 向右為正，`y` 向上為正，範圍均為 −1 到 1。

```js
const face = gltf.scene.getObjectByName('Expression')
const keys = face.morphTargetDictionary
function look(x, y) {
  const w = face.morphTargetInfluences
  const amount = value => Math.min(1, Math.max(0, value))
  w[keys.LookLeft]  = amount(-x)
  w[keys.LookRight] = amount(x)
  w[keys.LookUp]    = amount(y)
  w[keys.LookDown]  = amount(-y)
}
```

眼神透過形態鍵控制，雙眼連動。原生場景與 GLB 均保留髮束動作曲線。若需連接即時臉部追蹤或 VRM 軟體，需自行對應輸入訊號並轉換格式。

## 匯入與使用限制

- GLB 以 `COLOR_0` 和 `KHR_materials_unlit` 顯色，不需外部貼圖。主材質雙面，輪廓材質 `Contour` 保持單面。在 Three.js 裁切近景時，如舉起的手突然消失，可更新蒙皮網格的包圍球，或對這個角色的 `SkinnedMesh` 設定 `frustumCulled = false`。
- **Blender 建議直接開啟原生檔。** 將 GLB 匯回 Blender 4.3 時，Cycles 可能忽略背面剔除而使臉部變黑。這時可在文字編輯器執行[輪廓修正腳本](../../../../source-snapshots/or-original/cycles_contour_v3.py.txt)，再按 F12。這支 V3 腳本亦經 V4.5 重匯測試。
- 網格以畫面呈現和骨架動作為主。髮束與服裝分層，局部 UV 有重疊。若要用單一貼圖繪製全身或做封閉實體列印，須另行展 UV 或整理網格。新增大幅度姿勢時，請複查手指、衣襬與口袋接觸處。

[技術驗證與重建指令](QA.md) · [檔案清單及校驗值](anime_student_rigged_v4.manifest.json) · [歷史版本 V3](../v3/README.md)

角色網格依委託提供的設定圖製作。套件僅收錄模型、程式與實際模型畫面，未收錄原始參考圖。沿用素材庫的專案預覽用途，未另授予公開再散布權。
