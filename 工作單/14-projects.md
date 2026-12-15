# 工作單 14：projects（長卷）

<!-- 規則見 CLAUDE.md〈分工〉一節。狀態欄只能由主 Agent 在使用者明確批准後填寫。 -->

狀態：☑️ 已完成（2026-12-15）（✅ 已批准：Irene，2026-12-15）

## 決定總表（Grill 10 題，2026-12-15）

| # | 題目 | 決定 |
| --- | --- | --- |
| 前置 | spike-projects | 不另做試做分支；風險最高的釘住、對齊、跳轉在本工作單最先做，手感在首頁以網址參數比較 |
| 1 | 拆分 | 兩張：14 長卷、15 浮層＋大圖。14 進行時可同時 Grill 15 |
| 2 | 範圍 | 不做滑鼠按住卡片拖曳、拖進度線紅點、模式切換後回到同一張（上線後補，記待辦）；游標不用 grab |
| 3 | 作品 | 6 個，順序：FORMOSOUL、AfterFLOW、TickBrick、QUESTION FIRST、EVENTS、行銷文案；FORMOSOUL 網站目前連不上，`liveUrl` 先為 `null`（原網址 `https://tibamef2e.com/tjd103/home`） |
| 4、8 | 停靠位置 | 平均分配：第 1 張在左邊界，最後一張右邊留 25% 寬，中間平均；釘住與滑動共用同一公式，手機算出來為靠左 |
| 5 | 矮螢幕 | 畫面高 900 以上照 Figma；900 → 780 漸變收緊（卡片內留白、高低錯落、問句 32／44 → 28／36）；放不下時標題往上移出，計數列一定看得到。大標題維持 48 |
| 6 | 捲動手感 | 每張 0.6 個畫面高、順著方向對齊；比較 0.4／0.8 與「最近的一張」 |
| 7 | 膠帶 | 照 Figma，每張都有（D1：螢光黃可用在作品卡膠帶） |
| 8 | 手機、平板 | 900 以下卡片 `min(260px, 72vw)`、間距 24；900 以上卡片 500、間距 56；只有觸控時不釘住 |
| 9 | 進場與特殊情況 | 見〈批准範圍 6.、7.〉 |
| 10 | 測試 | 長卷的手機項目用 Chrome 裝置模式測；實機項目與 12、13、08、05 移交項目一起延後，上線前必做 |
| — | 螢幕閱讀器 | 延到網站完成後；結構必要的名稱先用草稿 |

P1、E1～E5、I1、T1、D1 與風險「高」使用者於 2026-12-15 批准。

## 批准範圍

分兩階段：**階段一**實作＋比較參數；使用者選定後**階段二**移除參數。

### 1. 資料 `src/data/projects.js`

6 筆，欄位維持 `id`、`name`、`question`、`description`、`tags`、`liveUrl`（`info`、`chapters`、`cover` 由 15 加入）。`id`：`formosoul`、`afterflow`、`tickbrick`、`question-first`、`events`、`copywriting`。`liveUrl`：afterflow `https://irenewhc.github.io/AfterFLOW/Home/`、tickbrick `https://irenewhc.github.io/TickBrick/`，其餘 `null`。

`question` 可含一個 `\n`（顯示時換行，以 `white-space: pre-line`）。文字為示意：前三筆問句沿用現有的 formosoul、afterflow；event-ops 的問句給 events；其他自擬並在檔頭註明「示意」。`description` 開頭寫「（示意）」，長度足夠佔滿桌機 3 行（約 75 字）。

### 2. 純函式

`src/utils/scatter.js`：`createScatter(count, random = Math.random)` → `[{ level, jitter, tilt }]`
- `level`：-1（上）／0（中）／1（下），任何連續三張各一。
- `jitter`：-1～1。
- `tilt`：帶正負號的角度。三級：微 0.5–1.1、中 2.2–2.8、大 3.8–4.4，連續三張各一。相鄰同向只允許「微＋大」，其餘反向；連續三張不可全部同向。

`src/utils/projectsTrack.js`：
- `stopOffsets({ count, cardWidth, gap, gutter, viewport })` → 每張停靠時卡片列要左移的 px。`lastLeft = max(gutter, viewport × 0.75 − cardWidth)`，`shift = (lastLeft − gutter) ÷ (count − 1)`，`offset[i] = max(0, i × (cardWidth + gap − shift))`；`count` 為 1 時 `[0]`。
- `nearestIndex(position, offsets)`、`progressToIndex(progress, count)`、`indexToProgress(index, count)`。

都不碰瀏覽器，各有測試（散落以多組亂數、count 1～12 驗證全部規則）。

### 3. `src/stores/projects.js`（`useProjectsStore`）

`layout`（散落結果，空陣列＝尚未算；`ensureLayout(count)` 只算一次）、`current`（目前第幾張，0 起算）、`entered`（進場已播過或不需要播）。setup store 寫法比照 `activeSection.js`。亂數只能在 `onMounted` 之後呼叫。

### 4. `smoothScroll`（I1）

- 新增選項 `axis`：`'y'`（預設）或 `'x'`；其他值、或 `axis: 'x'` 但沒有傳元素 `container` 時丟出錯誤。量測、目的地、位置比對、寫入、畫面數都依軸。`'y'` 的行為完全不變。
- `instant` 用途加上「Projects 釘住模式觸控板左右滑」。檔頭與 JSDoc 更新，補測試。

### 5. `src/sections/ProjectsSection.vue`、`src/components/ProjectCard.vue`、`src/components/CarouselCounter.vue`

**結構**：`SectionShell id="projects"` › `.projects-section__track` › `.projects-section__stage` ›（眉標 `02`／`PROJECTS`、`h2`「每個專案，<br 只在 900 以下>都從一個問題開始。」）、`ul.projects-section__list`（每張 `li.projects-section__slot` 內一張 `ProjectCard`）、`CarouselCounter`。

**釘住模式**（CSS：`:global(.has-js …)` ＋ `fine-pointer`；JS：`finePointer`）
- stage `position: sticky`、高 `max(100dvh, 最小高)`、`inset-block-start: min(0px, 100dvh − 最小高)`（E1）；最小高 900 以上約 740px、以下約 820px，實作時量實際內容定值並註解。
- track 高＝stage 高＋（張數 − 1）× 每張距離 × 100dvh，全部用 CSS 算（張數、比例以自訂屬性傳入），不用 ScrollTrigger pin。
- `ScrollTrigger.create` 讀進度：start＝stage 開始黏住、end＝黏住結束（函式值，`invalidateOnRefresh`）；`onUpdate` 以 GSAP 寫卡片列 `x`（線性：進度 × 最後一張的 offset）（E3），更新 `current` 與進度。
- 對齊：ScrollTrigger `snap`，`snapTo: 1 / (張數 − 1)`、`directional` 依比較參數、`duration('snap')`、`ease('standard')`、`inertia: false`；`reducedMotion` 時不設 snap。
- 觸控板左右滑：stage 的 `wheel`（`passive: false`），`|deltaX| > |deltaY|` 且在釘住範圍內才處理：`preventDefault`，把水平距離換算成頁面捲動（卡片跟手 1:1），以 `smoothScroll(…, { instant: true })` 寫入，夾在 start～end。其他情況不攔。

**滑動模式**（其他；沒有 JS 時也是這種）
- 卡片列 `overflow-x: auto`、`scroll-snap-type: x mandatory`、`overscroll-behavior-x: contain`、隱藏捲軸（沒有 JS 時保留捲軸）；每張 `scroll-snap-align: start`、`scroll-margin-inline-start: gutter ＋ i × shift`（E5，用 CSS 算）；右端 padding 使最後一張可以停到定位。上下留足夠 padding，不裁到傾斜、膠帶與錯位。
- 以程式捲動時（→、進度線）暫停 scroll-snap，完成後恢復（`replaced` 時不恢復，由新的那趟負責）。
- 不顯示 NEXT 行（沒有 JS 時顯示 NEXT、隱藏計數列）。

**移到第 i 張** `goTo(i)`：釘住＝`smoothScroll(start ＋ i × 距離)`；滑動＝`smoothScroll(offset[i], { container: 卡片列, axis: 'x' })`。焦點不移。來源：→、點進度線、進度線方向鍵／Home／End、焦點在卡片時的左右方向鍵、Tab 選到卡片（`:focus-visible` 才處理，滑鼠點不處理）。
- ⚠️ 鍵盤處理要 `preventDefault` 與 `stopPropagation`：`smoothScroll` 開始時會在 `document` 監聽捲動按鍵，同一個事件往上傳會讓剛開始的捲動立刻停下。

**ProjectCard**：整張為 `RouterLink` 到 `/projects/代號/`。
- 排版照 Figma（單位依 DESIGN〈單位〉）：寬由 `--project-card-width` 決定；框 1.4px 墨紫、白底；內容內距 48／28／28；編號「#1」與名稱（Mono Bold 18、`--tracking-sm`、purple-800、間距約 22）→ 19 → 分隔線 1px `--color-grid` → 16 → `[ THE QUESTION ]`（Mono Regular 16／24、`--tracking-sm`）→ 8 → 問句（TC **Bold** 32／44，900 以下 20／28）→ 16 → 說明（TC Regular 16／24、墨紫、最多 3 行）→ 技術標籤（Mono Medium 16、purple-800、以「 · 」連接、過長換行）與 ↗（TC Bold 24、固定右下）。
- 同一列卡片等高（Grid／Flex stretch），不設固定高度。
- 膠帶（E2）：`position: absolute`、100×28、`rotate(-4deg)`、`--color-highlight`、不透明度 90%；左 34、上 −17.5；矮螢幕時上緣凸出縮到約 10px。`aria-hidden`。
- 散落：`transform: translateY() rotate()`；桌機錯落總高 90（上中下各差 45）＋ jitter 10px；900 以下 ±12px、不加 jitter。
- hover（`(hover: hover)`）與 `:focus-visible`：底色 purple-50、右上角紅點約 17px（距上 17、右 16，用 Grid 疊放，不用定位）、`slot` `position: relative`＋`z-index: var(--z-card-hover)`。瞬間變化。焦點框 2px 實線墨紫、外距 2px。

**矮螢幕漸變**（900 寬以上的釘住模式）：各值以 `clamp(矮值, 矮值 + (100dvh − 780px) × 斜率, 高值)`：問句字級 1.75 → 2rem、行高 36 → 44；卡片內距共收 32px；錯落 28 → 90；膠帶凸出。

**CarouselCounter**：「01 / 06」（Mono Medium 12、`--tracking-md`）、進度線（紅 2px ＋紅點 8 ＋ 灰 1.5px）、→（Mono Medium 16、28×28）。
- 進度以 `flex-grow` 分配紅線與灰線長度（自訂屬性 0～1），不用 transform。
- 進度線 `role="slider"`、`tabindex="0"`、`aria-valuemin/max/now`、`aria-valuetext="作品 5 / 6"`、草稿名稱；感應區總高 44；滑鼠移上時紅點 12px；游標 pointer。
- →：`button`，點擊範圍 44（E4）；hover、聚焦、按下（`usePressHold`）變紅橘；最後一張 `aria-disabled="true"`、不透明度 25%、點了不動。
- NEXT → 職涯軌跡：連結 `#career`（Mono Medium 12、`--tracking-sm`、靠右），有 JS 時 `smoothScroll` 並把焦點移到 Career；點擊範圍 44（E4）。

**間距**：桌機眉標 `--section-top`、眉標 → 標題 28、標題（Title 48／60，900 以下 32／44）→ 卡片約 12；計數列與 NEXT 間距 10，距畫面底 30。手機照 Figma：眉標 → 標題 8、標題 → 卡片 30、卡片 → 計數 36。滑動模式段落底部留 96。

### 6. 進場

- 開頁：有 `has-js` 時卡片先隱藏（`visibility: hidden`），`onMounted` 算好散落後處理：進場前只用透明（`opacity: 0`），讓 Tab 選得到（任務驗收後修改，使用者 2026-12-15 批准；原本進場前也是 `visibility: hidden`，一路按 Tab 會跳過全部卡片）。
- 從上方進來、卡片列上緣到達畫面 75% 時播一次：畫面內看得到的卡片依序從右側滑入並帶角度落定（動 `slot`，不動卡片本身的散落），`duration('card-enter')`、`duration('card-stagger')`、`ease('standard')`；畫面外的直接顯示。播完清掉 GSAP 寫入的樣式。
- 從下方回來、開頁時已捲過觸發點、`entered` 已為 true、減少動態：直接顯示。

### 7. 減少動態、沒有 JS

- 減少動態：照樣釘住；不自動對齊；→ 與進度線直接跳；不播進場。
- 沒有 JS：不釘住、不散落，卡片一列可左右捲；不顯示計數列，顯示 NEXT 連結（`#career`）。

### 8. `HomePage.vue`

占位換成 `<ProjectsSection>`，移除占位樣式與用不到的 import。比較參數（只在 `import.meta.env.DEV`，`provide('projectsCompare', …)`）：`step=0.6`（0.4、0.8）、`snap=dir`（`near`）、`q=28`（24：矮螢幕問句 24／32）、`tilt=4.4`（2.5：所有角度等比例縮小）。

## 不修改的範圍

- 其他段落、導覽列、對話框、路由、`useMotion`、`useActiveSection`、`ScrollCueDock`、套件、`vite.config.js`。作品浮層（15）：點卡片只改網址。

## 可修改的檔案

- 新增：`src/sections/ProjectsSection.vue`、`src/components/ProjectCard.vue`、`src/components/CarouselCounter.vue`、`src/stores/projects.js`、`src/utils/scatter.js`、`src/utils/projectsTrack.js`、`tests/projects.test.js`、`tests/scatter.test.js`、`tests/projects-track.test.js`
- 修改：`src/data/projects.js`、`src/composables/smoothScroll.js`、`tests/smooth-scroll.test.js`、`src/pages/HomePage.vue`
- 主 Agent：`src/styles/_tokens.scss`（T1，已改）、`.md`

## 分支

- 任務分支：`14-projects`（從 QF 建立）

## 風險

- 高（驗收 Agent 用 Opus；使用者 2026-12-15 批准）

## 使用的既有共用程式

- `useMotion`（`useMotion`、`duration`、`ease`）、`smoothScroll`、`usePressHold`、`SectionShell`、`SectionEyebrow`

## 專屬寫法（共用工作單才填）

- 無

## 禁用 CSS 例外（2026-12-15 批准）

| # | 位置 | 內容 |
| --- | --- | --- |
| E1 | `ProjectsSection.vue` `.projects-section__stage`（有 JS 且 `fine-pointer`） | `position: sticky`、固定高度 `max(100dvh, 最小高)`、畫面太矮時負的 `inset-block-start`。替代：ScrollTrigger pin 會另外插入元素，容易影響跳轉位置 |
| E2 | `ProjectCard.vue` 膠帶 | `position: absolute`＋`transform: rotate(-4deg)`。替代：一般排版無法疊在卡片邊緣外 |
| E3 | `ProjectsSection.vue` 卡片列 | GSAP 寫入 `x`（釘住時橫移） |
| E4 | `CarouselCounter.vue` → 與 NEXT | `position: relative`＋`::before` `absolute` 擴大點擊範圍到 44 |
| E5 | `ProjectsSection.vue` 滑動模式每張 | `scroll-margin-inline-start` 以算式設定停靠位置 |

既有白名單：作品卡散落、卡片 hover 浮起、進度線點擊範圍、GSAP 進場。需要其他例外時停止受影響部分並回報。

## Figma

- 桌機 `5:22`、手機 `79:958`、註解 `5:99`；Project Card `2:43`、Carousel Counter `88:1215`。數值已整理在〈批准範圍〉，與 Figma 不同處以本工作單為準。

## 驗收清單

- [ ] `npm run lint:css`、`npm run test`、`npm run build` 通過；建置版主控台無錯誤
- [ ] 1440×900、1440×780、1440×700、1920×1080、1024×768；手機 375×812；窄視窗＋滑鼠（800×800）
- [ ] 釘住：每張停靠位置符合公式；最後一張右邊留 25%；計數列一直看得到
- [ ] 對齊不與 `smoothScroll` 互搶：→ 連按、點進度線、導覽列從上往下與從下往上經過長卷、BACK TO TOP、NEXT
- [ ] 第 1 張往上、最後一張往下可直接離開
- [ ] 觸控板左右滑跟手、不觸發上一頁
- [ ] 滑動模式：停靠、→、進度線、計數；上下捲頁面不受影響
- [ ] 鍵盤：Tab 選到畫面外的卡片會移過去；方向鍵、Home、End；`:focus-visible`
- [ ] 散落規則；重新整理才換；進場只播一次，從下方回來不播
- [ ] 減少動態、沒有 JS
- [ ] Scroll Cue 碰到 Projects 照常淡出（13 移交）；段落偵測正常
- [ ] `smoothScroll` 回歸：其他段落的平滑捲動照舊
- [ ] 中文註解、文件同步、沒有重複實作共用程式
- [ ] 階段二後沒有殘留比較參數

## 比較結果與追加決定

| # | 項目 | 決定 |
| --- | --- | --- |
| 追加 1 | 略過長卷（I2，修改已完成的 04，2026-12-15 批准） | 點擊跳轉經過長卷時略過釘住的範圍，卡片列維持原樣。`smoothScroll.js` 新增 `registerSkipRange`、`planSkip`、`skipToActual`；原因：使用者實測按 NEXT、導覽列時要等卡片全部滑完 |
| 追加 2 | hover 紅點（2026-12-15） | 17 → 10px |
| 追加 3 | 矮螢幕問句（2026-12-15） | 28／36 → 26／36；比較參數 `q` 加 26 為預設 |
| 追加 4 | 標題與卡片的距離（2026-12-15） | 只改擠壓版（畫面高 900 以下）：標題到卡片 14 → 44、錯落 56 → 52、最小高 756 → 780，卡片離計數列較近；880 → 900 之間過渡回完整版。900 以上維持原樣（卡片 433、錯落 90、標題到卡片 14） |
| 追加 5 | 點進度線（2026-12-15） | 點在目前紅點附近原本沒反應（最接近的仍是同一張）；改為右邊至少前進一張、左邊至少後退一張 |
| 比較 | 對齊（2026-12-15） | 使用者觸控板實測：停手後對齊會頓一下、有被拉過去的感覺，兩種方式都是；改為釘住模式不自動對齊，停在哪裡就在哪裡，計數顯示最近的一張（取代第 6 題「順著方向對齊」）。使用者確認「順」；階段二已移除 snap 與 `--duration-snap`。觸控板左右滑正常 |
| 比較 | 每張距離（2026-12-15） | 0.8 個畫面高（拿掉對齊後重新比較） |
| 比較 | 傾斜（2026-12-15） | 維持 4.4° |
| 修正 | → 與進度線沒反應（使用者實測發現） | 自動對齊跑完後 `getTween(true)` 為 0，`?.kill()` 出錯；改為 `stopSnap()` |
| 主 Agent 修改 | 量測後直接改（不是實作子 Agent） | 卡片高度與標籤列距離、矮螢幕錯落 28～45、最小高 756、計數文字顏色、編號不換行、比較參數只在開頁讀一次、上列追加與修正 |

使用者滑鼠實測（2026-12-15）：進場、橫移、對齊、離開、回捲不重播、hover、點擊與返回、Tab、重新整理換排法通過。iPhone Chrome 實測（2026-12-15）：左右滑、上下捲、→、進度線、點擊、網址列收放、轉向全部通過；移交項目：選單背景鎖定、點選單項目、About 漸變與帶狀區、SCROLL／NEXT 通過，Android 返回鍵未測（沒有裝置）。

| # | 手機實測後的修正（修改已完成的 12、13，使用者 2026-12-15 批准） |
| --- | --- |
| M1 | 選單用手指或滑鼠打開時 × 維持原色（原本自動聚焦被當成鍵盤聚焦而變紅橘）；鍵盤打開照樣變色。關閉後焦點回到漢堡有同樣問題（iPhone 實測），一併修正。`SiteNav.vue` 傳 `byKeyboard`、`SiteMenu.vue` 加 `is-quiet` |
| M2 | About 手機帶狀區上緣加 96px 漸層（`mask-image`；原 40px，使用者覺得太短），文字慢慢淡掉；上方內距 24 → 104，數字位置不變 |
| M3 | 漢堡與選單 × 圖示 `overflow: visible`，邊緣不再被裁細 |

階段二（2026-12-15）：比較參數、`projectsCompare`、自動對齊已移除。

## 實作回報（實作 Agent 填寫）

（主 Agent 依實作子 Agent 回報與後續修改填寫，2026-12-15）

- 修改了什麼：新增 `ProjectsSection.vue`（釘住模式用 CSS `sticky`＋ScrollTrigger 讀進度橫移；滑動模式用原生左右捲動）、`ProjectCard.vue`、`CarouselCounter.vue`、`stores/projects.js`、`utils/scatter.js`、`utils/projectsTrack.js` 與三個測試檔；`data/projects.js` 改為 6 個作品（文字為示意）；`smoothScroll` 加 `axis`（I1）與略過區段（I2）；`_tokens.scss` 加 `--duration-card-enter`、`--duration-card-stagger`；`HomePage` 換上 Projects；M1～M3 修改 `SiteNav.vue`、`SiteMenu.vue`、`AboutSection.vue`。階段一的比較參數與自動對齊已移除。主 Agent 直接修改的部分見〈比較結果與追加決定〉。
- 驗證結果：使用者 2026-12-15 23:14 `npm run lint:css` 無錯誤、`npm run test` 18 檔 258 項通過、`npm run build` 成功（7 頁）。主 Agent（內建瀏覽器）開發版：1440×900／780／700／680、1920×1000、800×800、375×812；建置版 4173：1440×900 橫移與 → 、375×812 左右滑與 →、`/projects/tickbrick` 直接開啟、主控台無錯誤、壓縮後 CSS 保留 `sticky`、`mask-image`。使用者：滑鼠、觸控板、iPhone Chrome 實測通過（見上）。
- 未驗證：減少動態、關閉 JS、iPad、Android 返回鍵（已記待辦，網站完成後測）。M1 漢堡顏色、M2 96px 漸層使用者 2026-12-15 iPhone 確認通過。
- 未解決／需主 Agent 確認：畫面高 900 以上，最糟的隨機排法膠帶仍可能碰到標題區約 15px（使用者要求 900 以上維持原樣）；點卡片目前只換網址，浮層由 15 實作。

### 任務驗收（Opus，2026-12-15）

- 結論：不通過（必須修正 1～3），主 Agent 已修正。重驗（同一位驗收 Agent，2026-12-15）：有條件通過，必須 1～4 都已解決，試算 2304 組跳轉錯誤 0；條件為使用者重跑 test、build 並看建置版主控台。重驗建議「拆除時清掉 `held`」已採用，其餘記入待辦。
- 必須 1、2（已修）：在最後一張按 Home／點進度線最左邊／點 PROJECTS，頁面回到開頭但卡片停在原本那張。`planSkip` 往上時只有「起點或目的地看不到長卷」才略過，並留 1px 小數容許值；`registerSkipRange` 加 `clearAbove`、`clearBelow`、`onEnd`。主 Agent 另修：從 Contact 往上點 PROJECTS 時，維持狀態會在出發時就被解除；改為略過那一趟結束才檢查（`skipping`、`canReleaseHold`）。
- 必須 3（已修）：→ 捲到一半改點導覽列，之後 → 多跳一張；`pending` 被取代時也清除。
- 必須 4（已修）：進場前卡片不能用 Tab 選到；改為只用透明（使用者 2026-12-15 批准）。
- 建議（已修）：NEXT 的點擊範圍蓋住 → 底部 4px，改為往下擴大；文件不一致。其餘小項記入待辦。
- 修正後量測（內建瀏覽器，開發版）：1440×900 與 1440×700，第 4、6 張與 end＋300 點 PROJECTS、第 6 張按 Home、Contact → PROJECTS 都到第 1 張；第 4 張 → Contact、→ 途中改點 Career 再按 → 到第 2 張；BACK TO TOP 正常；Scroll Cue 碰到 Projects 照常淡出、段落偵測正確（13 移交項目完成）。新增測試 7 項。
- 最後結果：使用者 2026-12-15 23:30 `npm run lint:css` 無錯誤、`npm run test` 18 檔 265 項通過、`npm run build` 成功（7 頁）；主 Agent 檢查建置版 4173：第 6 張與 Contact 點 PROJECTS 都回到第 1 張、→ 到第 2 張、作品網址可開、主控台無錯誤。**任務驗收通過，可合併。**

## 整合驗收（主 Agent 依驗收 Agent 回報填寫）

- 日期：2026-12-15（驗收 Agent：Opus，未參與實作與任務驗收；`QF` @ `0d389d9`）。結論：通過，不需要 `14-projects-fix`。
- 指令結果：使用者 23:33 在 QF 執行，`npm run lint:css` 無錯誤、`npm run test` 18 檔 265 項通過、`npm run build` 成功 7 頁。驗收 Agent 另跑 stylelint 無錯誤；散落規則隨機 2 萬組，違規 0。
- 受影響的畫面：主 Agent 檢查建置版 4173，1440×900 與 375×812 的導覽列、選單、長卷、→ 正常，無左右溢出，主控台無錯誤。驗收 Agent 讀本批差異，Hero、About、Career、Contact、導覽列、選單、段落偵測未發現回歸；`smoothScroll` 上下捲動且沒有穿過長卷時，流程與之前相同。減少動態、關閉 JS、Android、iPad 依使用者決定延後，未驗證。
- 重複實作：沒有需要處理的重複。NEXT 的「捲到段落＋移焦點」是第四處相似寫法，併入既有待辦。
- 文件：盤點表、Token、E1～E5、版本紀錄 0.0.30、開發規劃一致；待辦 4 處過時文字已更新；15 開工前注意事項已寫入 15 工作單。
