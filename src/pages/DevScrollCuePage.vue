<!--
  DevScrollCuePage：ScrollCue 的開發用測試頁（網址 /dev/scroll-cue/，只在 npm run dev 存在，build 不產生）。

  主要責任：
  1. 單獨的 Scroll Cue：SCROLL、NEXT 各一，目的地為本頁第 ③ 區塊開頭的捲動位置（數字，onMounted 後量出）。
  2. 圓框 hover 粗細切換鈕（1px／1.5px）：只在包住第 ① 項的容器上暫時設定 --scroll-cue-ring-hover，不改 Token。
  3. 模擬 About：三個假題目區塊與一個一般文件流的 Scroll Cue；點擊後由本頁把目前題目加一（只為模擬，
     不偵測捲動）；第 1、2 題為 SCROLL、第 3 題為 NEXT；另有「重設為第 1 題」。用來確認焦點不移、變 NEXT 時的通知。
  4. 連結模式：href 指向頁面底部的目標區塊；關閉 JS 時點了直接跳。
  5. 狀態列：減少動態、hover 條件的結果，以及目前焦點元素的描述（focusin 時更新）。
  6. 操作說明。
  限制：不放 ScrollCueDock（固定外層與淡出請在首頁確認）；箭頭由 ScrollCue 自己畫，本頁不另畫。
  只供使用者與驗收 Agent 手動確認，不屬於正式網站。
-->
<template>
  <main class="dev-scroll-cue">
    <h1 class="dev-scroll-cue__title">ScrollCue 測試頁</h1>

    <section class="dev-scroll-cue__panel" aria-label="操作說明">
      <h2 class="dev-scroll-cue__heading">操作說明</h2>
      <ul class="dev-scroll-cue__list">
        <li>固定在右下的外層與淡出請在首頁確認；本頁的 Scroll Cue 都在一般文件流，會隨頁面捲走。</li>
        <li>hover 與 Tab 聚焦：字、圓框、箭頭變紅橘，箭頭停在最低點；移開後箭頭從最低點接著浮。</li>
        <li>模擬 About：點三次，焦點應留在 Scroll Cue，第 3 題變 NEXT；若焦點在上面，應通知完整名稱。</li>
        <li>連結模式：關閉 JavaScript（npm run build 後 npm run preview）時點了直接跳到底部。</li>
      </ul>
    </section>

    <section class="dev-scroll-cue__panel" aria-label="狀態列">
      <h2 class="dev-scroll-cue__heading">⑤ 狀態列</h2>
      <ul class="dev-scroll-cue__list">
        <li>isMatched('reducedMotion')：{{ status.reduced }}</li>
        <li>isMatched('hover')：{{ status.hover }}</li>
        <li>目前焦點：{{ status.active }}</li>
      </ul>
    </section>

    <section class="dev-scroll-cue__panel" aria-label="單獨的 Scroll Cue">
      <h2 class="dev-scroll-cue__heading">① 單獨的 Scroll Cue（目的地：③ 開頭，數字）</h2>
      <div class="dev-scroll-cue__row" :style="{ '--scroll-cue-ring-hover': ringHover }">
        <ScrollCue kind="scroll" :to="aboutTop" />
        <ScrollCue kind="next" :to="aboutTop" />
      </div>
      <h2 class="dev-scroll-cue__heading">② 圓框 hover 粗細（目前 {{ ringHover }}）</h2>
      <div class="dev-scroll-cue__row">
        <button type="button" class="dev-scroll-cue__button" @click="ringHover = '1px'">1px</button>
        <button type="button" class="dev-scroll-cue__button" @click="ringHover = '1.5px'">1.5px</button>
      </div>
    </section>

    <section ref="aboutEl" class="dev-scroll-cue__panel" aria-label="模擬 About">
      <h2 class="dev-scroll-cue__heading">③ 模擬 About（目前第 {{ current }} 題）</h2>
      <div class="dev-scroll-cue__row">
        <ScrollCue :kind="current < 3 ? 'scroll' : 'next'" :to="aboutTarget" @click="advance" />
        <button type="button" class="dev-scroll-cue__button" @click="current = 1">重設為第 1 題</button>
      </div>
      <div
        v-for="n in 3"
        :id="`dev-question-${n}`"
        :key="n"
        :ref="(el) => (questionEls[n - 1] = el)"
        class="dev-scroll-cue__question"
      >
        假的題目區塊 {{ n }}（min-block-size: 100dvh）
      </div>
    </section>

    <section class="dev-scroll-cue__panel" aria-label="連結模式">
      <h2 class="dev-scroll-cue__heading">④ 連結模式（href）</h2>
      <p>關閉 JS 時點了直接跳到下方的目標區塊。</p>
      <div class="dev-scroll-cue__row">
        <ScrollCue href="#dev-scroll-cue-target" />
      </div>
    </section>

    <section id="dev-scroll-cue-target" class="dev-scroll-cue__target" aria-label="連結目標">
      <h2 class="dev-scroll-cue__heading">連結目標（頁面底部）</h2>
    </section>
  </main>
</template>

<script setup>
import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'
import ScrollCue from '@/components/ScrollCue.vue'
import { isMatched } from '@/composables/useMotion.js'

const aboutEl = ref(null) // 模擬 About 的區塊（量目的地用）
const questionEls = [] // 三個假題目區塊
const ringHover = ref('1.5px') // 第 ① 項容器暫時設定的圓框 hover 粗細
const current = ref(1) // 模擬 About 的目前題目 1～3
const aboutTop = ref(0) // ③ 區塊開頭的捲動位置（px）
const positions = reactive({ second: 0, third: 0, bottom: 0 }) // 模擬 About 的各目的地捲動位置

const status = reactive({ reduced: '—', hover: '—', active: '—' })

// 模擬 About 目前的目的地：第 1、2 題為下一題區塊，第 3 題為頁面底部
const aboutTarget = computed(() => {
  if (current.value === 1) return positions.second
  if (current.value === 2) return positions.third
  return positions.bottom
})

// 取得元素在整頁的捲動位置（px）。只能在瀏覽器呼叫
function pageTop(el) {
  return el ? el.getBoundingClientRect().top + window.scrollY : 0
}

// 量出各目的地的捲動位置。只能在 onMounted 之後呼叫
function measure() {
  aboutTop.value = pageTop(aboutEl.value)
  positions.second = pageTop(questionEls[1])
  positions.third = pageTop(questionEls[2])
  positions.bottom = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
}

// 模擬 About 被點擊：目前題目加一（最多到 3，只為模擬，不偵測捲動）
function advance() {
  if (current.value < 3) current.value += 1
}

// 把元素描述成「標籤.class」；沒有焦點元素時為 body（無焦點）。只能在瀏覽器呼叫
function describeElement(el) {
  if (!el || el === document.body) return 'body（無焦點）'
  const cls = typeof el.className === 'string' && el.className ? `.${el.className.split(/\s+/)[0]}` : ''
  return `${el.tagName.toLowerCase()}${cls}`
}

// 更新狀態列的焦點描述（focusin 與離開頁面焦點時）
function onFocusChange() {
  status.active = describeElement(document.activeElement)
}

onMounted(() => {
  measure()
  status.reduced = String(isMatched('reducedMotion'))
  status.hover = String(isMatched('hover'))
  onFocusChange()
  document.addEventListener('focusin', onFocusChange)
  window.addEventListener('resize', measure)
})
onUnmounted(() => {
  document.removeEventListener('focusin', onFocusChange)
  window.removeEventListener('resize', measure)
})
</script>

<style scoped lang="scss">
.dev-scroll-cue {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  padding: 2rem var(--gutter);
  background-color: var(--color-white);
  color: var(--color-ink-950);
  font-family: var(--font-sans);
}

.dev-scroll-cue__title {
  font-size: 1.5rem;
}

.dev-scroll-cue__heading {
  font-size: 1.125rem;
}

.dev-scroll-cue__panel {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.dev-scroll-cue__row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 1.5rem;
}

.dev-scroll-cue__list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  font-family: var(--font-mono);
  font-size: 0.875rem;
}

.dev-scroll-cue__button {
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--color-ink-950);
  background-color: var(--color-white);
  color: var(--color-ink-950);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  cursor: pointer;
}

.dev-scroll-cue__question {
  min-block-size: 100dvh;
  padding: var(--gutter);
  border: 1px solid var(--color-grid);
  font-family: var(--font-mono);
  font-size: 0.875rem;
}

.dev-scroll-cue__target {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-block-size: 50dvh;
  padding: var(--gutter);
  border: 1px solid var(--color-grid);
}
</style>
