# 工作單 13：about

<!-- 規則見 CLAUDE.md〈分工〉一節。狀態欄只能由主 Agent 在使用者明確批准後填寫。 -->

狀態：☑️ 已完成（2026-12-15）（✅ 已批准：Irene，2026-12-14）

## 決定總表（Grill 17 題＋追加 2 題，2026-12-14）

| # | 題目 | 決定 |
| --- | --- | --- |
| 1 | 內文 | `src/data/about.js`＋`tests/about.test.js`；答案為段落陣列；內文用使用者提供的正式版（見〈批准範圍 1.〉） |
| 2 | snap | 不 snap（A）；CSS sticky，GSAP 只讀捲動進度（不用 ScrollTrigger pin） |
| 3 | 桌機「一題的位置」 | 實際頁面比較 `?pos=p1｜p2｜p3`，預設 p3 |
| 4 | 點題目與 hover | 排隊中的題目點了平滑捲到該題、焦點不動；hover 照 Figma（H1）：題目 30% → 60%、左側滑出紅橘 → 並把標籤與題目往右推；鍵盤聚焦同 hover、外框透明；按下用 `usePressHold` |
| 追加 4 | 桌機版面 V1／V2（2026-12-15） | 兩種都做，在頁面比較（B）：`?layout=v1｜v2`，預設 v1。V1＝目前（照 Figma：右欄黏住、讀過的收合）；V2＝左欄黏住、右欄三題全部展開跟著捲動，逐行漸變、筆刷、停點、焦點題都用不釘住版（閱讀區）的規則 |
| 追加 5 | hover 箭頭位置（2026-12-15） | → 改在題目文字右側（間距 12），從左 8px 淡入滑到原位；標籤與題目不動（取代第 4 題 H1 的「左側滑出、推題目」） |
| 追加 6 | 桌機選定 V2（2026-12-15） | 使用者在實際頁面比較後選 V2；V1 與 `pos`、`brush`、`fit` 參數在階段二移除 |
| 追加 7 | V2 左欄（2026-12-15） | 眉標＋導言＋大題號包成一整塊 `.about-section__aside`，`position: sticky`、`inset-block-start: 0`、`block-size: 100dvh`，上下分開（大題號在底部、底部空白 110）；整塊一起黏、一起離開（E1 擴大到此處，使用者批准） |
| 追加 8 | V2 與手機的題目（2026-12-15） | 不是按鈕、沒有 hover、不能點（A），手機（一欄）比照（使用者 2026-12-15 決定）；只剩 V1 是按鈕，階段二移除 V1 後，第 4 題、追加 1、追加 5 的按鈕、hover、`usePressHold`、E3 一併移除 |
| 追加 9 | 停點 n1（2026-12-15） | 「題目中心」指整題（標籤到結尾標籤，`article`）的中心對準畫面 47.5% |
| 追加 10 | 手機驗證（2026-12-15） | 手機的 `mbrush`、`mpos` 由使用者在桌機 V2 上選定後共用；第 17 題實機測試 A、B、C 整批移交 14，13 驗收標為未驗證並寫入待辦、開發規劃 |
| 追加 11 | 比較結果：筆刷與停點（2026-12-15） | V2 與手機共用：筆刷 m1（題目從 60% 線移到 35% 線之間畫滿）、停點 n1（整題中心對準 47.5%）。第 6 題 b2 隨 V1 移除 |
| 追加 12 | SCROLL 目的地改看閱讀區（S3，2026-12-15） | 取代 T2 的「比目前位置低 2px」：焦點題的題目文字頂端已在畫面 60% 線以上（進入或越過閱讀區）→ 下一題的停點；還沒到 → 焦點題的停點。焦點題是 Q3 時照舊 NEXT → Projects。原因：n1 時 Q1 停點剛好在目前位置下方幾 px，第一次按只移動幾 px（使用者實測） |
| 追加 13 | 兩欄條件（2026-12-15） | 只看寬度 ≥900（W900，H2；修改已完成的 01，使用者批准）：條件改名 `aboutColumns`、查詢 `(min-width: 900px)`，mixin `about-pinned` 改為 `about-columns`（主 Agent 已改 `_breakpoints.scss`）。題目字級在寬 900–1200 之間由 48 漸變到 60（clamp，依寬度）。追加 3（900 以上不釘住時的桌機字級）因 900 以上一律兩欄而不再需要 |
| 追加 14 | 沒有 JS、寬 ≥900（2026-12-15） | 兩欄（N1）：兩欄樣式只用 `about-columns` mixin，不加 `.has-js`；沒有 JS 時文字全部 100%、大題號不顯示、每題結尾的連結版 Scroll Cue 照舊（取代第 12 題①「一律一欄」中 ≥900 的部分） |
| 追加 15 | 手機帶狀區圖層與 DOM 順序（2026-12-15） | 帶狀區 `z-index: var(--z-sticky)`（Token 表原本就指定給「About 大數字帶狀區」；z-index 不在禁用清單；使用者 2026-12-15 確認）。DOM 順序為 aside（眉標、導言、大題號）→ 題目；一欄時以 flex `order` 把大題號排到最後；大題號 `aria-hidden`、不可聚焦，不影響 Tab 與閱讀順序（取代〈批准範圍 3.〉「帶狀區放在 About 內容最後」） |
| 追加 16 | 同一種版面裡寬度改變（2026-12-15） | 保持焦點題在畫面上的位置（R2）：寬度改變前持續記下焦點題 `article` 頂端在畫面的位置（px）；同一種版面（兩欄或一欄）內寬度改變、且目前段落是 About 時，版面與切行完成後以 `smoothScroll(…, { instant: true })` 捲回，讓焦點題頂端回到同一個畫面位置（ScrollTrigger refresh 後、SplitText 重切後各再套用一次）。只看寬度改變（高度改變不處理，避免 iPhone 網址列收放時被拉走）；減少動態也照樣處理。兩欄 ↔ 一欄維持 W1。原因：使用者實測一欄時寬 700 → 400 從第 3 題變第 2 題 |
| 追加 17 | 沒有 JS 時跳到題目（2026-12-15） | 每題 `article` 加 `scroll-margin-block-start: var(--section-top)`，連結版 Scroll Cue 跳到 `#about-q2`／`#about-q3` 時題目不被導覽列蓋住（使用者實測關閉 JS 時偏上）；有 JS 時以數字捲動，不受影響。沒有 JS 時導覽列沒有底色、內容會從底下透出，屬 12 既有行為，記入待辦 |
| 追加 18 | 沒有 JS 時跳到題目的高度（2026-12-15） | 兩欄時題目跳到的位置與 Q1 開頭相同（題目標籤離畫面頂端 196px，與右欄上方空白同一個值），讓問句對齊；一欄維持 `--section-top`（使用者要求） |
| 追加 19 | 有 JS 時兩欄的停點（2026-12-15） | 兩欄的停點改為題目 `article` 頂端離畫面頂端 `--about-list-top`（196px），與 Q1 開頭、沒有 JS 時一致（A）；一欄維持 n1 整題置中。畫面高約 715 以上（1440 寬約 660 以上）整題放得下，更矮時結尾標籤在畫面下方 |
| 追加 1 | 目前這一題的元素 | 三題一律是按鈕（A）；目前這一題 `aria-disabled="true"`、點了沒反應、沒有 hover 樣子、游標不變手指（避免焦點掉回頁首） |
| 5 | 大題號 | 跟著捲動方向（D2）：往下換題舊的往上出、新的從下進；往回換題相反。途中又換題直接接到最新那題 |
| 6 | 桌機筆刷 | 實際頁面比較 `?brush=b1｜b2`，預設 b1（跟答案點亮同步） |
| 7 | 手機閱讀區與筆刷 | 照設計註解的規則（見〈批准範圍 3.〉）；筆刷比較 `?mbrush=m1｜m2`，預設 m2（進閱讀區前畫完） |
| 8 | 手機帶狀區 | 照 Figma 由內容撐開（約 146）（K1）；DESIGN 的 80px 由主 Agent 更正 |
| 9 | Scroll Cue 交接 | About 發出 `cue-change`，`HomePage` 傳給 `ScrollCueDock`（S1）；`current === 'about'` 時用 About 的狀態，否則 Hero 狀態（C1）；Dock 淡出不變 |
| 10 | SCROLL 目的地 | 下一個停點（T2）；手機位置比較 `?mpos=n1｜n2`，預設 n2 |
| 11 | 模式切換 | 回到同一題（W1），只在目前段落是 About、只在釘住 ↔ 不釘住互換時；直接跳、不平滑、焦點不動 |
| 追加 2 | 直接跳的做法 | `smoothScroll` 新增 `instant` 選項（I1，修改已完成的 04） |
| 追加 3 | 寬 900 以上、不釘住（例如 1280×700） | 桌機字級＋限制寬度（U1，2026-12-14）：導言 48／60、題目 Question L 40／56（標籤仍在上方）、小標 24／36、答案 18／32 最寬 780px；帶狀區大題號 128（`line-height: 1`）、「/ 03」24、間距 10；間距沿用不釘住版。主 Agent 量測時發現：原本不釘住版一律用手機字級，與 DESIGN「900 以上用桌機字級」不符 |
| 12 | 沒有 JS | ①一律不釘住的排法、全部 100% ②手機帶狀區不顯示（待辦：網站完成後再處理）③三條筆刷都畫滿（元件現狀）④連結版 Scroll Cue 放在每題結尾右側，題目 `id` 為 `about-q1`～`about-q3` |
| 13 | 減少動態 | 答案一律 100%、不點亮不退回；照樣釘住、依捲動換題；展開、大題號、hover 推移瞬間；點擊直接跳；筆刷照樣跟著捲動畫；手機只留焦點題的筆刷（R2） |
| 14 | 段距 | 答案兩段之間 16px（`1rem`），桌機、手機相同（G2） |
| 15 | 桌機不同高度 | 實際頁面比較 `?fit=none｜space｜font`，預設 space |
| 16 | Figma 不一致 | 12 項照 DESIGN（見〈Figma〉），Figma 待修正由主 Agent 記入待辦 |
| 17 | 實機測試 | A（13 本身）＋B（12 延後）＋C（08、05 留下）全部（X1）；05 的 Token 微調另外批准 |
| — | 螢幕閱讀器 | 延到網站完成後；本次不新增草稿名稱（題目按鈕念畫面文字；SplitText 用 `aria: 'auto'`；連結版 Scroll Cue 用 06 既有說明） |

提案 P1（整體方案）、E1～E3（禁用 CSS 例外）、I1（修改 `smoothScroll`）、風險「高」使用者於 2026-12-14 批准。

## 批准範圍

本工作單分兩階段：**階段一**實作＋比較用的網址參數；使用者在實際頁面選定後，**階段二**移除參數與沒選上的做法，主 Agent 把結果寫入本工作單〈比較結果與追加決定〉。

### 1. `src/data/about.js`（新增）

檔頭中文註解（用途、欄位、只放資料不放函式）。匯出：

- `aboutIntro`：`['先問，', '再動手。']`（兩行，元件以 `<br>` 接起來）。
- `aboutQuestions`：三筆，欄位 `id`、`label`、`question`、`lead`、`answer`（字串陣列，每個元素一段）、`tag`：

| id | label | question | lead | tag |
| --- | --- | --- | --- | --- |
| `about-q1` | `Q · WHY` | 為什麼要為什麼？ | 沒有目的的執行，只是在製造更高級的混亂。 | `ESSENCE 本質` |
| `about-q2` | `Q · WHAT` | 需求長什麼樣子？ | 不是兩點一線，而是多面向的立體拼圖。 | `DEPTH 底蘊` |
| `about-q3` | `Q · HOW` | 我渴望建構的是？ | 一條能真正抵達終點、又留有彈性的最小路徑。 | `VALUE 價值` |

answer（照抄，不改標點）：

- Q1：
  1. `對我來說，每個行為背後都有一個最終目的地，因此，行為其實只是「過程」，並不是結果。當我們試圖透過過程去猜測結果時，每個人想像的終點就會不同，那麼討論就會失焦。`
  2. `所以面對任何任務，我不急著動手執行，而是先問為什麼；不用想像來決定方向。`
- Q2：
  1. `如果只看起點到終點，需求很容易被當作一條直線。但在真實情境中，如果想把商品從倉庫送給消費者，不能只看距離，還得看怎麼包裝、交給誰、什麼時候送、在哪裡交接、現場有哪些限制等等。`
  2. `因此我習慣先拉開視角，把人、事、時、地、物這些面向攤開來，先看見完整的立體輪廓，才不會誤判。`
- Q3：
  1. `我不追求將所有細節一次到位，而是先篩選出讓這件事成立的「最小路徑」。就像蓋房子前需要先立穩主結構，因為一切的關鍵在於必須成形！`
  2. `我認為，只要核心路徑被走通，之後就能包容各種變動性，能隨時調整方向也往外串連延展，長出最適合當下的形狀。`

### 2. `src/utils/aboutProgress.js`（新增，純函式，不碰瀏覽器）

檔頭中文註解：只給 About 用的計算；每個函式附中文說明。至少提供：

- `pinnedState(progress)`：`progress`（About 釘住區 0～1，超出範圍先夾住）→ `{ index, t }`；三等分，`index = min(2, floor(progress × 3))`，`t = progress × 3 − index`。
- `lineOpacity(i, count, t)`：釘住版第 `i` 行（0 起算，共 `count` 行）的透明度。點亮進度 `light = clamp(t ÷ (1/3))`、退回進度 `dim = clamp((t − 0.75) ÷ 0.25)`；`0.3 + 0.7 × clamp(light × count − i) − 0.7 × clamp(dim × count − i)`（每行在自己的那一小段內連續變化）。
- `readingOpacity(ratio)`：不釘住版，行的中心在畫面高度的比例 → 透明度。`0.35～0.60` 為 1；`0.15～0.35` 與 `0.60～0.80` 線性漸變到 0.3；其他 0.3。
- `brushPinned(t, mode)`：`b1` ＝ `clamp(t ÷ (1/3))`；`b2` ＝ `clamp(t ÷ (1/6))`。
- `brushReading(titleTopRatio, mode)`：題目頂端在畫面高度的比例 → 0～1。`m2`：0.80 → 0.60 之間由 0 到 1；`m1`：0.60 → 0.35 之間由 0 到 1。
- `stopFraction(pos)`：題內位置：`p1` 0、`p2` 1/3、`p3` (1/3 + 3/4) ÷ 2。
- `nextStop(stops, current, tolerance = 2)`：回傳第一個 `> current + tolerance` 的停點；沒有時回傳 `null`。

常數（0.35、0.60、0.15、0.80、0.3、1/3、0.75）集中寫在檔案上方並附註解。

### 3. `src/sections/AboutSection.vue`（新增）

檔頭中文註解：用途、兩種模式、主要責任、限制（只在瀏覽器碰 DOM／GSAP、不寫 `scrollTo`、禁用 CSS 例外 E1～E3 的位置）。

**結構**

- 最外層 `<SectionShell id="about">`，`--grid-paper-opacity: 0.5`。emits：`cue-change`（`{ kind, to }`）。
- 內容：`SectionEyebrow number="01" name="ABOUT & THINKING"`；導言標題 `<h2>`（Title：桌機 48／60、手機 32／44，Bold，`--color-ink-950`，兩行 `<br>`）；大題號；題目列表（三個 `<article :id>`）；手機帶狀區；沒有 JS 時的連結版 Scroll Cue。
- 每題：
    - 標頭：`<h3>` 內一個 `<button type="button">`，按鈕內依序：紅橘 →（Tabler arrow-right，`aria-hidden`，hover 用）、題目標籤（Mono Bold 14／20、`--tracking-md`）、題目文字（以 `HighlighterBrush shape="about"` 包住）。
    - 答案區：小標（`<p>`）、答案段落（每段一個 `<p>`，段距 16px）、結尾標籤（Mono Bold 12／16、框 1px `--color-ink-950`、內距 `0.5em 1.1667em`、`inline-flex`）。
    - 目前這一題的按鈕：`aria-disabled="true"`，點擊不動作，不套 hover／聚焦／按下的樣子，`cursor: default`。
- 題目文字色 `--color-ink-950`；標籤：目前這一題 `--color-purple-800`、其他 `--color-purple-300`；小標 `--color-ink-950`；答案 `--color-purple-900`；結尾標籤 `--color-ink-950`。

**SplitText**

- `onMounted` 後、`document.fonts.ready` 之後，對每題的小標與每段答案 `SplitText.create(el, { type: 'lines', aria: 'auto', autoSplit: true, onSplit })`；寬度改變時由 `autoSplit` 重切，`onSplit` 內重新收集行並重算透明度與停點。
- 「行」的順序（每題）：小標各行 → 答案第 1 段各行 → 第 2 段各行 → 結尾標籤（當作最後一行）。
- 拆除時 `revert()`。

**模式：`useMotion(['aboutPinned', 'reducedMotion'], …)`**

模式切換、減少動態切換都重建；重建前記下焦點題（見 W1）。

*釘住版（`aboutPinned`，有 JS）*

- 版面（只在 `:global(.has-js …)`＋`@include about-pinned`）：
    - 內層 `.about-section__track` `block-size: 300dvh`；`.about-section__stage` `position: sticky`、`inset-block-start: 0`、`block-size: 100dvh`、`overflow: visible`（E1；白名單「黏住的區塊」About 釘住版）。
    - stage 為 Grid：`grid-template-columns: minmax(0, 432fr) minmax(0, 816fr)`、`column-gap: 64px`、`padding-inline: var(--gutter)`。左欄：眉標（`padding-block-start: var(--section-top)`）、導言標題（眉標下方 40px）、大題號貼齊 stage 底部（底部空白見 `fit`）。右欄：題目列表從上方開始（上方位置見 `fit`）。
- 題目狀態：
    - 目前這一題（展開）：標籤在上、題目 Question XL 60／72；標籤 → 題目 10、題目 → 小標 32、小標 → 答案 20、答案 → 結尾標籤 68；小標 Lead 24／36；答案 Body L 18／32、`max-inline-size: 780px`。
    - 其他題（收合）：標籤與題目同一列、基線對齊、間距 20；題目 Question L 40／56，題目文字 `opacity: 0.3`；答案區收合。
    - 題與題之間 40；目前這一題的結尾標籤下方再加 46（合計 86，照 Figma）。
    - 答案區展開／收合：`display: grid`，`grid-template-rows: 0fr ↔ 1fr`、內層 `overflow: hidden`、`min-block-size: 0`；過渡 `grid-template-rows var(--duration-slower) var(--ease-standard)`（E2）。
- 捲動：`ScrollTrigger.create({ trigger: track, start: 'top top', end: 'bottom bottom', onUpdate })` 讀 `progress`，進入前（progress 0）為 Q1。`pinnedState` → 焦點題 `index` 與 `t`。
    - 焦點題改變：換展開的題目、大題號（D2）、筆刷狀態、發出 `cue-change`。
    - 每次更新：焦點題的行透明度 `lineOpacity`（直接寫 `style.opacity`）；題目與標籤 100%。
    - 筆刷：焦點題 `setProgress(brushPinned(t, 比較參數 brush))`；焦點題之前的題 `setProgress(1)`；之後的 `setProgress(0)`（收合的題目 30%，筆刷跟著變淡）。
- 停點：`track` 在整頁的頂端 `T`、可捲距離 `D = track 高 − 畫面高`；第 i 題 `T + D × (i + stopFraction(pos)) ÷ 3`。

*不釘住版（其他，有 JS）*

- 版面：一欄，`padding-inline: var(--gutter)`、`padding-block-start: var(--section-top)`；眉標 → 導言 32；導言 → Q1、題與題之間 64。
- 題目：標籤在上；標籤、題目、小標、答案、結尾標籤之間 12（答案 → 結尾標籤 40，照註解）；題目 24／32 Bold；小標 Lead 手機 18／28；答案 16／28。三題都展開。
- 捲動（捲動與大小改變時合併到下一個畫面）：
    - 每一「行」（標籤、題目、小標各行、答案各行、結尾標籤）以中心在畫面高度（`window.innerHeight`）的比例算 `readingOpacity`。導言與眉標不漸變。
    - 焦點題：中心已高於畫面 60% 的最後一題；都沒有時為 Q1。改變時：大題號（D2）、發出 `cue-change`。
    - 筆刷：每題 `setProgress(brushReading(題目頂端比例, 比較參數 mbrush))`。
- 停點：第 i 題的捲動位置：`n2` 題目頂端對準畫面 35%（`題目頂端在整頁的位置 − 0.35 × 畫面高`）；`n1` 題目中心對準 47.5%。
- 手機帶狀區（只在不釘住版、有 JS）：放在 About 內容最後；`position: sticky`、`inset-block-end: 0`（白名單「About 手機大數字帶狀區」）；`class="grid-paper"`、`--grid-paper-opacity: 0.5`；`padding-block: 24px 16px`、`padding-inline: var(--gutter)`；左邊大題號，右側留空（固定的 Scroll Cue 疊在上面）。捲動與大小改變時，以 `gridOffset(帶狀區頂端在整頁的位置, --grid-size, --grid-origin)` 寫入 `--grid-paper-offset`（白名單「整頁格線連續」）。

*不釘住版、寬 900 以上（追加 3，U1）*

- `@include mq(nav)` 且不是釘住版（含沒有 JS）：導言 `3rem`／60px；題目 `2.5rem`、行高 1.4；小標 `1.5rem`／36px；答案 `1.125rem`／32px、`max-inline-size: 780px`；帶狀區數字 128px、`line-height: 1`，「/ 03」`1.5rem`，間距 10px。
- 寫在釘住版樣式之前，讓釘住版照樣覆蓋。

*桌機 V2（追加 4，`layout=v2`，只在 `aboutPinned` 條件下）*

- 不建立 track 300dvh、不黏住 stage、答案不收合：track、stage 的高度與 sticky 只在 v1 套用。
- stage 照樣兩欄（`432fr／816fr`、`column-gap: 64px`）。左欄的眉標＋導言（`.about-section__side`）`position: sticky`、`inset-block-start: 0`、`align-self: start`；大題號（band）`position: sticky`、`inset-block-end: 0`、`align-self: end`、底部空白 110px（兩者都是 Grid 子元素，在左欄同一格，跟著 About 範圍黏住；不設固定高度）。白名單「黏住的區塊：About 釘住版」。
- 右欄題目列表：上方 196px；三題都展開；題目一律 Question XL 60／72、標籤在上；間距照 Figma 焦點題（10、32、20、68）；題與題之間先用 160px（比較時再調）。
- 捲動邏輯與不釘住版相同（`updateReading`）：每行依閱讀區透明度（含標籤、題目）、焦點題（中心高於 60% 的最後一題）、筆刷 `brushReading`（`mbrush`）、停點（`mpos`）、Scroll Cue（T2）。帶狀區格線不寫（V2 的大題號沒有格線背景）。
- 模式切換（W1）：v2 ↔ 不釘住版同樣在條件改變時回到同一題。

*hover 箭頭（追加 5）*

- → 移到題目文字右側（V1 收合列也是題目右側），間距 12px，與題目第一行垂直置中；平常 `opacity: 0`、`translateX(-8px)`，強調時 1、0（E3：只動箭頭）。標籤與題目不再推移，拿掉 `--about-push` 相關樣式。
- 題目文字的 opacity（V1 收合題 30% → 60%）不能套到箭頭上：箭頭不放在題目文字那一層裡。

*減少動態（兩種模式都適用）*

- 行透明度一律 1（不呼叫 `lineOpacity`／`readingOpacity`）；收合題目照樣 30%。
- 大題號瞬間換、答案展開瞬間（時間 Token 為 0）、hover 推移瞬間。
- 筆刷照樣依捲動 `setProgress`；不釘住版只有焦點題有筆刷，其他題 `hide()`（R2）。

**大題號（D2）**

- 數字「0N」：桌機 Mono ExtraBold 128、`line-height: 1`；手機 80、`line-height: 104px`；字距 `-0.04em`；`--color-ink-950`。「/ 03」：Mono Medium，桌機 24、手機 16，`--color-purple-800`；與數字基線對齊，間距桌機 10、手機 6。
- 數字放在 `overflow: hidden` 的格子裡，兩個數字疊在同一格；換題時 GSAP 動 `yPercent`（往下換題：舊 0 → −100、新 100 → 0；往回相反），`duration('slow')`、`ease('standard')`；途中又換題 `overwrite` 接到最新那題。
- 白名單「GSAP 動畫：大數字切換」。

**點題目與 hover（第 4 題、追加 1、E3）**

- 點擊（不是目前這一題）：`smoothScroll(該題停點)`，不傳 `focusTo`。
- hover（`@include hover`）、`:focus-visible`、`is-pressed`：題目文字 `opacity: 0.6`；→ 由 `opacity: 0`、`translateX(-8px)` 變成 1、0；標籤與題目 `translateX(→ 寬度＋間距 12px)`。`transform`、`opacity` 雙向過渡 `var(--duration-base) var(--ease-standard)`（E3）。外框 `outline: 2px solid transparent`。
- → 不佔版面寬度：與標籤疊在同一格（Grid `grid-area: 1 / 1`），不用定位。
- 按下：每題按鈕各呼叫一次 `usePressHold()`，`onMounted` `attach`、卸載時清除，class 綁 `is-pressed`、`is-press-releasing`。
- 手機同樣是按鈕，點擊行為相同；hover 只在 `(hover: hover)`。

**Scroll Cue 狀態（S1、T2）**

- 停點陣列 `stops`（三題）在模式建立、重切行、大小改變時重算。
- 焦點題是 Q3：`{ kind: 'next', to: 'projects' }`；否則 `{ kind: 'scroll', to: nextStop(stops, 目前捲動位置) }`（`null` 時用下一題的停點）。
- 捲動、換題、重算時比對，**內容改變才**發出 `cue-change`；`to` 取整數。

**模式切換回到同一題（W1、I1）**

- 重建前記下焦點題 `index`；重建完成、版面與停點算好後，若「之前有模式且與現在不同」且 `useActiveSectionStore().current === 'about'`，呼叫 `smoothScroll(新模式中該題的停點, { instant: true })`。
- 第一次建立、只有減少動態改變時不跳。

**沒有 JS（第 12 題）**

- 釘住版樣式、帶狀區、行透明度都只在 `.has-js` 下生效；沒有 JS 時一律是不釘住的排法、全部 100%。
- 每題結尾右側放連結版 `<ScrollCue kind="scroll" href="#about-q2">`（Q1）、`#about-q3`（Q2）、`<ScrollCue kind="next" href="#projects">`（Q3）；有 JS 時隱藏（寫法同 `HeroSection` 的 `:global(.has-js …)`）。

**筆刷位置**

- 只用 `--brush-x`、`--brush-y`、`--brush-width`（em，跟著題目字級）：Figma 桌機題目 60px 的筆刷外框約在 x −0.433em、y +0.067em、寬 10.33em；手機 24px 約 x −0.433em、y −0.35em、寬 10.33em。實作時在瀏覽器對照 Figma 截圖微調，數值寫進回報。

### 4. `src/composables/smoothScroll.js`（修改已完成的 04，I1）

- `smoothScroll(target, { container, offset, focusTo, instant = false })`：`instant` 為 `true` 時走跟減少動態相同的分支（停掉進行中的那一趟、直接跳、有 `focusTo` 時移焦點、回傳 `'arrived'`）。其他行為不變。
- 檔頭與函式註解補上 `instant`：只用在非點擊造成的捲動（模式切換、直接打開網址），點擊一律平滑。
- `tests/smooth-scroll.test.js` 加測試：`instant` 不是布林時的處理（照現有參數檢查的風格）；若現有測試結構無法在 node 測到分支，寫在回報。

### 5. `src/pages/HomePage.vue`（修改）

- About 改用 `<AboutSection @cue-change="onAboutCue" />`，移除 About 的占位；檔頭註解同步。
- `aboutCue`（ref，預設 `{ kind: 'scroll', to: 'about' }`）；傳給 Dock：`current === 'about'` 時 `aboutCue`，否則 `{ kind: 'scroll', to: 'about' }`（讀 `useActiveSectionStore`）。
- **比較參數（階段一，只在 `import.meta.env.DEV`）**：setup 時讀 `useRoute().query` 一次，以 `provide('aboutCompare', reactive 物件)` 給 About；About `inject('aboutCompare', 預設值)`，正式建置一律用預設值。

| 參數 | 值（第一個為預設） | 作用 |
| --- | --- | --- |
| `pos` | p3／p1／p2 | 桌機停點（第 3 題） |
| `brush` | b1／b2 | 桌機筆刷（第 6 題） |
| `mbrush` | m2／m1 | 手機筆刷（第 7 題） |
| `mpos` | n2／n1 | 手機停點（第 10 題） |
| `fit` | space／none／font | 桌機高度不足時（第 15 題，見下） |
| `layout` | v1／v2 | 桌機版面（追加 4，見下）；v2 時 `pos`、`brush`、`fit` 不作用，改用 `mpos`、`mbrush` |

**`fit`（只影響釘住版，以元件變數寫在 stage 上）**

| 值 | 右欄上方 | 間距（標籤→題目、題目→小標、小標→答案、答案→結尾標籤、結尾標籤下方追加、題與題） | 左欄底部空白 | 題目字級 |
| --- | --- | --- | --- | --- |
| none | 196（照 Figma） | 10、32、20、68、46、40 | 110 | 60／40 |
| space | 高 ≥900：同 none；720 → 900 之間依畫面高度線性；720 時：112、8、16、12、40、16、24 | 同左 | 900：110；720：40 | 60／40 |
| font | 同 space | 同 space | 同 space | 高 ≥900：60／40；720 時：48／32（行高比例不變） |

線性寫法：`clamp(最小, calc(最小 + (最大 − 最小) × (100dvh − 720px) ÷ 180), 最大)`（單純依高度縮放，不屬補位置）。

## 不修改的範圍

- `ScrollCue`、`ScrollCueDock`（06）、`useMotion`（01）、`HighlighterBrush`（02）、`SectionShell`、`SectionEyebrow`、`.grid-paper`（05）、段落偵測（07）、`usePressHold`、其他段落元件、`src/styles/`（Token 由主 Agent 改）。
- 不新增 Token、不新增共用 composable。
- 不處理螢幕閱讀器念法。
- 不做 snap、不用 ScrollTrigger pin。
- 沒有 JS 時的手機帶狀區（待辦）。

## 可修改的檔案

- `src/sections/AboutSection.vue`（新增）
- `src/data/about.js`（新增）
- `src/utils/aboutProgress.js`（新增）
- `tests/about.test.js`（新增：三筆、欄位不為空、`answer` 為非空字串陣列、`id` 不重複且為 `about-q1`～`q3`）
- `tests/about-progress.test.js`（新增：換題邊界、點亮與退回、閱讀區邊界、筆刷兩種模式、停點、`nextStop`）
- `src/composables/smoothScroll.js`、`tests/smooth-scroll.test.js`
- `src/pages/HomePage.vue`

## 分支

- 任務分支：`13-about`（從 QF 建立）

## 風險

- 高（任務驗收、整合驗收用 Opus；使用者 2026-12-14 批准）

## 使用的既有共用程式

- `useMotion`（`useMotion`、`isMatched`、`duration`、`ease`；SplitText、ScrollTrigger 由它註冊，本段只 import 取得）
- `smoothScroll`（含新增的 `instant`）
- `usePressHold`
- `HighlighterBrush`（`setProgress`、`hide`）
- `SectionShell`、`SectionEyebrow`、`.grid-paper`、`gridOffset`
- `ScrollCue`（連結模式）、`ScrollCueDock`（傳參數）
- `useActiveSectionStore`（`HomePage` 讀 `current`；About 只在模式切換時讀）
- `sections.js`

## 專屬寫法（共用工作單才填）

- 無

## 禁用 CSS 例外（2026-12-14 批准）

| # | 位置 | 內容 |
| --- | --- | --- |
| E1 | `AboutSection.vue` 釘住版（有 JS 且 `about-pinned`） | `.about-section__track` `block-size: 300dvh`、`.about-section__stage` `block-size: 100dvh`（容器固定高度的例外）。替代方案：ScrollTrigger pin（第 2 題不採用）、內容撐開（無法控制捲動距離） |
| E1 擴大 | `AboutSection.vue` V2 左欄 `.about-section__aside`（有 JS、`about-pinned`、`layout=v2`） | `block-size: 100dvh`（容器固定高度的例外）；讓眉標、導言、大題號整塊黏住、一起離開，避免分開黏住時在 About 頭尾重疊（追加 7，2026-12-15 批准） |
| E2 | `AboutSection.vue` 釘住版答案區 | `grid-template-rows: 0fr ↔ 1fr` 的 CSS 過渡（`--duration-slower`、`--ease-standard`）。替代：瞬間展開、GSAP 動高度（同樣違規且每格重排） |
| E3 | `AboutSection.vue` 題目按鈕 hover／聚焦／按下 | → 與標籤、題目 `transform: translateX()` 錯開推；`transform`、`opacity` 雙向過渡（`--duration-base`、`--ease-standard`）。替代：動畫 padding 或寬度會重新排版 |

既有白名單：黏住的區塊（About 釘住版、手機帶狀區）、GSAP 動畫（大數字切換）、整頁格線連續（帶狀區）、筆刷疊層。JS 寫入行的 `opacity`、大題號格子的 `overflow: hidden` 不屬於禁用 CSS。實作中發現需要其他例外（例如 `z-index`）時，停止受影響的部分並回報。

## Figma

- 桌機節點：`4:75`（筆刷 `11:242`、眉標 `15:775`、Scroll Cue `73:779`）；註解 `4:126`
- 手機節點：Q1 `102:1102`、Q2 `95:928`、Q3 `95:981`（眉標 `102:1095`、帶狀區 Scroll Cue `102:1142`、`95:961`、Q3 NEXT `95:1010`）
- 與 Figma 不同處以本工作單為準（第 16 題）：字重一律 Bold（題目、導言標題）；手機題目 24／32；桌機小標 24／36；題目標籤一律 `--tracking-md`；大題號字距 `-0.04em`；手機大題號字框對齊 `--gutter`；眉標用 `--section-top`；答案為兩段（Figma 一段）；Q1 小標去掉「因為」。

## 驗收清單

- [ ] `npm run lint:css`、`npm run test`、`npm run build` 通過
- [ ] 桌機 1440×900、1440×720、1440×800；手機 375×812 截圖對照 Figma 與決定總表
- [ ] 釘住版：About 高 3 個畫面；換題邊界在 1/3、2/3；逐行點亮（前 1/3）、退回（最後 1/4）；收合題目 30%；答案展開 0.4s；大題號往下、往回方向正確
- [ ] 不釘住版：閱讀區 35–60% 全黑、上下漸變到 30%；焦點題切換；帶狀區黏在 About 內、格線與頁面對齊
- [ ] 筆刷：跟著捲動畫、往上捲倒帶；讀過的題目維持畫滿
- [ ] 點題目：捲到該題停點、焦點不動；目前這一題按了沒反應、沒有 hover；鍵盤 Tab 可選到排隊題、Enter 有效，到達後焦點仍在原按鈕
- [ ] hover／聚焦／按下：60%＋→ 滑出推題目；外框透明
- [ ] Scroll Cue：Hero 時 SCROLL → About；About Q1、Q2 為 SCROLL → 下一個停點（含進入 Q1 停點之前按會到 Q1）；Q3 為 NEXT → Projects、焦點移到 Projects；碰到 Projects 淡出不變
- [ ] 模式切換：1440 寬時把視窗高度縮到 720 以下（或寬度縮到 1024 以下）→ 回到同一題、不平滑；在其他段落時切換不跳
- [ ] `smoothScroll` 回歸：Hero Scroll Cue、導覽列、手機選單、Career → Contact、BACK TO TOP 平滑捲動照舊
- [ ] `prefers-reduced-motion`：全部 100%、瞬間；手機只留焦點題筆刷
- [ ] 關閉 JS：不釘住排法、三條筆刷畫滿、連結版 Scroll Cue 可跳到下一題與 Projects、沒有帶狀區
- [ ] 建置版（`npm run preview`）主控台無錯誤；SplitText 在建置版正常切行
- [ ] 階段二後 grep 確認沒有殘留比較參數（`aboutCompare`、`fit`、`mpos` 等）
- [ ] 新增或調整的元件、utils 已有中文註解（盤點表由主 Agent 更新）
- [ ] 文件同步檢查：AI 判讀項目（見 CLAUDE.md〈驗證 › 文件同步檢查〉）
- [ ] 「使用的既有共用程式」都有使用，沒有另外寫一份相同功能

## 實機測試（第 17 題，X1；步驟由主 Agent 在驗收前提供編號表格）

- A（13）：iPhone 閱讀區漸變（網址列收起／展開）、帶狀區黏住與格線、轉向重切行、點題目與 SCROLL、筆刷；iPad 轉向回到同一題
- B（12 延後）：iPhone 選單開關、點項目後焦點與捲動、背景鎖捲動、模糊、Logo 與紅點置中；Android 返回鍵；「04 / CONTACT 仍淺色」那一刻
- C（08、05）：Mac Safari／Firefox 滑鼠點開選單再關閉焦點回漢堡；常駐捲軸時選單不跳動、沒有未變暗直條；`--grid-origin`、`--grid-fade-cells`、手機 `--section-top` 微調（改 Token 前另外批准）

## 比較結果與追加決定

> 本節取代〈批准範圍〉中對應的初始值與比較參數；階段二與驗收以本節為準。

| # | 項目 | 決定 |
| --- | --- | --- |
| 比較 | 桌機版面 | V2（追加 6） |
| 比較 | 筆刷 | m1（追加 11；桌機與手機共用） |
| 比較 | 停點 | n1：整題中心對準畫面 47.5%（追加 9、11） |
| 比較 | SCROLL 目的地 | S3（追加 12） |
| 不再適用 | 第 3 題 pos、第 6 題 brush、第 15 題 fit、追加 3 | 隨 V1 移除 |

### 階段二（2026-12-15）

1. 移除 V1 釘住版的全部程式與樣式：track 300dvh、stage sticky 100dvh、答案展開收合（E2）、收合列排法、`ScrollTrigger.create` 釘住進度、`applyPinned`、`pinnedProgress`；`aboutProgress.js` 中只有 V1 用的 `pinnedState`、`lineOpacity`、`brushPinned`、`stopFraction`、`nextStop` 與對應測試。
2. 移除題目按鈕相關：`<button>`／`<component :is>` 切換、`aria-disabled`、→ 圖示、hover／聚焦／按下樣式、`usePressHold`、`onQuestionClick`、`layoutKindRef`／`isButton` 的按鈕用途（E3 不再使用）。題目一律是 `<h3>` 內的一般文字。
3. 移除比較參數：`HomePage.vue` 的 `aboutCompare`（query 讀取、`provide`）、`AboutSection.vue` 的 `inject` 與所有 `compare.*` 分支；寫死 m1、n1、S3、V2。
4. 條件改為 `aboutColumns`（`useMotion.js` 的 `MOTION_QUERIES`、`tests/use-motion.test.js` 的對照；`AboutSection.vue` 改用 `about-columns` mixin）。兩欄＝V2；900 以下＝一欄（手機字級、底部帶狀區）。W1 模式切換回到同一題照舊（兩欄 ↔ 一欄）。
5. 題目字級：一欄 24／32；兩欄 `clamp(3rem, …, 3.75rem)`，寬 900 時 48、1200 以上 60，行高 1.2。追加 3 的 900 以上一欄字級規則移除。
6. 禁用 CSS 例外剩下：E1 擴大（V2 左欄 `.about-section__aside` `100dvh`）。E1（track、stage）、E2、E3 移除。
7. 階段二後 grep 確認沒有殘留：`aboutCompare`、`compare.`、`layout`（比較參數）、`pinned`、`about-pinned`、`aboutPinned`、`usePressHold`、`aria-disabled`、`fit-`、`--about-push`、`about-section__arrow`、`about-section__button`。

## 實作回報（實作 Agent 填寫）

（主 Agent 依實作子 Agent 回報填寫，2026-12-15）

- 修改了什麼：新增 `AboutSection.vue`（寬 ≥900 兩欄：左欄 `.about-section__aside` 整塊黏住；以下一欄＋底部帶狀區 `z-index: var(--z-sticky)`；閱讀區逐行漸變、焦點題與大題號、筆刷 m1、停點 n1、Scroll Cue S3、兩欄 ↔ 一欄回到同一題、沒有 JS 的連結版 Scroll Cue；眉標不斷行）、`about.js`、`aboutProgress.js`（`readingOpacity`、`readingFocus`、`brushReading`、`readingTarget`）與兩個測試檔；`smoothScroll` 加 `instant`（I1）；`useMotion` 條件改 `aboutColumns`（`(min-width: 900px)`）；`HomePage` 接上 About 與 Dock。主 Agent 改 `_breakpoints.scss`（`about-columns`）。階段一的 V1、比較參數、題目按鈕與 hover 已在階段二移除。
- 驗證結果：子 Agent：stylelint 通過、`@vue/compiler-sfc` 編譯 0 錯誤、node 試算 `aboutProgress`。主 Agent（內建瀏覽器，開發模式）：1440×900／720、1280×700、900×800、1440×650、375×812 版面與數值（見〈主 Agent 量測〉）；SCROLL 停點與 S3、模式切換回到同一題（ScrollTrigger refresh 還原問題已修）、V2 左欄頭尾不重疊、手機帶狀區遮擋。未驗證：vitest、build、建置版主控台（待使用者執行）；減少動態、關閉 JS（內建瀏覽器無法模擬，待使用者測）；手機實機（移交 14）。
- 未解決／需主 Agent 確認：畫面高度約低於 540 時，兩欄左欄的導言與大題號可能重疊（未處理）；題目字級的 clamp 以 `100vw` 計算（含捲軸寬度），900／1200 端點可能差 1px 以內。

### 任務驗收（Opus，2026-12-15）

- 結論：有條件通過；程式符合最終決定，無阻擋合併的程式錯誤。
- 已處理：未解決事項寫入待辦；規格書 §4.5、§4.4 用法、DESIGN「About 焦點題」「大題號 clamp」文字更正；01 工作單多餘空行；z-index 與 DOM 順序補為追加 15。
- 記入待辦（不在本次修正）：SplitText 舊行留在 `touched`、`onRefreshJump` 等下一次 refresh 才移除。

### 主 Agent 量測（內建瀏覽器，2026-12-14～15）

| 畫面 | 結果 |
| --- | --- |
| 1440×900 兩欄 | 導言 y180、題目列表 y196、大題號底部；Q2 停點時整題中心 427（目標 428）；About 進場與結尾左欄不重疊；結尾留白 160 |
| 900×800 兩欄 | 題目 48px；眉標一行（右緣 311、右欄起點 368） |
| 1440×650 兩欄 | 題目 60px；導言底 300、大題號頂 412 |
| 375×812 一欄 | 題目 24px；帶狀區 668–812、z-index 20、遮住後方文字；SCROLL 停點正確、Q3 變 NEXT |
| 兩欄 ↔ 一欄 | 1440 Q2 ↔ 375 Q2 雙向回到同一題 |
| SCROLL（S3） | 停在 Q1 停點上方 6px 按一次到 Q2；依序到 Q3 變 NEXT |
| 寬度改變（追加 16） | 一欄 700→400、兩欄 1440→1000，停在第 3 題，題目頂端維持原位（223→223、211→210） |
| 兩欄停點（追加 19） | 1440×900 從 Hero 依序按 SCROLL：Q1、Q2、Q3 題目頂端都在 196，Q3 變 NEXT |
| 建置版 4173 | 主控台無錯誤；切行、SCROLL 正常；壓縮後 CSS 保留 `100dvh` 與 clamp |

## 整合驗收（主 Agent 依驗收 Agent 回報填寫）

- 日期：2026-12-15（驗收 Agent：Opus；`QF` @ `65eb286`）。結論：有條件通過，沒有需要 `13-about-fix` 的程式問題。
- 指令結果：使用者本機 `npm run lint:css` 無錯誤、`npm run test` 15 檔 196 項通過、`npm run build` 成功（4 頁）；驗收 Agent 另跑 stylelint 通過、compiler-sfc 編譯成功、node 試算 `aboutProgress` 正確。vitest、build 不是驗收 Agent 執行。
- 受影響的畫面：`smoothScroll` 的 `instant` 預設 `false`，其他呼叫處（ScrollCue、ChevronCue、SiteNav、ContactSection、開發測試頁）行為不變；`aboutPinned`／`about-pinned` 在 `src`、`tests` 已無殘留；HomePage 與 `ScrollCueDock` 的 Hero 狀態、淡出程式未變動。畫面量測見〈主 Agent 量測〉；使用者 Mac 實測鍵盤、寬但矮、減少動態、關閉 JS 通過；手機實機移交 14。未實測：Scroll Cue 碰到 Projects 淡出（記待辦）。
- 重複實作：六種寫法只出現在各自的共用程式；About 的捲動、條件、時間、筆刷、格線都用共用程式。追加 16 還原期間監聽 `wheel`、`touchstart` 判定不算重複實作（`instant` 不建立一趟捲動，共用的中斷偵測不會作用；用途是結束還原期間），鍵盤與捲軸未涵蓋記待辦。
- 文件：盤點表（AboutSection、aboutProgress 及函式）、版本紀錄 0.0.29 正確。依建議補：規格書 §4.4 `instant` 用途加上追加 16；DESIGN〈01 About〉手機「沒有 JS」寫明；待辦加 2 項。〈使用的既有共用程式〉的 `usePressHold` 在階段二已不使用、About 未直接用 `sections.js`，以階段二為準。
