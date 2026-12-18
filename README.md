# OR SPORT — 角色中心獨立原始碼包

快照來源：easylearnfromtw/test main 1abff31bf1739e60fcd2f2cb9db864846f3717f0
角色：21 位；作者 V11、努力姐 V9。包含 Three.js 程序化建模、骨架動畫、服裝網格、頭像和必要貼圖。

## 啟動

解壓縮後，在此資料夾執行 `python -m http.server 8000`，瀏覽 http://localhost:8000/or-sport/characters.html 。Three.js 0.170.0 由原頁面的 CDN 載入，因此須連網。不要直接以 file:// 開啟 ES modules。

本包保留原始相對路徑。運動城市及其他遊戲未打包；原頁面返回運動城市的連結僅供完整專案使用。模型是 JavaScript 程序化網格，不是 Blender/FBX/GLB 匯出檔。原始素材授權文件隨附。未做本機 WebGL 渲染驗證。
