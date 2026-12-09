<!--
  DevDialogPage：共用對話框 AppDialog（08）的開發用測試頁（網址 /dev/dialog/，只在 npm run dev 存在，build 不產生）。

  主要責任：
  1. 背景：五段 SectionShell（依 sections.js），每段至少一屏、可捲動，段內有幾張可聚焦的「假卡片」
     （點了就打開浮層，打開者就是那張卡片）與一個「打開選單」按鈕，捲到哪一段都能打開對話框。
     頁面上方（一般文件流，不黏住）是操作按鈕與「關閉紀錄」。
  2. 模擬手機選單：蓋滿全螢幕（寬 100%、高 100dvh）、方格紙、預設深色（可切換深淺）；
     內有 ×、5 個段落項目、ResumeButton。點段落項目有兩種做法：
     A 正常關閉（焦點回打開按鈕）後 smoothScroll 到段落並聚焦；B returnFocus=false 關閉後交給 smoothScroll。
  3. 模擬作品浮層：labelledby 命名、標題帶 data-dialog-start、點遮罩可關；1024 以上置中（寬 90vw，1440 以上 75vw），
     1024 以下全螢幕；內容很長，在浮層內捲動；內有 ×、3 張「小圖」（開大圖）、「模擬瀏覽器上一頁」
     （開大圖後 3 秒把浮層狀態改為關閉）。「模擬直接打開網址」：先讓焦點離開按鈕，打開時 returnFocus 指定背景
     Projects 第一張假卡片。
  4. 模擬大圖：label 命名、lockTarget 為浮層的對話框元素、內有 ×；放在浮層的內容裡（元件樹的下層）。
  5. 關閉紀錄：每個事件一行（最新在上，保留 15 行）；每次打開或關閉後的下一個畫面，記錄焦點所在元素、
     html 與浮層的行內 overflow、捲動位置。
  限制：不使用位置、變形等禁用 CSS；遮罩顏色用既有 Token 以 color-mix 半透明，不新增 Token。
  只供使用者與驗收 Agent 手動確認，不屬於正式網站。
-->
<template>
  <main class="dev-dialog">
    <header class="dev-dialog__panel">
      <h1 ref="pageTitleEl" class="dev-dialog__title" tabindex="-1">AppDialog 測試頁</h1>
      <p class="dev-dialog__hint">
        檢查重點：Tab 不會走到背景；Esc 只關最上層；背景不能捲、關閉後停在原位置；焦點回到打開者；
        macOS 設定「顯示捲軸：永遠」時打開不左右跳動。
      </p>
      <div class="dev-dialog__actions">
        <button type="button" class="dev-dialog__button" @click="openMenu">打開選單</button>
        <button type="button" class="dev-dialog__button" @click="openSheet">打開浮層</button>
        <button type="button" class="dev-dialog__button" @click="openDirect">模擬直接打開網址</button>
        <button type="button" class="dev-dialog__button" @click="menuDark = !menuDark">
          選單底色：{{ menuDark ? '深（點一下改淺）' : '淺（點一下改深）' }}
        </button>
        <button type="button" class="dev-dialog__button" @click="menuMode = menuMode === 'A' ? 'B' : 'A'">
          選單點段落：{{ menuMode === 'A' ? 'A 正常關閉後捲動' : 'B returnFocus=false 後捲動' }}
        </button>
      </div>
      <ol class="dev-dialog__log" aria-label="關閉紀錄">
        <li v-for="entry in logs" :key="entry.id" class="dev-dialog__log-item">{{ entry.text }}</li>
        <li v-if="!logs.length" class="dev-dialog__log-item">（尚無紀錄）</li>
      </ol>
    </header>

    <SectionShell v-for="section in sections" :id="section.id" :key="section.id">
      <div class="dev-dialog__content">
        <p class="dev-dialog__name">{{ section.name }}</p>
        <button type="button" class="dev-dialog__button" @click="openMenu">打開選單</button>
        <div class="dev-dialog__cards">
          <button v-for="n in 4" :key="n" type="button" class="dev-dialog__card" @click="openSheet">
            假卡片 {{ section.id }}-{{ n }}（點開浮層）
          </button>
        </div>
      </div>
    </SectionShell>

    <!-- 模擬手機選單 -->
    <AppDialog
      class="dev-dialog__menu grid-paper"
      :data-theme="menuDark ? 'dark' : undefined"
      label="選單（模擬）"
      :open="menuOpen"
      :return-focus="menuReturnFocus"
      @close-request="(reason) => onRequest('選單', reason, () => (menuOpen = false))"
      @closed="(reason) => onClosed('選單', reason, () => (menuOpen = false))"
    >
      <div class="dev-dialog__menu-inner">
        <button type="button" class="dev-dialog__button dev-dialog__close" aria-label="關閉選單" @click="closeMenu">
          ×
        </button>
        <ul class="dev-dialog__menu-list">
          <li v-for="section in sections" :key="section.id">
            <button type="button" class="dev-dialog__menu-item" @click="goToSection(section.id)">
              {{ section.navLabel ?? section.name }}
            </button>
          </li>
        </ul>
        <ResumeButton />
      </div>
    </AppDialog>

    <!-- 模擬作品浮層（大圖在它的內容裡，是元件樹中的下層） -->
    <AppDialog
      ref="sheetRef"
      class="dev-dialog__sheet"
      :labelledby="sheetTitleId"
      close-on-backdrop
      :open="sheetOpen"
      :return-focus="sheetReturnFocus"
      @close-request="(reason) => onRequest('浮層', reason, () => (sheetOpen = false))"
      @closed="(reason) => onClosed('浮層', reason, () => (sheetOpen = false))"
    >
      <div class="dev-dialog__sheet-inner">
        <button type="button" class="dev-dialog__button dev-dialog__close" aria-label="關閉浮層" @click="closeSheet">
          ×
        </button>
        <h2 :id="sheetTitleId" class="dev-dialog__sheet-title" data-dialog-start>浮層標題（開啟時焦點在這裡，不畫框）</h2>
        <div class="dev-dialog__thumbs">
          <button v-for="n in 3" :key="n" type="button" class="dev-dialog__thumb" @click="openLightbox">
            小圖 {{ n }}
          </button>
        </div>
        <button type="button" class="dev-dialog__button" @click="simulateBack">模擬瀏覽器上一頁（開大圖，3 秒後關浮層）</button>
        <p v-for="n in 24" :key="n" class="dev-dialog__paragraph">
          浮層內的長內容第 {{ n }} 段：浮層內可以捲動，背景不能捲動；大圖開著時浮層也不能捲動。
        </p>
      </div>

      <AppDialog
        class="dev-dialog__lightbox"
        label="大圖檢視（模擬）"
        :open="lightboxOpen"
        :lock-target="sheetRef?.el ?? null"
        @close-request="(reason) => onRequest('大圖', reason, () => (lightboxOpen = false))"
        @closed="(reason) => onClosed('大圖', reason, () => (lightboxOpen = false))"
      >
        <div class="dev-dialog__lightbox-inner">
          <button type="button" class="dev-dialog__button dev-dialog__close" aria-label="關閉大圖" @click="closeLightbox">
            ×
          </button>
          <p class="dev-dialog__lightbox-text">大圖（模擬）</p>
        </div>
      </AppDialog>
    </AppDialog>
  </main>
</template>

<script setup>
import { nextTick, onBeforeUnmount, ref, useId, watch } from 'vue'
import AppDialog from '@/components/AppDialog.vue'
import ResumeButton from '@/components/ResumeButton.vue'
import SectionShell from '@/components/SectionShell.vue'
import { sections } from '@/data/sections.js'
import { smoothScroll } from '@/composables/smoothScroll.js'

const menuOpen = ref(false)
const sheetOpen = ref(false)
const lightboxOpen = ref(false)
const menuDark = ref(true) // 選單是否深色底
const menuMode = ref('A') // 選單點段落的做法：A 正常關閉、B returnFocus=false
const menuReturnFocus = ref(null) // 選單關閉後的焦點設定（B 時為 false）
const sheetReturnFocus = ref(null) // 浮層關閉後的焦點設定（模擬直接打開網址時為背景的假卡片）

const sheetRef = ref(null) // 浮層的 AppDialog（取 expose 的 el 當大圖的 lockTarget）
const pageTitleEl = ref(null)
const sheetTitleId = `dev-dialog-sheet-title-${useId()}`

const logs = ref([]) // 關閉紀錄（最新在上，最多 15 行）
let logId = 0
let backTimer = 0 // 「模擬瀏覽器上一頁」的計時器

// 新增一行紀錄（最新在上，只保留 15 行）
function log(text) {
  const time = new Date().toLocaleTimeString('zh-TW', { hour12: false })
  logs.value = [{ id: ++logId, text: `${time} ${text}` }, ...logs.value].slice(0, 15)
}

// 用文字描述一個元素（標籤、id、第一個 class、開頭文字），方便在紀錄中辨認焦點在哪
function describe(el) {
  if (!el) return '（無）'
  const id = el.id ? `#${el.id}` : ''
  const cls = typeof el.className === 'string' && el.className ? `.${el.className.split(' ')[0]}` : ''
  const text = (el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 14)
  return `${el.tagName.toLowerCase()}${id}${cls}「${text}」`
}

// 目前狀態：焦點所在元素、html 與浮層的行內 overflow、捲動位置。只能在瀏覽器呼叫
function snapshot() {
  const overflowOf = (el) => (el ? el.style.getPropertyValue('overflow') || '空' : '—')
  return [
    `焦點：${describe(document.activeElement)}`,
    `html overflow：${overflowOf(document.documentElement)}`,
    `浮層 overflow：${overflowOf(sheetRef.value?.el)}`,
    `scrollY：${Math.round(window.scrollY)}`,
  ].join('｜')
}

// 某個對話框打開或關閉後，下一個畫面記錄一次狀態
function watchOpen(source, name) {
  watch(source, (isOpen) => {
    requestAnimationFrame(() => log(`${name}${isOpen ? '打開' : '關閉'}後 → ${snapshot()}`))
  })
}
watchOpen(menuOpen, '選單')
watchOpen(sheetOpen, '浮層')
watchOpen(lightboxOpen, '大圖')

// 收到 close-request：記錄後照做（關閉）
function onRequest(name, reason, close) {
  log(`${name}：要求關閉（${reason}）`)
  close()
}

// 收到 closed：記錄後把自己的狀態同步為關閉
function onClosed(name, reason, close) {
  log(`${name}：已經被關了（${reason}）`)
  close()
}

// 打開選單：關閉後的焦點用預設（回到打開者）
function openMenu() {
  menuReturnFocus.value = null
  menuOpen.value = true
}

// 按選單的 ×：記錄後關閉
function closeMenu() {
  log('選單：按 ×')
  menuOpen.value = false
}

// 打開浮層：關閉後的焦點用預設（回到打開者）
function openSheet() {
  sheetReturnFocus.value = null
  sheetOpen.value = true
}

// 按浮層的 ×：記錄後關閉
function closeSheet() {
  log('浮層：按 ×')
  sheetOpen.value = false
}

// 打開大圖（點小圖）
function openLightbox() {
  lightboxOpen.value = true
}

// 按大圖的 ×：記錄後關閉
function closeLightbox() {
  log('大圖：按 ×')
  lightboxOpen.value = false
}

// 模擬直接打開網址：焦點先離開按鈕、回到頁面開頭，關閉時指定回到背景 Projects 的第一張假卡片
function openDirect() {
  document.activeElement?.blur()
  pageTitleEl.value?.focus({ preventScroll: true })
  sheetReturnFocus.value = document.querySelector('#projects .dev-dialog__card')
  sheetOpen.value = true
}

// 模擬瀏覽器上一頁：先開大圖，3 秒後由程式把浮層狀態改為關閉（模擬 Router 關閉浮層）。
// 計時器在浮層因任何原因關閉時都會清掉（見下方 watch），所以 3 秒內重開浮層不會被誤關
function simulateBack() {
  lightboxOpen.value = true
  clearTimeout(backTimer)
  backTimer = setTimeout(() => {
    log('模擬上一頁：浮層狀態改為關閉')
    sheetOpen.value = false
  }, 3000)
}

// 選單點段落：A 先正常關閉（焦點回打開按鈕）；B 以 returnFocus=false 關閉。之後 smoothScroll 到段落並聚焦
async function goToSection(id) {
  menuReturnFocus.value = menuMode.value === 'B' ? false : null
  menuOpen.value = false
  await nextTick()
  const target = document.getElementById(id)
  if (target) smoothScroll(target, { focusTo: target })
}

// 浮層因任何原因關閉（×、Esc、遮罩、closed 事件、計時器本身）時，清掉「模擬上一頁」的計時器
watch(sheetOpen, (isOpen) => {
  if (!isOpen) clearTimeout(backTimer)
})

// 頁面卸載時清掉計時器
onBeforeUnmount(() => clearTimeout(backTimer))
</script>

<style scoped lang="scss">
.dev-dialog {
  font-family: var(--font-sans);
  color: var(--color-ink-950);
}

// 頁面上方的操作區（一般文件流，不黏住）
.dev-dialog__panel {
  display: grid;
  gap: 0.75rem;
  padding: 1.5rem var(--gutter);
  border-block-end: 1px solid var(--color-ink-950);
  background-color: var(--color-white);
}

.dev-dialog__title {
  font-size: 1.25rem;
}

.dev-dialog__hint {
  max-inline-size: 70ch;
  font-size: 0.875rem;
}

.dev-dialog__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.dev-dialog__button {
  min-block-size: var(--tap-min);
  padding: 0.25rem 0.75rem;
  border: 1px solid currentcolor;
  background-color: transparent;
  color: inherit;
  font-size: 0.875rem;
  cursor: pointer;
}

.dev-dialog__log {
  display: grid;
  gap: 0.125rem;
  min-block-size: 8rem;
  padding: 0.5rem 0.75rem;
  background-color: var(--color-purple-50);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  line-height: 1.5;
}

.dev-dialog__log-item {
  overflow-wrap: anywhere;
}

// 背景段落：至少一屏
.dev-dialog__content {
  display: grid;
  align-content: start;
  justify-items: start;
  gap: 1rem;
  min-block-size: 100dvh;
  padding-inline: var(--gutter);
  padding-block-start: var(--section-top);
}

.dev-dialog__name {
  font-family: var(--font-mono);
  font-size: 0.875rem;
  letter-spacing: var(--tracking-md);
  color: var(--color-purple-800);
}

.dev-dialog__cards {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
}

.dev-dialog__card {
  min-inline-size: 10rem;
  min-block-size: 6rem;
  padding: 0.75rem;
  border: 1px solid var(--color-ink-950);
  background-color: var(--color-purple-50);
  color: var(--color-ink-950);
  cursor: pointer;
}

[data-theme="dark"] .dev-dialog__name {
  color: var(--color-purple-300);
}

// 深色段（Contact）內的「打開選單」按鈕改白字，才看得見
[data-theme="dark"] .dev-dialog__content {
  color: var(--color-white);
}

// 選單：蓋滿全螢幕；底與格線由 .grid-paper 負責（data-theme 決定深淺），這裡不寫 background
.dev-dialog__menu {
  inline-size: 100%;
  block-size: 100dvh;
  color: var(--color-ink-950);

  &[data-theme="dark"] {
    color: var(--color-white);
  }
}

.dev-dialog__menu-inner {
  display: grid;
  align-content: start;
  justify-items: start;
  gap: 1.5rem;
  padding: 1rem var(--gutter);
}

.dev-dialog__menu-list {
  display: grid;
  gap: 0.5rem;
}

.dev-dialog__menu-item {
  min-block-size: var(--tap-min);
  padding: 0;
  border: 0;
  background-color: transparent;
  color: inherit;
  font-size: 1.5rem;
  font-weight: 700;
  cursor: pointer;
}

// 浮層：1024 以下全螢幕；1024 以上置中（位置由瀏覽器的最上層處理），寬 90vw、1440 以上 75vw，高度不超過畫面
.dev-dialog__sheet {
  inline-size: 100%;
  block-size: 100dvh;
  background-color: var(--color-white);
  color: var(--color-ink-950);

  // 遮罩：墨紫色（--color-ink-950）55% 半透明
  &::backdrop {
    background-color: color-mix(in srgb, var(--color-ink-950) 55%, transparent);
  }

  @include mq(sheet) {
    inline-size: 90vw;
    block-size: auto;
    max-block-size: 90dvh;
  }

  @include mq(wide) {
    inline-size: 75vw;
  }
}

.dev-dialog__sheet-inner {
  display: grid;
  justify-items: start;
  gap: 1rem;
  padding: 1rem var(--gutter) 2rem;
}

.dev-dialog__sheet-title {
  font-size: 1.5rem;
}

.dev-dialog__thumbs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.dev-dialog__thumb {
  inline-size: 8rem;
  aspect-ratio: 4 / 3;
  border: 1px solid var(--color-ink-950);
  background-color: var(--color-purple-300);
  color: var(--color-ink-950);
  cursor: pointer;
}

.dev-dialog__paragraph {
  max-inline-size: 60ch;
  font-size: 0.9375rem;
  line-height: 1.7;
}

// 大圖：蓋滿全螢幕（開在浮層上）
.dev-dialog__lightbox {
  inline-size: 100%;
  block-size: 100dvh;
  background-color: var(--color-ink-950);
  color: var(--color-white);
}

.dev-dialog__lightbox-inner {
  display: grid;
  justify-items: start;
  gap: 1rem;
  padding: 1rem var(--gutter);
}

.dev-dialog__lightbox-text {
  font-size: 1.5rem;
}

.dev-dialog__close {
  inline-size: var(--tap-min);
  padding: 0;
  font-size: 1.5rem;
}
</style>
