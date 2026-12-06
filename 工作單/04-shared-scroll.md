# 工作單 04：shared-scroll

<!-- 規則見 CLAUDE.md〈分工〉一節。狀態欄只能由主 Agent 在使用者明確批准後填寫。 -->

狀態：☑️ 已完成（2026-12-06）（✅ 已批准：Irene，2026-12-06）

## 批准範圍

建立全站唯一的「平滑捲到某處」工具 `smoothScroll`，以及開發用測試頁 `/dev/scroll/`。首頁與作品浮層所有「點了捲到某處」的地方都使用它，各段不另外寫。

### 0. Grill 決定（2026-12-06，使用者逐題決定）

| # | 題目 | 決定 |
| --- | --- | --- |
| 1 | 範圍 | 網頁＋浮層內部：Hero Scroll Cue、About 點題目／NEXT、Projects 釘住模式 →／進度線點擊／NEXT → 職涯軌跡、浮層章節小圓點／精簡頂列回頂端、BACK TO TOP、導覽列與手機選單、模式切換後回到同一張、直接打開作品網址。**不含**：Projects 滑動模式的橫向卡片列（scroll-snap 可能互相干擾，由 spike-projects 實測後決定）、開關浮層保留位置（Router `scrollBehavior`） |
| 2 | 做法 | GSAP ScrollToPlugin（不用瀏覽器內建平滑捲動、不用 CSS `scroll-behavior`） |
| 3 | 時間 | 依距離：基本時間＋每個畫面增加，有上限 |
| 4 | 曲線 | 新曲線 `--ease-scroll`：`--ease-standard` 與頭尾都慢曲線混合 65% |
| 5 | 減少動態 | 直接跳 |
| 6 | 途中訪客自己捲動 | 立刻停在訪客捲到的地方 |
| 7 | 途中又點一次 | 以最新為準；同一個目的地不重新開始（之後考慮升級為「承接速度」，見待辦） |
| 8 | 捲完後焦點 | 預設不移；「帶我去」類由呼叫處指定要移到哪個元素（分法見〈5. 焦點分法〉） |
| 9 | 焦點框 | 被聚焦的目的地不顯示焦點框 |
| 10 | 避開導覽列 | 預設不偏移（Figma 各段頂端已預留導覽列空間）；呼叫時可指定偏移量（浮層精簡頂列） |
| 11 | 網址 | 網址跟著捲動改變，由 07 負責；04 不碰網址 |
| 12 | 放置位置 | `src/composables/` 的新檔，一般函式（不綁元件生命週期）；`CLAUDE.md` 的 composables 定義放寬 |

### 1. 捲動工具 `src/composables/smoothScroll.js`（新增）

- 檔頭中文註解：用途、主要責任、限制（只在瀏覽器呼叫、不碰網址、不綁元件生命週期，以免手機選單關閉時捲動被停掉）。
- 對外函式 **`smoothScroll(target, options = {})`**，在事件處理中呼叫（瀏覽器）。
    - `target`：`Element`，或數字（px；在該容器內的捲動位置，0＝頂端）。其他型別丟出錯誤。
    - `options.container`：要捲的容器；預設 `window`（整個網頁），也可傳入一個可捲動的元素（浮層的捲動框）。
    - `options.offset`：數字 px，預設 `0`；只在 `target` 是元素時使用（目的地頂端往下讓出的距離）。不是數字時丟出錯誤。
    - `options.focusTo`：`Element`；到達後把焦點移到這個元素。不給就不移焦點。
    - **回傳** `Promise`，結果為 `'arrived'`（到達，含減少動態時直接跳）、`'stopped'`（訪客自己捲動而停下）、`'replaced'`（被同一容器的新呼叫取代）。
- **目的地位置**：
    - 元素：元素頂端在該容器捲動內容中的位置 − `offset`（`window` 時為 `getBoundingClientRect().top + 目前捲動量`；容器時為元素與容器 `getBoundingClientRect().top` 的差＋容器目前捲動量）。
    - 數字：直接使用。
    - 結果限制在 0 到最大可捲動量之間。
- **流程**（每個容器各自記住「進行中的那一趟」）：
    1. 算出目的地位置。
    2. `isMatched('reducedMotion')` 成立：停掉該容器進行中的那一趟（它回傳 `'replaced'`），直接跳到目的地，處理焦點，回傳 `'arrived'`。
    3. 該容器正在捲往同一個位置（差距 1px 內）：不重新開始，原本那趟繼續；焦點設定改用這一次的 `focusTo`；這一次的 Promise 與原本那趟得到相同結果。
    4. 否則停掉進行中的那一趟（回傳 `'replaced'`，不移焦點），從目前位置出發。
    5. **時間**：距離（px）÷ 容器可見高度（`window` 為 `innerHeight`，容器為 `clientHeight`）＝畫面數；秒數＝`min(duration('scroll-max'), duration('scroll-base') + duration('scroll-per-screen') × 畫面數)`。
    6. 以 GSAP 的 `scrollTo` 捲動，`ease: ease('scroll')`，打開 `autoKill`；被自動停下時回傳 `'stopped'`，不移焦點。
    7. 到達後若有 `focusTo`：元素沒有 `tabindex` 時加上 `tabindex="-1"`；加上標記屬性 `data-scroll-target`；`focus({ preventScroll: true })`。回傳 `'arrived'`。
- 不修改網址（不呼叫 Router、`history`、`location`）。
- 另匯出 **`scrollDuration(distance, viewport, { base, perScreen, max })`**（註解標明「供測試使用，各段不使用」）：回傳秒數，公式同第 5 步；`viewport` 為 0 時回傳 0。`smoothScroll` 內部使用同一個函式。
- 每個函式附中文用途說明，涉及副作用（捲動、聚焦、加屬性）時一併說明。

### 2. 修改 `src/composables/useMotion.js`

- `gsap.registerPlugin` 加入 `ScrollToPlugin`（從 `gsap/ScrollToPlugin` import），共五個。
- `EASE_NAMES` 加入 `'scroll'`（對應 `--ease-scroll`），共三條。
- 檔頭與相關註解同步更新（「四個外掛」→「五個」、曲線名稱）。其他行為不變。

### 3. Token（主 Agent 修改 `src/styles/_tokens.scss`，實作 Agent 不改）

| Token | 值 | 減少動態時 |
| --- | --- | --- |
| `--ease-scroll` | `cubic-bezier(0.49, 0.28, 0.3, 1)` | 不變 |
| `--duration-scroll-base` | 400ms | 0ms |
| `--duration-scroll-per-screen` | 120ms | 0ms |
| `--duration-scroll-max` | 1800ms | 0ms |

### 4. 焦點框例外（主 Agent 修改 `src/styles/_reset.scss`）

- `[data-scroll-target]:focus { outline: none; }`：由 `smoothScroll` 聚焦的目的地不畫焦點框（使用者 2026-12-06 批准的〈共用狀態規則〉例外；目的地不是可操作的控制項）。

### 5. 焦點分法（各段呼叫時依此表；04 本身只提供 `focusTo`）

| 情況 | `focusTo` |
| --- | --- |
| Hero Scroll Cue → About | About 段落 |
| About 點題目 | 不給 |
| About NEXT → Projects | Projects 段落 |
| Projects 釘住模式 →、點進度線 | 不給 |
| NEXT → 職涯軌跡 | Career 段落 |
| 浮層章節小圓點 | 該章節 |
| 浮層精簡頂列回頂端 | 浮層開頭 |
| BACK TO TOP（捲到 0） | Hero 段落 |
| 導覽列、手機選單 | 該段落（手機選單與 08 的衝突由 12 決定） |
| 模式切換、直接打開作品網址 | 不給 |

### 6. 開發用測試頁 `src/pages/DevScrollPage.vue`（`/dev/scroll/`）

- `src/router/routes.js`：在既有 `import.meta.env.DEV` 判斷內加入 `/dev/scroll/`（動態 import），寫法同 `/dev/brush/`；build 不產生。
- 檔頭中文註解：用途與「只供手動確認，不屬於正式網站」。
- 內容：
    1. 五個假段落（`id` 不得與首頁相同，例如加 `dev-` 前綴），每段 `min-block-size: 100dvh`。每段內放一排按鈕：「前往（移焦點）」與「前往（不移焦點）」各五個目的地。
    2. 數字目的地按鈕「捲到 2.5 個畫面處」；「BACK TO TOP」（目的地 0、`focusTo` 第一段）。
    3. 模擬浮層：一個固定高度（例如 60dvh）、`overflow-y: auto` 的框，上方一條 56px 高的頂列（一般排版，不黏住），內含四章（每章至少框高）。按鈕「跳第 3 章（偏移 56px）」「跳第 3 章（不偏移）」「回框頂端」；顯示到達後第 3 章標題距框頂端的實際 px。
    4. 狀態區（每段都看得到，或放在每排按鈕旁）：最近一次**實測**的距離（出發前與結束時的捲動位置差，換算畫面數，小數一位）與實際花費秒數（不得在頁面重算目的地或公式，避免重複實作；2026-12-06 修訂）、結果（`arrived`／`stopped`／`replaced`）、`document.activeElement` 的描述、`isMatched('reducedMotion')`、四個新 Token 讀到的值（`duration()`；`--ease-scroll` 顯示原始字串）、GSAP 是否已註冊五個外掛。
    5. 簡短操作說明：連點同一個、途中改點、途中滾輪、Tab＋Enter、開啟減少動態。
    6. 測試頁的 GSAP 只透過 `useMotion` 初始化（例如呼叫 `useMotion([], () => {})` 觸發註冊），不自行 `registerPlugin`。
- 測試頁不得使用白名單以外的禁用 CSS（沒有 `position: fixed／sticky`、`transform`）。

### 7. 測試

- `tests/exclusive-patterns.test.js`：
    - 加入四列（見〈專屬寫法〉）；`scrollTo` 一列以完整單字比對（清單可為單列指定比對方式），其他列不變。
    - 掃描範圍加入 `src/` 下的 `.scss`（原本只有 `.js`、`.vue`）；`*.test.js` 仍排除。
- 新增 `tests/smooth-scroll.test.js`（node 環境，只測不需要瀏覽器的部分）：
    - `scrollDuration`：距離 0＝基本時間；1 個畫面＝基本＋每畫面；超過上限時等於上限；三個值皆為 0 時為 0；`viewport` 為 0 時為 0。
    - `smoothScroll` 傳入錯誤的 `target`（字串、`null`）或 `offset` 不是數字時丟出錯誤（在碰到瀏覽器 API 前檢查）。
- `tests/use-motion.test.js`：現有測試若因曲線清單增加而需要調整才修改，否則不動。

## 不修改的範圍

- 任何段落與首頁占位、`src/main.js`、`src/App.vue`、`index.html`、`vite.config.js`、`package.json`（不新增或升級套件）
- Router `scrollBehavior`、網址與 `#段落`（07）、Projects 滑動模式橫向卡片列、Projects 對齊與拖曳（ScrollTrigger snap、Observer）
- `HighlighterBrush`、`paths.js`、`DownloadIcon`、`ResumeButton`、`/dev/brush/`、`/dev/resume/`
- 全站焦點框的樣子與顏色（待辦）

## 可修改的檔案

- `src/composables/smoothScroll.js`（新增）
- `src/composables/useMotion.js`
- `src/pages/DevScrollPage.vue`（新增）
- `src/router/routes.js`
- `tests/exclusive-patterns.test.js`
- `tests/smooth-scroll.test.js`（新增）
- `tests/use-motion.test.js`（僅限必要調整）

主 Agent 修改：`src/styles/_tokens.scss`（四個 Token）、`src/styles/_reset.scss`（焦點框例外）、文件。

## 分支

- 任務分支：`04-shared-scroll`（從 QF 建立）

## 風險

- 一般（不屬於 14+、不改建置設定）→ 驗收 Agent 用 Sonnet

## 使用的既有共用程式

- `useMotion.js`：`isMatched('reducedMotion')`、`duration()`、`ease()`、外掛註冊（不另外讀 CSS 變數、不另外 `registerPlugin`）

## 專屬寫法（共用工作單才填）

| 寫法 | 只能出現在 | 其他地方應改用 |
| --- | --- | --- |
| `ScrollToPlugin` | `src/composables/useMotion.js` | 外掛已註冊，透過 `smoothScroll` 使用 |
| `scrollTo` | `src/composables/smoothScroll.js` | `smoothScroll`（含 `window.scrollTo`、元素的 `scrollTo`、GSAP 的 `scrollTo`） |
| `scrollIntoView` | （任何檔案都不可） | `smoothScroll` |
| `scroll-behavior` | （任何檔案都不可，含 `.scss`） | `smoothScroll` |

不列入：讀取 `scrollTop`／`scrollLeft`、`preventScroll`。

`scrollTo` 一列以「完整單字」比對：`scrollTo` 後面緊接英文字母、數字或底線時不算（例如 `scrollTop`），其他列維持純文字比對（2026-12-06 修訂，使用者批准：原本的純文字比對會誤擋 `scrollTop`）。

## 禁用 CSS 例外

- 本次不使用白名單以外的禁用 CSS／補位置方式。
- 〈共用狀態規則〉例外（使用者 2026-12-06 批准）：`[data-scroll-target]:focus` 不顯示焦點框，見批准範圍第 4 點。

## Figma

- 無畫面。偏移量依據：桌機各段眉標約在段落頂端 112px（About `4:75`、Projects `5:22`、Career `5:285`、Contact `5:401`），導覽列 `4:16` 在 40–80px；手機 Mobile Nav 56px，About `102:1102` 眉標約 113px。

## 驗收清單

- [ ] `npm run lint:css`、`npm run test`、`npm run build` 通過
- [ ] `/dev/scroll/` 距離與時間：近距離（約 1 畫面）約 0.52 秒；遠距離到上限 1.8 秒；狀態區數字與公式一致
- [ ] 曲線為 `--ease-scroll`；四個 Token 值正確
- [ ] 途中滾輪／觸控板／鍵盤：立刻停下，結果 `stopped`，焦點不移
- [ ] 途中改點別的目的地：前一趟 `replaced`，從目前位置前往新目的地
- [ ] 連點同一個目的地：不重新開始、中途不頓
- [ ] 「移焦點」：到達後焦點在目的地，Tab 進入該段的下一個可操作項目；目的地不顯示焦點框，按鈕與連結的焦點顯示不受影響
- [ ] 「不移焦點」：焦點留在按鈕
- [ ] 數字目的地、BACK TO TOP（焦點到第一段）正確
- [ ] 模擬浮層：偏移 56px 時第 3 章標題距框頂端 56px（誤差 1px 內）；不偏移時為 0；只捲框、不捲網頁
- [ ] `prefers-reduced-motion` 開啟：`isMatched('reducedMotion')` 顯示 true，所有按鈕直接跳、結果 `arrived`、焦點照常移動
- [ ] 手機實機：網址列縮放時捲動不會提早停下（若會，回報後回到 Grill，不自行加規則）— **未驗證，移交第一個在正式頁面使用 `smoothScroll` 的段落工作單（預計 09 Hero 或 11 Contact）**（使用者 2026-12-06 決定）
- [ ] `/dev/brush/`、`/dev/resume/` 仍正常（`useMotion.js` 有改）
- [ ] `src/` 內四個專屬寫法只出現在允許的檔案；`dist` 內沒有 `dev/scroll`
- [ ] 新增的 composable 與測試頁已有中文註解（盤點表由主 Agent 更新）
- [ ] 文件同步檢查：AI 判讀項目（見 CLAUDE.md〈驗證 › 文件同步檢查〉）
- [ ] 「使用的既有共用程式」都有使用，沒有另外讀 CSS 變數或自行註冊外掛
- [ ] 移交後續：與釘住區段併用（spike-projects、13）、真正的作品浮層（14+）

## 實作回報（實作 Agent 填寫）

- 修改了什麼：新增 `src/composables/smoothScroll.js`（`smoothScroll`、測試用 `scrollDuration`；WeakMap 記住每個容器進行中的那一趟；同目的地 1px 內沿用原本那趟、焦點改用最新一次；不同目的地舊的一趟 `replaced` 後 kill；減少動態以 `gsap.set` 直接跳；`autoKill` 停下為 `stopped`；到達後依 `focusTo` 加 `tabindex="-1"`、`data-scroll-target` 並以 `preventScroll` 聚焦；參數檢查在碰瀏覽器 API 前完成）、`DevScrollPage.vue` 與 `/dev/scroll/` 路由（距離與秒數為實測值，不重算公式）、`tests/smooth-scroll.test.js`；`useMotion.js` 註冊五個外掛、曲線加 `scroll`；`exclusive-patterns` 加四列、掃描加入 `.scss`、單列可設 `wholeWord`（`scrollTo` 使用）。`tests/use-motion.test.js` 未改。主 Agent 修改 `_tokens.scss`（四個 Token）、`_reset.scss`（焦點框例外）。（實作 Agent：Sonnet，2026-12-06）
- 驗證結果：未執行 `npm` 指令（環境限制）。靜態檢查：以與測試相同的比對式掃描 `src/`（含 `.scss`），完整單字 `scrollTo` 只在 `smoothScroll.js`，`ScrollToPlugin` 只在 `useMotion.js`，`scrollIntoView`、`scroll-behavior` 沒有出現；比對式對 `scrollTop`、`scrollToPlugin` 為不符合，對 `scrollTo(`、`.scrollTo`、`scrollTo:` 為符合；既有九列在 `.scss` 出現 0 次；測試頁沒有禁用 CSS。主 Agent 已讀過新檔與差異，與工作單一致。
- 未解決／需主 Agent 確認：① 原本的純文字比對會誤擋 `scrollTop`，使用者決定 `scrollTo` 改為完整單字比對（2026-12-06，工作單已修訂）。② 測試頁原本重算距離與時間公式，改為實測值以免重複實作（2026-12-06，工作單已修訂）。③ `data-scroll-target` 在焦點移走後不移除，只影響焦點框顯示，維持現狀。④ 減少動態時 `gsap.set` 搭配捲動外掛是否正確跳到位置，需瀏覽器確認。⑤ 測試頁的 `--ease-scroll` 原始字串以 `getComputedStyle` 讀取，僅供顯示（工作單要求），不參與計算。
- 任務驗收修正（2026-12-06，驗收 Agent：Sonnet，非實作者）：① 測試頁原本寫出 `CustomEase` 字串，會讓專屬寫法測試失敗，改以小寫鍵名比對顯示外掛註冊狀態（並去掉 SplitText 鍵名的前導底線），13 列靜態掃描 0 違規。② `smoothScroll` 在參數檢查後先取 `ease('scroll')`，確保減少動態分支前外掛已註冊。重驗結論：有條件通過（npm 與瀏覽器項目未驗證）。使用者在 Mac 執行（2026-12-06）：`lint:css` 無錯誤；`test` 6 檔 75 項通過（docs-sync 34、exclusive-patterns 13、smooth-scroll 10、use-motion 9、highlighter-brush 6、public-files 3）；`build` 成功（首頁與 3 個作品頁）；`dist/dev` 不存在。`/dev/scroll/` 桌機瀏覽器檢查（含減少動態、`/dev/brush/`、`/dev/resume/`）使用者確認沒問題；手機實機未驗證，移交後續段落工作單。記錄不處理：動畫若被外部強制 kill（例如 `gsap.killTweensOf`），該趟的 Promise 不會 resolve，目前沒有這類呼叫者；測試頁模擬浮層框以 `outline` 當框線，蓋掉預設焦點框，僅開發頁。

## 整合驗收（主 Agent 依驗收 Agent 回報填寫）

- 日期：2026-12-06（`QF` `959052c`，從 `b0c4542` 快轉合併；驗收 Agent：Sonnet，非實作者、非任務驗收者）
- 指令結果：使用者在 `QF` 執行，`npm run lint:css` 無錯誤；`npm run test` 6 檔 75 項通過；`npm run build` 成功（產生首頁與 3 個作品頁）。`QF` 與 `04-shared-scroll` 內容相同。
- 受影響的畫面：`useMotion.js` 的使用者為 `HighlighterBrush`、`/dev/brush/`、`/dev/scroll/` 與 `smoothScroll.js`；改動只多註冊 ScrollToPlugin、多一條 `scroll` 曲線（`--ease-scroll` 已定義，初始化不會丟錯），對外用法不變。`smoothScroll` 目前只有 `/dev/scroll/` 使用，沒有正式段落使用。`/dev/resume/` 不依賴兩者。三個 dev 路由仍只在 DEV。桌機瀏覽器項目已於任務分支由使用者確認；手機實機未驗證，移交 09 或 11。
- 重複實作：無。`matchMedia`、`registerPlugin` 只在 `useMotion.js`；完整單字 `scrollTo` 只在 `smoothScroll.js`；`scrollIntoView`、`scroll-behavior`、`IntersectionObserver`、`keydown` 未出現；`BASE_URL` 只在 `paths.js` 與 `main.js`；`getComputedStyle` 只在 `useMotion.js` 與測試頁（顯示 `--ease-scroll` 原始字串，工作單要求）；測試頁沒有自算捲動時間或自行 tween 捲動位置。
- 文件：`QF` 上盤點表含 `smoothScroll`、`DevScrollPage`；版本紀錄 0.0.13 一句話、工作單 04；規格書 §2、§4.1、§4.4、§5.1、§5.6、§5.7，DESIGN.md 動態 Token 與焦點框例外，CLAUDE.md composables 定義，開發規劃、待辦清單皆與程式一致，與 VIBE_CODING_RULES.md 無矛盾。記錄不處理：`data-scroll-target` 不移除；動畫被外部強制 kill 時 Promise 不 resolve（目前無此呼叫者）。
