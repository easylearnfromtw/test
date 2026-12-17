# IRIS 第一人稱武器

在 WebGL 版選擇 **1 手槍**，按住 **V** 讓支撐手放低，查看側面裝甲。放開回到雙手持槍。**右鍵或 Q** 瞄準，**R** 換彈。檢視只移動武器鏡頭，世界鏡頭與射擊方向保持不變。觸控版沿用瞄準、換彈按鈕，檢視需要鍵盤。

下方兩張街景保留原版操作介面示例。新版武器近照見下表。

![街景與觸控操作](screens/iris-field-mobile.webp)

![街景瞄準](screens/iris-field-ads.webp)

## 裝甲手槍改版

| 先前檢視角度 | 本版檢視角度 |
| --- | --- |
| ![先前外殼](screens/iris-inspect-original.webp) | ![新外殼與握姿](screens/iris-inspect.webp) |

槍身外殼由 31,088 增至 48,892 個三角面。瞄具左側加上帶齒調節輪，沿著橙色線纜可看到固定扣。握把的防滑條、底部金屬框、扳機護圈和瞄具邊框各自有倒角。接縫陰影在 Blender 烘焙。近景著色器分開處理皮膚、袖口、陶瓷、橡膠與金屬。九組槍殼材質合併為一次繪製，基礎槍身與手部另計。

開啟動態效果時，換彈會將槍轉向側面。左手先移到握把下方，接著和發光電芯一起向下移動、重新推入，再回到支撐位置。這段動畫共 1.05 秒，沿用原有的補彈判定。關閉動態效果會停用這段翻轉和電芯移動。

## 模型近照

以下由遊戲的 WebGL 繪圖流程輸出。測試固定時間、換成單色背景並隱藏 HUD，方便檢查輪廓與接觸點。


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

## 松山雨景效能

[沿用前一版測試條件](encounters.md)，以 Chromium 156、SwiftShader、800 × 450、最高細節測試。固定 14 個可見模型，暖機 4 幀後取 8 幀，每幀同步讀回像素。每版各測一組。

| 版本 | 平均每幀 | 最慢一幀 |
| --- | ---: | ---: |
| 上一版 4c8cbcd | 4171 ms | 4627 ms |
| 新槍殼、近景著色器和街區包圍盒剔除 | 2830 ms | 3023 ms |

本次平均幀時間縮短約 32%，約 0.35 FPS，軟體繪圖仍不流暢。這組對照包含多項變更，無法單獨歸因，也無法推算實體裝置效能。使用 `node tests/frame-sample.cjs` 重測。另可用 `node tests/street-frustum.cjs` 檢查直式、橫式與超寬視窗下的街區可見性。
