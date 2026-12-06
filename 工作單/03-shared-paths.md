# 工作單 03：shared-paths

<!-- 規則見 CLAUDE.md〈分工〉一節。狀態欄只能由主 Agent 在使用者明確批准後填寫。 -->

狀態：☑️ 已完成（2026-12-06）（✅ 已批准：Irene，2026-12-06）

## 批准範圍

建立全站共用的網址工具、履歷設定、下載圖示與 Resume Button，以及開發用測試頁。11（Contact）、12（Nav）直接使用，不另外寫。

### 1. 檔案放置原則（已決定，寫入 CLAUDE.md）

- 網址要給網站以外的人或程式用的（履歷 PDF、og:image、作品圖片）→ `public/`，網址由 `paths.js` 組出。
- 只有網站自己的元件用的（例如筆刷 SVG）→ `src/assets/` 以 `import` 取得（Vite 自動處理 base）。

### 2. 網址工具 `src/utils/paths.js`（新資料夾 `src/utils/`：不依賴 Vue 的純函式）

- 檔案開頭中文註解說明用途；每個 export 附中文用途說明。
- `publicUrl(file)`：回傳 `import.meta.env.BASE_URL` ＋ 檔名（先去掉檔名開頭的 `/`）。例：base 為 `/` 時 `publicUrl('cv.pdf')` → `/cv.pdf`；base 為 `/portfolio/` 時 → `/portfolio/cv.pdf`。
- `resume`：履歷設定，全站唯一來源。
    - `file: 'cv.pdf'`（放在 `public/cv.pdf`）
    - `url`：`publicUrl(file)` 的結果
    - `downloadName: 'IreneCheng_CV.pdf'`（連結的 `download` 屬性，訪客存檔的名稱）
    - `year: 2026`（按鈕小字「PDF · 年份」；換新版履歷時一起改）
- `publicFiles`：`paths.js` 寫到的 `public/` 檔案清單（目前只有 `resume.file`），供存在檢查使用；14+ 有作品圖片時擴充。
- **不做**：含網域的完整網址（og:image）。由最後的 SEO 工作單在本檔加上。

### 3. 下載圖示 `src/components/DownloadIcon.vue`

- 根元素 `svg`，class `download-icon`，`viewBox="0 0 24 24"`，Tabler download（MIT，於註解註明出處）：
    - `M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2`、`M7 11l5 5l5 -5`、`M12 4l0 12`
    - `fill="none"`、`stroke="currentColor"`、**`stroke-width="1.8"`**（依 Figma：五處圖示線寬皆為尺寸 × 0.075，換算 24 單位為 1.8）、`stroke-linecap`／`stroke-linejoin` 為 `round`。
- `aria-hidden="true"`、`focusable="false"`（裝飾性；連結的文字負責說明）。
- 大小：元件變數 `--download-icon-size`（預設 16px，不是 Token），放的地方設定。寬高皆用它；`flex-shrink: 0`。
- 顏色：跟著文字顏色（`currentColor`），不在元件內設色。
- **hover／聚焦往下 2px**：外層連結（`a`）被 hover（包在 `hover` mixin 內）或 `:focus-visible` 時，圖示 `transform: translateY(2px)`（禁用 CSS 例外 1）。
    - 移進去：瞬間（hover／聚焦狀態 `transition: none`）。
    - 移開：`transform` 以 `var(--duration-fast)`、`var(--ease-standard)` 回到原位（例外 2 的同步部分）。
    - 規則寫在本元件內，任何連結裡的下載圖示都自動有此行為；請確認 scoped 樣式下選擇器確實生效（例如 `a:hover .download-icon` 編譯後仍能命中）。

### 4. Resume Button `src/components/ResumeButton.vue`

- 根元素 `a`，class `resume-button`，`href` 為 `resume.url`、`download` 為 `resume.downloadName`（皆從 `paths.js` 取得，不寫字串）。不需要 JS 即可下載。
- 內容：`下載履歷`（標題）、`PDF · {{ resume.year }}`（小字）、`DownloadIcon`。標題與小字上下排列在左，圖示在右，左右兩端對齊（`justify-content: space-between`）。
- 不接受 props。
- **尺寸（依畫面寬度，mobile-first）**：

    | | 預設（900px 以下，小） | `mq(nav)`（900px 以上，大） |
    | --- | --- | --- |
    | Figma | `79:843`／`79:870` | `5:390`／`5:395` |
    | 寬度 | 撐滿所在空間 | 剛好包住內容、最少 416px（以 rem 表示），文字變長可撐開；不論放在什麼容器都不被拉寬（2026-12-06 修訂，使用者批准：原寫法在直向 flex 容器內會被拉滿） |
    | 高度（由內距撐出，不寫死） | 72px | 96px |
    | 框線 | 1.5px | 2px |
    | 左右內距 | 18px | 40px |
    | 標題 | Noto Sans TC Bold 18px，行高約 26px | Noto Sans TC Black 24px，行高約 35px |
    | 標題與小字間距 | 4px | 6px |
    | 小字 | JetBrains Mono Medium 12px，字距 `--tracking-sm`，行高 16px | 同左 |
    | 圖示 | 35px | 41px |

    依〈樣式規範 › 5. 單位〉：文字用 rem、按鈕內距用 em、框線與圖示用 px、行高用 4 的倍數 px 或不加單位（換算後與 Figma 誤差 1px 內即可）。

- **配色（依所在區塊的 `data-theme`）**：

    | | 預設（淺底） | 所在區塊 `[data-theme="dark"]`（深底） |
    | --- | --- | --- |
    | 框線、標題、圖示 | `--color-ink-950` | `--color-white` |
    | 小字 | `--color-purple-800` | `--color-purple-300` |
    | 背景 | 透明（顯示所在區塊的底色） | 同左 |

- **hover（`hover` mixin 內）與 `:focus-visible`**：框線、標題、圖示變 `--color-signal`；小字不變；圖示往下 2px（由 DownloadIcon 負責）。深、淺兩種配色規則相同。
    - 移進去：瞬間（hover／聚焦狀態 `transition: none`）。
    - 移開：`color`、`border-color` 以 `var(--duration-fast)`、`var(--ease-standard)` 變回（禁用 CSS 例外 2），與圖示滑回同步。
    - 減少動態時 Token 歸零 → 瞬間恢復（不需另外寫）。
- 聚焦時不顯示瀏覽器預設外框，改以變紅橘表示聚焦（深底白→紅橘約 3.6:1、淺底墨紫→紅橘約 5:1，皆達聚焦前後 3:1）。外框改為透明（例如 `outline: 2px solid transparent`），讓 Windows 高對比模式仍會顯示外框；不寫 `outline: none`。（2026-12-06 修訂，使用者批准：原寫「不移除預設外框」，與紅橘聚焦重疊出現藍框）
- 不新增 Token、不新增色碼。

### 5. 開發用測試頁 `src/pages/DevResumePage.vue`（`/dev/resume/`）

- `src/router/routes.js`：在既有 `import.meta.env.DEV` 判斷內加入 `/dev/resume/`（動態 import），寫法同 `/dev/brush/`；build 不產生。
- 內容：
    1. 一行文字顯示目前尺寸：「目前：大（900px 以上）」／「目前：小（900px 以下）」，以 CSS 斷點切換顯示，不用 JS。
    2. 深色區塊（`data-theme="dark"`，背景 `var(--color-page-bg)`）與淺色區塊各放一顆 `ResumeButton`；淺色區塊模擬手機選單寬度時可限制容器寬度（例如 327px 的示意容器）以便看出「撐滿」。
    3. 一排下載圖示：10、13、16、35、41px（對應手機 CV、桌機 CV、Contact 第三列、選單按鈕、大按鈕），每個放在一個示意用的 `a` 裡（附尺寸文字），深淺兩種底各一排，用來確認 hover 下移。
    4. 顯示 `resume.url` 與 `resume.downloadName` 的實際值（從 `paths.js` 讀取，不寫字串）。
    5. 簡短操作說明（拉寬拉窄、hover、Tab、點擊下載、減少動態）。
- 測試頁不得使用白名單以外的禁用 CSS。

### 6. 占位檔 `public/cv.pdf`

- 一頁、有效的 PDF，內容只有英文「Resume coming soon (placeholder)」，不含任何個資。可在使用者資料夾用 Python 產生（需正確計算 xref 位移），產生後以程式確認檔頭 `%PDF-` 與結尾 `%%EOF`。

### 7. 測試

- `tests/exclusive-patterns.test.js` 加三列（見〈專屬寫法〉）。
- `tests/docs-sync.test.js`：盤點檢查的資料夾加入 `utils`。
- 新增 `tests/public-files.test.js`：`publicFiles` 的每個檔案都存在於 `public/`；失敗訊息寫出缺少的路徑（例如「public/cv.pdf 不存在」）。另確認 `publicUrl('cv.pdf')` 在 base 為 `/` 時回傳 `/cv.pdf`、檔名開頭有 `/` 時不會出現雙斜線。

## 不修改的範圍

- `src/main.js`（Router base 維持讀 `BASE_URL`）、`HighlighterBrush`、`/dev/brush/`、`HomePage.vue` 占位段落、`index.html`、`vite.config.js`。
- `src/styles/`（不新增 Token）。
- CV 小按鈕（12）、Contact 第三列（11）、og:image 完整網址與網域（SEO 工作單）。

## 可修改的檔案

- `src/utils/paths.js`（新增）
- `src/components/DownloadIcon.vue`（新增）
- `src/components/ResumeButton.vue`（新增）
- `src/pages/DevResumePage.vue`（新增）
- `src/router/routes.js`
- `public/cv.pdf`（新增）
- `tests/exclusive-patterns.test.js`
- `tests/docs-sync.test.js`
- `tests/public-files.test.js`（新增）

## 分支

- 任務分支：`03-shared-paths`（從 QF 建立）

## 風險

- 一般

## 使用的既有共用程式

- 無（沒有 GSAP 動畫，不需要 `useMotion`；減少動態由時間 Token 歸零處理）。
- 斷點與功能查詢使用 `_breakpoints.scss` 的 `mq(nav)`、`hover` mixin。

## 專屬寫法（共用工作單才填）

| 寫法 | 只能出現在 | 應改用 |
| --- | --- | --- |
| `BASE_URL` | `src/utils/paths.js`、`src/main.js`（Router base，Vite 標準寫法） | `publicUrl()` |
| `cv.pdf` | `src/utils/paths.js` | `resume.url` |
| `IreneCheng_CV` | `src/utils/paths.js` | `resume.downloadName` |

## 禁用 CSS 例外（使用者 2026-12-06 批准）

1. **下載圖示 hover／聚焦下移 2px**
    - 位置：`DownloadIcon.vue` 的圖示本體；外層連結 hover（`hover` mixin 內）或 `:focus-visible` 時。影響全站履歷入口的下載圖示。
    - 寫法與用途：`transform: translateY(2px)`，只移動圖示、不影響周圍版面；移開時以 `--duration-fast`、`--ease-standard` 回到原位。
    - 必要性：改 margin／padding 會改變內部空間、屬於人工偏移；GSAP 結果同樣寫入 transform 且過重。
    - 驗證：`/dev/resume/` 以滑鼠與 Tab 確認圖示下移、框與文字不動。
2. **履歷入口移開時顏色慢慢變回**
    - 位置：`ResumeButton.vue` 的 `color`、`border-color`；白名單範圍為「履歷下載入口」，日後 11 的 Contact 第三列、12 的 CV 小按鈕照同一設定使用。
    - 寫法與用途：只在移開（離開 hover／聚焦）時對 `color`、`border-color` 加過渡（`--duration-fast`、`--ease-standard`），與圖示滑回同步；移進去瞬間。
    - 必要性：只讓圖示滑回（不加例外）時顏色與圖示不同步，使用者比較後未採用；疊兩層淡化 opacity 需要重複內容且另需 `position: absolute`；GSAP 動的仍是顏色且過重。
    - 取捨：顏色過渡需重繪，範圍僅一顆按鈕，影響可忽略；減少動態時 Token 歸零為瞬間；觸控裝置無 hover 不受影響。
    - 驗證：`/dev/resume/` 移進瞬間變紅橘，移開時顏色與圖示同時在 250ms 內恢復；開啟減少動態後為瞬間。

## Figma

- 桌機節點：Resume Button `5:400`（Default `5:390`、Hover `5:395`）；桌機 CV `4:25`、`39:704`（圖示 13px 參考）
- 手機節點：Mobile Menu `79:875`（深 `79:843`、淺 `79:870`）；Mobile Nav `79:820`（圖示 10px 參考）；Contact 第三列 `102:1161`（圖示 16px 參考）
- 與 Figma 不同（使用者決定，Figma 待使用者修正）：按鈕小字 Figma 為「RESUME.PDF · 2026」，改為「PDF · 2026」；淺底版 hover Figma 未畫，與深底版相同（變紅橘）。

## 驗收清單

- [ ] `npm run lint:css`、`npm run test`、`npm run build` 通過
- [ ] 900px 以上：大按鈕寬度為 416px，不隨區塊撐滿
- [ ] `/dev/resume/`：900px 以上兩顆都是大按鈕、以下都是小按鈕，頁面尺寸文字同步改變；尺寸、字級、框線、圖示對照 Figma `5:390`、`79:843`、`79:870`
- [ ] 深色區塊白框白字淡紫小字；淺色區塊深框深字紫色小字
- [ ] hover 與 Tab 聚焦：框、標題、圖示瞬間變紅橘，圖示下移 2px，小字不變；移開時顏色與圖示在 250ms 內同步恢復；Tab 聚焦時不出現瀏覽器預設的藍框
- [ ] `prefers-reduced-motion` 開啟時：hover 效果照樣出現，移開時瞬間恢復
- [ ] 點擊按鈕：存檔名為 `IreneCheng_CV.pdf`，開啟為占位內容；直接開 `/cv.pdf` 可開啟（關閉 JS 時仍可下載：測試頁需要 JS 才會顯示，03 只確認是一般 `<a href download>` 連結，實際測試移到 11／12 接上正式頁面時）
- [ ] 下載圖示五種尺寸顯示正確，放在連結裡 hover 時下移
- [ ] `npm run build` 後 `dist/cv.pdf` 存在，`dist` 內沒有 `dev/resume`
- [ ] 新增的元件、utils 已有中文註解（盤點表由主 Agent 更新）
- [ ] 文件同步檢查：AI 判讀項目（見 CLAUDE.md〈驗證 › 文件同步檢查〉）
- [ ] 「使用的既有共用程式」都有使用，沒有另外寫一份相同功能；`src/` 內沒有寫死 `/cv.pdf` 或自行組 `BASE_URL`

## 實作回報（實作 Agent 填寫）

- 修改了什麼：新增 `src/utils/paths.js`（`publicUrl`、`resume`、`publicFiles`）、`DownloadIcon.vue`（Tabler download，線寬 1.8，元件變數 --download-icon-size，外層連結 hover／聚焦下移 2px）、`ResumeButton.vue`（元件變數 --resume-ink、--resume-sub 控制配色；小：內距 0.72em／1.125em、框 1.5px、標題 1.125rem 行高 1.45、圖示 35px；大：`inline-flex`、最少 26rem、內距 1.094em／2.5em、框 2px、標題 1.5rem Black 行高 1.46、圖示 41px）、`DevResumePage.vue` 與 `/dev/resume/` 路由、`public/cv.pdf`（一頁英文占位）、`tests/public-files.test.js`；`exclusive-patterns` 加三列、`docs-sync` 加入 `utils`。（實作 Agent：Sonnet，2026-12-06）
- 驗證結果：未執行 `npm` 指令（環境限制）。靜態檢查：`src/` 內 `BASE_URL`、`cv.pdf`、`IreneCheng_CV` 只出現在 `paths.js`（`BASE_URL` 另有允許的 `main.js`）；`cv.pdf` 檔頭 `%PDF-1.4`、檔尾 `%%EOF`，xref 位移回讀正確。主 Agent 已讀過四個新檔，與工作單一致。
- 未解決／需主 Agent 確認：① Stylelint 未實際執行，`a:hover .download-icon` 等選擇器依設定檔判斷應可通過，待使用者跑 `npm run lint:css` 確認。② 標題與圖示之間未加 `gap`（Figma 亦為 0、以兩端對齊；按鈕文字固定，不會貼近），不加。③ 元件變數 --resume-ink、--resume-sub 不是 Token，已在元件註解說明。
- 修正（2026-12-06，使用者瀏覽器確認後批准）：`ResumeButton.vue` 加 `outline: 2px solid transparent`（Tab 不再出現預設藍框，高對比模式仍有外框）；900px 以上加 `inline-size: fit-content`（大按鈕不被容器拉寬）。使用者比較示意後決定：聚焦維持只變紅橘，不加全站焦點框（DESIGN.md 已註明履歷下載入口例外）；修正後重跑 `lint:css` 無錯誤、`test` 58 項通過、`build` 成功，寬度與 Tab 使用者確認沒問題。使用者第一次執行結果：`lint:css` 無錯誤、`test` 5 檔 58 項通過、`build` 成功、`dist/cv.pdf` 存在、`dist` 無 dev 頁；下載檔名 `IreneCheng_CV.pdf` 正確。

## 整合驗收（主 Agent 依驗收 Agent 回報填寫）

- 日期：2026-12-06（`QF` `ee394cc`，驗收 Agent：Sonnet，非實作者）
- 指令結果：使用者在 `QF` 執行，`npm run lint:css` 無錯誤；`npm run test` 5 檔 58 項通過；`npm run build` 成功（產生首頁與 3 個作品頁）。
- 受影響的畫面：`routes.js` 只新增 `/dev/resume/`，首頁、作品路由、`/dev/brush/` 不變，兩個 dev 路由仍只在 DEV；目前沒有正式段落使用 `ResumeButton`／`DownloadIcon`／`paths.js`。`/dev/resume/` 的寬度、Tab 聚焦、下載檔名已於任務分支由使用者確認，合併後無新差異。
- 重複實作：無。`matchMedia`、`registerPlugin` 只在 `useMotion.js`；`BASE_URL` 只在 `paths.js` 與 `main.js`（Router base，允許）；`cv.pdf`、`IreneCheng_CV` 只在 `paths.js`；`scrollTo`、`IntersectionObserver`、`keydown` 未出現；沒有自寫下載圖示或自行組履歷網址。
- 文件：`QF` 上盤點表含 `paths`、`DownloadIcon`、`ResumeButton`、`DevResumePage`；版本紀錄 0.0.12 一句話；規格書 §3.1、§4.3、§5.6、§6，DESIGN.md 元件列、白名單兩項例外、焦點框例外，待辦清單 03 後續項目，CLAUDE.md utils 與〈網址與路徑〉皆與程式一致，與 VIBE_CODING_RULES.md 無矛盾。`QF` 與 `03-shared-paths` 內容相同。
