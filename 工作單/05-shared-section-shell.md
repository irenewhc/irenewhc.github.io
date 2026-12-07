# 工作單 05：shared-section-shell

<!-- 規則見 CLAUDE.md〈分工〉一節。狀態欄只能由主 Agent 在使用者明確批准後填寫。 -->

狀態：☑️ 已完成（2026-12-07）（✅ 已批准：Irene，2026-12-07）

## 批准範圍

建立全站共用的段落外框 `SectionShell` 與段落眉標 `SectionEyebrow`、段落清單 `src/data/sections.js`、全站方格紙樣式 `.grid-paper`，以及開發用測試頁 `/dev/section/`。09～13 各段直接使用，不另外寫。

### 0. Grill 決定（2026-12-07，使用者逐題決定）

| # | 題目 | 決定 |
| --- | --- | --- |
| 1 | 外框負責哪些 | 格線＋透明度、底色與 `data-theme`、段落 `id`、段落名稱：外框負責。眉標：外框提供、各段選用（Hero 不用）。左右邊界：各段自己留，一律 `--gutter`，只有要跑出邊界的元素例外 |
| 2 | 形式 | 兩個元件：`SectionShell.vue`（外框）＋ `SectionEyebrow.vue`（眉標，各段放在需要的位置） |
| 3 | 誰放外框 | 各段元件用 `<SectionShell id="about">` 當最外層（首頁占位段落暫由首頁包） |
| 4 | 段落清單 | 新增 `src/data/sections.js`，規格書 §2.1 整張表＋給螢幕閱讀器的名稱 `label` |
| 5 | 格線起算 | 整頁連續、從頁首起算，不改段落高度；JS 依每段在整頁的位置寫入格線位置。新增「整頁格線起點」Token `--grid-origin`（預設 0，之後依實際畫面微調） |
| 6 | Hero → About 交界 | 格線深淺在 Hero 底部漸變 1 格（`--grid-fade-cells`，之後用手機確認） |
| 7 | 只讓格線變淡 | 原色畫線，上面蓋一層由段落底色算出的半透明層（`color-mix()`）；背景拆成各自的屬性、底色另外一行 |
| 8 | 深色段格線 | 以 Figma 為準：`--color-purple-900`；新 Token `--color-page-grid` 跟著 `data-theme` 切換 |
| 9 | 眉標斜 2° | 獨立的 `rotate` 屬性（禁用 CSS 例外） |
| 10 | 眉標框往左凸出 | 獨立的 `translate` 屬性往左移「左內距」的距離，框裡的文字對齊左邊界（禁用 CSS 例外） |
| 11 | 眉標上方距離 | 新 Token `--section-top`：桌機 112px、手機 108px，各段自己用（之後微調） |
| 12 | 段落名稱 | 段落清單裡專門寫給螢幕閱讀器的名稱（五段含 Hero），用 `aria-label`；先用草稿 |
| 13 | 水平裁切 | 外框 `overflow-x: clip`（只裁左右） |
| 14 | 一屏 | 外框 `fullScreen` 開關：`min-block-size: 100dvh`；Contact 打開，Hero 由 09 決定 |
| 15 | Contact | 桌機、手機都至少一屏；拿掉版權列、BACK TO TOP 對齊格子中心的要求；版權列半透明底色移交 11 |
| 16 | 格線共用 | `src/styles/_grid-paper.scss` 的 `.grid-paper`，外框、手機選單（12）、About 手機帶狀區（13）共用 |
| 17 | 測試頁與專屬寫法 | 簡化的 `/dev/section/`（不放拉桿）＋首頁占位段落改用外框；專屬寫法 ①②③（見下） |
| — | JS 寫入格線位置 | 算禁用 CSS 例外，加入白名單（`SectionShell.vue`、13 About 手機帶狀區） |
| — | `overflow-x: clip` 專屬寫法 | 另允許 `src/pages/DevBrushPage.vue`（02 的開發用測試頁，已在使用） |

### 1. 段落清單 `src/data/sections.js`（新增）

- 檔頭中文註解：用途（規格書 §2.1 的正本；外框、段落偵測 07、導覽列 12 共用）、欄位說明。
- 匯出 `sections`（陣列，順序即頁面順序），每列欄位：`id`、`name`、`navLabel`（Hero 為 `null`）、`label`（給螢幕閱讀器的段落名稱）、`theme`（只有 Contact 寫 `'dark'`，其他不寫）。內容：

| `id` | `name` | `navLabel` | `label` | `theme` |
| --- | --- | --- | --- | --- |
| `hero` | Hero | `null` | 首頁開頭 | — |
| `about` | About | About | 關於我的思考方式 | — |
| `projects` | Projects | Projects | 作品 | — |
| `career` | Career & Skills | Skills | 職涯經歷與技能 | — |
| `contact` | Contact | Contact | 聯絡方式與履歷 | `dark` |

- 只放資料，不放函式。

### 2. 格線計算 `src/utils/grid.js`（新增）

- 檔頭中文註解：不依賴 Vue 的純函式。
- 匯出 `gridOffset(top, gridSize, origin = 0)`：回傳這一段第一條橫線離段落頂端幾 px，使整頁的線落在 `origin + k × gridSize`。公式：`((origin − top) % gridSize + gridSize) % gridSize`，結果四捨五入為整數 px；`gridSize` 不大於 0 時回傳 0。四捨五入後若等於 `gridSize`，回傳 0。
- 附中文用途說明。

### 3. 外框 `src/components/SectionShell.vue`（新增）

- 檔頭中文註解：用途、主要責任、限制（不改段落高度、不加左右邊界與上方空白；各段不得在外框上寫 `background` 簡寫；量測只在瀏覽器）。
- props：`id`（String，必填）、`fullScreen`（Boolean，預設 `false`）。
- setup 時以 `id` 在 `sections` 找這一段；找不到時 `throw new Error`（訊息寫出錯誤的 `id` 與可用的 `id` 清單），開發與建置都會失敗。
- 樣板：根元素 `<section>`，`:id`、`:data-theme="section.theme"`（沒有就不輸出屬性）、`:aria-label="section.label"`，class：`section-shell`、`grid-paper`、`section-shell--{id}`、`fullScreen` 時 `section-shell--full-screen`；`:style` 在量測後才寫入 `--grid-paper-offset`（量測前不寫，由 CSS 預設）；內容為預設 slot。
- 樣式（scoped）：
    - `.section-shell`：`overflow-x: clip`。
    - 各段透明度（填桌機值，手機 × 0.6 由 `.grid-paper` 自動處理）：`--hero` 為 `--grid-paper-opacity: 1`、`--grid-paper-fade-to: 0.5`；`--about`、`--projects`、`--career` 為 0.5；`--contact` 為 0.6。
    - `.section-shell--full-screen`：`min-block-size: 100dvh`。
    - 不得寫 `background` 簡寫、`position`、`transform`、左右內距、上方空白、高度。
- 格線位置（只在 `onMounted` 之後）：
    1. 量：`top` = 元素 `getBoundingClientRect().top + window.scrollY`；`gridSize`、`origin` = 從元素的 `getComputedStyle` 讀 `--grid-size`、`--grid-origin`，`parseFloat`（讀不到為 0）。
    2. 算：`gridOffset(top, gridSize, origin)`，寫入響應式的 offset，樣板輸出為 `--grid-paper-offset: {offset}px`。
    3. 重新計算：模組內共用**一個** `ResizeObserver` 觀察 `document.documentElement`（整頁大小改變：字型載入、視窗寬度、跨過 900px、手風琴展開、釘住區段）；回呼以 `requestAnimationFrame` 合併，下一個畫面更新所有已掛載的外框。第一個外框掛載時建立，最後一個卸載時 `disconnect`；每個外框卸載時從清單移除。`onMounted` 時先量一次。
- 每個函式附中文用途說明，涉及副作用時一併說明。

### 4. 眉標 `src/components/SectionEyebrow.vue`（新增）

- 檔頭中文註解：用途、擺放例外的說明。
- props：`number`（String，必填，例如 `'01'`）、`name`（String，必填，例如 `'ABOUT & THINKING'`）。
- 樣板：`<p class="section-eyebrow">{{ number }} // {{ name }}</p>`（「//」由元件加入）。
- 樣式（scoped）：
    - 元件變數 `--section-eyebrow-pad-x: 0.857em`（14px 時約 12px），上下內距 `0.286em`（約 4px）。
    - `inline-size: fit-content`；`font-family: var(--font-mono)`、`font-weight: 500`、`font-size: 0.875rem`、`line-height: calc(20 / 14)`、`letter-spacing: var(--tracking-md)`。
    - 字色 `--color-purple-800`；所在區塊 `[data-theme="dark"]` 時 `--color-white`。
    - `background-color: var(--color-page-bg)`；`box-shadow: 3px 3px 0 var(--color-signal)`（L 形線）。
    - 擺放（禁用 CSS 例外）：`transform-origin: left top`、`translate: calc(-1 * var(--section-eyebrow-pad-x)) 0`、`rotate: -2deg`。不得使用 `transform` 屬性。
    - 不設外距（位置由各段決定）。

### 5. 首頁占位段落 `src/pages/HomePage.vue`（修改）

- 改讀 `sections`；每段用 `SectionShell`（`:id`；`contact` 時 `full-screen`）包住一個占位區塊。
- 占位區塊：`min-block-size: 100dvh`（保留給 04 的捲動測試，正式段落做好後隨占位拿掉）、`padding-inline: var(--gutter)`、`padding-block-start: var(--section-top)`；Hero 以外放 `SectionEyebrow`（`number` 為兩位數順序 `00`～`04`、`name` 為 `name` 轉大寫）；保留原本的占位文字（`NN — 名稱（占位）`）與深色段文字配色。
- 檔頭註解同步：占位暫由首頁包外框，正式段落由各段自己包。

### 6. 開發用測試頁 `src/pages/DevSectionPage.vue`（`/dev/section/`，新增）

- `src/router/routes.js`：在既有 `import.meta.env.DEV` 判斷內加入 `/dev/section/`（動態 import），寫法同其他測試頁。
- 檔頭中文註解：用途與「只供手動確認，不屬於正式網站」。
- 內容：
    1. 依 `sections` 放五個 `SectionShell`（真的 `id`；Contact 打開 `full-screen`），每段內容區用 `--gutter`、`--section-top` 留邊；About、Projects、Career、Contact 放 `SectionEyebrow`（淺、深都有）。
    2. 每段：「加一塊內容」「減一塊內容」按鈕；每塊高度故意不整齊（例如 37px），初始各段塊數不同，讓交界落在不同位置。
    3. 每段狀態列：段落頂端在整頁的位置、目前讀到的 `--grid-size`、`--grid-origin`、外框寫入的 `--grid-paper-offset`、檢查結果「(top + offset − origin) 是否為 gridSize 的整數倍」顯示 ✓／✗（只檢查，不得重寫外框的計算或另外寫入格線位置）。按鈕操作後等兩個畫面再讀；另放一個「重新讀取狀態」按鈕（調整視窗後使用）。
    4. Hero 放一個寬度超過畫面的出血方塊（例如 `inline-size: 120vw`，淡色），用來確認不會左右捲動。
    5. 簡短操作說明。
- 測試頁不得使用白名單以外的禁用 CSS、不得在外框上寫 `background` 簡寫。

### 7. 測試

- 新增 `tests/grid.test.js`：`gridOffset` 的計算：`top` 0 → `origin`；`top` 873、40、0 → 7；`top` 640、24、0 → 8；`top` 873、40、7 → 14；`top` 為格子整數倍 → 0；小數四捨五入；`gridSize` 0 → 0。
- 新增 `tests/sections.test.js`：順序為 hero、about、projects、career、contact；`id` 不重複；只有 contact 的 `theme` 為 `'dark'`；每段 `label` 為非空字串；hero 的 `navLabel` 為 `null`、其他為非空字串。
- `tests/exclusive-patterns.test.js`：新增四列（見〈專屬寫法〉），其他列不變。

### 8. 主 Agent 修改（實作 Agent 不改）

- `src/styles/_tokens.scss`：新增 `--color-page-grid`（預設 `var(--color-grid)`，`[data-theme="dark"]` 時 `var(--color-purple-900)`）、`--grid-origin`（0，900px 以上也寫 0）、`--grid-fade-cells`（1）、`--section-top`（108px；900px 以上 112px）。
- `src/styles/_grid-paper.scss`（新增）：`.grid-paper`；變數 `--grid-paper-opacity`、`--grid-paper-fade-to`、`--grid-paper-offset`；900px 以下自動 × 0.6；四層背景（Hero 交界漸變層、蓋淡層、直線、橫線）拆成各自屬性、底色另外一行。
- `src/styles/main.scss`：`@use "grid-paper"`。
- 文件：DESIGN.md、專案規格書.md、待辦清單.md、本工作單。

## 不修改的範圍

- `useMotion.js`、`HighlighterBrush.vue`、`paths.js`、`DownloadIcon.vue`、`ResumeButton.vue`、`smoothScroll.js`、`/dev/brush/`、`/dev/resume/`、`/dev/scroll/`
- 段落高度（外框只提供 `fullScreen`）、各段正式內容、導覽列、`src/main.js`、`src/App.vue`、`index.html`、`vite.config.js`、`package.json`
- 全站焦點框的樣子與顏色（待辦）

## 可修改的檔案

- `src/data/sections.js`（新增）
- `src/utils/grid.js`（新增）
- `src/components/SectionShell.vue`（新增）
- `src/components/SectionEyebrow.vue`（新增）
- `src/pages/DevSectionPage.vue`（新增）
- `src/pages/HomePage.vue`
- `src/router/routes.js`
- `tests/grid.test.js`（新增）
- `tests/sections.test.js`（新增）
- `tests/exclusive-patterns.test.js`

主 Agent 修改：`src/styles/_tokens.scss`、`src/styles/_grid-paper.scss`、`src/styles/main.scss`、文件。

## 分支

- 任務分支：`05-shared-section-shell`（從 QF 建立）

## 風險

- 一般（不屬於 14+、不改建置設定）→ 驗收 Agent 用 Sonnet

## 使用的既有共用程式

- 無直接呼叫（外框只在 `onMounted` 後量測，不需要 GSAP）。斷點只透過 `_breakpoints.scss` 的 mixin。
- 新的 `.grid-paper` 由主 Agent 提供，外框直接使用，不另外畫格線。

## 專屬寫法（共用工作單才填）

| 寫法 | 只能出現在 | 其他地方應改用 |
| --- | --- | --- |
| `--color-page-grid` | `src/styles/_grid-paper.scss`、`src/styles/_tokens.scss` | `.grid-paper` |
| `overflow-x: clip` | `src/components/SectionShell.vue`、`src/pages/DevBrushPage.vue`（02 開發用測試頁，不屬於正式網站） | `SectionShell`（已裁切左右） |
| `rotate:` | `src/components/SectionEyebrow.vue` | 禁用 CSS；GSAP 程式一律用同義的 `rotation:` |
| `translate:` | `src/components/SectionEyebrow.vue` | 禁用 CSS |

## 禁用 CSS 例外

使用者 2026-12-07 批准，加入 DESIGN.md〈樣式規範 › 1〉白名單：

1. **眉標的擺放**：`src/components/SectionEyebrow.vue` 根元素，`rotate: -2deg`（照 Figma 斜 2°）與 `translate` 往左移左內距的距離（框裡的文字對齊左邊界）；只改畫面上的樣子，不影響版面。用獨立屬性而非 `transform`，避免之後 GSAP 寫入 `transform` 時蓋掉。替代方案（不旋轉、框對齊邊界、負值 margin、以陰影假裝框較寬）皆不符合 Figma 或屬禁用／規避。驗證：桌機 1440、手機 375 以 DevTools 量眉標文字左緣 = 64／24px，對照 Figma 截圖。
2. **JS 寫入格線位置**：`src/components/SectionShell.vue`（與之後 13 About 手機帶狀區）以 JS 計算並寫入 `--grid-paper-offset`，只移動背景圖、不移動元素，用途是整頁格線連續。替代方案（各段從頂端起算）會在交界出現矮格子；補段落高度要改版面與 `min-height`。驗證：`/dev/section/` 狀態列全部 ✓。

## Figma

- 桌機節點：About `4:75`（眉標 `15:775`）、Projects `5:22`（眉標 `17:1037`）、Career `5:285`（眉標 `17:1056`）、Contact `5:401`（眉標 `17:1058`）、Hero `4:13`；格線圖層 `4:14`、`4:76`、`5:23`、`5:286`、`5:402`
- 手機節點：Hero `79:931`、About `102:1102`（眉標 `102:1095`）、Projects `79:958`（眉標 `95:1090`）、Career `63:643`（眉標 `95:1088`）、Contact `95:1040`（眉標 `95:1092`）；手機選單格線 `79:822`（深）、`79:849`（淺）
- Pin 1～8（「Pin / 註解編號」）是設計註解的編號，不屬於網站。

## 驗收清單

- [ ] `npm run lint:css`、`npm run test`、`npm run build` 通過
- [ ] `/dev/section/` 桌機（寬 ≥ 900）與手機 375：五段狀態列全部 ✓；按加減內容後仍全部 ✓；交界處沒有矮格子，線看起來是同一張紙
- [ ] 格線：桌機 40px、手機 24px；淺色段 #ECEBF2、深色段（Contact）紫 900；透明度 Hero 100%、About／Projects／Career 50%、Contact 60%，手機 × 0.6；Hero 底部最後 1 格漸變到 About 的深淺
- [ ] 跨過 900px 調整視窗寬度後，按「重新讀取狀態」仍全部 ✓
- [ ] 眉標：文字左緣 = 左邊界（桌機 64px、手機 24px），框往左凸出約 12px；斜 2°（右端較高）；L 形紅橘線；Contact 深色版白字墨紫底；手機一行不斷行
- [ ] Hero 的出血方塊不會造成左右捲動（觸控板左右滑、手機左右滑都不會動）
- [ ] Contact：至少一屏高（DevTools 量段落高度 ≥ 視窗高度）
- [ ] 段落名稱：DevTools 無障礙面板，五個 `section` 的名稱為段落清單的 `label`；Contact 有 `data-theme="dark"`，其他沒有
- [ ] 首頁：五個占位段落有格線、眉標、深淺正確；`/dev/scroll/` 照常
- [ ] 錯誤 `id`：暫時把測試頁某段改成不存在的 `id` 會顯示錯誤（驗收 Agent 靜態確認即可，不需使用者操作）
- [ ] 沒有 JS（`npm run build` 後 `npm run preview`，DevTools 停用 JavaScript）：首頁格線、底色、眉標照常顯示，交界可能有矮格子（正常）
- [ ] `prefers-reduced-motion`：本工作單沒有動畫，不受影響
- [ ] 專屬寫法四列只出現在允許的檔案；`dist` 內沒有 `dev/section`
- [ ] 新增的元件、utils、資料檔、測試頁已有中文註解（盤點表由主 Agent 更新）
- [ ] 文件同步檢查：AI 判讀項目（見 CLAUDE.md〈驗證 › 文件同步檢查〉）
- [ ] 「使用的既有共用程式」都有使用：外框用 `.grid-paper`，沒有另外畫格線
- [ ] 移交後續（寫入待辦）：整頁格線起點、漸變長度、手機眉標高度依實際畫面微調；手機實機確認 Contact `dvh` 跟著網址列移動的手感（11）

## 實作回報（實作 Agent 填寫）

- 修改了什麼：新增 `src/data/sections.js`（五段資料，欄位照 §1）、`src/utils/grid.js`（`gridOffset`）、`SectionShell.vue`（id 驗證並丟錯、`section` 的 id／data-theme／aria-label／class、各段透明度、`overflow-x: clip`、`full-screen`；模組層級共用一個觀察 `documentElement` 的 `ResizeObserver`，rAF 合併，最後一個卸載時 disconnect；`onMounted` 後量測並寫入 --grid-paper-offset）、`SectionEyebrow.vue`（樣式照 §4，擺放只用 `transform-origin`、`translate`、`rotate`）、`DevSectionPage.vue` 與 `/dev/section/` 路由（加減內容塊高度 37＋(n%3)×11px、狀態列只讀並檢查、出血方塊 120vw）、`tests/grid.test.js`（8 項）、`tests/sections.test.js`（5 項）；`HomePage.vue` 改讀 `sections` 並以外框包住占位、Hero 以外放眉標；`exclusive-patterns` 加四列。主 Agent 修改 `_tokens.scss`（四個 Token）、新增 `_grid-paper.scss`、`main.scss` 引入。（實作 Agent：Sonnet，2026-12-07）
- 驗證結果：未執行 `npm` 指令（環境限制）。靜態檢查：以測試相同方式掃描 `src/` 的 `.js`、`.vue`、`.scss`，17 列專屬寫法違規 0；node 試算 `gridOffset` 符合 §7；`sections.js` 符合 §1；新檔無色碼、無禁用 CSS（例外除外）、BEM、巢狀 ≤ 2。任務驗收（Sonnet，非實作者，2026-12-07）：有條件通過，無必修項目；node 重跑 12 組 `gridOffset` 案例通過；以 python 模擬 docs-sync ①② 通過；SSR 不會碰到瀏覽器 API；`color-mix()` 不支援時底色保留。npm 指令與瀏覽器項目待使用者執行。
- 未解決／需主 Agent 確認：① 眉標未加 `white-space: nowrap`：最長「03 // CAREER & SKILLS」約 250px，手機內容寬 327px，`fit-content` 不會斷行，主 Agent 判斷不需補。② `SectionShell.vue` 用兩個 script 區塊（模組層級共用觀察器＋`<script setup>`）。③ 專屬寫法為純文字比對，`SectionEyebrow.vue` 以外連註解都不能寫 `rotate:`、`translate:`。記錄不處理：`HomePage.vue` 與 `DevSectionPage.vue` 各有一份暫用的 `pad()`；觀察器只看整頁大小，段落位置改變而整頁大小不變時不重算（13、14+ 釘住時再驗證）。
- 使用者在 Mac 確認（2026-12-07）：`lint:css` 無錯誤；`test` 8 檔 95 項通過（docs-sync 37、exclusive-patterns 17、smooth-scroll 10、use-motion 9、grid 8、highlighter-brush 6、sections 5、public-files 3）；`build` 成功（首頁與 3 個作品頁），`dist/dev` 不存在。瀏覽器：`/dev/section/` 桌機與手機 375 狀態列全部 ✓（含加減內容、跨過 900px）、Hero 底部漸變、Contact 深色且至少一屏、眉標斜 2° 且文字左緣對齊邊界、不會左右捲動、五段名稱正確、首頁占位與 `/dev/scroll/` 正常；關閉 JS（preview）時格線照常顯示，Hero／About 交界出現矮格子（預期）。手機實機項目移交 11。

## 整合驗收（主 Agent 依驗收 Agent 回報填寫）

- 日期：2026-12-07（`QF` `ca125dd`，從 `e051d02` 快轉合併；驗收 Agent：Sonnet，非實作者、非任務驗收者）
- 指令結果：使用者在 `QF` 執行，`npm run lint:css` 無錯誤；`npm run test` 8 檔 95 項通過；`npm run build` 成功（產生首頁與 3 個作品頁）。`QF` 與 `05-shared-section-shell` 內容相同（主 Agent 以 `git rev-parse`、`git diff` 確認），工作區乾淨；變更 17 個檔案，與工作單範圍一致。
- 受影響的畫面：`routes.js` 只在既有 DEV 判斷內多 `/dev/section/`，三個既有測試頁不變；`_tokens.scss` 只新增四個 Token，既有值未改；`.grid-paper` 只用在 `SectionShell`；首頁五段 `id` 不變，平滑捲動目的地不受影響，`/dev/scroll/` 不依賴首頁；`DevBrushPage.vue` 的 `overflow-x: clip` 在專屬寫法允許清單內。瀏覽器項目已於任務分支由使用者確認；手機實機（Contact `dvh` 手感）移交 11。
- 重複實作：無。`ResizeObserver` 只在 `SectionShell.vue`；`linear-gradient`、`color-mix` 只在 `_grid-paper.scss`；`gridOffset` 只在 `grid.js` 與 `SectionShell.vue`；`matchMedia`、`registerPlugin` 只在 `useMotion.js`；完整單字 `scrollTo` 只在 `smoothScroll.js`；`IntersectionObserver`、`keydown` 未出現；專屬寫法 17 列違規 0。`DevSectionPage.vue` 只讀取並檢查格線位置，不寫入、不重算。記錄不處理：`HomePage.vue` 與 `DevSectionPage.vue` 各有一份暫用的 `pad()`。
- 文件：`QF` 上盤點表含 `sections`、`grid`、`SectionShell`、`SectionEyebrow`、`DevSectionPage`；版本紀錄 0.0.14 一句話、工作單 05；規格書 §2.1 與 `sections.js` 一致、§4.5 與程式一致；DESIGN 新 Token 四個、白名單兩項新例外；待辦已加入 05 的後續並刪除完成項。模擬 docs-sync ①～④ 通過（含本工作單標記完成後）。
