# 00GameDevs 官網素材 / OR AAA asset library

來源：https://00gamedevs.com/zh-TW/  
作者：00GameDevs (@00vchannel)。官方匯出原始程式 MIT，須保留版權與授權文字；不包含網站 UI、品牌或其他宣傳素材。

- 既有 100 款 VFX 保留於 [vfx library](../../../vfx/00gamedevs/catalog.html)，不重複下載。
- 本區收錄官方物件與 Shader。初始 10 個來源 ID 來自[官方整合指南](https://00gamedevs.com/ai/integration.zh-TW.md)，尚未本地下載的項目在 OR 目錄中標記 source-reference。
- 下載器從官方 v2 目錄取得實際素材清單，限同站 HTTPS、已知整合介面，逐檔核對 SHA-256 與嵌入授權。只有校驗通過才標成 local-copy；不執行下載程式。下載成功按官方規格回報一次；失敗不代表下載未成功。
- 版本以 SHA-256 分目錄保存，原始碼與 metadata 不覆蓋舊版。失敗請見 import-report.json。
- 目標 Three.js r187 / WebGL2；既有 OR r170 遊戲不可直接混用。scene-object、postprocess、scene-renderer 要採用各自的整合方式，尚未進行遊戲實測。

從 repo 根目錄執行：`python3 or-sport/tools/import_00gamedevs_web.py`。亦可於 GitHub Actions 手動執行 OR 00GameDevs official exports 工作流程。
