# V4.5 模型檢查紀錄

[操作說明](README.md) · [兩版滑動比較](compare.html) · [正面精修](renders/front_comparison.jpg) · [抬眼微笑](renders/soft_smile.mp4) · [視線與髮流近景](renders/gaze.mp4) · [正側背與制服](renders/sheet.jpg) · [側臉疊圖](renders/profile_comparison.jpg) · [動作短片](renders/study.mp4)

## 正面參考與量測

以提供的角色設定表和臉部近照為主。另參看四部動畫官方角色頁的 18 張造型圖，觀察上眼瞼蓋住虹膜的程度、眼角的高低差、嘴角與臉頰收線，以及瀏海如何分開露出眉眼。這些圖僅供目視研究，未放入模型或套件。

- [《堀與宮村》](https://horimiya-anime.com/1st/character/)與[《薰香花朵凜然綻放》](https://kaoruhana-anime.com/character/)用來觀察正面中性表情與微笑的差異。
- [《Free!》](https://iwatobi-sc.com/character/)與[《我內心的糟糕念頭》](https://bokuyaba-anime.com/character/)用來觀察髮束與眉眼的交疊、臉頰至下顎的弧度。

[正面精修圖](renders/front_comparison.jpg)左側是前一版製作稿 V4.4，右側是 V4.5。兩張圖均以 Blender 正交鏡頭渲染，表情、鏡位和比例相同。可用[滑動對照頁](compare.html)檢視九組角度與表情。頁面取用 [V4.4 九格圖](renders/v44_views.webp)和本版各張渲染圖，無需下載 GLB。

| 正面量測（mm） | V4.4 製作稿 | V4.5 |
| --- | ---: | ---: |
| 單眼內外眼角水平距離 | 39.2 | 31.0 |
| 兩眼內眼角間距 | 30.4 | 35.5 |
| 虹膜寬度 | 20.3 | 13.7 |
| 虹膜中心間距 | 65.0 | 62.8 |
| 虹膜中心距下巴最低點的高度 | 80.8 | 84.7 |
| 閉口唇線寬度 | 13.2 | 33.9 |
| 唇線到下巴最低點的垂直距離 | 30.8 | 28.8 |
| 下巴最低點上方 10 mm 處的寬度 | 37.7 | 50.6 |
| 下巴最低點上方 70 mm 處的寬度 | 131.7 | 131.7 |

上表取自兩個完整版 GLB 的中性表情。從上下緣在眨眼時相向移動的連通網格找出眼白，取最內與最外兩端量眼寬。虹膜取網格包圍盒的水平寬度和中心位置，雙眼高度取平均。下巴末端變圓，臉頰寬度維持原值。這些量測只用來比較兩版模型。

[抬眼微笑](renders/soft_smile.mp4)直接播放 `SoftSmile`，使用固定正交鏡頭。從第 0 幀起算，雙眼在第 14 幀已看向畫面左下，頭部之後才跟著轉。第 45 至 46 幀閉眼，第 47 幀視線轉回，第 81 幀微笑權重達 0.78，第 123 幀再眨眼。第 144 幀回到起點。檢查包含終點的 145 幀，確認微笑與閉眼的權重不會同時升起。Blender 動作編輯器從第 1 幀算起，對照上述編號時要加一。

兩份 GLB 分別以 Three.js 取樣每幀的形態鍵及蒙皮，從左右瞳孔中心向正面投射射線。每版共 290 個樣本，274 個可見、16 個被眼瞼遮住，其中 6 個對應完全閉眼。未發現頭髮或臉部皮膚遮住瞳孔中心。

## 髮流、層次與遮耳

[髮旋](renders/crown.png)向下的髮束沿弧線展開。[後斜](renders/rear.png)可檢視上層髮束如何覆蓋中層，[背面](renders/backhead.png)可看到較薄的下層在後頸分岔收尖。耳側保留貼頭內層，外側髮束沿耳廓向前彎，並留出較短的鬢角。髮尾的位移會隨高度、方向、距離臉部的位置而改變。

### 髮束運動

`Breeze` 控制主要彎曲，`Flutter` 讓髮尾稍晚回擺。下表為完整版 GLB 在頭部局部座標中，分別拉滿一個控制時，該組頂點相對靜止位置的最大位移。單位為毫米。

| 網格 | 部位 | Breeze | Flutter |
| --- | --- | ---: | ---: |
| `Hair • wisps` | 呆毛與細束 | 18.285 | 9.275 |
| `Hair • fringe` | 瀏海 | 5.138 | 3.347 |
| `Hair • temple` | 鬢髮 | 5.970 | 3.478 |
| `Hair • earline` | 耳側、後髮與後頸 | 6.546 | 5.217 |

檢查指定的髮根區，位移均小於 0.001 mm。完整版呆毛最高點比主要髮層高 20.4 mm。以每秒 24 幀播放時，待機、揮手與抬眼微笑的兩個控制峰值相隔 6 幀，步行相隔 4 幀。逐幀確認四組髮束的權重同步寫入，動作結尾回到起始值。這些形變由模型的動作曲線驅動，未計算即時風場或髮絲間的碰撞。

### 遮擋與間距

在靜止狀態、兩個控制各自拉滿、兩者同時拉滿及兩者各一半時重複檢查，共五種狀態。

- 每隔 15° 取一個水平方位，搭配仰角 −22°、0°、22°，共 72 個方向。從耳廓頂點與三角面中心向鏡頭發射射線。若頭髮和頭部都沒有遮住該點，記為露耳。完整版共 4,954,320 條射線，網頁版共 1,520,640 條，兩版均未發現露耳樣本。
- 在正面視角，追蹤雙眼瞳孔中心附近半徑 1.80 mm 的取樣區，測試正視、上下左右及四個斜向。完整版累計 151,560 條、網頁版 66,915 條射線，髮束均未遮擋這些點。側視時瀏海仍會自然遮住遠側眼睛。
- 在臉部前方選取距下巴高度小於 111 mm、前後軸座標大於 61 mm 的瀏海、鬢髮與耳側髮尾。測量頂點到皮膚的最短距離，並向正前方投射射線。眼窩邊緣有方向不同的相鄰三角面，因此同時檢查與這些頂點相連的三角面是否穿越皮膚。五組狀態合計，完整版檢查 180,074 個頂點和 356,052 個三角面，網頁版檢查 56,876 個頂點和 111,250 個三角面。兩版皆無穿越，最近的取樣頂點距皮膚分別為 1.23 mm 和 1.22 mm。檢查範圍限於上述區域與姿態。

## 雙眼與表情

[![固定鏡位下的九向視線及眨眼過程](renders/gaze_study.jpg)](renders/gaze_study.jpg)

上圖由 Three.js 載入完整版 GLB。上方九格將對應的方向權重設為 1，斜向時水平、垂直各設為 1，正視時四項皆為 0。最下排在正視時依序設 `Blink` 為 0.25、0.5、1。鏡頭固定在正前方，中心高度 1.419 m，畫面水平寬度 126.5 mm。

`Expression` 同時承載四個視線和四個表情控制。左右方向以正面觀看者為準。下表列出視線控制設為 1 時，兩側虹膜頂點沿指定軸的平均位移絕對值，左右眼分別計算後取平均。單位為毫米。

| 版本 | 向左 | 向右 | 向上 | 向下 |
| --- | ---: | ---: | ---: | ---: |
| 完整 GLB | 4.685 | 4.692 | 3.626 | 4.398 |
| 網頁 GLB | 4.686 | 4.691 | 3.626 | 4.399 |

每個 GLB 分別測試九個方向，搭配自然、半閉眼、[閉眼](renders/blink.png)、[微笑](renders/smile.png)、[驚訝](renders/surprise.png)及[思考](renders/thinking.png)。每版 54 組，虹膜和眼皮等其餘表情網格沒有三角面相交。完全閉眼時，從虹膜頂點向正前方發射的射線都被遮住。

正面中性表情的可見虹膜高度在完整版兩眼均為 9.10 mm，在網頁版兩眼均為 9.05 mm。九個視線方向各測兩眼，瞳孔中心 18 個樣本全數可見。從每個中心沿螢幕垂直方向上下每 0.05 mm 取樣，投射平行射線並比較虹膜、皮膚和眼皮的前後次序。連續可見範圍較短的那一側，最小值為完整版 2.05 mm、網頁版 2.00 mm。這個量測只適用於中性表情，另有前述髮束遮擋測試。

重匯測試將上述 54 組包含在更密集的取樣中。視線水平與垂直各測五個位置，配合中性表情及四個表情各自的 25%、50%、75%、100% 權重，每版共 425 組。未發現虹膜穿越眼皮，完全閉眼時沒有露出虹膜頂點。除眨眼權重超過 25% 的組合外，另測試瞳孔中心向正前方的視線，每版 700 個樣本均未被表情網格或皮膚擋住。髮束遮擋另見上節。

四個表情控制另各自從 0 至 1 每隔 0.05 取一次樣，檢查嘴形和皮膚是否相交，並檢查嘴形頂點是否落在皮膚外側。兩版共 168 次取樣，相交次數為 0。以下是各控制取樣中嘴形頂點到皮膚的最小距離。任意混合多個表情需另行檢查。

| 表情 | 完整 GLB（mm） | 網頁 GLB（mm） |
| --- | ---: | ---: |
| 閉眼 | 0.7036 | 0.6870 |
| 微笑 | 0.6361 | 0.6485 |
| 驚訝 | 0.3414 | 0.3813 |
| 思考 | 0.7001 | 0.6868 |

## 下巴、下顎角與髮際線

[側臉疊圖](renders/profile_comparison.jpg)比較 V4.2 製作稿與 V4.5。V4.2 未單獨發行。[正面與斜側對照](renders/face_comparison.jpg)、[同步轉面影片](renders/face_turn.mp4)與離線檢視器使用[儲存庫原始 V4](https://github.com/easylearnfromtw/test/blob/1ec0c7456fa5ddf4bca4b1ed93b61c16e48c3c5d/or-sport/assets/model-library/packages/original-characters/anime-student/v4/README.md) 作基準。下表為同一比例下的完整版幾何量測，單位為毫米。

| 項目 | V4 | V4.2 | V4.5 |
| --- | ---: | ---: | ---: |
| 閉口唇線到下巴最低點的垂直距離 | 22.2 | 23.4 | 28.8 |
| 中央髮根層下緣高度 | 176.4 | 143.5 | 143.1 |
| 中央瀏海下緣高度 | 65.3 | 60.5 | 72.5 |
| 畫面左側露額最高點 | 149.8 | 130.2 | 130.2 |
| 畫面右側露額最高點 | 146.1 | 117.9 | 124.5 |
| 鼻尖與鼻根的前後差 | 13.8 | 16.0 | 15.1 |

高度自下巴皮膚最低點算起。閉口唇線取嘴部網格上下緣的中點，沿左右方向線性插值到臉部中線。將前側頭髮正面投影，從中心線及左右各 15 至 55 mm 的範圍，按 0.5 mm 間距取垂線，求各線最低交點。髮根只計 `Hair • underlayer`，瀏海計入所有髮束，露額高度各取該側的最高下緣。新版髮根位置延續較低的設計，中央髮束末端在兩眼之間。由側面每隔 0.5 mm 取皮膚截面最前端，分別在高 40 至 62 mm、67 至 94 mm 的區間取鼻尖及鼻根，計算前後軸座標差。

從下巴向上取 `Porcelain` 的水平截面，對三角形邊做線性插值，量測左右最寬處。排除耳朵、頭髮及描線殼。調整下巴長度也會改變截面的解剖位置，表中數字描述的是相對於下巴的輪廓寬度。

| 距下巴高度（mm） | V4 完整版 | V4.2 完整版 | V4.5 完整版 | V4.5 網頁版 |
| ---: | ---: | ---: | ---: | ---: |
| 10 | 47.660 | 47.177 | 50.615 | 50.619 |
| 20 | 81.974 | 73.960 | 71.911 | 71.909 |
| 35 | 121.955 | 105.843 | 104.165 | 104.141 |
| 52 | 151.153 | 129.826 | 119.381 | 119.381 |
| 70 | 169.940 | 147.397 | 131.660 | 131.662 |
| 93 | 177.928 | 158.360 | 145.096 | 145.096 |

為確認[下顎轉折](renders/jaw.png)在網頁版也清楚，取高度 26、34 mm 與 41、51 mm 兩段輪廓，計算兩段的方向差。正面取截面最外緣，側面取離中線約為半寬 86.6% 的後緣。完整版正面轉折 28.87°，側面 33.29°，網頁版為 28.83° 與 33.18°。此處衡量的是投影輪廓。

### 托腮接觸

在 `Thinking` 定格姿勢，以變形後的右手和皮膚三角面檢查相交情形。分別取權重主要屬於 `Finger1Tip.R` 和 `Finger2Tip.R` 的頂點，量到臉部最近表面的距離。排除描線殼。

| 版本 | 相交對數 | 食指最近頂點（mm） | 中指最近頂點（mm） |
| --- | ---: | ---: | ---: |
| Blender 原生 | 0 | 0.2252 | 0.2038 |
| 完整 GLB | 0 | 0.2249 | 0.2053 |
| 網頁 GLB | 0 | 0.2345 | 0.2363 |

## 側臉參考範例

設計基準為委託人提供的正面、斜側與側面。另檢視 17 份公開 VRM 範例，比較鼻尖高度、鼻根深度和唇頦曲線。模型與套件都沒有匯入這些範例的網格、骨架、材質或貼圖。

- [OpenGameArt 的 VRoid Studio 範例](https://opengameart.org/content/vroid-studio-cc0-models)取 AvatarSample D、E、F、G、男女 Base、男女 HairSample、Sakurada Fumiriya 及 Sendagaya Shino，共 10 份。
- [AITuber Kit](https://github.com/tegnike/aituber-kit/tree/84b8e346f9be2040662719b6f0f5249c36db3b7a/public/vrm)取 AvatarSample A、B、C，另取 [ChatVRM 的 B 版](https://github.com/pixiv/ChatVRM/blob/b542aa00e19dccf9fc48ba340cf7eee011d2329a/public/AvatarSample_B.vrm)及 [three-vrm 的 VRM 1.0 範例](https://github.com/pixiv/three-vrm/blob/d381848d37a6342b9e4b0c1dc94a91e0d0b95648/packages/three-vrm/examples/models/VRM1_Constraint_Twist_Sample.vrm)，共 5 份。
- [Seed-san](https://github.com/vrm-c/vrm-specification/blob/94e82dd346fa6cf0337c4421728640e5252dd38e/samples/Seed-san/vrm/Seed-san.vrm)及 [Alicia](https://github.com/vrm-c/UniVRM/blob/0c9d3359e661af860938ec250eec79a0ac92df46/Tests/Models/Alicia_vrm-0.51/AliciaSolid_vrm-0.51.vrm)的眼部材質切分方式不同，僅作輔助觀察，未納入以下區間。

其餘 15 份以虹膜網格上下界的中點定位眼高，把下巴至眼高等比例換算成 74.55 mm。取眼高 6.5% 至 111% 的輪廓，每 0.5 個百分點取樣一次，在 60.5% 處對齊前後位置。依檔名排序，若和已分組的首份樣本相比，最小均方根差小於 0.6 mm，就併入最接近的一組。由此得到 8 組輪廓，避免將共用底模的範例重複視為獨立設計。

範例的鼻尖高度約在眼高的 60.0% 至 70.5%，鼻尖與鼻根的前後差約 12.8 至 17.2 mm。V4.5 的鼻尖約在眼高的 65.0%，同一尺度下鼻尖比鼻根向前約 13.3 mm。依照提供的側面設計，保留較有支撐的下巴，讓[正側面](renders/profile.png)和[斜側特寫](renders/jaw.png)都能看到唇下轉折。這些數字僅供造型比較。

<details>
<summary>查看八組輪廓的量測範圍</summary>

「鼻尖高度」的分母為下巴到眼睛的高度，「鼻尖至鼻根」及「上唇至下巴」是換算尺度後的前後差。各組列出最小至最大值，多個數值四捨五入後相同時只列一個值。

| 同組範例 | 份數 | 鼻尖高度 | 鼻尖至鼻根（mm） | 上唇至下巴（mm） |
| --- | ---: | ---: | ---: | ---: |
| AvatarSample B，兩個來源 | 2 | 62.0–62.5% | 16.8–17.2 | 11.8–11.9 |
| AvatarSample A | 1 | 60.0% | 16.5 | 11.6 |
| AvatarSample C、男性 Base 和 HairSample、Sakurada Fumiriya | 4 | 61.0–61.5% | 12.8–13.7 | 10.5–10.8 |
| AvatarSample D、女性 Base 和 HairSample | 3 | 62.0% | 15.8 | 10.9 |
| AvatarSample E | 1 | 70.5% | 16.9 | 10.7 |
| AvatarSample F、G | 2 | 64.5–66.0% | 14.9–15.9 | 10.7–10.8 |
| Sendagaya Shino | 1 | 60.5% | 15.3 | 10.6 |
| VRM1 Constraint Twist Sample | 1 | 62.0% | 16.4 | 10.6 |
| **本角色 V4.5** | **1** | **65.0%** | **13.3** | **5.2** |

案例比較時，取臉部中線附近的皮膚，在眼高的 47% 至 87% 範圍找鼻尖、85% 至 122% 找鼻根、30.5% 至 45.5% 找上唇、8.5% 至 18.7% 找下巴。範例中上唇相對下巴普遍更靠前。依照委託人希望下顎自然的方向，這版保留了較清楚的下巴輪廓。

</details>

## 實際輸出

| 項目 | 完整版 | 網頁版 |
| --- | ---: | ---: |
| GLB 位元組 | 49,570,016 | 14,734,092 |
| 網格 / 骨骼 | 43 / 41 | 43 / 41 |
| 頂點 / 三角面 | 599,704 / 1,138,173 | 202,722 / 369,629 |
| 靜止狀態全高 | 1.5700002 m | 1.5700002 m |
| 近零面積三角形 | 0 | 0 |
| 頂點權重總和最大誤差 | 3 × 10⁻⁸ | 3 × 10⁻⁸ |
| 動作取樣數 | 325 | 325 |
| 最低鞋底距地面最大絕對誤差 | 0.000290 mm | 0.000264 mm |
| 步行最大抬腳高度 | 40.980 mm | 40.980 mm |
| Khronos 錯誤 / 警告 | 0 / 0 | 0 / 0 |
| Blender 重匯報告 | [完整版](anime_student_rigged_v4.qa.json) | [網頁版](anime_student_rigged_v4_web.qa.json) |
| Three.js 動作與 glTF 驗證 | [完整版](anime_student_rigged_v4.motion.json) | [網頁版](anime_student_rigged_v4_web.motion.json) |

兩份動作報告的 `rigSha256` 相同，也與 V4 一致。計算包含關節順序、名稱、父骨、初始位移、旋轉、縮放與逆綁定矩陣。Khronos glTF Validator 2.0.0-dev.3.10 各有 43 則 `UNUSED_OBJECT` 資訊，因為網格保留 UV，材質直接讀取頂點色。素材庫的品質分析會計入材質貼圖通道、切線和繪圖負載。本角色用頂點色和無光照材質呈現膚色及髮束高光，該分數無法衡量五官與設定圖的相似程度。

逐一比較原始 V4 和 V4.5，兩個精度版本各有 30 個網格的索引、頂點屬性與形態鍵資料完全相同。其餘 13 個網格涵蓋臉部皮膚、耳朵、表情、暈紅細線、髮束、頸部和描線。托腮時用到的右臂和手指重新擺位，另在動作中加入視線和髮束權重，並新增六秒的抬眼微笑循環。

## 畫面比對

| 原生場景 | GLB 匯回 Cycles | 完整版 WebGL | 網頁版 WebGL |
| --- | --- | --- | --- |
| [![原生檔正面](renders/head.png)](renders/head.png) | [![重匯並套用背面透明節點](renders/glb_cycles.png)](renders/glb_cycles.png) | [![Three.js 完整版](renders/glb_web.png)](renders/glb_web.png) | [![Three.js 網頁版](renders/web_lite.png)](renders/web_lite.png) |

- 從[正面](renders/front.png)、[側面](renders/side.png)、[背面](renders/back.png)和[斜側](renders/three_quarter.png)檢查身形、髮尾和輪廓。另檢查眉睫與瞳孔的遮擋、[托腮](renders/thinking.png)的指尖接觸、[開襟](renders/open.png)的袋口及[交叉腿](renders/relaxed.png)的鞋底。
- 使用同一鏡頭和 Three.js r188 讀取兩版 GLB。上表兩張 WebGL 正面圖的像素平均絕對差約 0.00373（色彩範圍 0 至 1）。這只衡量簡化網格前後的畫面差異。角色與設定圖的相似程度由多視角目視檢查。
- 用 Chromium 的 1392 × 1010 與 393 × 852 檢視區測試素材庫。確認 19 張靜態預覽、延後載入、髮流、眼部、臉部、側臉與制服鏡頭、七個片段、暫停、繼續、重設和檔案連結。窄螢幕測試未涵蓋實體手機的耗電或幀率。
- 素材庫「眼部特寫」採用可調視野，鏡頭距離 1.8 m，中心高度 1.419 m。以 320、393、860、1392 像素寬測試，讀回相機實際角度和鏡頭距離，確認目標平面水平可見範圍約 145 mm，左右眼與眉毛均在畫面內。
- [兩版滑動比較](compare.html)分別以 320、390、768、892、1024、1440 像素寬測試版面。檢查九組圖、左右切換、方向鍵、Home 和 End，以及觸控拖曳。

## 檢查範圍

1. [原生場景測試](../../../../source-snapshots/or-original/qa_anime_student_v4_blend.py.txt)重新開啟檔案，核對 9 個集合、8 台相機、初始姿勢、11 個滑桿和各動作的代表幀。外套連動涵蓋八個網格。另檢查原生檔沒有外部圖檔、連結資源或需要自動執行的文字模組。
2. [重匯測試](../../../../source-snapshots/or-original/qa_anime_student_v4.py.txt)解析 GLB 內容，逐面檢查靜止狀態下面積小於 10⁻¹⁰ mm² 的三角形。匯入 Blender 4.3.2 後再檢查高度、權重、UV、頂點色與形態鍵。完整版另以 [Cycles 輪廓修正](../../../../source-snapshots/or-original/cycles_contour_v3.py.txt)重繪正面。
3. [動作測試](../../../../source-snapshots/or-original/qa_anime_student_v4.mjs.txt)在 24 fps 下取樣七個片段，包含各自起訖點。核對骨骼矩陣、首尾銜接、視線與表情峰值、髮尾回擺延遲及開襟狀態，並計算兩隻鞋所有蒙皮頂點的世界座標。接地誤差取每幀兩鞋中最低點與地面間的絕對距離。這項測試不涵蓋任意新姿勢的衣物碰撞。

[透明半身像](renders/studio.png)用原生場景的中立姿勢和正交鏡頭，水平偏轉 16.4°，俯角 3.8°，中心高度 1.341 m，沿鏡頭水平軸向左平移 0.011 m，正交比例 0.52 m。以 Cycles 20 次取樣、透明背景、RGBA 8 位元、2048 × 2560 像素輸出。

[抬眼微笑](renders/soft_smile.mp4)、[視線與髮流](renders/gaze.mp4)、[全身動作](renders/study.mp4)及[新舊對照](renders/face_turn.mp4)由 Three.js r188 讀取完整版 GLB，使用實際相機、骨架矩陣及形態鍵計算位置。影片以 CPU 做正交投影、深度測試和頂點色插值，每像素取 3 × 3 個子樣本後合併。四段影片均為 24 fps、H.264、無音訊。視線與髮流使用單獨編排的控制曲線，左側圖示表示當幀的控制值。

## 從來源重建

在儲存庫根目錄執行。需要 Blender 4.3.2、Node.js 與 npm。以下將兩個 GLB、原生場景及測試結果寫到同一個暫存資料夾，保留既有發行檔。

```sh
set -eu
src=or-sport/assets/model-library/source-snapshots/or-original
out=$(mktemp -d)
export STUDENT_OUT="$out"
PUBLISH=1 VIEWS='' blender -b --factory-startup --python-exit-code 1 -P "$src/anime_student_v4.py.txt"
PUBLISH=1 WEB=1 blender -b --factory-startup --python-exit-code 1 -P "$src/anime_student_v4.py.txt"
blender -b "$out/anime_student_rigged_v4.blend" --python-exit-code 1 -P "$src/qa_anime_student_v4_blend.py.txt"
blender -b --factory-startup --python-exit-code 1 -P "$src/qa_anime_student_v4.py.txt" -- "$out/anime_student_rigged_v4.glb" --render
blender -b --factory-startup --python-exit-code 1 -P "$src/qa_anime_student_v4.py.txt" -- "$out/anime_student_rigged_v4_web.glb"
cp "$src/qa_anime_student_v4.mjs.txt" "$out/check.mjs"
npm install --prefix "$out" three@0.188.0 gltf-validator@2.0.0-dev.3.10
node "$out/check.mjs" "$out"/anime_student_rigged_v4*.glb
printf '%s\n' "$out"
```

[建模程式](../../../../source-snapshots/or-original/anime_student_v4.py.txt)預設含 28 個鏡頭與動作取景。以上的 `VIEWS=''` 略過這些渲染。若要重建靜態圖，將第一個 Blender 指令的 `VIEWS=''` 換成 `SAMPLES=12 RENDER_SIZE=135`，也可指定 `VIEWS='match relaxed badge'` 只看三張。上方的 WebGL 渲染、總覽排版、循環預覽與影片為另外製作的展示內容。

## 離線預覽

在停用網路的 Chromium 測試頁載入完整 HTML 內容，檢查 320、393、820、1380 與 1810 像素寬的版面。另在 393 和 1380 像素寬的頁面切換鏡頭及動作，拖曳視線、測試追視、調整表情、旋轉、變焦、重設，並讀回透明 PNG。桌面版另測試新舊模型同步旋轉及切換表情，手機版測試維持視角切換版本。另確認關閉 WebGL 時顯示完整的 2688 × 1920 造型總覽，未附舊版的檔案會隱藏對照鈕。測試期間沒有 HTTP 請求。測試採載入 HTML 原文的方式，未涵蓋在各作業系統雙擊開檔。

以下指令可單獨執行。輸出檔內含 Three.js r188、GLTFLoader、MIT 授權文字、網頁版 GLB 和靜態總覽。建置時會核對模型與重匯報告的 SHA-256。開啟時不需連線或啟動伺服器。若瀏覽器環境限制本機 HTML 或 WebGL，可改看[造型總覽](renders/sheet.jpg)與[短片](renders/study.mp4)。

```sh
src=or-sport/assets/model-library/source-snapshots/or-original
pkg=or-sport/assets/model-library/packages/original-characters/anime-student/v4
tmp=$(mktemp -d)
cp "$src/preview_anime_student_v4.mjs.txt" "$tmp/preview.mjs"
npm install --prefix "$tmp" three@0.188.0 esbuild@0.25.12
git show 1ec0c7456fa5ddf4bca4b1ed93b61c16e48c3c5d:"$pkg/anime_student_rigged_v4_web.glb" > "$tmp/before.glb"
node "$tmp/preview.mjs" "$pkg" "$tmp/Student-V4.5.html" "$tmp/before.glb"
printf '%s\n' "$tmp/Student-V4.5.html"
```

「臉型對照」使用 V4 網頁版原檔。產生器會確認舊版的 SHA-256 為 `18c15a74349bd81008b46547cb2bf03580360889bbf81cc28587f25b3620a57c`。若本機沒有舊版的 Git 歷史，可略過 `git show` 並移除最後的 `"$tmp/before.glb"` 參數，產生只含 V4.5 的離線檔案。

## 素材庫互動檢視

[素材庫用檢視器](preview.html?view=gaze)與離線檔由同一份程式產生。素材庫版本透過 HTTP 讀取同一資料夾下的網頁版 GLB。參數 `?view=gaze` 開啟視線面板，`?view=hair` 開啟後斜特寫，`?view=smile` 播放抬眼微笑。它只載入新版，V4.4 與 V4.5 的靜態圖另有[滑動對照頁](compare.html)。若要重建，沿用上一節中的變數與套件執行以下指令。將輸出放到模型所在目錄，保留相對路徑。

```sh
node "$tmp/preview.mjs" "$pkg" "$tmp/preview.html" --library
```

檢視器保留 GLB 原本的骨架和動畫通道。對完全綁在同一根骨骼上的網格，繪圖時共用該骨骼的矩陣。只有形態鍵權重改變時才更新這類網格的位置緩衝區。其餘網格沿用 Three.js 的蒙皮。若裝置使用軟體繪圖，旋轉和播放速度可能較慢。
