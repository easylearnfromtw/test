# ORCHID 蘭亭

獨立靜態互動預覽；直接造訪 `orchid/`，不需要建置或金流服務。開發時從儲存庫根目錄執行 `python3 -m http.server 3000`。

## 網站頁面

首頁是 `orchid/`。`lobby/`、`games/`、`news/`、`shop/`、`redeem/`、`account/` 和 `character/` 各自有 `index.html`。遊戲檔案用 `games/?game=amity`，手札文章用 `news/?letter=1`。頁面連結支援瀏覽器上一頁，帳號與點數資料沿用同一份本機儲存。

## 已實作
- 四款遊戲介紹與收藏、公告分類及文章頁
- 本機試玩身分切換、個別收藏、點數與背包（localStorage）
- 商店點數兌換、餘額檢查、重複購買防護
- `ORCHID2026` 代碼每個本機試玩身分限領一次
- 原創 SVG 蘭小黑：獨立頭、手臂、雙腿、瞳孔圖層，眨眼、頭部擺動、游標視線、揮手；支援減少動態效果
- 手機版、鍵盤操作與可直接開啟的頁面連結

## 正式共用登入的串接規格
本版不是安全認證服務。輸入郵件只能選取本機試玩資料，不代表郵件所有權；不能作為遊戲授權、庫存或權益依據。沒有收集密碼、後端或真實遊戲連線。

建議建立獨立的 ORCHID 身分服務，採 OpenID Connect Authorization Code + PKCE。四款遊戲分別登記 client_id 和精確允許的 redirect_uri。透過不可變的 `sub` 關聯玩家；以伺服器 session + Secure/HttpOnly/SameSite cookies 儲存登入狀態，不將 access token 放在 localStorage。跨網域登入透過身分服務重新導向，不依賴共用 localStorage。

建議伺服器端 API：
- `GET /api/me`：玩家 ID、名稱、蘭葉餘額
- `GET /api/games`：遊戲目錄及正式啟動網址
- `GET /api/news?category=`：公告內容
- `GET /api/shop/products`、`GET /api/inventory`：商品及持有物品
- `POST /api/shop/redeem {productId, idempotencyKey}`：以資料庫交易扣點及發放物品
- `POST /api/codes/redeem {code, idempotencyKey}`：檢查到期日、適用遊戲、總量、每帳號上限，以唯一索引防止重複兌換

商品價格、點數、代碼有效性必須由伺服器計算。正式帳號需具備註冊驗證、登入/登出、帳號復原、限流與權限控管。公告與商品管理介面需限制管理員。將 app.js 的本機狀態操作替換為上述 API；不可直接信任預覽版資料。實際遊戲網址尚未提供，遊戲介紹頁目前提供介紹與收藏。

## 美術
角色以 SVG 分層繪製，未直接使用參考圖。紙感以 SVG 噪點疊加；森林、封面為 CSS 插畫。字型使用 Google Fonts，無法連線時自動使用系統字型。這是網頁 2D 分層角色，非 Live2D Cubism 格式。


## 3D 大廳（v3）
`lobby3d.js` 使用 Three.js 建立真正的 WebGL 網格場景：電視外殼、玻璃螢幕、旋鈕、天線、櫃台、收銀機、公告牌、窗戶、燈具與植栽。支援 OrbitControls 視角旋轉及縮放、Raycaster 物件點擊。電視開遊戲介紹、櫃台開商店、公告牌開公告、禮物牌開兌換。下方平面選單提供鍵盤及 WebGL 無法啟用時的操作入口。

大廳頁的「下載大廳模型 .GLB」會匯出場景網格、材質與內嵌貼圖，可匯入 Blender、Godot、Unity 等支援 glTF 的工具。這是可繼續精修的低多邊形建模初版；蘭小黑依需求保持原本 SVG 分層 2D 動畫，以投影定位貼合 3D 地板，角色不包含在大廳 GLB。網頁燈光、鏡頭及 2D 角色互動由程式建立。Three.js 0.170.0 及其附加模組透過 jsDelivr 載入，首次啟用需要網路與 WebGL。

## 視覺改版（v9）
- 米白紙色、墨綠文字、暖金點綴，統一圓角、間距和陰影。
- 四款遊戲使用新繪製的概念插畫，`assets/worlds-atlas.webp` 為四格素材圖；CSS 按原始比例裁切顯示，3D 電視貼圖也共用這份素材。插畫不是實際遊戲截圖。
- 遊戲與角色介紹採雙頁手札，包含紙張、相片、迴紋針、手寫註記與章印；手機改成直式閱讀。
- 新聞為圓角卡片與信件閱讀頁；商店為紀念品卡片；帳號有餘額、收藏與物品展示；登入及兌換採雙欄插畫面板。
- 保留既有本機帳號、收藏、點數與兌換資料格式，沒有改成正式後端認證。
- 保留輪播的持續網格與拖曳；檢查箭頭、滑動、快速連點、鍵盤、購買與重複代碼檢查，以及 320–1440px 六種寬度。WebGL 物件點擊和 GLB 匯出另行檢查。
