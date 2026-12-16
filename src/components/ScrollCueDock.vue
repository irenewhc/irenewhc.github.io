<!--
  ScrollCueDock：固定在畫面右下角的 Scroll Cue 外層（工作單 06）。

  主要責任：
  1. 全頁只放一個，固定在畫面右下（距右 --gutter、距底 --scroll-cue-bottom），只在 Hero、About 出現。
  2. 狀態由外部傳入（kind、to），原樣交給內部的 ScrollCue；About 怎麼改狀態由 13 接上。
  3. 往下捲到 Projects 頂端碰到本元件上緣時，以 autoAlpha 淡出（淡出完成後為 visibility: hidden，
     不能點、Tab 跳過、螢幕閱讀器不念）；往回捲淡入；載入時已捲過觸發點則直接隱藏。
     判斷方式（工作單 19 追加 1）：不再用 ScrollTrigger 事先算位置，改為捲動（passive）、視窗大小改變、
     整頁大小改變（ResizeObserver 觀察 html 元素）時，合併到下一個畫面當場量 #projects 與本元件的位置（先讀再寫）。
     淡出條件：Projects 頂端 ≤ 本元件上緣，而且捲動位置 > holdUntil（第三題停點，由 About 經 HomePage 傳入）＋ 24px；
     還沒收到 holdUntil（null）時只看前者。狀態改變才播動畫；第一次判斷（含 useMotion 重建後）排到下一個畫面、直接套用不播動畫；
     holdUntil 改變時重新判斷。
  4. 沒有 JS（沒有 has-js）時不顯示。
  限制：
  - 禁用 CSS 例外 E1：根元素 position: fixed 與 z-index（跨過 Hero、About 停在畫面同一處）。
  - GSAP 與 document、window 只在 onMounted 之後（useMotion 的 setup）使用；不使用 ScrollTrigger。
  - 減少動態時淡出的時間 Token 為 0，自然瞬間完成。
  - HTML 中應放在 Hero 之後、About 之前（Tab 順序 Hero → Scroll Cue → About）。
-->
<template>
  <div ref="rootEl" class="scroll-cue-dock">
    <ScrollCue :kind="kind" :to="to" />
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { gsap } from 'gsap'
import ScrollCue from '@/components/ScrollCue.vue'
import { useMotion, duration, ease } from '@/composables/useMotion.js'

const props = defineProps({
  // 種類：'scroll' 或 'next'，交給 ScrollCue
  kind: { type: String, default: 'scroll' },
  // 目的地：段落 id 或數字 px，交給 ScrollCue；預設 About
  to: { type: [String, Number], default: 'about' },
  // 第三題停點（整頁捲動位置 px）；捲動位置超過它再加 HOLD_MARGIN 才允許淡出。null＝還沒收到，只看 Projects 位置
  holdUntil: { type: Number, default: null },
})

// 停在第三題後，再往下捲超過這個距離（px）才淡出；避免停點附近來回跳動，也讓畫面夠高時 NEXT 停在第三題仍看得到
const HOLD_MARGIN = 24

const rootEl = ref(null)

// 目前這一輪 useMotion 的「排程重新判斷」函式；清除時設回 null。holdUntil 改變時由 watch 呼叫
let scheduleJudge = null

watch(
  () => props.holdUntil,
  () => scheduleJudge?.(),
)

// 碰到 Projects 時淡出、往回捲淡入。找不到 Projects 段落時不建立。
// 回傳清除函式：移除監聽、觀察、畫面排程與動畫，外層還原為顯示。副作用：註冊 scroll／resize／ResizeObserver、改外層的 opacity／visibility
useMotion(['reducedMotion'], () => {
  const el = rootEl.value
  const projects = document.getElementById('projects')
  if (!el || !projects) return

  let hidden = null // 目前是否淡出；null＝還沒判斷過（第一次直接套用）
  let frameId = 0

  // 淡出（0）或淡入（1）；時間與曲線來自 Token
  function fadeTo(value) {
    gsap.to(el, {
      autoAlpha: value,
      duration: duration('scroll-cue-fade'),
      ease: ease('standard'),
      overwrite: true,
    })
  }

  // 量一次並判斷：先讀位置、再寫入。狀態沒變不重播；第一次判斷用 gsap.set 不播動畫
  function judge() {
    frameId = 0
    const projectsTop = projects.getBoundingClientRect().top
    const dockTop = el.getBoundingClientRect().top // autoAlpha 隱藏後仍量得到
    const scrollY = window.scrollY
    const reached = projectsTop <= dockTop
    const pastHold = props.holdUntil === null || scrollY > props.holdUntil + HOLD_MARGIN
    const next = reached && pastHold
    if (next === hidden) return
    const first = hidden === null
    hidden = next
    if (first) gsap.set(el, { autoAlpha: next ? 0 : 1 })
    else fadeTo(next ? 0 : 1)
  }

  // 排程下一個畫面判斷；同一畫面內多次呼叫只判斷一次（rAF 合併）
  function schedule() {
    if (frameId) return
    frameId = requestAnimationFrame(judge)
  }

  scheduleJudge = schedule
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  const observer = new ResizeObserver(schedule)
  observer.observe(document.documentElement)
  // 第一次判斷排到下一個畫面（顯示之前）：直接打開 #段落、作品網址時，頁面在所有元件掛載後才跳到定位，
  // 這裡立刻量會量到跳之前的位置，按鈕會先出現再淡出
  schedule()

  return () => {
    scheduleJudge = null
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
    observer.disconnect()
    if (frameId) cancelAnimationFrame(frameId)
    frameId = 0
    gsap.killTweensOf(el)
    gsap.set(el, { clearProps: 'opacity,visibility' })
  }
})
</script>

<style scoped lang="scss">
// 禁用 CSS 例外 E1（固定在畫面右下，工作單 06）
.scroll-cue-dock {
  display: none; // 沒有 JS 不顯示；有 has-js 時見下方
  position: fixed;
  inset-block-end: var(--scroll-cue-bottom);
  inset-inline-end: var(--gutter);
  z-index: var(--z-scroll-cue);
}

// 整個選擇器包在 :global() 內，否則 Vue 會丟掉後半段
:global(.has-js .scroll-cue-dock) {
  display: block;
}
</style>
