# 工作單 06：shared-scroll-cue

<!-- 規則見 CLAUDE.md〈分工〉一節。狀態欄只能由主 Agent 在使用者明確批准後填寫。 -->

狀態：☑️ 已完成（2026-12-08）（✅ 已批准：Irene，2026-12-08）

## 批准範圍

建立全站共用的 Scroll Cue 元件 `ScrollCue`、固定在畫面右下的外層 `ScrollCueDock`、開發用測試頁 `/dev/scroll-cue/`；首頁占位頁放上固定外層。About 的狀態（下一題、NEXT）由 13 接上；沒有 JS 時的備用連結由 09（Hero）、13（About）擺放。

### 0. Grill 決定（2026-12-07～08，使用者逐題決定）

| # | 題目 | 決定 |
| --- | --- | --- |
| 1 | About 顯示 SCROLL 時點了去哪 | 捲到下一題（Q1 → Q2 → Q3），焦點不移；Q3 時變 NEXT，點了捲到 Projects |
| 2 | 誰呼叫平滑捲動 | 元件接收目的地 `to`（段落 `id` 或數字 px），自己呼叫 `smoothScroll`；段落 → 焦點移到該段，數字 → 不移 |
| 3 | 放在哪些段落 | 固定在畫面右下，只在 Hero、About 出現（候選 D3）；Projects 頂端到達 Scroll Cue 上緣時淡出（新 Token，0.25 秒，之後單獨調）；Projects、Career、Contact 都沒有 |
| 4 | 文字由誰決定 | 傳種類 `kind`：`scroll`／`next`，字由元件決定 |
| 5 | hover 外觀 | 字、圓框、箭頭都變破曉紅橘（照 Figma Hover `4:7`），箭頭往下；圓框 hover 粗細做成 Token，預設 1.5px，實際畫面再定 |
| 6 | 移開時 | 移進瞬間，移開以 `--duration-fast`、`--ease-standard` 變回（同 Resume Button） |
| 7 | 誰負責固定擺放 | 06 做元件＋固定外層（固定、淡出、Hero 狀態）；About 的狀態留給 13 |
| 8 | 浮動做法 | GSAP；hover／聚焦時停在最低點，離開後從最低點接著浮（不跳） |
| 9 | 浮動幅度與 hover 下移 | 同一個 Token，4px |
| 10 | 鍵盤聚焦 | 只變紅橘、外框透明，不顯示焦點框；全站焦點框定案時回頭檢查 |
| 11 | 減少動態 | 浮動停止；顏色與淡出瞬間；hover／聚焦時箭頭照樣瞬間往下 4px |
| 12 | 沒有 JS | 固定的那一個用 `<button>`，有 `has-js` 才顯示；元件支援連結模式（`href`）。原則：沒有 JS 時 Hero 能跳 About、About 能跳下一題再跳 Projects（Hero 移交 09，About 移交 13） |
| 13 | 螢幕閱讀器名稱 | 畫面文字＋中文說明（段落用 `sections.js` 的 `label`，數字念「捲到下一題」）；箭頭 `aria-hidden` |
| 14 | 變成 NEXT 時 | 只在焦點停在 Scroll Cue 上時主動通知（`aria-live="polite"`） |
| 15 | 測試頁與專屬寫法 | `/dev/scroll-cue/` 五項內容；專屬寫法三列 |
| — | 理解核對時確認 | 淡出完成後為隱藏狀態（不能點、Tab 跳過、螢幕閱讀器不念）；固定外層在 HTML 中放在 Hero 之後、About 之前（Tab 順序 Hero → Scroll Cue → About） |
| — | 提案時批准 | 固定外層拆成獨立元件 `ScrollCueDock`；連結模式 `href`；Figma 箭頭後面的白色方塊不做 |
| 16 | 觸控點擊回饋（2026-12-08 瀏覽器驗收時追加，使用者批准） | 按住期間同 hover（候選 T1）：按下瞬間變紅橘、框變粗、箭頭往下；放開、取消（開始滑動頁面）、離開時解除，以 `--duration-fast` 變回。是否改為「維持一段固定時間」（T2）等實際頁面測體感後再決定 |

### 1. 元件 `src/components/ScrollCue.vue`（新增）

- 檔頭中文註解：用途、主要責任、兩種模式、限制（擺放由使用處負責；箭頭位置只由 GSAP 控制；只在瀏覽器建立動畫）。
- **props**
    - `kind`：String，`'scroll'`（預設）或 `'next'`；其他值丟出錯誤。顯示文字：`scroll` → `SCROLL`、`next` → `NEXT`。
    - `to`：String 或 Number，預設 `null`。字串必須是 `sections.js` 內存在的 `id`，否則 setup 時丟出錯誤（訊息寫出錯誤的值與可用的 `id`，同 `SectionShell`）；數字必須是有限數字。
    - `href`：String，預設 `null`；連結模式用（例如 `'#about'`）。
    - `to` 與 `href` 必須剛好給一個；都沒給或都給時丟出錯誤。
- **元素**：有 `href` → `<a :href="href">`（連結模式，不攔截點擊、不呼叫 JS）；否則 `<button type="button">`（按鈕模式）。根 class `scroll-cue`；`kind` 用修飾符 `scroll-cue--next`（`scroll` 不加）。
- **內容**（由上而下，直向 flex，置中，間距 12px）：
    1. 字：`<span class="scroll-cue__label">SCROLL／NEXT</span>`，後面緊接 `<span class="sr-only">` 中文說明（見〈螢幕閱讀器〉）。
    2. 圓框：`<span class="scroll-cue__ring">` 60×60，圓形，裡面置中箭頭。
    3. 箭頭：`<svg class="scroll-cue__arrow" viewBox="0 0 24 24" width/height 24px fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">`，單一 `<path d="M12 4v15M12 19l-6-6M12 19l6-6" />`（路徑字串必須完全相同，專屬寫法檢查）。
- **樣式（scoped）**
    - 根：`display: flex`、`flex-direction: column`、`align-items: center`、`gap: 12px`；`inline-size: 60px`；去掉按鈕預設樣式（`padding: 0`、`border: 0`、`background-color: transparent`、`font: inherit`）；連結 `text-decoration: none`；`color: var(--color-ink-950)`；`cursor: pointer`；`outline: 2px solid transparent`（蓋掉預設藍框，透明而非 none，讓 Windows 高對比模式仍顯示外框）。
    - 元件變數 `--scroll-cue-ring`：平常 `1px`。
    - 字：`font-family: var(--font-mono)`、`font-weight: 700`、`font-size: 0.75rem`、`line-height: calc(16 / 12)`、`letter-spacing: var(--tracking-lg)`；顏色跟著根（`currentColor`）。
    - 圓框：`inline-size`、`block-size` 60px，`border-radius: 50%`，`display: grid`、`place-items: center`，`box-shadow: inset 0 0 0 var(--scroll-cue-ring) currentColor`（畫在內側，變粗時大小不變）。不設背景色（看得到格線；Figma 箭頭後面的白色方塊不做）。
    - 箭頭：不寫 `transform`、`transition`（位置只由 GSAP 控制）。
    - 過渡（只在移開時）：根 `transition: color var(--duration-fast) var(--ease-standard)`；圓框 `transition: box-shadow var(--duration-fast) var(--ease-standard)`。
    - hover／聚焦／按下：`&:focus-visible`、`&.is-pressed`（第 16 題，不包在 hover mixin 內）與 `@include hover { &:hover { … } }` 三處相同：`color: var(--color-signal)`、`--scroll-cue-ring: var(--scroll-cue-ring-hover)`，根與圓框 `transition: none`（移進瞬間）。不顯示焦點框（外框維持透明）。
    - 不得使用 `position`、`transform`、負值 margin、`!important`；顏色只用 Token。
- **浮動與 hover 下移（GSAP，只在瀏覽器）**
    - `useMotion(['reducedMotion', 'hover'], setup)`。setup 內：
        1. 從元件根元素的 `getComputedStyle` 讀 `--scroll-cue-shift`（`parseFloat`），記為 `shift`。
        2. 一般（`reducedMotion` 不成立）：以 `gsap.to(箭頭, { y: shift, duration: duration('scroll-cue-float') / 2, ease: ease('float'), yoyo: true, repeat: -1 })` 浮動（一個循環＝往下＋往上＝`--duration-scroll-cue-float`）。
        3. 進入「強調狀態」：停止浮動，箭頭 `y` 立刻設為 `shift`。
        4. 離開「強調狀態」：一般時，從最低點接著往上浮（例如把浮動動畫的進度設到最低點後繼續播放），位置不得跳動；減少動態時，箭頭 `y` 立刻設為 0。
        5. 第 16 題：`pointerdown` 時加上 `is-pressed`（class）並進入強調；`pointerup`、`pointercancel`、`pointerleave` 時移除並離開。按下是第三個來源，三個來源（聚焦、滑鼠、按下）都解除才離開。不使用 CSS `:active`（iOS Safari 不穩）。清除函式一併移除這些事件與 class。
        6. 「強調狀態」的進入／離開：`focus` 時若元素符合 `:focus-visible` 進入、`blur` 時離開（鍵盤）；`mouseenter` 進入、`mouseleave` 離開，只在 `hover` 條件成立時登記（滑鼠移入時若元素正處於聚焦強調，離開滑鼠不得解除聚焦強調；兩者皆解除時才離開）。
        7. 回傳清除函式：移除事件、拆除動畫；箭頭 `y` 還原為 0。
    - 減少動態時不建立浮動；hover／聚焦仍瞬間下移 `shift`（第 11 題）。
- **點擊（按鈕模式）**：`to` 為字串 → 以 `document.getElementById(to)` 取得段落，`smoothScroll(段落, { focusTo: 段落 })`；找不到時不動作。`to` 為數字 → `smoothScroll(to)`（不給 `focusTo`）。
- **螢幕閱讀器**
    - 中文說明（`.sr-only`，緊接畫面文字之後，讓名稱為「畫面文字，中文說明」）：
        - `kind` 為 `scroll`、目的地為段落：`，捲到下一段：{label}`
        - `kind` 為 `scroll`、目的地為數字：`，捲到下一題`
        - `kind` 為 `next`、目的地為段落：`，前往下一段：{label}`
        - `kind` 為 `next`、目的地為數字：`，捲到下一題`
        - 連結模式：`href` 為 `#段落 id` 且 id 在 `sections.js` 時用該段 `label`（規則同上）；其他 `href` 用「捲到下一題」。
        - `{label}` 取自 `sections.js` 的 `label`。
    - 通知區：元件內一個 `<span class="sr-only" aria-live="polite">`，平常為空。`kind` 改變時，若 `document.activeElement` 是本元件根元素，寫入完整名稱（例如「NEXT，前往下一段：作品」）；否則不寫入。下一次改變前先清空。
- 每個函式附中文用途說明，涉及副作用時一併說明。

### 2. 固定外層 `src/components/ScrollCueDock.vue`（新增）

- 檔頭中文註解：用途（全頁一個、固定在畫面右下、只在 Hero、About 出現）、狀態由外部傳入（13 決定 About 怎麼改）、沒有 JS 不顯示、禁用 CSS 例外說明。
- props：`kind`（預設 `'scroll'`）、`to`（預設 `'about'`），原樣傳給內部 `<ScrollCue :kind :to />`。
- 樣板：根 `<div class="scroll-cue-dock">` 包住 `ScrollCue`。
- 樣式（scoped）：
    - `position: fixed`（禁用 CSS 例外 E1）；`inset-inline-end: var(--gutter)`；`inset-block-end: var(--scroll-cue-bottom)`；`z-index: var(--z-scroll-cue)`。
    - 沒有 JS 不顯示：預設 `display: none`；另寫 `:global(.has-js .scroll-cue-dock) { display: block; }`（整個選擇器包在 `:global()` 內；⚠️ 2026-12-08 更正：原本寫的 `:global(.has-js) .scroll-cue-dock` 會被 Vue 編譯成只剩 `.has-js`，後半段被丟掉）。
- 淡出（只在瀏覽器）：`useMotion(['reducedMotion'], setup)`；setup 內：
    1. `document.getElementById('projects')` 不存在時不建立，直接結束。
    2. 以 `ScrollTrigger.create` 建立觸發：`trigger` 為 Projects 段落，`start` 以函式回傳「`top` ＋ 外層上緣在畫面上的 px」（即 Projects 頂端到達 Scroll Cue 上緣），`invalidateOnRefresh: true`。
    3. 進入（往下捲過觸發點）：`gsap.to(外層, { autoAlpha: 0, duration: duration('scroll-cue-fade'), ease: ease('standard'), overwrite: true })`；往回捲離開：`autoAlpha: 1`（同樣時間）。`autoAlpha` 為 0 時元素為 `visibility: hidden`（不能點、Tab 跳過、螢幕閱讀器不念）。
    4. 載入時已經捲過觸發點：直接設為隱藏。
    5. 回傳清除函式：拆除觸發與動畫，外層還原為顯示。
    - `ScrollTrigger` 由 `useMotion` 註冊，本檔以 `import { ScrollTrigger } from 'gsap/ScrollTrigger'` 取得，不得呼叫 `registerPlugin`。
    - 減少動態時 `duration('scroll-cue-fade')` 為 0，自然瞬間完成，不需另寫分支。

### 3. 首頁 `src/pages/HomePage.vue`（修改）

- 在 Hero 占位段落之後、About 之前放 `<ScrollCueDock />`（不給 props，使用預設 Hero 狀態）。`<main>` 內的段落順序與 `id` 不變。
- 檔頭註解補一行：固定的 Scroll Cue 放在 Hero 之後，Tab 順序為 Hero → Scroll Cue → About；13 完成前在 About 也是 Hero 狀態（暫時）。

### 4. 開發用測試頁 `src/pages/DevScrollCuePage.vue`（`/dev/scroll-cue/`，新增）

- `src/router/routes.js`：在既有 `import.meta.env.DEV` 判斷內加入 `/dev/scroll-cue/`（動態 import），寫法同其他測試頁。
- 檔頭中文註解：用途與「只供手動確認，不屬於正式網站」；固定外層與淡出請在首頁確認。
- 內容（不放 `ScrollCueDock`）：
    1. 單獨的 Scroll Cue：`kind="scroll"`、`kind="next"` 各一，目的地為本頁下方的數字位置（例如本頁第 ③ 區塊開頭的捲動位置，在 `onMounted` 後量出）。
    2. 圓框 hover 粗細切換鈕：「1px」「1.5px」，只在測試頁的某個包住第 ① 項的容器上暫時設定 `--scroll-cue-ring-hover`（行內樣式或 class），不改 Token。
    3. 模擬 About：三個假的題目區塊（`id` 加 `dev-` 前綴，各 `min-block-size: 100dvh`），一個 Scroll Cue 放在頁面某處（一般文件流，不固定），狀態由頁面自己的變數控制：目前題目 1～3；`kind` 第 1、2 題為 `scroll`、第 3 題為 `next`；目的地為下一題區塊的捲動位置（數字），第 3 題時為頁面底部的數字位置。點擊後由頁面把目前題目加一（只為模擬，不偵測捲動）；另放「重設為第 1 題」按鈕。用來確認焦點不移、按到第 3 次變 NEXT 時的通知。
    4. 連結模式：`<ScrollCue href="#dev-scroll-cue-target" />` 與頁面底部 `id="dev-scroll-cue-target"` 的目標區塊；說明「關閉 JS 時點了直接跳」。
    5. 狀態列：`isMatched('reducedMotion')`、`isMatched('hover')` 的結果，以及目前焦點元素的描述（`document.activeElement` 的標籤與 class，`focusin` 時更新）。
    6. 簡短操作說明。
- 測試頁不得使用白名單以外的禁用 CSS；版面左右用 `--gutter`。

### 5. `src/composables/useMotion.js`（修改，使用者批准修改已完成的共用檔案）

- `EASE_NAMES` 改為 `['standard', 'pop', 'scroll', 'float']`；同步更新檔頭註解與 `ease()` 的說明文字（列出 `float`）。其他不動。

### 6. 測試

- `tests/exclusive-patterns.test.js`：新增三列（見〈專屬寫法〉），其他列不變。
- 不新增元件單元測試（專案沒有元件測試工具）；`tests/use-motion.test.js` 不改。
- 預估 `npm run test`：任務分支 8 檔 101 項（exclusive-patterns 20、docs-sync 40）；本工作單標記完成後 102 項。

### 7. 主 Agent 修改（實作 Agent 不改）

- `src/styles/_tokens.scss`：新增 `--duration-scroll-cue-float: 2000ms`、`--duration-scroll-cue-fade: 250ms`（減少動態時皆 0ms）、`--ease-float: cubic-bezier(0.42, 0, 0.58, 1)`、`--scroll-cue-ring-hover: 1.5px`、`--scroll-cue-shift: 4px`、`--scroll-cue-bottom: 23px`（900px 以上 52px）、`--z-scroll-cue: 30`。
- 文件：DESIGN.md、專案規格書.md、待辦清單.md、開發規劃.md、本工作單。

## 不修改的範圍

- `smoothScroll.js`、`SectionShell.vue`、`SectionEyebrow.vue`、`HighlighterBrush.vue`、`paths.js`、`DownloadIcon.vue`、`ResumeButton.vue`、`sections.js`、`/dev/brush/`、`/dev/resume/`、`/dev/scroll/`、`/dev/section/`
- 04 的焦點規則（照著用）；全站焦點框規則（Scroll Cue 用例外）
- Hero、About 的正式內容與 About 狀態的接法（09、13）；沒有 JS 的備用連結擺放（09、13）；導覽列；`index.html`（`has-js` 已存在）；`src/styles/`（Token 由主 Agent 改）

## 可修改的檔案

- `src/components/ScrollCue.vue`（新增）
- `src/components/ScrollCueDock.vue`（新增）
- `src/pages/DevScrollCuePage.vue`（新增）
- `src/pages/HomePage.vue`
- `src/router/routes.js`
- `src/composables/useMotion.js`（只改 §5）
- `tests/exclusive-patterns.test.js`

主 Agent 修改：`src/styles/_tokens.scss`、文件。

## 分支

- 任務分支：`06-shared-scroll-cue`（從 QF 建立）

## 風險

- 一般（不屬於 14+、不改建置設定）→ 驗收 Agent 用 Sonnet

## 使用的既有共用程式

- `useMotion`（`useMotion`、`isMatched`、`duration`、`ease`）：浮動、淡出、條件判斷、時間與曲線
- `smoothScroll`：點擊捲動與焦點
- `src/data/sections.js`：段落 `id` 檢查與螢幕閱讀器名稱
- `_breakpoints.scss` 的 `hover`、`mq` mixin；`_reset.scss` 的 `.sr-only`；`index.html` 的 `has-js` 標記

## 專屬寫法（共用工作單才填）

| 寫法 | 只能出現在 | 其他地方應改用 |
| --- | --- | --- |
| `M12 4v15`（箭頭路徑） | `src/components/ScrollCue.vue` | `ScrollCue`（↓ 只代表往下捲） |
| `--scroll-cue-ring-hover` | `src/components/ScrollCue.vue`、`src/styles/_tokens.scss`、`src/pages/DevScrollCuePage.vue`（測試頁的粗細切換） | `ScrollCue` |
| `--scroll-cue-shift` | `src/components/ScrollCue.vue`、`src/styles/_tokens.scss` | `ScrollCue` |

## 禁用 CSS 例外

使用者 2026-12-08 批准，加入或擴大 DESIGN.md〈樣式規範 › 1〉白名單與〈共用狀態規則〉：

1. **E1 固定在畫面右下**：`src/components/ScrollCueDock.vue` 根元素 `position: fixed`＋`z-index: var(--z-scroll-cue)`。要跨過 Hero、About 停在畫面同一處；黏住（J7）需重排首頁結構且沒有 JS 時無法分題，各段自己放（A）有交接空檔。會疊在內容上，靠碰到 Projects 淡出避免疊到卡片。驗證：桌機 1440、手機 375、手機選單開啟時被蓋住（12 之後）。
2. **E2 移開時變回原色**：`src/components/ScrollCue.vue` 只在移開時對 `color`、圓框 `box-shadow` 加過渡（`--duration-fast`、`--ease-standard`），移進瞬間。併入白名單「履歷入口移開時變回原色」一列，改名「移開時變回原色」。
3. **E3 聚焦不顯示焦點框**：`src/components/ScrollCue.vue` 的 `:focus-visible` 只變紅橘、外框透明。加入〈共用狀態規則〉焦點框例外；全站焦點框定案時回頭檢查。
4. **E4 GSAP 寫入 transform**：白名單「GSAP 動畫」一列的「Scroll Cue 浮動」擴大為「Scroll Cue 浮動與 hover／聚焦下移」。箭頭的 `transform` 只由 GSAP 寫入，CSS 不寫。

## Figma

- 元件：`4:12`（State=Default `4:2`、State=Hover `4:7`）
- 桌機：Hero `4:34`（x 1316、y 760，距右 64、距底 52）、About `73:779`（同位置）
- 手機：Hero `79:952`（x 291、y 701，距右 24、距底 23）、About 底部帶狀區 `102:1137` 內 `102:1142`（Q1）、`95:961`（Q2）、`95:1010`（Q3，文字 NEXT），帶狀區內距底 23
- 註解：Hero `4:47` 第 2 點、About `4:126` 第 4、5 點
- 與 Figma 的差異（已批准）：箭頭後面的白色方塊不做；About 手機帶狀區的 Scroll Cue 改為固定的 Scroll Cue 疊在同一位置（帶狀區右側留空，13 處理）

## 驗收清單

- [ ] `npm run lint:css`、`npm run test`、`npm run build` 通過；`dist` 內沒有 `dev/scroll-cue`
- [ ] 首頁桌機 1440：右下 SCROLL 距右 64、距底 52（DevTools 量）；箭頭上下浮動 4px、2 秒一循環
- [ ] 首頁手機 375：距右 24、距底 23
- [ ] 首頁：往下捲，Projects 占位段落頂端碰到 Scroll Cue 上緣時 0.25 秒淡出；淡出後 Tab 不會選到；往回捲時淡入
- [ ] 首頁：點擊 → 平滑捲到 About 開頭，焦點在 About 段落（About 不顯示焦點框）
- [ ] 首頁：Tab 順序 Hero 的內容 → Scroll Cue → About 的內容
- [ ] hover：字、圓框、箭頭瞬間變破曉紅橘，圓框變粗（1.5px），箭頭停在 4px；移開時顏色 0.25 秒變回，箭頭從最低點接著浮、不跳
- [ ] 鍵盤聚焦：同 hover，沒有焦點框；滑鼠點擊後不會卡在紅橘（只有 `:focus-visible`）
- [ ] 觸控裝置（DevTools 手機模擬）：點一下時瞬間變紅橘、箭頭往下，放開後 0.25 秒變回（第 16 題）；手指放在 Scroll Cue 上開始滑動頁面時不會留下紅橘；不會卡在紅橘
- [ ] `/dev/scroll-cue/`：① SCROLL／NEXT 外觀與 Figma `4:2`、`4:7` 一致；② 1px／1.5px 切換有效；③ 模擬 About 點三次：焦點留在 Scroll Cue，第 3 題變 NEXT；④ 連結模式在關閉 JS 時（`npm run build` 後 `npm run preview`）點了能跳；⑤ 狀態列正確
- [ ] `prefers-reduced-motion` 開啟：不浮動；hover／聚焦瞬間變色、箭頭瞬間往下；點擊直接跳；首頁淡出瞬間
- [ ] 沒有 JS（preview＋停用 JavaScript）：首頁沒有固定的 Scroll Cue
- [ ] 螢幕閱讀器名稱（DevTools 無障礙面板）：首頁「SCROLL，捲到下一段：關於我的思考方式」；測試頁數字目的地「SCROLL，捲到下一題」；箭頭不在無障礙樹
- [ ] 專屬寫法三列只出現在允許的檔案；`useMotion.js` 只多了 `float`
- [ ] 新增的元件、測試頁已有中文註解（盤點表由主 Agent 更新）
- [ ] 文件同步檢查：AI 判讀項目（見 CLAUDE.md〈驗證 › 文件同步檢查〉）
- [ ] 「使用的既有共用程式」都有使用：捲動只用 `smoothScroll`、條件只用 `useMotion`／`isMatched`，沒有另外寫 `matchMedia`、`scrollTo`
- [ ] 移交後續（寫入待辦）：圓框 hover 粗細在 09 實際畫面定案；About 狀態接法與暫時狀態（13）；沒有 JS 的備用連結（09、13）；iPhone 底部與 Home 橫條距離、VoiceOver 念法與通知是否重複（實機）

## 實作回報（實作 Agent 填寫）

- 修改了什麼：新增 `ScrollCue.vue`（`kind`／`to`／`href` 檢查並丟錯；`href` 時輸出 `<a>`、否則 `<button type="button">`；名稱「畫面文字＋中文說明」包在 `useId()` 產生的 span，根元素以 `aria-labelledby` 指向它，`aria-live` 通知區在名稱之外，`kind` 改變且焦點在本元件時才寫入；浮動 `useMotion(['reducedMotion','hover'])`，強調狀態分聚焦與滑鼠兩個來源，離開時把浮動動畫設到單程結束（最低點）再播放；減少動態不浮動、hover／聚焦瞬間下移；圓框 `box-shadow: inset`，移開時 `color`、`box-shadow` 以 `--duration-fast` 過渡，移進 `transition: none`）、`ScrollCueDock.vue`（`position: fixed`、`has-js` 才顯示；`ScrollTrigger.create` 以 Projects 頂端到達外層上緣為起點、`end: 'max'`、`invalidateOnRefresh`，`autoAlpha` 淡出／淡入，載入時已捲過則直接隱藏）、`DevScrollCuePage.vue` 與 `/dev/scroll-cue/` 路由（工作單 §4 五項）；`HomePage.vue` 改為 `<template v-for>`，Hero 之後放 `<ScrollCueDock />`；`useMotion.js` 曲線清單加 `float`（含 3 處註解）；`exclusive-patterns` 加三列。主 Agent 修改 `_tokens.scss`（7 個 Token）。（實作 Agent：Sonnet，2026-12-08）
- 驗證結果：未執行 `npm` 指令（環境限制）。實作 Agent 靜態檢查：專屬寫法 20 列違規 0；新檔無色碼、白名單外禁用 CSS、`!important`，巢狀 ≤ 3。主 Agent 抽查（2026-12-08）：分支 `06-shared-scroll-cue`；變更為修改 9 個、新增 4 個檔案（含主 Agent 的文件與 Token），與範圍一致；以 python 重掃專屬寫法 20 列違規 0；Token 與 DESIGN 以 docs-sync ② 相同規則比對一致。
- 未解決／需主 Agent 確認：① 抽查後退回修正兩處（已完成並複查）：元件內原有 `0ms` 時間字面值（改回 `transition: none`）；`aria-live` 通知區原在按鈕名稱內，通知出現時名稱會重複（改以 `aria-labelledby` 只取畫面文字與中文說明）。② 中文說明與通知區放在 `.scroll-cue__label` 內，避免 `.sr-only` 成為根 flex 子項多出間距。③ `ScrollTrigger` 的 `end: 'max'` 為實作補上（工作單未指定），讓 Projects 之後一路維持隱藏；驗收時確認。④ 浮動的 setup 重跑（例如切換減少動態）時，以 `matches(':focus-visible')`、`:hover` 還原強調狀態（防禦性處理）。⑤ 測試頁 ③ 的 Scroll Cue 在一般文件流，點擊後會被捲出畫面；確認變 NEXT 的通知時，用 Shift+Tab 回到它（焦點本來就留在它身上）。
- 任務驗收（2026-12-08，驗收 Agent：Sonnet，非實作者）：通過，無必修項目。逐條對照 §1～§6 皆符合；樣式規則、只在瀏覽器執行、重複實作皆無問題；python 重掃專屬寫法 20 列違規 0；模擬 docs-sync ①～③ 通過；預估 `npm run test` 8 檔 101 項（exclusive-patterns 20、docs-sync 40）。建議（不阻擋）：瀏覽器確認捲到 Career、Contact 不會再淡入（`end: 'max'`）；測試頁 ③ 用 Shift+Tab 回到 Scroll Cue。npm 指令與瀏覽器項目待使用者執行。
- 使用者瀏覽器回報與修正（2026-12-08）：使用者執行 `lint:css` 無錯誤、`test` 8 檔 101 項通過、`build` 成功（首頁與 3 個作品頁）；但首頁看不到 Scroll Cue。主 Agent 以內建瀏覽器查明並交由實作 Agent 修正三處：① `ScrollCueDock.vue` 的 `:global(.has-js) .scroll-cue-dock` 被 Vue 編譯成只剩 `.has-js`，外層一直 `display: none` → 改為 `:global(.has-js .scroll-cue-dock)`（工作單 §2 寫法有誤，已更正；02 筆刷同樣問題記入待辦另案處理）。② `.sr-only` 只靠 1px 寬高，放在行內時無效，中文說明換到第二行把整體撐成 104px → 字的區塊改用 Grid，把畫面文字與隱藏文字疊在同一格（`grid-area: 1 / 1`）。③ 全站 `overflow-wrap: anywhere` 讓約 61px 寬的 SCROLL 在 60px 內拆成兩行 → `.scroll-cue__label` 加 `white-space: nowrap`。主 Agent 以內建瀏覽器複查（dev，1024 寬）：外層 60×88、距右 64、距底 52；名稱「SCROLL，捲到下一段：關於我的思考方式」；捲過觸發點後淡出並成為 `hidden`、頁尾維持隱藏、往回捲淡入（窗格隱藏時動畫被延遲，0.25 秒手感待使用者確認）。專屬寫法重掃違規 0。
- 第 16 題追加（2026-12-08，使用者批准）：使用者在手機模擬發現點擊沒有回饋，決定「按住期間同 hover」（T1）。實作 Agent 只改 `ScrollCue.vue`：響應式 `pressed` 綁 `is-pressed`；`pointerdown` 加上、`pointerup`／`pointercancel`／`pointerleave` 移除（不依 hover 條件，不用 `:active`）；強調狀態改為聚焦、滑鼠、按下三個來源；樣式 `&:focus-visible, &.is-pressed` 與 hover 內 `&:hover` 相同。主 Agent 以內建瀏覽器手機模擬（375×812，`(hover: hover)` 為否）複查：距右 24、距底 23、60×88；按下時紅橘、圓框 1.5px、箭頭 4px；取消後退回墨紫並從最低點接著浮。專屬寫法 20 列違規 0。
- 使用者在 Mac 確認（2026-12-08，含第 16 題修改後）：`lint:css` 無錯誤；`test` 8 檔 101 項通過（docs-sync 40、exclusive-patterns 20、smooth-scroll 10、use-motion 9、grid 8、highlighter-brush 6、sections 5、public-files 3）；`build` 成功（首頁與 3 個作品頁）。瀏覽器：測試頁 hover 與 1px／1.5px 切換正常（先前看不到是手機模擬中不能 hover）；Hero 占位沒有可聚焦內容，第一次 Tab 直接到 Scroll Cue（測試步驟更正）。點擊回饋的退回速度：使用者經遠端桌面覺得太快，但遠端桌面與示意不可靠，決定維持現狀，實機測試移交 09／13（待辦）。

## 整合驗收（主 Agent 依驗收 Agent 回報填寫）

- 日期：2026-12-08（`QF` `6f1dbbf`，從 `920a17d` 快轉合併；驗收 Agent：Sonnet，非實作者、非任務驗收者）
- 指令結果：`QF` 與 `06-shared-scroll-cue` 內容相同（主 Agent 與驗收 Agent 皆以 `git rev-parse`、`git diff` 確認），工作區乾淨，沿用使用者在任務分支的結果：`npm run lint:css` 無錯誤；`npm run test` 8 檔 101 項通過；`npm run build` 成功（首頁與 3 個作品頁）。變更 13 個檔案（+956／−26），與工作單範圍一致。
- 受影響的畫面：`useMotion.js` 只在曲線清單加 `float`，`standard`、`pop`、`scroll` 與其使用者（`HighlighterBrush`、`smoothScroll`、`DevBrushPage`）不受影響；`routes.js` 只在既有 DEV 判斷內多 `/dev/scroll-cue/`；`_tokens.scss` 只新增 7 個 Token，既有值未改；首頁段落順序、`id`、`SectionShell` 外框與平滑捲動目的地不變，`ScrollCueDock` 只在首頁 Hero 之後使用。瀏覽器項目已於任務分支由使用者與主 Agent 確認；實機項目移交 09／13。
- 重複實作：無。專屬寫法 20 列違規 0；`matchMedia`、`registerPlugin` 只在 `useMotion.js`，完整單字 `scrollTo` 只在 `smoothScroll.js`，`BASE_URL` 只在 `paths.js`、`main.js`，`IntersectionObserver`、`keydown` 未出現；06 新檔捲動只用 `smoothScroll`、條件只用 `useMotion`，`ScrollTrigger` 只 import、不另註冊，箭頭只在 `ScrollCue.vue`。記錄不處理：`ScrollCueDock` 的 `end: 'max'` 為實作補上（瀏覽器已確認頁尾維持隱藏、往回捲淡入）。
- 文件：`QF` 上盤點表含 `ScrollCue`、`ScrollCueDock`、`DevScrollCuePage`；版本紀錄 0.0.15 一句話、工作單 06；規格書 §4.4、§4.6（含第 16 題）、§5.1、§5.2 與程式一致；DESIGN 新 Token 7 個、白名單三處、焦點例外已寫；待辦含 06 移交、02 筆刷 `:global` 舊問題、點擊回饋 T2；開發規劃 06 列已更新。模擬 docs-sync ①～④ 通過（含本工作單標記完成後，預估 102 項）。
