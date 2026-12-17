# IRIS 第一人稱武器

在 WebGL 版選擇 **1 手槍**，按住 **V** 讓支撐手放低，查看側面裝甲。放開回到雙手持槍。**右鍵或 Q** 瞄準，**R** 換彈。檢視只移動武器鏡頭，世界鏡頭與射擊方向保持不變。觸控版沿用瞄準、換彈按鈕，檢視需要鍵盤。

![街景與觸控操作](screens/iris-field-mobile.webp)

![街景瞄準](screens/iris-field-ads.webp)

## 模型近照

以下由遊戲的 WebGL 繪圖流程輸出。測試固定時間、換成單色背景並隱藏 HUD，方便檢查輪廓與接觸點。

![檢視手槍](screens/iris-inspect.webp)

| 雙手持槍，12 發 | 瞄準，最後 3 發亮橘燈 |
| --- | --- |
| ![手槍](screens/iris-sidearm.webp) | ![瞄準](screens/iris-ads.webp) |
| 換彈中 | 黃銅鍋 |
| ![換彈](screens/iris-reload.webp) | ![黃銅鍋](screens/iris-pan.webp) |
| 環首刀 | 揮刀 |
| ![刀](screens/iris-blade.webp) | ![揮刀](screens/iris-swing.webp) |
| 護甲棍 | 上一版手槍 |
| ![棍](screens/iris-club.webp) | ![舊版](screens/grip-sidearm.webp) |

## 驗證範圍

- 以 Blender 產生三組原創外觀配件，另匯入 [Rico Cilliers 的黃銅鍋](https://polyhaven.com/a/brass_pan_01)（CC0）。[來源及重建說明](../assets/viewmodel/README.md)。
- 手部沿用授權握持網格。拇指甲色、指節與皮膚明暗由材質處理，支撐手會移動，手指仍採固定握姿。瞄具為開孔式框架。
- Chromium 與 SwiftShader 測試涵蓋模型載入、八種前景姿勢、遊戲介面及行動版模擬。Canvas 降級模式維持簡化外觀。未量測實體手機或 MacBook 幀率。
- 在 GUN 目錄啟動本機 HTTP 伺服器後，設 EXODUS_ORIGIN 與 CHROMIUM。執行 `node tests/grip-browser.cjs`，可將 SHOTS 指向已存在的資料夾輸出近照。街景使用 `node tests/field-browser.cjs`。
