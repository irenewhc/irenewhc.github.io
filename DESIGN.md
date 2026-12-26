# QUESTION FIRST 設計規則總表（DESIGN.md）

<!-- 本檔是視覺設計的正本，也是樣式規則的正本（〈樣式規範〉）。修改樣式前必讀；涉及樣式的修改完成後同步更新本檔。claude.ai 上的「設計規則總表」文件只是初版閱讀稿，不再更新。 -->

## 怎麼讀這份文件

這份文件是全站共用視覺規則的唯一來源；單一畫面怎麼做，看 Figma 各段的「Notes 設計註解」。

- **分工**：本檔前半是視覺規格（Token、斷點、元件、各段視覺），後半〈樣式規範〉是樣式規則的正本；Figma 註解寫該畫面的細節與互動；功能與資料行為寫在 `專案規格書.md`。
- **衝突時**：共用規則以本檔為準，單一畫面的細節以 Figma 註解為準；發現兩邊不一致，先修文件再寫程式。
- **修改前必讀**：新增或調整樣式前，先讀本檔與既有 SCSS 結構；未經同意不替換既有色彩語意、間距、字型或元件狀態。
- **未定案的規則**：標示「待定」或「診斷中」，集中列在 `待辦清單.md`，不當成已確認的規則使用。
- **Figma 來源**：檔案 `6M1Seg4Fpd123ChKaocgvB`；桌機設計寬 1440，手機基準 375 × 812（iPhone 13 mini）；文字樣式命名為「字體/字重 字級/lh 行高 ls 字距」。

## Figma 節點對照

主 Agent 撰寫工作單時，確認所用節點仍存在；節點變動時同步更新本表。

| 項目 | 桌機 | 手機 375 | 設計註解 |
| --- | --- | --- | --- |
| 00 Hero | `4:13` | `79:931` | `4:47` |
| 01 About | `4:75` | Q1 `102:1102`、Q2 `95:928`、Q3 `95:981` | `4:126` |
| 02a Projects 長卷 | `5:22` | `79:958` | `5:99` |
| 02b 作品浮層 | `5:132`、文字版 `39:502` | 開頭 `95:629`、捲動後 `95:704` | `5:257` |
| 03 Career | `5:285` | `63:643` | `5:368` |
| 04 Contact | `5:401` | `95:1040` | `5:437` |
| 段落眉標（Tape Sticker Badge） | About `15:775`、Projects `17:1037`、Career `17:1056`、Contact `17:1058` | About `102:1095`、Projects `95:1090`、Career `95:1088`、Contact `95:1092` | Pin 1～8 是註解編號，不屬於網站 |
| 桌機導覽列 | 淺 `4:16`（Hero 框內）、深 `39:695`（Contact 框內） | — | Hero `4:47` 第 6 點 |
| Mobile Nav／Mobile Menu | — | `79:820`（Hero `79:784`、Section `79:796`、Contact `79:808`）／`79:875`（深 `79:821`、淺 `79:848`） | Hero `4:47` 第 7 點 |
| Scroll Cue | `4:12`（Default `4:2`、Hover `4:7`）；Hero `4:34`、About `73:779` | Hero `79:952`；About 帶狀區 `102:1142`、`95:961`、Q3 NEXT `95:1010` | Hero `4:47` 第 2 點、About `4:126` 第 4、5 點 |
| Project Card | `2:43` | | |
| Carousel Counter | `88:1215` | | |
| Close Button／圖示版 | `5:131`／`95:805` | | |
| Resume Button | `5:400`（Default `5:390`、Hover `5:395`） | 選單內深 `79:843`、淺 `79:870` | |
| Live Site Link | `39:497` | | |
| Skill Chip | `2:18` | | |
| 螢光筆刷 | 大斜刷 Hero `10:159`、Contact `17:1251`（同一種筆觸，角度 34.9° 與 29.9°）、About `11:242`、Project（浮層）`17:1039`；Career 桌機 `51:336` 圖形遺失 | Career `63:742` | 各段註解 |
| 色彩計劃／字型 | `109:522`／`109:653` | | |

## 設計原則

全站是一張「方格紙」上的雜誌：先提問、再拆解，視覺語言只用少數幾個固定符號，每個符號只有一種意思。

### 概念

- **QUESTION FIRST**：每一段都從一個問題開始；Hero 的 QUESTION FIRST. 與 Contact 的 ANY QUESTION? 首尾呼應，進場時螢光筆各刷一次。
- **方格紙**：40px（手機 24px）格線是全站底紋，整頁連續：從頁首起算（`--grid-origin`），五段的線接成同一張紙、一路延伸到頁尾；不畫會被看成加粗格線的全寬分隔線（Career 的節點線與技能區分隔線例外，保留）。
- **頁首頁尾呼應**：開頭是眉標的橘紅 L 形底線，結尾是版權上方兩格長的橘紅短記號（桌機 80px、手機 48px）。

### 色彩語意（一個顏色只有一種意思）

| 符號 | 意思 | 例子 |
| --- | --- | --- |
| 破曉紅橘的點 | 目前位置／可互動 | 導覽列目前段落、Logo 的●、計數列紅點、卡片 hover |
| 破曉紅橘的線 | 段落記號 | 眉標 L 形底線、Contact 結尾短記號 |
| 破曉紅橘的文字／框 | hover、按下的回饋 | 關閉鈕、履歷按鈕、聯絡資訊數值 |
| 螢光黃 | 被選取、被強調；例外：作品卡膠帶為裝飾（14，2026-12-15 批准） | 焦點題筆刷、Career 職稱、刷黃的技能方塊 |
| 淡紫 #F3F2FB | 卡片 hover 底色、圖片占位 | Project Card hover |

螢光黃不當文字色，上面固定用墨紫字。

### 版面

- 內容在左、動作在右（例如 Close 在右、BACK TO TOP 靠右、Scroll Cue 在右下）。
- 全站左右邊界：桌機 64px、600–899 48px、手機 24px（600–899 為 11 新增：大標與 Contact 筆刷離邊緣太近，2026-12-10 使用者批准）；導覽列、眉標文字、標題、Scroll Cue 的邊緣都對齊這條線（眉標的框往左凸出內距的距離）。
- 各段內容的左右邊界一律用 `--gutter`，不另寫數值；只有要跑出邊界的單一元素例外（Projects 卡片列往右延伸、Hero 與 Contact 筆刷出血），段落裡其他內容照樣對齊（05，2026-12-07 使用者決定）。
- 一個區塊只有一個破曉紅橘焦點，例如聯絡資訊一列只亮一個圖示。

### 字重規則

| 字體 | 字重 | 用途 |
| --- | --- | --- |
| Noto Sans TC | Regular | 描述性的句子（讀的），例如「跨部門・千人級活動」 |
| Noto Sans TC | Medium | 框起來的標籤、圖說（掃的），例如技能方塊 |
| JetBrains Mono | Bold | 標示性標籤，例如 PORTFOLIO 2026、Q · WHY、SCROLL、CV |
| JetBrains Mono | Medium | 導覽與數字，例如導覽列、段落眉標、01 / 07 |

Display（Hero、Contact 大標）與桌機 Logo 用 Noto Sans TC Black（手機 Logo 用 Mono Bold 12，12）；其他標題層級（Title、Question、Heading、Menu）與導言、強調用 Bold（2026-12-10 改，原為「標題層級用 Black」；10 追加 4、5）。

Career 節點職稱平常用 Noto Sans TC Medium、選中用 Bold；Resume Button 標題用 Regular（大尺寸 11、小尺寸 12 由 Medium 改）；字級見〈字級〉表的 Node 列與 Resume Button 列（2026-12-10 補，讓規則段與字級表一致；10 整合驗收建議，使用者批准）。

## Design Tokens

所有顏色、字級、間距、時間都從 Token 來；程式碼裡不直接出現色碼或秒數。Figma 變數與 CSS 變數一一對應，需要新值時先討論再加，不新增近似色。

### 色彩

| Figma 變數 | CSS 變數 | 色碼 | 用途 |
| --- | --- | --- | --- |
| ink/950 午夜墨紫 | `--color-ink-950` | #1A1523 | 標題、主要文字、深色段落底 |
| purple/900 | `--color-purple-900` | #50416E | 內文 |
| purple/800 | `--color-purple-800` | #614B88 | 眉標、Mono 標籤、編號與作品名 |
| purple/300 | `--color-purple-300` | #BFB9E8 | 排隊中與讀過的文字、深底次要文字、淡框線 |
| purple/50 | `--color-purple-50` | #F3F2FB | 卡片 hover 底、圖片占位 |
| accent/破曉紅橘 | `--color-signal` | #FF3B00 | 目前位置、互動、hover、段落記號 |
| accent/螢光黃 | `--color-highlight` | #E6FF00 | 筆刷、選取（不當文字色） |
| neutral/white | `--color-white` | #FFFFFF | 淺色段落底、深底文字 |
| neutral/grid | `--color-grid` | #ECEBF2 | 格線、卡片分隔線 |

- 螢光筆刷圖形內的淺色筆觸（#F4FF7A 70%）屬於筆刷 SVG 的一部分，整個匯出成圖檔，不是 CSS 顏色。
- 半透明只用在版面效果：導覽列底：白（深色段落為墨紫）`--nav-bg-opacity-light`／`--nav-bg-opacity-dark`（0.65）＋背景模糊 `--nav-blur`（16px）（12，2026-12-14 使用者在實際頁面比較後定案，原寫 90%）；作品浮層遮罩為墨紫 55%；方格紙的蓋淡層與 Hero 交界漸變（由 `--color-page-bg` 以 color-mix() 算出，05）；Contact 版權列與 BACK TO TOP 文字底下的墊底，為段落底色 70%（color-mix()，元件變數 --contact-foot-mix，避免格線穿過文字；11，2026-12-10 使用者比較後選定）。
- Figma 注意：綁定變數會把填色透明度重設為 100%，綁定後要把透明度補回並讀回確認。

### 字級表

原則：偶數字級、最小 12px、行高為 4 的倍數。讀的文字用 rem，展示字與裝飾用 px。「48／60」＝字級／行高。

| 角色 | 字體・字重 | 桌機 | 手機 | 用在 |
| --- | --- | --- | --- | --- |
| Display | TC Black | clamp(96px, 14vw, 210px) | clamp(52px, 17vw, 168px)；600 以上另受可用寬度限制 | Hero 大標（行高 1、字距 -0.03em）。600 以上不超過左右邊界之間的寬度，避免 QUESTION 被斷字（11 追加 19） |
| Display（Contact） | TC Black | clamp(96px, 10.4vw, 150px)，另受螢幕高度限制（最小 96） | clamp(42px, 13.6vw, 125px)；600 以上另受螢幕高度限制 | Contact 大標（行高 1.067、字距 -0.027em）；「?」為 1.6 倍（Figma 1.45，使用者實看後放大）、順時針傾斜 6.6°、往上 0.05em、與 QUESTION 間距 0.12em（11） |
| Number | Mono ExtraBold | 128（行高 1） | 80（行高 104px） | About 大題號（字距 -0.04em）；後接「/ 03」Mono Medium 桌機 24、手機 16、`--color-purple-800`，基線對齊、間距桌機 10、手機 6（13，2026-12-15） |
| Question XL | TC Bold | 60／72；900–1199 為 clamp 48→60（行高 1.2） | 24／32 | About 題目（13 起三題同一字級、手機 24／32，2026-12-15；原為焦點題）（2026-12-10 由 Black 改為 Bold：使用者實機看 Career 後決定，10 追加 5） |
| Title | TC Bold | 48／60 | 32／44 | 段落標題（2026-12-10 由 Black 改為 Bold：使用者實機看 Career 後決定，10 追加 5） |
| Question L | TC Bold | 40／56，矮螢幕收到 32／44 | 24／32 | 作品浮層問句（1024 以上為桌機值；畫面高 980 → 820 漸變；15，2026-12-16） |
| Menu | TC Bold | — | 36／52 | 手機全螢幕選單（2026-12-10 由 Black 改為 Bold：使用者實機看 Career 後決定，10 追加 5）；行高 44 → 52 照 Figma（12，2026-12-14 使用者決定） |
| Question M | TC Bold | 32／44 | 20／28 | 作品問句（卡片；浮層改用 Question L，15）（2026-12-10 由 Black 改為 Bold：使用者實機看 Career 後決定，10 追加 5） |
| Subtitle | TC Bold | 32／48 | 18／28 | Hero 副標 |
| Heading | TC Bold | 24／32 | 24／32 | 浮層章節、Career 技能欄（2026-12-10 由 Black 改為 Bold：使用者實機看 Career 技能欄太粗，整個角色一起改，浮層章節 15 已套用） |
| Node | TC Medium（選中 Bold） | 平常 24、選中 28；900–1199 選中 clamp 20→28、平常＝選中 × 24／28（最小 20） | 20（選中 Bold 20，不放大） | Career 節點職稱。Figma 未選中為 Bold、選中為 Black，10 改為未選中 Medium、選中 Bold：900 寬時選中與平常同為 20px，用字重區分；Black 實機看太粗（2026-12-10 使用者在比較頁決定）；900–1199 漸變的字級不一定是偶數（同 Display 用 clamp） |
| Lead | TC Bold | 24／36 | 18／28 | About 小標（每題題目下方一句）|
| Body L | TC Regular | 18／32（最寬 780px） | 16／28 | About 答案；兩段之間 16px（13，2026-12-15） |
| Body | TC Regular | 16／28 | 16／28 | 浮層內文、導言（矮螢幕導言行高收到 26，15） |
| Body S | TC Regular | 16／24 | 16／24 | 卡片說明（最多 3 行） |
| Info | TC Medium | 18、16／24 | 16／24 | 聯絡資訊、浮層資訊表 |
| Caption | TC Medium／Regular | 14／20 | 14／20 | 技能標籤、圖說（Medium）；補充說明（Regular） |
| Small | TC Medium／Regular | 12／20 | 12／20 | 手機技能標籤、註記 |
| Label | Mono Bold 18、Regular 16、Medium 16 | 18、16 | 18、16 | 卡片編號、[ THE QUESTION ]、技術標籤 |
| About 結尾標籤 | Mono Bold | 12／16 | 12／16 | ESSENCE 本質等：框 1px `--color-ink-950`、內距 `0.5em 1.1667em`；與答案距離桌機 68、手機 40（13，2026-12-15） |
| Eyebrow | Mono Medium／Bold | 14／20 | 14／20 | 段落眉標、導覽列（Medium）；PORTFOLIO 2026、Q · WHY（Bold） |
| Micro | Mono Bold／Medium | 12 | 12 | SCROLL、CV、資訊表標籤（Bold）；計數、手機段落標示（Medium） |
| Logo | 桌機 TC Black；手機 Mono Bold | 18（字距 2px） | 12（字距 `--tracking-md`） | IRENE CHENG●；手機在 Hero 以外縮成 IRENE C.●（手機照 Figma，12，2026-12-14 使用者決定） |

1200px 時兩個 Display 公式剛好接上（Hero 168px、Contact 125px），不會跳。Contact 大標的高度限制讓 Contact 一屏放得下（600 以上；手機直放不縮）；畫面寬但矮時，900 寬的大標可能比 599 寬的小（11，使用者接受）。

### Mono 字距（四級）

| 等級 | 值 | 用在 |
| --- | --- | --- |
| 無 | 0 | 計數、技術標籤 |
| 小 | 0.08em | 日期、資訊表標籤、卡片編號 |
| 中 | 0.16em | 眉標、[ THE QUESTION ]、章節標籤 |
| 大 | 0.25em | SCROLL |

### 間距與格線

| 項目 | 桌機 | 手機（900px 以下） |
| --- | --- | --- |
| 格線 | 40px、1px；淺色段 `--color-grid` #ECEBF2，深色段（`data-theme="dark"`）`--color-purple-900`，由 `--color-page-grid` 自動切換 | 24px |
| 格線起點 | 整頁連續，從頁首往下 `--grid-origin`（預設 0，依實際畫面微調）；各段由外框以 JS 對齊整頁 | 同左 |
| 左右邊界 | 64px | 24px；600–899 48px（11） |
| 格線透明度 | Hero 100%、About／Projects／Career 50%、Contact 60%；Hero 底部最後 `--grid-fade-cells` 格（1 格）漸變到 About 的深淺 | 桌機 × 0.6：Hero 60%、About／Projects／Career 30%、Contact 36% |
| 段落頂端到眉標 | `--section-top` 112px（留給導覽列；各段自己留） | 108px（Figma 四段 105～113 不一致，暫定，依實際畫面微調） |
| 全螢幕選單格線 | — | 比照背後頁面：Dark 36%、Light 30% |

### 字體、字距與版面變數

上方表格的數值在程式中對應的 CSS 變數；數值以 `_tokens.scss` 為準。

| CSS 變數 | 值 | 用途 |
| --- | --- | --- |
| `--color-page-bg` | 預設 `--color-white`；`data-theme="dark"` 時 `--color-ink-950` | 段落底色（眉標框背景跟著它） |
| `--font-sans` | "Noto Sans TC", sans-serif | 中文字體 |
| `--font-mono` | "JetBrains Mono", monospace | Mono 字體 |
| `--display-hero` | 手機 clamp(52px, 17vw, 168px)；600px 以上 clamp(52px, min(17vw, (100vw − 2 × `--gutter` − 16px) ÷ 5.04), 168px)；1200px 以上 clamp(96px, 14vw, 210px) | Hero 大標（5.04＝QUESTION 寬度÷字級；16px 預留給會佔寬度的捲軸；11） |
| `--display-contact` | 手機 clamp(42px, 13.6vw, 125px)；600px 以上 clamp(42px, min(13.6vw, (100dvh − 545px) ÷ 2.134), 125px)；700px 以上 clamp(42px, min(13.6vw, (100dvh − 409px) ÷ 2.134), 125px)；900px 以上 clamp(96px, min(13.6vw, (100dvh − 500px) ÷ 2.16), 125px)；1200px 以上 clamp(96px, min(10.4vw, (100dvh − 500px) ÷ 2.16), 150px) | Contact 大標。545／409／500＝除了大標以外的最小高度（600–699 一欄／700–899 雙欄／900 以上雙欄），2.134／2.16＝大標兩行高度÷字級（主 Agent 實測；版面改動時要重量；11） |
| `--tracking-sm` | 0.08em | Mono 字距「小」 |
| `--tracking-md` | 0.16em | Mono 字距「中」 |
| `--tracking-lg` | 0.25em | Mono 字距「大」 |
| `--color-page-grid` | 預設 `--color-grid`；`data-theme="dark"` 時 `--color-purple-900` | 方格紙格線顏色 |
| `--grid-size` | 24px；900px 以上 40px | 方格紙格線間距 |
| `--grid-origin` | 0（桌機、手機分開寫） | 整頁格線起點：整張方格紙往下推多少 px |
| `--grid-fade-cells` | 1 | Hero → About 交界，格線深淺漸變的格數 |
| `--section-top` | 108px；900px 以上 112px | 段落頂端到眉標的距離（留給導覽列） |
| `--gutter` | 24px；600px 以上 48px；900px 以上 64px | 全站左右邊界（600 為 11 新增） |
| `--tap-min` | 44px | 最小點擊範圍 |
| `--scroll-cue-bottom` | 23px；900px 以上 52px | Scroll Cue 距畫面底部（右邊對齊 `--gutter`；依實際畫面微調） |
| `--scroll-cue-ring-hover` | 1.5px | Scroll Cue hover／聚焦時圓框粗細（平常 1px；09 使用者在 Mac 本機確認，2026-12-09 定案） |
| `--scroll-cue-shift` | 4px | Scroll Cue 箭頭浮動幅度，同時是 hover／聚焦下移距離（兩者共用，移開時才不會跳） |
| `--nav-bottom` | 56px；900px 以上 80px | 導覽列下緣離畫面頂端的距離（Figma：桌機 40–80、Mobile Nav Y0＋H56）；導覽列在各段同高。段落偵測以它判斷深色反轉與離開頁首（07），導覽列也用它決定位置與高度（12） |
| `--active-section-line` | 0.25 | 目前段落切換線，畫面高度的比例：段落頂端到達畫面 25% 時切換（07；12 使用者實看後由 0.35 改為 0.25，2026-12-14：導覽列標示、網址 `#段落` 晚一點換） |
| `--nav-bg-opacity-light` | 0.65 | 導覽列淺色底（白）的透明度；離開頁首後出現（12，2026-12-14 使用者在實際頁面比較後定案，原寫白 90%） |
| `--nav-bg-opacity-dark` | 0.65 | 導覽列深色底（墨紫）的透明度（12，同上，原寫墨紫 90%） |
| `--nav-blur` | 16px | 導覽列底色的背景模糊（12，同上） |
| `--nav-logo-ring` | 1.5px | Logo 的點在 hover／聚焦／按下時變成空心圈的線寬，避免與變紅橘的字混在一起（12，同上） |

### 動態

| Token | 值 | 用在 |
| --- | --- | --- |
| `--duration-fast` | 0.25s | 導覽列紅點彈出 |
| `--duration-base` | 0.3s | hover、導覽列底色淡入淡出與深淺切換、手機選單開關、聯絡資訊 |
| `--duration-slow` | 0.35s | About 大數字切換 |
| `--duration-slower` | 0.4s | 目前沒有使用（原為 About 答案展開，13 改版後不展開，2026-12-15） |
| `--duration-brush` | 0.6s | 螢光筆刷出 |
| `--duration-brush-delay` | 0.3s | Hero 進站後等待多久才開始刷筆刷 |
| `--duration-scroll-base` | 0.4s | 平滑捲動的基本時間（距離 0 時） |
| `--duration-scroll-per-screen` | 0.12s | 平滑捲動每多一個畫面增加的時間 |
| `--duration-scroll-max` | 1.8s | 平滑捲動的最長時間 |
| `--duration-scroll-cue-float` | 2s | Scroll Cue 浮動一個循環（往下＋往上） |
| `--duration-scroll-cue-press-hold` | 0.3s | Scroll Cue 與 Career → Contact 標示（11 起共用，`usePressHold`）按下放開後（觸控、滑鼠相同，09 追加題 25），紅橘停留的時間，之後三部分瞬間一起變回（iPhone 上有過渡時字、圓框、箭頭會分開變色；09，2026-12-09 使用者在 iPhone 比較後選定）。不是動畫，**減少動態時不歸零**（例外） |
| `--duration-scroll-cue-fade` | 0.25s | Scroll Cue 碰到 Projects 時淡出、往回捲時淡入 |
| `--duration-copied` | 1.4s | Contact 複製 Email 後 COPIED 顯示多久。不是動畫，**減少動態時不歸零**（例外；11，2026-12-10 批准） |
| `--duration-contact-stagger` | 0.04s | Contact 聯絡資訊 hover 錯開推：數值與圖示比標籤晚開始（11，2026-12-10 批准） |
| `--duration-chevron-flow` | 1.6s（使用者比較後定案） | Career → Contact 標示（`ChevronCue`）箭頭由上往下流動一輪（11，2026-12-10 批准） |
| `--duration-card-enter` | 0.6s | 作品卡片進場：一張滑入落定（14，2026-12-15 批准） |
| `--duration-card-stagger` | 0.1s | 作品卡片進場：每張晚多久開始（14，2026-12-15 批准） |
| `--duration-sheet-open` | 0.5s | 作品浮層從卡片放大到定位（15，2026-12-15 批准） |
| `--duration-sheet-close` | 0.4s | 作品浮層縮回卡片（15，2026-12-15 批准） |
| `--ease-standard` | cubic-bezier(.2, .8, .2, 1) | 一般轉場 |
| `--ease-pop` | cubic-bezier(.3, 1.6, .5, 1) | 紅點回彈 |
| `--ease-scroll` | cubic-bezier(.49, .28, .3, 1) | 平滑捲動（`--ease-standard` 與頭尾都慢曲線混合 65%） |
| `--ease-float` | cubic-bezier(.42, 0, .58, 1) | Scroll Cue 浮動（頭尾都慢、左右對稱） |
| `--ease-brush` | cubic-bezier(.65, 0, .35, 1) | 大圖關閉時的淡出（15）；螢光筆刷 `draw()`（頭尾都慢，像手揮過去；09，2026-12-09 使用者在 iPhone 與 Mac 比較後選定） |

`prefers-reduced-motion: reduce` 時所有 duration Token 改為 0ms（例外：`--duration-scroll-cue-press-hold`、`--duration-copied`，停留時間不是動畫；11 加入 copied，2026-12-10）；GSAP 動畫在 `gsap.matchMedia` 內同步關閉。

### 圖層順序 z-index（建議值，待元件盤點確認）

| Token | 值 | 用在 |
| --- | --- | --- |
| `--z-over-brush` | 1 | 壓在螢光筆刷上的文字（例如 Hero 副標）：放在 Grid／Flex 子元素上，不需要定位（09，2026-12-09 批准）。作品浮層的桌機圓點、大圖的 × 也用它壓在同一格的內容上（Safari 會把捲動框疊在一般元素之上；15）。作品長卷進度線的紅點用它壓在灰線上（放大時灰線不會穿過紅點；17，2026-12-16 批准） |
| `--z-card-hover` | 10 | hover 的作品卡浮到最上 |
| `--z-sticky` | 20 | About 大數字帶狀區 |
| `--z-scroll-cue` | 30 | 固定在畫面右下的 Scroll Cue |
| `--z-nav` | 100 | 導覽列 |

手機全螢幕選單、作品浮層、大圖檢視用原生對話框（`AppDialog`），由瀏覽器放到所有內容的最上層，不用 z-index；後打開的在上面（08）。

### 尺寸

- 點擊範圍最少 44 × 44px；章節小圓點 24 × 24px（WCAG 2.2 最低標準），視覺 1024 以上 8px、以下 6px；同一排的 TOP 寬至少 44、高 24（15）。例外：Contact 手機聯絡資訊每列高 40（Figma 原值；三列相鄰無法擴大，每列為整列寬的連結；11，2026-12-10 使用者批准）。
- 眉標 L 形線：`box-shadow: 3px 3px 0 var(--color-signal)`，背景等於段落底色（白或墨紫），不能透明（透明時投影會變成文字形狀）。
- 眉標擺放：斜 2°（右端較高，照 Figma「Tape Sticker Badge」）；框左右內距約 12px（em），框往左移內距的距離，讓框裡的文字對齊左邊界。

## 斷點與模式切換

切換條件不只看寬度：作品長卷看輸入裝置，其他看寬度（About 原本看寬＋高，13 改為只看寬度 900，2026-12-15）。寬度只決定排版與尺寸，不決定互動模式。

| 條件 | Media query | 切換什麼 |
| --- | --- | --- |
| 寬 600px | `(min-width: 600px)` | 左右邊界 24 → 48px；Contact 聯絡資訊整塊靠右；Hero 大標受可用寬度限制、Contact 大標受螢幕高度限制（mixin `mq(tablet)`；11） |
| 寬 700px | `(min-width: 700px)` | Contact 雙欄（版權與 BACK TO TOP 同列；700–899 右欄為三列小尺寸聯絡資訊）（mixin `mq(split)`；11 追加 21） |
| 寬 900px | `(min-width: 900px)` | About 兩欄 ↔ 一欄（mixin `about-columns`，JS 條件 `aboutColumns`；13）；桌機導覽列 ↔ Mobile Nav；Hero 眉標斷行；格線 40 ↔ 24px；手機 hover 圖示常駐；Career 橫向時間軸 ↔ 手風琴（10）；Contact 聯絡資訊桌機尺寸、大按鈕 ↔ 第三列（11） |
| 寬 1024px | `(min-width: 1024px)` | 作品浮層雙欄 Sheet ↔ 單欄全螢幕 |
| 寬 1200px | `(min-width: 1200px)` | Hero、Contact 大標換成桌機公式（1200 時數值相同） |
| 寬 1440px | `(min-width: 1440px)` | 作品浮層寬度 90vw → 75vw |
| 有精細指標 | `(any-pointer: fine)` | 作品長卷：釘住模式 ↔ 滑動模式 |
| 可 hover | `(hover: hover)` | 所有 hover 效果只在這裡生效 |
| 減少動態 | `(prefers-reduced-motion: reduce)` | 動畫時間歸零、筆刷直接顯示（跟著捲動畫的筆刷照樣跟著捲動）、不漸變 |
| 強制色彩 | `(forced-colors: active)` | 自訂控制項改回系統原生外觀 |

- 寫法一律 mobile-first：預設寫手機，再用 `min-width` 往上加；斷點只能透過 mixin 使用，不直接寫數字。
- 模式切換用 `gsap.matchMedia`：切換前記住目前第幾張，切換後回到同一張；iPad 接上或拔掉鍵盤時即時切換。不用 User Agent 判斷裝置。
- 600–1199px 沿用手機排法（邊界 48px），字級隨 vw 放大（11 由 768 改為 600 起並加寬邊界）。例外：Career 從 900 起就是橫向時間軸，900–1199 職稱字級漸變（10，2026-12-10 使用者在比較頁決定；左右分欄的過渡版使用者設計時已排除）。

## 跨段共用元件與規則

每個元件在 Figma 都有對應的 Component，狀態名稱（State=…）直接對應程式的 `is-` class。

| 元件 | 用在 | 狀態與規則 |
| --- | --- | --- |
| 桌機導覽列（`SiteNav`） | 900px 以上 | 高 80（`--nav-bottom`），內容在其中垂直置中（12 改，Figma 為 40–80）；左右 `--gutter`。Logo「IRENE  CHENG●」（TC Black 18、字距 2px、點 8、間距 6）連到 Hero；連結 About／Projects／Skills／Contact（Mono Medium 14），字到字 40；CV 小按鈕 66×34（框 1、Mono Bold 12、圖示 13）。目前段落：文字 Bold＋右側紅點 6px（間距 6，位置一直預留；`::after` scale 0→1、`--duration-fast`、`--ease-pop`；舊的瞬間消失）；Hero 時不標示。點連結後立刻標示目的地，捲動結束或被打斷後改回實際段落（12）。頁首沒有底色，離開頁首後底色淡入（`--duration-base`），沒有下框線；深色段時文字、框、圖示變白（`--duration-fast` 過渡）、底色換墨紫。hover／聚焦／按下：文字瞬間紅橘、移開 `--duration-fast` 變回；Logo 的點同時變空心圈（`--nav-logo-ring`）。Logo 文字以 `text-box: trim-both cap alphabetic` 讓點對準字母中線（Firefox 不支援，微偏上） |
| Mobile Nav（`SiteNav`） | 900px 以下 | 高 56（`--nav-bottom`），三種狀態同高；左右 `--gutter`（600–899 為 48）。Hero：Logo「IRENE CHENG●」（Mono Bold 12、字距 `--tracking-md`、點 6、間距 4），沒有段落標示；其他段：「IRENE C.●」＋段落標示「NN /⏎NAME」（Mono Medium 12／16、`--tracking-md`、淺 `--color-purple-800`／深 `--color-purple-300`），距 Logo `clamp(16px, 15vw, 56px)`，瞬間替換。Spacer 填滿；右側 CV 47×24（Mono Bold 12、圖示 10）與漢堡（Tabler menu 兩條線、線寬 1.8），間距 16；漢堡線條右緣對齊 `--gutter`。Logo、CV、漢堡點擊範圍 44。底色、深淺、回饋同桌機（Hero 狀態也沒有底色，Figma 待修正） |
| Mobile Menu（`SiteMenu`） | 900px 以下 | `AppDialog`，蓋滿畫面、方格紙（深 0.6、淺 0.5）。深淺與打開當下的導覽列相反（深色時標 `data-theme="dark"`）。上方一列同導覽列：Logo（文字同打開當下，點了回 Hero）、×（線條右緣對齊 `--gutter`，打開時焦點在這裡）。項目 About／Projects／Skills／Contact 從 96px 開始、間距 6：編號（Mono Medium 12、固定寬 26）＋間距 12＋名稱（Menu 36／52）；目前段落名稱後 12px 放紅點 10px（靜態，對準小寫字母中線：名稱 `text-box: trim-both ex alphabetic`、每項高 68）。hover 只有名稱變紅橘。底部小尺寸 Resume Button，離底 32；中間空白最少 24，放不下時選單內捲動。開關淡入淡出 `--duration-base`（`::backdrop` 透明）；點項目：先淡出關閉、焦點回漢堡，再平滑捲到該段、焦點移到段落 |
| 段落外框（`SectionShell`） | 五個段落的最外層 | 方格紙（整頁連續）、底色、`data-theme`、段落 `id` 與給螢幕閱讀器的名稱、左右裁切；`full-screen` 時至少一屏。不改高度、不加邊界；各段不得在外框上寫 background 簡寫。見 `專案規格書.md` §4.5 |
| 方格紙（`.grid-paper`） | 段落外框、手機全螢幕選單、About 手機帶狀區 | 全站唯一畫格線的樣式；元件變數 --grid-paper-opacity（填桌機值，手機自動 × 0.6）、--grid-paper-fade-to、--grid-paper-offset（不是 Token）；線用原色畫，上面蓋一層段落底色的半透明 |
| 眉標（`SectionEyebrow`） | 每段開頭（Hero 除外，各段決定位置） | 「NN // NAME」，「//」由元件加；Mono Medium 14、字距 `--tracking-md`；淺底紫 800、深底白字；框背景＝段落底色，`box-shadow: 3px 3px 0 var(--color-signal)` 做出右、下 L 形線；斜 2°、文字對齊左邊界（框凸出約 12px）；手機同樣一行，不斷行 |
| Scroll Cue（`ScrollCue`、`ScrollCueDock`） | 全頁一個，固定在畫面右下，只在 Hero、About | 「SCROLL」或「NEXT」（Mono Bold 12、字距 `--tracking-lg`）＋圓框 60px（平常 1px）＋箭頭 24px；字、框、箭頭同色（平常墨紫）。位置：右邊 `--gutter`、底部 `--scroll-cue-bottom`（桌機 52、手機 23），圖層 `--z-scroll-cue`；Projects 頂端到達 Scroll Cue 上緣時淡出（`--duration-scroll-cue-fade`），淡出後不能點、Tab 跳過。箭頭上下浮動 `--scroll-cue-shift`、一個循環 `--duration-scroll-cue-float`、曲線 `--ease-float`（GSAP）。hover／聚焦／觸控按下（按住期間）：停止浮動、箭頭停在最低點，字、框、箭頭瞬間變破曉紅橘、框變 `--scroll-cue-ring-hover`；移開時以 `--duration-fast`、`--ease-standard` 變回，箭頭從最低點接著浮。聚焦不顯示焦點框。放開後（觸控、滑鼠相同）紅橘停 `--duration-scroll-cue-press-hold`（0.3s），之後三部分沒有過渡、一起變回；`user-select: none`、`-webkit-touch-callout: none`（長按不選字、不跳選單；09）。About 焦點在 Q3 時文字改為 NEXT（13 接上）。Figma 箭頭後面的白色方塊不做。見 `專案規格書.md` §4.6 |
| 對話框（`AppDialog`） | 手機全螢幕選單、作品浮層、大圖檢視 | 原生對話框，瀏覽器放到最上層（不用 z-index）；元件只歸零內距、邊框與尺寸上限並加 `overscroll-behavior: contain`，外觀、尺寸、`::backdrop` 遮罩由使用處設定。打開時網頁鎖住捲動、一直預留捲軸位置。見 `專案規格書.md` §4.8 |
| Close Button | 作品浮層、大圖 | 1024 以上「× CLOSE」95×38；以下只有 × 39×39；大圖為白色 × 44×44。點擊範圍 44×44；hover／聚焦／按下時框與文字瞬間變破曉紅橘，聚焦另有焦點框；大圖淡出用 `--ease-brush`，開頭慢，看得到 × 變色（15） |
| Carousel Counter（`CarouselCounter`） | 作品長卷 | 「01 / N ━━● ━━━ →」（Mono Medium 12、→ 16），進度線末端不加直線；只有 →、不循環，最後一張不透明度 25%；滑鼠移到線上、按下、拖曳中（觸控按住也是）紅點 8→12px，瞬間變化、壓在線上面（`--z-over-brush`）；游標移到線上 `grab`、拖曳中 `grabbing`（17）；感應區高 44px、→ 與 NEXT 點擊範圍 44。第二行靠右「NEXT → 職涯軌跡」只在釘住模式與沒有 JS 時。進度線可拖曳（State=Active，17） |
| 下載圖示（`DownloadIcon`） | 桌機導覽列 CV、手機導覽列 CV、選單、Contact 按鈕、Contact 手機第三列 | 全站下載履歷只用 Tabler download（線寬為尺寸 × 0.075，24 單位時 1.8）；「↓」只代表往下捲。顏色跟著文字；大小由放的地方以元件變數 --download-icon-size 設定（不是 Token；Figma：手機 CV 10、桌機 CV 13、Contact 第三列 16、選單按鈕 35、大按鈕 28px（11 由 41 改））。放在連結裡時，連結 hover／聚焦圖示瞬間下移 2px，移開時以 `--duration-fast`、`--ease-standard` 滑回；`still` 時不下移（Contact 第三列，跟著整列錯開推；11） |
| Resume Button（`ResumeButton`） | Contact 桌機、全螢幕選單 | 「下載履歷」＋小字「PDF · 年份」＋下載圖示。900px 以上大：寬包住內容、至少 360px（`22.5rem`）、高 96、框 1.5px、標題 Noto Sans TC Regular 20、圖示 28（11，2026-12-10 使用者比較後指定；原為至少 416、框 2、Medium 24、圖示 41）；以下小：撐滿寬度、高 72、框 1.5px、標題 Regular 18（2026-12-10 由 Bold 改為 Medium，12 第 14 題 2026-12-14 再改為 Regular）、圖示 35；小字皆為 Mono Medium 12、`--tracking-sm`。配色依所在區塊：`data-theme="dark"` 時框、標題、圖示白、小字 `--color-purple-300`；否則 `--color-ink-950`、小字 `--color-purple-800`。hover／聚焦時框、標題、圖示瞬間轉破曉紅橘（小字不變），移開時以 `--duration-fast`、`--ease-standard` 變回；深淺相同。聚焦不顯示瀏覽器預設外框，以變紅橘表示；外框改為透明，讓 Windows 高對比模式仍看得到。大尺寸寬度包住內容、不被容器拉寬 |
| Project Card（`ProjectCard`） | 作品長卷 | 寬 500（900 以下 min(260px, 72vw)）、高度依內容且同列等高（1440×900 約 433，Figma 441；矮螢幕約 338，標題到卡片 44，14）；白底、框 1.4px；左上角螢光黃膠帶 100×28、斜 -4°、不透明度 90%（裝飾，螢光黃的例外，只用在這裡；14，2026-12-15 批准）；hover／聚焦底色淡紫 #F3F2FB＋右上紅點 10px（Figma 約 17，14 使用者實看後縮小）、z-index 浮到最上層，聚焦另有焦點框 |
| Skill Chip | Career | Active=On 時刷螢光黃（墨紫框與字、Bold）；其他技能降到 60%，瞬間切換。桌機 14px、內距 0.5714em／1.1429em、框 1px；手機 12px（Figma 元件縮放成 9.84px，網站依最小字級 12px） |
| 螢光筆刷（`HighlighterBrush`） | Hero、Contact 標題、About 題目、Career 職稱、作品浮層問句、找不到頁面的 404（23，與 Hero 同圖形、直接顯示） | 四種筆觸、五個圖形檔：大斜刷（Hero、Contact 各一個角度）、About、Career、Project，圖形檔在 `src/assets/brush/`；Figma 擺放對照見 `工作單/02-shared-brush.md`；疊層與「畫」的動作在元件內，各段決定觸發；位置與大小只用 元件的四個位置變數 --brush-x、--brush-y、--brush-width、--brush-height（不是 Token，見 `專案規格書.md` §4.2） 設定；有 JS 時開頁一律先是未畫（含減少動態），沒有 JS 時直接完整 |

### 共用狀態規則

- **hover**：只寫在 `(hover: hover)` 裡；同一個樣式同時套用到 `:focus-visible`，鍵盤使用者也看得到回饋。
- **焦點框**：只在 `:focus-visible` 顯示，2px 實線、外距 2px；不能只寫 `outline: none`。例外：履歷下載入口（Resume Button、Contact 第三列、CV 小按鈕）聚焦時只變破曉紅橘、外框透明，不顯示焦點框（03，2026-12-06 使用者決定）；Scroll Cue 同樣只變紅橘、外框透明（06，2026-12-08 使用者決定；全站焦點框定案時回頭檢查）。例外：平滑捲動到達後被聚焦的目的地（段落、章節，由 `smoothScroll` 加上 `data-scroll-target`）不顯示焦點框；它只是位置標記、不是可操作的控制項，規則寫在 `_reset.scss`（04，2026-12-06 使用者批准）。例外：對話框打開時先聚焦的標題（`AppDialog` 聚焦 `data-dialog-start`）不顯示焦點框，理由同上，規則寫在 `_reset.scss`（08，2026-12-09 使用者批准）。例外：Career 橫向時間軸的節點按鈕聚焦時就會被選中，以選中樣子（紅圓點、Bold、筆刷）表示，外框透明（10，2026-12-10 使用者決定；全站焦點框定案時回頭檢查）。例外：Contact 聯絡資訊（Email、GitHub）、BACK TO TOP、Career → Contact 標示（`ChevronCue`）聚焦時顯示 hover 的樣子、外框透明（11，2026-12-10 使用者決定；全站焦點框定案時回頭檢查）。例外：導覽列（Logo、連結、CV、漢堡）與手機選單（Logo、×、項目）聚焦時顯示 hover 的樣子、外框透明（12，2026-12-14 使用者決定；全站焦點框定案時回頭檢查）。例外：找不到頁面的「回到首頁 →」聚焦時顯示 hover 的樣子、外框透明（23 E2，2026-12-24 使用者批准；全站焦點框定案時回頭檢查）。
- **停用**：維持原配色，透明度 .45、游標 `not-allowed`，不變色、不位移。
- **點擊範圍不足 44px**：用 `::before` 擴大感應區，不改變視覺大小。
- **隱藏元素保留版位**：用 `visibility: hidden`，避免畫面跳動；固定預留區塊的高度，內容多寡不改變外框。

### 無障礙

- 裝飾性圖示（Tabler SVG、筆刷）加 `aria-hidden="true"`；有意義的圖片都寫 alt。
- 進度線是 `role="slider"`：`aria-valuemin=1`、`aria-valuemax=N`、`aria-valuenow`、`aria-valuetext="作品 5 / 7"`；可 Tab 選到，方向鍵一次一張。
- 浮層：開啟時焦點先到浮層開頭的標題（不畫焦點框），焦點鎖在浮層內；Esc 或點遮罩關閉；關閉後焦點回到原本那張卡片。大圖檢視按 Esc 只關大圖；開啟時焦點在 ×，關閉後回到點開的那張小圖。手機選單開啟時焦點在 ×，關閉後回到打開它的按鈕。「焦點鎖在浮層內」指不會進到背景頁面；原生對話框允許 Tab 走到瀏覽器本身（分頁、網址列）再回到對話框，這是瀏覽器的設計（08 實測）。行為由 `AppDialog` 負責（`專案規格書.md` §4.8）。
- `(forced-colors: active)` 時自訂控制項改回系統原生外觀。
- 對比：筆刷上的字固定是墨紫字配螢光黃底。

## 各段規則

每段只列重點與桌機、手機的差異；動畫細節、數值以 Figma 該段的 Notes 為準，互動邏輯見 `專案規格書.md`。

### 00 Hero — QUESTION FIRST

| 項目 | 桌機 | 手機（900px 以下） |
| --- | --- | --- |
| 標題 | 兩行「QUESTION / FIRST.」，同手機（`<br>` 固定換行），clamp(96px, 14vw, 210px)；1440 寬時約 202px（Figma 以上限 210 繪製，小約 4% 屬預期）。左緣以負 em margin（`-0.052em`）讓 Q 對齊眉標、副標，與 Contact 大標同值（白名單「大標左緣對齊」；09 原為 F 對齊 `-0.086em`，11 改為 Q，2026-12-10 使用者批准） | 兩行「QUESTION / FIRST.」靠左，clamp(52px, 17vw, 168px)，375 時約 64px；600 以上不超過可用寬度（11） |
| 筆刷 | 斜跨標題，平衡版面比重（不是強調單字） | 斜跨兩行、左右出血，角度同桌機；寬高用 em 綁標題字級 |
| 筆刷動畫 | SVG mask 的粗線以 stroke-dashoffset 從左下往右上畫出，0.6s `--ease-brush`（頭尾都慢；09 由 ease-out 改）；進站延遲 0.3s 播一次；滑鼠移入大標方框時重播（正在畫時忽略；減少動態不重播） | 同桌機；hover 重播只在 `(hover: hover)` |
| 眉標 | 一行沒有框的 Mono Bold 14／20 字「PORTFOLIO 2026 — 0⇒1 × PRODUCT THINKING」（不是段落眉標）；「⇒」是從 Figma 匯出的 SVG 圖示（寬約 15／14em、`currentColor`、`vertical-align: middle`），旁邊給螢幕閱讀器念「到」（Google Fonts 的 JetBrains Mono 沒有 ⇒ 字形，「=>」合字遇到字距會被瀏覽器關掉；09） | 在「—」斷成兩行（破折號 900px 以下隱藏、加 br） |
| 副標 | 32／48，`--color-purple-900`；壓在筆刷上（`z-index: var(--z-over-brush)`） | 18／28，在逗號後換行，加 `text-wrap: pretty` |
| 高度與位置 | 至少一屏（外框 `full-screen="small"`，`100svh`）；內容區塊上下空白照 Figma 比例 200：152，上方至少 `--section-top`；放不下時長高 | 同左，比例 263：281（09） |
| 間距 | 眉標 → 大標 32、大標 → 副標 30 | 20、28 |
| 沒有 JS | Hero 右下放連結版 Scroll Cue（`href="#about"`），有 JS 時隱藏 | 同左 |

### 01 About — 思維模型

13（2026-12-15）使用者在實際頁面比較後，桌機改為「左欄黏住、右欄捲動」，取代 Figma 註解的「區塊 300vh、讀過的收合」（Figma 待修正，見待辦）。

| 項目 | 桌機（寬 ≥900） | 手機（900 以下） |
| --- | --- | --- |
| 結構 | 兩欄（432fr／816fr、間距 64）。左欄（眉標、導言、大題號）整塊黏住、高一個畫面（`100dvh`），大題號貼底部、底部空白 110；右欄三題全部展開，從 196px 開始，題與題 160、最後一題下方 160 | 一欄，三題依序往下，題與題 64；導言 → Q1 64 |
| 題目 | 標籤（Q · WHY 等，Mono Bold 14／20、`--tracking-md`）在上方；題目 Question XL；間距：標籤→題目 10、題目→小標 32、小標→答案 20、答案→結尾標籤 68 | 題目 24／32；間距 12，答案→結尾標籤 40 |
| 漸變 | 每一行依中心位置：閱讀區（畫面 35–60%）100%，上下 20% 內漸變到 30%；標籤、題目、結尾標籤各算一行 | 同左 |
| 大題號 | 左欄底部「01 / 03」128px，換題時往上滑出、新數字由下滑入（往回相反）`--duration-slow` | 底部 sticky 帶狀區（白底方格紙 0.5、高度由內容撐開約 224，上緣 96px 漸層讓文字慢慢淡掉（14）、`z-index: var(--z-sticky)`），數字 80px；右側留空，由固定的 Scroll Cue 疊在同一位置（06） |
| 題目互動 | 一般標題，不能點、沒有 hover | 同左 |
| 筆刷 | 題目頂端從畫面 60% 移到 35% 之間畫滿，往上捲倒帶 | 同左；與桌機同一個圖形，用 CSS 變數縮放 |
| 沒有 JS | 兩欄、文字 100%、不顯示大題號，每題結尾右側有連結版 Scroll Cue；跳到題目時題目標籤停在離畫面頂端 196px，與 Q1 開頭的位置對齊（`scroll-margin-block-start`，追加 17、18） | 一欄，文字 100%、不顯示大題號，每題結尾右側有連結版 Scroll Cue；跳到題目時上方留 `--section-top` |

### 02a Projects — 橫向長卷

| 項目 | 釘住模式（`any-pointer: fine`） | 滑動模式（只有觸控） |
| --- | --- | --- |
| 移動方式 | 頁面捲動推動卡片橫移 | `overflow-x: auto` + scroll-snap |
| 出口 | 計數列第二行「NEXT → 職涯軌跡」可點 | 不顯示 NEXT 行 |
| 散落 | 連續三張上／中／下各一（總高 90，矮螢幕收到 52）、傾斜三級 | 同左規則，高低 ±12px |
| 卡片內容 | 說明最多 3 行（line-clamp）；問句不截斷，32／44（畫面高 780 以下 26／36） | 同左，900 以下問句 20／28 |
| 間距 | 卡片間 56（900 以上）；第 1 張靠左邊界、最後一張右邊留 25% 寬 | 900 以下 24，靠左停；900 以上同左欄 |

### 02b Projects — 雜誌跨頁浮層

| 項目 | 1024px 以上 | 1024px 以下 |
| --- | --- | --- |
| 版型 | 雙欄 Sheet：1024–1439 寬 90vw、1440 以上 75vw，上方留 56（矮螢幕收到 24）、下緣貼齊畫面底；遮罩墨紫 55%、白底沒有格線。背景長卷縮小上線後再做 | 單欄全螢幕，沒有遮罩 |
| 捲軸 | 一直顯示捲軸時疊在右邊內距上，內容寬度不變（不因捲軸出現或消失而移動） | 同左 |
| 標頭 | 編號＋× CLOSE，固定在上方，分隔線滿版 | 編號＋×（39×39），固定在上方；問句捲走後編號淡換（`--duration-fast`）成「→ 章節名＋問句一行」 |
| 章節導覽 | 左欄 sticky；右側直排圓點 8px、距浮層右緣 20 | 標頭分隔線下固定一排、靠右：TOP（Mono Bold 12）＋圓點 6px（15 使用者實看後由滑出改為固定） |
| 導覽顏色 | 目前章節 `--color-signal`，其他 `--color-purple-300` | 同左；還沒捲到第 1 章時 TOP 為 `--color-signal`、圓點都不亮 |
| 矮螢幕 | 畫面高 980 → 820 漸變收緊上方留白、問句、行高、資訊列與各間距，讓封面撐滿左欄且一次看得到；數值集中在 `ProjectSheet.vue` 根 class 的元件變數（不是 Token） | 不收緊 |
| 內容順序 | 左：問句、導言、前往作品網站、資訊、封面圖；右：四段解題 | 標頭 → 問句 → 導言 → 前往作品網站 → 資訊 → 主視覺 → 四段解題 |
| 圖片 | 每章 16:10、WebP、lazy、寫 alt、框 1px；成果章 2 張以上兩欄。封面寬度撐滿左欄，畫面太矮時降低高度（最小 160）、上下裁切；點封面或小圖開大圖（墨紫底、完整不裁切） | 全寬 16:10，一律單欄 |

### 03 Career — 職涯軌跡與技能

| 項目 | 桌機（900 以上） | 手機（900 以下） |
| --- | --- | --- |
| 時間軸 | 橫向 5 個節點平分內容寬，最新在最左；1px 橫線穿過圓點中心，延伸到內容右緣 | 直式手風琴，點了才展開，一次一個；點已展開的會收起；1px 直線連接圓點中心 |
| 預設 | 停在最新的節點 | 展開最新的節點 |
| 選節點 | 滑鼠移入（`(hover: hover)`）、點擊、鍵盤聚焦都算；離開後維持最後一個；已選中的再碰不變 | 點節點 |
| 選中樣子 | 圓點 11px → 轉紅橘、`scale(1.2727)`（14px）；職稱放大並變 Bold；筆刷畫出；補充說明淡入 | 圓點 9px → 轉紅橘、`scale(1.3333)`（12px）；職稱變 Bold；筆刷畫出；箭頭轉 180° 並變紅橘 |
| 筆刷 | `career` 圖形（`brush-career.svg`，Figma 桌機筆刷遺失，桌機也用這個圖形）；位置用 Figma 桌機筆刷外框：x -0.214em、y 0.75em、寬 107%、高 0.786em | x -0.25em、y 0.95em、寬 120%、高 0.6em |
| 筆刷時機 | 換到新節點時畫出，舊的直接消失；Career 從上方段落變成目前段落時畫（還沒畫過時從下方回來也畫）；沒有 JS 時只有預設節點有筆刷 | 同左 |
| 技能 | WHY／WHAT／HOW 三欄（欄標籤 Mono Bold 12、標題 Heading 24／32、說明 16／28）；選中節點的技能刷黃，其他 60% | 展開的技能照節點順序、紫黑細框、不刷黃；下方 ALL SKILLS 總表（組標籤 Mono Medium 12、說明 14／20、淡紫框），不連動。每組說明為網站新增（Figma 沒有，10 使用者決定） |
| 動態 | 圓點 `--duration-fast`＋`--ease-pop`；補充說明新的淡入 `--duration-base`＋`--ease-standard`、舊的瞬間消失；技能、職稱瞬間 | 箭頭 `--duration-base`＋`--ease-standard`；展開收起瞬間 |
| 焦點 | 節點聚焦不顯示焦點框，以選中樣子表示（〈共用狀態規則〉例外） | 瀏覽器預設焦點框 |

不放百分比熟練度條。Figma 底部「※ 節點內容為示意」「● 刷黃＝…」為設計註解，網站不放。擺放數值見 `工作單/10-career.md`〈擺放數值〉。

### 04 Contact — 聯繫與履歷

| 項目 | 桌機 | 手機 |
| --- | --- | --- |
| 底色 | 午夜墨紫，導覽列跟著反轉 | 同左（Mobile Nav State=Contact） |
| 標題 | 「ANY / QUESTION?」兩行，`h2`；ANY 白、QUESTION? 墨紫（筆刷上）；Q 以負 em margin 對齊邊界；筆刷直接顯示（不刷，11 使用者比較後選定）；字級見〈字級表〉 | 同左，375 時約 51px |
| 聯絡資訊 | Email（點擊複製，不能複製時打開郵件程式；COPIED 取代圖示 `--duration-copied`）、GitHub（新分頁）。hover／聚焦錯開推：標籤右移 2px 變白、數值晚 `--duration-contact-stagger` 右移 6px 轉橘紅、圖示滑入，雙向 `--duration-base`；標籤與數值基線對齊；數值 Regular 18；每列高 50 | 三列（含 RESUME），每列高 40，數值 16；圖示一直顯示（`hover: none`） |
| 履歷 | 900 以上大按鈕 Resume Button | 900 以下併入聯絡資訊第三列 RESUME |
| 頁尾 | 版權上方短記號 80px；版權與 BACK TO TOP 同一列；文字底下墊段落底色 70% | 48px；BACK TO TOP 在聯絡資訊下 24px、靠右，到短記號 26px；同樣墊底色。BACK TO TOP 平滑捲回 Hero，hover／聚焦瞬間紅橘、移開慢慢變回 |
| 排法 | 900 以上雙欄：右欄兩列（標籤欄 136、數值 18、每列 50）＋大按鈕；700–899 雙欄：右欄三列小尺寸（標籤欄 72、數值 16、每列 40）；邀請句兩個分句各自不斷行，只在逗號後換行（11 追加 21） | 600–699 一欄、聯絡資訊整塊靠右（文字靠左）；599 以下一欄、靠左 |
| 高度 | 至少一屏（外框 `full-screen`，`min-height: 100dvh`）；上組（眉標、標題、邀請句）靠上，下組靠下，中間最少 48；大標依螢幕高度縮小，1440×780 時一屏放得下 | 同左；中間最少 24（網址列收起的 iPhone 13 mini 放得下） |
| Career → Contact 標示 | `ChevronCue`：3 個箭頭（頭寬 12、頂點間距 12），右下黏在畫面底部（`--scroll-cue-bottom`），Career 捲到底時跟著滑走；Career 成為目前段落時淡入；持續由上往下流動（`--duration-chevron-flow`），hover／聚焦停止並變紅橘；點擊平滑捲到 Contact | 同左，但要等 ALL SKILLS 頂端到達畫面 50% 才出現 |

## 樣式規範

本節是樣式規則的正本；CLAUDE.md 與 VIBE_CODING_RULES.md 只指向這裡。

排版預設只用正常文件流、Grid、Flex 與 gap；定位與變形只能用在下方白名單，其他用途要事先批准。

### 1. 禁用項目與白名單

預設禁止：`position: absolute`／`relative`／`fixed`／`sticky`、`transform`（位移、旋轉、縮放、動畫）、負值 margin、`:nth-child()`、用計算式或人工偏移補位置。CSS 檔、行內樣式、偽元素、動畫與 JS 寫入的樣式都適用，不能換寫法規避。單純表達響應式尺寸或字級的計算（例如 clamp）不算補位置。

已批准的白名單：

| 用途 | 允許的寫法 | 位置 |
| --- | --- | --- |
| GSAP 動畫 | `transform`（由 GSAP 寫入） | 進場、筆刷、大數字切換、FLIP 開關浮層、Scroll Cue 浮動與 hover／聚焦下移（06 擴大，2026-12-08 批准）、手機選單開關的淡入淡出（`SiteMenu`，12 E4，2026-12-14 批准；最後選定只動 opacity） |
| 作品卡散落 | `transform: rotate()`、`translateY()` | 02a 作品卡 |
| 作品卡膠帶 | `position: relative`（卡片）＋`absolute`、`transform: rotate(-4deg)`（膠帶） | `ProjectCard.vue`（14 E2，2026-12-15 批准）。替代：一般排版無法疊在卡片邊緣外 |
| 長卷橫移 | GSAP 寫入 `x` | `ProjectsSection.vue` 卡片列（14 E3，2026-12-15 批准） |
| 長卷停靠位置 | `scroll-margin-inline-start` 以算式設定 | `ProjectsSection.vue` 滑動模式每張（14 E5，2026-12-15 批准）：最後一張右邊留 25% 寬 |
| 浮層背景縮放 | `transform: scale(.95)` | 02b 背後的長卷（15 未做，上線後再做） |
| 浮層打開、關閉 | GSAP 動畫 `clip-path`（與 `transform`、`opacity` 一起） | `ProjectSheet.vue` 根元素（15 E1，2026-12-15 批准）。替代：內容隨外框變形會拉扁文字 |
| 浮層左欄黏住位置 | JS 量高度並寫入黏住的 `inset-block-start` | `ProjectSheet.vue` 左欄（15 E2，2026-12-15 批准）。替代：各作品內容長度不同，純 CSS 算不出來 |
| 筆刷疊層 | `position: relative`（容器）＋ `absolute`（筆刷）；`isolation: isolate`（容器）＋筆刷 `z-index: -1`，讓筆刷在文字後面。位置與大小只能用 元件的四個位置變數 --brush-x、--brush-y、--brush-width、--brush-height（不是 Token，見 `專案規格書.md` §4.2） 設定，不算人工偏移補位置；以上只寫在 `HighlighterBrush.vue` | Hero、Contact 標題、About 題目、Career 職稱、作品浮層問句、找不到頁面的 404（23 E4，2026-12-24 批准） |
| 黏住的區塊 | `position: sticky` | 導覽列（`HomePage.vue` 的 `.home-page__nav`，與 `<main>` 疊在同一格 Grid，不佔版面高度；12）、About 兩欄左欄（`.about-section__aside`）、About 手機大數字帶狀區（13 改，原為 About 釘住版）、Projects 釘住模式 `.projects-section__stage`（高 `max(100dvh, 最小高)`，畫面太矮時 `inset-block-start` 為負，讓標題先移出；14 E1，2026-12-15 批准）、02b 左欄（`ProjectSheet.vue`，1024 以上）；Career 的 `ChevronCue` 外層（`bottom: var(--scroll-cue-bottom)`，11，2026-12-10 批准） |
| 容器固定高度 | `block-size: 100dvh` | `AboutSection.vue` 兩欄左欄 `.about-section__aside`（13，2026-12-15 批准）。替代：左欄的眉標與大題號分開黏住，會在 About 頭尾重疊（使用者截圖） |
| Scroll Cue 固定 | `position: fixed`＋`z-index: var(--z-scroll-cue)` | `ScrollCueDock`：固定在畫面右下，碰到 Projects 淡出（06，2026-12-08 批准），停在 About 第三題時保留（19 追加 1） |
| 擴大點擊範圍 | `position: relative` ＋ `::before` 的 `absolute` | 進度線、章節小圓點等不足 44px 的控制項；長卷 →、NEXT（14 E4，2026-12-15 批准）；`ChevronCue`、Contact BACK TO TOP（11）；導覽列 Logo、連結、CV、漢堡，手機選單 Logo、×（12 E5，2026-12-14 批准；`::before` 以元素中心擴大到至少 `--tap-min`）；作品浮層的 ×（15 E4，2026-12-15 批准；大圖的 × 本身 44×44，不需要） |
| 卡片 hover 浮起 | `position: relative` ＋ `z-index` | 02a hover 的作品卡 |
| 下載圖示下移 | `transform: translateY(2px)`；移開時 `transform` 過渡（`--duration-fast`） | `DownloadIcon`：外層連結 hover／聚焦時（03，2026-12-06 批准） |
| 大標左緣對齊 | 負值 margin（em，`-0.052em`，跟著字級縮放） | Hero 大標 `.hero-section__title`、Contact 大標 `.contact-section__title`：讓 Q 的左緣對齊左邊界（Q 左側留白 0.052em，兩者同值，任何寬度都準）；所有寬度（09 批准；11 擴大到 Contact、改為以 Q 對齊，2026-12-10 批准）。Stylelint 擋其他檔案的負 margin |
| 眉標擺放 | 獨立屬性 `rotate: -2deg`、`translate`（往左移左內距）、`transform-origin: left top`；不用 `transform`，避免 GSAP 寫入時被蓋掉 | `SectionEyebrow`（05，2026-12-07 批准） |
| 段落偵測測試頁假導覽列 | `position: sticky`＋`top: 0`＋`z-index: var(--z-nav)` | 只在 `DevActiveSectionPage.vue`（`/dev/active-section/`，開發用）：捲動測試時狀態一直看得到（07，2026-12-08 批准） |
| 整頁格線連續 | JS 計算並寫入 --grid-paper-offset（只移動背景圖，不移動元素） | `SectionShell`；13 About 手機帶狀區（05，2026-12-07 批准） |
| Career 狀態轉場 | `transform: scale()`（選中的圓點）、`transform: rotate(180deg)`（手風琴展開的箭頭）；各自只過渡 transform（圓點 `--duration-fast`＋`--ease-pop`、箭頭 `--duration-base`＋`--ease-standard`） | `CareerSection.vue`（10，2026-12-10 批准）。替代方案：瞬間改尺寸或換圖示（沒有動態）、GSAP（開頁與沒有 JS 時預設圓點不會放大）、動畫寬高（違反只動 transform） |
| 移開時變回原色 | 只在離開 hover／聚焦時對顏色加過渡（`--duration-fast`、`--ease-standard`）；移進去瞬間。履歷入口：`color`、`border-color`；Scroll Cue：`color`、圓框的 `box-shadow`；BACK TO TOP、`ChevronCue`：`color` | 履歷下載入口：Resume Button（03）、CV 小按鈕（12）（03，2026-12-06 批准）；`ScrollCue`（06，2026-12-08 批准）；Contact BACK TO TOP、`ChevronCue`（11，2026-12-10 批准）；導覽列 Logo（文字，點的 `background-color`、`box-shadow`）、連結、漢堡，手機選單 Logo、×、項目名稱（12 E1，2026-12-14 批准）。Contact 第三列改用錯開推（11 第 12 題） |
| 導覽列深色反轉 | `color`、`border-color` 過渡（`--duration-fast`、`--ease-standard`，與「移開時變回原色」共用同一條過渡） | `SiteNav`：深淺切換時文字、手機段落標示、CV 框、圖示跟著底色一起變（12 E2，2026-12-14 批准）。替代：文字瞬間換色、底色慢慢變，兩者不同步 |
| 導覽列紅點彈出 | CSS `transform: scale(0 → 1)`，只在變成目前段落時過渡（`--duration-fast`、`--ease-pop`），消失時沒有過渡 | `SiteNav` 桌機連結的 `::after`（12 E3，2026-12-14 批准）。替代：GSAP 改不到偽元素 |
| Contact 聯絡資訊錯開推 | `transform: translateX()`；`transform`、`color`、`opacity` 雙向過渡（`--duration-base`、`--ease-standard`，數值與圖示延遲 `--duration-contact-stagger`） | `ContactSection.vue` 聯絡資訊三列的標籤、數值、圖示外層（11，2026-12-10 批准）。替代：動畫 padding／寬度會重新排版 |
| 找不到頁面「回到首頁 →」錯開推 | `transform: translateX(6px)`；`transform`、`color` 雙向過渡（`--duration-base`、`--ease-standard`，箭頭延遲 `--duration-contact-stagger`） | `NotFoundPage.vue` 的文字與箭頭（23 E1，2026-12-24 批准；比照 Contact 的 GitHub 列）。替代：動畫 padding 會重新排版 |
| Contact 大標問號傾斜 | `transform: rotate(6.6deg)`，靜態、不動畫 | `ContactSection.vue` 的「?」（11，2026-12-10 批准）。替代：獨立屬性 `rotate:` 為 05 專屬寫法 |

白名單以外的使用，必須在一開始的修改提案中逐項寫明（沒有例外時也要寫明「本次不使用禁用 CSS／補位置方式」）：

1. 使用位置：檔案、元件或選擇器、使用情境。
2. 寫法與用途：用什麼寫法、達成什麼效果、影響範圍。
3. 必要性：為什麼一定要用；評估過哪些替代方案、各自為何不行。「比較方便」「常見做法」不算理由。
4. 取捨與驗證：對排版、不同螢幕、操作的影響，以及怎麼驗證。

明確批准後才能用在該位置與範圍，並同步加入上表。一般功能批准不涵蓋未列出的例外；實作中才發現需要新增或擴大例外時，先停止受影響的實作，重新提案取得批准。完成前檢查實際差異，確認沒有未批准的用法。

### 2. 權重與覆蓋

- **完全禁止 `!important`**，沒有例外；以正確的選擇器、狀態 class 與順序處理優先權。GSAP 寫在 inline style，`!important` 會讓動畫失效。
- reduced-motion 不用 `!important`：在 media query 裡把 duration Token 改成 0ms。
- 不用 ID 選擇器寫樣式；SCSS 巢狀最多 3 層。

### 3. 命名（BEM）

- 元件根 class 用元件名：`.project-card`；元素：`.project-card__title`；修飾符：`.button--primary`。
- 狀態用 `is-`／`has-`：`.is-active`、`.is-last`，直接對應 Figma 的 State 名稱。
- 主題用 data 屬性：`data-theme="dark"`。
- 按鈕修飾符的種類等元件盤點後再定，不新增意思重疊的分類。

### 4. Token

- 顏色、字級、間距、時間、z-index 都從 Token 來；Token 檔以外不出現色碼與秒數。
- 色彩與間距用 CSS 變數（可在執行時切換，例如深色導覽列）；斷點用 SCSS 變數與 mixin（CSS 變數不能寫在 media query 裡）。
- 需要新顏色先討論確認；不新增近似色，不任意替換既有色彩語意。

### 5. 單位

- 讀的文字用 rem（尊重使用者的瀏覽器預設字級）；Hero、Contact 大標用 px 的 clamp，避免撐破版面；About 大題號用固定 px（手機 80、桌機 128；13 實作為固定值，2026-12-15 文件更正）。
- 包住文字的東西尺寸跟著文字走：按鈕、標籤的內距用 em，不寫死寬高。
- 邊框、格線、版面邊界、圖示視覺尺寸用 px；行高用 4 的倍數 px 或不加單位。
- 手機全螢幕高度用 `dvh`，不用 `vh`。例外：Hero 用 `svh`（外框 `full-screen="small"`），頁首捲動時網址列收起不會讓 Hero 長高、About 跟著移動（09，2026-12-09 批准；iPhone 實機比較後可改回 `dvh`）。

### 6. 版面與文字

- 全域 `box-sizing: border-box`。
- 容器不設固定高度或最小高度，由內容撐開。例外：段落外框的 `full-screen`（`min-height: 100dvh`，目前用在 Contact；`full-screen="small"` 為 `100svh`，用在 Hero）。例外：About 兩欄左欄 `.about-section__aside` `block-size: 100dvh`（眉標、導言、大題號整塊黏住、一起離開，避免分開黏住時在 About 頭尾重疊；13，2026-12-15 批准）。例外：作品浮層問句 `.project-sheet__question` `min-height` 為問句行高 ×2（固定兩行高，問句只有一行時筆刷不會蓋到導言；21，2026-12-21 批准）。例外：找不到頁面 `.not-found-page__main` `min-block-size: 100svh`（內容少，不設時方格紙只鋪到內容為止；段落外框只給首頁五段用；23 E3，2026-12-24 批准）。
- 中文自然折行；英文在單字間折行；只有超長網址才在字元間斷行（`overflow-wrap: anywhere`）；不出現水平捲軸。
- 隱藏但要保留版位時用 `visibility: hidden`；避免內容多寡改變外框造成畫面跳動。

### 7. 響應式

- Mobile-first，用 `min-width` 往上加；斷點與功能查詢（hover、pointer、reduced-motion）只能用 mixin。
- hover 效果包在 `(hover: hover)` 裡，避免手機點一下後卡在 hover 狀態。

### 8. 動畫

- 只動 `transform` 與 `opacity`；例外是作品浮層開關的 `clip-path`（15），筆刷的 `stroke-dashoffset` 與遮罩，Contact 聯絡資訊錯開推的顏色過渡（11）與找不到頁面「回到首頁 →」的顏色過渡（23），以及履歷下載入口、Scroll Cue、導覽列與手機選單移開時的顏色過渡（見白名單「移開時變回原色」），導覽列深色反轉的顏色過渡（12）。
- 同一個屬性只由一方控制：GSAP 在動的屬性，CSS 不寫 `transition`。
- 每個動畫都有 reduced-motion 版本；`will-change` 只在動畫進行中加上。

### 9. 無障礙與內容安全

- 不能只寫 `outline: none`，要換成自己的 `:focus-visible` 樣式；hover 樣式同時套用到 `:focus-visible`。例外見〈共用狀態規則〉的焦點框一項（平滑捲動的目的地、對話框打開時先聚焦的標題）。
- 裝飾性圖示 `aria-hidden="true"`；`(forced-colors: active)` 時自訂控制項改回原生外觀。
- 資料一律用 Vue 文字插值顯示，不用 `v-html`。

### 10. 檔案結構

- 元件樣式寫在各自的 `<style scoped>`；`:deep()` 只在必要時使用。
- 全站樣式集中在 `src/styles/`：`_tokens.scss`、`_breakpoints.scss`、`_reset.scss`、`_typography.scss`、`main.scss`；斷點 mixin 由 Vite 的 `additionalData` 自動注入元件樣式。

### 11. 用工具守規則：Stylelint

Stylelint 在存檔時逐行檢查 CSS，違規處直接在 VS Code 標紅。檢查項目：禁止 `!important`、禁止 ID 選擇器、巢狀最多 3 層、Token 檔以外禁止色碼、BEM 命名格式、`:global(…)` 括號後面不得再接選擇器（`selector-disallowed-list`）。margin 不得為負值（`declaration-property-value-disallowed-list`；只有 `src/sections/HeroSection.vue`、`src/sections/ContactSection.vue` 例外，見白名單「大標左緣對齊」，09、11）。

Vue scoped 樣式的 `:global(…)`：整串選擇器都要包在括號內，例如 `:global(.has-js .x)`。寫成 `:global(.has-js) .x`，或在 `:global(.has-js) { … }` 裡面再巢狀規則，Vue 編譯時都會丟掉後半段、只剩 `.has-js`（02 的舊問題，08 修正）。前者由 Stylelint 擋下；後者 Stylelint 看不到（SCSS 展開前是兩條規則），由 `tests/style-rules.test.js` 檢查（隨 `npm run test` 執行）。GitHub Actions 部署前先跑一次，不合規則就不部署。設定檔為專案根目錄的 `.stylelintrc.json`。
