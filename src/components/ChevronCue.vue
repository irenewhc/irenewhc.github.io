<!--
  ChevronCue：Career → Contact 的箭頭標示（工作單 11）。只給 Career 用（第 6 題），不是全站共用的捲動提示（那是 ScrollCue）。

  主要責任：
  1. 根元素為連結 a（href="#contact"）：螢幕閱讀器名稱＝「前往下一段：」＋ sections.js 中 contact 的 label；
     SVG 為裝飾（aria-hidden）。沒有 JS 時由瀏覽器跳轉；有 JS 時點擊改用 smoothScroll 捲到 Contact 並把焦點移到該段
     （找不到段落時不攔截，讓瀏覽器跳轉）。
  2. 圖案：由上往下的 3 個向下箭頭（viewBox 24×33），每個箭頭頭部寬 12、高 6、頂點到頂點 12，
     基本透明度 0.3／0.6／1。沒有 JS 或減少動態時就是這個靜態漸層。
  3. 流動（GSAP，useMotion）：一個無限循環的 timeline，總長＝duration('chevron-flow')（記為 c）；
     第 i 個箭頭在 i × c × 0.4 ÷ (n − 1) 開始，透明度從基本值升到 1（c × 0.3），再降回基本值（c × 0.3）；
     只動 opacity。減少動態時不建立。
  4. 強調狀態有三個來源：hover（只在可 hover 的裝置）、鍵盤聚焦、按下（usePressHold，觸控也有；is-pressed，不用 :active）。
     強調時暫停流動並把每個箭頭設回基本透明度，顏色瞬間變 --color-signal；三個來源都解除才從頭播放，
     顏色以 --duration-fast、--ease-standard 慢慢變回（禁用 CSS 例外 P5）。
     按下放開後紅橘再停 --duration-scroll-cue-press-hold（300ms），結束那一刻加 is-press-releasing，
     顏色同一格瞬間變回（沒有過渡），之後恢復從頭流動。
  5. 出現時機：由使用處以 prop shown（預設 true）決定（CareerSection 依段落偵測與 ALL SKILLS 位置計算）；
     shown 為 false 時淡出隱藏（根元素加 is-hidden：opacity 0 與 visibility: hidden，不能點、Tab 跳過、螢幕閱讀器不念）。
     is-hidden 只在 onMounted 之後才可能加上，所以預先產生的 HTML 與沒有 JS 時一直顯示。本元件不自己讀段落偵測。
  限制：
  - 根元素 user-select: none 與 -webkit-touch-callout: none：長按時不選取文字、不跳出 iOS 的長按選單。
  - 聚焦不顯示焦點框，以變紅橘表示（外框透明，Windows 高對比模式仍看得到；例外 P6）。
  - 點擊範圍以 position: relative 加 ::before 的 absolute 擴大到至少 44×44（白名單「擴大點擊範圍」）。
  - 箭頭（path）的 opacity 只由 GSAP 控制，CSS 不對它寫 transition；根元素的 opacity／visibility 過渡
    （淡入淡出，--duration-base、--ease-standard）是外層，與 path 無關。
  - GSAP、document 只在 onMounted 之後（useMotion 的 setup、事件處理）使用，vite-ssg 建置時不碰瀏覽器。
  - 位置與停靠由使用處（CareerSection 的外層 sticky，例外 P11）負責，本元件不決定。
-->
<template>
  <a
    ref="rootEl"
    :class="['chevron-cue', { 'is-hidden': isHidden, 'is-pressed': pressed, 'is-press-releasing': releasing }]"
    href="#contact"
    @click="onClick"
  >
    <span class="sr-only">前往下一段：{{ contactSection.label }}</span>
    <svg
      class="chevron-cue__svg"
      viewBox="0 0 24 33"
      width="24"
      height="33"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path v-for="(opacity, i) in OPACITIES" :key="i" :d="chevronPath(i)" :opacity="opacity" />
    </svg>
  </a>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { gsap } from 'gsap'
import { useMotion, duration, ease } from '@/composables/useMotion.js'
import { smoothScroll } from '@/composables/smoothScroll.js'
import { usePressHold } from '@/composables/usePressHold.js'
import { sections } from '@/data/sections.js'

const props = defineProps({
  // 是否顯示：false 時（onMounted 之後）淡出隱藏；預設 true
  shown: { type: Boolean, default: true },
})

// 每個箭頭的基本透明度（由上往下，照 Figma）
const OPACITIES = [0.3, 0.6, 1]

// 每個箭頭的 path：頭部寬 12、高 6，每條為「M6 y L12 y+6 L18 y」，y＝1.5 + 序號 × 12（頂點到頂點 12，上下各留 1.5 給線寬）
function chevronPath(index) {
  const y = 1.5 + index * 12
  return `M6 ${y}L12 ${y + 6}L18 ${y}`
}

// 目的地段落：從 sections.js 取得（label 不寫死）；找不到時丟出錯誤，讓開發與建置都失敗
const contactSection = sections.find((item) => item.id === 'contact')
if (!contactSection) {
  throw new Error('ChevronCue：sections.js 找不到 id「contact」')
}

// 出現時機：shown 為 false 才隱藏。mounted 之前一律顯示（預先產生的 HTML 與沒有 JS 時），
// 所以 is-hidden 只可能在 onMounted 之後加上
const mounted = ref(false)
onMounted(() => {
  mounted.value = true
})
const isHidden = computed(() => mounted.value && !props.shown)

const rootEl = ref(null) // 根元素（連結）
const { pressed, releasing, attach: attachPressHold } = usePressHold() // 按下與放開後停留（綁 is-pressed、is-press-releasing）

// 點擊：有 JS 時攔下，平滑捲到 Contact 並把焦點移過去；找不到段落元素時不攔，讓瀏覽器跳轉。
// 副作用：呼叫 smoothScroll（捲動、移焦點）
function onClick(event) {
  const section = document.getElementById(contactSection.id)
  if (!section) return
  event.preventDefault()
  smoothScroll(section, { focusTo: section })
}

// 流動與強調狀態：條件為 reducedMotion（不建立流動）與 hover（是否登記滑鼠事件）。
// 強調狀態分三個來源（滑鼠、鍵盤聚焦、按下），都解除才離開：強調時暫停並設回基本透明度，離開時從頭播放。
// 按下事件由 usePressHold 登記（不依 hover 條件、減少動態時也登記，顏色要變），class 以響應式 pressed／releasing 綁定。
// 回傳清除函式：移除事件、拆除動畫、清掉 GSAP 寫入的 opacity（回到 SVG 上的靜態漸層）。
useMotion(['reducedMotion', 'hover'], ({ reducedMotion, hover }) => {
  const root = rootEl.value
  if (!root) return
  const paths = Array.from(root.querySelectorAll('path'))
  const n = paths.length
  const flow = duration('chevron-flow')
  const bases = OPACITIES

  // 流動 timeline：減少動態時不建立
  let timeline = null
  if (!reducedMotion && n >= 2 && flow > 0) {
    const floatEase = ease('float')
    timeline = gsap.timeline({ repeat: -1 })
    paths.forEach((path, i) => {
      const start = (i * flow * 0.4) / (n - 1)
      timeline
        .fromTo(path, { opacity: bases[i] }, { opacity: 1, duration: flow * 0.3, ease: floatEase }, start)
        .to(path, { opacity: bases[i], duration: flow * 0.3, ease: floatEase }, start + flow * 0.3)
    })
  }

  let hoverActive = hover && root.matches(':hover')
  let focusActive = root.matches(':focus-visible')
  let pressActive = false // 按下中（含放開後的停留），由 usePressHold 的 onChange 更新
  let emphasized = false

  // 依三個來源重新判斷強調狀態；狀態沒變就不動
  function update() {
    const next = hoverActive || focusActive || pressActive
    if (next === emphasized) return
    emphasized = next
    if (!timeline) return
    if (next) {
      timeline.pause()
      gsap.set(paths, { opacity: (i) => bases[i] })
    } else {
      timeline.restart()
    }
  }

  function onFocus() {
    focusActive = root.matches(':focus-visible')
    update()
  }
  function onBlur() {
    focusActive = false
    update()
  }
  function onEnter() {
    hoverActive = true
    update()
  }
  function onLeave() {
    hoverActive = false
    update()
  }

  // 按下：進入與停留結束時更新 pressActive，再重新判斷強調狀態
  const detachPressHold = attachPressHold(root, {
    onChange: (active) => {
      pressActive = active
      update()
    },
  })
  root.addEventListener('focus', onFocus)
  root.addEventListener('blur', onBlur)
  if (hover) {
    root.addEventListener('mouseenter', onEnter)
    root.addEventListener('mouseleave', onLeave)
  }
  // 載入時若已在強調狀態（例如游標剛好在上面），直接停住
  if (hoverActive || focusActive) {
    emphasized = false
    update()
  }

  return () => {
    detachPressHold()
    root.removeEventListener('focus', onFocus)
    root.removeEventListener('blur', onBlur)
    root.removeEventListener('mouseenter', onEnter)
    root.removeEventListener('mouseleave', onLeave)
    timeline?.kill()
    gsap.set(paths, { clearProps: 'opacity' })
  }
})
</script>

<style scoped lang="scss">
// 元件變數：--chevron-cue-fade（根元素淡入淡出的過渡：opacity 與 visibility 同長，
// 淡出完才變 hidden、淡入時立即可見；時間與曲線來自 Token）
// 用 grid 讓螢幕閱讀器文字與 SVG 疊在同一格（grid-area: 1 / 1），不用定位、不撐高
.chevron-cue {
  --chevron-cue-fade:
    opacity var(--duration-base) var(--ease-standard),
    visibility var(--duration-base) var(--ease-standard);

  position: relative; // 擴大點擊範圍的定位容器（白名單）
  display: grid;
  inline-size: 24px;
  outline: 2px solid transparent; // 例外 P6：不顯示焦點框；透明而非 none，讓 Windows 高對比模式仍顯示外框
  color: var(--color-ink-950);
  text-decoration: none;
  user-select: none; // 長按時不選取文字
  -webkit-touch-callout: none; // iOS 長按不跳出選單
  transition:
    color var(--duration-fast) var(--ease-standard),
    var(--chevron-cue-fade); // 例外 P5：color 只有移開時有過渡，移進去見下方（不含 color 的過渡）

  // 點擊範圍擴大到至少 44×44（箭頭 24 寬、33 高，四邊各多 10px），不改變視覺大小（白名單）
  &::before {
    content: "";
    position: absolute;
    inset: -10px;
  }

  // 聚焦與按下（is-pressed，不包在 hover mixin 內，觸控也生效）：瞬間紅橘
  &:focus-visible,
  &.is-pressed {
    color: var(--color-signal);
    transition: var(--chevron-cue-fade);
  }

  // 觸控放開、停留結束的那一刻：顏色同一格瞬間變回，不要過渡（opacity／visibility 的淡入淡出照舊）
  &.is-press-releasing {
    transition: var(--chevron-cue-fade);
  }

  @include hover {
    &:hover {
      color: var(--color-signal);
      transition: var(--chevron-cue-fade);
    }
  }
}

// 不在 Career 時：淡出後隱藏（不能點、Tab 跳過、螢幕閱讀器不念）。減少動態時 --duration-base 為 0，瞬間
.chevron-cue.is-hidden {
  opacity: 0;
  visibility: hidden;
}

.chevron-cue__svg,
.chevron-cue .sr-only {
  grid-area: 1 / 1;
}
</style>
