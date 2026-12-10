# 工作單 10：career

<!-- 規則見 CLAUDE.md〈分工〉一節。狀態欄只能由主 Agent 在使用者明確批准後填寫。 -->

狀態：☑️ 已完成（2026-12-10）（✅ 已批准：Irene，2026-12-10）

## 決定總表（Grill 20 題，2026-12-10）

| # | 題目 | 決定 |
| --- | --- | --- |
| 1 | 範圍 | 新增 `src/sections/CareerSection.vue`，外框 `<SectionShell id="career">`（不加 `full-screen`）；`HomePage.vue` 換掉 Career 占位；眉標「03 // CAREER & SKILLS」；標題 `h2`「換工具，不換問句。」 |
| 2 | 資料 | `career.js` 另外加 `skillGroups`（WHY／WHAT／HOW：英文、標題、說明、技能清單，順序照 Figma）；節點的 `skills` 寫技能名稱（A） |
| 3 | 切換條件 | 寬度決定版面；橫向版用滑鼠移入（只在可 hover 的裝置）、點擊、鍵盤聚焦都能選節點（C） |
| 4 | 寬度與字級 | 900（`nav`）以上橫向時間軸。選中：900 時 20px，漸變到 1200 的 28px；平常＝選中 × 24／28、最小 20px（使用者在比較頁比較 X1～X4、②、②'、①後選定）。未選中 Medium 500、墨紫，全站（含手機手風琴）套用。X2（左右分欄）使用者設計時已排除 |
| 5 | 預設節點的筆刷 | B3+：Career 從上方段落（Hero、About、Projects）變成目前段落時畫；還沒畫過時，從下方回來也畫一次（使用者在捲動模擬比較 B1／B2／B3 後選定；補「還沒畫過」是為了直接打開 `/#contact` 再往上捲的情況） |
| 6 | 再碰已選中的節點 | 不重畫（A） |
| 7 | 結構與螢幕閱讀器 | `<ol>`＋`<button aria-pressed>`；按鈕內含 `.sr-only`「相關技能：…」（A2，不用 `aria-describedby`：VoiceOver 關掉提示時不念）；三欄標題 `h3` |
| 8 | 焦點顯示 | 橫向版節點不顯示焦點框，以選中樣子表示，外框透明；全站焦點框定案時回頭檢查（C） |
| 9 | 手風琴收合 | 點已展開的節點會收起，此時沒有展開；切到橫向版時回到最後一次選中的節點，筆刷直接完整、不重畫（A） |
| 10 | 手機選中職稱 | 20px Black，不放大（A） |
| 11 | 技能區 | 照 Figma；手機技能總表每組標題下加一句說明（跟桌機同一句，Figma 沒有，使用者決定） |
| 12 | 筆刷圖形 | 桌機、手機都用 `brush-career.svg`（Figma 桌機筆刷 `51:336` 遺失）；位置先用手機的 em 值，實作後量 |
| 13 | 筆刷手感 | 0.6 秒、`--ease-brush`（K1 確認）；全站完成後再檢視速度（待辦） |
| 14 | 沒有 JS | 只在選中的節點放筆刷元件（`v-if`），沒有 JS 時只有預設節點有筆刷（B） |
| 15 | 圓點 | CSS `transform: scale()` 過渡，`--duration-fast`＋`--ease-pop`（A，白名單例外） |
| 16 | 手風琴箭頭 | CSS `transform: rotate(180deg)` 過渡，`--duration-base`＋`--ease-standard`，顏色瞬間變（A，白名單例外，與 15 同一列） |
| 17 | 其他變化 | 補充說明：新節點淡入（`--duration-base`、`--ease-standard`），舊節點瞬間消失；技能刷黃、職稱字級字重、手風琴展開收起：瞬間；減少動態：全部瞬間、筆刷直接完整 |
| 18 | Career → Contact 標示 | 10 不做，11 開工前決定（待辦） |
| 19 | Figma 底部兩行字 | 不放（「※ 節點內容為示意」「● 刷黃＝…」為設計註解） |
| 20 | 測試 | `tests/career.test.js` 第 1～5 項；不做「每個技能至少被一個節點用到」（規格沒有這條規則） |
| 追加 1 | 橫向版筆刷位置 | A：用 Figma 桌機筆刷外框（`Highlighter / Active Node`，圖形遺失但外框還在）的數值 -0.214em、0.75em、107%、0.786em；手機維持 02 對照值（Scripter 量測後，2026-12-10 使用者決定） |
| 追加 2 | 手機技能總表說明 | B：14px／20px Regular、`--color-purple-900`；組標籤 → 說明 4px、說明 → 技能 8px（Figma 沒有畫，2026-12-10 使用者決定） |
| 追加 3 | 選中職稱字重 | 選中 Bold 700、未選中 Medium 500，兩種版面相同（取代第 4、10 題的選中 Black）。原因：使用者實機看建置版覺得選中的 Black 太粗，在比較頁比較 900／800／700 與未選中 500／400 後選定（2026-12-10 批准） |
| 追加 4 | 三欄標題字重 | 「提問定錨／系統拆解／實作秩序」（`h3`）改為 Bold 700；整個 DESIGN 字級表 Heading 角色由 Black 改為 Bold（浮層章節 14+ 照新規則）。原因：使用者看建置版覺得太粗（2026-12-10 批准） |
| 追加 5 | 其他標題字重 | 段落標題 h2（Title）改為 Bold 700；DESIGN 字級表 Title、Question XL、Question L、Question M、Menu 由 Black 改為 Bold（12、13、14+ 照新規則）；〈字重規則〉改為只有 Display 與 Logo 用 Black；使用者要求 Resume Button 標題一起調整，看過 Bold 後改為兩種尺寸都是 Medium 500（原為大 Black、小 Bold；修改已完成的 03 `ResumeButton.vue`，可修改的檔案加入此檔；小尺寸等 12 手機實測後可能再改細）。原因：使用者看建置版後統一標題粗細（2026-12-10 批准） |
| 更正 | 桌機三欄說明字級 | Scripter 量測為 16px／28px Regular（第 11 題時主 Agent 誤說 14px，2026-12-10 更正） |
| 提案 | 版面切換 | P1：兩種版面都寫進 HTML，CSS 依寬度只顯示一種（不需 JS 判斷寬度、不修改 01；預先產生的 HTML 一開始就是正確版面） |

## 批准範圍

### 1. `src/data/career.js`

- `career` 陣列不變（欄位、內容、順序）。
- 新增 `export const skillGroups`，三筆，順序 WHY、WHAT、HOW：

    | `key` | `en` | `title` | `description` | `skills`（順序照 Figma） |
    | --- | --- | --- | --- | --- |
    | `WHY` | `DEFINE` | 提問定錨 | 在動手之前，先找到真正的問題。 | 需求訪談、利害關係人溝通、專案規劃、風險預判、跨部門統籌 |
    | `WHAT` | `STRUCTURE` | 系統拆解 | 把模糊的需求，收斂成可執行的藍圖。 | 資訊架構、使用者流程、Wireframe、Figma、Design System |
    | `HOW` | `BUILD` | 實作秩序 | 讓使用者不需說明書，就能順暢走完。 | Vue 3、Pinia、JavaScript、SCSS、GSAP、Git |

- 檔頭註解補上 `skillGroups` 的說明（每個技能只屬於一欄；節點的技能以名稱對應）。只放資料，不放函式。

### 2. `src/sections/CareerSection.vue`（新增）

根元素 `<SectionShell id="career" class="career-section">`；版面樣式寫在 `.career-section`（Vue 會把 class 合併到外框的 `section`；不寫 background 簡寫）。`padding-inline: var(--gutter)`、`padding-block-start: var(--section-top)`。

**結構（P1：兩種版面都輸出，CSS 依寬度只顯示一種）**

```
SectionShell.career-section
├─ SectionEyebrow number="03" name="CAREER & SKILLS"
├─ h2.career-section__title     換工具，<br>不換問句。
├─ div.career-section__wide     （900 以上顯示，以下 display: none）
│   ├─ ol.career-section__timeline
│   │   └─ li.career-section__node（× 5，選中加 is-active）
│   │       └─ button[type=button][aria-pressed]
│   │           ├─ span.career-section__dot（aria-hidden）
│   │           ├─ span.career-section__period
│   │           ├─ span.career-section__node-title  選中：<HighlighterBrush shape="career">職稱</HighlighterBrush>；其他：純文字
│   │           ├─ span.career-section__note        （note 為空字串時仍輸出空元素，保留高度）
│   │           └─ span.sr-only                     相關技能：技能1、技能2…（以「、」連接）
│   └─ div.career-section__groups
│       └─ div.career-section__group（× 3）
│           ├─ p  WHY · DEFINE
│           ├─ h3 提問定錨
│           ├─ p  說明
│           └─ ul > li.career-section__chip（選中節點的技能加 is-active）
└─ div.career-section__narrow   （900 以下顯示，以上 display: none）
    ├─ ol.career-section__accordion
    │   └─ li.career-section__item（× 5，展開中加 is-active）
    │       ├─ button[type=button][aria-expanded][aria-controls]
    │       │   ├─ span.career-section__dot（aria-hidden）
    │       │   ├─ span.career-section__period
    │       │   ├─ span.career-section__node-title  展開中：<HighlighterBrush shape="career">；其他：純文字
    │       │   └─ svg.career-section__chevron（Tabler chevron-down，aria-hidden）
    │       └─ div[id][hidden=未展開]
    │           ├─ p.career-section__note（note 為空字串時不輸出）
    │           └─ ul > li.career-section__chip（節點自己的技能順序）
    └─ div.career-section__all
        ├─ p  ALL SKILLS
        └─ div（× 3）
            ├─ h3 WHY · 提問定錨
            ├─ p  說明
            └─ ul > li.career-section__chip
```

- 段落標題 `h2`；`h1` 只在 Hero（`tests/heading.test.js`）。
- 手風琴展開區的 `id` 用 `useId()` 組出，與按鈕的 `aria-controls` 對應。

**狀態（只有兩個值）**

- `selected`：最後選中的節點索引，一定有值，開頁為 0（最新）。
- `expanded`：手機是否展開 `selected`，開頁為 true。
- 橫向版顯示 `selected`；手風琴在 `expanded` 為 true 時展開 `selected`。
- `hasDrawn`：是否畫過任何一次筆刷（B3+ 用）。

**操作**

| 操作 | 處理 |
| --- | --- |
| 橫向版：滑鼠移入節點按鈕（只在 `isMatched('hover')` 為 true）、點擊、聚焦 | 同一個函式：是 `selected` 就忽略；否則 `selected = i`、`expanded = true`，下一個 tick 畫筆刷 |
| 手風琴：點節點按鈕 | 是 `selected` 且 `expanded` → `expanded = false`（手機的筆刷元件隨 `v-if` 移除）；是 `selected` 但未展開 → `expanded = true`，下一個 tick 畫筆刷；其他節點 → `selected = i`、`expanded = true`，下一個 tick 畫筆刷 |
| 段落偵測：`useActiveSectionStore().current` 變成 `career` | 前一個值在 `sections.js` 的順序排在 `career` 之前（從上方來），或 `hasDrawn` 為 false → 畫筆刷；否則不動 |

- **畫筆刷**＝兩種版面目前存在的筆刷元件（橫向版一個、手風琴展開時一個）都呼叫 `draw()`，並把 `hasDrawn` 設為 true。看不到的那一個也畫，切換寬度時已經完整（決定 9）。
- 換節點時舊節點的筆刷元件由 `v-if` 移除（畫面上等於 `hide()`，直接消失）。
- 筆刷元件在 `v-if` 內，用函式 ref 取得（`:ref="(el) => …"`）；新元件掛好後（`nextTick`）才呼叫 `draw()`。
- 監聽 store 的程式在 `onMounted` 內建立（只在瀏覽器）；建立時若 `current` 已經是 `career`，視為從上方來，直接畫一次。
- 不使用 `matchMedia`、`IntersectionObserver`、`keydown`；`window`、`document` 只在 `onMounted` 之後使用。

**擺放數值**：見下方〈擺放數值〉一節（使用者量 Figma 後由主 Agent 填入；未填入前實作 Agent 不得自行估值）。

**樣式**

- 標題：Noto Sans TC Bold（700，追加 5，原為 Black），手機 `2rem`／`44px`、900 以上 `3rem`／`60px`、`--color-ink-950`（DESIGN 字級表 Title）。
- 期間：JetBrains Mono Medium `0.75rem`、行高 `16px`、`--tracking-sm`、`--color-purple-800`。
- 節點職稱：
    - 橫向版：平常 `font-size: max(1.25rem, 選中字級 × 6 / 7)`、`font-weight: 500`；選中 `font-size: clamp(1.25rem, calc(1.25rem + (100vw - 900px) * 8 / 300), 1.75rem)`、`font-weight: 700`（追加 3，原為 900）；`white-space: nowrap`；`--color-ink-950`。選中字級寫成元件內的 CSS 變數再給平常字級引用（不是 Token）。
    - 手風琴：`1.25rem`、行高 `1.45`，平常 500、展開中 700（追加 3，原為 900）。
    - 職稱行高兩種版面都用不加單位的 `1.45`（Figma Auto：24px→35、28px→41、20px→29）。
- 補充說明：Noto Sans TC Regular `0.875rem`／`20px`、`--color-purple-900`（DESIGN 字級表 Caption）。橫向版平常 `opacity: 0`、選中 `opacity: 1`；只有選中時加 `transition: opacity var(--duration-base) var(--ease-standard)`（新的淡入、舊的瞬間消失）。
- 筆刷位置（設在筆刷元件的 class 上）：橫向版 `--brush-x: -0.214em`、`--brush-y: 0.75em`、`--brush-width: 107%`、`--brush-height: 0.786em`（追加 1）；手風琴 `--brush-x: -0.25em`、`--brush-y: 0.95em`、`--brush-width: 120%`、`--brush-height: 0.6em`。
- 筆刷蓋到下方文字：補充說明（橫向版）與手風琴展開區的第一個元素加 `z-index: var(--z-over-brush)`，放在 Grid／Flex 子元素上，不加定位（09 做法）；按鈕本身設 `display: grid`。
- 圓點：選中時 `background-color` 與框色瞬間換成 `--color-signal`，並 `transform: scale(<擺放數值>)`；`transition: transform var(--duration-fast) var(--ease-pop)`（白名單例外，只動 transform）。
- 橫向時間軸的線：用 `li` 的背景漸層畫 1px 橫線（`--color-ink-950`），垂直位置在圓點中心，從第一個圓點延伸到內容右緣；圓點有白底蓋住線。不用定位。
- 手風琴的直線：用 `li` 的背景漸層畫 1px 直線（`--color-ink-950`），從圓點中心往下到下一個節點的圓點中心；最後一個節點不畫。不用定位。
- 手風琴箭頭：平常 `--color-purple-300`；展開中瞬間換成 `--color-signal`，並 `transform: rotate(180deg)`；`transition: transform var(--duration-base) var(--ease-standard)`（白名單例外）。
- 三欄技能：上方 1px `--color-purple-300` 分隔線；三欄 `grid-template-columns: repeat(3, minmax(0, 1fr))`，第 2、3 欄左側 1px `--color-purple-300` 直線（用相鄰選擇器 `.career-section__group + .career-section__group`，不用 `:nth-child()`）。欄標籤 Mono Bold `0.75rem`、行高 `16px`、`--tracking-md`、`--color-purple-800`；`h3` Noto Sans TC Bold（700，追加 4，原為 Black）`1.5rem`／`32px`、`--color-ink-950`；說明 Noto Sans TC Regular `1rem`／`28px`、`--color-purple-900`（Figma 16／28）。
- 技能方塊：
    - 橫向版：Noto Sans TC Medium `0.875rem`／`20px`、1px `--color-purple-300` 框、`--color-purple-800` 字；未選中節點的技能 `opacity: 0.6`；選中節點的技能 `--color-highlight` 底、`--color-ink-950` 框與字、`font-weight: 700`、`opacity: 1`。全部瞬間、不加過渡。內距用 em。
    - 手風琴展開：`0.75rem`、1px `--color-ink-950` 框與字。
    - 技能總表：`0.75rem`、1px `--color-purple-300` 框、`--color-purple-800` 字；不連動。
    - 手機兩種方塊：Figma 元件被縮放 0.82 倍（字 9.84px），網站依 DESIGN 最小字級用 12px，內距用與桌機相同的 em 值（0.5714em／1.1429em），間距 6px。
- 技能總表：上方 1px `--color-purple-300` 分隔線；「ALL SKILLS」Mono Bold `0.75rem`、行高 `16px`、`--tracking-md`、`--color-purple-800`；各組 `h3`「WHY · 提問定錨」：`font-family: var(--font-mono)`（中文由後備字型顯示，同 Figma）Medium `0.75rem`、行高 `16px`、`--tracking-sm`、`--color-purple-800`；說明 Noto Sans TC Regular `0.875rem`／`20px`、`--color-purple-900`（追加 2）。
- 焦點：
    - 橫向版節點按鈕：`:focus-visible` 時 `outline-color: transparent`（保留外框寬度，Windows 高對比模式仍看得到），以選中樣子表示（〈共用狀態規則〉例外）。
    - 手風琴按鈕：維持瀏覽器預設焦點框（全站焦點框未定）。
- 減少動態：時間 Token 歸零，所有過渡瞬間完成；筆刷 `draw()` 由元件直接完整。不另寫 media query。
- 檔頭中文註解：用途、主要責任、狀態與操作、限制（P1 兩份 HTML 的原因；transform 為白名單例外；筆刷用 `v-if`）。

### 3. `src/pages/HomePage.vue`

- `section.id === 'career'` 時改放 `<CareerSection />`（不再由首頁包外框）；Hero、About、Projects、Contact 與 `ScrollCueDock` 不變。更新檔頭註解。

### 4. `tests/career.test.js`（新增）

1. 每個節點：`period`、`title` 為非空字串；`note` 為字串（可空）；`skills` 為非空陣列。
2. `skillGroups` 剛好三筆，`key` 依序 `WHY`、`WHAT`、`HOW`；每筆 `en`、`title`、`description` 為非空字串，`skills` 為非空陣列。
3. 節點裡的每個技能，剛好出現在一欄（錯誤訊息寫出節點職稱與技能名稱）。
4. 同一個技能不能出現在兩欄。
5. 同一個節點裡，同一個技能不能寫兩次。

檔頭中文註解。

## 擺放數值

使用者以 Scripter 讀取 Figma（桌機 `5:285`、手機 `63:643`）後由主 Agent 整理（2026-12-10）。實作 Agent 只使用本節數值；本節沒有的數值不得自行估值，停止並回報。

**桌機（900 以上，以 1440 為準）**

| 項目 | 數值 | Figma 原始值 |
| --- | --- | --- |
| 段落上方 | `--section-top`（眉標左上角） | 眉標左上角 y≈112.6 |
| 眉標下緣 → 標題上緣 | 28px | 27.4 |
| 標題下緣 → 圓點上緣 | 52px | 52.5 |
| 圓點 | 11×11、框 1.5px `--color-ink-950`、白底；選中：`--color-signal` 底與框、`scale(1.2727)`（＝14÷11） | 平常 11、選中 14 實心 |
| 橫線 | 1px `--color-ink-950`，垂直置中於圓點，從第 1 個圓點左緣延伸到內容右緣 | x64→1376、y345 |
| 節點 | 5 欄平分內容寬（1440 時每欄 262.4） | 同 |
| 圓點下緣 → 期間上緣 | 14px | 14.5 |
| 期間 | Mono Medium `0.75rem`、行高 `16px`、`--tracking-sm`、`--color-purple-800` | 12／Auto(16)、8% |
| 期間 → 職稱 | 6px | 6 |
| 職稱行高 | 不加單位 `1.45` | Auto（24px→35、28px→41） |
| 職稱 → 補充說明 | 6px | 6 |
| 補充說明 | `0.875rem`／`20px` Regular | 14／Auto(20) |
| 補充說明下緣 → 分隔線 | 45px | 45 |
| 分隔線 | 1px `--color-purple-300`，內容全寬 | y500 |
| 分隔線 → 欄（直線上端） | 23px | 23 |
| 欄 | 三欄平分；每欄右內距 32px；第 2、3 欄左側 1px `--color-purple-300` 直線、直線到文字 32px（左內距 31px＋1px 線）；欄上內距 4px；欄下內距 66px（直線延伸到技能下方 66px） | 437.3 一欄、直線 x501.3／938.7、y524→784 |
| 欄標籤 → 標題 | 8px（標題行高 32） | 6（標題 Auto 35） |
| 標題 → 說明 | 12px | 11 |
| 說明 → 技能 | 16px | 16 |
| 技能方塊 | 字 `0.875rem`、行高 `17px`；內距 `0.5714em 1.1429em`（14px 時 8／16）；框 1px；左右、上下間距 8px | 高 35 |
| 段落下內距 | 116px | 直線下端 784 → 畫框底 900 |

**手機（900 以下，以 375 為準）**

| 項目 | 數值 | Figma 原始值 |
| --- | --- | --- |
| 段落上方 | `--section-top`（眉標左上角） | 眉標左上角 y≈108.2 |
| 眉標下緣 → 標題上緣 | 8px | 7.8 |
| 標題下緣 → 第一個節點（期間上緣） | 26px | 26 |
| 節點按鈕的格線 | 兩欄：圓點欄 8px、間距 18px、文字欄（文字左緣距左邊界 26px）；箭頭在文字欄右側，右緣對齊右邊界 | 文字 x50、箭頭右緣 351 |
| 圓點 | 9×9、框 1.5px `--color-ink-950`、白底，在 8px 欄內水平置中（中心距左邊界 4px，左右各凸出 0.5px）、與期間那一行垂直置中；選中：`--color-signal` 底與框、`scale(1.3333)`（＝12÷9） | 平常 9、選中 12 實心、中心 x28 |
| 直線 | 1px `--color-ink-950`，從圓點中心到下一個節點的圓點中心 | x27.5、w1 |
| 期間 → 職稱 | 3px | 3 |
| 職稱 | `1.25rem`、行高不加單位 `1.45`（約 29px） | 20／Auto(29) |
| 箭頭 | 16×16（Tabler chevron-down，24 viewBox 線寬 2），與職稱那一行垂直置中 | 16、線寬 1.33 |
| 職稱 → 補充說明 | 9px | 9 |
| 補充說明 → 技能 | 9px（沒有補充說明時，職稱 → 技能 9px） | 9 |
| 手風琴技能方塊間距 | 6px | 6 |
| 節點之間 | 收起：職稱下緣 → 下一個期間上緣 21px；展開：技能下緣 → 下一個期間上緣 32px | 21、32.5 |
| 最後一個節點 → 分隔線 | 29px | 29 |
| 分隔線 | 1px `--color-purple-300`，內容全寬 | y720 |
| 分隔線 → ALL SKILLS | 19px | 19 |
| ALL SKILLS → 第一組標籤 | 12px | 12 |
| 組標籤 → 說明 → 技能 | 4px → 8px | （Figma 無說明；組標籤 → 技能 7） |
| 組與組之間 | 技能下緣 → 下一組標籤 42px | 42.5 |
| 總表技能方塊間距 | 6px | 6 |
| 段落下內距 | 102px | 最後技能 → 畫框底 102.5 |

- 900–1199 沿用桌機的數值（字級依批准範圍 2 漸變）。
- 標題：手機 `2rem`／`44px`、900 以上 `3rem`／`60px`（Figma 32／44、48／60）。

## 不修改的範圍

- 已完成的共用程式：`HighlighterBrush`、`SectionShell`、`SectionEyebrow`、`useMotion`、`useActiveSection`、`useActiveSectionStore`、`sections.js`。
- Hero、About、Projects、Contact 占位，`ScrollCueDock`，`/dev/brush/` 等開發用測試頁。
- `src/styles/`（不新增 Token）。
- Career → Contact 標示（決定 18）。

## 可修改的檔案

- `src/sections/CareerSection.vue`（新增）
- `src/data/career.js`
- `src/pages/HomePage.vue`
- `tests/career.test.js`（新增）
- `src/components/ResumeButton.vue`（追加 5：標題字重兩種尺寸都改為 500）

主 Agent 修改：文件（`專案規格書.md`、`DESIGN.md`、`待辦清單.md`、本工作單）。

## 分支

- 任務分支：`10-career`（從 QF 建立）

## 風險

- 一般（驗收 Agent 用 Sonnet）

## 使用的既有共用程式

- `SectionShell`、`SectionEyebrow`、`HighlighterBrush`（`draw`）、`useMotion`（`isMatched`）、`useActiveSectionStore`（`current`）、`sections.js`（段落順序）、`.sr-only`、`mq()` mixin

## 專屬寫法

- 無（段落工作單）

## 禁用 CSS 例外

| 寫法 | 位置 | 用途 |
| --- | --- | --- |
| `transform: scale()`＋`transition: transform var(--duration-fast) var(--ease-pop)` | `CareerSection.vue`，選中節點的圓點（兩種版面） | Figma「圓點轉紅橘並放大」；不改版面、不推動旁邊的字（2026-12-10 批准，白名單「Career 狀態轉場」） |
| `transform: rotate(180deg)`＋`transition: transform var(--duration-base) var(--ease-standard)` | `CareerSection.vue`，手風琴展開中的箭頭 | Figma「箭頭轉向並轉橘紅」（同上） |

- 替代方案：瞬間改尺寸／換圖示（沒有動態）；GSAP（開頁、沒有 JS 時預設圓點不放大）；動畫寬高（違反「只動 transform 與 opacity」）。
- 其他一律不用定位、負 margin、`:nth-child()`。

## Figma

- 桌機節點：Career `5:285`、註解 `5:368`、眉標 `17:1056`、Skill Chip `2:18`；筆刷 `51:336` 遺失
- 手機節點：Career `63:643`、眉標 `95:1088`、筆刷 `63:742`

## 驗收清單

- [ ] `npm run lint:css`、`npm run test`、`npm run build` 通過；`npm run preview` 開首頁，主控台沒有錯誤
- [ ] 桌機 1440、900、1199，手機 375 截圖對照 Figma 與〈擺放數值〉
- [ ] 900／899 切換：橫向版 ↔ 手風琴；另一種版面不顯示、螢幕閱讀器不念
- [ ] 字級：900 時選中 20、平常 20；1024 時選中約 23.3、平常 20；1200 以上 28／24；未選中 Medium、選中 Bold（追加 3）
- [ ] 橫向版：滑鼠移入、點擊、Tab 聚焦都能選節點；再碰已選中的不重畫；離開時間軸維持最後一個
- [ ] 選中時：圓點轉紅放大、職稱變大變 Bold、筆刷畫出、補充說明淡入、技能刷黃其他 60%；舊節點筆刷與補充說明瞬間消失
- [ ] 筆刷時機（B3+）：從上方捲到 Career 畫；從 Contact 捲回不畫；再從 Projects 下來畫；直接打開 `/#contact` 往上捲到 Career 畫一次
- [ ] 手風琴：預設展開第 1 個；點其他節點展開它、舊的收起；點已展開的收起；箭頭轉向變紅；`aria-expanded` 正確
- [ ] 手風琴收起後變寬到 900 以上：顯示最後選中的節點、筆刷完整不重畫
- [ ] 技能總表每組有說明；手機總表不連動
- [ ] 鍵盤操作：橫向版節點聚焦不顯示焦點框（外框透明）；手風琴按鈕有預設焦點框
- [ ] 螢幕閱讀器文字：橫向版按鈕含「相關技能：…」；h2、h3 層級正確；全站只有一個 h1
- [ ] `prefers-reduced-motion`：所有變化瞬間；筆刷直接完整
- [ ] 沒有 JS（建置版）：只有第 1 個節點有筆刷
- [ ] 禁用 CSS 只有上表兩項；沒有 `v-html`、`!important`、`matchMedia`、`IntersectionObserver`、`keydown`
- [ ] 新增的元件已有中文註解（盤點表由主 Agent 更新）
- [ ] 文件同步檢查：AI 判讀項目（見 CLAUDE.md〈驗證 › 文件同步檢查〉）
- [ ] 「使用的既有共用程式」都有使用，沒有另外寫一份相同功能

## 實作回報（主 Agent 依實作 Agent 回報填寫）

- 修改了什麼：新增 `CareerSection.vue`（P1 兩份 HTML、`selected`／`expanded` 狀態、B3+ 在 `onMounted` 內監聽 store、筆刷 `v-if` 只在選中節點、線用背景漸層、兩項 transform 例外）、`tests/career.test.js`（1～5 項）；`career.js` 加 `skillGroups`；`HomePage.vue` 改放 `CareerSection`。實作判斷：筆刷 ref 依索引收集（換節點時新元件可能先掛上，單一變數會被舊元件移除蓋成空值）；sr-only 技能文字與補充說明放同一個 grid 格；圓點與箭頭的過渡寫在基礎樣式（取消選中、收起時也有過渡）；手風琴最後一個節點到分隔線一律 29px（展開時工作單沒有數值）；手風琴直線每個 `li` 畫一段（第一個從圓點中心起、最後一個到圓點中心止）；展開區 `[hidden]` 另寫 `display: none`；手機技能方塊行高用 17／14 的比例（工作單只有桌機 17px）。
- 範圍內修正（2026-12-10 使用者批准）：主 Agent 抽查發現手機職稱與箭頭在同一格、職稱範圍延伸到箭頭底下，正式職稱很長時會重疊；手機職稱加 `padding-inline-end: 24px`（箭頭 16＋間距 8）。
- 驗證結果：實作 Agent 以 node 跑 Stylelint 通過、`@vue/compiler-sfc` 編譯無錯、手動跑資料檢查 1～5 通過。主 Agent 在內建瀏覽器（開發模式）量測：1440 各元素與 Figma 差 1.5px 以內、筆刷 x -6／y +21／寬 107%／高 22；900 選中與平常皆 20px、最長職稱空隙 31px；1024 選中 22.9px（瀏覽器常駐捲軸 15px 使 100vw 較小；捲軸隱藏時為 23.3）；375 間距全部符合 Figma；B3+ 四種情況正確；手風琴收起後橫向版仍為最後選中且筆刷完整；一個 h1、h2／h3 正確；主控台無錯誤。聚焦選節點因瀏覽器窗格沒有焦點無法用 `focus()` 觸發，送出聚焦事件後正常，待實機確認。`npm run lint:css`、`npm run test`、`npm run build`、建置版主控台：待使用者執行。
- 使用者實機確認（2026-12-10，建置版）：`npm run lint:css` 通過、`npm run test` 12 檔 166 項通過、`npm run build` 通過；驗收清單第 1～8 項 OK（第 2 項選中職稱太粗 → 追加 3）。延後到下一個分支一起測：減少動態（第 9 項）、沒有 JS（第 10 項）、iPhone 實機（第 11～13 項）。
- 任務驗收（Sonnet，2026-12-10）：沒有不通過項目；建議 `開發規劃.md` 的 Career 描述與實際不符（待使用者決定）。
- 未解決／需主 Agent 確認：圓點收回時用 `--ease-pop` 可能有回彈感（請實機看手感）；`100vw` 含捲軸寬度的差異（Windows 等常駐捲軸時字級略不同）；橫向版長職稱不折行，超過欄寬會壓到下一欄（現有職稱最長 6 字，900 寬時空隙 31px）。

## 整合驗收（主 Agent 依驗收 Agent 回報填寫）

- 日期：2026-12-10（QF `f16932d`，驗收 Agent：Sonnet，一般風險）。唯讀驗收，未改檔、未做 git 寫入。
- 指令結果：使用者合併前在 `10-career` 分支執行 `lint:css` 無錯誤、`test` 12 檔 **168** 項通過（〈實作回報〉寫的 166 是追加 5 加版本紀錄檢查前的數字）、`build` 成功（4 頁）；Resume Button 在 `/dev/resume/` 實機看過 OK。驗收 Agent 以 node 跑 stylelint exit 0、`@vue/compiler-sfc` 編譯 script／template 無錯；未自行跑 Vitest、build、瀏覽器。
- 受影響的畫面：`HighlighterBrush`、`SectionShell`、`useActiveSection` 本身未動，只多一個使用者（Career）；`ResumeButton` 只改兩個 `font-weight`。驗收 Agent 讀程式未見破壞。Career 區塊加高後的首頁整頁格線銜接、active-section 切換位置、Hero Scroll Cue 的捲動距離，屬瀏覽器行為，驗收 Agent 無法驗證；主 Agent 先前已在開發模式量測並由使用者確認驗收清單第 1～8 項，第 9～13 項（減少動態、沒有 JS、iPhone）依約延後到 11-contact 一起測。
- 重複實作：無。CareerSection 沒有 `matchMedia`、`registerPlugin`、`scrollTo`、`BASE_URL`、`IntersectionObserver`、`keydown`、直接 gsap import；只用 `useMotion`（`isMatched('hover')`）、`useActiveSectionStore`、`sections.js`、`HighlighterBrush`、`SectionShell`、`SectionEyebrow`。其他命中的檔案都是既有檔案。
- 範圍與規範：變更恰為 10 個檔案，`src/styles/`、`.github/workflows/` 未動；`transform` 只有圓點縮放與箭頭旋轉兩處（白名單「Career 狀態轉場」）；無 `position`、負 margin、`:nth-child`、`!important`、ID 選擇器、`:global`；`z-index` 三處皆 `--z-over-brush`。字重：選中職稱 700、未選 500、h2／h3 700、Resume Button 兩尺寸 500。`career.js` 資料實際載入驗證：`skillGroups` 3 組（WHY 5、WHAT 5、HOW 6）、每個技能只屬一組。
- 文件：專案規格書版本紀錄 0.0.25、0.0.26、§3.2、§5.5、盤點表，與待辦清單、開發規劃第 10 列皆與實作一致。驗收 Agent 建議 DESIGN〈字重規則〉補一句 Node、Resume Button 用 Medium，使用者批准，已補（DESIGN.md，2026-12-10）。
- 延後項目（第 9～13 項）的測試結果見 `工作單/11-contact.md`〈實作回報〉與〈整合驗收〉（2026-12-11，使用者回報沒有問題）。
- 結論：可整合，無不通過項目。延後項目：減少動態、沒有 JS、iPhone 實機、VoiceOver、小尺寸 Resume Button 字重、Career 筆刷速度（整站完成後檢視）、圓點收回的回彈感。
