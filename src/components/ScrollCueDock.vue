<!--
  ScrollCueDock：固定在畫面右下角的 Scroll Cue 外層（工作單 06）。

  主要責任：
  1. 全頁只放一個，固定在畫面右下（距右 --gutter、距底 --scroll-cue-bottom），只在 Hero、About 出現。
  2. 狀態由外部傳入（kind、to），原樣交給內部的 ScrollCue；About 怎麼改狀態由 13 接上。
  3. 往下捲到 Projects 頂端碰到本元件上緣時，以 autoAlpha 淡出（淡出完成後為 visibility: hidden，
     不能點、Tab 跳過、螢幕閱讀器不念）；往回捲淡入；載入時已捲過觸發點則直接隱藏。
  4. 沒有 JS（沒有 has-js）時不顯示。
  限制：
  - 禁用 CSS 例外 E1：根元素 position: fixed 與 z-index（跨過 Hero、About 停在畫面同一處）。
  - GSAP 與 document 只在 onMounted 之後（useMotion 的 setup）使用；ScrollTrigger 外掛由 useMotion 註冊，
    本檔只 import 取得，不另外註冊。
  - 減少動態時淡出的時間 Token 為 0，自然瞬間完成。
  - HTML 中應放在 Hero 之後、About 之前（Tab 順序 Hero → Scroll Cue → About）。
-->
<template>
  <div ref="rootEl" class="scroll-cue-dock">
    <ScrollCue :kind="kind" :to="to" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import ScrollCue from '@/components/ScrollCue.vue'
import { useMotion, duration, ease } from '@/composables/useMotion.js'

defineProps({
  // 種類：'scroll' 或 'next'，交給 ScrollCue
  kind: { type: String, default: 'scroll' },
  // 目的地：段落 id 或數字 px，交給 ScrollCue；預設 About
  to: { type: [String, Number], default: 'about' },
})

const rootEl = ref(null)

// 碰到 Projects 時淡出、往回捲淡入。找不到 Projects 段落時不建立。
// 回傳清除函式：拆除觸發與動畫，外層還原為顯示。副作用：建立 ScrollTrigger、改外層的 opacity／visibility
useMotion(['reducedMotion'], () => {
  const el = rootEl.value
  const projects = document.getElementById('projects')
  if (!el || !projects) return

  // 淡出（0）或淡入（1）；時間與曲線來自 Token
  function fadeTo(value) {
    gsap.to(el, {
      autoAlpha: value,
      duration: duration('scroll-cue-fade'),
      ease: ease('standard'),
      overwrite: true,
    })
  }

  const trigger = ScrollTrigger.create({
    trigger: projects,
    // Projects 頂端到達本元件上緣：頂端在畫面上的位置 ＝ 本元件上緣在畫面上的 px
    start: () => `top ${el.getBoundingClientRect().top}px`,
    end: 'max',
    invalidateOnRefresh: true,
    onEnter: () => fadeTo(0),
    onLeaveBack: () => fadeTo(1),
  })

  // 載入時已經捲過觸發點：直接隱藏
  if (trigger.scroll() >= trigger.start) gsap.set(el, { autoAlpha: 0 })

  return () => {
    trigger.kill()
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
