<!--
  HeroSection：首頁第一段（工作單 09）。

  主要責任：
  1. 以 SectionShell（full-screen="small"，至少 100svh）為外框，內容區塊（眉標、h1 大標、副標）放在 Grid 的第 2 列，
     上下空白依 Figma 比例分配（上方至少 --section-top）；內容區塊帶 data-nav-marker，供段落偵測量測導覽列切換點。
  2. h1 以螢幕閱讀器專用文字給出「名字｜職能」，畫面上的大標 QUESTION FIRST. 包在 HighlighterBrush（slash 筆刷）內；
     眉標的「0⇒1」以內嵌箭頭 SVG 呈現（字體沒有 ⇒ 字形），並以 sr-only「到」補讀。
  3. 進站動畫：onMounted 後延遲 duration('brush-delay') 秒呼叫筆刷 draw()；hover 大標方框時（只在 hover 裝置）重播。
  4. 沒有 JS 時，右下角顯示連結版 ScrollCue（href="#about"）；有 JS 時由 HomePage 的 ScrollCueDock 負責，這個備用版隱藏。
  限制：
  - 大標的負 em margin 是白名單例外（大標左緣對齊：以 Q 對齊左邊界，Q 左側留白 0.052em，Hero 與 Contact 同值），只限 .hero-section__title。
  - GSAP、window、document 只在 onMounted 之後（事件處理）使用，vite-ssg 建置時不碰瀏覽器。
  - 外框的 background 不能寫簡寫（會蓋掉格線）；版面樣式寫在 .hero-section（Vue 會把 class 與 scope 屬性帶到 SectionShell 根 section）。
-->
<template>
  <SectionShell id="hero" full-screen="small" class="hero-section">
    <div class="hero-section__content" data-nav-marker>
      <p class="hero-section__eyebrow">
        PORTFOLIO 2026<span class="hero-section__dash"> — </span><br class="hero-section__break">0<svg
          class="hero-section__arrow"
          viewBox="0 0 15 9"
          fill="currentColor"
          aria-hidden="true"
          focusable="false"
        ><path d="M9.436 8.26L10.668 6.65H0V5.04H12.446L11.494 5.6C11.8393 5.14267 12.11 4.79733 12.306 4.564C12.502 4.33067 12.6233 4.19533 12.67 4.158C12.614 4.11133 12.488 3.96667 12.292 3.724C12.096 3.48133 11.816 3.11733 11.452 2.632L12.432 3.22H0V1.61H10.668L9.436 0H11.494L14.644 4.13L11.48 8.26H9.436Z" /></svg><span class="sr-only">到</span>1 × PRODUCT THINKING
      </p>
      <h1 class="hero-section__title">
        <span class="sr-only">Irene Cheng｜系統分析 × 使用者體驗設計</span>
        <HighlighterBrush ref="brush" shape="slash" class="hero-section__brush" @mouseenter="onTitleEnter">QUESTION<br>FIRST.</HighlighterBrush>
      </h1>
      <p class="hero-section__subtitle">用問題定錨，<br class="hero-section__break">是收斂混亂最短的路徑。</p>
    </div>
    <ScrollCue class="hero-section__cue" kind="scroll" href="#about" />
  </SectionShell>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import SectionShell from '@/components/SectionShell.vue'
import HighlighterBrush from '@/components/HighlighterBrush.vue'
import ScrollCue from '@/components/ScrollCue.vue'
import { isMatched, duration } from '@/composables/useMotion.js'

const brush = ref(null) // 筆刷元件（呼叫 draw）
let timerId = 0 // 進站延遲計時器（卸載時取消）

// 進站：延遲 duration('brush-delay') 秒後畫出筆刷。只在瀏覽器（onMounted 之後）執行
onMounted(() => {
  timerId = window.setTimeout(() => {
    timerId = 0
    brush.value?.draw()
  }, duration('brush-delay') * 1000)
})

onBeforeUnmount(() => {
  if (timerId) window.clearTimeout(timerId)
  timerId = 0
})

// 滑鼠移入大標（筆刷方框）時重播筆刷；只在有 hover 的裝置。正在畫時元件自己忽略，減少動態時直接完整
function onTitleEnter() {
  if (isMatched('hover')) brush.value?.draw()
}
</script>

<style scoped lang="scss">
// 版面：三列 Grid，內容區塊在第 2 列，上下空白依 Figma 比例（手機 263：281、桌機 200：152），上方至少 --section-top。
// 不寫 background 簡寫；一屏高由 SectionShell 負責，內容放不下時由內容撐高。
.hero-section {
  display: grid;
  grid-template-rows: minmax(var(--section-top), 263fr) auto 281fr;
  padding-inline: var(--gutter);

  @include mq(nav) {
    grid-template-rows: minmax(var(--section-top), 200fr) auto 152fr;
  }
}

.hero-section__content {
  display: grid; // 副標的 z-index 依賴這行：Grid 子元素不需定位就能用 z-index（09 追加題 20）
  grid-row: 2;
}

// 眉標（DESIGN 字級表 Eyebrow 14／20）
.hero-section__eyebrow {
  font-family: var(--font-mono);
  font-size: 0.875rem;
  font-weight: 700;
  line-height: 20px;
  letter-spacing: var(--tracking-md);
  color: var(--color-purple-800);
}

// 900 以下在「—」斷成兩行；900 以上一行
.hero-section__dash {
  display: none;

  @include mq(nav) {
    display: inline;
  }
}

.hero-section__break {
  @include mq(nav) {
    display: none;
  }
}

// 箭頭：隨字級縮放（15／14、9／14 em），右側留與字距相同的間距
.hero-section__arrow {
  inline-size: 1.0714em;
  block-size: 0.6429em;
  display: inline-block; // 全站 reset 把 svg 設成 block，不改的話箭頭會掉到下一行
  margin-inline-end: var(--tracking-md);
  vertical-align: middle;
}

// 大標：負 em margin 為白名單例外（大標左緣對齊），只限這個 class；數值為主 Agent 量測值
.hero-section__title {
  margin-block-start: 20px;
  margin-inline-start: -0.052em; // 以 Q 對齊左邊界（Q 左側留白 0.052em，Hero 與 Contact 同值）
  font-size: var(--display-hero);
  font-weight: 900;
  line-height: 1;
  letter-spacing: -0.03em;
  color: var(--color-ink-950);

  @include mq(nav) {
    margin-block-start: 32px;
  }
}

// 筆刷位置（02 對照值），1200 以上換寬度
.hero-section__brush {
  --brush-x: -0.064em;
  --brush-y: 0.53em;
  --brush-width: 5.569em;

  @include mq(display) {
    --brush-width: 5.819em;
  }
}

// 副標
.hero-section__subtitle {
  z-index: var(--z-over-brush); // 筆刷元件有定位會畫在一般元素之上；桌機筆刷下緣延伸到副標，Figma 是副標在筆刷上
  margin-block-start: 28px;
  font-size: 1.125rem;
  font-weight: 700;
  line-height: 28px;
  text-wrap: pretty;
  color: var(--color-purple-900);

  @include mq(nav) {
    margin-block-start: 30px;
    font-size: 2rem;
    line-height: 48px;
  }
}

// 備用 Scroll Cue：右下（第 3 列），距底 --scroll-cue-bottom；右邊由外框的 --gutter 內距對齊
.hero-section__cue {
  grid-row: 3;
  place-self: end; // 右下（justify-self、align-self 皆為 end）
  margin-block-end: var(--scroll-cue-bottom);
}

// 有 JS 時隱藏備用版（由固定的 ScrollCueDock 負責）；整串包在 :global() 內，加 .scroll-cue 提高權重（ScrollCue 自己的 .scroll-cue 規則有 display: flex，不依賴載入順序）
:global(.has-js .hero-section__cue.scroll-cue) {
  display: none;
}
</style>
