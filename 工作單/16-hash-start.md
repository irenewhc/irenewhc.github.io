# 工作單 16：hash-start（直接打開段落網址）

<!-- 規則見 CLAUDE.md〈分工〉一節。狀態欄只能由主 Agent 在使用者明確批准後填寫。 -->

狀態：✅ 已批准（Irene，2026-12-16）

## 問題

新分頁打開建置版 `/#career`：Chrome 停在首頁開頭、`#career` 消失；Safari 正常（使用者 2026-12-16 實測）。重新整理正常，所以只測重新整理看不出問題。

原因：`useActiveSection` 在 `onMounted` 立刻量一次，量到 Hero 就用 `router.replace` 把 `#` 清掉，這時瀏覽器還沒跳到錨點。驗收時攔下這次清除，就會正常停在 Career。Safari 只是剛好先跳。

## 批准範圍

首頁網址帶 `#段落`（`sections.js` 的 id）打開時：

| 情況 | 預期 |
| --- | --- |
| 新開 `/#career` | 等版面排好後直接跳到 Career（不平滑），網址保持 `/#career` |
| 在 Career 中間重新整理 | 停在原本的位置，不被拉回 Career 開頭 |
| 還沒跳之前訪客自己捲動 | 不跳，以訪客為準 |
| `#` 後面是不存在的段落 | 與現在相同，停在首頁開頭 |

- 判斷方式：版面排好後，目前段落已經是網址寫的那一段就不動，不是才跳。
- 這段時間不改網址；跳完或放棄後，恢復「網址跟著目前段落變」。

### 追加 1（Irene，2026-12-16 批准）

使用者實測第一版：Chrome 會先閃一下首頁開頭；Safari 在 Career 中間重新整理會回到 Career 開頭（保留 `#career` 後，瀏覽器有時改跳錨點、不還原位置；內建瀏覽器也重現）。與上文不同處以本節為準。

| 情況 | 預期 |
| --- | --- |
| 打開帶 `#` 的首頁網址 | 先隱藏畫面，定位好才顯示 |
| 定位時間 | 網站程式一接手就定位，不等字型；字型到齊、版面排好後再校正一次 |
| 重新整理、離站再按上一頁 | 離開前把捲動位置記在 `sessionStorage`，回來時用記下的位置 |
| 重新整理前後視窗寬度不同 | 停在該段開頭 |
| 校正前訪客自己捲動 | 不再移動畫面 |
| 網站程式沒有執行 | 最多 3 秒自動顯示 |

- 打開 `/`、沒有 JS、作品網址、站內點擊捲動與浮層的行為不變。
- 使用者決定：減少動態等網站完成後再測（寫入待辦）。

## 不修改的範圍

- 作品浮層與作品網址、導覽列、一般點擊捲動、`smoothScroll`、Router（不加 `scrollBehavior`）、套件。

## 可修改的檔案

- `src/composables/useActiveSection.js`（07 已完成，本單批准修改）
- 需要時：`src/utils/activeSection.js` 加純判斷函式，`tests/active-section.test.js` 加測試
- 追加 1：`index.html`（顯示前先隱藏與 3 秒保險）、`src/pages/HomePage.vue`（隱藏樣式與註解）
- 主 Agent：`.md`

## 分支

- 任務分支：`16-hash-start`（從 QF 建立）

## 風險

- 一般

## 使用的既有共用程式

- `smoothScroll`（`instant: true`）。規格書 §4.4「直接跳」的用途清單要補上本單。

## 專屬寫法（共用工作單才填）

- 無

## 禁用 CSS 例外

- 本次不使用白名單以外的禁用 CSS／補位置方式；沒有新 Token

## Figma

- 無

## 開工前注意事項

1. 版面何時排好：字型載入後 About 會重新切行、ScrollTrigger 會 refresh，各段位置都會變，太早跳會停偏。
2. `ProjectsSection` 在 window load 之後把瀏覽器的捲動還原設為手動；重新整理時瀏覽器要先還原位置，不可搶在它前面判斷。
3. 開發版沒有預先產生的 HTML，瀏覽器不會自己跳錨點；結果以建置版（`npm run build` 後 4173）為準。
4. 要用「新分頁」或從別的網址（例如 `/cv.pdf`）進入 `/#career` 測，不能只重新整理。
5. `smoothScroll` 的 `instant` 沒有略過長卷的動作，跳到 Career、Contact 時確認長卷與計數正常。
6. 既有註解可順手更正（待辦〈段落偵測（07）〉已記）：`useActiveSection.js` 的預設值 0.35、`activeSection.js` 註解的「35% 線」，Token 已是 0.25。

## 驗收清單

- [ ] `npm run lint:css`、`npm run test`、`npm run build` 通過；建置版主控台無錯誤
- [ ] Chrome、Safari 新分頁：`/#about`、`/#projects`、`/#career`、`/#contact` 都停在該段，網址不變
- [ ] 上表其他三種情況
- [ ] `/` 正常停在 Hero、網址沒有 `#`；捲動時網址照常跟著段落變
- [ ] 桌機 1440、手機 375；減少動態
- [ ] 直接打開 `/projects/tickbrick/`、關閉浮層回首頁不受影響
- [ ] 新開時有沒有明顯先閃一下首頁開頭（給使用者實看；明顯時回到提案）
- [ ] 中文註解、文件同步

文件要同步：規格書 §2（直接打開帶 `#`）、§4.4、§4.7、版本紀錄 0.0.32【修正】；待辦刪除「直接打開帶 `#段落` 的網址」一項。

## 實作回報（實作 Agent 填寫）

- 修改了什麼：`useActiveSection` 直接打開 `#段落` 時先定位、版面排好後校正，期間不改網址；離開時記下位置供重新整理與上一頁使用。`activeSection.js` 加 `resolveStartTarget`、`resolveSavedPosition` 與測試。`index.html` 加 `data-placing` 與 3 秒保險，`HomePage.vue` 加隱藏樣式。註解的 35% 線與預設值改為 25%。
- 驗證結果：2026-12-16 `lint:css`、`test`（306 個）、`build` 通過（使用者執行）。主 Agent 在內建瀏覽器測建置版：四段 × 1440／375 新開與重新整理、`/`、`/#nope`、`/projects/tickbrick/`、3 秒保險（移除網站程式模擬）皆符合，主控台無錯誤；寬度不同、上一頁、訪客先捲動在開發版測過。使用者實測：Chrome 新分頁不再閃、Safari 四段與重新整理（Career、Projects 第 3 張）、`/` 與關閉作品浮層正常。
- 未解決／需主 Agent 確認：減少動態依使用者決定等網站完成後再測（待辦）；`smoothScroll.js` 的 `isScrollKey` 註解待更正（待辦）。

## 整合驗收（主 Agent 依驗收 Agent 回報填寫）

- 日期：
- 指令結果：
- 受影響的畫面：
- 重複實作：
- 文件：
