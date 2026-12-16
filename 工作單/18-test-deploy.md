# 工作單 18：test-deploy（試部署到 GitHub Pages）

<!-- 規則見 CLAUDE.md〈分工〉一節。狀態欄只能由主 Agent 在使用者明確批准後填寫。 -->

狀態：✅ 已批准（Irene，2026-12-16）

## 批准範圍

以示意內容部署到 `https://irenewhc.github.io/`，確認部署流程、作品網址與手機實機。

| # | 決定 | 內容 |
| --- | --- | --- |
| 1 | repo | 改為公開（2026-12-16 公開前檢查：檔案與全部提交紀錄沒有密碼、金鑰，不需改寫紀錄） |
| 2 | 部署來源 | 照規則走 `QF` → `main`。**只有這一次**簡化上線前驗收（見〈簡化的上線前驗收〉），`CLAUDE.md` 不改；正式上線仍做完整驗收 |
| 3 | 不收錄標記 | `index.html` 加 `<meta name="robots" content="noindex" />`，7 個頁面都會有；不用 `robots.txt`（會連同網域下的 TickBrick、AfterFLOW 一起影響，且搜尋引擎會讀不到標記）。不加自動檢查，正式上線時移除寫在 `待辦清單.md` |
| 4 | 測試版標示 | 只改分頁標題：`測試版＿Irene Cheng｜系統分析×使用者體驗設計`；畫面不加標籤。正式上線時拿掉「測試版＿」 |
| 5 | h1 | Hero 隱藏文字改為 `Irene Cheng｜系統分析 × 使用者體驗設計` |
| 6 | 履歷、聯絡資訊、作品連結 | 全部保留現況 |
| 7 | 不存在的網址 | 這次用 GitHub 預設的 404 頁；自己的 404 頁正式上線前有時間再做，否則下次改版 |

實際案例：直接打開 `/projects/tickbrick/`，分頁標題為測試版標題、浮層已打開、HTML 有不收錄標記；打開 `/projects/tickbrik/`（打錯）看到 GitHub 的 404 頁。

## 不修改的範圍

- 畫面、樣式、作品與職涯文字、履歷、聯絡資訊、Hero 眉標、meta description、`CLAUDE.md`、套件、測試檔。
- `.github/workflows/`：由使用者在 GitHub 網頁新增 `deploy.yml`，本機不修改。

## 可修改的檔案

- `index.html`：不收錄標記、標題
- `src/sections/HeroSection.vue`：h1 內 `.sr-only` 文字
- 主 Agent：`.md`

## 分支

- 任務分支：`18-test-deploy`（從 QF 建立）

## 風險

- 一般，Sonnet 驗收

## 使用的既有共用程式

- 無

## 專屬寫法（共用工作單才填）

- 無

## 禁用 CSS 例外

- 本次不使用白名單以外的禁用 CSS／補位置方式

## Figma

- 無（畫面不變）

## 驗收清單

- [x] `npm run lint:css`、`npm run test`、`npm run build` 通過
- [x] 建置結果 7 個 HTML（首頁、6 個作品）都剛好有一個不收錄標記與新標題
- [x] 首頁仍只有一個 h1，隱藏文字為新文字，畫面沒有改變
- [x] 建置版首頁與作品頁主控台沒有錯誤
- [x] 差異只有〈可修改的檔案〉
- [x] 文件同步檢查：AI 判讀項目（見 CLAUDE.md〈驗證 › 文件同步檢查〉）

## 簡化的上線前驗收（`QF` 合併到 `main` 前，只限這次）

- [ ] `lint:css`、`test`、`build` 通過
- [ ] 建置版首頁與 6 個作品頁能打開，主控台沒有錯誤
- [ ] 7 個頁面都有不收錄標記

延到正式上線前：桌機 1440／手機 375 全部畫面、全站鍵盤與焦點、減少動態、`待辦清單.md` 其他標「上線前」的項目。**正式上線前的驗收須確認 7 個頁面都沒有不收錄標記、標題沒有「測試版＿」。**

## 部署步驟（使用者操作）

1. Sourcetree：`QF` 合併到 `main` 並推送（先於第 5 步，否則會部署到舊骨架）
2. GitHub：repo 改為 Public（先確認 Figma 分享設定、筆刷圖形來源）
3. Settings › Actions › General：Allow all actions
4. Settings › Pages：Source 選 GitHub Actions
5. GitHub 網頁在 `main` 新增 `.github/workflows/deploy.yml`（主 Agent 提供完整內容；Action 版本更新為支援 Node 24 的 checkout v7、setup-node v7、configure-pages v6、upload-pages-artifact v5、deploy-pages v5）。只在網頁新增，因為 Sourcetree 的授權沒有 workflow 權限，本機推送會被拒絕（專案建立時發生過，見 CLAUDE.md〈專案概要〉）；`deploy.yml` 會先跑 `lint:css`、`test`、`build`，任一失敗就不部署
6. 部署成功後測試，再 Pull `main`、把 `main` 合併回 `QF`

## 部署後測試

- [ ] 首頁、6 個作品網址直接打開與重新整理、`/#段落`、不存在的網址
- [ ] iPhone 實機：拖曳 Projects 進度線（跟手、放開對齊、在線上上下滑可捲頁面）、作品浮層開關、大圖兩指放大

## 實作回報（實作 Agent 填寫）

- 修改了什麼：`index.html` 加不收錄標記（附註解）並改標題；`HeroSection.vue` 的 h1 隱藏文字改為新定位。
- 驗證結果：實作 Agent 自查差異只有兩個檔案、舊文字無殘留；主 Agent 讀過差異相符。npm 指令由使用者執行，2026-12-16 使用者執行：`lint:css` 無錯誤、`test` 19 檔 317 項通過、`build` 產生 7 頁。任務驗收（Sonnet，非實作者）通過：7 頁各有一個不收錄標記與新標題，建置版首頁與 6 個作品頁能打開、主控台無錯誤，沒有必須修的問題。
- 未解決／需主 Agent 確認：無。

## 整合驗收（主 Agent 依驗收 Agent 回報填寫）

- 日期：
- 指令結果：
- 受影響的畫面：
- 重複實作：
- 文件：
