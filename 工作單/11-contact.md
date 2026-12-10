# 工作單 11：contact

<!-- 規則見 CLAUDE.md〈分工〉一節。狀態欄只能由主 Agent 在使用者明確批准後填寫。 -->

狀態：☑️ 已完成（2026-12-11）（✅ 已批准：Irene，2026-12-10）

## 決定總表（Grill 23 題＋追加 1，2026-12-10）

| # | 題目 | 決定 |
| --- | --- | --- |
| 1 | Career → Contact 標示 | 在 11 做（B） |
| 2 | 能不能點 | 能：平滑捲到 Contact，焦點移到 Contact 段落（A） |
| 3 | 位置性質 | 放在段落裡、跟著捲動，不固定在畫面上（使用者更正主 Agent 的理解） |
| 4 | 動畫 | 持續由上往下流動；hover／聚焦時停止、回到靜態漸層並變紅橘；減少動態為靜態漸層（B） |
| 5 | 位置與圖案 | 比較後決定：A Career 右下／B 跨在交界；3 個／5 個箭頭（使用者提供 Figma `icon/chevrons-down-3`、`icon/chevrons-down-5` 的 SVG） |
| 6 | 程式放哪 | 新元件 `src/components/ChevronCue.vue`，只給 Career 用（B） |
| 7 | 元素 | 連結 `href="#contact"`，有 JS 時改用 `smoothScroll`（A） |
| 8 | 資料 | 新增 `src/data/contact.js`，正式值（A） |
| 9 | Email | 寄信連結；能複製就攔下複製，不能複製、複製被拒或沒有 JS 時打開郵件程式 |
| 10 | COPIED | 取代圖示位置；瞬間出現消失；Token `--duration-copied` 1.4s（減少動態不歸零）；再點重新計時；螢幕閱讀器念「已複製 Email」；滑鼠移開仍停滿 1.4s；桌機平常不顯示圖示 |
| 11 | 錯開推 | CSS `translateX`＋顏色過渡（例外 P2）；圖示預留位置、滑入；Token `--duration-contact-stagger` 40ms（A） |
| 12 | 第三列 RESUME | 也錯開推；`DownloadIcon` 加 `still`（不下移，P9）（B＋B2-b） |
| 13 | 焦點 | 顯示 hover 樣子、外框透明，不顯示焦點框（A，例外 P6） |
| 14 | BACK TO TOP | `href="#hero"`；瞬間變紅橘、移開慢慢變回（B，例外 P5）；箭頭用 SVG；全站完成後再決定是否加浮動（待辦） |
| 15 | 標題筆刷 | Contact 第一次成為目前段落時 `draw()`，只畫一次；hover 不重播（A2） |
| 16 | 10 延後的測試 | 結果寫在本工作單；10 的〈整合驗收〉加一行指引（整合驗收寫回時） |
| 17 | 版權列底色 | 文字底下墊段落底色的半透明，透明度比較後決定（A） |
| 18 | 大標 | `h2`；不標 `lang`（全站議題，待辦） |
| 19 | 一屏 | 上組靠上、下組靠下、中間伸縮，最少 48px（A） |
| 20 | 刷出 QUESTION? | 刷出（A）；比較時看效果，不好就改成 `show()` 直接顯示 |
| 21 | 大標左緣 | 負 em margin，主 Agent 實測（B，例外 P3） |
| 22 | 「?」 | `transform: rotate(-6.6deg)` 靜態（A，例外 P4） |
| 23 | 大按鈕 | Resume Button 大尺寸最少 `22.5rem`（360px），右欄對齊右邊界（P8） |
| 追加 1 | 手機聯絡列高 | 每列 44px（上下內距 10），符合點擊範圍 44（A） |

提案 P1～P10 使用者於 2026-12-10 全部批准。

### 第一輪實測後的追加決定（2026-12-10，使用者決定／批准）

| # | 題目 | 決定 |
| --- | --- | --- |
| 追加 2 | 標示在 Career 第一屏看不到（Career 高於一屏） | S1：`ChevronCue` 外層 `position: sticky; bottom: var(--scroll-cue-bottom)`（新例外 P11，批准）。Career 一進畫面就停在右下角，Career 捲到底時回到內容最後、跟著滑走。B 位置不再比較 |
| 追加 3 | 箭頭形狀 | 頭部寬 12、高 6（同 Scroll Cue）；頂點到頂點 12（原 8 × 1.5）；3 個 viewBox 24×33、5 個 24×57（上下各留 1.5 給線寬） |
| 追加 4 | Career 下方留白 | 少三分之一：桌機 116 → 77、手機 102 → 68 |
| 追加 5 | 桌機 Contact 一屏放得下 | 900 以上大標字級加上螢幕高度上限（`--display-contact` 改公式，主 Agent 已改 Token；最小 96px）；標題 → 邀請句距離改為大標字級 × 0.847（＝127÷150），跟著縮 |
| 追加 6 | 手機 Contact | 不縮標題；中間伸縮留白的最少值 48 → 24 |
| 追加 7 | Resume Button 大尺寸 | 框線 2px → 1.5px、標題字重 500 → 400（修改 03，使用者指定）。小尺寸不變 |

### 第二輪實測後的決定（2026-12-10）

| # | 題目 | 決定 |
| --- | --- | --- |
| 追加 8 | 「?」方向 | ⚠️ 主 Agent 換算錯誤：Figma 的 -6.6° 是順時針，CSS 應為 `rotate(6.6deg)`（P4 例外不變，只改數值） |
| 追加 9 | 大標左緣（取代第 21 題的數值） | Hero 與 Contact 都以 Q 對齊左邊界：兩者都用 `margin-inline-start: -0.052em`（Noto Sans TC Black 的 Q 左側留白實測 0.052em）。修改已完成的 09 `HeroSection.vue`（使用者批准）；Hero 的 F 會往右約 0.034em |
| 追加 10 | 標示出現時機 | A：`ChevronCue` 在段落偵測 `current === 'career'` 時淡入、否則淡出（`opacity` 以 `--duration-base`、`--ease-standard` 過渡；隱藏時 `visibility: hidden`，不能點、Tab 跳過、螢幕閱讀器不念）；沒有 JS 時一直顯示；減少動態時瞬間 |
| 比較結果 | 箭頭、速度、底色、筆刷 | 3 個；`--duration-chevron-flow` 1.6s；`--contact-foot-mix` 70%；標題筆刷**直接顯示**（`onMounted` 呼叫 `show()`，不再等段落偵測；取代第 15、20 題的 draw） |
| 追加 17 | 600–899 左右邊界 | 新增斷點 `tablet`（600px），`--gutter` 48px（主 Agent 改 `_breakpoints.scss`、`_tokens.scss`；使用者批准）。原因：手機邊界 24 用到 899 寬時，Contact 筆刷超出左邊、大標太靠邊 |
| 追加 18 | 600–899 Contact 一屏 | 大標從 600 起受螢幕高度限制（`--display-contact`：`(100dvh − 573px) ÷ 2.134`，主 Agent 實測；使用者選 A） |
| 追加 19 | Hero 大標斷字 | 邊界加寬後 600–667 寬 QUESTION 被斷成兩行；`--display-hero` 600 起加上「不超過左右邊界之間」的上限（`(100vw − 2 × --gutter − 16px) ÷ 5.04`，16px 給會佔寬度的捲軸；修改 09 的 Token，使用者批准） |
| 追加 20 | Contact 雙欄提早 | 新增斷點 `split`（800px，主 Agent 已加）：Contact 的雙欄版面（大按鈕、版權與 BACK TO TOP 同列、標題 → 邀請句隨字級）從 800 開始；`ResumeButton` 大尺寸也改從 800 開始（修改 03，使用者批准）。其他段落、導覽列、格線、`--section-top` 仍在 900 切換。800 以上大標高度限制改用雙欄的常數（主 Agent 實測） |
| 追加 21 | Contact 排法（取代追加 20） | `split` 改為 700px（主 Agent 已改）。四種排法：599 以下一欄、聯絡資訊靠左；600–699 一欄、聯絡資訊整塊靠右（`justify-self: end`，文字靠左）；700–899 雙欄，右欄為三列（含 RESUME）、手機尺寸（標籤欄 72、數值 16、每列 40）；900 以上雙欄，兩列桌機尺寸（標籤欄 136、數值 18、每列 50）＋大按鈕。`ResumeButton` 大尺寸改回 900（`mq(nav)`，撤回追加 20 對 03 的修改）。邀請句兩個分句各自 `white-space: nowrap`，只在逗號後換行；拿掉手機的 `<br>`（使用者批准） |
| 追加 22 | Career 標示手機點擊沒有回饋 | 從 `ScrollCue.vue` 拆出共用 composable `src/composables/usePressHold.js`（按下 → 放開後停 `--duration-scroll-cue-press-hold` → 同一格瞬間變回），`ScrollCue` 與 `ChevronCue` 共用；修改已完成的 06（使用者批准）。**規則例外**：CLAUDE.md 要求共用程式先拆共用工作單再使用，本次經使用者批准在 11 內一起做（只有兩個使用處、約 40 行；2026-12-10）。Token 沿用 `--duration-scroll-cue-press-hold`。ChevronCue 按下時變紅橘、停止流動並回到靜態透明度；長按不選字、不跳 iOS 選單。Contact 的 BACK TO TOP 同樣套用（2026-12-11 使用者要求） |
| 追加 11 | Resume Button 大尺寸 | 標題 24px → 20px（`1.25rem`）、圖示 41px → 28px（比較後使用者選定；修改 03）。比較用的網址參數全部移除（階段二完成） |
| 追加 12 | 「?」細節 | 使用者實看後：與 QUESTION 間距 `margin-inline-start: 0.12em`（Figma 約 0.23em）、`font-size: 1.6em`（Figma 1.45）、`vertical-align: 0.05em`（Figma 換算約 0.08em） |
| 追加 13 | 聯絡清單 | 標籤與數值改為基線對齊（圖示置中）；數值字重 500 → 400 |
| 追加 14 | 手機 Career 標示時機 | 900 以下（以 ALL SKILLS 區塊是否顯示判斷，不判斷寬度）：段落偵測為 career **且** ALL SKILLS 區塊頂端到達畫面 50% 才顯示；捲動時量位置（合併到下一個畫面），不用 IntersectionObserver。判斷寫在 CareerSection，以 prop 傳給 ChevronCue。桌機不變（使用者批准） |
| 追加 15 | 手機聯絡列高 | 改回 Figma 的 40（上下內距 8），取代追加 1；DESIGN〈尺寸〉加例外：整列寬的連結、高 40（使用者選 A） |
| 追加 16 | 手機 BACK TO TOP → 短記號 | 39 → 26（少三分之一） |

## 批准範圍

> ⚠️ 本節與驗收清單是 2026-12-10 最初批准的版本；之後的〈第一輪／第二輪實測後的決定〉（追加 2～22）取代了其中多處（例如：箭頭固定 3 個、viewBox 24×33；標題筆刷改為 `show()`；手機聯絡列高 40；Career 標示改為 sticky、沒有上外距；Contact 排法與斷點）。**整合驗收以決定表與追加表為準**（2026-12-11，任務驗收建議補註）。

本工作單分兩階段：**階段一**實作＋比較用的切換；使用者比較選定後，**階段二**移除切換與沒選上的做法。主 Agent 在兩階段之間把選定的值寫入 Token 與本工作單〈比較結果〉。

### 1. `src/data/contact.js`（新增）

```js
export const contact = {
  email: 'wh410601@gmail.com',
  github: { label: 'github.com/irenewhc', url: 'https://github.com/irenewhc' },
}
```

檔頭中文註解；只放資料。履歷不放這裡（一律從 `paths.js` 的 `resume` 取得）。

### 2. `src/components/ChevronCue.vue`（新增）

Career → Contact 的箭頭標示。檔頭註解寫明：只給 Career 用（第 6 題），用途、責任、限制。

- **根元素**：`<a class="chevron-cue" href="#contact">`。內含 `.sr-only`「前往下一段：」＋ `sections.js` 中 contact 的 `label`（目前為「聯絡方式與履歷」，從資料讀，不寫死）；SVG `aria-hidden="true" focusable="false"`。
- **SVG**：照使用者提供的 Figma SVG，`stroke="currentColor"`、`stroke-width="1.5"`、`stroke-linecap/linejoin="round"`、`fill="none"`；每條 path 的 `opacity` 照 Figma（3 個：0.3／0.6／1，viewBox 24×24；5 個：0.2／0.4／0.6／0.8／1，viewBox 24×40）。沒有 JS 時就是這個靜態漸層。
- **顏色**：`color: var(--color-ink-950)`。hover（`@include hover`）與 `:focus-visible`：瞬間 `--color-signal`；移開時 `color` 以 `--duration-fast`、`--ease-standard` 變回（例外 P5，寫法照 `ResumeButton`：基礎樣式寫 transition，hover／聚焦寫 `transition: none`）。
- **焦點**：`outline: 2px solid transparent`，不顯示焦點框（例外 P6）。
- **點擊範圍**：`position: relative` ＋ `::before` 的 `absolute`，擴大到至少 44×44、置中（白名單「擴大點擊範圍」）。不用內距撐大（會改變對齊）。
- **點擊**：`@click` 時 `preventDefault()`，以 `document.getElementById('contact')` 取得段落，`smoothScroll(section, { focusTo: section })`；找不到段落時不攔（讓瀏覽器跳轉）。沒有 JS 時由瀏覽器跳轉。
- **流動（GSAP，`useMotion(['reducedMotion'], …)`）**：
    - 減少動態：不建立，維持 SVG 上的靜態透明度。
    - 否則建立一個 timeline，`repeat: -1`，總長＝`duration('chevron-flow')`（記為 c）。n 個箭頭由上往下，第 i 個（0 起算）在 `i × c × 0.4 ÷ (n − 1)` 開始：透明度從自己的基本值升到 1（`c × 0.3`），再降回基本值（`c × 0.3`）；曲線 `ease('float')`。只動 `opacity`。
    - hover（只在 `isMatched('hover')`）與聚焦（`focus` 事件）時：暫停 timeline，並把每個箭頭設回基本透明度（`gsap.set`）；離開（`mouseleave`、`blur`）時從頭播放。
    - CSS 不得對 `opacity` 寫 transition（同一屬性只由一方控制）。
- 不使用 `matchMedia`、`IntersectionObserver`、`keydown`；`window`、`document` 只在 `onMounted` 之後或事件處理中使用。

### 3. `src/sections/ContactSection.vue`（新增）

根元素 `<SectionShell id="contact" full-screen class="contact-section">`；版面樣式寫在 `.contact-section`（不寫 background 簡寫）。`padding-inline: var(--gutter)`、`padding-block-start: var(--section-top)`、`padding-block-end`：手機 24px、900 以上 32px。

**結構**

```
SectionShell.contact-section（Grid，見〈版面〉）
├─ SectionEyebrow number="04" name="CONTACT"
├─ h2.contact-section__title
│   └─ HighlighterBrush shape="slash-contact" .contact-section__brush
│       ├─ span.contact-section__any         ANY
│       ├─ br
│       ├─ span.contact-section__question    QUESTION
│       └─ span.contact-section__mark        ?
├─ p.contact-section__invite                 如果有一個還沒被定義的問題，<br 手機才顯示>我們就從那裡開始！
├─ ul.contact-section__list（聯絡資訊）
│   ├─ li > a.contact-section__row  href="mailto:…"（Email，見〈複製〉）
│   │       span.__label EMAIL ／ span.__value email ／ span.__icon（Tabler copy；複製後換成 COPIED）
│   ├─ li > a.contact-section__row  href=github.url target="_blank" rel="noopener noreferrer"
│   │       span.__label GITHUB ／ span.__value github.label ／ span.__icon（Tabler arrow-up-right）
│   └─ li.contact-section__resume-row（900 以下才顯示）> a.contact-section__row href=resume.url download=resume.downloadName
│           span.__label RESUME ／ span.__value 下載履歷 PDF ／ span.__icon > DownloadIcon still
├─ div.contact-section__resume（900 以上才顯示）> ResumeButton
├─ a.contact-section__top  href="#hero"   BACK TO TOP ＋ Tabler arrow-up（aria-hidden）
├─ span.contact-section__end-mark（aria-hidden，短記號）
├─ p.contact-section__copyright   © 2026 IRENE CHENG — QUESTION FIRST.
└─ span.sr-only[aria-live="polite"]   複製成功時寫入「已複製 Email」
```

- `h2`；全站唯一的 `h1` 在 Hero。
- 圖示（copy、arrow-up-right、arrow-up）用 Tabler Icons 的 SVG（MIT，註解寫來源），`stroke="currentColor"`，線寬依「尺寸 × 0.075」：24 viewBox 時 1.8。
- 兩種履歷入口都寫進 HTML，CSS 依寬度只顯示一種（`display: none`，螢幕閱讀器不念）。

**標題與筆刷**

- 標題：`font-size: var(--display-contact)`、`font-weight: 900`、`line-height: 1.067`、`letter-spacing: -0.027em`、`white-space: nowrap`。ANY `--color-white`；QUESTION 與「?」`--color-ink-950`。
- 「?」：`font-size: 1.45em`、`line-height: 0`、`display: inline-block`、`transform: rotate(-6.6deg)`（例外 P4）。
- 左緣：`margin-inline-start: -0.053em`（例外 P3；初始值取 Figma 桌機 8÷150，主 Agent 實測後修正，實作 Agent 不自行調整）。
- 筆刷位置（02 對照值）：`--brush-x: -0.248em`、`--brush-y: 0.585em`、`--brush-width: 7.065em`；`@include mq(display)` 時 `--brush-width: 7.423em`。
- 筆刷時機（第 15 題）：`onMounted` 內，若 `useActiveSectionStore().current === 'contact'` 立刻畫；否則 `watch` 該值，第一次變成 `contact` 時畫；畫過（`hasDrawn`）後不再畫。「畫」＝ `brush.draw()`（比較時可切成 `show()`，見〈比較用的切換〉）。不做 hover 重播。

**上組**

| 項目 | 手機（899 以下） | 900 以上 |
| --- | --- | --- |
| 眉標下緣 → 標題（第一行行框上緣） | 44px | 24px |
| 標題（第二行行框下緣）→ 邀請句 | 70px | 127px |
| 邀請句 | Noto Sans TC Medium `1.125rem`／`28px`、`--color-purple-300`；逗號後換行（`<br>` 900 以上隱藏）、`text-wrap: pretty` | `1.5rem`／`36px`，一行，不換行（寬度不足時自然折行） |

（Figma：手機眉標 → ANY 約 46、ANY 為行高 100%；網站行高 1.067 多出的半行距已扣除。）

**下組與版面**

- 手機（899 以下）：單欄 Grid。順序：眉標、標題、邀請句、（伸縮空白，最少 48px）、聯絡清單、BACK TO TOP（清單下緣 → 24px、`justify-self: end`）、短記號（BACK TO TOP 下緣 → 39px）、版權（短記號下緣 → 15px）。
- 900 以上：兩欄 Grid，`grid-template-columns: minmax(0, 1fr) 360px`（360 = 大按鈕寬）、欄距 40px。
    - 第 1 列（跨兩欄）：眉標、標題、邀請句（邀請句只在左欄寬度內排，跨兩欄時不得壓到右欄；實作用 `grid-column: 1`）。
    - 中間列 `1fr` 伸縮。
    - 右欄靠底：聯絡清單 → 17px → 大按鈕 → 27px → BACK TO TOP（`justify-self: end`）。
    - 左欄靠底：短記號 → 31px → 版權；版權與 BACK TO TOP 在同一列、上緣對齊。
    - 最少間距：標題第二行行框下緣 → 右欄頂端 48px；邀請句下緣 → 短記號 48px。
    - 具體以 Grid 列實作（不得用定位或負 margin，P3 只限大標）；實作 Agent 若發現上列安排做不到，停止並回報。
- 短記號：2px 高、`--color-signal`；手機 48px、900 以上 80px 寬。
- 版權：JetBrains Mono Bold `0.75rem`、行高 `16px`、`--tracking-sm`、`--color-purple-300`。
- BACK TO TOP：JetBrains Mono Bold `0.75rem`、行高 `16px`、`--tracking-sm`、`--color-white`；箭頭 12px、與文字間距 `0.6em`。
- 版權與 BACK TO TOP 的半透明底：`background-color: color-mix(in srgb, var(--color-page-bg) var(--contact-foot-mix), transparent)`，並以同色 `box-shadow: 0 0 0 0.333em …` 往外延伸（不改版面、文字仍對齊邊界）。`--contact-foot-mix` 是元件變數（不是 Token），預設 85%，比較後定案。
- BACK TO TOP 點擊範圍：`position: relative`＋`::before` 擴大到高 44（白名單「擴大點擊範圍」）。

**聯絡清單**

| 項目 | 手機 | 900 以上 |
| --- | --- | --- |
| 每列 | 高 44：上下內距 10px（追加 1） | 高 50：上下內距 12px |
| 標籤欄 | 72px；JetBrains Mono Bold `0.75rem`、行高 `16px`、`--tracking-md`、`--color-purple-300` | 136px，其餘同左 |
| 數值 | Noto Sans TC Medium `1rem`／`24px`、`--color-white` | `1.125rem`、行高不加單位 `1.45` |
| 圖示 | 16px，與數值間距 8px，`--color-signal`，一直顯示 | 同尺寸；平常透明度 0（位置一直保留） |

- 整列（標籤＋數值＋圖示）是同一個連結；連結寬度只包住內容（不撐滿整行）。
- 錯開推（例外 P2；hover 包在 `@include hover`，同樣套用到 `:focus-visible`）：
    - 標籤：`translateX(2px)`、顏色 → `--color-white`。
    - 數值：`translateX(6px)`、顏色 → `--color-signal`；`transition-delay: var(--duration-contact-stagger)`。
    - 圖示外層：`translateX(6px)`、900 以上透明度 0 → 1；延遲同數值。
    - 過渡：上述 `transform`、`color`、`opacity` 都是 `var(--duration-base) var(--ease-standard)`，移進、移開都有。
    - 圖示的 `transform` 寫在外層 `span.__icon`，不寫在 `DownloadIcon` 本身。
- 焦點：`outline: 2px solid transparent`（例外 P6）。

**複製（第 9、10 題）**

- Email 連結 `@click`：`navigator.clipboard?.writeText` 不存在 → 不攔（打開郵件程式）。存在 → `preventDefault()`，`writeText(email)`；成功 → 顯示 COPIED；失敗 → `window.location.href = 'mailto:' + email`。
- COPIED：`is-copied` 狀態；圖示外層裡的 copy 圖示換成文字「COPIED」（JetBrains Mono Bold `0.75rem`、行高 `16px`、`--tracking-sm`、`--color-signal`），瞬間出現；900 以上 `is-copied` 時圖示外層透明度強制 1（滑鼠移開也顯示）。
- 計時：`window.setTimeout(…, duration('copied') * 1000)`；再點一次先清掉舊計時再重算；卸載時清掉。
- `aria-live` 區：每次成功先清空再（`nextTick` 後）寫入「已複製 Email」，計時結束時清空。

**BACK TO TOP**：`@click` 時 `preventDefault()`，`smoothScroll(hero, { focusTo: hero })`（`hero` 以 `document.getElementById('hero')` 取得，找不到時不攔）。顏色：hover／聚焦瞬間 `--color-signal`，移開以 `--duration-fast`、`--ease-standard` 變回（例外 P5）；焦點 `outline: 2px solid transparent`（P6）。

- 不使用 `matchMedia`、`IntersectionObserver`、`keydown`、`v-html`。

### 4. `src/sections/CareerSection.vue`

- 最後放 `ChevronCue`（位置 A）：外層 `div.career-section__cue`（`display: flex; justify-content: flex-end`）。
- Career 的 `padding-block-end` 改為 `var(--scroll-cue-bottom)`；`.career-section__cue` 的 `margin-block-start` 使 Career 總高度不變：手機 3 個 55px／5 個 39px，900 以上 3 個 40px／5 個 24px（＝原下內距 − `--scroll-cue-bottom` − 箭頭高）。其他不變。

### 5. `src/pages/HomePage.vue`

- `contact` 改放 `<ContactSection />`；About、Projects 仍為占位。更新檔頭註解。

### 6. `src/components/ResumeButton.vue`（P8）

- 900 以上 `min-inline-size: 26rem` 改為 `22.5rem`；註解同步。

### 7. `src/components/DownloadIcon.vue`（P9）

- 新增 prop `still`（Boolean，預設 `false`）：為 true 時根元素加 `download-icon--still`，下移規則不套用（`a:hover .download-icon:not(.download-icon--still)` 等，`:focus-visible` 同）。預設行為不變。註解同步。

### 8. `.stylelintrc.json`（P3）

- 負 margin 例外的 `files` 加入 `src/sections/ContactSection.vue`；錯誤訊息改為「只有 Hero、Contact 大標是白名單例外」。

### 9. `tests/contact.test.js`（新增）

1. `contact.email` 為非空字串且含一個「@」。
2. `contact.github.url` 以 `https://github.com/` 開頭；`label` 等於網址去掉 `https://`。

檔頭中文註解。

### 階段一：比較用的切換（暫時，階段二全部移除）

- 只在 `import.meta.env.DEV` 時，`HomePage.vue` 讀網址參數，以 `provide('contactCompare', …)` 交給 Career、Contact、ChevronCue；正式建置不讀、不提供。
- 參數（未給時用預設）：
    - `cue=a|b`（預設 a）：a＝Career 右下；b＝Career 不放，改在 `ContactSection` 開頭放 `ChevronCue`，右對齊，`margin-block: -12px`（3 個）／`-20px`（5 個）讓中心落在交界、不佔版面；箭頭 `color: var(--color-white)` 加 `mix-blend-mode: difference`（P7，暫時）。
    - `n=3|5`（預設 3）：箭頭數。
    - `flow=秒數`（預設不給，用 Token）：覆寫流動一輪的時間（暫時寫在 JS 的秒數）。
    - `foot=0|70|85|100`（預設 85）：寫入 `--contact-foot-mix`。
    - `brush=draw|show`（預設 draw）。
- 階段二（使用者選定後，主 Agent 更新本工作單）：移除網址參數、`provide`／`inject`、B 的寫法（若選 A）與沒選上的箭頭數；CareerSection 的邊距只留選定的那組。若選 B，另行提案。

## 比較結果（主 Agent 填寫）

- 位置：S1 黏在畫面右下（追加 2）；B 跨在交界不採用
- 箭頭數：3 個
- 流動一輪：1.6s（`--duration-chevron-flow`）
- 版權底色：70%
- 標題筆刷：直接顯示
- Resume Button 大尺寸：標題 20px（`1.25rem`）、圖示 28px（使用者 2026-12-10 選定 `?rbs=20&rbi=28`）

## 不修改的範圍

- `SectionShell`、`SectionEyebrow`、`HighlighterBrush`、`ScrollCue`、`ScrollCueDock`、`useMotion`、`smoothScroll`、`useActiveSection`、`useActiveSectionStore`、`AppDialog`、`sections.js`、`paths.js`。
- Hero、About、Projects 占位、開發用測試頁。
- `src/styles/`（Token 由主 Agent 新增）、`.github/workflows/`。

## 可修改的檔案

- `src/sections/ContactSection.vue`（新增）
- `src/components/ChevronCue.vue`（新增）
- `src/data/contact.js`（新增）
- `tests/contact.test.js`（新增）
- `src/sections/CareerSection.vue`
- `src/pages/HomePage.vue`
- `src/components/ResumeButton.vue`（P8）
- `src/components/DownloadIcon.vue`（P9）
- `.stylelintrc.json`（P3）
- `src/sections/HeroSection.vue`（追加 9：只改大標的 `margin-inline-start` 與註解）
- `src/composables/usePressHold.js`（新增，追加 22）
- `src/components/ScrollCue.vue`（追加 22：改用 `usePressHold`，行為不變）

主 Agent 修改：`src/styles/_tokens.scss`（新 Token）、文件（`專案規格書.md`、`DESIGN.md`、`待辦清單.md`、本工作單；10 的指引在整合驗收時加）。

## 分支

- 任務分支：`11-contact`（從 QF 建立）

## 風險

- 一般（驗收 Agent 用 Sonnet）

## 使用的既有共用程式

- `SectionShell`（`full-screen`）、`SectionEyebrow`、`HighlighterBrush`（`draw`、`show`）、`ResumeButton`、`DownloadIcon`、`smoothScroll`、`useMotion`（`useMotion`、`isMatched`、`duration`、`ease`）、`useActiveSectionStore`（`current`）、`sections.js`（`label`）、`paths.js`（`resume`）、`.sr-only`、`mq()`／`hover` mixin

## 專屬寫法

- 無（段落工作單）

## 禁用 CSS 例外

| # | 寫法 | 位置 | 用途 |
| --- | --- | --- | --- |
| P2 | `transform: translateX()`；`transform`、`color`、`opacity` 雙向過渡（`--duration-base`、`--ease-standard`，數值與圖示延遲 `--duration-contact-stagger`） | `ContactSection.vue` 聯絡清單三列的標籤、數值、圖示外層 | 錯開推（替代：動畫 padding／寬度會重新排版） |
| P3 | 負 em margin | `ContactSection.vue` 大標；`.stylelintrc.json` 例外加入此檔 | 大標字形對齊左邊界（擴大 Hero 的「大標左緣對齊」） |
| P4 | `transform: rotate(6.6deg)`，靜態（追加 8 更正方向） | `ContactSection.vue` 的「?」 | Figma 傾斜（替代：獨立屬性 `rotate:` 為 05 專屬寫法） |
| P5 | 移開時 `color` 過渡（`--duration-fast`、`--ease-standard`） | BACK TO TOP、`ChevronCue` | 擴大白名單「移開時變回原色」 |
| P6 | 聚焦不顯示焦點框，`outline` 透明 | Email、GitHub、BACK TO TOP、`ChevronCue`（第三列屬履歷入口，已是例外） | 〈共用狀態規則〉例外 |
| P7（暫時，已移除） | 負 margin、`mix-blend-mode: difference` | 比較 B 位置時的 `ChevronCue` | 使用者改選 S1，階段二已移除 |
| P11 | `position: sticky; bottom: var(--scroll-cue-bottom)` | `CareerSection.vue` 的 `.career-section__cue` | 標示在 Career 第一屏就看得到、捲到底跟著滑走（追加 2） |
| 白名單內 | `position: relative`＋`::before` `absolute` | `ChevronCue`、BACK TO TOP | 擴大點擊範圍到 44 |

- 其他一律不用定位、負 margin、`:nth-child()`、`!important`。

## Figma

- 桌機：Contact `5:401`、註解 `5:437`、眉標 `17:1058`、筆刷 `17:1251`、Resume Button 實例 `5:423`
- 手機：Contact `95:1040`、眉標 `95:1092`、筆刷 `95:1044`、聯絡列 `95:1049`、`95:1055`、`102:1161`
- 標示圖案：`icon/chevrons-down-3`、`icon/chevrons-down-5`（使用者以 SVG 提供，節點未記錄）

## 驗收清單

- [ ] `npm run lint:css`、`npm run test`、`npm run build` 通過；`npm run preview` 開首頁，主控台沒有錯誤
- [ ] 桌機 1440、900、1199，手機 375 截圖對照 Figma 與本工作單數值（大按鈕 360、右欄對齊右邊界、手機列高 44 為已批准差異）
- [ ] 至少一屏：視窗變高時中間空白伸縮；變矮時最少 48，內容撐高
- [ ] 標題：ANY 白、QUESTION? 墨紫；「?」1.45 倍、傾斜；字形左緣對齊眉標與邀請句
- [ ] 筆刷：Contact 第一次成為目前段落時畫，之後不重畫；直接打開 `/#contact` 開頁就畫；hover 不重播
- [ ] 錯開推：標籤 2px 變白、數值 6px 變紅橘、延遲 40ms、圖示滑入；移開滑回；手機圖示一直顯示
- [ ] Email：localhost 點擊複製成功、出現 COPIED 1.4s、再點重新計時、滑鼠移開仍停滿；http（iPhone）點擊打開郵件程式
- [ ] GitHub 另開新分頁；第三列下載履歷、存檔名正確，圖示不下移
- [ ] 900／899 切換：大按鈕 ↔ 第三列，另一種不顯示、螢幕閱讀器不念
- [ ] BACK TO TOP：平滑捲回頂端、焦點到 Hero；沒有 JS 時跳到頂端
- [ ] ChevronCue：流動、hover／聚焦停止並變紅橘、移開慢慢變回；點擊平滑捲到 Contact、焦點到 Contact；沒有 JS 時跳轉
- [ ] 鍵盤：所有新連結可 Tab，聚焦時外框透明、顯示 hover 樣子
- [ ] 螢幕閱讀器文字：ChevronCue「前往下一段：聯絡方式與履歷」；COPIED 時念「已複製 Email」；一個 h1
- [ ] `prefers-reduced-motion`：箭頭不流動（靜態漸層）、錯開推瞬間、筆刷直接完整、COPIED 仍停 1.4s、捲動直接跳
- [ ] 沒有 JS（建置版）：筆刷完整、Email 打開郵件程式、履歷可下載（03 待辦）、BACK TO TOP 與 ChevronCue 可跳轉
- [ ] iPhone 實機：Contact `100dvh` 隨網址列收放的手感；聯絡列點擊範圍
- [ ] 階段二後：沒有網址參數、`provide`／`inject`、`mix-blend-mode`、比較用秒數殘留
- [ ] 禁用 CSS 只有上表各項；沒有 `v-html`、`!important`、`matchMedia`、`IntersectionObserver`、`keydown`
- [ ] 新增的元件、資料已有中文註解（盤點表由主 Agent 更新）
- [ ] 文件同步檢查：AI 判讀項目（見 CLAUDE.md〈驗證 › 文件同步檢查〉）
- [ ] 「使用的既有共用程式」都有使用，沒有另外寫一份相同功能

### 10 延後的驗收項目（工作單 10 驗收清單第 9～13 項）

- [ ] 減少動態下的 Career：所有變化瞬間、筆刷直接完整
- [ ] 沒有 JS 的建置版：Career 只有第 1 個節點有筆刷
- [ ] iPhone 實機：手風琴、字級、筆刷、圓點收回的手感（`--ease-pop` 是否有回彈感）

## 實作回報（主 Agent 依實作 Agent 回報填寫）

- 修改了什麼：新增 `ContactSection.vue`（上組／下組 Grid、兩份履歷入口、錯開推、複製與 COPIED、BACK TO TOP、半透明墊底 70%、筆刷 `show()`）、`ChevronCue.vue`（3 個箭頭、GSAP 流動、hover／聚焦停止、prop `shown`）、`contact.js`、`tests/contact.test.js`；`CareerSection.vue` 底部放 sticky 標示、下內距 77／68、手機以 ALL SKILLS 位置決定標示顯示；`HomePage.vue` 改放 ContactSection；`ResumeButton.vue` 大尺寸 360／1.5px／Regular 20／圖示 28（內距 1.306em 維持高 96）；`DownloadIcon.vue` 加 `still`；`HeroSection.vue` 大標改 `-0.052em`；`.stylelintrc.json` 負 margin 例外加入 ContactSection。主 Agent：`_tokens.scss`（3 個時間 Token、`--gutter` 600 起 48、`--display-contact` 高度限制、`--display-hero` 可用寬度上限）、`_breakpoints.scss`（`tablet`）。階段一的比較用網址參數與 B 位置、5 個箭頭已全部移除（主 Agent grep 確認）。
- 實作判斷（實作 Agent，主 Agent 確認後保留）：桌機平常不顯示圖示只套用在可 hover 的裝置（只有觸控的寬螢幕一直顯示）；錯開延遲只在移進時（移開三者同時回）；ChevronCue 淡出用 `opacity`＋`visibility` 過渡（不用 GSAP）；sticky 外層不加 z-index。
- 驗證結果：實作 Agent 每輪以 node 跑 stylelint、`@vue/compiler-sfc` 編譯通過；VM 無法跑 vitest、build。主 Agent 在內建瀏覽器（開發模式）量測：1440×820 版面與 Figma 差 5px 以內（大按鈕 360 為已批准差異）；1440×780、899×741、375×728 Contact 剛好一屏，1440×700 超出 4px（大標下限 96）；Hero 與 Contact 的 Q 都對齊邊界；Career 標示黏在右下距底 52、捲到底距 Career 底 77；手機 ALL SKILLS 頂端到 50% 才出現；手機聯絡列 40、桌機 50；600／657／900／1199 Hero 大標不斷字；主控台無錯誤。使用者在階段一跑 `lint:css`、`test`（13 檔 171 項）、`build` 通過。最終版（追加 22 之後，2026-12-11）使用者重跑：`lint:css` 無錯誤、`test` 13 檔 173 項通過、`build` 成功（4 頁）；使用者回報測試表全部項目（含 Email 複製、鍵盤、減少動態、沒有 JS 的建置版、iPhone 實機、建置版 4173 的按下變色、Hero Scroll Cue 手感、10 延後的第 9～13 項）目前沒有問題。
- 任務驗收（Sonnet，2026-12-11）：可合併，沒有不通過項目。建議已處理：三處程式註解（CareerSection 例外數、ResumeButton 檔頭、ContactSection 點擊範圍說明，只改註解）、待辦第 87 行過期內容、規格書補 §3.3 `contact.js` 與 §4.6 `usePressHold`、版本紀錄日期改 12-11、本工作單〈批准範圍〉加註以追加表為準。驗收 Agent 留下的暫存檔 `.chk.tmp.mjs`（專案根目錄）由使用者刪除、不提交。
- 未解決／需主 Agent 確認：畫面寬但矮時 900 寬的大標可能比 599 寬的小（使用者接受）；`--display-contact` 的常數要隨版面改動重量（待辦）。

## 整合驗收（主 Agent 依驗收 Agent 回報填寫）

- 日期：2026-12-11（QF `02bf587`，驗收 Agent：Sonnet，一般風險；不是實作者、也不是任務驗收的 Agent）。唯讀驗收，未寫入專案檔案、未做 git 寫入。
- 指令結果：使用者在 QF 執行 `lint:css` 無錯誤、`test` 13 檔 173 項通過、`build` 成功（4 頁）。
- 受影響的畫面：共用檔逐段讀程式核對，未見破壞——`usePressHold` 與原 ScrollCue 邏輯一致（按下、只處理第一次放開、停留後同一格變回、清除）；ResumeButton 大尺寸 900 起 360／1.5px／Regular 20／圖示 28、小尺寸不變；DownloadIcon `still` 預設 false、預設行為不變；Hero 大標 -0.052em；`--gutter` 600 起 48 只經由 `var(--gutter)` 影響各段與 ScrollCueDock；`--display-hero` 1200 以上被桌機公式覆寫；`--display-contact` 四層與 DESIGN 一致；`--duration-copied` 減少動態不歸零。畫面於合併前由使用者在建置版與 iPhone 實測（見〈實作回報〉），合併內容與任務分支相同。
- 重複實作：無。`matchMedia`、`registerPlugin`、`scrollTo`、`BASE_URL` 只在共用檔；`IntersectionObserver` 未出現；新的 `pointerdown`／rAF 都在 `usePressHold.js`，三個使用處共用。CareerSection 自己的 scroll＋rAF 只量 ALL SKILLS 位置（`useActiveSection` 沒有的功能，追加 14 批准），目前段落仍讀 store。
- 文件：盤點表（ContactSection、ChevronCue、usePressHold、HomePage、CareerSection、DownloadIcon）、§3.3、§4.4、§4.6、§5.5、§5.6、版本紀錄 0.0.27 一筆一句；DESIGN 與程式逐項一致；待辦清單已刪完成項目、新增「Contact（11）留給後續」。
- 建議（已寫入待辦）：`usePressHold` 補單元測試；合併重複的 Figma 待修正項目。另：〈批准範圍〉正文為最初版本，已加註以追加表為準。
- 結論：通過。延後的 10 第 9～13 項已在本工作單測試完成（使用者回報沒有問題）。
