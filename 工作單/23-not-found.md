# 工作單 23：not-found（自己的找不到頁面、清理作品圖片）

<!-- 規則見 CLAUDE.md〈分工〉一節。狀態欄只能由主 Agent 在使用者明確批准後填寫。 -->

狀態：☑️ 已完成（2026-12-26 整合驗收通過；Irene 2026-12-24 批准，含規則變更 R1、樣式例外 E1～E4、分頁標題）

## 批准範圍

打錯網址或作品代號不存在時，顯示網站風格的找不到頁面，取代 GitHub 預設的英文 404 頁；並清掉 `public/projects/` 裡沒在用的檔案。

| # | 決定 | 內容 |
| --- | --- | --- |
| 1 | 顯示時機 | 路由表以外的所有網址（例如 `/contact`、`/about/`、`/dev/brush/` 在正式網站）都顯示找不到頁面，網址維持訪客輸入的樣子 |
| 2 | 作品代號不存在（R1） | 含舊代號 `copywriting`：顯示找不到頁面，網址的路徑、查詢、`#` 與結尾斜線不變（原為站內改到首頁作品區，15）。舊網址不轉址（使用者沒有對外傳過，2026-12-23） |
| 3 | 導覽列 | 完整導覽列（桌機連結與 CV、手機 CV 與選單），不標示目前段落；連結整頁前往首頁的那一段 |
| 4 | 主視覺 | 「404」，與首頁大標同字級（`--display-hero`）；螢光筆刷 slash 直接顯示，不畫、不重播 |
| 5 | 內文 | 「這條路線目前尚未規劃目的地。」換行「我們先從別的問題開始吧！」（使用者定稿，全形驚嘆號）；手機 18／28、900 以上 24／36，Medium |
| 6 | 出口 | 只放「回到首頁 →」，不是按鈕；比照 Contact 的 GitHub 列：箭頭在後、一直看得到、平常墨紫；hover／聚焦時文字與箭頭一起變紅橘、往右推 |
| 7 | 分頁標題 | `404｜Irene Cheng` |
| 8 | 建置 | 另外產生 `dist/404.html`，GitHub Pages 遇到不存在的網址會回傳它 |
| 9 | 清理 | 刪除 `public/projects/tickbrick/demo.webp`（沒有作品使用）與空資料夾 `events/`、`writing/`、`questionfirst/`。本機未加入 git 的 4 張原始圖已由主 Agent 依使用者要求搬到 `Side Project/Question-First-原始圖/`（2026-12-24） |

實際案例：面試官輸入 `/contact`，看到找不到頁面，點導覽列的 Contact，整頁前往 `/#contact` 停在 Contact。打開 `/projects/tickbrik/?from=cv#top`（打錯字）也是找不到頁面，網址原樣保留；`/projects/tickbrick/` 照常打開作品浮層。

## 不修改的範圍

- 首頁各段、作品浮層、`index.html`、`src/styles/`、Token、套件、`.github/workflows/`。
- 20 會動到的檔案（`HomePage.vue`、`ProjectsSection.vue`、`ProjectCard.vue`、`CarouselCounter.vue`、`useMotion.js`、`projectsTrack.js`、`_breakpoints.scss`、`useRotateRestore.js`、`rotateRestore.js`）。`ProjectsSection.vue` 的改到作品區程式（`rejectProject`）改為不會被執行，20 合併後再清掉（待辦）。
- 作品網址在網站程式下載失敗時的備援：移到 24（等 20 合併）。

## 可修改的檔案

- `src/pages/NotFoundPage.vue`（新增）
- `src/router/routes.js`、`vite.config.js`
- `src/components/SiteNav.vue`、`src/components/SiteMenu.vue`
- `tests/not-found.test.js`（新增）
- `public/projects/`（只限上表第 9 項的刪除）
- 主 Agent：`.md`

## 分支

- 任務分支：`23-not-found`（從 QF `5fc3711` 建立）。這次由主 Agent 建立並切換（使用者 2026-12-24 同意，只限這一次；之後的分支、提交、合併仍由使用者在 Sourcetree 做，`CLAUDE.md` 不改）。

## 風險

- 一般（Sonnet 驗收）

## 使用的既有共用程式

- `SiteNav`（含 `SiteMenu`）、`HighlighterBrush`（`show()`）、`.grid-paper`

## 專屬寫法（共用工作單才填）

- 無

## 禁用 CSS 例外（2026-12-24 使用者批准）

| # | 位置 | 寫法 | 理由 |
| --- | --- | --- | --- |
| E1 | `NotFoundPage.vue` 回到首頁的文字與箭頭 | `transform: translateX(6px)`；`transform`、`color` 雙向過渡（箭頭延遲 `--duration-contact-stagger`） | 與 Contact 的 GitHub 列同一效果；改用內距會重新排版 |
| E2 | 同上 | 聚焦時顯示 hover 的樣子、外框透明 | 與 Contact 一致；25 談焦點框時回頭檢查 |
| E3 | `.not-found-page__main` | `min-block-size: 100svh` | 內容少，不設時方格紙只鋪一半；段落外框只能給首頁五段用 |
| E4 | 筆刷疊層的使用位置 | 加上找不到頁面的 404 | 用現成元件，不新增寫法 |

## Figma

- 無（使用者在示意頁與實際頁面比較後決定）

## 驗收清單

- [ ] `npm run lint:css`、`npm run test`、`npm run build` 通過；`dist/404.html` 存在，標題為 `404｜Irene Cheng`，沒有 `dist/404/` 資料夾
- [ ] 建置版（4173）：`/contact`、`/projects/tickbrik/`、`/projects/copywriting/` 顯示找不到頁面，網址不變，主控台無錯誤
- [ ] 找不到頁面的 Logo、導覽列連結、CV、手機選單項目、回到首頁都到對的地方
- [ ] 首頁導覽列、手機選單照常平滑捲動；6 個作品網址照常打開浮層
- [ ] 桌機 1440、平板 820、手機 375；矮螢幕時「回到首頁」看得到（手機橫放要捲動才完整，使用者 2026-12-26 接受）；不出現水平捲軸
- [ ] 鍵盤：Tab 依序選到 Logo、連結、CV、回到首頁，聚焦時顯示推開的樣子
- [ ] 減少動態：回到首頁的推開瞬間完成
- [ ] 沒有 JS：版面、筆刷完整，連結可用
- [ ] 中文註解、盤點表、文件同步
- [ ] 部署後：線上打開不存在的網址，看到找不到頁面（本機只能確認檔案）

文件同步：規格書 §2、§6、§7、版本 0.0.38【功能】；DESIGN 白名單 E1、E4、〈共用狀態規則〉E2、〈版面與文字〉E3、〈動畫〉；待辦刪除 404、舊網址、圖片清理、補封面，新增 24 的決定與 `rejectProject` 清理；開發規劃加 23～25。

## 實作回報（實作 Agent 填寫）

- 修改了什麼：主 Agent 實作（使用者希望盡快完成）。新增 `NotFoundPage.vue`；`routes.js` 加找不到頁面的路由與作品代號檢查（`beforeEnter`）；`vite.config.js` 產生 `404.html`；`SiteNav` 在找不到頁面時把連結改為回到首頁那一段並傳給 `SiteMenu`（新 prop `hrefs`，有值時點了不攔下）；新增 `tests/not-found.test.js`；刪除 `demo.webp` 與三個空資料夾；文件同步。
- 驗證結果：主 Agent 在開發版（5173）確認：`/contact`、`/projects/tickbrik/?from=cv#top`、`/projects/copywriting/` 顯示找不到頁面、網址原樣保留、標題正確；`/projects/tickbrick/` 照常打開浮層；首頁導覽列仍是 `#段落`；滑過「回到首頁」變紅橘並右移；點導覽列 About、手機選單 Projects 都整頁前往首頁該段，標題恢復；375 寬沒有水平捲軸；主控台只有原本就有的 vite-ssg 提醒。npm 指令、建置版、鍵盤、減少動態、沒有 JS 尚未驗證。
- 追加修正（2026-12-26，使用者執行指令後）：① `test` 有 1 項失敗：`NotFoundPage.vue` 的註解寫到「BASE_URL」，違反專屬寫法檢查，改寫註解；② 主 Agent 檢查 `dist/404.html` 發現標題仍是首頁的：vite-ssg 內附的 `@unhead/vue`（2.x）與專案安裝的（3.x）不互通，`useHead` 建置時沒有套用。改由 `vite.config.js` 的 `onPageRendered` 把標題寫進 `404.html`，移除 `useHead`，並加測試。`lint:css` 通過、`build` 產生 8 頁含 `dist/404.html`（2026-12-26 使用者執行）。
- 追加修正 2（2026-12-26，使用者實測）：「回到首頁 →」的箭頭比中文字的中心高約 1px（字型的行框中心比中文字高）。文字加 `text-box: trim-both cap alphabetic`，上下內距改為手機 14、900 以上 17，點擊範圍高仍是 44／50；主 Agent 量測箭頭與字的中心差 0.24～0.26px。不支援 `text-box` 的瀏覽器（Firefox 等）維持原樣、箭頭略高（同導覽列 Logo 的做法）。使用者實測其他項目都沒問題。
- 任務驗收（2026-12-26，Sonnet，非實作者）：通過，沒有必須修的問題。確認範圍只在可修改的檔案、20 的檔案未改；5173 的找不到頁面與網址保留、手機選單整頁前往、首頁導覽列不變；`dist/404.html` 標題正確、沒有 `dist/404/`；只用 E1～E4 與既有白名單；4173 的 1024、1440、375、812 寬沒有水平捲軸，桌機 Tab 順序與聚焦樣子正確，主控台無訊息；文件一致。建議 4 項記入待辦〈找不到頁面（23）留給後續〉；其中手機橫放 812×375 時「回到首頁」要捲動才完整，使用者 2026-12-26 決定接受（同首頁 Hero 的情況）。未驗證：GitHub Pages 實際回傳 `404.html`（部署後確認）、平板 820、手機鍵盤、CV 下載。
- 未解決／需主 Agent 確認：`.git/objects/maintenance.lock`（2026-12-16 建立、空檔）不是這次產生的，未處理。

## 整合驗收（主 Agent 依驗收 Agent 回報填寫）

- 日期：2026-12-26（QF `4f6ece6`，快轉合併；Sonnet，未參與實作與任務驗收）
- 指令結果：使用者在 QF 執行，`lint:css` 無錯誤、`test` 20 檔 338 項通過、`build` 產生 8 頁含 `dist/404.html`。
- 受影響的畫面：首頁桌機導覽列各連結與 Logo 照常平滑捲到該段、焦點移到段落，CV 連結正常；手機 375 選單點 Projects 關閉並捲到該段；Hero 筆刷照畫；`/projects/tickbrick/` 浮層開關正常。找不到頁面：5173 網址保留、不標示目前段落、點 About 整頁前往；4173 `/404.html` 在 1440、375 標題與畫面正常、沒有水平捲軸、手機選單與回到首頁正確。4173 首頁與 `/404.html` 主控台無訊息。
- 重複實作：`matchMedia`、`registerPlugin`、`scrollTo`、`BASE_URL`、`keydown` 都只在既有位置，沒有新增；連結網址的備援與 `router.resolve('/')` 各寫兩次，已記待辦。
- 文件：盤點表、0.0.38、DESIGN 例外、待辦、開發規劃一致。依驗收建議補正規格書 §4.4「直接跳」用途（拿掉作品代號不存在一項）與 §5.7「點擊」（找不到頁面時整頁前往）。未驗證：GitHub Pages 實際回傳 `404.html`（部署後確認，已記待辦）。
