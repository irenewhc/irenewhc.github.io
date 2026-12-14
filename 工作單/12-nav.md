# 工作單 12：nav

<!-- 規則見 CLAUDE.md〈分工〉一節。狀態欄只能由主 Agent 在使用者明確批准後填寫。 -->

狀態：☑️ 已完成（2026-12-14）（✅ 已批准：Irene，2026-12-14）

## 決定總表（Grill 17 題，2026-12-14）

| # | 題目 | 決定 |
| --- | --- | --- |
| 1 | Logo | 連結 `#hero`；有 JS 時 `smoothScroll` 回 Hero、焦點移到 Hero（B） |
| 2 | 連結與 Logo 的回饋 | hover 字瞬間紅橘、移開以 `--duration-fast` 變回（A）；聚焦顯示 hover 樣子、外框透明；按下用 `usePressHold`；Logo 同規則，hover／聚焦／按下時 Logo 的點變空心圈（線寬 `--nav-logo-ring`，比較後定） |
| 3 | 目前段落 | 新的紅點彈出、字瞬間變粗，舊的瞬間消失（A）；導覽列與選單點擊後立刻標示目的地，`smoothScroll` 回傳後改回實際段落（Y1＋①）；網站完成後改 Y2（待辦） |
| 4 | 頁首底色 | Hero 時桌機、手機都沒有底色（A1）；`isScrolled` 時淡入、回頁首淡出，`--duration-base`（B2） |
| 5 | 底色樣式 | 透明度兩個 Token（淺、深）；模糊 Token；桌機、手機都有 1px 下框線（格線色），桌機的線比較有／沒有 |
| 6 | Mobile Nav 狀態 | 標示「NN /⏎NAME」（`sections.js` 順序＋`navLabel` 大寫）；顯示段落不是 hero 時 Logo 縮短與標示同時出現（S1）；瞬間替換 |
| 7 | 600–899 | 導覽列左右跟著 `--gutter`（P1） |
| 8 | CV 小按鈕 | 桌機、手機都 Mono Bold 12（W1）；手機 CV、漢堡點擊範圍擴大到 44 |
| 9 | 選單內容 | 四個項目（M1）；左上加 Logo，點了回 Hero 並關選單（②）；項目靠上、履歷按鈕貼底、中間最少 24，放不下時選單內捲動（H1） |
| 10 | 選單互動 | hover 只有名稱變色（C1）；紅點打開時就顯示、不彈出；選單 Logo 文字跟打開當下的導覽列相同（G1） |
| 11 | 開關動畫 | O2 淡入淡出／O3 從上滑入／O4 從右滑入，實際頁面比較（含時間 300／400ms） |
| 12 | 點項目後 | 焦點先回漢堡、到達後移到段落（A）；關閉與捲動先後 T1（先關再捲）／T2（同時）實際頁面比較 |
| 13 | 選單深淺 | 與導覽列相反，依打開當下的 `isDark`（D1） |
| 14 | 小尺寸 Resume Button | 標題 Regular 18（R2，修改 03）；白底紅橘對比 3.6:1 先接受，記待辦（K1） |
| 15 | Figma 不一致 | 手機 Logo Mono Bold 12（F1，DESIGN 改）；漢堡與 × 的線條右緣都對齊 `--gutter`（X2） |
| 16 | 結構 | `SiteNav.vue`＋`SiteMenu.vue`（K2）；捲動邏輯只在 `SiteNav`，不新增共用程式（J1） |
| 17 | 白名單 | 「全螢幕層 `position: fixed`」刪除手機選單一項（E1） |
| — | 螢幕閱讀器 | 全部延到網站完成後（使用者 2026-12-14 決定）；本次只放結構上必要的草稿：選單 `label="網站選單"`、漢堡 `aria-label="選單"`、× `aria-label="關閉選單"`，其他只念畫面文字 |

提案 P1（整體方案）、P2（修改 `ResumeButton`）、P3（新 Token）、例外 E1～E6、新提議 1（漢堡與 × 照連結 hover 規則）、新提議 2（選單開著時寬度變 900 以上不處理，記待辦）使用者於 2026-12-14 全部批准。

## 批准範圍

本工作單分兩階段：**階段一**實作＋比較用的網址參數；使用者在實際頁面選定後，**階段二**移除參數與沒選上的做法，主 Agent 把選定值寫入 Token 與本工作單〈比較結果〉。

### 1. `src/components/SiteNav.vue`（新增）

檔頭中文註解：用途、主要責任、限制（只讀 store、捲動邏輯只在這裡、只在瀏覽器碰 document）。

**根元素與疊層**

- 根元素 `<header class="site-nav">`，`display: grid`；以下子元素全部放在同一格（`grid-area: 1 / 1`），以 DOM 順序疊：淺色底 `.site-nav__bg--light`、深色底 `.site-nav__bg--dark`、桌機列 `.site-nav__desktop`、手機列 `.site-nav__mobile`。不使用定位。
- 高度 `block-size: var(--nav-bottom)`。黏住與圖層由 `HomePage` 負責（見 3.）。
- 深色時根元素加 `is-dark` class。**不標 `data-theme`**：選單（淺色時）在它的 DOM 底下，標 dark 會讓選單內的 `ResumeButton` 變白框（待辦 03 的注意事項）。
- 元件變數：`--site-nav-ink`（淺：`--color-ink-950`；深：`--color-white`）、`--site-nav-sub`（淺：`--color-purple-800`；深：`--color-purple-300`）。文字、CV 框、圖示用 `--site-nav-ink`；手機段落標示用 `--site-nav-sub`。

**底色（第 4、5 題）**

- 兩個底色元素都是 `span`（`aria-hidden="true"`），撐滿整格。淺：`background-color: color-mix(in srgb, var(--color-white) calc(var(--nav-bg-opacity-light) * 100%), transparent)`、下框線 `1px solid var(--color-grid)`；深：`--color-ink-950`、`--nav-bg-opacity-dark`、下框線 `var(--color-purple-900)`（不可用 `--color-page-grid`，它是 `_grid-paper.scss` 專屬寫法）。兩者 `backdrop-filter: blur(var(--nav-blur))`（Safari 需要 `-webkit-` 前綴：寫兩行，建置版確認）。
- 顯示：淺＝`isScrolled && !isDark`、深＝`isScrolled && isDark` 時 `opacity: 1`，否則 0；`transition: opacity var(--duration-base) var(--ease-standard)`。
- 比較參數 `dline=0` 時，900 以上不畫下框線；`fade=0` 時兩個底色沒有過渡。

**顯示段落（第 3 題 Y1＋①）**

- `pending`（ref，預設 null）＋編號 `seq`。顯示段落 `shown = pending ?? store.current`。
- `goTo(id)`：`document.getElementById(id)` 找不到就不攔（讓瀏覽器跳轉）；找到時 `pending = id`、`const my = ++seq`，呼叫 `smoothScroll(el, { focusTo: el })`，等結果後 `if (my === seq) pending = null`（`replaced` 時編號已變，不清新的目的地；同一個目的地點兩次，兩個 Promise 同一個結果，只有最後一個清）。
- 段落連結、Logo、CV 以外的點擊不經過 `goTo`。CV 是下載，不攔。

**桌機列（900 以上顯示，以下 `display: none`）**

Figma `4:16`（淺）、`39:695`（深）。

- `padding-inline: var(--gutter)`；內容一列高 40px，放在 80px 的下半部（列 `align-self: end`、`block-size: 40px`；不用定位或補位置計算）。Logo 在左，右側連結群＋CV。
- **Logo**：`<a class="site-nav__logo" href="#hero">`，文字「IRENE  CHENG」（Figma 中間兩個空格，用 `white-space: pre` 保留），Noto Sans TC Black（900）18px、`letter-spacing: 2px`；後接點 8×8（`--color-signal`、圓形），間距 6，垂直置中。
- **連結**：`<nav>` 內四個 `<a href="#about">` 等（`sections.js` 中 `navLabel` 不是 null 的段落，文字用 `navLabel`）。JetBrains Mono Medium 14、行高 18px、`--site-nav-ink`。每個連結後面用 `::after` 預留紅點位置：`display: inline-block`、6×6、圓形、`--color-signal`、`margin-inline-start: 6px`、`vertical-align: middle`、`transform: scale(0)`、沒有 transition。連結之間、最後一個連結與 CV 之間 `gap: 28px`（＋預留 12 ＝ Figma 字到字 40）。
- **目前段落**（`shown === 段落 id` 時加 `is-current`）：`font-weight: 700`；`::after` 為 `transform: scale(1)`，`transition: transform var(--duration-fast) var(--ease-pop)`（例外 E3：只在變成目前段落時有過渡，拿掉 class 時瞬間消失）。`shown === 'hero'` 時都不標示。
- **CV**：`<a class="site-nav__cv" :href="resume.url" :download="resume.downloadName">`，框 `1px solid var(--site-nav-ink)`、內距 `0.6667em 1.3333em`（8／16 ÷ 12）、`gap: 4px`、「CV」JetBrains Mono Bold 12、行高 16px（總高 34）；`<DownloadIcon />` 以 `--download-icon-size: 13px`（下移 2px 由 DownloadIcon 自己處理）。

**手機列（900 以下顯示）**

Figma `79:784`（Hero）、`79:796`（Section）、`79:808`（Contact）。

- `display: flex`、`align-items: center`、`block-size: var(--nav-bottom)`、`padding-inline: var(--gutter)`（第 7 題，600–899 自動 48）。
- **Logo**：`<a href="#hero">`，JetBrains Mono Bold 12、行高 16px、`letter-spacing: var(--tracking-md)`；`shown === 'hero'` 時文字「IRENE CHENG」，否則「IRENE C.」（瞬間替換）；後接點 6×6，間距 4。
- **段落標示**：`shown !== 'hero'` 時顯示，`margin-inline-start: clamp(16px, 15vw, 56px)`；兩行「NN /」`<br>`「NAME」（NN＝`sections.js` 的索引補兩位、NAME＝`navLabel` 大寫）；JetBrains Mono Medium 12、行高 16px、`--tracking-md`、`--site-nav-sub`；瞬間替換。
- Spacer：`flex: 1`。
- **Actions**（`gap: 12px`）：
    - CV：同桌機結構，內距 `0.25em 0.6667em`（3／8 ÷ 12）、「CV」Mono **Bold** 12（第 8 題 W1）、行高 16px（總高 24）、`--download-icon-size: 10px`。
    - 漢堡：`<button type="button" aria-label="選單">`，Tabler menu 圖示（兩條橫線 `M4 8l16 0`、`M4 16l16 0`），`stroke="currentColor"`、線寬 1.8（viewBox 24 單位）、圓頭。顯示比例 22／24（Figma 圖示框 22）。**viewBox 裁到線條外緣**（含線寬與圓頭），讓看得到的線條右緣就是元素右緣，因此右緣對齊 `--gutter`（第 15 題 X2；不用負 margin 或計算式補位置）。
- **點擊範圍**（例外 E5）：手機 Logo、CV、漢堡用 `position: relative` ＋ `::before` 的 `absolute`，以元素中心擴大到至少 44×44；桌機 Logo、連結、CV 同樣處理到高 44。`::before` 不得改變版面高度。

**回饋（第 2 題、E1、E2）**

- 適用：桌機與手機的 Logo、連結、CV、漢堡。
- hover（`@include hover`）、`:focus-visible`、`is-pressed`：文字、CV 框、圖示瞬間 `--color-signal`（`transition: none`）；外框 `outline: 2px solid transparent`（不寫 `outline: none`）。
- 平常狀態：`transition: color var(--duration-fast) var(--ease-standard), border-color var(--duration-fast) var(--ease-standard)`。同一條過渡也處理深淺反轉（E2）。
- `is-press-releasing`：`transition: none`（停留結束時一起瞬間變回）。
- Logo 的點：hover／聚焦／按下時 `background-color: transparent`、`box-shadow: inset 0 0 0 var(--nav-logo-ring) var(--color-signal)`；平常狀態對 `background-color`、`box-shadow` 加 `--duration-fast` 過渡（E1）。
- 按下：每個可點元素各自呼叫一次 `usePressHold()`，在 `onMounted` 以 `attach(el)` 登記、卸載時清除；class 綁 `is-pressed`、`is-press-releasing`。

**選單的開關（第 9～13 題，與 `SiteMenu` 的分工）**

- `menuOpen`（ref）。點漢堡：記下打開當下的 `menuDark = !store.isDark`、`menuShortLogo = shown !== 'hero'`、`menuActive = shown`，再 `menuOpen = true`。
- `SiteMenu` 發出 `select(id)`（點項目或選單 Logo，id 為段落或 `hero`）與 `done`（關閉動畫播完）。
    - `select(id)`：立刻 `pending = id`、`my = ++seq`（同 `goTo`）。
        - T1：等 `done` → `menuOpen = false`（焦點由 `AppDialog` 回到漢堡，第 12 題 A）→ `nextTick` → `smoothScroll(段落, { focusTo: 段落 })` → 結果照 `goTo` 規則清 `pending`。
        - T2：立刻呼叫 `smoothScroll(段落, { focusTo: 段落 })`；`done` 時 `menuOpen = false`。若捲動已到達（`arrived`）而選單還沒關，等關完後再呼叫一次 `smoothScroll(段落, { focusTo: 段落 })`（距離 0、立即到達並聚焦），避免焦點被 `AppDialog` 還給漢堡蓋掉。減少動態時（沒有動畫）照 T1。
    - `done`（× 或 Esc 造成）：`menuOpen = false`。
    - `closed`（`AppDialog` 被瀏覽器強制關閉）：`menuOpen = false`，不播動畫。
- 比較參數 `order`（t1／t2）決定上面走哪一條。

### 2. `src/components/SiteMenu.vue`（新增）

檔頭中文註解：只負責顯示與開關動畫，捲動與目的地由 `SiteNav` 處理。

- props：`open`、`dark`（布林）、`shortLogo`（布林）、`active`（段落 id 或 `hero`）。emits：`select`（id）、`done`、`closed`。
- 根：`<AppDialog class="site-menu grid-paper" label="網站選單" :open :data-theme="dark ? 'dark' : undefined" @close-request="playOut" @closed="emit('closed')">`。
    - `--grid-paper-opacity`：深 0.6、淺 0.5（手機自動 × 0.6）。
    - `inline-size: 100%`、`block-size: 100dvh`、`overflow-y: auto`（`overscroll-behavior` 已由 `AppDialog` 設定）。
    - 不寫 `::backdrop` 顏色（選單不透明、蓋滿畫面）。
- 內容 `.site-menu__inner`：`display: grid`、`grid-template-rows: auto auto minmax(24px, 1fr) auto`、`min-block-size: 100%`、`padding-inline: var(--gutter)`、`padding-block-end: 32px`。
    1. **上方列**：`block-size: var(--nav-bottom)`、`display: flex`、`align-items: center`、`justify-content: space-between`；左：Logo（同 `SiteNav` 手機 Logo，文字依 `shortLogo`），右：×。
        - ×：`<button type="button" aria-label="關閉選單" data-dialog-start tabindex="0">`，Tabler x（`M18 6l-12 12`、`M6 6l12 12`）、線寬 1.8、比例 22／24、viewBox 裁到線條外緣（X2）。`tabindex="0"` 必寫，否則 `AppDialog` 會補 `-1`，× 無法用 Tab 選到。點擊 → `playOut()` 後 `emit('done')`。
    2. **項目**：`<ul>`，`margin-block-start: 40px`（Figma 項目從 96 開始 − 上方列 56）、項目間 `gap: 6px`。每項 `<a href="#id">`，`display: flex`、`align-items: center`、`gap: 12px`、`padding-block: 8px`：編號「01」（Mono Medium 12，深 `--color-purple-300`／淺 `--color-purple-800`）、名稱（`navLabel`，Noto Sans TC Bold 36／44，深 `--color-white`／淺 `--color-ink-950`）、`active === id` 時名稱後面加紅點 10×10（`--color-signal`，靜態、不彈出）。點擊 `preventDefault` → `emit('select', id)` → `playOut()` 後 `emit('done')`。
    3. 伸縮空白（最少 24）。
    4. `<ResumeButton />`（小尺寸撐滿寬；深色時因 `data-theme="dark"` 變白框）。
- **回饋**：Logo、×、項目套用與 `SiteNav` 相同的 hover／聚焦／按下規則（E1、`usePressHold`）；項目只有名稱變色（第 10 題 C1），編號與紅點不變。Logo 的點同樣變空心圈。
- **開關動畫**（E4，GSAP，透過 `useMotion(['reducedMotion'], …)` 與 `duration()`、`ease()`；不直接寫 `matchMedia`）：
    - 打開：`open` 變 true、對話框打開後，依比較參數 `menu`：o2 `opacity 0 → 1`；o3 `yPercent -100 → 0`；o4 `xPercent 100 → 0`。時間 `md` 毫秒（預設 `duration('base')`），曲線 `ease('standard')`；結束後 `clearProps`。
    - `playOut()`：反向播完後 resolve；已在播時不重播。減少動態時瞬間（不建立動畫）。
    - Chrome 強制關閉時沒有動畫（`closed`）。

### 3. `src/pages/HomePage.vue`（修改）

- 根元素改為 `<div class="home-page">`（`display: grid`），子元素 `<SiteNav />` 與原本的 `<main class="home-page__main">` 都放在 `grid-area: 1 / 1`。
- `.site-nav` 的黏住寫在這裡的 `:deep()` 或傳 class：`position: sticky`、`top: 0`、`align-self: start`、`z-index: var(--z-nav)`（白名單「黏住的區塊」：導覽列）。導覽列不佔版面高度，Hero 不被往下推。
- 檔頭註解同步更新。
- **比較參數（階段一，只在 `import.meta.env.DEV`）**：setup 時讀 `useRoute().query` 一次（段落偵測改 `#` 時會去掉 `?…`，換組合要重新輸入網址），以 `provide('navCompare', reactive 物件)` 給 `SiteNav`、`SiteMenu`；兩者 `inject('navCompare', 預設值)`，正式建置時一律用預設值。

| 參數 | 值（第一個為預設） | 作用 |
| --- | --- | --- |
| `ring` | 1.5／1／2 | 寫入 `--nav-logo-ring`（px） |
| `bgl`、`bgd` | 數字（預設不覆寫） | 寫入 `--nav-bg-opacity-light`／`-dark` |
| `blur` | 數字（預設不覆寫） | 寫入 `--nav-blur`（px） |
| `dline` | 1／0 | 桌機下框線 |
| `fade` | 1／0 | 底色淡入淡出／瞬間 |
| `menu` | o2／o3／o4 | 選單動畫 |
| `md` | 數字（預設 `duration('base')`） | 選單動畫時間（ms） |
| `order` | t1／t2 | 點項目後關閉與捲動的順序 |

CSS 參數以根元素行內樣式的自訂屬性寫入（只在有參數時）。

### 4. `src/components/ResumeButton.vue`（修改已完成的 03，P2）

- 小尺寸標題 `font-weight: 500` → `400`；檔頭註解補上「小尺寸標題 Regular（12 第 14 題，2026-12-14）」。大尺寸不變。

## 不修改的範圍

- `useActiveSection`、store、`activeSection.js`（07）；`smoothScroll`（04）；`AppDialog`（08）；`usePressHold`；`ChevronCue`、各段落元件；`src/styles/`（Token 由主 Agent 改）。
- 不新增共用 composable、utils（第 16 題 J1）。
- 不處理螢幕閱讀器念法（只放上方草稿）。
- 選單開著時寬度變成 900 以上：不處理（新提議 2）。

## 可修改的檔案

- `src/components/SiteNav.vue`（新增）
- `src/components/SiteMenu.vue`（新增）
- `src/pages/HomePage.vue`
- `src/components/ResumeButton.vue`

## 分支

- 任務分支：`12-nav`（從 QF 建立）

## 風險

- 一般

## 使用的既有共用程式

- `useActiveSectionStore`（只讀 `current`、`isDark`、`isScrolled`）
- `smoothScroll`
- `AppDialog`
- `usePressHold`
- `useMotion`（`useMotion`、`isMatched`、`duration`、`ease`）
- `DownloadIcon`、`ResumeButton`
- `paths.js` 的 `resume`
- `sections.js`
- `.grid-paper`

## 專屬寫法（共用工作單才填）

- 無

## 禁用 CSS 例外（2026-12-14 批准）

| # | 內容 |
| --- | --- |
| E1 | 擴大白名單「移開時變回原色」：導覽列連結、Logo（文字、點的 `background-color` 與 `box-shadow`）、漢堡、CV（已列）、選單項目名稱、選單 Logo、× |
| E2 | 新增「導覽列深色反轉」：`SiteNav` 文字、CV 框、圖示的 `color`、`border-color` 過渡（與 E1 共用 `--duration-fast` 那一條過渡） |
| E3 | 新增「導覽列紅點彈出」：桌機目前段落紅點（`::after`）CSS `transform: scale(0 → 1)`，只在變成目前段落時過渡（`--duration-fast`、`--ease-pop`） |
| E4 | 擴大白名單「GSAP 動畫」使用位置：手機選單開關（`opacity`、`yPercent`、`xPercent`） |
| E5 | 擴大白名單「擴大點擊範圍」使用位置：導覽列 Logo、連結、CV、漢堡，選單 Logo、× |
| E6 | DESIGN 白名單「全螢幕層 `position: fixed`」刪除「手機全螢幕選單」（主 Agent 改文件） |

黏住使用既有白名單「黏住的區塊」（導覽列）；Grid 疊層、底色元素、紅點預留位置、空心圈 `box-shadow`、`backdrop-filter` 不屬於禁用 CSS。

## Figma

- 桌機節點：淺 `4:16`、深 `39:695`；註解 `4:47` 第 6、7 點
- 手機節點：Mobile Nav `79:820`（`79:784` Hero、`79:796` Section、`79:808` Contact）、Contact 實例 `95:1069`；Mobile Menu `79:875`（深 `79:821`、淺 `79:848`）；Resume Button `79:843`、`79:870`
- 數值見本工作單〈批准範圍〉；Figma 與決定不同處以決定總表為準（Mobile Nav State=Hero 的底色、手機 CV 字重、選單 Logo、選單名稱字重、履歷小字）

## 驗收清單

- [ ] `npm run lint:css`、`npm run test`、`npm run build` 通過
- [ ] 桌機 1440、手機 375、600–899 截圖對照 Figma 與決定總表
- [ ] 桌機：Hero 不標示；各段加粗＋紅點彈出、舊的瞬間消失；點連結立刻標示目的地、途中滾輪停下改回實際段落
- [ ] 手機：Hero 狀態完整 Logo；About 起 Logo 縮短＋「NN /⏎NAME」；Contact 深色
- [ ] 底色：Hero 頂端沒有；離開頁首淡入、回頁首淡出；Contact 反轉
- [ ] 選單：深淺與導覽列相反；Logo 文字與打開當下相同；紅點在目前段落；項目點擊後焦點先回漢堡、到達後在段落；× 與 Esc 關閉；內容放不下時可捲動
- [ ] 選單關閉後履歷按鈕仍可下載；關閉 JS 時導覽列連結可跳轉、CV 可下載
- [ ] 鍵盤操作：Tab 順序、聚焦樣子（hover 樣子、外框透明）；打開選單時焦點在 ×
- [ ] `prefers-reduced-motion`：所有淡入淡出、彈出、滑動、捲動瞬間；按下停留照舊
- [ ] 手機點擊範圍：Logo、CV、漢堡、× 至少 44×44，導覽列高度不變
- [ ] 建置版（`npm run preview`）主控台無錯誤；Safari 模糊效果
- [ ] 階段二後 grep 確認沒有殘留比較參數
- [ ] 新增或調整的元件已有中文註解（盤點表由主 Agent 更新）
- [ ] 文件同步檢查：AI 判讀項目（見 CLAUDE.md〈驗證 › 文件同步檢查〉）
- [ ] 「使用的既有共用程式」都有使用，沒有另外寫一份相同功能

## 比較結果與追加決定（2026-12-14，使用者在實際頁面比較後決定）

> 本節取代〈批准範圍〉中對應的初始值與比較參數；驗收以本節為準。

| # | 項目 | 決定 |
| --- | --- | --- |
| 比較 | Logo 空心圈 | `--nav-logo-ring` 1.5px |
| 比較 | 底色透明度 | 淺、深都是 0.65（`--nav-bg-opacity-light`、`--nav-bg-opacity-dark`；DESIGN 原寫 90%） |
| 比較 | 模糊 | `--nav-blur` 16px |
| 比較 | 下框線 | 桌機、手機**都不要**（取代第 5 題 L2） |
| 比較 | 底色淡入淡出 | 維持 0.3s 淡入淡出 |
| 比較 | 選單動畫 | O2 淡入淡出，`--duration-base`（O3、O4 移除） |
| 比較 | 點項目後的順序 | T1：選單先關完再捲動（T2 移除） |
| 追加 1 | 桌機導覽列位置 | 在 80px（`--nav-bottom`）裡垂直置中，取代 Figma 的「放在下半部 40–80」 |
| 追加 2 | Logo 圓點偏上 | Logo 文字加 `text-box: trim-both cap alphabetic`（桌機、手機、選單 Logo），點對準大寫字母中線；Firefox 等不支援的瀏覽器維持原樣（微微偏上），使用者接受 |
| 追加 3 | 手機段落標示 | 深淺反轉時與其他文字一起 `--duration-fast` 過渡（E2；階段一漏做） |
| 追加 4 | 選單項目編號 | 固定寬 26px＋間距 12，名稱從 62px 開始（照 Figma） |
| 追加 5 | 選單項目名稱行高 | 52px（照 Figma，每項高 68；DESIGN 字級表 Menu 由 36／44 改為 36／52） |
| 追加 6 | 手機 CV 與漢堡間距 | 12 → 16（漢堡圖示裁到線條後，還原 Figma 看起來的距離，點擊範圍也不再重疊） |
| 追加 7 | 選單 `::backdrop` | 透明（瀏覽器預設 10% 黑會在淡入時讓背後頁面暗一下） |
| 追加 8 | 實機測試 | 手機的 iPhone／Android 實機項目延到下一個分支一起測（見〈未驗證〉） |
| 追加 9 | 手機段落標示被底色蓋住（使用者實看發現） | 原因：底色有 `backdrop-filter`，形成堆疊環境，畫在同一格非定位的文字之上（Logo、CV 等因 `position: relative` 沒被蓋）。修正：`.site-nav__desktop`、`.site-nav__mobile` 加 `isolation: isolate`（不是禁用 CSS、不用 z-index）。主 Agent 量測：About、Contact 時段落標示都在最上層 |
| 追加 10 | 段落切換晚一點 | `--active-section-line` 0.35 → 0.25（07 的 Token；導覽列標示、網址 `#段落`、Career 往下標示一起變晚）。07 程式中的預設值與註解記待辦 |
| 追加 11 | 深淺切換時的灰色 | 0.65 的淺、深底色交叉淡入淡出 0.3s 時，疊在深色內容上會閃過一下灰；維持現狀（G1）。07 交代的「反轉瞬間露出白底」以此結案 |
| 追加 12 | 紅點來回彈（07 R1） | 使用者實看 OK，維持同一條線、雙向相同 |
| 追加 13 | 選單目前段落紅點偏上 | 名稱加 `text-box: trim-both ex alphabetic`，項目改為固定高 68（取代上下內距 8），紅點對準小寫字母中線（使用者比較「大寫中線」「小寫中線」截圖後選小寫）；Firefox 等不支援時維持原樣 |
| 追加 14 | 手機「標示 Contact 但導覽列仍淺色」（07） | 開發者工具看 OK，下一個分支實機再確認一次 |
| 追加 15 | Chrome 建置版沒有模糊（使用者在 `npm run preview` 發現） | 建置時 CSS 壓縮把 `backdrop-filter` 與 `-webkit-backdrop-filter` 合併成只剩 `-webkit-`，Chrome 不認。改為只寫不帶前綴的 `backdrop-filter`（Chrome 與 Safari 18 以上支援；舊版 Safari 由建置時依支援範圍自動補前綴）。同 09「壓縮改寫 ms」：只在建置版出現 |

### 主 Agent 量測（內建瀏覽器，2026-12-14，階段一）

- 桌機 1440：Logo x64、文字寬 152（Figma 150）、點間距 6；連結字到字 40；Contact → CV 40；CV 65.4×34；Hero 沒有被往下推。
- 底色：Hero 標記頂端到 80px 時出現（前後 2px 切換）；Contact 頂端到 80px 時轉深色。
- Y1：點 Contact 立刻標示；捲到 Projects 時滾輪打斷，標示改回 Projects、網址 `#projects`；完整捲到時焦點在 Contact 段落。
- 手機 375：Logo 寬 83（Figma 82）、段落標示 x163（Figma 162）、CV 46.4×24、漢堡線條右緣 351（＝375−24）；Logo、CV、漢堡感應區 44。
- 700 寬：左右邊界 48。
- 選單：在 Projects 打開為深色、Contact 打開為淺色；焦點在 ×；滑鼠點 × 關閉後焦點回漢堡（程式 `.click()` 不會讓按鈕取得焦點，測試時要用真的點擊）；點 Contact 後到達、焦點在 Contact 段落；履歷按鈕 y708、高 72、Regular、深色白框。

## 實作回報（實作 Agent 填寫）

> 依實作 Agent（Sonnet）回報由主 Agent 填寫（待辦：範本與 CLAUDE.md 的矛盾）。

- 修改了什麼：新增 `SiteNav.vue`（桌機列、手機列、兩層底色、Y1 目的地與 `smoothScroll`、`usePressHold` 回饋、選單開關與 T1 流程）、`SiteMenu.vue`（`AppDialog`＋方格紙、上方列 Logo 與 ×、四個項目與紅點、`ResumeButton`、GSAP opacity 開關、`::backdrop` 透明）；`HomePage.vue` 改為 Grid 疊層並放入黏住的導覽列；`ResumeButton.vue` 小尺寸標題 Regular。階段一的比較參數（`ring`、`bgl`、`bgd`、`blur`、`dline`、`fade`、`menu`、`md`、`order`）已在階段二移除。
- 驗證結果：實作 Agent：`npx stylelint` 全專案通過、`@vue/compiler-sfc` 編譯四個檔成功、專屬寫法自查 0 筆、比較參數殘留 grep 0 筆。主 Agent：內建瀏覽器量測（見〈比較結果與追加決定〉；階段二另量：桌機列 0–80 置中、Logo 文字裁成 13.2px 大寫高度且與點中心同為 40、無下框線；手機 Logo 文字與點中心同為 28；選單項目 96／170／244／318、每項 68、名稱 x62、CV 與漢堡間距 16、`::backdrop` 透明；800×375 時選單可捲動、項目與履歷按鈕間至少 24）。`npm run lint:css`、`npm run test`、`npm run build`、建置版主控台由使用者在本機執行。
- 未解決／需主 Agent 確認：點擊範圍以 `min(0px, calc((100% − --tap-min) ÷ 2))` 算出擴大距離，主 Agent 判定屬 E5（只放大透明感應區）；`text-box` 加了 `stylelint-disable-next-line property-no-unknown`（Stylelint 實際未報錯，預防用）；手機實機項目延到下一個分支。

## 整合驗收（主 Agent 依驗收 Agent 回報填寫）

- 日期：2026-12-14（`QF`，提交 `3e90891`）；結論：通過
- 指令結果：使用者在 `QF` 執行 `npm run lint:css`、`npm run test`（13 檔 176 項）、`npm run build` 皆通過；`npm run preview` 主控台無錯誤，Chrome、Safari 導覽列都有模糊（建置版 CSS 同時有 `-webkit-backdrop-filter` 與 `backdrop-filter`）。驗收 Agent 另跑 `npx stylelint` 通過。
- 受影響的畫面：讀程式判斷。`HomePage` 改為 Grid 疊層後，`<main>` 沒有新增 overflow、z-index 或定位，Hero、Career、Contact、`ScrollCueDock`（fixed）、`ChevronCue`（sticky）不受影響；`--z-nav` 100 高於 `--z-scroll-cue` 30。`ResumeButton` 只改小尺寸標題字重，Contact 大尺寸、`/dev/resume/`、`/dev/dialog/` 不受影響。`--active-section-line` 0.25 由 `useActiveSection` 讀取，`ChevronCue` 顯示時機跟著變晚（預期），`DevActiveSectionPage` 不受影響。`SiteNav`、`SiteMenu` 與追加 1～15 逐項一致，沒有殘留比較參數。手機實機測試依追加 8 延到下一個分支。
- 重複實作：共用程式檔案以外的 `matchMedia`、`registerPlugin`、`scrollTo`、`BASE_URL`、`IntersectionObserver`、`keydown` 都在既有位置；`SiteNav`、`SiteMenu` 一個都沒有。平滑捲動用 `smoothScroll`、選單用 `AppDialog`、按下回饋用 `usePressHold`、動態用 `useMotion`。「點擊 → `smoothScroll` → 焦點」在 `SiteNav`、`ChevronCue`、Contact 各寫一次，已記於待辦〈導覽列（12）留給後續〉第一項；`SiteNav` 與 `SiteMenu` 各有一份包裝 `usePressHold` 的小函式（`createPress`／`pressClass`），同項一併檢視。
- 文件：規格書 §5.7、§7 盤點表（`SiteNav`、`SiteMenu`、`HomePage`、`ResumeButton`）、§9 版本紀錄 0.0.28 與程式一致；DESIGN 的 Token 值、白名單 E1～E6、元件列、焦點框例外已同步；待辦清單已記錄後續項目。
