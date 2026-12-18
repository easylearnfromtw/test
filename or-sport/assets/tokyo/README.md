# Tokyo Metropolitan Tour

道路、水域與建築外框採用日本國土地理院「地理院地図Vector（仮称）提供実験」的地理院向量圖磚，加工後用於遊戲。原始資料與本球場的創作內容應分開解讀。

出典　国土地理院「地理院地図Vector（仮称）提供実験」ベクトルタイルを加工して作成

- [圖磚說明](https://maps.gsi.go.jp/development/vt.html)
- [日本國土地理院使用條款](https://www.gsi.go.jp/kikakuchousei/kikakuchousei40182.html)
- 原始圖磚位址為 `https://cyberjapandata.gsi.go.jp/xyz/experimental_bvmap/{z}/{x}/{y}.pbf`。

## 街區資料

`streets.json` 將圖磚反投影後，以北緯 35.675、東經 139.747 為中心，向東為 X 正向，向南為 Z 正向。各點取整至公尺，與 `engine/world-sites.js` 的球場座標一致。

- `blocks` 採用第 14 級圖磚的建築外框，依球道距離和面積篩選，簡化多邊形，移除球道內的建築。每個陣列依序放置 X、Z 座標，最後一點接回第一點。
- `roads` 採用第 11 級主要道路及第 14 級球道周邊的道路。第一個數值是依道路分類估算的寬度，其餘為折線座標。
- `water` 由第 11 級水域外框裁切、簡化而來。

比賽範圍為東京市區周邊 44 × 40 公里。18 洞從澀谷開球，連續經過池袋、後樂園、日本橋，最後抵達銀座。每一洞的球洞和下一洞的發球點使用相同座標。

地形使用 [Mapzen Terrain Tiles on AWS](https://registry.opendata.aws/terrain-tiles/) 轉製的 `elevation.bin`，網格規格、來源及授權見[區域球場圖資](../regions/README.md)。道路轉折經簡化，建築高度、外牆、招牌、植栽和球道為遊戲設計。擊球區會調整坡度，圖資不適用於導航或測量。
