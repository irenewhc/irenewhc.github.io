<!--
  DevScrollPage：smoothScroll 的開發用測試頁（網址 /dev/scroll/，只在 npm run dev 存在，build 不產生）。

  主要責任：
  1. 五個假段落（id 加 dev- 前綴，各至少一個畫面高），每段一排按鈕：前往各段（移焦點／不移焦點）、
     捲到 2.5 個畫面處、BACK TO TOP（目的地 0，焦點到第一段）。
  2. 模擬浮層：固定高度、可捲動的框，上方 56px 頂列（一般排版，不黏住），四章；
     可測偏移 56px／不偏移／回框頂端，並顯示第 3 章標題距框頂端的實際 px。
  3. 狀態區（每段都有簡短版）：最近一次實測的距離（px 與畫面數）、秒數、結果、焦點元素、減少動態、
     三個時間 Token 與曲線的讀值、GSAP 外掛是否已註冊。
  4. 操作說明。
  GSAP 只透過 useMotion 初始化（呼叫 useMotion 觸發外掛註冊），本頁不自行註冊外掛。
  只供使用者與驗收 Agent 手動確認，不屬於正式網站。
-->
<template>
  <main class="dev-scroll">
    <h1 class="dev-scroll__title">smoothScroll 測試頁</h1>

    <section class="dev-scroll__panel" aria-label="狀態區">
      <h2 class="dev-scroll__heading">狀態區</h2>
      <ul class="dev-scroll__list">
        <li>最近一次實際移動距離（實測）：{{ status.pixels }} px ＝ {{ status.screens }} 個畫面（以容器可見高度為準）</li>
        <li>最近一次實際花費秒數（實測）：{{ status.seconds }} 秒</li>
        <li>結果：{{ status.result }}（最近五次：{{ status.log.join('、') || '無' }}）</li>
        <li>目前焦點：{{ status.active }}</li>
        <li>isMatched('reducedMotion')：{{ status.reduced }}</li>
        <li>duration('scroll-base')：{{ status.base }}</li>
        <li>duration('scroll-per-screen')：{{ status.perScreen }}</li>
        <li>duration('scroll-max')：{{ status.max }}</li>
        <li>--ease-scroll：{{ status.easeRaw }}</li>
        <li v-for="(ok, name) in plugins" :key="name">{{ name }}：{{ ok ? '已註冊' : '未註冊' }}</li>
      </ul>
    </section>

    <section
      v-for="(section, i) in sections"
      :id="section.id"
      :key="section.id"
      :ref="(el) => (sectionEls[i] = el)"
      class="dev-scroll__section"
    >
      <h2 class="dev-scroll__heading">假段落 {{ i + 1 }}（#{{ section.id }}）</h2>
      <p class="dev-scroll__brief">
        結果：{{ status.result }}｜實測 {{ status.screens }} 個畫面｜實測 {{ status.seconds }} 秒｜焦點：{{ status.active }}
      </p>
      <div class="dev-scroll__row">
        <button
          v-for="(_, j) in sections"
          :key="`focus-${j}`"
          type="button"
          class="dev-scroll__button"
          @click="goSection(j, true)"
        >
          前往 {{ j + 1 }}（移焦點）
        </button>
      </div>
      <div class="dev-scroll__row">
        <button
          v-for="(_, j) in sections"
          :key="`plain-${j}`"
          type="button"
          class="dev-scroll__button"
          @click="goSection(j, false)"
        >
          前往 {{ j + 1 }}（不移焦點）
        </button>
      </div>
      <div class="dev-scroll__row">
        <button type="button" class="dev-scroll__button" @click="goHalf">捲到 2.5 個畫面處</button>
        <button type="button" class="dev-scroll__button" @click="goTop">BACK TO TOP</button>
      </div>
    </section>

    <section class="dev-scroll__panel" aria-label="模擬浮層">
      <h2 class="dev-scroll__heading">模擬浮層（框內捲動）</h2>
      <p class="dev-scroll__brief">
        第 3 章標題距框頂端：{{ chapterGap }} px｜結果：{{ status.result }}｜實測 {{ status.screens }} 個畫面｜實測 {{ status.seconds }} 秒
      </p>
      <div class="dev-scroll__row">
        <button type="button" class="dev-scroll__button" @click="goChapter(56)">跳第 3 章（偏移 56px）</button>
        <button type="button" class="dev-scroll__button" @click="goChapter(0)">跳第 3 章（不偏移）</button>
        <button type="button" class="dev-scroll__button" @click="goOverlayTop">回框頂端</button>
      </div>
      <div ref="overlayEl" class="dev-scroll__overlay" tabindex="0" @scroll="updateChapterGap">
        <div class="dev-scroll__topbar">頂列（56px，一般排版，不黏住）</div>
        <article
          v-for="(_, k) in 4"
          :key="k"
          :ref="(el) => (chapterEls[k] = el)"
          class="dev-scroll__chapter"
        >
          <h3 class="dev-scroll__chapter-title">第 {{ k + 1 }} 章標題</h3>
          <p>章節內容占位，高度至少一個框高。</p>
        </article>
      </div>
    </section>

    <section class="dev-scroll__panel" aria-label="操作說明">
      <h2 class="dev-scroll__heading">操作說明</h2>
      <ul class="dev-scroll__list">
        <li>連點同一個目的地：不重新開始、中途不頓，兩次結果相同。</li>
        <li>途中改點別的目的地：前一趟 replaced，從目前位置前往新目的地。</li>
        <li>途中滾輪、觸控板或鍵盤捲動：立刻停下，結果 stopped，焦點不移。</li>
        <li>Tab 到按鈕後按 Enter：「移焦點」到達後焦點在目的地（不畫焦點框），再按 Tab 進入下一個按鈕；「不移焦點」焦點留在按鈕。</li>
        <li>開啟系統「減少動態」：上方 isMatched 顯示 true，所有按鈕直接跳、結果 arrived、焦點照常移動。</li>
      </ul>
    </section>
  </main>
</template>

<script setup>
import { onMounted, onUnmounted, reactive, ref } from 'vue'
import { gsap } from 'gsap'
import { useMotion, isMatched, duration } from '@/composables/useMotion.js'
import { smoothScroll } from '@/composables/smoothScroll.js'

// 只為了觸發外掛註冊與曲線建立；本頁不自行註冊外掛
useMotion([], () => {})

const sections = Array.from({ length: 5 }, (_, i) => ({ id: `dev-section-${i + 1}` }))
const sectionEls = []
const chapterEls = []
const overlayEl = ref(null)
const chapterGap = ref('—')

const status = reactive({
  pixels: '—',
  screens: '—',
  seconds: '—',
  result: '尚未捲動',
  log: [],
  active: '—',
  reduced: '—',
  base: '—',
  perScreen: '—',
  max: '—',
  easeRaw: '—',
})
// 外掛標籤 → 小寫鍵名（比對 gsap.plugins 與 gsap.core.globals() 的鍵，不寫出外掛名稱，以符合專屬寫法檢查）
const PLUGIN_KEYS = {
  '曲線外掛': 'customease',
  '捲動觸發外掛': 'scrolltrigger',
  '觀察外掛': 'observer',
  '文字拆分外掛': 'splittext',
  '捲動外掛': 'scrollto',
}
const plugins = reactive(Object.fromEntries(Object.keys(PLUGIN_KEYS).map((label) => [label, false])))

// 把元素描述成「標籤#id.class」；沒有焦點元素時為 —。只能在瀏覽器呼叫
function describeElement(el) {
  if (!el || el === document.body) return 'body（無焦點）'
  const id = el.id ? `#${el.id}` : ''
  const cls = typeof el.className === 'string' && el.className ? `.${el.className.split(/\s+/)[0]}` : ''
  const text = el.tagName === 'BUTTON' ? `「${el.textContent.trim()}」` : ''
  return `${el.tagName.toLowerCase()}${id}${cls}${text}`
}

// 重新讀取狀態區的即時值（焦點、減少動態、Token、外掛註冊）。只能在 onMounted 之後呼叫
function refreshStatus() {
  status.active = describeElement(document.activeElement)
  status.reduced = String(isMatched('reducedMotion'))
  status.base = String(duration('scroll-base'))
  status.perScreen = String(duration('scroll-per-screen'))
  status.max = String(duration('scroll-max'))
  status.easeRaw = getComputedStyle(document.documentElement).getPropertyValue('--ease-scroll').trim()
  // 轉小寫並去掉開頭底線：文字拆分外掛在 globals 的鍵名是帶前導底線的類別名稱
  const keys = new Set(
    [...Object.keys(gsap.core.globals()), ...Object.keys(gsap.plugins)].map((key) => key.toLowerCase().replace(/^_+/, '')),
  )
  for (const [label, key] of Object.entries(PLUGIN_KEYS)) plugins[label] = keys.has(key)
}

// 容器目前的捲動位置與可見高度。網頁用 window.scrollY，框用 scrollTop；只讀
function readScroll(container) {
  return container === window
    ? { position: window.scrollY, viewport: window.innerHeight }
    : { position: container.scrollTop, viewport: container.clientHeight }
}

// 執行一趟捲動並更新狀態區：呼叫前記錄捲動位置與時間，結果回來後再記錄一次，
// 距離與秒數都是實測值（被取代或停下時為實際走到的部分）
async function run(target, options = {}) {
  const container = options.container ?? window
  const startAt = performance.now()
  const start = readScroll(container)
  const result = await smoothScroll(target, options)
  const end = readScroll(container)
  status.pixels = Math.abs(end.position - start.position).toFixed(0)
  status.screens = (Math.abs(end.position - start.position) / end.viewport).toFixed(1)
  status.seconds = ((performance.now() - startAt) / 1000).toFixed(3)
  status.result = result
  status.log = [result, ...status.log].slice(0, 5)
  refreshStatus()
  updateChapterGap()
}

// 前往第 index 段；withFocus 為 true 時到達後把焦點移到該段
function goSection(index, withFocus) {
  run(sectionEls[index], withFocus ? { focusTo: sectionEls[index] } : {})
}

// 數字目的地：捲到 2.5 個畫面處
function goHalf() {
  run(window.innerHeight * 2.5)
}

// BACK TO TOP：目的地 0，焦點到第一段
function goTop() {
  run(0, { focusTo: sectionEls[0] })
}

// 模擬浮層：在框內捲到第 3 章，offset 為偏移量（px）
function goChapter(offset) {
  run(chapterEls[2], { container: overlayEl.value, offset })
}

// 模擬浮層：回框頂端
function goOverlayTop() {
  run(0, { container: overlayEl.value })
}

// 更新「第 3 章標題距框頂端」的實際 px（框捲動時與每趟結束後都會更新）
function updateChapterGap() {
  if (!overlayEl.value || !chapterEls[2]) return
  const gap = chapterEls[2].getBoundingClientRect().top - overlayEl.value.getBoundingClientRect().top
  chapterGap.value = gap.toFixed(1)
}

// 焦點改變（含 Tab）時更新狀態區的焦點描述
function onFocusChange() {
  status.active = describeElement(document.activeElement)
}

onMounted(() => {
  refreshStatus()
  updateChapterGap()
  document.addEventListener('focusin', onFocusChange)
})
onUnmounted(() => {
  document.removeEventListener('focusin', onFocusChange)
})
</script>

<style scoped lang="scss">
.dev-scroll {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  padding: 2rem var(--gutter);
  background-color: var(--color-white);
  color: var(--color-ink-950);
  font-family: var(--font-sans);
}

.dev-scroll__title {
  font-size: 1.5rem;
}

.dev-scroll__heading {
  font-size: 1.25rem;
}

.dev-scroll__panel {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.dev-scroll__section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-block-size: 100dvh;
  padding: var(--gutter);
  border: 1px solid var(--color-grid);
}

.dev-scroll__brief {
  font-family: var(--font-mono);
  font-size: 0.75rem;
}

.dev-scroll__row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.dev-scroll__button {
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--color-ink-950);
  background-color: var(--color-white);
  color: var(--color-ink-950);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  cursor: pointer;
}

.dev-scroll__list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  font-family: var(--font-mono);
  font-size: 0.875rem;
}

// 模擬浮層：固定高度、框內捲動；用 outline 畫框線，避免 border 影響位置量測
.dev-scroll__overlay {
  block-size: 60dvh;
  overflow-y: auto;
  outline: 1px solid var(--color-ink-950);
}

.dev-scroll__topbar {
  display: flex;
  align-items: center;
  block-size: 56px;
  padding-inline: var(--gutter);
  background-color: var(--color-grid);
  font-family: var(--font-mono);
  font-size: 0.75rem;
}

.dev-scroll__chapter {
  min-block-size: 60dvh;
  padding: var(--gutter);
  border-block-end: 1px solid var(--color-grid);
}

.dev-scroll__chapter-title {
  font-size: 1.125rem;
}
</style>
