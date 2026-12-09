# 工作單 08：共用對話框（焦點鎖定、Esc、背景鎖捲動、關閉後焦點返回）＋順帶修正 02 筆刷

<!-- 規則見 CLAUDE.md〈分工〉一節。狀態欄只能由主 Agent 在使用者明確批准後填寫。 -->

狀態：✅ 已批准（Irene，2026-12-09）

## 批准範圍

本工作單分兩次提交，**先完成並提交第 1 部分，再開始第 2 部分**；兩部分的檔案不得混在同一次提交。

### 第 1 部分：修正 02 筆刷（第 1 次提交）

- `HighlighterBrush.vue`：`:global(.has-js) .highlighter-brush__stroke` 改為 `:global(.has-js .highlighter-brush__stroke)`（Vue scoped 會把 `:global(…)` 後面的選擇器丟掉，有 JS 時筆刷開頁未先保持未畫）。
- `.stylelintrc.json`：加入 `selector-disallowed-list`，擋下「`:global(…)` 的括號後面還接著選擇器」的寫法（例如 `:global(.a) .b`、`:global(.a).b`），附中文訊息；`:global(.a .b)`（整串包在括號內，如 `ScrollCueDock.vue`）不得被擋。
- 實作時確認：巢狀寫法 `:global(.has-js) { .x { … } }` 是否也會被 Vue 丟掉後半段；只確認並回報，不自行加規則。（已確認會被丟掉，Stylelint 擋不到。）
- 追加（M2b，使用者 2026-12-09 批准）：新增 `tests/style-rules.test.js`，讀取 `src/` 下所有 `.vue` 的 `<style>` 原始碼，找出「`:global(…)` 後面緊接 `{`，且該區塊內還有巢狀的 `{`」的寫法，出現即失敗並顯示檔名與中文說明。現有檔案不得被誤擋。

### 第 2 部分：共用對話框 `AppDialog`（第 2 次提交）

Grill 決定（2026-12-09）：

| # | 決定 |
| --- | --- |
| U1 | 手機選單（12）、作品浮層、大圖（14+）都使用：焦點鎖定、Esc、背景鎖捲動、關閉後焦點返回 |
| D1 | 用原生 `<dialog>`＋`showModal()`（瀏覽器負責背景不能點／不能 Tab／螢幕閱讀器不念、Esc 只關最上層、放到最上層） |
| F1 | 做成元件 `src/components/AppDialog.vue` |
| L1 | 下層關閉時（例如大圖開著時浮層被瀏覽器上一頁關掉），上層一起關 |
| K1＋K2 | 鎖捲動：在目標寫入行內樣式 `overflow: hidden`（預設目標整個網頁 `html`，可指定捲動框；以「目標 → 層數、原本的行內值」計數，歸零才還原）；`html` 一直 `scrollbar-gutter: stable`（主 Agent 改 `_reset.scss`）；`<dialog>` 加 `overscroll-behavior: contain`。捲動位置不變 |
| P5 | 打開時：對話框內有 `[data-dialog-start]` 的元素就聚焦它（沒有 tabindex 時補 `tabindex="-1"`，`preventScroll`）；沒有就照瀏覽器預設（第一個可操作元素） |
| R1 | `[data-dialog-start]` 聚焦時不畫焦點框（主 Agent 改 `_reset.scss`） |
| G2 | 打開時記住打開者（`document.activeElement`）；關閉時依 `returnFocus`：未給（null）＝回到打開者；元素＝回到該元素；`false`＝不移。一律 `preventScroll` |
| C2 | 元件不自行決定關閉：Esc／Android 返回（`cancel` 事件，可攔時 `preventDefault`）與點遮罩發出 `close-request`；瀏覽器強制關閉（`cancel` 不可取消或未經元件而關閉）時元件補做解鎖、還焦點並發出 `closed` |
| N1 | `label`（文字，輸出 `aria-label`）與 `labelledby`（id，輸出 `aria-labelledby`）擇一必填，兩者都沒有時丟出錯誤 |
| J1 | 不支援「建置時就打開」；沒有 JS 時對話框一律關閉（作品網址沒有 JS 時的內容移交 14+） |
| X1～X5 | 專屬寫法 6 列（見下方） |
| T1 | 開發用測試頁 `/dev/dialog/` |
| H4 | Stylelint 防 `:global(…) 選擇器`（第 1 部分） |

**元件介面（批准項目 ②）：**

- props
    - `open`：Boolean，必填。true 時打開、false 時關閉（由使用處控制）。
    - `label`：String；`labelledby`：String。擇一必填（N1）。
    - `closeOnBackdrop`：Boolean，預設 false。true 時點對話框框外（按下與放開都在 `<dialog>` 的方框外）發出 `close-request('backdrop')`；從框內拖到框外放開不算。
    - `lockTarget`：Element，預設 null＝整個網頁（`document.documentElement`）。大圖傳浮層的捲動框。
    - `returnFocus`：Element／false／null，預設 null（G2）；關閉當下讀取。
- emits
    - `close-request`，參數 `'cancel'`（Esc、Android 返回等瀏覽器的關閉要求）或 `'backdrop'`。
    - `closed`，參數 `'browser'`（瀏覽器強制關閉）或 `'parent'`（下層關閉而一起關）。使用處收到後把自己的狀態同步為關閉。
- slot：預設 slot 為對話框內容。
- expose：`el`（`<dialog>` 元素），供 14+ FLIP 與 `lockTarget` 使用。
- 使用處的 `class` 等屬性落在根元素 `<dialog>` 上。

**元件行為：**

1. `open` 變為 true（onMounted 後才執行；建置時不執行）：記住打開者 → `showModal()` → 鎖捲動（層數 +1）→ P5 聚焦。
2. `cancel` 事件：可取消時 `preventDefault()` 並發出 `close-request('cancel')`；不可取消時不攔，由 `close` 事件處理。
3. `close` 事件且不是元件自己呼叫 `close()` 造成的（瀏覽器強制）：先關上層（L1）→ 解鎖 → 依 `returnFocus` 還焦點 → 發出 `closed('browser')`。
4. `open` 變為 false：先通知所有開著的上層一起關（上層：發出 `closed('parent')`、解鎖、**不還焦點**）→ `close()` → 解鎖 → 依 `returnFocus` 還焦點。
5. 上下層關係以 provide／inject 傳遞（元件樹中的上層 `AppDialog`）。
6. 元件卸載時仍開著：關閉、解鎖、焦點回到打開者。
7. 不使用 `keydown`。
8. 元件樣式（scoped）：`<dialog>` 的 padding、border 歸零，`max-inline-size`、`max-block-size` 不限制，`overscroll-behavior: contain`。不寫 `position`、`z-index`、`transform`。顏色、尺寸、`::backdrop` 由使用處設定。

**開發用測試頁 `/dev/dialog/`（T1）：**

1. 背景：五段 `SectionShell`（依 `sections.js`），每段至少一屏，可捲動；背景跟首頁一樣有方格紙。頁面上方放操作按鈕與關閉紀錄（一般文件流，不黏住）。
2. 模擬手機選單：蓋滿全螢幕（寬 100%、高 `100dvh`）、`.grid-paper`、深淺與背景相反（背景淺時選單標 `data-theme="dark"`）；內有 ×、5 個段落項目、`ResumeButton`。點段落項目時可切換兩種做法：「正常關閉（焦點回打開按鈕）後 `smoothScroll` 到段落並聚焦」與「`returnFocus=false` 關閉後交給 `smoothScroll`」。
3. 模擬浮層：寬 1024 以上置中 90vw（1440 以上 75vw）、高度不超過畫面、`closeOnBackdrop`、遮罩墨紫半透明（用既有 Token 與 color-mix，不新增 Token）；1024 以下全螢幕。內容很長、在浮層內捲動；開頭標題帶 `data-dialog-start`，以 `labelledby` 命名；內有 × 與數張「小圖」按鈕。另有「模擬直接打開網址」按鈕（打開前先把焦點移到頁面開頭，關閉時 `returnFocus` 指定背景中的一張假卡片）。
4. 模擬大圖：開在浮層上（`lockTarget` 為浮層的 `<dialog>`），以 `label` 命名，內有 ×。浮層內另有「模擬瀏覽器上一頁」按鈕：先開大圖，再於 3 秒後由程式把浮層的狀態改為關閉（模擬 Router 關閉浮層）。
5. 關閉紀錄：每次事件一行，例如「浮層：要求關閉（cancel）」「浮層：已經被關了（browser）」「大圖：已經被關了（parent）」，以及關閉後焦點所在元素、目前各目標的鎖定層數。
6. 不屬於正式網站；路由只在 `npm run dev` 加入。

## 不修改的範圍

- `smoothScroll.js`、`useActiveSection.js`、`activeSection` store／utils、`ScrollCueDock.vue`、`ScrollCue.vue`、`SectionShell.vue`、`HomePage.vue`、`main.js`。
- 選單、浮層、大圖本身的外觀與開關動畫（12、14+）。
- 全站焦點框的樣子（仍未定）。
- `src/styles/` 與所有 `.md`（由主 Agent 修改）。

## 可修改的檔案

- 第 1 部分（實作 Agent）：`src/components/HighlighterBrush.vue`（只改上述一行）、`.stylelintrc.json`、`tests/style-rules.test.js`（新）
- 第 2 部分（實作 Agent）：`src/components/AppDialog.vue`（新）、`src/pages/DevDialogPage.vue`（新）、`src/router/routes.js`（只加 `/dev/dialog/` 一列）、`tests/exclusive-patterns.test.js`（只加下方 6 列）
- 主 Agent：`src/styles/_reset.scss`、`src/styles/_tokens.scss`（刪除 `--z-menu`、`--z-overlay`、`--z-lightbox`）、`專案規格書.md`、`DESIGN.md`、`待辦清單.md`、本工作單

## 分支

- 任務分支：08-shared-dialog（從 QF 建立）

## 風險

- 高（驗收 Agent 用 Opus；使用者 2026-12-09 批准）

## 使用的既有共用程式

- `SectionShell`、`.grid-paper`、`sections.js`（測試頁背景與模擬選單）
- `smoothScroll`（測試頁模擬選單點段落）
- `ResumeButton`（測試頁模擬選單）

## 專屬寫法（共用工作單才填）

| 寫法 | 允許的檔案 | 應改用 |
| --- | --- | --- |
| `showModal` | `src/components/AppDialog.vue` | AppDialog |
| `<dialog` | `src/components/AppDialog.vue` | AppDialog |
| `style.overflow` | `src/components/AppDialog.vue` | AppDialog 的 lockTarget（鎖捲動） |
| `scrollbar-gutter` | `src/styles/_reset.scss` | 已在 html 設定 |
| `role="dialog"` | 無（全站不得出現） | AppDialog（原生對話框） |
| `aria-modal` | 無（全站不得出現） | AppDialog（原生對話框） |

## 禁用 CSS 例外

- 本次不使用白名單以外的禁用 CSS／補位置方式（對話框位置由瀏覽器最上層處理；`overflow: hidden` 不在禁用清單）。實作中若發現需要，停止並回報。

## Figma

- 手機選單：`79:875`（Mobile Menu）、`79:820`（Mobile Nav）
- 作品浮層：桌機 `5:132`（文字版 `39:502`）、手機開頭 `95:629`、捲動後 `95:704`、註解 `5:257`
- 測試頁只對照位置、大小與疊層，不做細部外觀。

## 驗收清單

第 1 部分：

- [ ] `npm run lint:css`、`npm run test`、`npm run build` 通過
- [ ] `HighlighterBrush.vue` 改為 `:global(.has-js .highlighter-brush__stroke)`；`/dev/brush/` 開頁時五個筆刷都是未畫，四個動作正常
- [ ] 暫時把那行改回舊寫法時 `npm run lint:css` 失敗並顯示中文訊息；`ScrollCueDock.vue` 不受影響（確認後還原）
- [ ] 巢狀 `:global(.a) { .b {} }` 的編譯結果已回報
- [ ] 暫時在任一 `.vue` 寫入巢狀 `:global(.a) { .b {} }` 時 `npm run test` 失敗並顯示檔名（確認後還原）；目前所有檔案通過

第 2 部分：

- [ ] `npm run lint:css`、`npm run test`（預估 132 項：專屬寫法 30、文件同步 48、style-rules 1）、`npm run build` 通過；build 不產生 `/dev/dialog/`
- [ ] 打開選單／浮層／大圖：Tab、Shift＋Tab 都不會走到背景；VoiceOver 念出名稱並不會讀到背景
- [ ] 浮層打開時焦點在標題、不畫框；選單與大圖打開時焦點在 ×
- [ ] Esc：大圖開著時只關大圖；再按關浮層；關閉紀錄顯示「要求關閉（cancel）」或「已經被關了（browser）」
- [ ] 點遮罩（1024 以上）關浮層；從浮層內拖到框外放開不關
- [ ] 背景鎖住：滾輪、觸控板、鍵盤在背景／遮罩上都不會捲動網頁；浮層內可捲；大圖開著時浮層不能捲，關大圖後可捲；關閉後網頁停在原位置
- [ ] 一直顯示捲軸的設定下（macOS「顯示捲軸：永遠」），打開時背景不左右跳動
- [ ] 焦點返回：選單回打開按鈕；浮層回打開按鈕或指定的假卡片（模擬直接打開）；大圖回小圖；`returnFocus=false` 時不移；返回時頁面不捲動
- [ ] 模擬瀏覽器上一頁：大圖與浮層一起關，紀錄顯示大圖「已經被關了（parent）」，焦點回到浮層的打開者
- [ ] 選單點段落的兩種做法都能讓焦點最後停在該段落
- [ ] 少給名稱時開發頁面出現錯誤（暫時改測試頁確認後還原）
- [ ] 手機 375（內建瀏覽器模擬與 iPhone 實機 `npm run dev -- --host`）：網址列收起時背景是否仍鎖住；結果寫入實作回報
- [ ] Android 返回鍵（有裝置時）：關閉最上層、不離開頁面；沒有裝置時列為未驗證
- [ ] Chrome、Safari 各試：直接打開後不點任何東西按 Esc／從按鈕打開後馬上按 Esc／點過浮層後按 Esc，記錄是被攔下還是強制關閉
- [ ] `prefers-reduced-motion` 開啟時行為不變（08 本身沒有動畫）
- [ ] 新增的元件、測試頁有中文註解（盤點表由主 Agent 更新）
- [ ] 文件同步檢查：AI 判讀項目（見 CLAUDE.md〈驗證 › 文件同步檢查〉）
- [ ] 「使用的既有共用程式」都有使用，沒有另外寫一份相同功能；`src/` 搜尋 `keydown` 為 0 筆

## 實作回報（實作 Agent 填寫）

- 修改了什麼：
- 驗證結果：
- 未解決／需主 Agent 確認：

## 整合驗收（主 Agent 依驗收 Agent 回報填寫）

- 日期：
- 指令結果：
- 受影響的畫面：
- 重複實作：
- 文件：
