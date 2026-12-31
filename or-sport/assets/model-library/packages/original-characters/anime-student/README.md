# 紫黑髮制服少年

[最新 V4.5 模型與使用說明](v4/README.md) · [滑動比較前後稿](v4/compare.html) · [正面精修](v4/renders/front_comparison.jpg) · [抬眼微笑](v4/renders/soft_smile.mp4) · [視線與髮流近景](v4/renders/gaze.mp4) · [後髮層次](v4/renders/backhead.png) · [側臉與下顎疊圖](v4/renders/profile_comparison.jpg) · [新舊臉型對照](v4/renders/face_comparison.jpg) · [全身、表情與制服細節](v4/renders/sheet.jpg) · [動作短片](v4/renders/study.mp4) · [驗證紀錄](v4/QA.md)

[歷史版本 V4](https://github.com/easylearnfromtw/test/blob/1ec0c7456fa5ddf4bca4b1ed93b61c16e48c3c5d/or-sport/assets/model-library/packages/original-characters/anime-student/v4/README.md) · [歷史版本 V3](v3/README.md) · [V3 全身與表情一覽](v3/renders/sheet.jpg)

## 歷史版本 V2

依使用者提供的角色設定表製作的原創程序式重建。這個資料夾是 `easylearnfromtw/test` 的 OR 共用 3D 建模素材庫工作副本，包含可編輯的 Blender 場景、GLB 交換檔、manifest、QA 報告和多視角預覽。

## 內容

- `anime_student_rigged_v2.blend` — 完整 Blender 場景與攝影棚 QA 設定。
- `anime_student_rigged_v2.glb` — 角色交換檔；不含攝影棚地板、背板、相機或燈光。
- `anime_student_rigged_v2.manifest.json` — 尺寸、色盤、來源與輸出摘要。
- `anime_student_rigged_v2.qa.json` — 從 GLB 重新匯入後的結構 QA 結果。
- `renders/` — front / three-quarter / side / back / head-closeup 與聯絡表。

## 角色規格

- 設計身高：1.57 m；GLB round-trip 測得含髮型高度：1.631 m。
- 41 根骨骼，部件權重綁定；`Idle`、`Wave`、`Walk` 三個動作。
- `Smile`、`Blink` 兩個臉部形變目標。
- 紫黑分層髮、暖灰棕眼睛、淡膚色與腮紅、深藍灰西裝外套、白襯衫、灰紫領帶、校徽、袖口金釦、黑灰長褲與黑色樂福鞋。
- 79 個 GLB mesh primitive；所有輸出網格都有 UV channel。

## 來源與授權

角色網格是由本資料夾的 Blender source snapshot 重新生成，沒有直接複製素材庫內其他角色的網格。`or-humanoid` 與 `AAA realism` 只提供管線/格式檢查的參考。設計圖是使用者在本次工作中提供的參考素材。

目前沿用素材庫對該原創角色的「私人預覽用途」標註；`publicRedistribution` 尚未另行確認。未獲明確再散布許可前，不要把 GLB/Blend 上傳到其他公開素材站或重新授權。公開 repo 的提交者應在發佈前補上正式權利決定與署名政策。

## QA

結構檢查：

```sh
blender --background --python \
  or-sport/assets/model-library/source-snapshots/or-original/qa_anime_student_v2.py.txt -- \
  or-sport/assets/model-library/packages/original-characters/anime-student/anime_student_rigged_v2.glb \
  or-sport/assets/model-library/packages/original-characters/anime-student/anime_student_rigged_v2.qa.json
```

已通過：有限值、身高範圍、離地檢查、41 骨骼、2 個形變、3 個動作、UV、指定材質與攝影棚物件排除。Blender 本機沒有 Draco 壓縮函式庫，因此輸出為未壓縮 Draco 的標準 GLB；這不影響 GLB 讀取，若目標引擎需要 meshopt/KTX2，仍需在目標引擎做最後一次驗證。
