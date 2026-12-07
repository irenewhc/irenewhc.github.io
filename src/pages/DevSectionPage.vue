<!--
  DevSectionPage：SectionShell／SectionEyebrow 的開發用測試頁（網址 /dev/section/，只在 npm run dev 存在，build 不產生）。

  主要責任：
  1. 依 sections.js 放五個 SectionShell（Contact 至少一屏），每段內容區用 --gutter、--section-top 留邊；
     About、Projects、Career、Contact 放眉標（淺色、深色都有）。
  2. 每段有「加一塊內容」「減一塊內容」按鈕；每塊高度故意不整齊，初始各段塊數不同，讓交界落在不同位置。
  3. 每段狀態列：段落頂端在整頁的位置、讀到的 --grid-size、--grid-origin、外框寫入的 --grid-paper-offset，
     以及檢查「(top + offset − origin) 是否為 gridSize 的整數倍」（✓／✗）。
     只讀取與檢查，不重寫外框的計算、不另外寫入格線位置。按鈕操作後等兩個畫面再讀；
     另有「重新讀取狀態」按鈕（調整視窗寬度後使用）。
  4. Hero 內有一個比畫面還寬的出血方塊，用來確認不會左右捲動。
  5. 簡短操作說明。
  只供使用者與驗收 Agent 手動確認，不屬於正式網站。
-->
<template>
  <main class="dev-section">
    <section class="dev-section__intro" aria-label="操作說明">
      <h1 class="dev-section__title">SectionShell 測試頁</h1>
      <ul class="dev-section__list">
        <li>每段的狀態列最後一項為 ✓ 表示整頁格線連續；✗ 表示這段的格線位置不對。</li>
        <li>按「加一塊內容」「減一塊內容」改變段落高度，等兩個畫面後狀態列自動更新，仍應全部 ✓。</li>
        <li>調整視窗寬度（含跨過 900px）後按「重新讀取狀態」，仍應全部 ✓。</li>
        <li>Hero 的出血方塊比畫面還寬：頁面不應出現左右捲動。</li>
        <li>觀察各段交界：不應出現矮格子，Hero 底部最後一格應漸變到 About 的深淺。</li>
      </ul>
      <button type="button" class="dev-section__button" @click="readAll">重新讀取狀態</button>
    </section>

    <SectionShell
      v-for="(section, index) in sections"
      :id="section.id"
      :key="section.id"
      :ref="(inst) => (shellRefs[section.id] = inst)"
      :full-screen="section.id === 'contact'"
    >
      <div class="dev-section__content">
        <SectionEyebrow v-if="section.id !== 'hero'" :number="pad(index)" :name="section.name.toUpperCase()" />
        <h2 class="dev-section__heading">{{ pad(index) }} — {{ section.name }}</h2>

        <div v-if="section.id === 'hero'" class="dev-section__bleed">出血方塊（120vw）</div>

        <div class="dev-section__row">
          <button type="button" class="dev-section__button" @click="change(section.id, 1)">加一塊內容</button>
          <button type="button" class="dev-section__button" @click="change(section.id, -1)">減一塊內容</button>
        </div>

        <div
          v-for="n in counts[section.id]"
          :key="n"
          class="dev-section__block"
          :style="{ blockSize: `${blockHeight(n)}px` }"
        >
          內容 {{ n }}（{{ blockHeight(n) }}px）
        </div>

        <ul class="dev-section__status">
          <li>段落頂端在整頁的位置：{{ status[section.id]?.top ?? '—' }} px</li>
          <li>--grid-size：{{ status[section.id]?.gridSize ?? '—' }}</li>
          <li>--grid-origin：{{ status[section.id]?.origin ?? '—' }}</li>
          <li>--grid-paper-offset：{{ status[section.id]?.offset ?? '—' }}</li>
          <li>(top + offset − origin) 是否為 gridSize 的整數倍：{{ status[section.id]?.ok ?? '—' }}</li>
        </ul>
      </div>
    </SectionShell>
  </main>
</template>

<script setup>
import { nextTick, onMounted, reactive } from 'vue'
import SectionShell from '@/components/SectionShell.vue'
import SectionEyebrow from '@/components/SectionEyebrow.vue'
import { sections } from '@/data/sections.js'

// 各段目前的內容塊數；初始各段不同，讓交界落在不同位置
const counts = reactive({ hero: 2, about: 3, projects: 5, career: 4, contact: 1 })
// 各段外框的元件實例（取 $el 讀狀態）
const shellRefs = {}
// 各段狀態：{ top, gridSize, origin, offset, ok }
const status = reactive({})

// 順序轉兩位數字串，例如 0 → '00'
function pad(index) {
  return String(index).padStart(2, '0')
}

// 第 n 塊的高度（px）：故意不整齊
function blockHeight(n) {
  return 37 + (n % 3) * 11
}

// 讀取一段的狀態並檢查格線；只讀取，不寫入任何格線位置。只能在瀏覽器呼叫
function readOne(id) {
  const el = shellRefs[id]?.$el
  if (!el) return
  const top = el.getBoundingClientRect().top + window.scrollY
  const style = getComputedStyle(el)
  const gridSize = parseFloat(style.getPropertyValue('--grid-size')) || 0
  const origin = parseFloat(style.getPropertyValue('--grid-origin')) || 0
  const rawOffset = el.style.getPropertyValue('--grid-paper-offset')
  const offset = parseFloat(rawOffset)
  let ok = '✗（外框尚未寫入偏移）'
  if (rawOffset && gridSize > 0) {
    const rest = (((top + offset - origin) % gridSize) + gridSize) % gridSize
    // 偏移已四捨五入為整數 px，容許 0.5px 的誤差
    ok = Math.min(rest, gridSize - rest) <= 0.5 ? '✓' : '✗'
  }
  status[id] = {
    top: top.toFixed(2),
    gridSize: gridSize || '—',
    origin,
    offset: rawOffset || '—',
    ok,
  }
}

// 讀取全部段落的狀態
function readAll() {
  sections.forEach((s) => readOne(s.id))
}

// 等 DOM 更新後再等兩個畫面（讓外框的重新計算完成），然後讀取全部狀態
async function readAfterFrames() {
  await nextTick()
  requestAnimationFrame(() => requestAnimationFrame(readAll))
}

// 加減某段的內容塊數（最少 0 塊），之後自動重讀狀態
function change(id, delta) {
  counts[id] = Math.max(0, counts[id] + delta)
  readAfterFrames()
}

onMounted(readAfterFrames)
</script>

<style scoped lang="scss">
.dev-section__intro {
  display: grid;
  justify-items: start;
  gap: 0.75rem;
  padding: 1.5rem var(--gutter);
  background-color: var(--color-purple-50);
  color: var(--color-ink-950);
  font-family: var(--font-sans);
}

.dev-section__title {
  font-size: 1.5rem;
}

.dev-section__list {
  padding-inline-start: 1.25rem;
  font-size: 0.875rem;
  line-height: 1.7;
}

.dev-section__content {
  display: grid;
  justify-items: start;
  gap: 1rem;
  padding-inline: var(--gutter);
  padding-block: var(--section-top) 3rem;
  color: var(--color-ink-950);
  font-family: var(--font-sans);

  [data-theme="dark"] & {
    color: var(--color-white);
  }
}

.dev-section__heading {
  font-size: 1.25rem;
}

.dev-section__row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.dev-section__button {
  padding: 0.4em 0.9em;
  border: 1px solid currentcolor;
  background-color: var(--color-page-bg);
  color: inherit;
  font-size: 0.875rem;
}

.dev-section__bleed {
  inline-size: 120vw;
  padding: 0.5rem var(--gutter);
  background-color: var(--color-purple-300);
  color: var(--color-ink-950);
  font-size: 0.875rem;
}

.dev-section__block {
  inline-size: min(100%, 24rem);
  padding: 0.25rem 0.5rem;
  border: 1px solid var(--color-purple-300);
  font-size: 0.75rem;
}

.dev-section__status {
  padding-inline-start: 1.25rem;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.6;
}
</style>
