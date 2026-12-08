# 工作單 07：shared-active-section

<!-- 規則見 CLAUDE.md〈分工〉一節。狀態欄只能由主 Agent 在使用者明確批准後填寫。 -->

狀態：☑️ 已完成（2026-12-08）（✅ 已批准：Irene，2026-12-08）

## 批准範圍

建立全站唯一的段落偵測：算出目前段落（A）、導覽列是否在深色段上（B）、是否已離開頁首（F），放進第一個 Pinia store；首頁網址 `#段落` 跟著目前段落改變；開發用測試頁 `/dev/active-section/`；首頁占位頁啟動偵測並放上 Hero 標記。導覽列畫面由 12 做。

### 0. Grill 決定（2026-12-08，使用者逐題決定）

| # | 題目 | 決定 |
| --- | --- | --- |
| 1 | 提供哪些資訊 | store 放 A 目前段落、B 是否在深色段上、F 是否已離開頁首；是否在 Hero、目前段落的完整資料由 A 算出。不放捲動方向、段落進度。加入 F 等於決定：導覽列在頁首沒有底色、捲動後才出現（出現方式由 12 決定） |
| 2 | F 的判斷 | F3：Hero 第一個內容（標記元素）頂端碰到導覽列下緣線。三階段驗收：07 用假內容驗機制、09 驗標記位置、12 驗實際畫面 |
| 3 | 導覽列下緣線 | 新 Token `--nav-bottom`：手機 56px（Figma Mobile Nav Y0＋H56）、900px 以上 80px（DESIGN 40–80）。導覽列在各段同高；12 用同一個 Token 決定導覽列 |
| 4 | 深色反轉 | D2：導覽列下緣線上那一段的 `theme`（`sections.js`）是 `dark` |
| 5 | 偵測工具 | T3：捲動（合併到下一個畫面）、視窗大小改變、整頁大小改變時量位置；判斷規則寫成純函式。不用 IntersectionObserver（px 線綁著畫面高度，iPhone 網址列縮放時要一直重建）、不用 ScrollTrigger（Career 手風琴展開等版面改變時位置會過期） |
| 6 | 誰啟動 | 首頁啟動一次；每次量的時候依 `id` 重新找段落和標記（段落被整個替換也不受影響） |
| 7 | 35% 規則 | R1：頂端已到 35% 線（含剛好壓線）的最後一段；都沒到算 `hero`；雙向同一條線；比例做成 Token `--active-section-line` |
| 8 | 找不到標記 | 改用「捲動量 > 0」判斷；開發時（`import.meta.env.DEV`）主控台中文警告，同一次開頁只一次 |
| 9 | 網址何時改 | A 一改變就改 |
| 10 | 網址誰改 | `router.replace`（不直接改網址列，保住「關閉浮層停在原本那張卡片」）；14+ 的 `scrollBehavior` 遇到「路徑相同、只改 `#`」時不捲動 |
| 11 | 何時不改網址 | 只在首頁路由（`name: 'home'`）改：浮層開著、測試頁不改；`smoothScroll` 途中照常改；減少動態照常 |
| 12 | 直接打開帶 `#` | 07 靠瀏覽器自己跳；14+ 的 `scrollBehavior` 等版面算好後直接跳；「跳完前先別改網址」開關到 14+ 再做（修改 07 時另外批准） |
| 13 | 專屬寫法 | `replaceState`、`pushState` 全站不得出現；`--active-section-line`、`setActiveSectionState` 限定檔案（見〈專屬寫法〉） |
| 14 | 測試頁 | `/dev/active-section/` 驗規則（假導覽列 sticky，例外 E1）；首頁占位驗真實網址列 |
| 15 | 測試頁假導覽列後面的格線（2026-12-08 驗收時追加，使用者批准） | 方案 Z：測試頁最外層 `<main>` 加 `.grid-paper`（`--grid-paper-opacity: 1`），假導覽列透明時看得到格線、`isScrolled` 時被底色蓋住，效果同實際導覽列疊在方格紙上；E1 維持 `sticky`。原本假導覽列後面只有白色 body，透明與白底看不出差別 |
| — | 提案時批准 | 兩個新 Token、例外 E1、DESIGN／規格書 §5.7／開發規劃拿掉 IntersectionObserver 字樣、規格書 §2 直接打開帶 `#` 改由 14+ 負責、專屬寫法 |

### 1. 純函式 `src/utils/activeSection.js`（新增）

- 檔頭中文註解：用途（段落偵測的判斷規則，不碰瀏覽器、不依賴 Vue，供 `useActiveSection` 與測試使用）、三條規則摘要。
- `export function resolveSectionState({ sections, viewportHeight, lineRatio, navBottom, markerTop, scrollY })`
    - `sections`：陣列，依頁面順序，每筆 `{ id, top, theme }`；`top` 為段落頂端在畫面上的位置（px，`getBoundingClientRect().top`）；`theme` 只有深色段為 `'dark'`。頁面上找不到的段落由呼叫端略過，不放進陣列。
    - `viewportHeight`：畫面高度（px）；`lineRatio`：35% 線的比例（0.35）；`navBottom`：導覽列下緣（px）。
    - `markerTop`：Hero 標記頂端在畫面上的位置（px）；找不到標記時為 `null`。
    - `scrollY`：目前捲動量（px，可能為負數：iPhone 回彈）。
    - 回傳 `{ current, isDark, isScrolled }`：
        - `current`：頂端 ≤ `viewportHeight × lineRatio` 的最後一段的 `id`；沒有任何一段符合時為 `'hero'`。
        - `isDark`：頂端 ≤ `navBottom` 的最後一段的 `theme === 'dark'`；沒有任何一段符合時為 `false`。
        - `isScrolled`：`markerTop` 不是 `null` 時為 `markerTop <= navBottom`；是 `null` 時為 `scrollY > 0`。
- 「≤」含剛好壓線。純函式，不讀 CSS、不碰 `window`、`document`。

### 2. store `src/stores/activeSection.js`（新增，專案第一個 store）

- 檔頭中文註解：用途（段落偵測結果的唯一來源；導覽列 12 等只讀）、只有 `useActiveSection` 會寫入、狀態說明。
- `export const useActiveSectionStore = defineStore('activeSection', …)`，Setup Store 或 Options Store 皆可（擇一，註解說明）。
    - 狀態：`current`（預設 `'hero'`）、`isDark`（預設 `false`）、`isScrolled`（預設 `false`）。
    - 計算值：`isHero`（`current === 'hero'`）、`currentSection`（`sections.js` 中 `id === current` 的那一筆）。
    - 寫入：`setActiveSectionState({ current, isDark, isScrolled })`，只更新有改變的值。
- 不得在 store 內碰 `window`、`document`、Router。

### 3. composable `src/composables/useActiveSection.js`（新增）

- 檔頭中文註解：用途、主要責任、限制（只在瀏覽器；首頁呼叫一次；不碰捲動位置、不移焦點；直接打開帶 `#` 由瀏覽器自己跳，正式處理在 14+）。
- `export function useActiveSection()`，在元件 setup 中呼叫：
    1. `onMounted` 之後才執行任何瀏覽器程式。
    2. 讀線：以 `getComputedStyle(document.documentElement)` 讀 `--nav-bottom`、`--active-section-line`（`parseFloat`），啟動時與視窗大小改變時重讀並記住；捲動時不重讀。
    3. 觸發：`window` 的 `scroll`（`passive: true`）、`resize`，以及一個 `ResizeObserver` 觀察 `document.documentElement`（整頁大小改變，例如內容加高、字型載入）。所有觸發以 `requestAnimationFrame` 合併，同一畫面只量一次。啟動時先量一次。本檔自己的 `ResizeObserver`，不與 `SectionShell` 共用。
    4. 量：每次依 `sections.js` 的 `id` 以 `document.getElementById` 重新找段落（找不到就略過），以 `document.querySelector('[data-nav-marker]')` 找標記；取 `getBoundingClientRect().top`、`window.innerHeight`、`window.scrollY`，呼叫 `resolveSectionState`，結果以 `setActiveSectionState` 寫入 store。
    5. 找不到標記：開發時（`import.meta.env.DEV`）以 `console.warn` 顯示「找不到 Hero 標記（data-nav-marker），暫時改用捲動 > 0 判斷是否離開頁首」，同一次開頁只顯示一次（模組層級旗標）。正式建置不顯示。
    6. 改網址：`current` 與上一次不同、且 `useRoute().name === 'home'` 時，`useRouter().replace({ hash: current === 'hero' ? '' : '#' + current })`。不得使用 `history.replaceState`／`pushState`、`location`。啟動時第一次量的結果與網址相同時不呼叫（例如打開 `/` 時在 Hero）。
    7. `onBeforeUnmount`：移除所有事件、中止 `ResizeObserver`、取消排程中的 `requestAnimationFrame`。
- 不使用 `useMotion`、`matchMedia`、GSAP、`IntersectionObserver`。減少動態不影響。
- 每個函式附中文用途說明，涉及副作用時一併說明。

### 4. 首頁 `src/pages/HomePage.vue`（修改）

- `<script setup>` 呼叫 `useActiveSection()`。
- Hero 占位段落的占位文字（`home-page__label`）加上 `data-nav-marker`（只有 Hero 那一段）；其他段落不加。
- 檔頭註解補：首頁啟動段落偵測（07）；Hero 標記暫放在占位文字上，09 做正式 Hero 時移到第一個內容（含凸出的筆刷）上。
- 段落順序、`id`、`ScrollCueDock` 位置不變。

### 5. 開發用測試頁 `src/pages/DevActiveSectionPage.vue`（`/dev/active-section/`，新增）

- `src/router/routes.js`：在既有 `import.meta.env.DEV` 判斷內加入 `{ path: '/dev/active-section/', name: 'dev-active-section', component: () => import('@/pages/DevActiveSectionPage.vue') }`。
- 檔頭中文註解：用途與「只供手動確認，不屬於正式網站」；網址不會改（不是首頁路由），真實網址列請在首頁確認。
- 呼叫 `useActiveSection()`，讀 `useActiveSectionStore()`。
- 內容由上而下：
    0. 最外層 `<main>` 加 `.grid-paper`，`--grid-paper-opacity: 1`（第 15 題）。
    1. **假導覽列**（`.dev-active-section__nav`）：`position: sticky`、`top: 0`、`z-index: var(--z-nav)`（例外 E1）；`block-size: var(--nav-bottom)`（直接示範導覽列下緣線）；左右 `--gutter`。顯示：`current`、`isDark`、`isScrolled`、「首頁時的網址」（`hero` → `/`，其他 → `/#段落`）、是否找到標記、「目前段落頂端距 35% 線 N px」（正數＝線的下方）。`isDark` 時底色 `--color-ink-950`、字白；否則白底深字。`isScrolled` 時顯示底色，否則透明（只是示意，不代表 12 的樣式）。
    2. 按鈕（放在假導覽列內，或緊接在下方的一般文件流中皆可）：「Career 加高 200px」（每按一次加 200px，另一鈕「還原 Career 高度」）、「移除標記／放回標記」。
    3. **五個假段落**：依 `sections.js` 順序用 `<SectionShell :id>`；Contact 加 `full-screen`。高度：Hero、About、Projects 各 `min-block-size: 100dvh`；Career 刻意矮，`min-block-size: 30dvh`（加高按鈕在此基礎上增加）；Contact 由外框至少一屏。每段顯示段落名稱。
    4. Hero 段落內放一個標記元素 `data-nav-marker`，位置已知：在段落頂端往下 `var(--section-top)` 的地方（用段落內上方 padding 推下來，不用定位），文字「Hero 標記（data-nav-marker）」。移除時以 `v-if` 拿掉屬性或元素。
    5. 簡短操作說明（測什麼、預期看到什麼）。
- 版面左右用 `--gutter`；除 E1 以外不得使用白名單以外的禁用 CSS；顏色只用 Token。

### 6. 測試

- `tests/active-section.test.js`（新增）：測 `resolveSectionState`，以桌機 900 高、各段 900px（頂端 0／900／1800／2700／3600 減捲動量）、`navBottom` 80、`lineRatio` 0.35 為主，至少涵蓋：
    1. 頁首（捲動 0）：`hero`、`false`、標記 112 → `isScrolled false`
    2. 捲動 40：標記 72 → `isScrolled true`
    3. About 頂端 316 → 仍 `hero`；頂端 315（壓線）→ `about`
    4. 矮段落：Career 200px 高時，Career、Contact 依序切換，不被跳過
    5. 捲到底（Contact 頂端 0）→ `contact`
    6. Contact 頂端 300 → `current: contact`、`isDark: false`；頂端 80 → `isDark: true`
    7. 回彈（捲動 −20，Hero 頂端 20）：`hero`、`false`、`false`
    8. 找不到標記（`markerTop: null`）：捲動 0 → `false`、捲動 1 → `true`、捲動 −5 → `false`
    9. 手機數值（812 高、`navBottom` 56）：35% 線 284.2 的壓線前後
    10. 缺段落（陣列少一段）時仍依其他段判斷
- `tests/exclusive-patterns.test.js`：新增四列（見〈專屬寫法〉），其他列不變。
- 不新增元件、store 的單元測試（專案沒有元件測試工具）。
- 預估 `npm run test`：任務分支 9 檔約 122 項（原 102 ＋ active-section 約 14 ＋ exclusive-patterns 4 ＋ docs-sync 版本紀錄一列 2）；本工作單標記完成後 +1。active-section 的實際項數以實作為準。

### 7. 主 Agent 修改（實作 Agent 不改）

- `src/styles/_tokens.scss`：新增 `--nav-bottom: 56px`（900px 以上 80px）、`--active-section-line: 0.35`。（已完成）
- 文件：`DESIGN.md`、`專案規格書.md`、`待辦清單.md`、`開發規劃.md`、本工作單。

## 不修改的範圍

- `smoothScroll.js`、`useMotion.js`、`ScrollCue.vue`、`ScrollCueDock.vue`、`SectionShell.vue`、`SectionEyebrow.vue`、`HighlighterBrush.vue`、`paths.js`、`grid.js`、`sections.js`、`main.js`、`App.vue`、既有開發用測試頁
- 導覽列畫面（12）；Router `scrollBehavior`、直接打開帶 `#` 的跳轉、「先別改網址」開關（14+）；13 是否讓 `ScrollCueDock` 改讀 store
- 02 筆刷 `:global` 舊問題（另案）；`index.html`；`src/styles/`（Token 由主 Agent 改）

## 可修改的檔案

- `src/utils/activeSection.js`（新增）
- `src/stores/activeSection.js`（新增）
- `src/composables/useActiveSection.js`（新增）
- `src/pages/DevActiveSectionPage.vue`（新增）
- `src/pages/HomePage.vue`
- `src/router/routes.js`
- `tests/active-section.test.js`（新增）
- `tests/exclusive-patterns.test.js`

主 Agent 修改：`src/styles/_tokens.scss`、文件。

## 分支

- 任務分支：`07-shared-active-section`（從 QF 建立）

## 風險

- 一般（不屬於 14+、不改建置設定；只用 Router 公開的 `replace`）→ 驗收 Agent 用 Sonnet

## 使用的既有共用程式

- `src/data/sections.js`：段落 `id`、順序、`theme`
- `SectionShell`：測試頁假段落（`id`、`data-theme`、`full-screen`）
- Vue Router（`useRouter`、`useRoute`）、Pinia（`main.js` 已 `createPinia()`）
- 不使用 `useMotion`：偵測不是動畫；寬度切換靠視窗大小改變時重讀 Token，不需要 `matchMedia`

## 專屬寫法（共用工作單才填）

| 寫法 | 只能出現在 | 其他地方應改用 |
| --- | --- | --- |
| `replaceState` | 不得出現 | `router.replace`（07 已處理首頁網址 `#段落`） |
| `pushState` | 不得出現 | `router.push` |
| `--active-section-line` | `src/composables/useActiveSection.js`、`src/styles/_tokens.scss`、`src/pages/DevActiveSectionPage.vue` | 讀 store 的 `current` |
| `setActiveSectionState` | `src/composables/useActiveSection.js`、`src/stores/activeSection.js` | 只讀 store（`useActiveSectionStore`），寫入只由段落偵測負責 |

> ⚠️ 提案寫「3 列」，`replaceState`、`pushState` 各需一列，實際為 4 列（規則內容不變）。純文字比對含註解：註解中不要寫出這些字。

## 禁用 CSS 例外

使用者 2026-12-08 批准，加入 DESIGN.md〈樣式規範 › 1〉白名單：

1. **E1 測試頁假導覽列黏在頂端**：只在 `src/pages/DevActiveSectionPage.vue` 的 `.dev-active-section__nav`：`position: sticky`＋`top: 0`＋`z-index: var(--z-nav)`。捲動測試時狀態一直看得到，高度＝`--nav-bottom` 示範導覽列下緣線；不黏會捲出畫面，`fixed` 是更大的例外。驗證：測試頁捲動時假導覽列停在頂端；build 不產生此頁。

## Figma

- 桌機導覽列：`4:16`（Hero 框內，40–80px）
- 手機 Mobile Nav：`79:820`；手機 Hero `79:931` 內 Mobile Nav Y 0、H 56（使用者 2026-12-08 截圖）
- 註解：DESIGN〈跨段共用元件〉桌機導覽列、Mobile Nav

## 驗收清單

- [ ] `npm run lint:css`、`npm run test`、`npm run build` 通過；`dist` 內沒有 `dev/active-section`
- [ ] 測試頁桌機 1440：從頂端往下捲，`isScrolled` 在 Hero 標記碰到假導覽列下緣時變 true；About 頂端到 35% 線時 `current` 變 `about`；Career（矮）、Contact 依序切換；Contact 頂端碰到假導覽列下緣時 `isDark` 變 true、假導覽列變深色；往回捲依相同位置切回
- [ ] 測試頁手機 375：假導覽列高 56px，同上切換
- [ ] 測試頁：停在 Career 時按「Career 加高 200px」，不捲動，`current` 與「距 35% 線」立即更新
- [ ] 測試頁：「移除標記」後，捲動 > 0 即 `isScrolled true`、捲回 0 為 false；主控台只出現一次中文警告；「放回標記」後恢復依標記判斷
- [ ] 測試頁：網址始終是 `/dev/active-section/`
- [ ] 首頁：往下捲時網址依序變 `/#about`、`/#projects`、`/#career`、`/#contact`；回到 Hero 時沒有 `#`；按瀏覽器上一頁不會一段一段往回退；主控台沒有 07 的警告
- [ ] 首頁：點 Scroll Cue（平滑捲到 About）後網址為 `/#about`
- [ ] 首頁：直接打開 `/#career`（`npm run build` 後 `npm run preview`；`npm run dev` 沒有預先產生的 HTML，瀏覽器不會自己跳，屬 14+ 範圍），瀏覽器跳到 Career，網址維持 `/#career`
- [ ] `prefers-reduced-motion` 開啟：偵測與網址行為相同
- [ ] 沒有 JS（`npm run build` 後 `npm run preview`，停用 JavaScript）：首頁正常顯示、捲動時網址不變
- [ ] 新增的 utils、store、composable、測試頁已有中文註解（盤點表由主 Agent 更新）
- [ ] 文件同步檢查：AI 判讀項目（見 CLAUDE.md〈驗證 › 文件同步檢查〉）
- [ ] 「使用的既有共用程式」都有使用，沒有另外寫一份相同功能；`src/` 沒有 `IntersectionObserver`

## 實作回報（實作 Agent 填寫）

（主 Agent 依實作 Agent 回報填寫，並已自行讀過程式抽查）

- 修改了什麼：新增 `src/utils/activeSection.js`（`resolveSectionState`）、`src/stores/activeSection.js`（Setup Store：`current`、`isDark`、`isScrolled`、`isHero`、`currentSection`、`setActiveSectionState`）、`src/composables/useActiveSection.js`（捲動／視窗大小／整頁大小以 rAF 合併量測、依 `id` 重新找段落與標記、首頁路由時 `router.replace` 改 `#`、開發時找不到標記警告一次）、`src/pages/DevActiveSectionPage.vue`（假導覽列 E1、Career 加高、移除標記）、`tests/active-section.test.js`（12 項）；修改 `HomePage.vue`（啟動偵測、Hero 占位文字加 `data-nav-marker`）、`routes.js`（`/dev/active-section/`）、`tests/exclusive-patterns.test.js`（+4 列）。主 Agent：`_tokens.scss` 兩個 Token、文件。
- 驗證結果：使用者 2026-12-08 在本機執行：`npm run lint:css` 通過（無輸出）；`npm run test` 9 檔 120 項通過（active-section 12、exclusive-patterns 24、docs-sync 43）；`npm run build` 通過，產生 `index.html` 與三個作品頁，沒有 dev 頁。第 15 題修改後（含 stylelint 空行修正）2026-12-08 重跑：`lint:css` 通過、`test` 9 檔 120 項通過、`build` 通過（4 頁）。實作 Agent 以 grep 確認專屬寫法與禁用 CSS 無違規（測試頁只有 E1 的 `position: sticky`）。預估 `npm run test` 9 檔 120 項（active-section 12、exclusive-patterns 24、docs-sync 43）。
- 未解決／需主 Agent 確認：① active-section 為 12 項（工作單預估約 14，壓線案例合併）；手機 35% 線浮點數壓線案例改用 284 與 284.3。② 測試頁的假導覽列占 `--nav-bottom` 高度，頁首時 Hero 頂端在 80px、標記在 192px，要捲約 112px 標記才碰到下緣（預期行為）。③ 手機 56px 高的假導覽列內容較多，設 `overflow-y: auto`，可能要在導覽列內捲動（測試頁取捨）。④ `npm run dev` 直接打開帶 `#` 的網址會被改回 Hero（沒有預先產生的 HTML），已寫入待辦 14+，驗收改用 preview。⑤ 浮層開著時目前段落改變、回首頁後網址不會補改，已寫入待辦 14+。 ⑥ 主 Agent 內建瀏覽器確認（2026-12-08，窗格寬 1024×768 與手機模擬 375×812）：測試頁標記、35% 線、矮段落、深色在壓線前 1px／壓線時正確切換；Career 加高不捲動即更新；移除標記改用捲動 > 0，警告只一次；手機假導覽列 56px；首頁網址依序 `/#about`～`/#contact`、回頂端無 `#`、`history.length` 不增加；點 Scroll Cue 後網址 `/#about`、焦點在 About。開發時每次改網址主控台多一則 vite-ssg 造成的 `VUE_ROUTER_R0025` 警告（非 07 程式，已記待辦）。 ⑦ 驗收時追加第 15 題（方案 Z），實作 Agent 只改 `DevActiveSectionPage.vue` 三處；主 Agent 內建瀏覽器確認桌機透明時看得到格線、`isScrolled` 時白底蓋住、`isDark` 深色，手機 56px 假導覽列後格線與 Hero 連續（Hero 偏移 16px，56＋16＝72＝3 格）。

## 整合驗收（主 Agent 依驗收 Agent 回報填寫）

- 日期：2026-12-08（QF＝94085fc）
- 指令結果：使用者在 QF 執行：`npm run lint:css` 通過（無錯誤）；`npm run test` 9 檔 120 項通過；`npm run build` 通過（index 與三個作品頁共 4 頁，無 dev 頁）。
- 受影響的畫面：只有 `HomePage.vue` 與 `/dev/active-section/` 呼叫 `useActiveSection()`；首頁改動僅啟動偵測、Hero 占位文字加 `data-nav-marker`、檔頭註解，段落順序、`id`、`ScrollCueDock` 位置不變。`/dev/section/`、`/dev/scroll-cue/`、`SectionShell`、`ScrollCueDock`、`smoothScroll` 不在本批差異內、未引用 07 檔案，不受影響。`--nav-bottom`、`--active-section-line` 只被 `useActiveSection.js`、`DevActiveSectionPage.vue` 使用。行為影響只有首頁路由捲動時以 `router.replace` 改 `#`（已批准）。畫面依實作回報 ⑥⑦（主 Agent 內建瀏覽器、使用者本機測試頁與 preview `/#career`）。
- 重複實作：無。`matchMedia`、`registerPlugin` 只在 `useMotion.js`；完整單字 `scrollTo` 只在 `smoothScroll.js`；`BASE_URL` 只在 `paths.js`、`main.js`；`IntersectionObserver`、`keydown`、`replaceState`、`pushState` 在 `src/` 未出現；`router.replace` 只在 `useActiveSection.js`。`ResizeObserver` 在 `SectionShell.vue`（格線對齊）與 `useActiveSection.js`（段落偵測，工作單明訂不共用），用途不同。`getBoundingClientRect` 其他出處皆為各自既有量測；`DevActiveSectionPage.vue` 只量「距 35% 線」供顯示，不寫 store、不改網址。專屬寫法 24 列無違規。
- 文件：規格書 §4.7、§7 盤點表四筆（activeSection、useActiveSectionStore、useActiveSection、DevActiveSectionPage）與實際檔案一致；版本紀錄 0.0.16 一句【功能】、工作單欄 07；DESIGN Token 表與 `_tokens.scss` 一致，導覽列兩格已改為段落偵測、白名單有 E1；待辦〈段落偵測（07）留給後續工作單〉存在；新增檔案均有中文註解。整合驗收通過。
