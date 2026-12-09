# 工作單 08：共用對話框（焦點鎖定、Esc、背景鎖捲動、關閉後焦點返回）＋順帶修正 02 筆刷

<!-- 規則見 CLAUDE.md〈分工〉一節。狀態欄只能由主 Agent 在使用者明確批准後填寫。 -->

狀態：☑️ 已完成（2026-12-09）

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
| G2 | 打開時記住打開者（`document.activeElement`；焦點不在任何元素上時，改用最後一次滑鼠／手指按下的按鈕或連結，見追加 S2）；關閉時依 `returnFocus`：未給（null）＝回到打開者；元素＝回到該元素；`false`＝不移。一律 `preventScroll` |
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
6. 元件卸載時仍開著：關閉、解鎖、依 `returnFocus` 還焦點（未給時回到打開者）。原本寫「焦點回到打開者」，使用者 2026-12-09 決定改為配合程式：與一般關閉的規則（G2）一致；若固定回到打開者，元件被移除時會無視使用處指定的去向（例如 `false`＝不移）。
7. 不使用 `keydown`。
8. 元件樣式（scoped）：`<dialog>` 的 padding、border 歸零，`max-inline-size`、`max-block-size` 不限制，`overscroll-behavior: contain`。不寫 `position`、`z-index`、`transform`。顏色、尺寸、`::backdrop` 由使用處設定。

**追加 S2（使用者 2026-12-09 批准）：** Mac 的 Safari、Firefox 用滑鼠點按鈕時按鈕不會得到焦點，打開者會是空的。元件在模組層級加一個全頁的 `pointerdown` 監聽（capture、passive，全站只加一次），記下按下位置往上最近的按鈕或連結（`button, a[href]`；實作初版多收了 `summary` 與任何有 `tabindex` 的元素，任務驗收發現超出批准範圍，使用者 2026-12-09 決定收窄）；打開時 `document.activeElement` 是 `body`（或沒有）時，改用這個元素當打開者（仍在文件中才用）。

**開發用測試頁 `/dev/dialog/`（T1）：**

1. 背景：五段 `SectionShell`（依 `sections.js`），每段至少一屏，可捲動；背景跟首頁一樣有方格紙。頁面上方放操作按鈕與關閉紀錄（一般文件流，不黏住）。
2. 模擬手機選單：蓋滿全螢幕（寬 100%、高 `100dvh`）、`.grid-paper`、深淺與背景相反（背景淺時選單標 `data-theme="dark"`）；內有 ×、5 個段落項目、`ResumeButton`。點段落項目時可切換兩種做法：「正常關閉（焦點回打開按鈕）後 `smoothScroll` 到段落並聚焦」與「`returnFocus=false` 關閉後交給 `smoothScroll`」。
3. 模擬浮層：寬 1024 以上置中 90vw（1440 以上 75vw）、高度不超過畫面、`closeOnBackdrop`、遮罩墨紫半透明（用既有 Token 與 color-mix，不新增 Token）；1024 以下全螢幕。內容很長、在浮層內捲動；開頭標題帶 `data-dialog-start`，以 `labelledby` 命名；內有 × 與數張「小圖」按鈕。另有「模擬直接打開網址」按鈕（打開前先把焦點移到頁面開頭，關閉時 `returnFocus` 指定背景中的一張假卡片）。
4. 模擬大圖：開在浮層上（`lockTarget` 為浮層的 `<dialog>`），以 `label` 命名，內有 ×。浮層內另有「模擬瀏覽器上一頁」按鈕：先開大圖，再於 3 秒後由程式把浮層的狀態改為關閉（模擬 Router 關閉浮層）。
5. 關閉紀錄：每次事件一行，例如「浮層：要求關閉（cancel）」「浮層：已經被關了（browser）」「大圖：已經被關了（parent）」，以及關閉後焦點所在元素、網頁（html）與浮層的行內 overflow 值（`hidden`＝鎖住；使用者 2026-12-09 批准以此取代顯示層數，層數是元件內部資料）。
6. 不屬於正式網站；路由只在 `npm run dev` 加入。
7. 追加（P-a，使用者 2026-12-09 批准）：使用者實測時發現，操作按鈕只在頁面頂端，捲到段落後打不開對話框，無法測「捲到中間打開、關閉後停在原位」。改為：背景每段的假卡片點了就打開浮層（像正式作品卡，打開者＝那張卡片）；每段開頭放一個「打開選單」按鈕（正式漢堡按鈕固定在畫面上方，測試頁不用 fixed／sticky，改為每段都有一個）。頂端的「打開浮層」「打開選單」「模擬直接打開網址」保留。

## 不修改的範圍

- `smoothScroll.js`、`useActiveSection.js`、`activeSection` store／utils、`ScrollCueDock.vue`、`ScrollCue.vue`、`SectionShell.vue`、`HomePage.vue`、`main.js`。
- 選單、浮層、大圖本身的外觀與開關動畫（12、14+）。
- 全站焦點框的樣子（仍未定）。
- `src/styles/` 與所有 `.md`（由主 Agent 修改）。

## 可修改的檔案

- 第 1 部分（實作 Agent）：`src/components/HighlighterBrush.vue`（只改上述一行）、`.stylelintrc.json`、`tests/style-rules.test.js`（新）
- 第 2 部分（實作 Agent）：`src/components/AppDialog.vue`（新）、`src/pages/DevDialogPage.vue`（新）、`src/router/routes.js`（只加 `/dev/dialog/` 一列）、`tests/exclusive-patterns.test.js`（加下方 6 列；另依任務驗收問題 A，比對函式加「寫法前面緊接英文字母、數字、底線或 `-` 時不算」的選項（`wordStart`），只在既有 `scroll-behavior` 列打開，避免誤擋 K2 的 `overscroll-behavior`，使用者 2026-12-09 批准 A2）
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
- [ ] 打開選單／浮層／大圖：Tab、Shift＋Tab 都不會走到背景（原生對話框可以走到瀏覽器本身的分頁、網址列，繼續按會回到對話框，屬正常）；VoiceOver 念出名稱並不會讀到背景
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

- 修改了什麼：第 1 部分（提交 8663d24）：`HighlighterBrush.vue` 改為 `:global(.has-js .highlighter-brush__stroke)`；`.stylelintrc.json` 加 `selector-disallowed-list`（`:global(…)` 括號後再接選擇器即報錯，括號內允許一層巢狀括號）；新增 `tests/style-rules.test.js`（巢狀 `:global(…) { .x {} }`）；DESIGN §11。第 2 部分：新增 `AppDialog.vue`（介面與行為照批准範圍；另加「打開前讓打開者失去焦點，避免瀏覽器自己還焦點蓋掉 returnFocus」與追加 S2 的全頁按下監聽）、`DevDialogPage.vue`、`routes.js` 一列、專屬寫法 6 列（並依任務驗收問題 A 在比對函式加 `wordStart` 選項，只用於 `scroll-behavior` 列）；測試頁的「模擬上一頁」計時器在浮層關閉與卸載時清除；主 Agent 改 `_reset.scss`、`_tokens.scss`、規格書 §4.8／§5.4／盤點表／版本紀錄、DESIGN、待辦。
- 驗證結果：第 1 部分：使用者 Mac 上 `lint:css` 無錯誤、`test` 122 項通過、`build` 成功；故意寫入巢狀違規時 `style-rules` 失敗並指出檔名行號；主 Agent 在內建瀏覽器確認 `/dev/brush/` 開頁 13 條筆刷皆未畫、show／hide／draw 正常；Vue 編譯確認巢狀寫法也會只剩 `.has-js`。第 2 部分（主 Agent 內建瀏覽器 Chrome，窗格隱藏）：浮層打開焦點在標題、無焦點框、html 鎖住、捲軸預留生效；Tab 9 次不離開浮層；大圖焦點在 ×、鎖浮層；Esc 依序只關最上層、焦點回小圖與打開按鈕、解鎖；選單全螢幕格線、焦點在 ×；模擬 S2（焦點在 body 時以按下的按鈕為打開者）焦點正確回到按鈕。實作 Agent 以 node 執行 stylelint 全專案通過、compiler-sfc 編譯與 SSR 渲染（無 open 屬性、無錯誤）、jsdom 邏輯測試。使用者 Mac：第 2 部分 `lint:css` 無錯誤、`test` 132 項通過、`build` 4 頁且無 `dev/dialog`；Chrome 實測測試頁 14 項全部符合（Tab 可走到瀏覽器分頁、網址列再回到浮層，不會進到背景；「模擬直接打開網址」與打開後馬上按 Esc 都是「要求關閉（cancel）」，因為模擬按鈕本身是一次點擊，真正一開頁就打開的情況測試頁模擬不出來）。主 Agent 確認少給名稱時頁面出現錯誤（已還原）。任務驗收（Opus）初驗不通過（專屬寫法誤擋 overscroll-behavior、S2 範圍），修正後複驗有條件通過。未驗證（使用者 2026-12-09 決定先不測，移交 12、14+）：Mac Safari／Firefox 滑鼠點開後焦點返回（S2）、VoiceOver、iPhone 網址列收起時背景是否鎖住、Android 返回鍵、macOS「顯示捲軸：永遠」時不左右跳動。
- 未解決／需主 Agent 確認：① Chrome 實測：用程式打開浮層（模擬直接打開）後開大圖再按 Esc，兩層一次一起關（防濫用規則，元件收尾正確），已記入規格 §4.8、§5.4 與待辦移交 14+。② 測試頁以「html 與浮層的行內 overflow 值」顯示鎖定狀態，未顯示層數（使用者 2026-12-09 批准，工作單已改）。③ `lastPressed` 沒有時間限制：焦點在 body 且不是由按下打開時，可能回到較早按過的按鈕（工作單未要求處理）。④ `returnFocus` 指定的元素不在文件中時不移焦點。

## 整合驗收（主 Agent 依驗收 Agent 回報填寫）

- 日期：2026-12-09（QF＠a10be95，驗收 Agent：Opus）
- 指令結果：使用者在 QF 執行 `npm run lint:css` 無錯誤、`npm run test` 10 檔 132 項通過、`npm run build` 成功（4 頁，無 `dev/dialog`）。驗收 Agent 另以 node 執行 stylelint（23 檔 0 警告）、compiler-sfc＋sass 編譯（HighlighterBrush 輸出 `.has-js .highlighter-brush__stroke`）、抽出 exclusive-patterns 30／style-rules 1／docs-sync 48／highlighter-brush 6 的邏輯皆通過。
- 受影響的畫面：主 Agent 內建瀏覽器確認 `/dev/brush/` 開頁 13 條筆刷皆未畫、`/dev/section/` 5 段格線皆 ✓、`/dev/scroll-cue/` 正常、首頁五段與 Scroll Cue 距右 24px；使用者在 Chrome 確認首頁捲動時網址 `#段落` 正常切換、版面與合併前相同，`/dev/active-section/` 的 current、isDark 正常。驗收 Agent 讀程式判斷 `html { scrollbar-gutter: stable }` 不影響 `gridOffset`、段落偵測、`ScrollCueDock` 位置；三個刪除的 z-index Token 無殘留。
- 重複實作：共用檔案以外無 `matchMedia`、`registerPlugin`、`scrollTo`、`BASE_URL`、`IntersectionObserver`、`keydown`、`role="dialog"`、`aria-modal`；`showModal`、`<dialog`、`style.overflow` 只在 AppDialog，`scrollbar-gutter` 只在 `_reset.scss`；閱讀判斷沒有其他地方自己鎖捲動或記住焦點。
- 文件：QF 的盤點表含 AppDialog、DevDialogPage，版本紀錄含 0.0.17、0.0.18；DESIGN、待辦、交叉引用一致。驗收提出的低嚴重度項目：規格 §4.8 補記「打開前讓打開者失去焦點」（已補）；常駐捲軸時遮罩可能蓋不到右側捲軸那條、`AppDialog.vue` 的 lockTarget 註解寫「浮層的對話框元素」與規格「浮層的捲動框」用詞不同（皆寫入待辦）。結論：有條件通過，條件（QF 三個指令、首頁與 `/dev/brush/` 與合併前一致）已滿足。
