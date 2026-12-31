# 紫黑髮制服少年 V3

[Blender 可編輯檔](anime_student_rigged_v3.blend) · [GLB 模型](anime_student_rigged_v3.glb) · [檢測數據](anime_student_rigged_v3.qa.json) · [素材庫](../../../../index.html?asset=or-original%3Aanime-student-rigged-v3)

![全身三視圖、站姿與表情](renders/sheet.jpg)

## 造型與比例

依委託提供的設定表及臉部特寫重新建模。正面圖從鞋底到髮頂約為頭高的 6.6 倍，圖表右下另標約 5.1 頭身。本版依正面圖安排肩線、外套下襬與腿長，髮頂高 157 公分。斜側站姿採用交叉腿和偏頭，手勢改為整理領帶，外套維持扣合。

- [眼睛與髮束](renders/detail.png)的上眼皮微壓虹膜，瞳色由深棕過渡至暖灰棕。額前髮束沿額頭弧面分層，眉眼、腮紅與鼻尖各自塑形或上色。
- [制服](renders/bust.png)包含灰紫斜紋領帶、翻領滾邊、穿著者左胸的月桂盾徽、兩顆前釦與每側三顆袖釦。[樂福鞋](renders/shoe.png)包含鞋帶片、鞋面縫邊與分層鞋底。
- 所有預覽取自實際模型。設定表與原始特寫未納入套件。本項目未另授予公開再散布權。

## 如何使用

建議在 Blender 4.3 開啟原生檔。實體檢視使用頂點色，為方便編輯已隱藏輪廓殼。按 F12 可看含輪廓的 Cycles 成圖。骨架物件為 `Student`，可在動作編輯器選擇片段。臉部物件 `Expression` 的形態鍵可以在 0 到 1 之間調整。

| 控制 | 預覽 |
| --- | --- |
| Idle、Walk、Wave | [站立](renders/front.png)、[原地走路](renders/walk.png)、[揮手](renders/wave.png) |
| Portrait | [整理領帶的靜態姿勢](renders/portrait.png) |
| Blink、Smile、Surprise | [閉眼](renders/blink.png)、[微笑](renders/smile.png)、[驚訝](renders/surprise.png) |

GLB 使用 `COLOR_0` 與 `KHR_materials_unlit`，不依賴外部貼圖。主材質雙面，輪廓材質 `Contour` 必須單面顯示。整體 406,158 個三角面，供近景與造型檢視。尚未製作行動裝置用的低面數版。局部 UV 可重疊，若要製作全身單張貼圖，需先重新展開。

**重新匯入 Blender 時**，Cycles 4.3 可能忽略 GLB 的背面剔除而遮黑臉部。直接開啟原生檔即可保留輪廓。如果必須從 GLB 匯入，請在 Blender 文字編輯器開啟並執行 [Cycles 輪廓修正腳本](../../../../source-snapshots/or-original/cycles_contour_v3.py.txt)，再渲染。腳本會對輪廓材質加入背面透明節點，並將場景色彩轉換切到 Standard。

## 驗證紀錄

| 檢查 | 結果 |
| --- | --- |
| Khronos glTF Validator 2.0.0-dev.3.10 | 0 錯誤、0 警告。34 則資訊說明每個網格保留的 UV 目前未連接貼圖。 |
| Blender 4.3.2 匯入 GLB | 高 1.5700002 m，34 個蒙皮網格，214,618 頂點，40 根骨骼。權重總和最大誤差為 3 × 10⁻⁸。 |
| Three.js r188 | 載入 4 個片段與 3 個形態鍵。以 24 fps 取樣每個片段，最低鞋底距地面的絕對誤差小於 0.001 mm。未測試其他目標引擎。 |
| 畫面比對 | [原生檔](renders/head.png) · [Three.js 實際讀取 GLB](renders/glb_web.png) · [GLB 匯回 Cycles 並修正材質後](renders/glb_cycles.png) |

## 重建與結構檢查

從儲存庫根目錄執行。設定 `STUDENT_OUT` 可改用其他輸出資料夾。第一條指令重建原生檔、GLB 與各攝影角度的 PNG，第二條指令重新匯入並寫入檢測數據。總覽與跨引擎比對圖另行產生。

```sh
PUBLISH=1 SAMPLES=12 blender --background --factory-startup --python-exit-code 1 \
  -P or-sport/assets/model-library/source-snapshots/or-original/anime_student_v3.py.txt
blender --background --factory-startup --python-exit-code 1 \
  -P or-sport/assets/model-library/source-snapshots/or-original/qa_anime_student_v3.py.txt -- \
  or-sport/assets/model-library/packages/original-characters/anime-student/v3/anime_student_rigged_v3.glb
```
