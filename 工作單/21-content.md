# 工作單 21：content（更新正確的文字和圖片，並正式上線）

<!-- 規則見 CLAUDE.md〈分工〉一節。狀態欄只能由主 Agent 在使用者明確批准後填寫。 -->

狀態：✅ 已批准（2026-12-21，依使用者「把這些內容更新完…」指示；另批准本次一次性先上線、事後驗收，CLAUDE.md 不改）

## 批准範圍

把示意內容換成正式內容，完成後以「19＋21」**正式上線**（2026-12-17 Grill 決定）。

| # | 決定 | 內容 |
| --- | --- | --- |
| 1 | 作品 | 6 個作品全部保留（FORMOSOUL、AfterFLOW、TickBrick、QUESTION FIRST、EVENTS、行銷文案），順序不變；文字全部是正式內容，每個作品至少有封面圖，章節圖有才放。不再有「（示意）」 |
| 2 | 文字來源 | 使用者一次提供（`作品集內容.json` 逐格填寫）；使用者原文需要潤稿時，先給使用者看，同意後才寫進檔案。缺的資料列出來問，不編造經歷、數字或成果 |
| 3 | 圖片 | 使用者自己準備好：WebP、1600 × 1000（16:10），放進 `public/projects/作品代號/`，檔名小寫英文、數字、連字號；每張有 alt。封面重要內容放中間 1600 × 550 橫帶（矮螢幕上下裁切）。TickBrick 的示意圖 `demo.webp` 換成正式圖片，資料裡的檔名、alt、圖說一起改 |
| 4 | FORMOSOUL | 網站連不上（2026-12-17 內建瀏覽器確認）；`liveUrl` 依使用者提供的資料決定（維持 `null` 或新網址） |
| 5 | 職涯 | `career.js` 五個節點換成正式年份、職稱、補充說明、技能；最新一筆對齊「系統分析 × 使用者體驗設計」；節點用到的每個技能都剛好出現在技能三欄的其中一欄 |
| 6 | 履歷 | `public/cv.pdf` 同名覆蓋為正式檔；`src/utils/paths.js` 的 `resume.year` 改成正確年份 |
| 7 | meta description | `index.html` 改為含定位的一句話（使用者提供；先給使用者看，同意後才寫入） |
| 8 | 正式上線 | `index.html` 移除 `noindex` 與標題的「測試版＿」 |
| 9 | 測試 | `tests/projects.test.js` 寫死了舊內容，隨資料改：不再要求 description 開頭「（示意）」；作品順序、`liveUrl`、TickBrick 四章與流程文字、行銷文案 2 章、「至少一個作品沒有圖片」等寫死的內容依實際資料調整，改成檢查結構規則；description 最少 70 字是否保留，看到正式文字後與使用者決定 |
| 10 | 驗收模型 | 任務驗收、整合驗收用 Sonnet；**上線前驗收前，主 Agent 再問使用者是否改用 Opus** |
| 11 | 上線前驗收範圍 | 減少動態、關閉 JS 這次不測（使用者 2026-12-17 決定，只限這次），其餘照完整上線前驗收 |

追加批准（2026-12-21，使用者回覆「Ａ」「改」）：(15) `index.html` 加 `format-detection` meta，關閉 iOS 日期等自動連結；(14) 分享預覽圖：`public/QF-cover.png`（1200×630，使用者提供）與 `index.html` 的 og:/twitter 標籤；(12) `src/components/ProjectSheet.vue` 的 `.project-sheet__question` 加 `min-height`（問句行高 ×2），讓浮層問句固定兩行高，避免只有一行時筆刷蓋到導言；(13) meta description 改為「QUESTION FIRST — 以問題定錨，是收斂混亂的最短路徑。｜Irene 的無限個為什麼」。

## 不修改的範圍

- Hero 眉標「PRODUCT THINKING」維持原樣；`src/data/sections.js`（含螢幕閱讀器用的段落名稱 `label`）維持原樣，螢幕閱讀器相關延到網站完成後（待辦）。
- About 內文、Email、GitHub。
- 20 會動到的檔案：`ProjectsSection.vue`、`CarouselCounter.vue`、`ProjectCard.vue`、`HomePage.vue`、`useMotion.js`、`projectsTrack.js`、`_breakpoints.scss`。需要改時先問使用者。
- 分支 `20-ipad-projects`：不合併、不修改。
- `.github/workflows/`、套件、樣式（`src/styles/`）、`src/data/about.js`、`contact.js`。
- 不新增 og:image、自訂 404 頁、作品網址的 JS 下載失敗保險（上線後另開工作單；og:image 若來得及排在整合驗收後、上線前，另行 Grill）。

## 可修改的檔案

- `src/data/projects.js`
- `src/data/career.js`
- `src/utils/paths.js`（僅 `resume.year`）
- `public/cv.pdf`、`public/projects/*/`（使用者提供的檔案；放進後不由實作 Agent 轉檔）
- `index.html`（meta description、移除 `noindex` 與「測試版＿」）
- `tests/projects.test.js`、必要時 `tests/career.test.js`、`tests/public-files.test.js`
- 主 Agent：`.md`

## 分支

- 任務分支：`21-content`（從 QF `f9bc4aa` 建立，已確認）

## 風險

- 一般（Sonnet 驗收）；上線前驗收是否改 Opus，上線前再問使用者。

## 使用的既有共用程式

- 無

## 專屬寫法（共用工作單才填）

- 無

## 禁用 CSS 例外

- 本次不使用白名單以外的禁用 CSS／補位置方式

## Figma

- 無（畫面不變，只換內容）；不連線 Figma

## 公開前自查（使用者提交前）

repo 是公開的，提交過的檔案會留在紀錄裡。放進 `public/` 前請檢查：

- [ ] 履歷 PDF：電話、住址、身分證字號、生日等個資
- [ ] 圖片：他人清楚臉孔、名牌、證件、客戶或活動資料、不能公開的內容
- [ ] 文字：客戶名稱、他人姓名、不能公開的數字

## 驗收清單

- [ ] `npm run lint:css`、`npm run test`、`npm run build` 通過
- [ ] 文字全部是使用者提供或同意過的內容，沒有「（示意）」，沒有編造的經歷、數字或成果
- [ ] 問句在手機 375 兩行內；說明在卡片最多 3 行；浮層導言完整顯示
- [ ] 作品圖片缺檔時測試會指出檔名；每張有 alt；封面重要內容在安全區
- [ ] 職涯每個技能剛好一欄；時間軸、浮層、卡片高度在 1440、820、375 沒被撐壞
- [ ] `public/cv.pdf` 已是正式檔，`resume.year` 正確；Contact 與選單的履歷下載正常
- [ ] 7 個頁面（首頁與 6 個作品頁）都沒有 `noindex`，標題沒有「測試版＿」，description 為新文字
- [ ] 差異只有〈可修改的檔案〉
- [ ] 文件同步檢查：AI 判讀項目（見 CLAUDE.md〈驗證 › 文件同步檢查〉）

## 上線前驗收（`QF` 合併到 `main` 前，完整版）

18 的簡化只批准用一次，這次做完整驗收（CLAUDE.md〈分支與合併〉）：

- [ ] 全部路由，含 6 個作品頁直接重新整理與 `/#段落`
- [ ] 桌機 1440、手機 375 全部畫面
- [ ] 鍵盤操作與 `:focus-visible`
- 減少動態與關閉 JS：**這次上線不處理**（使用者 2026-12-17 決定，只限這次，`CLAUDE.md` 不改）；仍留在 `待辦清單.md`，上線後再處理
- [ ] `待辦清單.md` 其他標「上線前」的項目逐項決定：做、延後或不做
- [ ] 上線前，主 Agent 再問使用者驗收模型是否改用 Opus

## 部署後

- 使用者決定是否把 `QF` 合併到 `main`（推送即自動部署）。
- 主 Agent 提醒：把新的 `QF` 合併進 `20-ipad-projects`，再回到 20 的對話接續。
- 上線後待辦：og:image（若沒做）、自訂 404 頁、作品網址 JS 下載失敗保險。

## 實作回報（實作 Agent 填寫）

- 修改了什麼：projects.js、career.js、4 張 cover.webp、cv.pdf、index.html（移除 noindex 與測試版＿、meta description、og／twitter、format-detection）、tests/projects.test.js、ProjectSheet.vue（問句 min-height）、QF-cover.png、三份文件（主 Agent 實作；非實作 Agent 版本）。
- 驗證結果：lint:css、test（329 通過）、build（7 頁）皆通過。
- 未解決／需主 Agent 確認：無。

## 整合驗收（主 Agent 依驗收 Agent 回報填寫）

- 日期：2026-12-21（上線後補驗收，Opus；減少動態、關閉 JS 依使用者一次性決定未驗）
- 指令結果：lint:css、test、build 通過（使用者執行）；驗收 Agent 未跑指令。
- 受影響的畫面：首頁與 6 個作品頁，1440／820／375 及矮螢幕 1440×650 皆正常；問句固定兩行高、筆刷不蓋導言。
- 重複實作：無。
- 文件：已補規格書 §6 與版本 0.0.37、待辦清單、DESIGN.md 例外（min-height，2026-12-21 使用者批准）。其他：履歷含大頭照、學歷、前雇主名稱，使用者同意公開；舊網址 /projects/copywriting/ 為 404；demo.webp 與本機大圖列入待辦。
