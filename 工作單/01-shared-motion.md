# 工作單 01：shared-motion

<!-- 規則見 CLAUDE.md〈分工〉一節。狀態欄只能由主 Agent 在使用者明確批准後填寫。 -->

狀態：☑️ 已完成（2026-12-05）（✅ 已批准：Irene，2026-12-05）

## 批准範圍

建立全站唯一的動態基礎 `src/composables/useMotion.js`，並以測試防止重複實作。

1. **條件**：只涵蓋四個，名稱固定為 SCSS mixin 名稱的駝峰寫法：

    | 名稱 | 查詢字串 | 對應 `_breakpoints.scss` mixin |
    | --- | --- | --- |
    | `reducedMotion` | `(prefers-reduced-motion: reduce)` | `reduced-motion` |
    | `finePointer` | `(any-pointer: fine)` | `fine-pointer` |
    | `hover` | `(hover: hover)` | `hover` |
    | `aboutPinned` | `(min-width: 1024px) and (min-height: 720px)` | `about-pinned` |

    （2026-12-15 註：13 改為 `aboutColumns`、`(min-width: 900px)`、mixin `about-columns`，見 `工作單/13-about.md` 追加 13）

    寬度條件（900／1024／1200／1440）與 forced-colors 不在範圍內，由 CSS mixin 處理。
2. **初始化（只做一次）**：第一次被呼叫時（必定在 `onMounted` 之後），`gsap.registerPlugin` 註冊 ScrollTrigger、Observer、SplitText、CustomEase 四個外掛，並以 CustomEase 依 `--ease-standard`、`--ease-pop` 的 `cubic-bezier()` 值建立曲線。之後的呼叫直接沿用。不得註冊其他外掛。
3. **`useMotion(conditionNames, setup)`**：在元件 setup 中呼叫。
    - `conditionNames`：四個名稱中的若干個（陣列）；名稱不在四個之內時丟出錯誤。
    - 於 `onMounted` 初始化後，以 `gsap.matchMedia` **只登記傳入的條件**，執行 `setup`，傳入物件 `{ 名稱: 是否成立 }`；`setup` 可回傳清除函式。
    - 傳入的條件任一改變時，由 `gsap.matchMedia` 拆除並還原後重新執行 `setup`；未傳入的條件改變時不重跑。
    - `onUnmounted` 時 `revert()`，拆除該段所有動畫。
4. **`isMatched(name)`**：只在瀏覽器呼叫（事件處理或 `onMounted` 之後），回傳四個條件之一當下是否成立（true／false）；不監聽。名稱錯誤時丟出錯誤。
5. **`duration(name)`**：讀取 CSS 變數 `--duration-${name}`（例如 `duration('brush')`），回傳秒數；每次呼叫時才讀，減少動態時得到 0。變數不存在或不是 `ms` 單位時丟出錯誤。
6. **`ease(name)`**：回傳對應 `--ease-${name}` 的 CustomEase 曲線，供 GSAP 的 `ease` 使用；名稱不存在時丟出錯誤。
7. **測試用匯出**（註解標明「供測試使用，各段不使用」）：`MOTION_QUERIES`（四個名稱與查詢字串）、`toSeconds`（例如 `'600ms'` → 0.6、`'0ms'` → 0）。
8. **專屬寫法檢查** `tests/exclusive-patterns.test.js`：
    - 一張清單：寫法 → 允許出現的檔案 → 應改用什麼。本工作單放三列（見〈專屬寫法〉）；之後的共用工作單往同一份清單新增。
    - 掃描 `src/` 下所有 `.js`、`.vue`（`*.test.js` 除外），寫法出現在允許的檔案以外即失敗，訊息列出寫法、檔案、行號與應改用的共用程式。
    - 純文字比對，註解中出現也算。
9. **動態測試** `tests/use-motion.test.js`：
    - `MOTION_QUERIES` 四個字串與 `_breakpoints.scss` 對應 mixin 的 `@media` 內容完全一致；不一致時列出條件名稱與兩邊的值。
    - `toSeconds` 換算正確。
    - `useMotion`、`isMatched` 傳入錯誤名稱時丟出錯誤（不需要瀏覽器即可檢查的部分）。
10. **減少動態原則**（記錄於註解，01 本身不實作各段行為）：減少動態只關掉時間型動畫（自動播放、循環、轉場），直接套用最終狀態；版型結構（釘住、模式）照其他條件決定。各段在自己的 `setup` 中依 `reducedMotion` 分支處理。

## 不修改的範圍

- `src/styles/` 全部（`_tokens.scss` 的減少動態歸零已存在）
- `src/main.js`、`src/App.vue`、`src/pages/HomePage.vue`、`vite.config.js`、`package.json`（不新增或升級套件）
- 任何畫面與段落；不實作任何段落的動畫
- 不註冊 Flip、ScrollToPlugin、DrawSVGPlugin、Draggable、InertiaPlugin 等其他外掛（由各工作單決定）

## 可修改的檔案

- `src/composables/useMotion.js`（新增）
- `tests/exclusive-patterns.test.js`（新增）
- `tests/use-motion.test.js`（新增）

## 分支

- 任務分支：`01-shared-motion`（從 QF 建立）

## 風險

- 一般（不屬於 14+；只新增檔案、不動建置設定）→ 驗收 Agent 用 Sonnet

## 使用的既有共用程式

- 無

## 專屬寫法（共用工作單才填）

| 寫法 | 只能出現在 | 其他地方應改用 |
| --- | --- | --- |
| `matchMedia` | `src/composables/useMotion.js` | `useMotion`（持續監聽）或 `isMatched`（當下問一次） |
| `registerPlugin` | `src/composables/useMotion.js` | 透過 `useMotion` 使用，外掛已註冊 |
| `CustomEase` | `src/composables/useMotion.js` | `ease(name)` |

讀取 `--duration-*`／`--ease-*` 的 JS 寫法不列入自動檢查，由驗收 Agent 閱讀判斷。

## 禁用 CSS 例外

- 本次不使用白名單以外的禁用 CSS／補位置方式（本工作單不寫任何樣式）

## Figma

- 桌機節點：無（沒有畫面）
- 手機節點：無

## 驗收清單

- [ ] `npm run lint:css`、`npm run test`、`npm run build` 通過（build 證明建置時不會執行 GSAP）
- [ ] 桌機 1440、手機 375 截圖對照 Figma：不適用（無畫面）
- [ ] 鍵盤操作與 `:focus-visible`：不適用（無畫面）
- [ ] `prefers-reduced-motion`：自動測試涵蓋查詢字串；瀏覽器行為**未驗證，移交 02（原預定 05）**
- [ ] 瀏覽器行為（註冊外掛、依條件建立與重建、只重跑挑選的條件、讀 Token）**未驗證，移交 02（原預定 05）**（`isMatched` 另於 04（原預定 03）驗證；`aboutPinned`、`finePointer` 於 13 與 Projects 驗證）
- [ ] `src/` 內除 `useMotion.js` 外沒有出現三個專屬寫法
- [ ] 只註冊四個外掛
- [ ] 新增的 composable 與測試已有中文註解（盤點表由主 Agent 更新）
- [ ] 文件同步檢查：AI 判讀項目（見 CLAUDE.md〈驗證 › 文件同步檢查〉）
- [ ] 「使用的既有共用程式」：無

## 實作回報（實作 Agent 填寫）

- 修改了什麼：新增 `useMotion.js`（`useMotion`、`isMatched`、`duration`、`ease`，測試用 `MOTION_QUERIES`、`toSeconds`）、`tests/exclusive-patterns.test.js`、`tests/use-motion.test.js`。實作判斷兩處：額外登記永遠成立的 `_base: 'all'` 查詢，讓挑選的條件全不成立時 setup 仍執行（GSAP 預設不執行；用保留鍵 `all` 會多餘重跑）；CustomEase 不接受 `cubic-bezier()` 字串，改傳四個數字。主 Agent 已讀 GSAP 原始碼確認。
- 驗證結果：實作 Agent 無法執行 npm，lint／test／build 待使用者在 Mac 執行；靜態檢查：`src/` 內三個專屬寫法只出現在 `useMotion.js`。瀏覽器行為未驗證，移交 02（原預定 05）。
- 未解決／需主 Agent 確認：Node 環境載入 GSAP 外掛未實測（原始碼頂層有 `typeof window` 保護）；`ease('pop')` 的 y 值 1.6 超出 0–1，曲線未在瀏覽器確認。

## 整合驗收（主 Agent 依驗收 Agent 回報填寫）

- 日期：2026-12-05（QF `4fc9196`）
- 指令結果：`lint:css` 無錯誤；`test` 3 檔 38 項通過；`build` 成功，產生首頁與三個作品頁。
- 受影響的畫面：無。`src/` 中尚無檔案使用 `useMotion`。瀏覽器行為未驗證，依本工作單移交 02（原預定 05）（`isMatched` 另於 04（原預定 03））。
- 重複實作：無。`matchMedia`、`registerPlugin` 只在 `useMotion.js`；`BASE_URL` 只在 `src/main.js`（Router base，合理）；`scrollTo`、`IntersectionObserver`、`keydown` 未出現；沒有其他檔案讀取動態 Token。
- 文件：`專案規格書.md` §4.1、§7 盤點（`useMotion`）、§9 版本紀錄 0.0.10（工作單 01）皆已包含。
