# 工作單 19：touch-fixes（手機卡片進場、About 矮畫面換題）

<!-- 規則見 CLAUDE.md〈分工〉一節。狀態欄只能由主 Agent 在使用者明確批准後填寫。 -->

狀態：✅ 已批准（Irene，2026-12-16）

## 批准範圍

18 試部署實機測試發現的兩個問題。

### 1. 手機卡片進場來回跳（Projects 滑動模式）

- 現象（375 × 812 實測）：進場時第 1 張完全沒有滑動（`scrollLeft` 66 → 0 抵銷），第 2 張先往右約 30px 再彈回，第 3 張被往左拉約 65px 再彈回。
- 原因：進場以 transform 移動 `slot`，scroll-snap 的對齊位置跟著變，瀏覽器一直把卡片列重新對齊到第 1 張。
- 修法：進場還沒播完以前（從隱藏卡片起，到進場動畫完成）暫停 scroll-snap，播完恢復。沿用既有的 `is-seeking` class（不新增樣式）；用獨立的狀態記錄（例如 `entering`），不要和 `seeking` 共用同一個變數，避免 `seek`、`jump`、`scrubEnd` 互相提早恢復。
- 進場中斷、拆除（模式切換、卸載）、畫面內沒有卡片可播時，都要恢復。
- 預期：第 1、2 張依序從右側滑入、落定後停住，第 3 張不動；整段期間 `scrollLeft` 維持 0；播完 `scroll-snap-type` 恢復 `x mandatory`。

### 2. About 兩欄版在矮畫面按 SCROLL 卡住

- 現象（1180 × 700 實測）：按 SCROLL 到第二題後題號仍是 01，再按不動，到不了第三題與 NEXT。
- 原因：停點是題目 article 頂端對準 `--about-list-top`（196px）；焦點題規則是整題中心高於畫面 60%。畫面高約 714 以下時，停好的第二題中心仍在 60% 以下（61.1%）。
- 修法：焦點題規則改為「整題中心比例 ≤ 0.60，**或**（只限兩欄）article 頂端 ≤ 停點位置 ＋ 24px」，取符合的最後一題；都沒有時為第一題。
- 判斷寫在 `src/utils/aboutProgress.js` 的純函式（`readingFocus` 多一個選填參數，不傳時行為與現在相同；24px 為集中在檔案開頭的常數）；`AboutSection.vue` 只負責傳入量測值。`--about-list-top` 讀一次後沿用（建立與大小改變時重讀），不在每一格重讀計算樣式。
- 一欄版不傳，行為不變。高約 750 以上時原規則先成立，行為不變。

實際案例（1180 × 700）：按 SCROLL → 題號 02、仍為 SCROLL；再按 → 題號 03、變 NEXT；再按 → Projects。往回捲，第二題頂端離開停點 24px 以上時回到 01。

## 不修改的範圍

- 進場的時間、距離、角度、觸發時機；釘住模式；減少動態（不播進場）。
- 停點位置、`readingOpacity`、`brushReading`、`readingTarget`、一欄版、寬度改變的還原。
- 進度線、作品浮層、`smoothScroll.js`、樣式、Token、套件。

## 可修改的檔案

- `src/sections/ProjectsSection.vue`：進場期間暫停 scroll-snap、檔頭註解
- `src/utils/aboutProgress.js`：焦點題規則、檔頭註解
- `src/sections/AboutSection.vue`：傳入是否到達停點、檔頭註解
- `tests/about-progress.test.js`：矮畫面與往回捲的測試
- 主 Agent：`.md`

## 分支

- 任務分支：`19-touch-fixes`（從 QF 建立）

## 風險

- 一般，Sonnet 驗收（使用者 2026-12-16 指定；Projects 工作單原則上用 Opus）

## 使用的既有共用程式

- `useMotion`、`smoothScroll`（不修改）；`ProjectsSection` 既有的 `is-seeking`、`seeking`；`aboutProgress.js`

## 專屬寫法（共用工作單才填）

- 無

## 禁用 CSS 例外

- 本次不使用白名單以外的禁用 CSS／補位置方式

## Figma

- 無（不改畫面）

## 驗收清單

- [x] `npm run lint:css`、`npm run test`、`npm run build` 通過
- [x] 375 × 812（觸控）：進場時 `scrollLeft` 維持 0、第 1、2 張由右滑入不彈回、第 3 張不動；播完 `scroll-snap-type` 為 `x mandatory`
- [ ] 進場後左右滑、→、進度線點擊與拖曳仍會對齊；重新整理、直接打開 `/projects/代號/`、`/#career` 往回捲時 scroll-snap 有恢復
- [x] 寬 800 以上釘住模式：進場與橫移不變
- [x] 1180 × 700：SCROLL → 02 → 03／NEXT → Projects；往回捲題號正確
- [x] 1180 × 746、1440 × 900、820 × 1106：換題與現在相同
- [x] 新增或調整的函式已有中文註解
- [x] 文件同步檢查：AI 判讀項目（見 CLAUDE.md〈驗證 › 文件同步檢查〉）
- [ ] 使用者實機：iPhone 卡片進場、iPad 橫放 About

## 實作回報（實作 Agent 填寫）

- 修改了什麼：`ProjectsSection.vue` 新增 `entering`，進場播完前暫停 scroll-snap，完成、沒有可播的卡片、拆除時恢復；`aboutProgress.js` 的 `readingFocus` 多一個選填參數 `atStops` 與常數 `STOP_TOLERANCE`（24，由 `AboutSection.vue` 使用）；`AboutSection.vue` 兩欄時傳入是否到停點；測試加 5 項。
- 驗證結果：主 Agent 內建瀏覽器（開發版）：375 × 812 進場時 `scrollLeft` 一直為 0，第 1、2 張由右滑入、第 3 張不動，播完恢復 `x mandatory`，→ 仍對齊；1180 × 700 為 02 → 03／NEXT → Projects，往回捲 02 → 01；1440 × 900 換題正常；主控台無錯誤。任務驗收（2026-12-16，Sonnet，非實作者，建置版）通過，沒有必須修的問題：使用者執行 `lint:css` 無錯誤、`test` 19 檔 325 項、`build` 7 頁；375 × 812 記錄 690 格 `scrollLeft` 皆為 0、卡片沒有往回；1180 × 700／746、1440 × 900、820 × 1106 換題正確。進度線點擊與拖曳只能實機確認。
- 未解決／需主 Agent 確認：iPhone、iPad 實機待確認。

## 整合驗收（主 Agent 依驗收 Agent 回報填寫）

- 日期：
- 指令結果：
- 受影響的畫面：
- 重複實作：
- 文件：
