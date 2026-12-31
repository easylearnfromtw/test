# OR 共用 3D 建模素材庫

- packages/：已確認可重用的模型、材質、貼圖和授權原檔，保留相對路徑及 Git blob SHA。
- source-snapshots/：程序式建模或場景來源的原始碼快照（.txt 防止誤執行），不是獨立 GLB，須拆分 factory 與依賴。
- catalog.json：完整索引；現有 OR 素材就地引用。
- restricted-reference：EXODUS 專案限定授權，僅索引，不可跨遊戲使用，需另取得作者許可。
- source-reference / review-reference：混合來源或待授權審查。

不另授予第三方權利。原始索引作業未變更來源專案，也未逐項生成 GLB 或測試渲染、骨架、尺寸與引擎相容性。私有專案未掃描。程序式檔案為候選來源，並非逐一抽取其中每個模型。外部專案來源 SHA 記錄於索引。個別新增模型的測試範圍請見各套件說明。

[素材目錄](index.html) · [VFX](../vfx/00gamedevs/catalog.html)

## 授權提醒

[Mixamo 受限區](packages/mixamo-restricted/README.md)：非 CC0 素材使用前必須提醒並核對授權；共用載入器拒絕直接載入受限檔案。

## AAA 素材管線

[AAA 來源與製作規格](aaa/README.md) · [來源索引](aaa/sources.json) · [CC BY 署名](aaa/CREDITS.md)。來源索引不代表已下載；商用與再散布逐素材核對。

## VERGEN 台灣植被（非 CC0）

[樟樹 01 授權與本機使用說明](restricted-references/vergen-camphor-01.md)：單人商用，禁止再散布原始模型及修改版；僅索引，禁止共用載入器直接載入。

## OR 原創人物 · 紫黑髮制服少年 V4.5

[模型與操作說明](packages/original-characters/anime-student/v4/README.md) · [滑動比較前後稿](packages/original-characters/anime-student/v4/compare.html) · [正面精修](packages/original-characters/anime-student/v4/renders/front_comparison.jpg) · [抬眼微笑](packages/original-characters/anime-student/v4/renders/soft_smile.mp4) · [視線與髮流近景](packages/original-characters/anime-student/v4/renders/gaze.mp4) · [側臉與下顎疊圖](packages/original-characters/anime-student/v4/renders/profile_comparison.jpg) · [新舊臉型對照](packages/original-characters/anime-student/v4/renders/face_comparison.jpg) · [造型總覽](packages/original-characters/anime-student/v4/renders/sheet.jpg) · [動作短片](packages/original-characters/anime-student/v4/renders/study.mp4) · [Blender 和 WebGL 驗證](packages/original-characters/anime-student/v4/QA.md)

素材 ID `or-original:anime-student-rigged-v4`。共用載入器提供完整 GLB，素材目錄的互動預覽載入網頁版。兩版皆有 41 根骨骼、七個片段及 11 個控制項，可調整表情、雙眼視線、髮束與外套開合。按「視線與髮流」後，可選「抬眼」看六秒正面動作，也可拖曳視線、開關微風及切換髮型角度。僅供專案預覽，未另授予公開再散布權。

## OR-SPORT ORIGINAL：喵天蘇護

共用模型來源 `or-sport/miaotiansuhu-model.js`，角色 ID `miaotiansuhu`、素材 ID `or-original:miaotiansuhu`。角色工廠與素材庫引用同一份程序式來源；更新模型時同步更新縮圖、索引 SHA/bytes（如有變動），不另複製模型到各場館。角色預設不加入共用隨機對手池，不變更既有角色選擇或儲存鍵。實機渲染及場館相容性仍需測試。使用者提供照片僅作造型參考，不上傳原圖。
