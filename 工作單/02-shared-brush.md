# 工作單 02：shared-brush

<!-- 規則見 CLAUDE.md〈分工〉一節。狀態欄只能由主 Agent 在使用者明確批准後填寫。 -->

狀態：☑️ 已完成（2026-12-06）（✅ 已批准：Irene，2026-12-06）

> 本工作單原預定編號 05。開工時依「實際編號依建檔順序」改為 02，原 02 paths、03 scroll、04 section-shell 依序改為 03、04、05（見 `開發規劃.md`）。

## 批准範圍

建立共用螢光筆刷元件 `HighlighterBrush` 與開發用測試頁。元件只負責「疊層＋圖形＋畫的動作」；各位置的觸發時機與擺放數字由各段工作單處理。

1. **元件** `src/components/HighlighterBrush.vue`，根 class `highlighter-brush`，以預設 slot 包住文字：

    ```vue
    <HighlighterBrush ref="brush" shape="slash">QUESTION FIRST.</HighlighterBrush>
    ```

    - 根元素為 `span`，`display: inline-block`（整段文字成為一個方框，位置與寬度以此為基準；2026-12-06 修訂，原為行內元素，折行時基準會跑掉），可以放在 `h1`、`h2`、`p` 等標題內。
    - prop `shape`（必填）：`slash`（Hero）、`slash-contact`（Contact，同一種筆觸、角度 29.9°）、`about`、`career`、`project`；其他值丟出錯誤。
2. **五個圖形檔**：由主 Agent 放在 `src/assets/brush/`（`brush-slash.svg`、`brush-slash-contact.svg`、`brush-about.svg`、`brush-career.svg`、`brush-project.svg`）。元件以 `import` 取得網址，在自己的 SVG 內用 `<image href>` 引用（不得使用 `v-html`）。圖形的 viewBox 與寬高比例以檔案為準。
3. **畫出來的原理**：元件的 SVG 內有 `<mask>`，mask 裡一條沿筆觸方向的粗線（白色、`pathLength="1"`、`stroke-dasharray: 1`），以 `stroke-dashoffset` 從 1（未畫）到 0（畫滿）露出圖形。每種圖形的粗線走向與粗細由實作 Agent 依圖形自行畫出近似線，需完整蓋住圖形；在測試頁確認。
4. **四個動作**（以 `defineExpose` 公開，各段用 ref 呼叫）：

    | 動作 | 行為 |
    | --- | --- |
    | `draw()` | 從頭畫到尾，時間 `duration('brush')`、曲線 `ease('standard')`。**正在畫時忽略**（不重來）；未畫或已畫滿時從 0 開始畫。減少動態時直接顯示完整 |
    | `show()` | 立刻完整顯示（中止正在畫的動畫） |
    | `hide()` | 立刻消失（中止正在畫的動畫） |
    | `setProgress(p)` | 立刻畫到 p（0～1，超出範圍時夾在 0～1），以最新值為準，中止正在畫的動畫。**減少動態時也一樣照比例畫**（捲動驅動，不算時間型動畫） |

    - 動畫用 GSAP 寫入 `stroke-dashoffset`；CSS 不對這個屬性寫 `transition`。
    - 以 `useMotion(['reducedMotion'], ({ reducedMotion }) => …)` 取得減少動態狀態；狀態改變時依目前狀態重新套用（例如正在畫時切到減少動態 → 直接完整）。
5. **位置與大小**：元件定義四個 CSS 變數（2026-12-06 修訂：原為三個，新增 `--brush-height`），各段在自己的 CSS 設定（可依自己的斷點改）：
    - `--brush-x`、`--brush-y`：筆刷相對於文字範圍左上角的位移，預設 0。
    - `--brush-width`：筆刷寬度，預設 100%；高度依圖形比例自動算出。筆刷可以比文字寬（不受全站 `svg { max-inline-size: 100% }` 限制）。
    - `--brush-height`：預設不設定（依圖形比例）；設定時筆刷高度固定、圖形依寬高拉伸。用於「長度隨文字、粗細固定」的位置（Career）；有紋理的筆刷不建議設定。
    - 元件以外不得用其他方式改筆刷位置。
6. **疊層與圖層**：根元素 `position: relative` ＋ `isolation: isolate`；筆刷 SVG `position: absolute` ＋ `z-index: -1`（畫在文字後面，只在元件自己的圖層範圍內有效）。文字本身不加定位。
7. **開頁狀態（JS 接手前）**：
    - `index.html` 的 `<head>` 最前面（在 stylesheet 之前）加一行 `<script>document.documentElement.classList.add('has-js')</script>`。
    - CSS：`.has-js` 底下筆刷一律為「未畫」（`stroke-dashoffset: 1`，不分減少動態）；沒有 `.has-js` 時完整顯示。
    - 元件掛好後一律維持未畫（不分減少動態），直到各段呼叫動作。
    - 2026-12-06 修訂（使用者批准）：原寫「減少動態時 JS 接手前完整顯示」，會讓 Career、About 未被選中的筆刷在開頁時全部亮著，改為上述規則。
8. **無障礙**：筆刷 SVG 加 `aria-hidden="true"`；文字照常可讀。
9. **開發用測試頁** `src/pages/DevBrushPage.vue`，網址 `/dev/brush/`：
    - `src/router/routes.js` 以 `import.meta.env.DEV` 判斷，只在 `npm run dev` 加入此路由（動態 import）；build 時不產生此頁。
    - 內容：
        1. 五個圖形各配一段示意文字（可用 Figma 的文字，例如「QUESTION FIRST.」「為什麼要為什麼？」「大型活動統籌」「如何讓第一次來的人，三秒內看懂品牌？」），每個有 `draw`／`show`／`hide` 按鈕與 `setProgress` 滑桿，並有四個 CSS 變數的調整欄位（可選單位）與「套用 Figma 數值」按鈕。`slash-contact` 放在深色底（`data-theme="dark"`）的「ANY QUESTION?」。
        2. About 捲動模擬（手機排法）：三題依序往下，用頁面捲動計算每題的進度呼叫 `setProgress`；捲過閱讀區上緣後整題（含筆刷）透明度降到 30%（只在測試頁實作，供使用者確認手感）。
        3. Career 節點模擬：五個節點，桌機 hover／手機點擊時對新節點 `draw()`、舊節點 `hide()`。
        4. 01 移交的檢查區：顯示 GSAP 是否已註冊 ScrollTrigger、Observer、SplitText、CustomEase；兩個區塊分別只挑 `['hover']` 與 `['reducedMotion']`，各自顯示 setup 執行次數；顯示 `duration('brush')`、`duration('brush-delay')` 讀到的秒數；一個用 `ease('pop')` 移動的點（按鈕觸發）。
    - 測試頁本身不得使用白名單以外的禁用 CSS；示意文字的擺放只設定元件的四個 CSS 變數；Hero、Contact 示範區滿版、只留 `--gutter`，以 `overflow-x: clip` 模擬段落裁切。
10. **專屬寫法**：加入 `tests/exclusive-patterns.test.js`（見下表）。
11. **測試** `tests/highlighter-brush.test.js`：
    - `src/assets/brush/` 有五個圖形檔。
    - 元件程式中的 shape 清單與五個檔名一一對應。
    - `index.html` 含 `has-js` 那一行，且位於第一個 stylesheet 之前。
    - `src/router/routes.js` 的開發用路由包在 `import.meta.env.DEV` 判斷內。

## Figma 擺放對照（2026-12-06 量測，供各段工作單沿用）

以 Figma 圖層的實際外框（absoluteRenderBounds）相對於文字方框左上角換算，單位 em 為該段標題字級。匯出的 SVG 已包含旋轉角度，程式不另外旋轉。

| 位置 | shape | 角度 | 字級／行高 | `--brush-x` | `--brush-y` | `--brush-width` |
| --- | --- | --- | --- | --- | --- | --- |
| Hero 桌機（`10:159`） | `slash` | 34.9° | 210px／1，字距 -0.03em，兩行 | -0.064em | 0.530em | 5.819em |
| Hero 手機（`79:957`） | `slash` | 34.9° | 63.76px／1 | -0.064em | 0.530em | 5.569em |
| Contact 桌機（`17:1251`） | `slash-contact` | 29.9° | 150px／約 1.067，兩行，「?」1.45 倍 | -0.248em | 0.585em | 7.423em |
| Contact 手機（`95:1044`） | `slash-contact` | 29.9° | 51.49px／約 1.067 | -0.248em | 0.585em | 7.065em |
| About 桌機（`11:242`） | `about` | 18.2° | 60px／72px | 0.711em | 0.394em | 7.034em |
| Project 桌機（`17:1039`） | `project` | 161.8° | 40px／56px，兩行 | 0.548em | 0.913em | 10.547em |
| Project 手機（`95:636`） | `project` | 161.8° | 24px／32px，兩行 | 0.594em | 0.989em | 11.426em |
| Career 手機（`63:743`） | `career` | 0° | 20px | -0.25em | 0.95em | 120%（文字寬的 120%；職稱長短不一，不用固定 em），另設 `--brush-height: 0.6em` 固定粗細 |

- About 手機與桌機同一筆，只有縮放；手機數值由 13 量測。Career 桌機圖形遺失，由 10 決定。
- 測試頁的「套用 Figma 數值」按鈕使用本表的桌機值（Hero、Contact 另有手機值）。

## 不修改的範圍

- `src/composables/useMotion.js`（不註冊 DrawSVGPlugin）
- `src/styles/`（延遲 Token 由主 Agent 加）、`src/pages/HomePage.vue`、`src/main.js`、`vite.config.js`、`package.json`
- 任何段落的觸發與實際擺放數字（09、10、11、13、14+ 處理）

## 可修改的檔案

- `src/components/HighlighterBrush.vue`（新增）
- `src/pages/DevBrushPage.vue`（新增）
- `src/router/routes.js`
- `index.html`（只加 `has-js` 那一行）
- `tests/exclusive-patterns.test.js`
- `tests/highlighter-brush.test.js`（新增）

主 Agent 修改：`src/assets/brush/`（五個圖形檔）、`src/styles/_tokens.scss`（`--duration-brush-delay`）、文件。

## 分支

- 任務分支：`02-shared-brush`（從 QF 建立）

## 風險

- 一般（不屬於 14+；`index.html` 與路由只新增一行／一條開發用路由）→ 驗收 Agent 用 Sonnet

## 使用的既有共用程式

- `useMotion`（`useMotion`、`duration`、`ease`；測試頁另用 `isMatched` 以外的全部函式）

## 專屬寫法（共用工作單才填）

| 寫法 | 只能出現在 | 其他地方應改用 |
| --- | --- | --- |
| `stroke-dashoffset` | `src/components/HighlighterBrush.vue` | `HighlighterBrush` 的 `draw`／`show`／`hide`／`setProgress` |
| `strokeDashoffset` | `src/components/HighlighterBrush.vue` | 同上 |
| `documentElement.classList` | （`src/` 內皆不可） | `index.html` 已加上 `has-js` |

## 禁用 CSS 例外

| 寫法 | 位置 | 用途 |
| --- | --- | --- |
| `position: relative`（根）＋ `absolute`（筆刷 SVG） | `HighlighterBrush.vue` | 白名單「筆刷疊層」；位置清單補上「作品浮層問句」 |
| `isolation: isolate`（根）＋筆刷 `z-index: -1` | `HighlighterBrush.vue` | 筆刷畫在文字後面；不新增 z-index Token |
| `--brush-x`／`--brush-y`／`--brush-width`／`--brush-height` 控制筆刷位置與大小 | 元件定義；各段與測試頁只設定數值 | 白名單補充：筆刷疊層的位置與大小只能透過這四個變數設定，不算人工偏移補位置 |

以上只能出現在 `HighlighterBrush.vue`；其他檔案不得出現白名單以外的禁用 CSS。

## Figma

- 桌機節點：大斜刷 Hero `10:159`、Contact `17:1251`（同一種筆觸、角度不同）、About `11:242`、Project（浮層）`17:1039`；Career 桌機 `51:336` 圖形遺失
- 手機節點：Career `63:742`；Hero `79:931`、About `102:1102`、Contact `95:1040`（擺放參考）

## 驗收清單

- [x] `npm run lint:css`、`npm run test`、`npm run build` 通過
- [x] `dist/` 內沒有 `dev/brush`；`dist/index.html` 含 `has-js` 那一行
- [x] `/dev/brush/` 桌機 1440、手機 375：五個圖形套用〈Figma 擺放對照〉後與 Figma 一致（正式擺放數字由各段工作單設定）
- [x] 四個動作行為符合〈批准範圍 4〉，含「正在畫時 `draw()` 忽略、畫滿後 `draw()` 從頭畫」
- [x] `prefers-reduced-motion` 開啟：開頁未畫；`draw()` 直接完整；`setProgress` 照比例
- [ ] 關閉 JS 時筆刷完整顯示：**無法在本單實測**（首頁尚無筆刷、測試頁需要 JS），移交 09 Hero
- [x] 01 移交的瀏覽器行為：外掛註冊、依條件建立與重建、只重跑挑選的條件、讀 Token、`ease('pop')` 曲線
- [x] 使用者確認手感：About 捲過後整題變淡（d）、Career 舊筆刷直接消失
- [x] 鍵盤操作與 `:focus-visible`：測試頁按鈕可用鍵盤操作（筆刷本身不可聚焦）
- [x] 禁用 CSS 只出現在 `HighlighterBrush.vue`；沒有 `v-html`、`!important`
- [x] 新增的元件與頁面已有中文註解（盤點表由主 Agent 更新）
- [x] 文件同步檢查：AI 判讀項目（見 CLAUDE.md〈驗證 › 文件同步檢查〉）
- [x] 「使用的既有共用程式」都有使用，沒有另外寫一份相同功能（例如沒有自己呼叫 `matchMedia` 或讀 `--duration-*`）

任務驗收（2026-12-06）：驗收 Agent 靜態檢查與複驗皆為有條件通過，無必須修正項目；使用者在 Mac 執行 `lint:css`（無錯誤）、`test`（4 檔 49 項通過）、`build`（成功，`dist` 無 `dev`、含 `has-js`），並在 `/dev/brush/` 確認上列瀏覽器項目。

## 實作回報（主 Agent 依實作 Agent 回報填寫）

- 修改了什麼：新增 `HighlighterBrush.vue`（props `shape`；expose `draw`、`show`、`hide`、`setProgress`；mask＋`<image>`，mask id 用 `useId()`）、`DevBrushPage.vue`（四區：四種圖形含深色 slash、About 捲動模擬、Career 節點、useMotion 檢查區）、`tests/highlighter-brush.test.js`；`routes.js` 加開發用路由（`import.meta.env.DEV`）；`index.html` 加 `has-js`；`tests/exclusive-patterns.test.js` 加三列。實作判斷：mask 粗線依圖形座標計算（about 水平 70、career 14、project 60；slash 斜線 `M12 372L1221 -30`、粗 360），未經目視；tween 只在 `draw()` 中建立，`useMotion` 回呼只更新減少動態旗標，因此條件重建時不會被還原；即時狀態直接寫 inline `stroke-dashoffset`；三個位置變數只以 `var(--brush-*, 預設值)` 讀取，不在元件宣告，避免蓋掉各段設定；`setProgress` 收到非數字時視為 0；測試頁的示意文字與 About 進度範圍（題目上緣 80%→45%）為自訂。第 7 點修訂後，開頁一律未畫（刪除 CSS 的減少動態完整規則、第一次 setup 一律 `apply(0)`）。
- 驗證結果：只做靜態檢查。`src/` 內 `matchMedia`、`registerPlugin`、`CustomEase` 只在 `useMotion.js`；`stroke-dashoffset`／`strokeDashoffset` 只在 `HighlighterBrush.vue`；`documentElement.classList`、`v-html`、`!important` 未出現；測試頁無白名單以外的禁用 CSS。`npm run lint:css`、`npm run test`、`npm run build` 未執行；瀏覽器未驗證。
- 實測後修正（2026-12-06，使用者批准）：根元素加 `display: inline-block`；筆刷 SVG 加 `max-inline-size: none` 與依 viewBox 的 `aspect-ratio`；新增 `slash-contact`；slash 與 slash-contact 遮罩粗線改以圖形所有座標（含控制點）的主軸外接矩形計算（slash `M20.5 358.4L1200.9 -50.7` 粗 393，slash-contact `M14.4 245.9L1093.8 -42.5` 粗 457），掃過方向約 -19°／-15°，與筆刷視覺斜度一致；測試頁修正 About 進度計算（以文字本身計算，上緣 75%→45%、下緣高於 35% 變淡），三欄位可選單位，新增「套用 Figma 數值」按鈕，示意文字字級行高字距對齊 Figma；測試改為五個圖形。
- 實測後修正（續）：測試頁 Hero、Contact 示範區改為滿版、只留 `--gutter` 並以 `overflow-x: clip` 裁左右；Contact「QUESTION?」不折行、「?」1.45em 且 `line-height: 0`；Career 改用文字寬 120%。新增 `--brush-height`（使用者批准）：設定時 SVG 與 `<image>` 以 `preserveAspectRatio="none"` 拉伸，未設定時依 `aspect-ratio` 等比；Career 模擬設 0.6em。
- 未解決／需主 Agent 確認：位置變數會被子元素繼承（已寫入規格書 §4.2）。使用者已在瀏覽器確認五個位置對照 Figma 正確、About 捲動手感、Career 粗細一致。

## 整合驗收（主 Agent 依驗收 Agent 回報填寫）

- 日期：2026-12-06（QF `63b6e1d`）
- 指令結果：`lint:css` 無錯誤；`test` 4 檔 49 項通過；`build` 成功，產生首頁與三個作品頁，`dist` 內沒有 `dev`，`dist/index.html` 含 `has-js`。
- 受影響的畫面：首頁仍為占位，`HomePage.vue`、`App.vue`、`main.js` 未改動；開發用路由只在 dev 存在。使用 `useMotion` 的只有 `HighlighterBrush.vue`、`DevBrushPage.vue`，皆只透過 `useMotion`、`duration`、`ease`。瀏覽器行為已於任務驗收時由使用者在 `/dev/brush/` 確認；關閉 JS 的情況移交 09。
- 重複實作：無。`matchMedia`、`registerPlugin`、`CustomEase`、讀取 `--duration-`／`--ease-` 只在 `useMotion.js`；`stroke-dashoffset`／`strokeDashoffset` 只在 `HighlighterBrush.vue`；`documentElement.classList` 只在 `index.html`；`BASE_URL` 只在 `main.js`（Router base）；`scrollTo`、`IntersectionObserver`、`keydown` 未出現。測試頁字級用 px（對齊 Figma，只在 dev 存在），記錄不列為問題。
- 文件：`專案規格書.md` §4.2、§7 盤點（`HighlighterBrush`、`DevBrushPage`）、§9 版本紀錄 0.0.11（工作單 02）皆已包含；重新編號（`開發規劃.md`、`待辦清單.md`、`工作單/01`、`CLAUDE.md` 範例）一致，無舊編號殘留。
