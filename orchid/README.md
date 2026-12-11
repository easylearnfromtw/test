# ORCHID 蘭亭

獨立靜態互動預覽；直接造訪 `orchid/`，不需要建置或金流服務。開發時從儲存庫根目錄執行 `python3 -m http.server 3000`。

## 已實作
- 四款遊戲介紹與收藏、公告分類及全文視窗
- 本機試玩身分切換、個別收藏、點數與背包（localStorage）
- 商店點數兌換、餘額檢查、重複購買防護
- `ORCHID2026` 代碼每個本機試玩身分限領一次
- 原創 SVG 蘭小黑：獨立頭、手臂、雙腿、瞳孔圖層，眨眼、頭部擺動、游標視線、揮手；支援減少動態效果
- 手機版、鍵盤操作、原生 dialog 焦點管理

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

商品價格、點數、代碼有效性必須由伺服器計算。正式帳號需具備註冊驗證、登入/登出、帳號復原、限流與權限控管。公告與商品管理介面需限制管理員。將 app.js 的本機狀態操作替換為上述 API；不可直接信任預覽版資料。實際遊戲網址尚未提供，所以介紹視窗不會導向猜測的遊戲連結。

## 美術
角色以 SVG 分層繪製，未直接使用參考圖。紙感以 SVG 噪點疊加；森林、封面為 CSS 插畫。字型使用 Google Fonts，無法連線時自動使用系統字型。這是網頁 2D 分層角色，非 Live2D Cubism 格式。
