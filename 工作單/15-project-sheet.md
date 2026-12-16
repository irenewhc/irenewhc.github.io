# 工作單 15：project-sheet（作品浮層）

<!-- 規則見 CLAUDE.md〈分工〉一節。狀態欄只能由主 Agent 在使用者明確批准後填寫。 -->

狀態：☑️ 已完成（2026-12-16 整合驗收通過；Irene 2026-12-15 批准）

## 決定總表（Grill 7 題，2026-12-15）

| # | 題目 | 決定 |
| --- | --- | --- |
| 1 | 範圍 | 做：點卡片打開與作品網址、×／Esc／遮罩／返回關閉、直接打開網址、雙欄與單欄、四段解題與資訊表與網站連結、打開與關閉動畫、章節小圓點、手機精簡頂列、大圖檢視、問句筆刷。上線後（已記待辦）：手機下拉關閉、背景長卷 `scale(.95)`、沒有 JS 時顯示作品內容 |
| 2 | 內容 | 寫幾章顯示幾章（順序與英文標籤固定，中文標題可個別換）。**沒有圖片也要正常運作**：封面、章節圖、網站連結、流程方塊沒寫就整塊不出現、不留空框 |
| 3 | 動畫 | B：整張內容一起放大並轉正，關閉反向。使用者看到文字拉扁只有瞬間、可接受；主 Agent 改良為內容等比例縮放、以 `clip-path` 從卡片高度露出下半部，文字不變形（E1） |
| 4 | 網址與返回 | 見〈批准範圍 3.〉；不做「下一個作品」 |
| 5 | 章節導覽 | 精簡頂列照 Figma（高 114，圓點另一排） |
| 6 | 筆刷、大圖 | 打開完才 `draw()`；大圖見〈批准範圍 6.〉；圖片統一 16:10、1600×1000、WebP |
| 7 | 矮螢幕左欄 | D：收緊並讓封面變小，問句到封面一次看得到；約 690 高以下才先捲再黏。**收緊數值等實際畫面再微調**（使用者：有的留空想要大一點），數值集中在一處 |

P1、E1～E4、T1、D1 與風險「高」使用者於 2026-12-15 批准。

## 批准範圍

順序：網址、開關、焦點 → 版面 → 動畫。

### 1. 資料 `src/data/projects.js`

| 欄位 | 必填 | 內容 |
| --- | --- | --- |
| `info` | ✓ | `{ role, time }`；STACK 列直接用 `tags`，不另寫 |
| `chapters` | ✓（至少 1 章） | `[{ key, title?, text: [段落…], images?: [{ file, alt, caption? }], flow?: [文字…] }]`；`key` 為 `question`／`chaos`／`architecture`／`outcome`，不重複、照此順序；`text` 至少一段 |
| `cover` | — | `{ file, alt }` |

- 預設中文標題：核心提問、混亂與現況、系統化拆解、交付與成果；英文標籤 THE QUESTION、THE CHAOS、THE ARCHITECTURE、THE OUTCOME。
- `flow` 為第 3 章的流程小方塊（需求 → 邊界 → 流程）。第 4 章結尾的工具小標籤不做（與 STACK 重複）。
- 圖片放 `public/projects/代號/`，網址用 `publicUrl()`；`paths.js` 的 `publicFiles` 納入資料中寫到的所有圖片，缺檔時測試失敗並指出檔名。
- 每張圖寫 `alt`、`width="1600"`、`height="1000"`、`loading="lazy"`。
- 內容目前為示意；至少一個作品沒有任何圖片、一個只有 2 章、一個四章（圖片未提供前，有圖的情況只在開發時以暫時資料驗證，不提交假圖）。

### 2. 元件

- `src/components/ProjectSheet.vue`：浮層（`AppDialog`），由 `ProjectsSection` 放置與開關。
- `src/components/ProjectLightbox.vue`：大圖（`AppDialog`，放在浮層元件裡面，`lockTarget` 傳浮層的捲動框）。
- 純計算（目前章節、收緊判斷等）放 `src/utils/`，附測試。

### 3. 網址與開關

| 情況 | 行為 |
| --- | --- |
| 點卡片 | `router.push`，播打開動畫 |
| ×、Esc、遮罩（1024 以上）、瀏覽器返回 | 縮回卡片；從首頁點進來的用 `router.back()`，直接打開的用 `router.push('/')`；畫面停在原本的位置與同一張卡片 |
| 直接打開、重新整理 | 背景以 `smoothScroll(…, { instant: true })` 停在該張，浮層淡入（不放大）；關閉時縮回該張卡片 |
| 關閉後按下一頁 | 再次打開 |
| 代號不存在 | 站內改到首頁的作品區 |

- 先播關閉動畫再改 `open`；`closed('browser')`（Chrome 不讓攔的直接關閉）與瀏覽器返回時同步狀態。打開途中關閉，從當下的位置縮回。
- 打開期間原卡片隱藏（保留版位），關閉後恢復；焦點回到該卡片，不捲動。打開時焦點到問句（`data-dialog-start`）。
- 從 `/#projects` 開關時不得捲回 Projects 開頭；段落偵測在作品網址不改網址（07 既有）。
- 待辦〈段落偵測（07）〉〈對話框（08）〉〈平滑捲動（04）〉標「14+」的項目逐條實測。

### 4. 版面（數值為 Figma，相對浮層左上角）

**1024 以上雙欄**：寬 90vw，1440 以上 75vw；上方離畫面 56、下緣貼齊畫面底，內部捲動；遮罩墨紫 55%；白底沒有格線。左右內距 48。
- 標頭：「#3 — TickBrick」（Mono Bold 12、`--tracking-md`、purple-800）、右側「✕ CLOSE」（95×38、內距 10／18、框 1px、Mono Bold 12、`--tracking-sm`）；分隔線 1px 墨紫在 y84；內容 y116 起。
- 欄寬比 412：（間距 108，中間 1px purple-300 直線）：472；右側直排圓點 8px、間距 20，距浮層右緣 20。
- 左欄（黏住）：`[ THE QUESTION ]`（Mono Bold 12、`--tracking-md`）→ 14 → 問句（TC Bold 40／56）＋筆刷 → 20 → 導言（＝`description`，16／28、purple-900）→ 10 → 前往作品網站 ↗（TC Bold 14／20、靠右、新分頁 `noopener noreferrer`）→ 32 → 資訊表 ROLE／TIME／STACK（每列 52、下框 1px purple-300；標籤欄 112、Mono Bold 12；內容 TC Medium 16）→ 25 → 封面（16:10、框 1px）。
- 右欄每章：標籤「→  THE QUESTION」（Mono Bold 12、`--tracking-md`）→ 8 → 標題（Heading 24／32 Bold）→ 8 → 文字（16／28）→ 8 → 流程方塊（框 1px、內距 10／28、TC Bold 14，間隔 10 加 →）→ 8 → 圖片；章底內距 20＋下框 1px purple-300，章距 24。成果圖 1 張全寬、2 張以上兩欄（間距 12）。

**矮螢幕（1024 以上，900 → 780 漸變；初始值，實際畫面再調）**：上方留白 56 → 24、問句 40／56 → 32／44、導言行高 28 → 26、資訊列 52 → 42、各間距略收；封面高度隨剩餘空間縮小（維持 16:10、靠左），最小 160px；仍放不下時左欄先捲到底再黏住（E2）。所有收緊數值集中成一組元件變數並附註解。

**1024 以下單欄全螢幕**：左右內距 `--gutter`，沒有遮罩。標頭 y35、×（圖示版 39×39）y24、分隔線 y79；`[ THE QUESTION ]` y103 → 問句 24／32 → 28 → 導言 → 10 → 網站連結 → 28 → 資訊表 → 9 → 封面 → 48 → 章節；所有圖片全寬單欄。
- 精簡頂列（高 114）：問句捲出畫面後由上滑出（E3）。「→ THE CHAOS」（Mono Medium 12、`--tracking-md`）y24、問句一行截斷（TC Bold 16）y41、× 與分隔線同頁首位置、圓點一排靠右（6px、點擊 24×24、y87）。還沒到第 1 章時顯示第 1 章名稱。點空白處捲回頂端並把焦點移到開頭。

### 5. 章節圓點

目前章節＝標題頂端已到捲動框上方 30% 的最後一章，捲到底時為最後一章。點擊 `smoothScroll(章節, { container, offset, focusTo })`（手機 offset 為頂列高）。只有 1 章或內容不用捲動時不顯示。

### 6. 大圖

墨紫底、圖片完整不裁切、右上 ×、`caption` 有寫才顯示；×、Esc、點圖片以外關閉，只關大圖；淡入淡出 `--duration-base`；開啟焦點在 ×，關閉回到小圖；不做上下張；手機用瀏覽器內建兩指放大。

### 7. 動畫與筆刷

- 打開：從卡片的位置、寬度、角度放大到定位並轉正（等比例縮放＋`clip-path` 由卡片高度展開），遮罩同時淡入；`--duration-sheet-open`、`--ease-standard`。關閉反向 `--duration-sheet-close`。不加 Flip 外掛，用 `getBoundingClientRect` 與 `offsetWidth`。動畫結束清掉行內樣式。
- 打開完成後問句筆刷 `draw()`（`project` 圖形）。
- 減少動態：直接出現與消失、筆刷直接畫滿、圓點直接跳。

## 不修改的範圍

- 其他段落、導覽列、`AppDialog`、`useActiveSection`、套件。需要改時停止並回報。

## 可修改的檔案

- 新增：`src/components/ProjectSheet.vue`、`src/components/ProjectLightbox.vue`、`src/utils/` 下本單的純函式、對應測試
- 修改：`src/data/projects.js`、`src/utils/paths.js`、`src/sections/ProjectsSection.vue`、`src/components/ProjectCard.vue`、`src/pages/HomePage.vue`、`src/router/routes.js`、`src/main.js`（需要 `scrollBehavior` 時）、`tests/projects.test.js`、`tests/public-files.test.js`
- 主 Agent：`src/styles/_tokens.scss`（T1）、`.md`

## 分支

- 任務分支：`15-project-sheet`（14 合併後從 QF 建立）

## 風險

- 高（驗收 Agent 用 Opus；使用者 2026-12-15 批准）。直接打開作品網址時可能先閃一下首頁開頭：盡量縮短，建置版實測後回報。

## 使用的既有共用程式

- `AppDialog`、`smoothScroll`、`useMotion`、`HighlighterBrush`（`project`）、`publicUrl`、`useProjectsStore`、`usePressHold`

## 專屬寫法（共用工作單才填）

- 無

## 禁用 CSS 例外（2026-12-15 批准）

| # | 位置 | 內容 |
| --- | --- | --- |
| E1 | 浮層打開、關閉 | GSAP 動畫 `clip-path`。替代：內容隨外框變形會拉扁文字 |
| E2 | 浮層左欄（1024 以上） | JS 量高度並寫入黏住的 `inset-block-start`。替代：各作品內容長度不同，純 CSS 算不出來 |
| E3 | 精簡頂列 | GSAP `transform` 滑入滑出 |
| E4 | × 按鈕（兩種） | `position: relative`＋`::before` `absolute` 擴大點擊範圍到 44 |
| T1 | `_tokens.scss` | 新增 `--duration-sheet-open` 500ms、`--duration-sheet-close` 400ms（減少動態歸零） |
| D1 | DESIGN 白名單 | 刪除「全螢幕層 `position: fixed`」 |

既有白名單：黏住的區塊（02b 左欄與精簡頂列）、GSAP FLIP 開關浮層、筆刷疊層、章節小圓點點擊範圍。

## Figma

- 桌機 `5:132`、文字版 `39:502`；手機 `95:629`、`95:704`；註解 `5:257`；`5:131`、`95:805`、`39:497`、`17:1039`。問句字級照 Figma（40／56、24／32），DESIGN〈字級表〉Question M 的「浮層」由主 Agent 更正；字重一律 Bold。

## 驗收清單

- [ ] `npm run lint:css`、`npm run test`、`npm run build` 通過；建置版主控台無錯誤
- [ ] 1440×900、1440×780、1440×680、1920×1080、1024×768；375×812
- [ ] 〈批准範圍 3.〉每一種情況；返回後長卷在同一張、焦點在該卡片
- [ ] 沒有封面、沒有章節圖、完全沒有圖片、只有 1 章、沒有網站連結：沒有空框、間距正常
- [ ] 資料寫了圖片但缺檔時測試失敗並指出檔名
- [ ] 打開途中關閉、連按、打開後立刻按 Esc（Chrome 直接關閉）狀態一致
- [ ] 大圖開著時按 Esc 只關大圖；按瀏覽器返回時兩層一起關
- [ ] 圓點、精簡頂列、跳章不被頂列蓋住
- [ ] 鍵盤操作、`:focus-visible`、減少動態
- [ ] 長卷（14）回歸：釘住、對齊、跳轉不受影響
- [ ] 中文註解、文件同步、沒有重複實作共用程式

## 開工前注意事項（14 整合驗收，2026-12-15）

實作方式：

1. 關閉後還焦點給卡片時，不可觸發 `onSlotFocusIn` 的 `goTo`（`:focus-visible` 會成立），否則頁面會自己捲動。
2. 隱藏原卡片用 `opacity: 0`，不用 `visibility: hidden`（會接不到焦點）；`AppDialog` 明確傳 `returnFocus`＝卡片連結。
3. 目前沒有「直接跳到第 i 張」的介面：`goTo` 一律平滑，滑動模式只捲卡片列。直接打開網址要先跳頁面到 Projects，再跳卡片列。
4. 直接打開網址時，跳之前先 `store.markEntered()` 並停掉已登記的進場，等 ScrollTrigger 量好位置再跳。
5. 浮層放在 `.projects-section__stage` 與卡片 `li` 外面（stage 會攔 `wheel`，`li` 有聚焦與方向鍵處理）。
6. 目前沒有 `scrollBehavior`；加上後要一併確認重新整理、上一頁、直接打開 `/#career`，以及只改 `#` 時不捲動。「從首頁點進來」或「直接打開」要自己判斷。
7. 關閉動畫在關閉當下重新量卡片位置（打開時頁面可能還在平滑捲動）。
8. `projects.js` 不可 import `paths.js`（`vite.config.js` 會直接載入它，那時沒有 `BASE_URL`）；資料只寫檔名，由 `paths.js` 組路徑。
9. `HomePage` 沒有宣告路由的 `id` prop，直接打開作品網址時根元素會多出 `id="代號"`，改 `HomePage` 時一併處理。

文件要同步：規格書 §3.1 `info` 改 `{ role, time }`；§5.4（下拉關閉、筆刷觸發）；DESIGN 02b（背景 `scale(.95)`）、導言 16／28、Question M 浮層字級；`tests/projects.test.js` 的欄位；待辦寫「14+」而屬於浮層的項目改標 15。

## 比較結果與追加決定

使用者 2026-12-16 看實際畫面後決定：

1. 章節圓點：在最頂端固定第 1 顆；點了哪顆就標示哪顆，直到自己捲動。
2. 桌機標頭（編號、× CLOSE）固定在上方，不隨內容捲走。
3. 手機頂端列一直都在，不再滑入滑出（E3 因此沒有使用，不寫入 DESIGN 白名單）；問句捲走後文字淡換成章節名與問句。
4. 手機圓點左邊加 TOP，與圓點同一排固定顯示；還沒捲到第 1 章時 TOP 為紅橘、圓點不亮。
5. 關閉時後段淡出、先露出卡片，內容不會等縮完才換回來。
6. 封面也可以點開大圖；寬度一律撐滿左欄，矮螢幕降低高度、上下裁切（取代決定 7 的「維持 16:10、靠左」）。
7. 左欄收緊範圍由畫面高 900 → 780 改為 980 → 820，讓封面常見高度都能撐滿。
8. 大圖關閉淡出先慢後快，看得到 × 變紅橘。
9. 示意圖 `demo.webp` 保留在 TickBrick，上線前換成正式圖片（取代「不提交假圖」）。

## 實作回報（實作 Agent 填寫）

- 修改了什麼：新增 `ProjectSheet.vue`、`ProjectLightbox.vue`、`projectSheet.js` 與測試；`projects.js` 加 `info`、`chapters`、`cover`；`paths.js` 加 `projectImage`、`collectProjectFiles`；`ProjectsSection.vue` 依網址開關浮層、背景跳到該張、捲動還原改為手動；`ProjectCard.vue` 加 `lifted`；`HomePage.vue` 接收網址的作品代號；加 T1 Token。實作子 Agent 完成後，主 Agent 依使用者實測修正與追加（見上一節），並修正視窗改變大小後關閉浮層會跳回舊位置（ScrollTrigger refresh 會把捲動還原改回自動）。不加 `scrollBehavior`，`main.js`、`routes.js` 不需修改。
- 驗證結果：主 Agent 在內建瀏覽器（開發版）確認 1440×900、1440×780、1440×740、1920×1080、1024×768、375×812、375×667 的版面、開關各種情況、連按與中途反向、重新整理、鍵盤開關與焦點、大圖、沒有圖片與只有 1 章；使用者實測通過。任務驗收（Opus，2026-12-16）找到 1 個功能錯誤（換到章數較少的作品後，捲到底時章節名空白、圓點不亮）與 7 個低嚴重度項目，已全部修正，並以 4 章 → 2 章 → 4 章 → 3 章重測正常。使用者執行 `npm run lint:css`、`npm run test`（300 項）、`npm run build` 全部通過；主 Agent 在內建瀏覽器檢查建置版：直接打開、開關、上一頁與下一頁、打開後不操作就按 Esc、代號不存在都正常，主控台沒有訊息。之後使用者以 Safari 測建置版，發現桌機圓點點不到、重新整理作品網址時背景閃一下首頁開頭；關大圖時捲軸出現擠動內容；已修正（圓點指定圖層；背景定位前先隱藏整頁、底色與遮罩一開始就是暗的；內容寬度固定、捲軸疊在右內距上）。修正後三個指令重跑通過，使用者以 Safari 重測通過。
- 未解決／需主 Agent 確認：減少動態、iPhone 未測；開發版主控台的 `next()` 警告來自 vite-ssg（既有）。其餘見待辦〈作品浮層（15）〉。

## 整合驗收（主 Agent 依驗收 Agent 回報填寫）

- 日期：2026-12-16（驗收 Agent：Opus，未參與實作與任務驗收）
- 指令結果：使用者提交前執行 `lint:css`、`test`（300 項）、`build` 皆通過；合併後 `QF` 與任務分支內容相同，不需重跑。
- 受影響的畫面：建置版 1440×900、1024×768、375×812，作品浮層、長卷、Hero、About、Career、Contact、導覽列與手機選單正常，主控台無錯誤。例外：全新開啟 `/#career` 會停在 Hero，原因在 07 的 `useActiveSection`，非本單造成，記入待辦。減少動態、iPhone 未測。
- 重複實作：沒有新的重複；`createPress`、`tap-area`、`signal-state` 各段各寫一份，記入待辦〈導覽列（12）〉。
- 文件：與程式一致；DESIGN 字級表 Heading 一處舊字樣已更正。
