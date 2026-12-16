# GUN — TAIPEI EXODUS v0.2

原創虛構台北街區的第一人稱恐怖生存撤離遊戲。直接開啟 index.html 或以靜態伺服器提供。既有射擊、載具、撤離玩法保留。

## v0.2
- 隨遊戲時間變化的降雨、風、路面濕度與暮色。
- 濕地制動及轉向抓地力、交通車輛減速排隊、紅黃綠燈與全紅間隔。
- 水流漂移、游泳體力、水面 Fresnel 與波紋近似；相容模式使用簡化色彩及反光。
- HUD 天候、濕度、遊戲時間。

## 驗證與限制
JavaScript 語法已檢查；未進行此次版本的真實瀏覽器及 WebGL shader 實機測試。非實測流體、氣象、車輛或交通模型；非真實 GIS 台北地圖。尚無完整水下世界、真實反射、碰撞破壞或 AAA 資產。參考短片 https://youtube.com/shorts/sa5UPPSCb7E 本次無法讀取，以上為獨立新增的近似自然系統，不代表已逐項重現短片。

## 開發
`python -m http.server 8000`（於儲存庫根目錄執行），再開啟 `http://localhost:8000/GUN/`。WebGL 2 優先，Canvas 相容模式可用。GitHub Pages 需儲存庫既有發佈設定支援 main 根目錄；本次不更動其他專案或 Pages 設定。
