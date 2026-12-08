<!--
  DevActiveSectionPage：段落偵測（07）的開發用測試頁（網址 /dev/active-section/，只在 npm run dev 存在，build 不產生）。

  主要責任：
  1. 呼叫 useActiveSection()，讀 useActiveSectionStore()，驗證判斷規則。
  2. 假導覽列（黏在頂端，禁用 CSS 例外 E1；高度 = --nav-bottom，直接示範導覽列下緣線）：
     顯示 current、isDark、isScrolled、首頁時的網址、是否找到標記、目前段落頂端距 35% 線 N px（正數＝線的下方）。
     isDark 時深色底白字，否則白底深字；isScrolled 時顯示底色，否則透明（只是示意，不代表 12 的樣式）。
     導覽列內也放操作按鈕：「Career 加高 200px」「還原 Career 高度」「移除標記／放回標記」。
  3. 五個假段落（依 sections.js 順序，用 SectionShell）：Hero、About、Projects 各至少一屏；
     Career 刻意矮（30dvh，加高按鈕在此基礎上增加）；Contact 至少一屏（full-screen）。
  4. Hero 內有 Hero 標記（data-nav-marker），在段落頂端往下 --section-top 處（用內容上方的留白推下來）。
  5. 簡短操作說明。
  頁面最外層 main 加 .grid-paper，讓假導覽列透明時看得到格線（同實際導覽列疊在方格紙上）。
  限制：本頁不是首頁路由，所以網址不會改；真實網址列請在首頁確認。
  只供使用者與驗收 Agent 手動確認，不屬於正式網站。
-->
<template>
  <main class="dev-active-section grid-paper">
    <header
      class="dev-active-section__nav"
      :class="{ 'is-dark': store.isDark, 'is-scrolled': store.isScrolled }"
    >
      <ul class="dev-active-section__status">
        <li>current：{{ store.current }}</li>
        <li>isDark：{{ store.isDark }}</li>
        <li>isScrolled：{{ store.isScrolled }}</li>
        <li>首頁網址：{{ homeUrl }}</li>
        <li>標記：{{ markerFound ? '找到' : '找不到' }}</li>
        <li>距 35% 線：{{ distance }} px</li>
      </ul>
      <div class="dev-active-section__actions">
        <button type="button" class="dev-active-section__button" @click="growCareer">Career 加高 200px</button>
        <button type="button" class="dev-active-section__button" @click="resetCareer">還原 Career 高度</button>
        <button type="button" class="dev-active-section__button" @click="toggleMarker">
          {{ markerOn ? '移除標記' : '放回標記' }}
        </button>
      </div>
    </header>

    <SectionShell v-for="(section, index) in sections" :id="section.id" :key="section.id" :full-screen="section.id === 'contact'">
      <div class="dev-active-section__content" :style="contentStyle(section.id)">
        <p v-if="section.id === 'hero' && markerOn" class="dev-active-section__marker" data-nav-marker>
          Hero 標記（data-nav-marker）
        </p>
        <p class="dev-active-section__name">{{ pad(index) }} — {{ section.name }}</p>
        <p v-if="section.id === 'hero'" class="dev-active-section__intro-text">
          操作說明：由上往下捲。isScrolled 應在 Hero 標記碰到假導覽列下緣時變 true；About 頂端到 35% 線時 current 變
          about；Career（矮）、Contact 依序切換；Contact 頂端碰到假導覽列下緣時 isDark 變 true。往回捲在相同位置切回。
          停在 Career 按「Career 加高 200px」不應捲動，current 與距離立即更新。移除標記後改用捲動 &gt; 0 判斷，
          主控台只會出現一次中文警告。
        </p>
      </div>
    </SectionShell>
  </main>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import SectionShell from '@/components/SectionShell.vue'
import { sections } from '@/data/sections.js'
import { useActiveSection } from '@/composables/useActiveSection.js'
import { useActiveSectionStore } from '@/stores/activeSection.js'

useActiveSection()
const store = useActiveSectionStore()

const careerExtra = ref(0) // Career 額外加高的 px
const markerOn = ref(true) // 是否放著 Hero 標記
const markerFound = ref(false) // 頁面上是否找得到標記（讀 DOM）
const distance = ref('—') // 目前段落頂端距 35% 線（正數＝線的下方）
let frameId = 0

// 首頁時的網址：hero → /，其他 → /#段落
const homeUrl = computed(() => (store.current === 'hero' ? '/' : `/#${store.current}`))

// 順序轉兩位數字串，例如 0 → '00'
function pad(index) {
  return String(index).padStart(2, '0')
}

// 各段內容區高度：Hero、About、Projects 至少一屏；Career 矮（30dvh ＋ 加高量）；Contact 由外框撐滿一屏
function contentStyle(id) {
  if (id === 'career') return { minBlockSize: `calc(30dvh + ${careerExtra.value}px)` }
  if (id === 'contact') return undefined
  return { minBlockSize: '100dvh' }
}

// 讀目前狀態：標記是否存在、目前段落頂端距 35% 線多少 px。只能在瀏覽器呼叫
function update() {
  markerFound.value = document.querySelector('[data-nav-marker]') !== null
  const ratio = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--active-section-line')) || 0.35
  const el = document.getElementById(store.current)
  distance.value = el ? Math.round(el.getBoundingClientRect().top - window.innerHeight * ratio) : '—'
}

// 排程下一個畫面更新狀態列（合併多次觸發）
function scheduleUpdate() {
  if (frameId) return
  frameId = requestAnimationFrame(() => {
    frameId = 0
    update()
  })
}

// Career 加高 200px
async function growCareer() {
  careerExtra.value += 200
  await nextTick()
  scheduleUpdate()
}

// 還原 Career 高度
async function resetCareer() {
  careerExtra.value = 0
  await nextTick()
  scheduleUpdate()
}

// 移除或放回 Hero 標記
async function toggleMarker() {
  markerOn.value = !markerOn.value
  await nextTick()
  scheduleUpdate()
}

onMounted(() => {
  update()
  window.addEventListener('scroll', scheduleUpdate, { passive: true })
  window.addEventListener('resize', scheduleUpdate)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', scheduleUpdate)
  window.removeEventListener('resize', scheduleUpdate)
  if (frameId) cancelAnimationFrame(frameId)
  frameId = 0
})
</script>

<style scoped lang="scss">
.dev-active-section {
  --grid-paper-opacity: 1; // 與 Hero 相同；格線從頁面頂端起算（--grid-paper-offset 用預設）

  font-family: var(--font-sans);
  color: var(--color-ink-950);
}

// 例外 E1：假導覽列黏在頂端，捲動測試時狀態一直看得到；高度 = --nav-bottom（導覽列下緣線）
.dev-active-section__nav {
  position: sticky;
  top: 0;
  z-index: var(--z-nav);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.25rem 1rem;
  block-size: var(--nav-bottom);
  padding-inline: var(--gutter);
  overflow-y: auto;
  background-color: transparent;
  color: var(--color-ink-950);
  font-family: var(--font-mono);
  font-size: 0.625rem;
  line-height: 1.3;

  &.is-scrolled {
    background-color: var(--color-white);
  }

  &.is-dark {
    background-color: var(--color-ink-950);
    color: var(--color-white);
  }
}

.dev-active-section__status {
  display: flex;
  flex-wrap: wrap;
  gap: 0 0.75rem;
}

.dev-active-section__status li {
  white-space: nowrap;
}

.dev-active-section__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
}

.dev-active-section__button {
  padding: 0.125rem 0.5rem;
  border: 1px solid currentcolor;
  background-color: transparent;
  color: inherit;
  font: inherit;
  white-space: nowrap;
  cursor: pointer;
}

.dev-active-section__content {
  display: grid;
  align-content: start;
  justify-items: start;
  gap: 1rem;
  padding-inline: var(--gutter);
  padding-block-start: var(--section-top);
}

.dev-active-section__name {
  font-family: var(--font-mono);
  font-size: 0.875rem;
  letter-spacing: var(--tracking-md);
  color: var(--color-purple-800);
}

.dev-active-section__intro-text {
  max-inline-size: 60ch;
  font-size: 0.875rem;
}

.dev-active-section__marker {
  padding: 0.25rem 0.5rem;
  background-color: var(--color-highlight);
  font-family: var(--font-mono);
  font-size: 0.75rem;
}

[data-theme="dark"] .dev-active-section__content {
  color: var(--color-white);
}

[data-theme="dark"] .dev-active-section__name {
  color: var(--color-purple-300);
}
</style>
