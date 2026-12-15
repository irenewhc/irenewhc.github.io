<!--
  ProjectsSection：首頁第三段「作品長卷」（工作單 14；Figma 桌機 5:22、手機 79:958）。

  主要責任：
  1. 以 SectionShell（id="projects"）為外框，結構為 .projects-section__track › .projects-section__stage ›
     （眉標「02 // PROJECTS」、h2「每個專案，都從一個問題開始。」（900 以下在逗號後換行）、卡片列 ul、CarouselCounter）。
     卡片資料來自 src/data/projects.js，每張 li（slot）內放一張 ProjectCard。
  2. 兩種模式（CSS 與 JS 用同一個條件：有 JS（has-js）且 (any-pointer: fine)；useMotion 的 finePointer 與 CSS 的 fine-pointer mixin 一致）：
     - 釘住模式（有 JS 且有精細指標）：stage 黏住（禁用 CSS 例外 E1），頁面捲動推動卡片列橫移；
       track 高度＝stage 高＋（張數 − 1）× 每張距離 × 100dvh，全由 CSS 算（--projects-count、--projects-step 以自訂屬性傳入）。
       ScrollTrigger（不用 pin，避免插入額外元素影響跳轉位置）的 start＝stage 開始黏住、end＝黏住結束（函式值、invalidateOnRefresh），
       onUpdate 以 GSAP 寫卡片列 x（線性：進度 × 最後一張的位移，E3）、更新目前第幾張與進度；onUpdate 不保證在建立時呼叫，
       所以建立與每次 refresh 後主動套用一次。不自動對齊：停在哪裡就在哪裡，計數顯示最近的一張（使用者實測對齊會頓一下，14）。觸控板左右滑：stage 的 wheel（passive: false），|deltaX| > |deltaY| 且在釘住範圍內才攔，
       把水平距離換算成頁面捲動（卡片跟手 1:1），以 smoothScroll(…, { instant: true }) 寫入，夾在 start～end。
     - 點擊跳轉經過長卷（導覽列、NEXT、BACK TO TOP 等）：以 registerSkipRange 登記釘住範圍，smoothScroll 直接略過，
       卡片列維持原樣（held），長卷離開畫面後才換回捲動位置對應的樣子（I2）。
     - 滑動模式（其他；沒有 JS 時也是）：卡片列 overflow-x: auto＋scroll-snap（x mandatory）；每張 scroll-margin-inline-start
       以 CSS 算式設定停靠位置（E5，與 stopOffsets 同一個公式）；以程式捲動時（→、進度線）暫停 scroll-snap，完成後恢復
       （被新的一趟取代時不恢復，由新的那趟負責）。沒有 JS 時不顯示計數列、顯示 NEXT 連結。
  3. 停靠位置：第 1 張在左邊界、最後一張右邊留 25% 寬、中間平均分配；JS 端用 stopOffsets（卡片寬、間距、左邊界、可見寬都從實際元素量，
     不在 JS 重寫 CSS 的數字），CSS 端用 E5 算式，兩邊必須一致。
  4. 移到第 i 張 goTo(i)：釘住＝smoothScroll(start ＋ 進度 × 距離)；滑動＝smoothScroll(offsets[i], { container: 卡片列, axis: 'x' })；焦點不移。
     來源：→、點進度線、進度線方向鍵／Home／End、焦點在卡片時的左右方向鍵、Tab 選到卡片（只處理 :focus-visible，滑鼠點不處理）。
     鍵盤事件一律 preventDefault 與 stopPropagation（smoothScroll 開始後會在 document 監聽捲動按鍵，事件繼續往上傳會讓剛開始的捲動立刻停下）。
     → 連按以「最近一次要求的目的地」為基準，不會因為捲動途中 current 還沒更新而漏掉一下。
  5. 進場（useProjectsStore.entered）：有 JS 時卡片先隱藏；onMounted 算好散落後改為透明（Tab 選得到），卡片列上緣到達畫面 75% 時播一次——畫面內看得到的卡片依序從右側滑入
     並帶角度落定（動 slot，不動卡片本身的散落），畫面外的直接顯示，播完清掉 GSAP 寫入的樣式。
     從下方回來、開頁時已捲過觸發點、entered 已為 true、減少動態：直接顯示。
  6. 散落：結果存在 useProjectsStore（只在 onMounted 之後算，算好前不輸出任何亂數相關的值，預先產生的 HTML 與第一次 client render 相同）；
     以 CSS 變數交給 ProjectCard。
  限制：
  - 禁用 CSS 例外（工作單 14 批准）：E1（stage 的 sticky、固定高度、負的 inset-block-start）、E3（GSAP 寫入卡片列 x）、E5（scroll-margin-inline-start 算式）；
    E2 在 ProjectCard、E4 在 CarouselCounter。卡片的散落、hover 浮起（slot 的 position: relative＋z-index）屬既有白名單。
  - 釘住與矮螢幕漸變的樣式寫成 :global(.has-js …)（整串選擇器包在括號內，裡面不再巢狀），選擇器多串一個 class 讓權重蓋過 scoped 規則，不用 !important。
  - 最小高度（stage 在畫面太矮時的下限，量法見樣式註解）：900 以上 780px、以下 820px。
  - 只在瀏覽器碰 DOM、GSAP（useMotion 的 setup 與事件處理內）；外掛由 useMotion 註冊，本檔只 import。
  - 不自己寫瀏覽器捲動呼叫，一律用 smoothScroll；GSAP 動畫時間與曲線一律用 duration()、ease()。
  - 沒有 JS：不釘住、不散落，卡片一列可左右捲；不顯示計數列，顯示 NEXT 連結（#career）。
  - 不做（上線後補，見待辦）：滑鼠按住卡片拖曳、拖進度線紅點、模式切換後回到同一張。
-->
<template>
  <SectionShell id="projects" class="projects-section" :style="rootStyle">
    <div ref="trackEl" class="projects-section__track">
      <div ref="stageEl" class="projects-section__stage">
        <div class="projects-section__head">
          <SectionEyebrow number="02" name="PROJECTS" />
          <h2 class="projects-section__title">每個專案，<br class="projects-section__break">都從一個問題開始。</h2>
        </div>

        <ul ref="listEl" :class="['projects-section__list', { 'is-seeking': seeking }]">
          <li
            v-for="(project, i) in projects"
            :key="project.id"
            :ref="(el) => { slotEls[i] = el }"
            :class="['projects-section__slot', { 'is-ready': ready }]"
            :style="{ '--slot-index': i }"
            @focusin="onSlotFocusIn(i, $event)"
            @keydown="onSlotKeydown"
          >
            <ProjectCard :project="project" :index="i" :scatter="store.layout[i] ?? null" />
          </li>
        </ul>

        <CarouselCounter
          class="projects-section__counter"
          :count="projects.length"
          :index="store.current"
          :progress="progress"
          @seek="goTo"
          @advance="onAdvance"
        />
      </div>
    </div>
  </SectionShell>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import SectionShell from '@/components/SectionShell.vue'
import SectionEyebrow from '@/components/SectionEyebrow.vue'
import ProjectCard from '@/components/ProjectCard.vue'
import CarouselCounter from '@/components/CarouselCounter.vue'
import { projects } from '@/data/projects.js'
import { useProjectsStore } from '@/stores/projects.js'
import { useMotion, duration, ease } from '@/composables/useMotion.js'
import { smoothScroll, registerSkipRange } from '@/composables/smoothScroll.js'
import { stopOffsets, nearestIndex, progressToIndex, indexToProgress, canReleaseHold } from '@/utils/projectsTrack.js'

// 進場：卡片列上緣到達畫面的這個比例（由上往下 75%）時播一次
const ENTER_LINE = 0.75
// 進場：卡片從右側滑入的起點（畫面寬的比例）與落定前的角度（度）
const ENTER_SHIFT_RATIO = 0.3
const ENTER_ROTATION = 8
// 觸控板左右滑：wheel 的 deltaMode 為「行」時，一行換算成幾 px
const WHEEL_LINE_PX = 16

const count = projects.length
const store = useProjectsStore()

// 段落根元素的行內樣式：張數（CSS 算 track 高度、停靠位置用）
const rootStyle = { '--projects-count': count }

const trackEl = ref(null)
const stageEl = ref(null)
const listEl = ref(null)
const slotEls = [] // 每張 li（函式 ref 依索引收集）
const progress = ref(0) // 進度 0～1（計數列的紅線比例）
const seeking = ref(false) // 滑動模式以程式捲動中：暫停 scroll-snap
const ready = computed(() => store.layout.length > 0) // 散落已算好（為 true 時卡片才顯示）

let seek = null // 目前模式的「移到第幾張」；沒有（尚未建立、沒有 JS）時為 null
let pending = null // 最近一次要求的目的地（0 起算），到達或被訪客停下後清除；→ 連按以它為基準

// 移到第 i 張（超出範圍時夾住）；沒有 JS（seek 為 null）時什麼都不做
function goTo(i) {
  seek?.(i)
}

// →：以「最近一次要求的目的地」（沒有時用目前第幾張）的下一張為目的地
function onAdvance() {
  goTo((pending ?? store.current) + 1)
}

// Tab 選到卡片：只處理 :focus-visible（滑鼠點不處理），移到該張；焦點不移
function onSlotFocusIn(i, event) {
  if (event.target.matches?.(':focus-visible')) goTo(i)
}

// 焦點在卡片時的左右方向鍵：相對目前位置移一張；preventDefault 與 stopPropagation（原因見檔頭第 4 點）
function onSlotKeydown(event) {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
  event.preventDefault()
  event.stopPropagation()
  goTo((pending ?? store.current) + (event.key === 'ArrowRight' ? 1 : -1))
}

// 散落要在 onMounted 之後才算（亂數）。必須比 useMotion 的 onMounted 早登記，讓 setup 執行時散落已存在
onMounted(() => {
  store.ensureLayout(count)
})

// 建立長卷的全部動態；條件（finePointer、reducedMotion）改變時由 useMotion 拆除、還原後重跑。
// 回傳清除函式：停止進場動畫、移除事件、清掉 GSAP 寫入的樣式。副作用：建立 ScrollTrigger、寫卡片列 x、加事件監聽
useMotion(['finePointer', 'reducedMotion'], ({ finePointer, reducedMotion }) => {
  const track = trackEl.value
  const stage = stageEl.value
  const list = listEl.value
  const slots = slotEls.filter(Boolean)
  if (!track || !stage || !list || slots.length === 0) return

  const cleanups = []
  let offsets = [] // 每張停靠時卡片列要移動的 px（stopOffsets）
  let lastOffset = 0 // 最後一張的位移
  let st = null // 釘住模式的 ScrollTrigger
  let enterTween = null // 進場動畫（在捲動事件裡才建立，不在 useMotion 重建時自動還原的範圍內，要自己停）

  // 從實際元素量卡片寬、間距、左邊界與可見寬，算出停靠位置（不在 JS 重寫 CSS 的數字）
  function measure() {
    const style = getComputedStyle(list)
    offsets = stopOffsets({
      count,
      cardWidth: slots[0].offsetWidth, // offsetWidth 不受 transform 影響
      gap: parseFloat(style.columnGap) || 0,
      gutter: parseFloat(style.paddingInlineStart) || 0,
      viewport: list.clientWidth,
    })
    lastOffset = offsets[offsets.length - 1] ?? 0
  }

  // ── 進場 ──
  // track 頂端的整頁位置（不受黏住影響）
  const trackTop = () => track.getBoundingClientRect().top + window.scrollY
  // 卡片列上緣到達畫面 ENTER_LINE 時的捲動位置（卡片列與 stage 同動，所以用兩者的差，黏住與否都一樣）
  const enterAt = () =>
    trackTop() + (list.getBoundingClientRect().top - stage.getBoundingClientRect().top) - window.innerHeight * ENTER_LINE

  // 播進場：畫面內看得到的卡片依序從右側滑入並帶角度落定；畫面外的直接顯示。播完清掉 GSAP 寫入的樣式
  function playEnter() {
    store.markEntered()
    const visible = []
    const rest = []
    for (const slot of slots) {
      const rect = slot.getBoundingClientRect()
      ;(rect.right > 0 && rect.left < window.innerWidth ? visible : rest).push(slot)
    }
    gsap.set(rest, { clearProps: 'opacity' })
    if (visible.length === 0) return
    enterTween = gsap.fromTo(
      visible,
      { x: window.innerWidth * ENTER_SHIFT_RATIO, rotation: ENTER_ROTATION, opacity: 0 },
      {
        x: 0,
        rotation: 0,
        opacity: 1,
        duration: duration('card-enter'),
        stagger: duration('card-stagger'),
        ease: ease('standard'),
        onComplete: () => gsap.set(visible, { clearProps: 'transform,opacity' }),
      },
    )
  }

  if (reducedMotion || store.entered || window.scrollY >= enterAt()) {
    // 不播：減少動態、已經播過、開頁時已捲過觸發點（含從下方回來）→ 直接顯示
    store.markEntered()
  } else {
    // 先全部透明，由 playEnter 帶入。只用 opacity、不用 visibility: hidden：進場前 Tab 也要選得到卡片（選到時捲過去並進場）
    gsap.set(slots, { opacity: 0 })
    ScrollTrigger.create({ trigger: track, start: enterAt, once: true, invalidateOnRefresh: true, onEnter: playEnter })
  }

  // ── 釘住模式 ──
  if (finePointer) {
    // stage 黏住時的 inset-block-start（CSS：min(0px, 100dvh − 最小高)；stage 高＝max(100dvh, 最小高)，所以等於 min(0, 畫面高 − stage 高)）
    const stickyTop = () => Math.min(0, window.innerHeight - stage.offsetHeight)
    // start＝stage 開始黏住的捲動位置；距離＝track 高 − stage 高（end 與 start 的距離）
    const startPos = () => trackTop() - stickyTop()
    const distance = () => Math.max(1, track.offsetHeight - stage.offsetHeight)

    // 維持中的進度：平滑捲動略過長卷時（I2）卡片列停在這個進度；null 表示照捲動位置
    let held = null
    let skipping = false // 略過長卷的那一趟還在進行：期間不結束維持（起點本來就看不到長卷，太早結束會先看到最後一張再跳成第 1 張）

    // 釘住範圍與長卷完全離開畫面的位置（頁面捲動位置）；smoothScroll 判斷略過、canReleaseHold 判斷結束維持都用它
    const skipBounds = () => ({
      start: st.start,
      end: st.end,
      clearAbove: trackTop() - window.innerHeight,
      clearBelow: st.end + window.innerHeight,
    })

    // 依進度寫卡片列 x（E3）、目前第幾張與進度；維持中時一律用維持的進度
    function showProgress(scrolled) {
      const p = held ?? scrolled
      progress.value = p
      gsap.set(list, { x: -p * lastOffset })
      store.setCurrent(progressToIndex(p, count))
    }

    st = ScrollTrigger.create({
      trigger: track,
      start: startPos,
      end: () => startPos() + distance(),
      invalidateOnRefresh: true,
      onUpdate: (self) => showProgress(self.progress),
      onRefresh: (self) => {
        measure()
        showProgress(self.progress)
      },
    })
    measure()
    showProgress(st.progress)

    // 結束維持，卡片列回到捲動位置對應的樣子。副作用：移除捲動監聽
    function releaseHold() {
      if (held === null) return
      held = null
      window.removeEventListener('scroll', checkHold)
      showProgress(st.progress)
    }

    // 維持中、略過的那一趟已結束：整個長卷離開畫面（看不到卡片跳動），或訪客自己捲回釘住範圍內時，結束維持
    function checkHold() {
      if (!skipping && canReleaseHold(window.scrollY, skipBounds())) releaseHold()
    }

    // 平滑捲動要略過長卷：維持卡片列。從下方看不到長卷的地方往上時，先換成第 1 張（到達或經過時就是開頭的樣子）；
    // 其他情況維持目前那一張。副作用：登記捲動監聽
    function holdForSkip({ direction, from }) {
      skipping = true
      held = direction === 'up' && from >= skipBounds().clearBelow - 1 ? 0 : (held ?? st.progress)
      showProgress(st.progress)
      window.addEventListener('scroll', checkHold, { passive: true })
    }
    // 略過的那一趟結束（到達、被打斷、被取代）：檢查能不能結束維持
    function onSkipEnd() {
      skipping = false
      checkHold()
    }
    cleanups.push(registerSkipRange({ getRange: skipBounds, onSkip: holdForSkip, onEnd: onSkipEnd }))
    cleanups.push(() => {
      held = null // 略過途中拆除時，那一趟之後才呼叫的 onSkipEnd 不再寫入畫面
      window.removeEventListener('scroll', checkHold)
    })

    // 移到第 i 張：平滑捲到該張對應的頁面位置
    seek = (i) => {
      const index = Math.min(count - 1, Math.max(0, i))
      pending = index
      releaseHold()
      const target = Math.round(st.start + indexToProgress(index, count) * (st.end - st.start))
      // 被取代時也清除：取代它的可能是導覽列或 NEXT，不是換卡片；換到別張時 pending 早已是新的值，不會誤清
      smoothScroll(target).then(() => {
        if (pending === index) pending = null
      })
    }

    // 觸控板左右滑：在釘住範圍內攔下，把水平距離換算成頁面捲動（卡片跟手 1:1），夾在 start～end
    const onWheel = (event) => {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY) || lastOffset <= 0) return
      const y = window.scrollY
      if (y < st.start - 1 || y > st.end + 1) return
      event.preventDefault()
      pending = null
      const unit = event.deltaMode === 1 ? WHEEL_LINE_PX : event.deltaMode === 2 ? list.clientWidth : 1
      const pageDelta = event.deltaX * unit * ((st.end - st.start) / lastOffset)
      smoothScroll(Math.min(st.end, Math.max(st.start, y + pageDelta)), { instant: true })
    }
    stage.addEventListener('wheel', onWheel, { passive: false })
    cleanups.push(() => stage.removeEventListener('wheel', onWheel))
  } else {
    // ── 滑動模式 ──
    // 依卡片列的橫向捲動位置更新進度與目前第幾張
    const onScroll = () => {
      const x = list.scrollLeft
      progress.value = lastOffset > 0 ? Math.min(1, Math.max(0, x / lastOffset)) : 0
      store.setCurrent(nearestIndex(x, offsets))
    }
    const onRefresh = () => {
      measure()
      onScroll()
    }
    list.addEventListener('scroll', onScroll, { passive: true })
    ScrollTrigger.addEventListener('refresh', onRefresh)
    cleanups.push(() => {
      list.removeEventListener('scroll', onScroll)
      ScrollTrigger.removeEventListener('refresh', onRefresh)
    })
    measure()
    onScroll()

    // 移到第 i 張：暫停 scroll-snap（seeking），平滑捲動卡片列，完成（或被訪客停下）後恢復；被新的一趟取代時不恢復，由新的那趟負責
    seek = (i) => {
      const index = Math.min(count - 1, Math.max(0, i))
      pending = index
      seeking.value = true
      smoothScroll(offsets[index], { container: list, axis: 'x' }).then((result) => {
        if (result === 'replaced') return
        seeking.value = false
        if (pending === index) pending = null
      })
    }
  }

  return () => {
    seek = null
    pending = null
    cleanups.forEach((fn) => fn())
    enterTween?.kill()
    enterTween = null
    seeking.value = false
    gsap.set(list, { clearProps: 'transform' })
    gsap.set(slots, { clearProps: 'transform,opacity' })
  }
})
</script>

<style scoped lang="scss">
// ── 元件變數（不是 Token；說明見 DESIGN 的作品長卷）──
// --project-card-width 卡片寬、--projects-gap 卡片間距、--projects-step 釘住時每張的捲動距離（畫面高的倍數）、
// --projects-min-height 釘住時 stage 的最小高度、--projects-scatter-step／--projects-scatter-jitter 散落的錯落與微調、
// --project-tape-lift 膠帶往上凸出的距離、--projects-list-extra／--projects-list-extra-end 卡片列上下為傾斜與膠帶預留的內距。
// 最小高度的量法（900 以上由主 Agent 在內建瀏覽器 1440×780 實測卡片高 338；卡片為問句 2 行、說明 3 行、標籤 1 行）：
// 900 以上（矮螢幕最緊湊時）＝ 標題下緣 228 ＋ 44（最糟時膠帶離標題約 12）＋ 錯落 52 ＋ jitter 8 ＋ 卡片 338 ＋ 最大傾斜的四角約 18 ＋ 間距 8 ＋ 計數列 28 ＋ 10 ＋ NEXT 16 ＋ 距底 30 ＝ 780。
// 900 以下（問句 3 行、標籤 2 行的最壞情況）＝ 108 ＋ 28 ＋ 8 ＋ 標題 2 行 88 ＋ 卡片列上內距 24 ＋ 卡片約 407 ＋ 下內距 12 ＋ 12 ＋ 54 ＋ 30 ≈ 771，留餘裕 → 820。
.projects-section {
  --project-card-width: min(260px, 72vw);
  --projects-gap: 24px;
  --projects-step: 0.8;
  --projects-min-height: 820px;
  --projects-scatter-step: 12px;
  --projects-scatter-jitter: 0px;
  --project-tape-lift: 17.5px;
  --projects-list-extra: calc(var(--project-tape-lift) + var(--project-card-width) * 0.04);
  --projects-list-extra-end: calc(var(--project-card-width) * 0.04);

  @include mq(nav) {
    --project-card-width: 500px;
    --projects-gap: 56px;
    --projects-min-height: 780px;
    --projects-scatter-step: 45px;
    --projects-scatter-jitter: 10px;
    --project-card-foot-gap: 47px;
    --project-card-pad-bottom: 44px;
  }
}

// stage：左右不留邊（卡片列要延伸到畫面右緣），眉標與標題的邊界在 .projects-section__head；
// 上方 --section-top、下方 96（滑動模式段落底部）。container-type 讓卡片列的算式能以 stage 的寬度（cqw）為準
.projects-section__stage {
  container-type: inline-size;
  padding-block: var(--section-top) 96px;
}

.projects-section__head {
  padding-inline: var(--gutter);
}

// 標題（Title）：眉標下緣 → 標題上緣 手機 8px、桌機 28px；900 以下在逗號後換行（.projects-section__break）
.projects-section__title {
  margin-block-start: 8px;
  font-size: 2rem;
  font-weight: 700;
  line-height: 44px;
  color: var(--color-ink-950);

  @include mq(nav) {
    margin-block-start: 28px;
    font-size: 3rem;
    line-height: 60px;
  }
}

.projects-section__break {
  @include mq(nav) {
    display: none;
  }
}

// 卡片列（滑動模式）：橫向捲動、scroll-snap、隱藏捲軸見下方 :global（有 JS 時）。
// 左邊界 --gutter；右端 padding 讓最後一張可以停到定位（lastLeft）；上下留足夠 padding，不裁到傾斜、膠帶與錯位。
// --projects-last-left＝最後一張停靠時的左緣（與 stopOffsets 同一個公式）；--projects-shift＝每張比前一張多靠左的距離（E5 的算式）
.projects-section__list {
  --projects-last-left: max(var(--gutter), calc(75cqw - var(--project-card-width)));
  --projects-shift: calc((var(--projects-last-left) - var(--gutter)) / max(var(--projects-count) - 1, 1));

  display: flex;
  align-items: stretch;
  gap: var(--projects-gap);
  padding-block:
    calc(var(--projects-scatter-step) + var(--projects-scatter-jitter) + var(--projects-list-extra))
    calc(var(--projects-scatter-step) + var(--projects-scatter-jitter) + var(--projects-list-extra-end));
  padding-inline: var(--gutter) calc(100cqw - var(--project-card-width) - var(--projects-last-left));
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
}

// 以程式捲動時暫停 scroll-snap（要放在 scroll-snap-type 之後，權重相同、後者生效）
.projects-section__list.is-seeking {
  scroll-snap-type: none;
}

// 每一張：卡片寬由 ProjectCard 決定；停靠位置用禁用 CSS 例外 E5 的算式（第 i 張停在 --gutter ＋ i × --projects-shift）。
// Grid 讓卡片自然拉滿 slot 的高度（同一列等高）
.projects-section__slot {
  display: grid;
  flex: none;
  scroll-snap-align: start;
  scroll-margin-inline-start: calc(var(--gutter) + var(--slot-index) * var(--projects-shift));
}

// hover 與聚焦的卡片浮到最上（白名單「卡片 hover 浮起」）。聚焦不依賴 hover 條件
.projects-section__slot:has(:focus-visible) {
  position: relative;
  z-index: var(--z-card-hover);
}

@include hover {
  .projects-section__slot:hover {
    position: relative;
    z-index: var(--z-card-hover);
  }
}

// 計數列與上方卡片列的距離 36（手機 Figma；滑動模式）
.projects-section__counter {
  margin-block-start: 36px;
}

// 有 JS：隱藏捲軸（沒有 JS 時保留）；卡片先隱藏，散落算好後（is-ready）才顯示，由進場動畫帶入。
// 整串選擇器包在 :global() 內，否則 Vue 會丟掉後半段
:global(.has-js .projects-section__list) {
  scrollbar-width: none;
}

:global(.has-js .projects-section__slot) {
  visibility: hidden;
}

:global(.has-js .projects-section__slot.is-ready) {
  visibility: visible;
}

// ── 釘住模式（有 JS 且有精細指標）──
// :global 樣式沒有 scoped 屬性，選擇器多串 .section-shell（或 .projects-section）讓權重高過上方 scoped 規則，不用 !important。
@include fine-pointer {
  // 變數：stage 高＝max(100dvh, 最小高)；卡片列上方為標題留 14（傾斜與膠帶在 overflow: visible 下不會被裁）、下方不另留
  :global(.has-js .section-shell.projects-section) {
    --projects-stage-height: max(100dvh, var(--projects-min-height));
    --projects-list-extra: 14px;
    --projects-list-extra-end: 0px;
  }

  // track 高＝stage 高＋（張數 − 1）× 每張距離 × 100dvh（全部用 CSS 算）
  :global(.has-js .projects-section .projects-section__track) {
    block-size: calc(var(--projects-stage-height) + (var(--projects-count) - 1) * var(--projects-step) * 100dvh);
  }

  // 禁用 CSS 例外 E1：stage 黏住、固定高度、畫面太矮時負的 inset-block-start（stage 比畫面高時，上方標題先移出、底部計數列一直看得到）
  :global(.has-js .projects-section .projects-section__stage) {
    position: sticky;
    inset-block-start: min(0px, calc(100dvh - var(--projects-min-height)));
    display: flex;
    flex-direction: column;
    block-size: var(--projects-stage-height);
    padding-block-end: 30px;
  }

  // 卡片列不再捲動：橫移由 GSAP 寫 x（E3）；overflow 改為可見，傾斜、膠帶與錯位不被裁
  :global(.has-js .projects-section .projects-section__list) {
    overflow-x: visible;
    scroll-snap-type: none;
  }

  // 計數列貼在 stage 底部（距畫面底 30 由 stage 的內距給），與上方至少 12
  :global(.has-js .projects-section .projects-section__counter) {
    margin-block-start: auto;
    padding-block-start: 12px;
  }

  // 900 以上的釘住模式：矮螢幕漸變（畫面高 900 → 780 收緊）。各值以 clamp(矮值, 矮值 + (畫面高 − 780px) × 斜率, 高值)：
  // 問句字級 1.625 → 2rem（26 → 32）、行高 36 → 44；卡片上內距 28 → 48、下內距 16 → 44、標籤列與說明的距離 16 → 47；錯落（單級）26 → 45（總高 52 → 90）、jitter 4 → 10；膠帶凸出 10 → 17.5
  @include mq(nav) {
    :global(.has-js .section-shell.projects-section) {
      --project-card-question-size: clamp(
        1.625rem,
        calc(1.625rem + (100dvh - 780px) * 0.05),
        2rem
      );
      --project-card-question-line: clamp(
        36px,
        calc(36px + (100dvh - 780px) * 0.0667),
        44px
      );
      --project-card-pad-top: clamp(28px, calc(28px + (100dvh - 780px) / 6), 48px);
      --project-card-pad-bottom: clamp(16px, max(16px + (100dvh - 780px) * 0.15, 44px + (100dvh - 900px) * 0.65), 44px);
      --project-card-foot-gap: clamp(16px, max(16px + (100dvh - 780px) * 0.15, 47px + (100dvh - 900px) * 0.8), 47px);
      --projects-scatter-step: clamp(26px, max(26px + (100dvh - 780px) * 0.1167, 45px + (100dvh - 900px) * 0.365), 45px);

      // 標題到卡片：擠壓版 44（使用者要求加大），880 → 900 之間回到完整版的 14；
      // 下面的卡片內距與錯落在 880 以前只放寬一點，把空間留給這裡，880 → 900 之間再回到完整版
      --projects-list-extra: clamp(14px, calc(48px - (100dvh - 880px) * 1.7), 44px);
      --projects-scatter-jitter: clamp(4px, calc(4px + (100dvh - 780px) * 0.05), 10px);
      --project-tape-lift: clamp(10px, calc(10px + (100dvh - 780px) * 0.0625), 17.5px);
    }
  }
}
</style>
