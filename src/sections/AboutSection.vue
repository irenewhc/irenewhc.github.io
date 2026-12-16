<!--
  AboutSection：首頁第二段「思維模型」（工作單 13）。

  主要責任：
  1. 以 SectionShell（id="about"）為外框，放眉標「01 // ABOUT & THINKING」、導言標題、大題號、三題「問題＋答案」，
     以及沒有 JS 時才顯示的連結版 Scroll Cue。三題資料來自 src/data/about.js；題目是 <h3> 內的一般文字（標籤＋題目），不是按鈕。
  2. 兩種版面（useMotion 的 aboutColumns 與 reducedMotion 條件改變時整個重建；版面由 CSS 的 about-columns mixin 決定，沒有 JS 也一樣）：
     - 兩欄（寬 ≥900）：左欄 .about-section__aside（眉標＋導言＋大題號）sticky、高 100dvh，大題號在底部，整塊一起黏、一起離開；
       右欄三題全部展開、跟著捲動，題與題之間 160px。
     - 一欄（<900）：三題依序往下，底部有 sticky 的大題號帶狀區（方格紙白底，格線與整頁對齊）。
     兩種版面共用同一套「閱讀區」規則：每一行（標籤、題目、小標各行、答案各行、結尾標籤）依中心在畫面的位置漸變
     （35–60% 全黑、上下漸變到 30%）；焦點題＝中心已高於畫面 60% 的最後一題（兩欄再加：題目 article 頂端已到停點 + 24px 以內也算，矮畫面才換得了題，工作單 19）；焦點題筆刷依題目頂端位置畫（60% → 35%）。
     沒有 JS 時所有文字 100%、沒有大題號、筆刷畫滿，每題結尾有連結版 Scroll Cue。
  3. 大題號：三個數字疊在同一格（overflow: hidden），換題時 GSAP 動 yPercent（往下換題舊的往上出、新的從下進，往回相反），
     途中又換題時直接接到最新那題。
  4. Scroll Cue 狀態（只送出，不處理畫面）：焦點在 Q3 為 { kind: 'next', to: 'projects' }；否則看焦點題題目頂端：
     已在畫面 60% 線以上 → 下一題的停點，還沒到 → 焦點題的停點（kind 'scroll'，to 為捲動位置 px）。
     停點：兩欄＝題目 article 頂端對準畫面頂端 --about-list-top（196px，追加 19）；一欄＝整題（標籤到結尾標籤）的中心對準畫面 47.5%。內容改變才發出 cue-change，由 HomePage 傳給 ScrollCueDock。
     cue 另帶 holdUntil（工作單 19 追加 1）：第三題的停點（四捨五入的 px），讓 ScrollCueDock 在停點之後再多捲 24px 才淡出 NEXT；
     開頁、切行、大小改變重算停點後都會重新判斷，holdUntil 改變也算內容改變而重新發出。
  5. 版面切換（兩欄 ↔ 一欄）回到同一題：目前段落是 About 時，重建後以 smoothScroll(..., { instant: true }) 直接跳到同一題的停點；
     視窗大小改變時 ScrollTrigger 的 refresh 會把捲動位置還原，所以再登記「下一次 refresh 後」再跳一次。第一次建立與只有減少動態改變時不跳。
  6. 同一種版面裡寬度改變（追加 16，R2）：更新時持續記下焦點題 article 頂端在畫面的位置（px）與當時的寬度；
     寬度改變（只看寬度，高度改變不處理）、版面種類沒變、目前段落是 About 時，進入「還原」：
     在下一個畫面、每次 SplitText 重切後、ScrollTrigger 每次 refresh 後，重算並以 smoothScroll(..., { instant: true }) 捲回，
     讓焦點題頂端回到記下的畫面位置。還原期間不更新記錄；約 600ms 沒有新的 resize、切行或 refresh，或使用者自己捲動
     （wheel、touchstart）時結束還原並恢復記錄。減少動態也照樣處理。
  限制：
  - 禁用 CSS 例外（工作單 13 批准）只有 E1 擴大：兩欄的 .about-section__aside 高度 100dvh（容器固定高度）；
    sticky 屬白名單「黏住的區塊」（左欄 aside、一欄的底部帶狀區），帶狀區的格線位置由 JS 寫入 --grid-paper-offset（白名單「整頁格線連續」）。
  - 一欄的帶狀區 z-index: var(--z-sticky)（Token 表指定給「About 大數字帶狀區」；帶狀區是 sticky，已定位）：
    題目裡有 position 的筆刷與 JS 寫入 opacity 的行，會依 DOM 順序畫在較早的帶狀區之上，所以帶狀區要提高圖層；兩欄的大題號不用 z-index。
  - 兩欄的樣式只用 about-columns mixin（不依賴 .has-js）；只有「大題號只在有 JS 時顯示」與「連結版 Scroll Cue 有 JS 時隱藏」寫成
    :global(.has-js …)，整串選擇器包在括號內（Vue 會丟掉括號後面的部分）。
  - 只在瀏覽器碰 DOM、GSAP、SplitText（useMotion 的 setup 與事件處理內）；外掛由 useMotion 註冊，本檔只 import。
  - 不自己寫瀏覽器捲動呼叫，一律用 smoothScroll。
  - 行的透明度由 JS 直接寫 style.opacity，CSS 不對這個屬性寫過渡。
  - 大題號與帶狀區是畫面裝飾（aria-hidden）（螢幕閱讀器念法延到網站完成後）。
-->
<template>
  <SectionShell id="about" class="about-section">
    <div class="about-section__stage">
      <div class="about-section__aside">
        <div class="about-section__side">
          <SectionEyebrow class="about-section__eyebrow" number="01" name="ABOUT & THINKING" />
          <h2 class="about-section__title">{{ aboutIntro[0] }}<br>{{ aboutIntro[1] }}</h2>
        </div>

        <div ref="bandEl" class="about-section__band grid-paper" aria-hidden="true">
          <div class="about-section__number">
            <div class="about-section__digits">
              <span
                v-for="(q, i) in aboutQuestions"
                :key="q.id"
                :ref="(el) => { digitEls[i] = el }"
                :class="['about-section__digit', { 'is-current': focus === i }]"
              >{{ pad(i + 1) }}</span>
            </div>
            <span class="about-section__total">/ {{ pad(aboutQuestions.length) }}</span>
          </div>
        </div>
      </div>

      <div class="about-section__list">
        <article
          v-for="(q, i) in aboutQuestions"
          :id="q.id"
          :key="q.id"
          :ref="(el) => { articleEls[i] = el }"
          :class="['about-section__item', { 'is-current': focus === i }]"
        >
          <h3 class="about-section__heading">
            <span class="about-section__label">{{ q.label }}</span>
            <span class="about-section__question">
              <HighlighterBrush
                :ref="(el) => { brushes[i] = el }"
                shape="about"
                class="about-section__brush"
              >{{ q.question }}</HighlighterBrush>
            </span>
          </h3>
          <div class="about-section__answer">
            <p class="about-section__lead">{{ q.lead }}</p>
            <p v-for="(paragraph, j) in q.answer" :key="j" class="about-section__text">{{ paragraph }}</p>
            <p class="about-section__tag">{{ q.tag }}</p>
          </div>
          <ScrollCue class="about-section__cue" :kind="cueLinks[i].kind" :href="cueLinks[i].href" />
        </article>
      </div>
    </div>
  </SectionShell>
</template>

<script setup>
import { ref } from 'vue'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import SectionShell from '@/components/SectionShell.vue'
import SectionEyebrow from '@/components/SectionEyebrow.vue'
import HighlighterBrush from '@/components/HighlighterBrush.vue'
import ScrollCue from '@/components/ScrollCue.vue'
import { aboutIntro, aboutQuestions } from '@/data/about.js'
import { useMotion, isMatched, duration, ease } from '@/composables/useMotion.js'
import { smoothScroll } from '@/composables/smoothScroll.js'
import { useActiveSectionStore } from '@/stores/activeSection.js'
import { gridOffset } from '@/utils/grid.js'
import { readingOpacity, readingFocus, brushReading, readingTarget, STOP_TOLERANCE } from '@/utils/aboutProgress.js'

const emit = defineEmits(['cue-change'])

// 停點：整題中心對準畫面高度的這個比例
const STOP_LINE = 0.475

// 沒有 JS 時每題結尾的連結版 Scroll Cue：Q1 → Q2、Q2 → Q3、Q3 → Projects
const cueLinks = [
  { kind: 'scroll', href: '#about-q2' },
  { kind: 'scroll', href: '#about-q3' },
  { kind: 'next', href: '#projects' },
]

const sectionStore = useActiveSectionStore()
const focus = ref(0) // 焦點題索引（0～2），依位置決定；開頁為 Q1

const bandEl = ref(null) // 大題號容器（一欄時是底部帶狀區，兩欄時在左欄底部）
// 以下為非響應式的元素收集（函式 ref 填入；只在瀏覽器的 setup 內讀）
const articleEls = []
const brushes = [] // HighlighterBrush 元件實例（setProgress、hide）
const digitEls = [] // 三個大題號數字

let listTop = 0 // 兩欄：停點位置（--about-list-top 的計算值 px），算停點時讀一次，更新時沿用；一欄為 0
let stops = [] // 三題的停點（整頁捲動位置 px）；每次建立、重切行、大小改變時重算
let lastCue = null // 最後一次發出的 Scroll Cue 狀態，內容沒改變不重複發出
let lastColumns = null // 上一次建立時是否為兩欄（null＝尚未建立過），用來判斷是否為版面切換

// 數字轉兩位數字串，例如 1 → '01'
function pad(n) {
  return String(n).padStart(2, '0')
}

// 建立 About 的全部動態；回傳清除函式。條件（aboutColumns、reducedMotion）改變時由 useMotion 拆除後重跑。
// 副作用：建立 SplitText、事件監聽，寫入行與題目的 style.opacity、一欄帶狀區的 --grid-paper-offset、
// 筆刷進度與大題號動畫，發出 cue-change，必要時以 smoothScroll 直接跳到同一題。
useMotion(['aboutColumns', 'reducedMotion'], ({ aboutColumns, reducedMotion }) => {
  const band = bandEl.value
  if (!band) return

  let alive = true // 清除後為 false，讓非同步的切行不再動作
  let frame = 0 // 更新排程（requestAnimationFrame id）
  let gridSize = 0 // 一欄：帶狀區格線大小與起點（大小改變時重讀）
  let gridOrigin = 0
  const splits = [] // 所有 SplitText 實例
  const touched = new Set() // 被寫過 style.opacity 的元素（清除時還原）
  const written = new WeakMap() // 元素 → 最後寫入的透明度字串（沒變就不重寫）
  const parts = aboutQuestions.map(() => []) // 每題的各段文字切出的行：[小標各行, 第 1 段各行, 第 2 段各行]
  const tagEls = articleEls.map((el) => el.querySelector('.about-section__tag'))
  const labelEls = articleEls.map((el) => el.querySelector('.about-section__label'))
  const questionEls = articleEls.map((el) => el.querySelector('.about-section__question'))

  // 寫入元素的透明度；null 表示還原。沒變就不寫。副作用：改 style.opacity
  function setOpacity(el, value) {
    const text = value === null ? '' : String(Math.round(value * 1000) / 1000)
    if (written.get(el) === text) return
    written.set(el, text)
    touched.add(el)
    el.style.opacity = text
  }

  // 第 i 題的「行」：小標各行 → 答案各段各行 → 結尾標籤（最後一行）。尚未切行時只有結尾標籤
  function linesOf(i) {
    return [...parts[i].flat(), tagEls[i]]
  }

  // ---- 大題號 ----

  // 初始大題號：目前這一題在原位，其他疊在下方（被格子的 overflow: hidden 裁掉）；autoAlpha 讓 GSAP 接管可見性
  function initDigits() {
    digitEls.forEach((el, i) => {
      gsap.set(el, { yPercent: i === focus.value ? 0 : 100, autoAlpha: 1 })
    })
  }

  // 換題的大題號動畫：往下換題舊的往上出（0 → −100）、新的從下進（100 → 0）；往回相反。
  // 途中又換題：先停掉所有進行中的動畫，上一個目標（from）從目前位置接著出去，其他數字直接收到畫面外，新的從方向那一側進來
  function swapDigit(from, to) {
    const dir = to > from ? 1 : -1
    const seconds = duration('slow')
    const easing = ease('standard')
    gsap.killTweensOf(digitEls)
    digitEls.forEach((el, i) => {
      if (i !== from && i !== to) gsap.set(el, { yPercent: 100 })
    })
    gsap.set(digitEls[to], { yPercent: 100 * dir })
    gsap.to(digitEls[to], { yPercent: 0, duration: seconds, ease: easing })
    gsap.to(digitEls[from], { yPercent: -100 * dir, duration: seconds, ease: easing })
  }

  // 改變焦點題：更新響應式狀態並換大題號。副作用：改 focus、動畫
  function setFocus(next) {
    if (next === focus.value) return
    const previous = focus.value
    focus.value = next
    swapDigit(previous, next)
  }

  // ---- 停點與 Scroll Cue ----

  // 重算三題的停點（捲動位置）。兩欄：題目 article 頂端對準畫面頂端 --about-list-top（讀元件變數的計算值，
  // 與 Q1 在 About 開頭、沒有 JS 時一致）；一欄：整題（標籤到結尾標籤）的中心對準畫面 47.5%（n1）。
  // 兩欄的 --about-list-top 順便存進 listTop，給 updateReading 判斷「已到停點」，不在每一格重讀計算樣式。副作用：只讀版面、改 listTop
  function computeStops() {
    const h = window.innerHeight
    listTop = aboutColumns ? parseFloat(getComputedStyle(articleEls[0]).getPropertyValue('--about-list-top')) || 0 : 0
    stops = articleEls.map((el) => {
      const rect = el.getBoundingClientRect()
      if (aboutColumns) return rect.top + window.scrollY - listTop
      return rect.top + window.scrollY + rect.height / 2 - STOP_LINE * h
    })
  }

  // 依焦點題與題目頂端位置算出 Scroll Cue 狀態（含第三題停點 holdUntil），內容改變才發出 cue-change。副作用：可能 emit
  function updateCue(titleTopRatio) {
    if (!stops.length) return
    const target = readingTarget(focus.value, titleTopRatio, aboutQuestions.length)
    const holdUntil = Math.round(stops[stops.length - 1]) // 最後一題的停點，交給 ScrollCueDock（工作單 19 追加 1）
    const next =
      target === 'next'
        ? { kind: 'next', to: 'projects', holdUntil }
        : { kind: 'scroll', to: Math.round(stops[target]), holdUntil }
    if (lastCue && lastCue.kind === next.kind && lastCue.to === next.to && lastCue.holdUntil === next.holdUntil) return
    lastCue = next
    emit('cue-change', next)
  }

  // ---- 閱讀區更新 ----

  // 讀取帶狀區的格線大小與起點（--grid-size、--grid-origin），供 gridOffset 使用
  function readGrid() {
    const style = getComputedStyle(band)
    gridSize = parseFloat(style.getPropertyValue('--grid-size')) || 0
    gridOrigin = parseFloat(style.getPropertyValue('--grid-origin')) || 0
  }

  // ---- 寬度改變時保持焦點題在畫面上的位置（追加 16，R2） ----

  const RESTORE_END_MS = 600 // 還原結束：這麼久沒有新的 resize、切行或 refresh
  let recordedWidth = window.innerWidth // 最後一次記錄時的視窗寬度
  let anchorIndex = 0 // 記錄的焦點題索引
  let anchorTop = 0 // 記錄的焦點題 article 頂端在畫面的位置（px）
  let restoring = false // 還原中：不更新記錄
  let restoreFrame = 0 // 下一個畫面還原的排程
  let restoreTimer = 0 // 還原結束的計時器
  let anchor = null // 這一次還原的目標：{ index, top }

  // 記錄焦點題與其 article 頂端的畫面位置（還原中不記，否則會記到被推走後的位置）。副作用：改記錄
  function recordAnchor(index, top) {
    if (restoring) return
    recordedWidth = window.innerWidth
    anchorIndex = index
    anchorTop = top
  }

  // 重新計時：RESTORE_END_MS 沒有新事件就結束還原
  function armRestoreEnd() {
    window.clearTimeout(restoreTimer)
    restoreTimer = window.setTimeout(endRestore, RESTORE_END_MS)
  }

  // 還原一次：重算停點，算出讓焦點題頂端回到記下位置的捲動位置，直接跳過去。副作用：捲動頁面
  function applyRestore() {
    restoreFrame = 0
    if (!restoring || !alive) return
    computeStops()
    const article = articleEls[anchor.index]
    smoothScroll(article.getBoundingClientRect().top + window.scrollY - anchor.top, { instant: true })
    armRestoreEnd()
  }

  // 排程下一個畫面還原
  function scheduleRestore() {
    if (!restoreFrame) restoreFrame = window.requestAnimationFrame(applyRestore)
  }

  // 停止還原並移除還原用的監聽與計時；resume 為 true 時恢復記錄（排程一次更新）。副作用：移除事件監聽
  function stopRestore(resume) {
    window.clearTimeout(restoreTimer)
    restoreTimer = 0
    window.cancelAnimationFrame(restoreFrame)
    restoreFrame = 0
    if (restoring) {
      restoring = false
      window.removeEventListener('wheel', endRestore)
      window.removeEventListener('touchstart', endRestore)
      ScrollTrigger.removeEventListener('refresh', applyRestore)
    }
    if (resume && alive) scheduleReading()
  }

  // 結束還原（計時到或使用者自己捲動）並恢復記錄
  function endRestore() {
    stopRestore(true)
  }

  // 開始（或延長）還原：目標＝記下的焦點題與畫面位置；使用者自己捲動、refresh、重切行都會接上
  function startRestore() {
    if (!restoring) {
      anchor = { index: anchorIndex, top: anchorTop }
      restoring = true
      window.addEventListener('wheel', endRestore, { passive: true })
      window.addEventListener('touchstart', endRestore, { passive: true })
      ScrollTrigger.addEventListener('refresh', applyRestore)
    }
    scheduleRestore()
    armRestoreEnd()
  }

  // 更新畫面（捲動與大小改變時合併到下一個畫面）：先讀所有位置、再寫入。
  // 每一行依中心位置算透明度（減少動態時不寫）、焦點題、筆刷依題目頂端位置（減少動態時只留焦點題）、
  // 一欄時帶狀區格線對齊整頁、Scroll Cue
  function updateReading() {
    frame = 0
    const h = window.innerHeight
    const articleRects = articleEls.map((el) => el.getBoundingClientRect())
    const centerRatios = articleRects.map((rect) => (rect.top + rect.height / 2) / h)
    // 兩欄才傳「是否已到停點」：矮畫面停好的題目中心可能還在 60% 線下方，否則換不了題（工作單 19）；一欄不傳
    const atStops = aboutColumns ? articleRects.map((rect) => rect.top <= listTop + STOP_TOLERANCE) : undefined
    const nextFocus = readingFocus(centerRatios, atStops)
    recordAnchor(nextFocus, articleRects[nextFocus].top)
    const topRatios = questionEls.map((el) => el.getBoundingClientRect().top / h)
    const rowEls = reducedMotion ? [] : aboutQuestions.flatMap((_, i) => [labelEls[i], questionEls[i], ...linesOf(i)])
    const rowRatios = rowEls.map((el) => {
      const rect = el.getBoundingClientRect()
      return (rect.top + rect.height / 2) / h
    })
    const bandTop = band.getBoundingClientRect().top + window.scrollY

    rowEls.forEach((el, k) => setOpacity(el, readingOpacity(rowRatios[k])))
    setFocus(nextFocus)
    aboutQuestions.forEach((_, i) => {
      if (reducedMotion && i !== nextFocus) {
        brushes[i]?.hide() // 減少動態時只留焦點題的筆刷
      } else {
        brushes[i]?.setProgress(brushReading(topRatios[i]))
      }
    })
    // 兩欄的大題號沒有格線背景，不寫
    if (!aboutColumns) band.style.setProperty('--grid-paper-offset', `${gridOffset(bandTop, gridSize, gridOrigin)}px`)
    updateCue(topRatios[nextFocus])
  }

  // 排程更新：同一個畫面內多次呼叫只更新一次
  function scheduleReading() {
    if (!frame) frame = window.requestAnimationFrame(updateReading)
  }

  // 視窗大小改變：重讀格線、重算停點、重新更新
  // 寬度有改變、版面種類沒變（種類改變走下方的「回到同一題」）、目前段落是 About 時，開始還原（追加 16）
  function onResize() {
    readGrid()
    computeStops()
    scheduleReading()
    if (restoring) startRestore()
    else if (
      window.innerWidth !== recordedWidth &&
      isMatched('aboutColumns') === aboutColumns &&
      sectionStore.current === 'about'
    ) {
      startRestore()
    }
  }

  // 切行後（含寬度改變重切）：重算停點並重新更新
  function onLinesChanged() {
    if (!alive) return
    computeStops()
    scheduleReading()
    if (restoring) scheduleRestore()
  }

  // ---- 建立 ----

  initDigits()
  computeStops()

  // 版面切換回到同一題：之前有版面、與現在不同、而且目前段落是 About 才跳；第一次建立與只有減少動態改變時不跳
  const rememberedFocus = focus.value
  const shouldJump = lastColumns !== null && lastColumns !== aboutColumns && sectionStore.current === 'about'
  lastColumns = aboutColumns

  // 視窗大小改變時 ScrollTrigger 會 refresh，refresh 會把捲動位置還原成改變前存下的值，蓋掉剛才的直接跳；
  // 所以除了立刻跳一次，再登記「下一次 refresh 完成後」重算停點並再跳一次（只跳一次）
  function onRefreshJump() {
    ScrollTrigger.removeEventListener('refresh', onRefreshJump)
    if (!alive) return
    computeStops()
    if (stops[rememberedFocus] !== undefined) smoothScroll(stops[rememberedFocus], { instant: true })
  }
  if (shouldJump) ScrollTrigger.addEventListener('refresh', onRefreshJump)

  readGrid()
  window.addEventListener('scroll', scheduleReading, { passive: true })
  window.addEventListener('resize', onResize)
  if (shouldJump && stops[rememberedFocus] !== undefined) smoothScroll(stops[rememberedFocus], { instant: true })
  updateReading()

  // 切行：等字體載入後（document.fonts.ready）才切，寬度改變由 autoSplit 重切；
  // 每次切好（onSplit）重新收集行。aria: 'auto' 保留螢幕閱讀器可讀的原文。清除時 revert
  document.fonts.ready.then(() => {
    if (!alive) return
    articleEls.forEach((article, i) => {
      const targets = [
        article.querySelector('.about-section__lead'),
        ...article.querySelectorAll('.about-section__text'),
      ]
      targets.forEach((el, k) => {
        splits.push(
          SplitText.create(el, {
            type: 'lines',
            aria: 'auto',
            autoSplit: true,
            onSplit: (self) => {
              parts[i][k] = self.lines
              onLinesChanged()
            },
          }),
        )
      })
    })
  })

  return () => {
    alive = false
    stopRestore(false)
    ScrollTrigger.removeEventListener('refresh', onRefreshJump)
    window.removeEventListener('scroll', scheduleReading)
    window.removeEventListener('resize', onResize)
    window.cancelAnimationFrame(frame)
    frame = 0
    splits.forEach((split) => split.revert())
    touched.forEach((el) => {
      el.style.opacity = ''
    })
    band.style.removeProperty('--grid-paper-offset')
    const digits = digitEls.filter(Boolean)
    gsap.killTweensOf(digits)
    gsap.set(digits, { clearProps: 'all' })
  }
})
</script>

<style scoped lang="scss">
// ---- 一欄（<900，沒有 JS 也一樣；兩欄在下方 about-columns 區塊覆蓋） ----
// 元件變數（不是 Token）：各段間距。不寫 background 簡寫
.about-section {
  --about-gap-label: 12px; // 標籤 → 題目
  --about-gap-lead: 12px; // 題目 → 小標
  --about-gap-answer: 12px; // 小標 → 答案
  --about-gap-tag: 40px; // 答案 → 結尾標籤
  --about-gap-item: 64px; // 題與題
  --about-list-top: 196px; // 兩欄：題目標籤離 About 頂端的距離（右欄上方留白；沒有 JS 跳到題目時也對齊這個位置）
}

// stage 是直向 flex：大題號帶狀區（DOM 在題目之前）以 order 排到題目之後；aside 不產生框（兩欄才變成黏住的一整塊）
.about-section__stage {
  display: flex;
  flex-direction: column;
}

.about-section__aside {
  display: contents;
}

// 眉標與導言標題：左右 --gutter，上方留 --section-top
.about-section__side {
  padding-inline: var(--gutter);
  padding-block-start: var(--section-top);
}

// 眉標不斷行（DESIGN〈眉標〉）：寬 900 左欄較窄時允許伸進欄間距；導言標題照常折行
.about-section__eyebrow {
  white-space: nowrap;
}

// 導言標題（DESIGN 字級表 Title）：眉標 → 標題 32
.about-section__title {
  margin-block-start: 32px;
  font-size: 2rem;
  font-weight: 700;
  line-height: 44px;
  color: var(--color-ink-950);
}

// 題目列表：導言 → Q1、題與題之間 64
.about-section__list {
  display: grid;
  order: 1;
  row-gap: var(--about-gap-item);
  margin-block-start: 64px;
  padding-inline: var(--gutter);
  padding-block-end: 64px;
}

// 題目（一般文字）：標籤在上、題目在下
.about-section__heading {
  display: grid;
  justify-items: start;
  row-gap: var(--about-gap-label);
  font: inherit;
}

// 每題 article：跳到錨點（連結版 Scroll Cue，沒有 JS 時）不被導覽列蓋住（追加 17）；兩欄改用 --about-list-top，與 Q1 在 About 開頭時同位置（追加 18）
.about-section__item {
  scroll-margin-block-start: var(--section-top);
}

// 題目標籤（Mono Bold 14／20）：目前這一題 purple-800、其他 purple-300
.about-section__label {
  font-family: var(--font-mono);
  font-size: 0.875rem;
  font-weight: 700;
  line-height: 20px;
  letter-spacing: var(--tracking-md);
  color: var(--color-purple-300);
}

.about-section__item.is-current .about-section__label {
  color: var(--color-purple-800);
}

// 題目文字（一欄 24／32 Bold）；筆刷包在裡面
.about-section__question {
  font-size: 1.5rem;
  font-weight: 700;
  line-height: calc(32 / 24);
  color: var(--color-ink-950);
}

// 筆刷位置（em，跟著題目字級）：一欄 24px 對照 Figma x −0.433em、y −0.35em、寬 10.33em
.about-section__brush {
  --brush-x: -0.433em;
  --brush-y: -0.35em;
  --brush-width: 10.33em;
}

// 答案區：Grid，讓段落與結尾標籤的外距不會合併
.about-section__answer {
  display: grid;
  justify-items: stretch;
}

// 小標（Lead，一欄 18／28 Bold）
.about-section__lead {
  margin-block-start: var(--about-gap-lead);
  font-size: 1.125rem;
  font-weight: 700;
  line-height: 28px;
  color: var(--color-ink-950);
}

// 答案（一欄 16／28）：兩段之間 16px
.about-section__text {
  margin-block-start: 1rem;
  font-size: 1rem;
  line-height: 28px;
  color: var(--color-purple-900);
}

.about-section__lead + .about-section__text {
  margin-block-start: var(--about-gap-answer);
}

// 結尾標籤（Mono Bold 12／16）：框 1px、內距用 em
.about-section__tag {
  display: inline-flex;
  justify-self: start;
  margin-block-start: var(--about-gap-tag);
  padding: 0.5em 1.1667em;
  border: 1px solid var(--color-ink-950);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 700;
  line-height: calc(16 / 12);
  color: var(--color-ink-950);
}

// 沒有 JS 時的連結版 Scroll Cue：每題結尾右側（ScrollCue 本身是 flex，靠右用 margin-inline-start: auto）
.about-section__cue {
  margin-block-start: 24px;
  margin-inline-start: auto;
}

// 有 JS 時隱藏連結版（由 ScrollCueDock 負責）；整串包在 :global() 內，加 .scroll-cue 提高權重
:global(.has-js .about-section__cue.scroll-cue) {
  display: none;
}

// 一欄的大題號帶狀區：沒有 JS 不顯示；有 JS 時黏在 About 內容底部（白名單「黏住的區塊」），
// 格線與整頁對齊的位置由 JS 寫入 --grid-paper-offset（白名單「整頁格線連續」）
.about-section__band {
  display: none;
  order: 2;
}

:global(.has-js .about-section__band) {
  --grid-paper-opacity: 0.5;

  display: block;
  position: sticky;
  inset-block-end: 0;
  z-index: var(--z-sticky); // 一欄：畫在題目之上（兩欄改回 auto）
  // 上緣 96px 由透明漸變到不透明（中間加一段讓開頭更柔和；40px 使用者覺得太短），文字滑進來時慢慢淡掉、不出現一條切線（14 M2）。
  // 上方內距 24 → 104，多出的空間只給漸層，數字貼著底部、位置不變。遮罩只看透明度，顏色不影響
  mask-image: linear-gradient(
    to bottom,
    transparent,
    color-mix(in srgb, var(--color-ink-950) 30%, transparent) 40px,
    var(--color-ink-950) 96px
  );
  padding-block: 104px 16px;
  padding-inline: var(--gutter);
}

// 大題號（一欄 Mono ExtraBold 80、行高 104px）：三個數字疊在同一格，格子裁切讓換題時上下滑動
.about-section__number {
  display: flex;
  align-items: baseline;
  column-gap: 6px;
}

.about-section__digits {
  display: grid;
  overflow: hidden;
}

.about-section__digit {
  grid-area: 1 / 1;
  font-family: var(--font-mono);
  font-size: 80px;
  font-weight: 800;
  line-height: 104px;
  letter-spacing: -0.04em;
  color: var(--color-ink-950);
  visibility: hidden; // 開頁前只顯示目前這一題；GSAP 接管後以 autoAlpha 控制

  &.is-current {
    visibility: visible;
  }
}

// 「/ 03」（一欄 Mono Medium 16）
.about-section__total {
  font-family: var(--font-mono);
  font-size: 1rem;
  font-weight: 500;
  color: var(--color-purple-800);
}

// ---- 兩欄（寬 ≥900，沒有 JS 也一樣） ----
@include about-columns {
  // 桌機間距：標籤 → 題目 10、題目 → 小標 32、小標 → 答案 20、答案 → 結尾標籤 68、題與題 160
  .about-section {
    --about-gap-label: 10px;
    --about-gap-lead: 32px;
    --about-gap-answer: 20px;
    --about-gap-tag: 68px;
    --about-gap-item: 160px;
  }

  // 兩欄 Grid，左 432fr、右 816fr
  .about-section__stage {
    display: grid;
    grid-template-columns: minmax(0, 432fr) minmax(0, 816fr);
    column-gap: 64px;
    padding-inline: var(--gutter);
  }

  // 左欄：眉標＋導言＋大題號是一整塊 aside，黏住頂端、高 100dvh（E1 擴大），上下分開，整塊一起黏、一起離開
  .about-section__aside {
    position: sticky;
    inset-block-start: 0;
    grid-area: 1 / 1;
    align-self: start;
    display: flex;
    flex-direction: column;
    block-size: 100dvh;
  }

  .about-section__side {
    padding-inline: 0;
  }

  // 導言標題（Title 48／60）：眉標 → 標題 40
  .about-section__title {
    margin-block-start: 40px;
    font-size: 3rem;
    line-height: 60px;
  }

  // 大題號推到 aside 底部（底部空白 110）；沒有格線背景、不用 z-index
  :global(.has-js .about-section__band) {
    position: static;
    z-index: auto;
    mask-image: none;
    margin-block-start: auto;
    padding-block: 0 110px;
    padding-inline: 0;
    background-color: transparent;
    background-image: none;
  }

  .about-section__number {
    column-gap: 10px;
  }

  .about-section__digit {
    font-size: 128px;
    line-height: 1;
  }

  .about-section__total {
    font-size: 1.5rem;
  }

  // 右欄：題目列表從上方 --about-list-top 開始，底部留白＝題與題的間距；跳到題目（沒有 JS）時也對齊同一位置
  .about-section__item {
    scroll-margin-block-start: var(--about-list-top);
  }

  .about-section__list {
    grid-area: 1 / 2;
    align-self: start;
    margin-block-start: 0;
    padding-inline: 0;
    padding-block: var(--about-list-top) var(--about-gap-item);
  }

  // 題目（Question XL，寬 900 時 48、1200 以上 60，中間依寬度線性；行高 1.2）
  .about-section__question {
    font-size: clamp(3rem, calc(3rem + (100vw - 900px) * 12 / 300), 3.75rem);
    line-height: 1.2;
  }

  // 筆刷：桌機 60px 對照 Figma x −0.433em、y +0.067em、寬 10.33em
  .about-section__brush {
    --brush-y: 0.067em;
  }

  // 小標（Lead 24／36）與答案（Body L 18／32，最寬 780px）
  .about-section__lead {
    font-size: 1.5rem;
    line-height: 36px;
  }

  .about-section__text {
    max-inline-size: 780px;
    font-size: 1.125rem;
    line-height: 32px;
  }
}
</style>
