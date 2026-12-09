<!--
  SectionShell：全站共用的段落外框（工作單 05）。

  主要責任：
  1. 根元素為 section：id、aria-label（取自 sections.js 的 label）、深色段的 data-theme（只有 Contact）；
     使用 .grid-paper 畫整頁連續的方格紙與底色（格線與底色由 .grid-paper 負責，這裡不另外畫）。
  2. 各段透明度（桌機值，手機 × 0.6 由 .grid-paper 處理）；fullScreen 為 true（或屬性不帶值）時至少一屏高（100dvh）、為 'small' 時至少 100svh（手機網址列縮放時不隨之長高）、為 false 時不設；其他值丟出錯誤。
  3. 水平方向以 overflow-x: clip 只裁左右，垂直方向不裁切。
  4. 整頁格線連續：只在瀏覽器（onMounted 之後）量這一段在整頁的位置，用 gridOffset 算出第一條橫線的位置，
     寫入 --grid-paper-offset（禁用 CSS 例外：JS 寫入格線位置，只移動背景圖、不移動元素）。
     模組內共用一個 ResizeObserver 觀察整頁大小，下一個畫面（rAF 合併）更新所有已掛載的外框。
  限制：
  - 不改段落高度、不加左右邊界與上方空白（各段自己用 --gutter、--section-top）。
  - 各段不得在外框上寫 background 簡寫，否則會蓋掉格線。
  - id 必須是 sections.js 內存在的 id，否則 setup 時丟出錯誤（開發與建置都會失敗）。
  - 量測只在瀏覽器；沒有 JS 時不寫入偏移，格線從段落頂端起算（交界可能有矮格子，屬正常）。
-->
<template>
  <section
    ref="rootEl"
    :id="section.id"
    :data-theme="section.theme"
    :aria-label="section.label"
    :class="[
      'section-shell',
      'grid-paper',
      `section-shell--${section.id}`,
      {
        'section-shell--full-screen': fullScreen === true || fullScreen === '',
        'section-shell--full-screen-small': fullScreen === 'small',
      },
    ]"
    :style="offsetStyle"
  >
    <slot />
  </section>
</template>

<script>
// 模組層級：所有外框共用一個 ResizeObserver；只在瀏覽器（onMounted 之後）才會被呼叫
const updaters = new Set()
let observer = null
let frameId = 0

// 下一個畫面更新所有已掛載的外框；同一畫面內多次呼叫只更新一次（rAF 合併）
function scheduleUpdate() {
  if (frameId) return
  frameId = requestAnimationFrame(() => {
    frameId = 0
    updaters.forEach((update) => update())
  })
}

// 登記一個外框的更新函式；第一個外框登記時建立 ResizeObserver 並觀察整頁（html 元素）
function registerUpdater(update) {
  updaters.add(update)
  if (!observer) {
    observer = new ResizeObserver(scheduleUpdate)
    observer.observe(document.documentElement)
  }
}

// 移除一個外框的更新函式；最後一個外框移除時中止觀察並取消排程
function unregisterUpdater(update) {
  updaters.delete(update)
  if (updaters.size === 0 && observer) {
    observer.disconnect()
    observer = null
    if (frameId) cancelAnimationFrame(frameId)
    frameId = 0
  }
}
</script>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { sections } from '@/data/sections.js'
import { gridOffset } from '@/utils/grid.js'

const props = defineProps({
  // 段落 id，必須是 sections.js 內存在的 id
  id: { type: String, required: true },
  // 是否至少一屏高：true（或屬性不帶值）＝100dvh（Contact）；'small'＝100svh（Hero）；false＝不設；其他值丟出錯誤
  fullScreen: { type: [Boolean, String], default: false },
})

// 檢查 fullScreen；不合法時丟出錯誤，讓開發與建置都失敗（屬性不帶值時 Vue 會傳入空字串，視同 true）
if (![true, false, '', 'small'].includes(props.fullScreen)) {
  throw new Error(`SectionShell 的 full-screen 只能是 true、false 或 'small'（收到「${props.fullScreen}」）`)
}

// 以 id 找這一段的資料；找不到時丟出錯誤，讓開發與建置都失敗
const section = sections.find((item) => item.id === props.id)
if (!section) {
  throw new Error(
    `SectionShell：找不到 id「${props.id}」。可用的 id：${sections.map((item) => item.id).join('、')}`,
  )
}

const rootEl = ref(null)
// 第一條橫線離段落頂端幾 px；null 表示尚未量測（不寫入，由 CSS 預設值處理）
const offset = ref(null)

// 量測後才寫入 --grid-paper-offset
const offsetStyle = computed(() => (offset.value === null ? undefined : { '--grid-paper-offset': `${offset.value}px` }))

// 量測這一段在整頁的位置與格線設定，更新 offset；只能在瀏覽器（onMounted 之後）呼叫
function measure() {
  const el = rootEl.value
  if (!el) return
  const top = el.getBoundingClientRect().top + window.scrollY
  const style = getComputedStyle(el)
  const gridSize = parseFloat(style.getPropertyValue('--grid-size')) || 0
  const origin = parseFloat(style.getPropertyValue('--grid-origin')) || 0
  offset.value = gridOffset(top, gridSize, origin)
}

onMounted(() => {
  measure()
  registerUpdater(measure)
})

onBeforeUnmount(() => {
  unregisterUpdater(measure)
})
</script>

<style scoped lang="scss">
// 只裁左右（出血元素不造成橫向捲動），不寫 background 簡寫、不改高度與邊界
.section-shell {
  overflow-x: clip;
}

// 各段格線透明度（桌機值；手機 × 0.6 由 .grid-paper 自動處理）
.section-shell--hero {
  --grid-paper-opacity: 1;
  --grid-paper-fade-to: 0.5; // 底部最後 --grid-fade-cells 格漸變到 About 的深淺
}

.section-shell--about,
.section-shell--projects,
.section-shell--career {
  --grid-paper-opacity: 0.5;
}

.section-shell--contact {
  --grid-paper-opacity: 0.6;
}

.section-shell--full-screen {
  min-block-size: 100dvh;
}

// 手機網址列縮放時高度不變動（Hero）
.section-shell--full-screen-small {
  min-block-size: 100svh;
}
</style>
