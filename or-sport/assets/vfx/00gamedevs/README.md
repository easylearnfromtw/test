# OR-SPORT VFX 素材庫 · 00GameDevs

本資料夾收錄 upstream 1.0.0 的全部 100 款特效 JavaScript 模組與 39 個共用 runtime 模組，程式碼固定於 commit 2063c0566506f07b13683a44d5ee2d035ed3058b；139 個 JS 檔案逐一核對 Git blob SHA。原始作者 00GameDevs（@00vchannel），MIT。保留 LICENSE、NOTICE.md、原始 catalog 與整合文件。此為瀏覽器 runtime 素材副本，未匯入宣傳 GIF、原站 UI、CLI、TypeScript 宣告或範例專案。

- [原始專案](https://github.com/00vchannel/00GameDevs-VFX-Library/tree/2063c0566506f07b13683a44d5ee2d035ed3058b)
- [素材目錄](./catalog.html) · [上游整合文件](./docs/INTEGRATION.md) · [授權](./LICENSE)
- 分類：範圍 45、光束 11、環境 1、爆炸 17、傳送 1、投射物 10、畫面特效 2、防禦 4、煙霧 5、龍卷風 4。

## 使用方式

原始套件要求 Three.js >= r186，目標版本 r187，WebGL2。OR-SPORT 現有部分遊戲使用 r170，請勿直接混用不同版本的 Three.js 物件或批次升級既有遊戲；先在獨立頁面或完成升級的遊戲測試。下列程式假設該頁已配置符合版本的 three / three/addons/ import map。

```js
import { createEffect } from './assets/vfx/00gamedevs/or-vfx.js';
const fx = await createEffect('fireworks-bloom', { fireworkCount: 8 });
scene.add(fx.group);
// In the existing frame loop:
fx.update(deltaSeconds);
// If the selected effect requires a render hook, use its documented render contract.
// On completion or removal:
// scene.remove(fx.group); fx.dispose();
````

不要將特效當作物理或碰撞引擎。武器拖影、畫面衝擊、互動地霧與部分光暈特效有專屬接法，請先讀取 catalog 的 integrationType / requiredRenderHook 與 docs/INTEGRATION.md。手機優先選 low 負載，限制同時特效數量；上游負載評估不是 OR 裝置實測。現階段完成素材庫匯入及雜湊驗證，尚未實機渲染或掛載到既有遊戲。
