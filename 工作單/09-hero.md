# 工作單 09：hero

<!-- 規則見 CLAUDE.md〈分工〉一節。狀態欄只能由主 Agent 在使用者明確批准後填寫。 -->

狀態：☑️ 已完成（2026-12-09）（✅ 已批准：Irene，2026-12-09）

## 決定總表（Grill 18 題，2026-12-09）

| # | 題目 | 決定 |
| --- | --- | --- |
| 1 | 範圍與檔案 | 眉標、h1＋筆刷、副標、沒有 JS 的備用 Scroll Cue、`data-nav-marker` 移位、`HomePage` 換掉 Hero 占位；`src/sections/HeroSection.vue`。導覽列（12）、og:image（SEO）不做；`ScrollCueDock` 不改 |
| 2 | 桌機行數 | 固定兩行（QUESTION 後強制換行）；DESIGN〈00 Hero〉「一行」改成「兩行，同手機」 |
| 3 | 眉標「0⇒1」 | E5a：Figma 匯出的箭頭 SVG 圖示＋只給螢幕閱讀器的「到」（Google Fonts 的 JetBrains Mono 沒有 ⇒ 字形；「=>」合字遇到字距會被瀏覽器關掉） |
| 4 | `<h1>` | 名字＋暫定職能（草稿）「Irene Cheng｜產品思維 × 前端開發」；規格書 §6 補名字；`<title>` 不用「作品集」，待定（待辦） |
| 5 | 一屏 | 外框打開一屏；常見尺寸剛好一屏，內容放不下時（手機橫拿等）長高（B） |
| 6 | 手機高度單位 | U2'：Hero 用 `100svh`（外框 `full-screen="small"`），Contact 不動（維持 `dvh`，由 11 決定）；iPhone 實機比較 svh／dvh，改回 dvh 只需把 `full-screen="small"` 改成 `full-screen` |
| 7 | 上下位置 | P4：照 Figma 上下比例（桌機 200：152、手機 263：281），上方最少 `--section-top` |
| 8 | 大標左緣 | A2-全：負 em margin，所有寬度，讓 F 的直筆對齊眉標與副標（Figma 桌機文字框 X=50、眉標 64；手機兩者都是 24）；白名單新增一列，只限 Hero 大標 |
| 9 | 桌機字級 | S1：維持 `--display-hero` 公式；1440 寬時比 Figma（210）小約 4%（201.6），屬預期 |
| 10 | 筆刷擺放 | 02 對照值，在 1200 切換寬度 |
| 11 | hover 範圍 | H-b：筆刷元件的方框；減少動態時不重播（`draw()` 直接完整，看起來不變） |
| 12 | 筆刷曲線 | 曲線 3「頭尾都慢」`cubic-bezier(0.65, 0, 0.35, 1)`，新 Token `--ease-brush`（使用者在 iPhone 與 Mac 比較頁選定） |
| 13 | `draw()` 錯誤 | W1：在 09 修。原因：GSAP 直接改 `strokeDashoffset` 會加 `px` 並四捨五入成整數，`draw()` 在所有瀏覽器都是「前半看不到、過半突然出現」（主 Agent 在 Chrome 實測 GSAP 寫入 `1px`／`0px`；專案 GSAP 3.15.1 `CSSPlugin.js` 第 52～54、1516 行相同） |
| 14 | 曲線範圍 | K1：所有筆刷的 `draw()` 都用 `--ease-brush` |
| 15 | Hero 標記 | N-c：`data-nav-marker` 放在包住眉標、大標、副標的內容區塊 |
| 16 | 沒有 JS | NJ1：Hero 內用 Grid 在右下放連結版 `ScrollCue`（`href="#about"`），有 `has-js` 時隱藏 |
| 17 | 實機 | R1～R7 在 09 測；R8（格線起點、Hero 交界漸變格數）延後到 13 |
| 18 | 測試 | T1＋T2＋T3（T3 改用 Stylelint，見批准範圍 8） |
| 19（追加） | `.sr-only` 在文字行內占位 | G1：全站 `.sr-only` 加 `display: inline-block`（主 Agent 改 `_reset.scss`）。原因：主 Agent 瀏覽器抽查發現 h1 內看不到的文字仍占一整行寬（行內元素的寬高設定無效），把 QUESTION 擠到下一行；Scroll Cue 內的 `.sr-only` 是 Grid 子元素，不受影響（2026-12-09 批准） |
| 20（追加） | 副標被筆刷蓋住 | Z2：內容區塊改 `display: grid`，副標 `z-index: var(--z-over-brush)`（新 Token，值 1）。原因：筆刷元件有定位，畫在一般元素之上；桌機筆刷下緣延伸到副標，Figma 是副標在筆刷上。不用禁用 CSS（2026-12-09 批准） |
| 21（追加） | 正式建置後時間 Token 讀不到 | F1：`toSeconds` 同時接受 `ms` 與 `s`，測試加入壓縮後寫法（`.3s`、`2s`、`0s`）。原因：使用者在 `npm run preview` 看到主控台錯誤「無法換算時間（需為 ms 單位）：2s／.3s」；建置時 CSS 壓縮把 `2000ms` 改成 `2s`、`300ms` 改成 `.3s`，01 的 `toSeconds` 只接受 ms，建置版筆刷不出現、Scroll Cue 不浮動、平滑捲動出錯（01 以來的既有錯誤，開發模式不壓縮所以未發現；2026-12-09 批准） |
| 22（追加） | iPhone 平滑捲動中途停下 | I1+：`smoothScroll` 拿掉 GSAP `autoKill`，改為捲動途中監聽 `touchstart`、`wheel`、捲動按鍵（方向鍵上下、PageUp／PageDown、Home／End、空白鍵、Tab）、在捲軸上 `pointerdown`，任一發生即 `stopped`；保險：自行比對位置，差超過 100px 才算訪客捲動。原因：iPhone 實測（網頁檢閱器記錄）GSAP 設定 590.6 後 iPhone 晚報舊位置 577，差 13.6px 超過 GSAP 容許的 7px，被判定為訪客捲動而停下；不比對位置時 iPhone 可正確捲完（577→2077）。與工具列無關；Mac Chrome、Safari 正常（2026-12-09 批准） |
| 22-1（追加） | 保險機制的容許值 | K-c+：只有觸控（`isMatched('finePointer')` 為 false）時不比對位置；有滑鼠或觸控板時容許值為 max(100, 最近 3 格最大移動量 × 3)。原因：iPhone 實測最長一趟（`/dev/scroll/` 前往 5）中段一格移動 102px、iPhone 晚報落後 103px，超過固定 100px 而停下，途中沒有任何觸控事件；觸控裝置上訪客自己捲動一定先碰螢幕，位置比對沒有額外作用。iPad 接觸控板待手機與桌機確認後實測（2026-12-09 批准） |
| 23（追加） | 長按 Scroll Cue 選取文字 | U-a：`ScrollCue` 加 `user-select: none`、`-webkit-touch-callout: none`（2026-12-09 批准） |
| 24（追加） | Scroll Cue 觸控回饋分開變色 | 4 號：觸控放開後紅橘停 `--duration-scroll-cue-press-hold`（新 Token 300ms，減少動態不歸零），之後沒有過渡、三部分一起變回；hover、聚焦照舊。原因：iPhone 上字、圓框、浮動的箭頭各自重畫，有過渡時分開變色；使用者在比較頁（0～5 號）選定（2026-12-09 批准） |
| 25（追加，整合驗收） | 滑鼠點擊也會停留 | M-b：維持現狀（滑鼠、觸控放開後都停 0.3s、瞬間變回），文件由「觸控放開後」改為「放開後（觸控、滑鼠相同）」。原因：整合驗收發現程式未區分 `pointerType`，與文件寫的「觸控」不符；使用者在 Mac 比較後認為兩種視覺差別不大（2026-12-09 決定） |
| — | 防止再發生（規範） | `CLAUDE.md`〈驗證〉加「程式有變更時，`npm run build`＋`npm run preview` 開首頁與受影響頁面，主控台不得有錯誤」，整合驗收清單第 2 項同步（2026-12-09 使用者批准）；測試已鎖住 `.3s`、`2s` 等壓縮後寫法 |

範圍內修正（主 Agent 抽查後，2026-12-09）：箭頭加 `display: inline-block`（全站 reset 把 svg 設成 block，箭頭掉到下一行；改後箭頭中心與「=」高度差不到 1px）；大標負 margin 依實測改為 `-0.086em`（F 字形左側留白）；隱藏備用 Scroll Cue 的選擇器改為 `:global(.has-js .hero-section__cue.scroll-cue)`（不依賴樣式表載入順序）。

## 批准範圍

1. **`src/sections/HeroSection.vue`（新增）**，根元素為 `<SectionShell id="hero" full-screen="small" class="hero-section">`（Vue 會把 class 合併到外框的 `section`；Hero 的版面樣式寫在這個 class 上，不寫 background 簡寫）。結構：

    ```vue
    <SectionShell id="hero" full-screen="small" class="hero-section">
      <div class="hero-section__content" data-nav-marker>
        <p class="hero-section__eyebrow">
          PORTFOLIO 2026<span class="hero-section__dash"> — </span><br class="hero-section__break">0<svg …箭頭… aria-hidden="true" focusable="false" /><span class="sr-only">到</span>1 × PRODUCT THINKING
        </p>
        <h1 class="hero-section__title">
          <span class="sr-only">Irene Cheng｜產品思維 × 前端開發</span>
          <HighlighterBrush ref="brush" shape="slash" class="hero-section__brush" @mouseenter="onTitleEnter">QUESTION<br>FIRST.</HighlighterBrush>
        </h1>
        <p class="hero-section__subtitle">用問題定錨，<br class="hero-section__break">是收斂混亂最短的路徑。</p>
      </div>
      <ScrollCue class="hero-section__cue" kind="scroll" href="#about" />
    </SectionShell>
    ```

    - **版面（`.hero-section`）**：`display: grid`；`padding-inline: var(--gutter)`；三列 `grid-template-rows: minmax(var(--section-top), 263fr) auto 281fr`，900 以上（`mq(nav)`）改為 `minmax(var(--section-top), 200fr) auto 152fr`。內容區塊在第 2 列；備用 Scroll Cue 在第 3 列，`justify-self: end`、`align-self: end`、`margin-block-end: var(--scroll-cue-bottom)`（右邊由外框的 `--gutter` 內距對齊）。一屏高由外框負責（批准範圍 3）；內容放不下時由內容撐高。
    - **眉標**：JetBrains Mono Bold、`0.875rem`（14px）、行高 `20px`（DESIGN 字級表 Eyebrow 14／20；Figma 為 14／Auto≈18，依 DESIGN 行高為 4 的倍數，使用者 2026-12-09 確認）、字距 `var(--tracking-md)`、`--color-purple-800`。900 以下 `.hero-section__dash` 隱藏、`.hero-section__break` 顯示（在「—」斷成兩行）；900 以上相反（一行）。
    - **箭頭**：使用者 2026-12-09 從 Figma 匯出（「=>」合字 Flatten）。內嵌 SVG，`viewBox="0 0 15 9"`，寬 `1.0714em`、高 `0.6429em`（15／14、9／14，隨字級縮放），`fill="currentColor"`，`vertical-align: middle`（關鍵字，不用數字偏移；實際對不齊時停止回報），右側留 `var(--tracking-md)` 的間距（等同字距）。路徑：

        ```
        M9.436 8.26L10.668 6.65H0V5.04H12.446L11.494 5.6C11.8393 5.14267 12.11 4.79733 12.306 4.564C12.502 4.33067 12.6233 4.19533 12.67 4.158C12.614 4.11133 12.488 3.96667 12.292 3.724C12.096 3.48133 11.816 3.11733 11.452 2.632L12.432 3.22H0V1.61H10.668L9.436 0H11.494L14.644 4.13L11.48 8.26H9.436Z
        ```

    - **大標**：Noto Sans TC Black（900）、`font-size: var(--display-hero)`、`line-height: 1`、`letter-spacing: -0.03em`、`--color-ink-950`；兩行由 `<br>` 固定。`margin-inline-start` 為負 em 值，讓「F」的直筆對齊眉標與副標左緣（初值 `-0.067em`＝Figma 桌機 14÷210；主 Agent 在瀏覽器量測後指定最終值）。眉標 → 大標間距：手機 `20px`、900 以上 `32px`（`margin-block-start`）。
    - **筆刷位置**（設在 `.hero-section__brush`）：`--brush-x: -0.064em`、`--brush-y: 0.530em`、`--brush-width: 5.569em`；1200 以上（`mq(display)`）`--brush-width: 5.819em`。
    - **副標**：Noto Sans TC Bold、`--color-purple-900`、`text-wrap: pretty`；手機 `1.125rem`／`28px`、逗號後換行；900 以上 `2rem`／`48px`、一行。大標 → 副標間距：手機 `28px`、900 以上 `30px`。
    - **備用 Scroll Cue**：沒有 JS 時顯示（連結模式，瀏覽器直接跳到 `#about`）；`:global(.has-js .hero-section__cue) { display: none; }`（整串包在 `:global()` 內）。有 JS 時看到的是 `HomePage` 裡固定的 `ScrollCueDock`。
    - **進站筆刷**：`onMounted` 後延遲 `duration('brush-delay')` 秒呼叫 `brush.value.draw()`（`gsap.delayedCall` 或 `setTimeout`，卸載時取消）。
    - **hover 重播**：`onTitleEnter` 只在 `isMatched('hover')` 為 true 時呼叫 `draw()`（正在畫時元件自己忽略；減少動態時元件直接完整）。
    - 檔頭中文註解：用途、主要責任、限制（負 margin 為白名單例外；GSAP、`document` 只在 `onMounted` 之後）。

2. **`src/pages/HomePage.vue`**：`v-for` 中 `section.id === 'hero'` 時改放 `<HeroSection />`，其餘四段占位與 `ScrollCueDock`（Hero 之後）不變；刪除占位文字上的 `data-nav-marker` 判斷；更新檔頭註解。

3. **`src/components/SectionShell.vue`（05）**：`fullScreen` 改為 `[Boolean, String]`：`true`（或屬性不帶值）＝至少 `100dvh`（不變）；`'small'`＝至少 `100svh`（新增修飾 class `section-shell--full-screen-small`）；`false`＝不設；其他值丟出錯誤（開發與建置都失敗）。更新檔頭註解。

4. **`src/components/HighlighterBrush.vue`（02）**：
    - `draw()` 修正：GSAP 不直接動畫元素的 `strokeDashoffset`，改為動畫一個普通物件的進度（0→1），`onUpdate` 呼叫既有 `apply(進度)` 寫入（不帶單位、不四捨五入）。其他行為不變：正在畫時忽略；減少動態直接完整；`show`、`hide`、`setProgress` 會中止正在畫的動畫；條件改變時正在畫且切到減少動態就直接完整；卸載時中止。
    - 曲線改用 `ease('brush')`。
    - 更新註解（說明為何不直接動畫 `strokeDashoffset`）。

5. **`src/composables/useMotion.js`（01）**：`EASE_NAMES` 加入 `'brush'`；相關註解（曲線清單）同步。

6. **`src/styles/_tokens.scss`（主 Agent）**：新增 `--ease-brush: cubic-bezier(0.65, 0, 0.35, 1)`（之後追加題 20、24 另加 `--z-over-brush`、`--duration-scroll-cue-press-hold`）。

7. **測試**：
    - T1 `tests/exclusive-patterns.test.js` 加一列：`strokeDashoffset:` 不得出現（`allowed: []`，應改用 HighlighterBrush 的 `apply()`，GSAP 直接動畫會四捨五入成 px 整數）。
    - T2 `tests/heading.test.js`（新增）：`src/sections/` 所有 `.vue` 與 `src/pages/HomePage.vue` 合計只有一個 `<h1`，且在 `src/sections/HeroSection.vue`（開發用測試頁不計）。檔頭中文註解。

8. **T3 `.stylelintrc.json`**：加入 `declaration-property-value-disallowed-list`，`margin` 開頭的屬性（`/^margin/`）不得含負數值（`/(^|[\s(,])-(\d|\.)/`，不擋 `calc(a - b)` 的減號），訊息為中文；`overrides` 對 `src/sections/HeroSection.vue` 關閉此規則（白名單例外；同檔其他負 margin 由驗收人工確認）。

## 不修改的範圍

- `ScrollCue.vue`、`smoothScroll.js`（追加題 22～24 例外，見決定總表）以外：`ScrollCueDock.vue`、`useActiveSection.js`、`AppDialog.vue`、`sections.js`、`index.html`、`src/router/`、各開發用測試頁（含 `/dev/brush/`：修正後 `draw` 按鈕自然正常）。
- 其他四段占位、Contact 的高度（`full-screen` 仍是 `dvh`）、`src/styles/` 其他檔案（主 Agent 只加 `--ease-brush`、`--z-over-brush`、`--duration-scroll-cue-press-hold` 三個 Token，並改 `_reset.scss` 的 `.sr-only`〔追加題 19〕；整合驗收 2026-12-09 更正，原寫「只加一個 Token」）。

## 可修改的檔案

- `src/sections/HeroSection.vue`（新增）
- `src/pages/HomePage.vue`
- `src/components/SectionShell.vue`
- `src/components/HighlighterBrush.vue`
- `src/composables/useMotion.js`
- `tests/exclusive-patterns.test.js`
- `tests/heading.test.js`（新增）
- `.stylelintrc.json`
- `tests/use-motion.test.js`（追加題 21）
- `src/composables/smoothScroll.js`、`tests/smooth-scroll.test.js`（追加題 22）
- `src/components/ScrollCue.vue`（追加題 23、24）

主 Agent 修改：`src/styles/_tokens.scss`（`--ease-brush`、`--z-over-brush`、`--duration-scroll-cue-press-hold`）、`src/styles/_reset.scss`（`.sr-only`，追加題 19）、文件。

## 分支

- 任務分支：`09-hero`（從 QF 建立）

## 風險

- 高（使用者 2026-12-09 確認）→ 任務驗收與整合驗收用 Opus。理由：同時修改三個已完成的共用檔案（01、02、05），02 的 `draw()` 錯誤在當時的驗收中未被發現。

## 使用的既有共用程式

- `SectionShell`、`HighlighterBrush`（`draw`）、`ScrollCue`（連結模式）、`useMotion`（`isMatched`、`duration`、`ease`）、`useActiveSection`（首頁已啟動，只移標記）、`.sr-only`、`mq()` mixin

## 專屬寫法

- 段落工作單；本次新增：

| 寫法 | 只能出現在 | 其他地方應改用 |
| --- | --- | --- |
| `strokeDashoffset:` | （`src/` 內皆不可） | HighlighterBrush 的 `apply()`（GSAP 直接動畫會加 px 並四捨五入） |
| 負數 margin（Stylelint） | `src/sections/HeroSection.vue`（只限大標） | 不用負 margin 補位置 |

## 禁用 CSS 例外

| 寫法 | 位置 | 用途 |
| --- | --- | --- |
| 負值 margin（em） | `HeroSection.vue` 的 `.hero-section__title`，所有寬度 | 讓大標字形左緣對齊眉標、副標（字形內建左側留白）；白名單新增「大標左緣對齊」一列（2026-12-09 批准） |

其他只用 Grid、padding、正值 margin、關鍵字對齊；不得出現白名單以外的禁用 CSS。

## Figma

- 桌機節點：Hero `4:13`（眉標 `4:27`、QUESTION `4:31`、FIRST. `4:32`、副標 `4:33`、Scroll Cue `4:34`、筆刷 `10:159`）；註解 `4:47`
- 手機節點：`79:931`（使用者量測：眉標 X24 Y263 W243 H36、QUESTION X24 Y319 W327 H64、FIRST. X24 Y382.76 W189 H64、副標 X24 Y475 W300 H56）

## 驗收清單

- [x] `npm run lint:css`、`npm run test`、`npm run build` 通過（實際：11 檔 157 項；整合驗收 2026-12-09 在 QF 實跑）
- [x] 桌機 1440×900、手機 375×812 截圖對照 Figma：眉標、大標、副標位置與間距；大標兩行；1440 時大標比 Figma 小約 4%（預期）
- [x] 大標「F」直筆、眉標「P」、副標「用」左緣在同一條直線（1440、1200、375）
- [x] 筆刷位置對照 Figma（1440、375）；1199／1200 切換寬度
- [x] 眉標：900 以上一行，以下在「—」斷兩行；箭頭與文字對齊、顏色同字
- [x] Hero 一屏：1440×780、1440×1100、375×812 都剛好一屏，上下空白比例符合；手機橫拿（812×375）長高、不重疊不裁切
- [x] 進站 0.3s 後筆刷用曲線 3 畫出（Chrome、Mac Safari、iPhone 都是慢慢畫出，不是突然出現）（R6）
- [x] hover：筆刷方框內移入重播；FIRST. 右側、方框外不觸發；正在畫時忽略；觸控裝置不觸發
- [x] `prefers-reduced-motion`：開頁直接完整；hover 看起來不變
- [x] `/dev/brush/` 的 `draw`（含 Career 模擬）改用新曲線且慢慢畫出；`show`／`hide`／`setProgress` 行為不變
- [x] 關閉 JS（`npm run build`＋`npm run preview`）：筆刷完整；右下有連結版 SCROLL；點了跳到 About（R7）
- [x] 有 JS：只看到固定的 Scroll Cue；Tab 順序 Hero 內容 → 固定的 Scroll Cue → About，不會停在隱藏的備用版
- [ ] `isScrolled`：內容區塊頂端碰到導覽列下緣（80／56）時切換；主控台沒有「找不到 Hero 標記」警告 — 主控台無警告已確認；切換時機**未驗證**（尚無導覽列），移交 12
- [ ] 螢幕閱讀器名稱：h1 為「Irene Cheng｜產品思維 × 前端開發 QUESTION FIRST.」；眉標箭頭念「到」 — **未驗證**（未做 VoiceOver 實測），移交 12（與 08 的 VoiceOver 未驗證項目一起）
- [x] Contact 仍是 `100dvh`；外框 `full-screen` 給錯誤值時丟出錯誤
- [x] iPhone 實機（`npm run dev -- --host`）：R1 點 Scroll Cue 平滑捲動不會因網址列縮放中途停下；R2 Scroll Cue 距底與 Home 橫條；R3 觸控回饋；R5 svh／dvh 手感比較
- [x] Mac 本機：R4 Scroll Cue hover 圓框 1.5px 定案
- [x] 負 margin 只出現在大標；Stylelint 在其他檔案寫負 margin 會報錯（故意寫一次確認後還原）
- [x] 鍵盤操作與 `:focus-visible`（備用版不在有 JS 的 Tab 順序中）
- [x] 新增或調整的元件、composable 已有中文註解（盤點表由主 Agent 更新）
- [x] 文件同步檢查：AI 判讀項目（見 CLAUDE.md〈驗證 › 文件同步檢查〉）
- [x] 「使用的既有共用程式」都有使用，沒有另外寫一份相同功能（例如沒有自己呼叫 `matchMedia`、沒有自己寫平滑捲動）

## 實作回報（主 Agent 依實作 Agent 回報填寫）

- 修改了什麼：新增 `HeroSection.vue`（外框 `full-screen="small"`、三列 Grid 比例版面、內容區塊 Grid＋`data-nav-marker`、眉標內嵌箭頭 SVG＋sr-only「到」、h1 sr-only 名字職能＋`HighlighterBrush`、副標 `z-index: var(--z-over-brush)`、連結版備用 `ScrollCue`、進站 `setTimeout(duration('brush-delay'))` 呼叫 `draw()`、`mouseenter` 時 `isMatched('hover')` 才重播）；`HomePage.vue` Hero 改用 `HeroSection`、移除占位標記；`SectionShell.vue` `fullScreen` 改為 `[Boolean, String]`（`'small'`＝100svh，其他值丟錯誤）；`HighlighterBrush.vue` `draw()` 改為動畫進度物件、`onUpdate` 呼叫 `apply()`，曲線 `ease('brush')`；`useMotion.js` 曲線清單加 `brush`；`exclusive-patterns` 加 `strokeDashoffset:`；新增 `tests/heading.test.js`；`.stylelintrc.json` 加負 margin 規則與 HeroSection 例外。主 Agent：`_tokens.scss`（`--ease-brush`、`--z-over-brush`）、`_reset.scss`（`.sr-only` inline-block）。實作判斷：`justify-self`＋`align-self` 被 Stylelint 要求合併為 `place-self: end`；HomePage 占位眉標的 `v-if` 隨 Hero 不走占位而拿掉。
- 驗證結果：實作 Agent 以 node 執行 stylelint 全專案 0 錯誤（故意在其他檔寫負 margin 會被擋、`calc(a - b)` 不誤擋，已還原）；compiler-sfc 編譯 0 錯誤。主 Agent 內建瀏覽器（Chrome，`npm run dev`）：抽查發現追加題 19、20 與三個範圍內問題（箭頭掉行、負 margin 值、隱藏選擇器權重），修正後 1440×900：眉標一行 y=211、大標 2 行、副標 y=692，F 字形左緣 65.0、眉標 P 65.1；副標在筆刷之上；備用 Scroll Cue 隱藏、固定的顯示；hover 時 `draw()` 進度逐步 1→0（約 0.6s，頭尾慢）；主控台無 Hero 標記警告。375×812：眉標 y=261（Figma 263）、大標 321（319）、副標 477（475），筆刷不碰副標。`npm run lint:css`、`test`、`build` 與實機項目待使用者在 Mac 執行。
- 使用者實測（2026-12-09）：Mac 上 `lint:css` 無錯誤、`test` 11 檔 145 項通過、`build` 成功（4 頁）。B1～B6、B8 符合（含 Mac Safari 筆刷慢慢畫出、hover 重播、減少動態、Tab 順序、Scroll Cue hover 圓框 1.5px 定案〔R4〕）；B7 `/dev/brush/` 正常（測試頁預設不是 Figma 位置，按「套用 Figma 數值」後正確）；B9 第一次在 `npm run preview` 主控台出現「無法換算時間：2s／.3s」→ 追加題 21 修正後通過（有 JS 時筆刷畫出、Scroll Cue 浮動、點擊捲到 About；停用 JS 時筆刷完整、連結版 SCROLL 跳到 About）〔R7〕。iPhone（Chrome，`npm run dev -- --host`）：C1 筆刷慢慢畫出〔R6〕、C2 往下捲 Hero 不變高、About 不跳，維持 `svh`〔R5〕、C4 Scroll Cue 離 Home 橫條很遠，`--scroll-cue-bottom` 不變〔R2〕。
- 未解決／需主 Agent 確認：iPhone 實測發現三個共用元件問題，使用者決定在 09 修、分開提交（2026-12-09，Q1）：C3 點 Scroll Cue 不捲動（`/dev/scroll/` 也是移動 1px 就 `stopped`；Mac Safari、Chrome 為 `arrived`；與工具列無關）〔R1，04 `smoothScroll`〕；D3 長按後 SCROLL 文字被選取、D4 快速點擊時箭頭、文字、圓框分開變色且太快變回〔R3，06 `ScrollCue`〕。1440 時大標 202px（Figma 210）屬預期。
- 追加題 22～24 實測（2026-12-09）：Mac 上 `lint:css` 無錯誤、`test` 11 檔 155 項（使用者 23:40 實跑）、`build` 成功。iPhone Safari、Chrome：`/dev/scroll/` 前往 5 來回 5 次皆 `arrived`（含低電量模式 3 次）、途中碰螢幕 `stopped`、首頁 Scroll Cue 捲到 About〔R1 通過〕；快速點擊三部分一起變色、一起變回；長按在 `npm run dev` 仍會選字（開發模式不自動補 `-webkit-user-select` 前綴），用建置版（`npm run preview -- --host`）重測不選字、不跳選單〔R3 通過〕。Mac Chrome、Safari：途中滾輪、方向鍵、拖捲軸皆 `stopped`，不碰時 `arrived`；hover 照舊；建置版主控台無錯誤。iPad（只用手指）：來回 3 次 `arrived`、途中碰螢幕 `stopped`。**未驗證**：iPad 接觸控板或滑鼠（使用者沒有裝置），移交 14+。提交：追加題 22（含 22-1）為 `0f780a6`；追加題 23、24 另一次提交。

## 整合驗收（主 Agent 依驗收 Agent 回報填寫）

- 日期：2026-12-09（QF `82153a8`，驗收 Agent：Opus）。說明：追加題 21～24 於合併前未經任務驗收，本次以任務驗收等級一併檢查。
- 指令結果：使用者在 QF 執行 `lint:css` 無錯誤、`test` 11 檔 157 項通過、`build` 成功（4 頁）；`npm run preview` 主控台無錯誤、筆刷畫出、Scroll Cue 浮動並捲到 About。驗收 Agent 以 node 跑 stylelint 0 錯誤、compiler-sfc 編譯無錯誤、模擬 docs-sync 一致。主 Agent 以內建瀏覽器補測建置版：1440×780、1440×1100、1199×800、1200×800 皆剛好一屏，上下比例 0.568（Figma 200：152）；812×375 Hero 長高至 638、比例 0.483（263：281）、副標未超出；1199／1200 筆刷寬度 5.569em／5.819em 切換；1200 時 F 字形左緣 65.0、眉標 P 65.1。
- 受影響的畫面：`HighlighterBrush`（`draw()` 改進度物件、曲線 brush；show／hide／setProgress 不變）、`SectionShell`（`'small'`＝svh，Contact 與測試頁不變）、`useMotion`（`toSeconds` 接受 ms／s、曲線 brush）、`smoothScroll`（中斷改為動作偵測＋有精細指標時隨速度放寬的位置比對，所有結束路徑皆移除監聽與 ticker）、`ScrollCue`（長按不選字、放開後停留）；使用處 Hero、首頁 Dock、`/dev/brush/`、`/dev/scroll/`、`/dev/scroll-cue/` 讀程式未見破壞，`/dev/scroll/`、`/dev/brush/` 使用者已實測。
- 重複實作：無。`matchMedia`、`registerPlugin` 只在 `useMotion.js`；`scrollTo` 只在 `smoothScroll.js`；`BASE_URL` 只在 `paths.js`、`main.js`；`IntersectionObserver` 無；`keydown` 只在 `smoothScroll.js`（09 首次出現，註解說明）；`pointerdown` 三處用途不同；`strokeDashoffset:` 無。
- 文件：盤點表（HeroSection、SectionShell props）與版本紀錄 0.0.19～0.0.24 已在 QF。驗收 Agent 指出工作單三處不一致（不修改的範圍列著 ScrollCue／smoothScroll、主 Agent 修改的 Token 與 `_reset.scss` 未同步、測試數量），已於整合驗收寫回時更正；建議 1（滑鼠點擊也停留）回到 Grill，決定為追加題 25（M-b）。兩處程式註解（`useMotion.js` 的 `duration()` 說明、`ScrollCue.vue` 的 `pressed` 說明）未同步，QF 只改 `.md`，列入待辦下次動到時修正。
