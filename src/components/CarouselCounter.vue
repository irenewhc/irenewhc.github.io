<!--
  CarouselCounter：作品長卷的計數列與出口（工作單 14；Figma Carousel Counter 88:1215）。

  主要責任：
  1. 第一行（有 JS 才顯示；沒有 JS 隱藏）：計數「01 / 06」、進度線、→。
     - 計數：Mono Medium 12、字距中；index 為 0 起算，顯示 index + 1。
     - 進度線：紅線（2px）＋紅點（8px）＋灰線（1.5px）。進度（0～1，由使用處傳入）以 flex-grow 分配紅線與灰線的長度
       （自訂屬性 --carousel-counter-progress），不用 transform。role="slider"、tabindex="0"、aria-valuemin／max／now、
       aria-valuetext「作品 5 / 6」；aria-label 為草稿名稱（正式念法延到網站完成後）。
       點線上任一處：依點擊位置換算成第幾張（點紅點旁邊至少換一張），發出 seek。鍵盤：左、下一張往前；右、上往後；Home、End 到頭尾；一次一張，發出 seek。
       感應區總高 44（::before 擴大，白名單「擴大點擊範圍」）；滑鼠移上、按下（is-pressed）時紅點 8 → 12（box-shadow 外擴，不改版面）。
       拖曳（工作單 17）：從線上任何位置按住往左右拖，水平移動超過 4px 才算拖（沒超過放開就是點擊）；拖曳中每次移動發出 scrub
       （進度 0～1，以紅點中心對準指標，dragToProgress），放開（含 pointercancel）發出 scrub-end。游標移上 grab、拖曳中 grabbing（is-dragging）。
       事件都綁在線的元素本身並用 pointer capture（滑出線外仍持續），不掛 window、document；只收主要按鍵、單一指標。
       觸控（與筆）水平移動要大於垂直移動才算拖，上下滑仍是捲頁面（touch-action: pan-y；瀏覽器接手捲動時會發出 pointercancel 收尾）。
       拖完放開後的那一次 click 要擋掉（旗標，setTimeout 0 自動清除：放開在線外時可能沒有 click，不能擋到之後的點擊）。
     - →（button）：點一下發出 advance（使用處決定去哪一張）；最後一張時 aria-disabled="true"、不透明度 25%、點了不動。
       hover、聚焦、按下（usePressHold，觸控也有；is-pressed，不用 :active）都變紅橘；點擊範圍 44（E4）。
  2. 第二行「NEXT → 職涯軌跡」：連結 #career（Mono Medium 12、字距小、靠右），沒有 JS 時一定顯示；
     有 JS 時只在有精細指標（釘住模式）顯示，只有觸控時隱藏。有 JS 時點擊改用 smoothScroll 捲到 Career 並把焦點移到該段
     （找不到段落時不攔截，讓瀏覽器跳轉）；點擊範圍 44（E4）。
  限制：
  - 禁用 CSS 例外 E4（工作單 14 批准）：→ 與 NEXT 的 position: relative＋::before absolute 擴大點擊範圍；進度線同屬白名單「擴大點擊範圍」。
  - 按下不 preventDefault（會擋掉進度線取得焦點）。
  - 紅點按下的放大不用 usePressHold：它放開後會停留一會兒才恢復，這裡要求放開立刻恢復，所以自己用 is-pressed 管理。
  - 顏色變化瞬間完成，沒有過渡（工作單沒有批准此元件的顏色過渡）。
  - 預先產生的 HTML 與第一次 client render 相同：index、progress 由使用處傳入，沒有 JS 時第一行以 CSS 隱藏。
  - window、document 只在事件處理與 onMounted 之後使用。
-->
<template>
  <div class="carousel-counter">
    <div class="carousel-counter__bar">
      <span class="carousel-counter__count">{{ pad(index + 1) }} / {{ pad(count) }}</span>
      <div
        class="carousel-counter__slider"
        role="slider"
        tabindex="0"
        aria-label="作品進度"
        aria-orientation="horizontal"
        aria-valuemin="1"
        :aria-valuemax="count"
        :aria-valuenow="index + 1"
        :aria-valuetext="`作品 ${index + 1} / ${count}`"
        :class="{ 'is-pressed': sliderPressed, 'is-dragging': sliderDragging }"
        :style="{ '--carousel-counter-progress': progress }"
        @click="onSliderClick"
        @keydown="onSliderKeydown"
        @pointerdown="onSliderPointerDown"
        @pointermove="onSliderPointerMove"
        @pointerup="endDrag"
        @pointercancel="endDrag"
        @lostpointercapture="endDrag"
      >
        <span class="carousel-counter__line carousel-counter__line--done"></span>
        <span ref="dotEl" class="carousel-counter__dot"></span>
        <span class="carousel-counter__line carousel-counter__line--rest"></span>
      </div>
      <button
        ref="arrowEl"
        type="button"
        :class="['carousel-counter__arrow', { 'is-last': isLast, 'is-pressed': pressed }]"
        aria-label="下一個作品"
        :aria-disabled="isLast ? 'true' : undefined"
        @click="onArrowClick"
      >→</button>
    </div>
    <a class="carousel-counter__next" href="#career" @click="onNextClick">NEXT → 職涯軌跡</a>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { smoothScroll } from '@/composables/smoothScroll.js'
import { usePressHold } from '@/composables/usePressHold.js'
import { clickToIndex, dragToProgress } from '@/utils/projectsTrack.js'

// 水平移動超過這個距離（px）才算拖曳；沒超過放開就是點擊
const DRAG_THRESHOLD_PX = 4

const props = defineProps({
  // 作品張數
  count: { type: Number, required: true },
  // 目前第幾張（0 起算）
  index: { type: Number, required: true },
  // 進度（0～1）：紅線佔整條線的比例
  progress: { type: Number, default: 0 },
})

const emit = defineEmits([
  'seek', // 要移到第幾張（0 起算）：點進度線、鍵盤
  'advance', // 按下 →：由使用處決定去哪一張
  'scrub', // 拖曳進度線中：進度（0～1），每次移動都發出
  'scrub-end', // 拖曳結束（放開或 pointercancel；有真的拖過才發出）
])

const arrowEl = ref(null)
const { pressed, attach: attachPressHold } = usePressHold() // 按下與放開後停留（綁 is-pressed）
let detachPressHold = null

const dotEl = ref(null) // 紅點：拖曳換算進度時量寬
const sliderPressed = ref(false) // 按下到放開（紅點放大，綁 is-pressed）
const sliderDragging = ref(false) // 真的開始拖（綁 is-dragging，游標 grabbing）
let activePointerId = null // 目前追蹤的指標；沒有時為 null
let startX = 0 // 按下時的位置，判斷有沒有超過門檻
let startY = 0
let suppressClick = false // 拖完放開後，擋掉緊接著發生的那一次 click
let suppressTimer = null // 自動清除旗標的計時器

// 最後一張：→ 變淡、點了不動
const isLast = computed(() => props.index >= props.count - 1)

// 數字補成兩位，例如 1 → '01'
function pad(n) {
  return String(n).padStart(2, '0')
}

// 點進度線：依點擊位置佔整條線的比例換算成第幾張；點在紅點旁邊時至少前進或後退一張（clickToIndex）。副作用：發出 seek
function onSliderClick(event) {
  if (suppressClick) {
    clearSuppress() // 拖曳放開後的那一次 click：只擋這一次
    return
  }
  const rect = event.currentTarget.getBoundingClientRect()
  if (rect.width <= 0) return
  emit('seek', clickToIndex((event.clientX - rect.left) / rect.width, props.index, props.count))
}

// 進度線的方向鍵：左、下往前一張；右、上往後一張；Home、End 到頭尾。
// 處理過的按鍵一律 preventDefault 與 stopPropagation：smoothScroll 開始後會在 document 監聽捲動按鍵（Home、End 等），
// 同一個事件若繼續往上傳，剛開始的捲動會立刻被當成訪客捲動而停下。副作用：發出 seek
function onSliderKeydown(event) {
  const last = props.count - 1
  const targets = {
    ArrowLeft: props.index - 1,
    ArrowDown: props.index - 1,
    ArrowRight: props.index + 1,
    ArrowUp: props.index + 1,
    Home: 0,
    End: last,
  }
  if (!Object.prototype.hasOwnProperty.call(targets, event.key)) return
  event.preventDefault()
  event.stopPropagation()
  emit('seek', Math.min(last, Math.max(0, targets[event.key])))
}

// 按下進度線：只收主要按鍵與主要指標（單一手指）；先記下起點並抓住指標（滑出線外仍收得到事件）。
// 不 preventDefault（會擋掉進度線取得焦點）。若有殘留的上一次（放開事件沒收到），先收尾
function onSliderPointerDown(event) {
  if (!event.isPrimary || event.button !== 0) return
  endDrag()
  activePointerId = event.pointerId
  startX = event.clientX
  startY = event.clientY
  clearSuppress()
  sliderPressed.value = true
  event.currentTarget.setPointerCapture?.(event.pointerId)
}

// 拖曳中移動：尚未開始時，水平移動超過門檻才開始（觸控與筆還要水平大於垂直，否則是捲頁面）；
// 開始後每次都重量進度線位置並發出 scrub。副作用：發出 scrub
function onSliderPointerMove(event) {
  if (event.pointerId !== activePointerId) return
  // 滑鼠已沒有按著卻還在動：放開事件沒收到（例如 Mac 的 ctrl＋點擊），直接收尾
  if (event.pointerType === 'mouse' && event.buttons === 0) {
    endDrag()
    return
  }
  if (!sliderDragging.value) {
    const dx = Math.abs(event.clientX - startX)
    const dy = Math.abs(event.clientY - startY)
    if (dx <= DRAG_THRESHOLD_PX) return
    if (event.pointerType !== 'mouse' && dx <= dy) return
    sliderDragging.value = true
  }
  const rect = event.currentTarget.getBoundingClientRect()
  emit('scrub', dragToProgress(event.clientX, { left: rect.left, width: rect.width, dotWidth: dotEl.value?.offsetWidth ?? 0 }))
}

// 收尾（pointerup、pointercancel、lostpointercapture 共用，可重複呼叫，只有第一次有效）：清狀態；
// 有真的拖過才發出 scrub-end，並擋下緊接著的那一次 click（旗標用 setTimeout 0 自動清除）。
// 由事件呼叫時只認目前追蹤的指標（另一根手指放開不算）。副作用：發出 scrub-end、設定計時器
function endDrag(event) {
  if (activePointerId === null) return
  if (event && event.pointerId !== activePointerId) return
  activePointerId = null
  sliderPressed.value = false
  if (!sliderDragging.value) return
  sliderDragging.value = false
  emit('scrub-end')
  suppressClick = true
  suppressTimer = window.setTimeout(clearSuppress, 0)
}

// 清掉「擋下一次 click」的旗標與計時器
function clearSuppress() {
  suppressClick = false
  if (suppressTimer !== null) window.clearTimeout(suppressTimer)
  suppressTimer = null
}

// 按下 →：最後一張時不動；否則發出 advance
function onArrowClick() {
  if (isLast.value) return
  emit('advance')
}

// NEXT：有 JS 時攔下，平滑捲到 Career 並把焦點移過去；找不到段落時不攔，讓瀏覽器跳轉。副作用：呼叫 smoothScroll
function onNextClick(event) {
  const section = document.getElementById('career')
  if (!section) return
  event.preventDefault()
  smoothScroll(section, { focusTo: section })
}

onMounted(() => {
  detachPressHold = attachPressHold(arrowEl.value)
})

onBeforeUnmount(() => {
  clearSuppress()
  activePointerId = null
  sliderPressed.value = false
  sliderDragging.value = false
  detachPressHold?.()
  detachPressHold = null
})
</script>

<style scoped lang="scss">
// 紅橘回饋（hover 與聚焦共用；按下用 is-pressed）
@mixin counter-accent {
  color: var(--color-signal);
}

// 紅點放大：以 box-shadow 外擴成視覺 12px（不改版面；hover 與按下共用）
@mixin counter-dot-grown {
  box-shadow: 0 0 0 2px var(--color-signal);
}

// 整個計數區：左右 --gutter
.carousel-counter {
  display: grid;
  padding-inline: var(--gutter);
}

// 第一行：沒有 JS 時隱藏（沒有 JS 就沒有 → 與進度線的功能）。
// 整個選擇器包在 :global() 內，否則 Vue 會丟掉後半段；多串一個 .carousel-counter 讓權重高過 scoped 規則，不靠順序、不用 !important
.carousel-counter__bar {
  display: none;
  align-items: center;
  gap: 16px;
}

:global(.has-js .carousel-counter .carousel-counter__bar) {
  display: flex;
}

// 計數（Mono Medium 12、字距中）
.carousel-counter__count {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 16px;
  letter-spacing: var(--tracking-md);
  color: var(--color-ink-950);
}

// 進度線：紅線＋紅點＋灰線排成一列，flex-grow 以進度分配紅線與灰線（兩者相加為 1，剛好填滿）。
// 高度 28 與 → 同高；感應區用 ::before 擴大到 44（白名單「擴大點擊範圍」）
.carousel-counter__slider {
  position: relative; // 擴大點擊範圍的定位容器（白名單）
  display: flex;
  flex: 1 1 0;
  align-items: center;
  min-inline-size: 0;
  block-size: 28px;
  cursor: grab;
  touch-action: pan-y; // 觸控左右拖進度線、上下仍可捲頁面
  user-select: none; // 拖曳時不選取文字

  &::before {
    content: "";
    position: absolute;
    inset-inline: 0;
    inset-block: calc((100% - var(--tap-min)) / 2);
  }

  &:focus-visible {
    outline: 2px solid var(--color-ink-950);
    outline-offset: 2px;
  }

  &.is-dragging {
    cursor: grabbing;
  }

  @include hover {
    &:hover .carousel-counter__dot {
      @include counter-dot-grown;
    }
  }

  &.is-pressed .carousel-counter__dot {
    @include counter-dot-grown;
  }
}

.carousel-counter__line--done {
  flex: var(--carousel-counter-progress, 0) 1 0;
  block-size: 2px;
  background-color: var(--color-signal);
}

.carousel-counter__line--rest {
  flex: calc(1 - var(--carousel-counter-progress, 0)) 1 0;
  block-size: 1.5px;
  background-color: var(--color-grid);
}

// 紅點 8px；滑鼠移上、按下時以 box-shadow 外擴成視覺 12px（不改版面）。
// z-index：外擴的那一圈要壓在後面的灰線上，否則灰線會穿過紅點（Flex 子元素不需要定位）
.carousel-counter__dot {
  z-index: var(--z-over-brush);
  flex: none;
  inline-size: 8px;
  block-size: 8px;
  border-radius: 50%;
  background-color: var(--color-signal);
}

// →（Mono Medium 16、28×28）：按鈕重設；點擊範圍用 ::before 擴大到 44（禁用 CSS 例外 E4）
.carousel-counter__arrow {
  position: relative; // 擴大點擊範圍的定位容器（E4）
  display: grid;
  place-items: center;
  flex: none;
  inline-size: 28px;
  block-size: 28px;
  margin: 0;
  padding: 0;
  border: 0;
  background-color: transparent;
  color: var(--color-ink-950);
  font-family: var(--font-mono);
  font-size: 1rem;
  font-weight: 500;
  line-height: 1;
  cursor: pointer;

  &::before {
    content: "";
    position: absolute;
    inset: calc((100% - var(--tap-min)) / 2);
  }

  &:focus-visible {
    outline: 2px solid var(--color-ink-950);
    outline-offset: 2px;

    @include counter-accent;
  }

  &.is-pressed {
    @include counter-accent;
  }

  @include hover {
    &:hover {
      @include counter-accent;
    }
  }

  // 最後一張：變淡、不再有紅橘回饋（滑鼠與聚焦都維持原色）、游標不是可點的手
  &.is-last {
    opacity: 0.25;
    color: var(--color-ink-950);
    cursor: default;
  }
}

// NEXT → 職涯軌跡（Mono Medium 12、字距小）：靠右，與第一行間距 10。
// 沒有 JS 一定顯示；有 JS 時只在有精細指標（釘住模式）顯示。
// 點擊範圍用 ::before 擴大到高 44（禁用 CSS 例外 E4）；主要往下擴大（上 2、下 26），避免蓋住上一行的 →
.carousel-counter__next {
  position: relative; // 擴大點擊範圍的定位容器（E4）
  justify-self: end;
  margin-block-start: 10px;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 16px;
  letter-spacing: var(--tracking-sm);
  color: var(--color-ink-950);
  text-decoration: none;

  &::before {
    content: "";
    position: absolute;
    inset-inline: 0;
    inset-block: -2px calc(100% - var(--tap-min) + 2px);
  }

  &:focus-visible {
    outline: 2px solid var(--color-ink-950);
    outline-offset: 2px;

    @include counter-accent;
  }

  @include hover {
    &:hover {
      @include counter-accent;
    }
  }
}

:global(.has-js .carousel-counter .carousel-counter__next) {
  display: none;
}

@include fine-pointer {
  :global(.has-js .carousel-counter .carousel-counter__next) {
    display: block;
  }
}
</style>
