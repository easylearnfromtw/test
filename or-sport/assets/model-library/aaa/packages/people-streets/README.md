# OR AAA 人物與街景素材包

已選定 12 個 Kenney CC0 套件（552 個 GLB）與 KayKit Adventurers 5 款角色。首批 8 個 GLB 已驗證原始 Git blob，批次匯入以 sources.json 固定來源版本。保留作者、授權、模型原檔、骨架、動畫與貼圖；縮圖若存在一併保存。程式不執行上游程式碼，檢查 GLB header、外部依賴、原始 hash、動畫與骨架資料。素材多為 stylized / low-poly，適合 LOD、NPC crowd、灰盒與二次建模，不宣稱為已完成 AAA 寫實角色。使用 Mixamo 動畫需另行合法取得與 retarget，禁止將 Adobe 原始檔公開散布。

- Kenney：animated-characters-protagonists, animated-characters-retro, animated-characters-survivors, blocky-characters, mini-characters, city-kit-commercial, city-kit-industrial, city-kit-roads, city-kit-suburban, modular-buildings, retro-urban-kit, car-kit。授權見 kenney/LICENSE.txt，來源 https://github.com/Hidencod/tge-assets。
- KayKit Adventurers：Barbarian、Knight、Mage、Rogue、Rogue Hooded；授權見 kaykit/LICENSE.txt，來源 https://kaylousberg.itch.io/kaykit-adventurers。
- 可商用、修改、再散布（CC0）；保留來源是 OR 自有治理規則。
- 實際完整匯入數以 import-report.json 及 catalog.json 為準；遊戲整合、實機效能、碰撞體、LOD 與 PBR 重製尚未測試。

本地匯入：`python3 or-sport/tools/import_people_streets.py`（repo 根目錄）。亦可於 GitHub Actions 執行 OR People and Streets CC0 import。
