<!--
  CareerSection：首頁第四段「職涯軌跡與技能」（工作單 10）。

  主要責任：
  1. 以 SectionShell（id="career"）為外框，放眉標「03 // CAREER & SKILLS」、h2 標題、職涯時間軸與技能區。
  2. 兩種版面都寫進 HTML（P1），CSS 依寬度只顯示一種：900px 以上為橫向時間軸＋WHY／WHAT／HOW 三欄技能，
     900px 以下為直式手風琴＋技能總表。不用 JS 判斷寬度，預先產生的 HTML 一開始就是正確版面；
     另一種版面是 display: none，螢幕閱讀器不會念。
  3. 狀態只有兩個：selected（最後選中的節點索引，一定有值，開頁為 0＝最新）、expanded（手機是否展開 selected，開頁為 true）。
     橫向版顯示 selected；手風琴在 expanded 為 true 時展開 selected。
  4. 操作：
     - 橫向版：滑鼠移入（只在可 hover 的裝置）、點擊、聚焦都呼叫 selectNode；已選中的節點再碰不重畫。
     - 手風琴：點節點；已展開的再點會收起；切換到橫向版時回到最後一次選中的節點。
     - 段落偵測（useActiveSectionStore）：從上方段落進入 Career，或還沒畫過時，畫一次筆刷（B3+）。
  5. 職稱筆刷只放在選中（或展開）的節點（v-if），以函式 ref 依索引收集；
     換節點時舊筆刷元件隨 v-if 移除（直接消失），新元件掛好後（nextTick）才呼叫 draw()。
     兩種版面目前存在的筆刷都畫，切換寬度時已經完整。
  6. 內容最後放 ChevronCue（Career → Contact 的箭頭標示，工作單 11）：外層 .career-section__cue 靠右，
     sticky 停在畫面右下（bottom: --scroll-cue-bottom；禁用 CSS 例外 P11）：Career 一進畫面就看得到，
     捲到 Career 底部時回到內容最後、跟著滑走。
     出現時機（追加 14）：cueShown＝段落偵測的 current 為 career，而且若 ALL SKILLS 區塊正在顯示（手機版面），
     其頂端已到畫面 50%（CUE_ALL_SKILLS_LINE）；ALL SKILLS 沒顯示（900px 以上）時只看 current。
     量測在 onMounted 之後：scroll（passive）、resize 與 current 改變時，以 requestAnimationFrame 合併到下一個畫面才量；
     不用觀察器，也不判斷寬度（以 ALL SKILLS 是否顯示為準）。
  限制：
  - 禁用 CSS 例外只有三項（工作單批准）：選中圓點的 transform 縮放、手風琴展開箭頭的 transform 旋轉，各自只過渡 transform；
    P11：.career-section__cue 的 position: sticky（ChevronCue 停在畫面右下，工作單 11 追加 2）。
  - 時間軸與手風琴的線用背景漸層畫，不用定位、負 margin 或 :nth-child()。
  - 橫向版節點聚焦不顯示焦點框，以選中樣子表示（外框透明，Windows 高對比模式仍看得到）；手風琴按鈕維持瀏覽器預設焦點框。
  - 外框的 background 不能寫簡寫（會蓋掉格線）；版面樣式寫在 .career-section。
  - window、document 與段落偵測的監聽只在 onMounted 之後使用（vite-ssg 建置時沒有瀏覽器）。
  - 節點補充說明（note）為空字串時，橫向版仍輸出空元素保留高度，手風琴不輸出。
-->
<template>
  <SectionShell id="career" class="career-section">
    <SectionEyebrow number="03" name="CAREER & SKILLS" />
    <h2 class="career-section__title">換工具，<br>不換問句。</h2>

    <!-- 橫向版（900px 以上顯示） -->
    <div class="career-section__wide">
      <ol class="career-section__timeline">
        <li
          v-for="(job, i) in career"
          :key="job.title"
          :class="['career-section__node', { 'is-active': selected === i }]"
        >
          <button
            class="career-section__node-button"
            type="button"
            :aria-pressed="String(selected === i)"
            @mouseenter="onHover(i)"
            @focus="selectNode(i)"
            @click="selectNode(i)"
          >
            <span class="career-section__dot" aria-hidden="true"></span>
            <span class="career-section__period">{{ job.period }}</span>
            <span class="career-section__node-title">
              <HighlighterBrush
                v-if="selected === i"
                :ref="(el) => setBrush(wideBrushes, i, el)"
                shape="career"
                class="career-section__brush career-section__brush--wide"
              >{{ job.title }}</HighlighterBrush>
              <template v-else>{{ job.title }}</template>
            </span>
            <span class="career-section__note">{{ job.note }}</span>
            <span class="sr-only career-section__skills-text">相關技能：{{ job.skills.join('、') }}</span>
          </button>
        </li>
      </ol>

      <div class="career-section__groups">
        <div v-for="group in skillGroups" :key="group.key" class="career-section__group">
          <p class="career-section__label">{{ group.key }} · {{ group.en }}</p>
          <h3 class="career-section__group-title">{{ group.title }}</h3>
          <p class="career-section__group-text">{{ group.description }}</p>
          <ul class="career-section__chips career-section__chips--wide">
            <li
              v-for="skill in group.skills"
              :key="skill"
              :class="['career-section__chip', 'career-section__chip--wide', { 'is-active': selectedSkills.includes(skill) }]"
            >{{ skill }}</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 手風琴（900px 以下顯示） -->
    <div class="career-section__narrow">
      <ol class="career-section__accordion">
        <li
          v-for="(job, i) in career"
          :key="job.title"
          :class="[
            'career-section__item',
            {
              'is-active': isOpen(i),
              'career-section__item--first': i === 0,
              'career-section__item--last': i === career.length - 1,
            },
          ]"
        >
          <button
            class="career-section__item-button"
            type="button"
            :aria-expanded="String(isOpen(i))"
            :aria-controls="panelId(i)"
            @click="toggleItem(i)"
          >
            <span class="career-section__dot" aria-hidden="true"></span>
            <span class="career-section__period">{{ job.period }}</span>
            <span class="career-section__node-title">
              <HighlighterBrush
                v-if="isOpen(i)"
                :ref="(el) => setBrush(narrowBrushes, i, el)"
                shape="career"
                class="career-section__brush career-section__brush--narrow"
              >{{ job.title }}</HighlighterBrush>
              <template v-else>{{ job.title }}</template>
            </span>
            <svg
              class="career-section__chevron"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
              focusable="false"
            ><path d="M6 9l6 6l6 -6" /></svg>
          </button>
          <div :id="panelId(i)" class="career-section__panel" :hidden="!isOpen(i)">
            <p v-if="job.note" class="career-section__note">{{ job.note }}</p>
            <ul class="career-section__chips">
              <li v-for="skill in job.skills" :key="skill" class="career-section__chip career-section__chip--panel">{{ skill }}</li>
            </ul>
          </div>
        </li>
      </ol>

      <div ref="allEl" class="career-section__all">
        <p class="career-section__label">ALL SKILLS</p>
        <div class="career-section__all-groups">
          <div v-for="group in skillGroups" :key="group.key">
            <h3 class="career-section__all-title">{{ group.key }} · {{ group.title }}</h3>
            <p class="career-section__all-text">{{ group.description }}</p>
            <ul class="career-section__chips">
              <li v-for="skill in group.skills" :key="skill" class="career-section__chip">{{ skill }}</li>
            </ul>
          </div>
        </div>
      </div>
    </div>

    <div class="career-section__cue">
      <ChevronCue :shown="cueShown" />
    </div>
  </SectionShell>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue'
import SectionShell from '@/components/SectionShell.vue'
import SectionEyebrow from '@/components/SectionEyebrow.vue'
import HighlighterBrush from '@/components/HighlighterBrush.vue'
import ChevronCue from '@/components/ChevronCue.vue'
import { career, skillGroups } from '@/data/career.js'
import { sections } from '@/data/sections.js'
import { isMatched } from '@/composables/useMotion.js'
import { useActiveSectionStore } from '@/stores/activeSection.js'

// ALL SKILLS 頂端到達畫面 50%（11 使用者決定）：手機版面中，ChevronCue 要等它到這條線才顯示
const CUE_ALL_SKILLS_LINE = 0.5

const sectionStore = useActiveSectionStore()
const allEl = ref(null) // ALL SKILLS 區塊（手機版面才顯示）
const cueShown = ref(true) // ChevronCue 是否顯示；掛載前一律顯示
let cueFrame = 0 // 量測排程的 requestAnimationFrame id
let stopCueWatch = null // current 改變監聽的停止函式

const selected = ref(0) // 最後選中的節點索引，一定有值，開頁為最新
const expanded = ref(true) // 手機是否展開 selected
const uid = useId() // 手風琴展開區 id 的前綴（SSR 與 hydration 一致）

// 兩種版面的筆刷元件，依節點索引收集（函式 ref；只有選中或展開的節點有）。
// 不用單一變數：換節點時新元件可能比舊元件先掛上，單一變數會被舊元件的「移除」蓋成空值
const wideBrushes = []
const narrowBrushes = []
let hasDrawn = false // 是否畫過任何一次筆刷（B3+：還沒畫過時，從下方回來也畫一次）
let stopSectionWatch = null // 段落偵測監聽的停止函式

// 選中節點的技能名稱（橫向版據此刷黃）
const selectedSkills = computed(() => career[selected.value].skills)

// 手風琴的第 i 個節點是否展開中
function isOpen(i) {
  return expanded.value && selected.value === i
}

// 手風琴展開區的 id（與按鈕的 aria-controls 對應）
function panelId(i) {
  return `${uid}-career-panel-${i}`
}

// 函式 ref 的收集：元件掛上時記下，移除時（el 為 null）清掉該索引
function setBrush(list, i, el) {
  list[i] = el ?? null
}

// 畫筆刷：兩種版面目前存在的筆刷都畫（看不到的那一個也畫，切換寬度時已經完整）。只能在瀏覽器呼叫
function drawBrushes() {
  hasDrawn = true
  wideBrushes[selected.value]?.draw()
  narrowBrushes[selected.value]?.draw()
}

// 橫向版選節點：已選中的忽略（不重畫）；否則選中並展開，新筆刷元件掛好後（下一個 tick）才畫
function selectNode(i) {
  if (selected.value === i) return
  selected.value = i
  expanded.value = true
  nextTick(drawBrushes)
}

// 橫向版滑鼠移入：只在可 hover 的裝置才算選取
function onHover(i) {
  if (isMatched('hover')) selectNode(i)
}

// 手風琴點節點：已展開的收起（筆刷元件隨 v-if 移除）；選中但收起的再展開；其他節點選中並展開
function toggleItem(i) {
  if (selected.value === i && expanded.value) {
    expanded.value = false
    return
  }
  selected.value = i
  expanded.value = true
  nextTick(drawBrushes)
}

// 段落在 sections.js 的順序（找不到時為 -1）
function sectionIndex(id) {
  return sections.findIndex((item) => item.id === id)
}

// 監聽目前段落（B3+）：只在瀏覽器建立。
// 變成 career 時，前一段在它上方（從上方來）或還沒畫過就畫；建立時若已經是 career，視為從上方來，直接畫一次
onMounted(() => {
  const store = useActiveSectionStore()
  if (store.current === 'career') drawBrushes()
  stopSectionWatch = watch(
    () => store.current,
    (now, before) => {
      if (now !== 'career') return
      if (sectionIndex(before) < sectionIndex('career') || !hasDrawn) drawBrushes()
    },
  )
})

// 重新計算 ChevronCue 是否顯示：current 為 career，且（ALL SKILLS 正在顯示時）其頂端已到畫面 50%。
// 副作用：改 cueShown；只能在瀏覽器（onMounted 之後）呼叫
function updateCue() {
  cueFrame = 0
  const all = allEl.value
  const allVisible = Boolean(all) && all.getClientRects().length > 0
  cueShown.value =
    sectionStore.current === 'career' &&
    (!allVisible || all.getBoundingClientRect().top <= window.innerHeight * CUE_ALL_SKILLS_LINE)
}

// 排程量測：同一個畫面內多次呼叫只量一次（合併到下一個畫面）
function scheduleCue() {
  if (cueFrame) return
  cueFrame = window.requestAnimationFrame(updateCue)
}

// 掛載後立刻量一次，並在捲動（passive）、視窗大小與 current 改變時重算
onMounted(() => {
  updateCue()
  window.addEventListener('scroll', scheduleCue, { passive: true })
  window.addEventListener('resize', scheduleCue)
  stopCueWatch = watch(() => sectionStore.current, scheduleCue)
})

onBeforeUnmount(() => {
  stopSectionWatch?.()
  stopSectionWatch = null
  stopCueWatch?.()
  stopCueWatch = null
  window.removeEventListener('scroll', scheduleCue)
  window.removeEventListener('resize', scheduleCue)
  window.cancelAnimationFrame(cueFrame)
  cueFrame = 0
})
</script>

<style scoped lang="scss">
// 外框內距：左右 --gutter、上方 --section-top、下方桌機 77px／手機 68px（原 116／102 的三分之二，11 使用者決定）。不寫 background 簡寫
.career-section {
  padding-inline: var(--gutter);
  padding-block: var(--section-top) 68px;

  @include mq(nav) {
    padding-block-end: 77px;
  }
}

// 箭頭標示（ChevronCue 的外層）：靠右，sticky 停在畫面右下（禁用 CSS 例外 P11）。
// 沒有上方外距：標示停在內容最後，Career 捲到底時它就在內容最後面
.career-section__cue {
  position: sticky;
  bottom: var(--scroll-cue-bottom);
  display: flex;
  justify-content: flex-end;
}

// 標題（DESIGN 字級表 Title）：眉標下緣 → 標題上緣 手機 8px、桌機 28px
.career-section__title {
  margin-block-start: 8px;
  font-size: 2rem;
  font-weight: 700;
  line-height: 44px;
  color: var(--color-ink-950);

  @include mq(nav) {
    margin-block-start: 28px;
    font-size: 3rem;
    line-height: 60px;
  }
}

// 版面切換（P1）：兩份 HTML，寬度決定只顯示一種
.career-section__wide {
  display: none;

  @include mq(nav) {
    display: block;
  }
}

.career-section__narrow {
  @include mq(nav) {
    display: none;
  }
}

// ---- 兩種版面共用 ----

// 按鈕重設（外觀由節點自己決定）
.career-section__node-button,
.career-section__item-button {
  display: grid;
  inline-size: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  background-color: transparent;
  color: inherit;
  font: inherit;
  text-align: start;
  cursor: pointer;
}

// 圓點：尺寸與放大倍率由所在版面的 --career-dot、--career-dot-scale 決定
// 禁用 CSS 例外（工作單 10）：選中時 transform 縮放，只過渡 transform，不改版面、不推動旁邊的字
.career-section__dot {
  inline-size: var(--career-dot);
  block-size: var(--career-dot);
  border: 1.5px solid var(--color-ink-950);
  border-radius: 50%;
  background-color: var(--color-page-bg); // 白底蓋住時間軸的線
  transition: transform var(--duration-fast) var(--ease-pop);
}

.career-section__node.is-active .career-section__dot,
.career-section__item.is-active .career-section__dot {
  border-color: var(--color-signal);
  background-color: var(--color-signal);
  transform: scale(var(--career-dot-scale));
}

// 期間（Mono Medium 12／16）
.career-section__period {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 16px;
  letter-spacing: var(--tracking-sm);
  color: var(--color-purple-800);
}

// 職稱：行高不加單位 1.45；字級字重依版面與狀態在下方設定
.career-section__node-title {
  font-weight: 500;
  line-height: 1.45;
  color: var(--color-ink-950);
}

// 補充說明（Caption Regular 14／20）
.career-section__note {
  font-size: 0.875rem;
  line-height: 20px;
  color: var(--color-purple-900);
}

// 技能方塊：內距用 em（0.5714em／1.1429em），行高 17／14 em（14px 時 17px）
.career-section__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.career-section__chips--wide {
  gap: 8px;
}

.career-section__chip {
  padding: 0.5714em 1.1429em;
  border: 1px solid var(--color-purple-300);
  color: var(--color-purple-800);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: calc(17 / 14);
}

// 技能總表與標籤（Mono Bold 12／16）
.career-section__label {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 16px;
  letter-spacing: var(--tracking-md);
  color: var(--color-purple-800);
}

// 筆刷位置（設在筆刷元件的 class 上）
.career-section__brush--wide {
  --brush-x: -0.214em;
  --brush-y: 0.75em;
  --brush-width: 107%;
  --brush-height: 0.786em;
}

.career-section__brush--narrow {
  --brush-x: -0.25em;
  --brush-y: 0.95em;
  --brush-width: 120%;
  --brush-height: 0.6em;
}

// ---- 橫向版（900 以上） ----

// 選中字級：900 時 20px，漸變到 1200 的 28px；平常＝選中 × 6／7，最小 20px（元件內的 CSS 變數，不是 Token）
.career-section__timeline {
  --career-dot: 11px;
  --career-dot-scale: 1.2727; // 14 ÷ 11
  --career-title-active: clamp(1.25rem, calc(1.25rem + (100vw - 900px) * 8 / 300), 1.75rem);
  --career-title-normal: max(1.25rem, calc(var(--career-title-active) * 6 / 7));

  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  margin-block-start: 52px;
}

// 橫線：每個節點用背景漸層畫 1px，垂直置中於圓點，節點之間沒有空隙，接成一條從第一個圓點到內容右緣的線
.career-section__node {
  background-image: linear-gradient(var(--color-ink-950), var(--color-ink-950));
  background-repeat: no-repeat;
  background-size: 100% 1px;
  background-position: 0 calc((var(--career-dot) - 1px) / 2);
}

// 按鈕五列：圓點、期間、職稱、補充說明（螢幕閱讀器文字與補充說明放同一格，不多占一列）
.career-section__node-button {
  justify-items: start;
  outline: 2px solid transparent; // 蓋掉預設藍框；透明而非 none，讓 Windows 高對比模式仍顯示外框（以選中樣子表示聚焦）

  &:focus-visible {
    outline-color: transparent;
  }

  .career-section__dot {
    grid-row: 1;
  }

  .career-section__period {
    grid-row: 2;
    margin-block-start: 14px;
  }

  .career-section__node-title {
    grid-row: 3;
    margin-block-start: 6px;
    font-size: var(--career-title-normal);
    white-space: nowrap;
  }

  // 平常透明、選中時淡入（新的淡入、舊的瞬間消失）；壓在筆刷上（Grid 子元素，不需定位）
  .career-section__note {
    grid-row: 4;
    min-block-size: 20px; // 空字串時保留一行高度
    margin-block-start: 6px;
    z-index: var(--z-over-brush);
    opacity: 0;
  }

  .career-section__skills-text {
    grid-row: 4;
  }
}

.career-section__node.is-active {
  .career-section__node-title {
    font-size: var(--career-title-active);
    font-weight: 700;
  }

  .career-section__note {
    opacity: 1;
    transition: opacity var(--duration-base) var(--ease-standard);
  }
}

// 三欄技能
.career-section__groups {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-block-start: 45px;
  padding-block-start: 23px;
  border-block-start: 1px solid var(--color-purple-300);
}

.career-section__group {
  padding-block: 4px 66px;
  padding-inline-end: 32px;
}

// 第 2、3 欄左側直線：相鄰選擇器（線 1px＋左內距 31px＝32px）
.career-section__group + .career-section__group {
  padding-inline-start: 31px;
  border-inline-start: 1px solid var(--color-purple-300);
}

.career-section__group-title {
  margin-block-start: 8px;
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 32px;
  color: var(--color-ink-950);
}

.career-section__group-text {
  margin-block-start: 12px;
  font-size: 1rem;
  line-height: 28px;
  color: var(--color-purple-900);
}

.career-section__chips--wide {
  margin-block-start: 16px;
}

// 橫向版技能方塊：未選中節點的技能 60%，選中節點的技能刷黃；全部瞬間、不加過渡
.career-section__chip--wide {
  font-size: 0.875rem;
  opacity: 0.6;

  &.is-active {
    border-color: var(--color-ink-950);
    background-color: var(--color-highlight);
    color: var(--color-ink-950);
    font-weight: 700;
    opacity: 1;
  }
}

// ---- 手風琴（900 以下） ----

.career-section__accordion {
  --career-dot: 9px;
  --career-dot-scale: 1.3333; // 12 ÷ 9

  margin-block-start: 26px;
}

// 直線：每個節點用背景漸層畫 1px（上一個圓點中心到下一個圓點中心），圓點中心在期間那一行的正中（8px）
// 第一個節點從圓點中心起、最後一個節點到圓點中心止；節點之間沒有空隙（間距用內距）
.career-section__item {
  --career-line-start: 0px;
  --career-line-end: 100%;

  padding-block-end: 21px;
  background-image: linear-gradient(var(--color-ink-950), var(--color-ink-950));
  background-repeat: no-repeat;
  background-size: 1px calc(var(--career-line-end) - var(--career-line-start));
  background-position: 3.5px var(--career-line-start); // 圓點欄 8px 的正中
}

.career-section__item.is-active {
  padding-block-end: 32px;
}

.career-section__item--first {
  --career-line-start: 8px;
}

// 最後一個節點 → 分隔線 29px（展開中的數值工作單沒有另外列出，一律 29px）
.career-section__item.career-section__item--last {
  --career-line-end: 8px;

  padding-block-end: 29px;
}

// 按鈕：兩欄（圓點欄 8px、間距 18px、文字欄）
.career-section__item-button {
  grid-template-columns: 8px minmax(0, 1fr);
  column-gap: 18px;

  .career-section__dot {
    grid-column: 1;
    grid-row: 1;
    place-self: center; // 9px 在 8px 欄內置中，左右各凸出 0.5px
  }

  .career-section__period {
    grid-column: 2;
    grid-row: 1;
  }

  .career-section__node-title {
    grid-column: 2;
    grid-row: 2;
    margin-block-start: 3px;
    padding-inline-end: 24px; // 右側留給箭頭（16px＋間距 8px），職稱很長時在箭頭前折行，不會壓到箭頭
    font-size: 1.25rem;
  }

  .career-section__chevron {
    grid-column: 2;
    grid-row: 2;
    place-self: center end;
  }
}

.career-section__item.is-active .career-section__node-title {
  font-weight: 700;
}

// 箭頭 16×16；展開中瞬間換色，並旋轉 180 度（禁用 CSS 例外，工作單 10：只過渡 transform）
.career-section__chevron {
  inline-size: 16px;
  block-size: 16px;
  color: var(--color-purple-300);
  transition: transform var(--duration-base) var(--ease-standard);
}

.career-section__item.is-active .career-section__chevron {
  color: var(--color-signal);
  transform: rotate(180deg);
}

// 展開區：縮排到文字欄（8px＋18px）；display 寫在這裡會蓋掉 hidden，所以另外處理
.career-section__panel {
  display: grid;
  margin-block-start: 9px;
  padding-inline-start: 26px;

  &[hidden] {
    display: none;
  }

  // 第一個元素壓在筆刷上（Grid 子元素，不需定位）
  .career-section__note,
  .career-section__chips {
    z-index: var(--z-over-brush);
  }
}

.career-section__note + .career-section__chips {
  margin-block-start: 9px;
}

// 展開技能：紫黑細框，不刷黃
.career-section__chip--panel {
  border-color: var(--color-ink-950);
  color: var(--color-ink-950);
}

// 技能總表
.career-section__all {
  padding-block-start: 19px;
  border-block-start: 1px solid var(--color-purple-300);
}

.career-section__all-groups {
  display: grid;
  gap: 42px;
  margin-block-start: 12px;
}

.career-section__all-title {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 16px;
  letter-spacing: var(--tracking-sm);
  color: var(--color-purple-800);
}

.career-section__all-text {
  margin-block-start: 4px;
  font-size: 0.875rem;
  line-height: 20px;
  color: var(--color-purple-900);
}

.career-section__all-text + .career-section__chips {
  margin-block-start: 8px;
}
</style>
