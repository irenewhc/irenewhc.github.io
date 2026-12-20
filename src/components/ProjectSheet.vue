<!--
  ProjectSheet：作品浮層（工作單 15；Figma 桌機 5:132／39:502、手機 95:629／95:704、註解 5:257）。只負責外觀、章節導覽與開關動畫；
  網址、開關時機與背景長卷由 ProjectsSection 負責（路由是唯一的狀態來源）。

  主要責任：
  1. 根為 AppDialog（原生對話框，名稱指向問句 #project-sheet-question，點遮罩可關）：[open] 時 display: grid，
     由上而下三列：標頭、TOP＋圓點（1024 以下）、捲動框；桌機章節圓點以 Grid 同格疊放在右側，不用 absolute／fixed：
     - 標頭在捲動框上方（grid 上一列），任何寬度都固定看得到：1024 以上為編號＋× CLOSE；以下為編號＋×，問句捲出後編號淡換成
       「→ 章節名＋問句一行」，這時點標頭空白處捲回頂端並把焦點移到問句。
     - 捲動框 .project-sheet__scroller（內部捲動、overscroll-behavior: contain）；大圖的 lockTarget 與章節跳轉的 container 都是它。
     - 1024 以上：章節圓點直排疊在右側。
     - 1024 以下：標頭下方固定一排 TOP＋章節圓點（grid 第二列，一直看得到；捲到一半才滑出來會蓋住內文、看起來跳一下）。
       TOP 捲回頂端（第 1 章上面還有問句與資訊表，第 1 顆圓點到不了）；只有 1 章時只有 TOP。
       還沒捲到第 1 章時標示 TOP（紅橘），圓點都不標示。
  2. 內容：左欄（問句＋筆刷、導言、前往作品網站、資訊表 ROLE／TIME／STACK、封面）與右欄（章節）；沒寫的資料整塊不出現。
     資料一律文字插值。圖片寫 width／height 1600×1000、loading="lazy"、alt；點封面或章節小圖開大圖（ProjectLightbox，放在本元件裡）。
  3. 左欄（1024 以上）position: sticky（白名單）：inset-block-start 由 JS 量高度後寫入 --sheet-sticky-top（E2，stickyTop）；
     封面寬度一律撐滿左欄，畫面矮時依剩餘空間降低高度、上下裁切（寫入 --sheet-cover-height，coverHeight；高最小 160，點開大圖看完整）。ResizeObserver 觀察捲動框與內容。
  4. 章節圓點：目前章節 activeChapter（標題頂端到捲動框上方 30% 的最後一章；最頂端為第 1 章，捲到底為最後一章）；點擊以 smoothScroll 跳章
     （桌機 offset 為上內距；手機直接貼齊捲動框頂端），焦點移到該章。點了哪顆就標示哪顆，直到訪客自己捲動（pinned）。只有 1 章或內容不用捲動時不顯示。
  5. 動畫（E1）：playOpen／playClose 動根元素（AppDialog 的 el）：整張內容等比例縮小到卡片寬度，以 clip-path 只露出與卡片同高的上段，
     由卡片的位置與傾斜放大到定位並轉正（openingFrame），關閉反向（關閉當下由使用處重新量卡片）。遮罩（::backdrop）以 class 切換＋
     CSS 淡入淡出（--duration-sheet-open／close）。直接打開（沒有卡片資料）只有浮層淡入，遮罩直接出現。減少動態直接出現與消失。
     打開完成後清掉所有行內樣式再畫問句筆刷（draw）；打開前筆刷先 hide。
     關閉的後段（REVEAL_AT 起）浮層淡出、露出底下的卡片，內容才不會等縮完才突然換回來。
  6. 開始關閉時大圖開著就立刻一起關（closeLightboxNow，不還焦點）；大圖開著時按 Esc 只關大圖。

  props：project（資料一筆；沒有時只輸出空的對話框）、index（第幾張，0 起算）、open（必填）、returnFocus（同 AppDialog）。
  emits：close-request（×、Esc、遮罩）、closed（瀏覽器強制關閉）。
  expose：playOpen(card, { resume })、playClose(card, { onReveal })、killMotion()、resetMotion()、closeLightboxNow()、el（對話框元素）。
  card 為 { cx, cy, width, height, tilt }（卡片中心、尺寸與傾斜角；沒有時表示直接打開），由 ProjectsSection 量得。

  元件變數（不是 Token；矮螢幕收緊值集中在 .project-sheet 的一組變數，1024 以上以 clamp 隨畫面高 980 → 820 漸變，讓封面在常見高度都能撐滿左欄；方便日後微調）：
  --sheet-top（上方留白）、--sheet-pad-top／--sheet-bottom-gap（捲動框內上下內距）、--sheet-tag-gap、--sheet-question-size／-line、
  --sheet-lead-gap／-line、--sheet-link-gap、--sheet-info-gap／-row、--sheet-cover-gap、--sheet-chapters-gap；
  JS 寫入：--sheet-sticky-top、--sheet-cover-height。

  限制：
  - 禁用 CSS 例外（工作單 15 批准）：E1 GSAP 動畫 clip-path；E2 左欄 sticky 的 inset-block-start 由 JS 寫入；E4 × 按鈕 relative＋::before absolute 擴大點擊範圍；章節小圓點點擊範圍 24×24（白名單）；筆刷疊層在 HighlighterBrush。
  - × 回饋：hover／:focus-visible／按下（usePressHold）時框與字瞬間變 --color-signal，不加過渡；另保留 2px 焦點框。hover 包在 @include hover。
  - 不寫 position 疊放；桌機圓點用 z-index（Grid 子元素，不需定位）壓在捲動框上，Safari 才點得到。UA 的 :modal 樣式已置中。尺寸：1024 以上 inline-size 90vw（1440 以上 75vw）、上方留白 --sheet-top、下緣貼齊畫面底；以下 100%×100dvh。
  - 只在瀏覽器碰 DOM、GSAP（事件、onMounted 之後）；vite-ssg 建置時浮層內容可輸出在關著的對話框裡。
  - 螢幕閱讀器名稱（按鈕 aria-label）為草稿，正式念法延到網站完成後。
-->
<template>
  <AppDialog
    ref="dialogRef"
    :class="['project-sheet', { 'is-backdrop': backdrop, 'is-direct': direct, 'is-leaving': leaving }]"
    labelledby="project-sheet-question"
    close-on-backdrop
    :open="open"
    :return-focus="returnFocus"
    @close-request="(reason) => emit('close-request', reason)"
    @closed="(reason) => emit('closed', reason)"
  >
    <template v-if="project">
      <!-- 標頭：固定在捲動框上方。1024 以下問句捲出後，編號換成章節名與問句 -->
      <header :class="['project-sheet__head', { 'is-compact': compactHead }]" @click="onHeadClick">
        <div class="project-sheet__head-text">
          <p class="project-sheet__number">{{ heading }}</p>
          <div class="project-sheet__compact" :aria-hidden="!compactHead">
            <p class="project-sheet__compact-label"><span aria-hidden="true">→ </span>{{ chapters[active]?.label }}</p>
            <p class="project-sheet__compact-question">{{ oneLineQuestion }}</p>
          </div>
        </div>
        <button
          :ref="closePress.ref"
          :class="['project-sheet__close', { 'is-pressed': closePress.state.pressed }]"
          type="button"
          aria-label="關閉作品"
          @click="emit('close-request', 'button')"
        >
          <svg class="project-sheet__close-icon" viewBox="5.1 5.1 13.8 13.8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
            <path d="M18 6l-12 12" />
            <path d="M6 6l12 12" />
          </svg>
          <span class="project-sheet__close-text">CLOSE</span>
        </button>
      </header>

      <!-- 1024 以下的 TOP＋章節圓點：標頭下方固定一排 -->
      <nav ref="barEl" class="project-sheet__bar" aria-label="章節">
        <button
          :class="['project-sheet__top', { 'is-active': onTop }]"
          type="button"
          aria-label="回到作品開頭"
          :aria-current="onTop ? 'step' : undefined"
          @click="goTop"
        >
          TOP
        </button>
        <template v-if="dotsVisible">
          <button
            v-for="(chapter, i) in chapters"
            :key="chapter.key"
            :class="['project-sheet__dot', { 'is-active': !onTop && i === active }]"
            type="button"
            :aria-label="`跳到 ${chapter.label}`"
            :aria-current="!onTop && i === active ? 'step' : undefined"
            @click="goChapter(i)"
          >
            <span class="project-sheet__dot-mark" aria-hidden="true"></span>
          </button>
        </template>
      </nav>

      <div ref="scrollerEl" class="project-sheet__scroller" @scroll.passive="schedule">
        <div ref="innerEl" class="project-sheet__inner">
          <div ref="asideEl" class="project-sheet__aside">
            <p class="project-sheet__tag">[ THE QUESTION ]</p>
            <h2 id="project-sheet-question" ref="questionEl" class="project-sheet__question" data-dialog-start>
              <HighlighterBrush ref="brushRef" shape="project">{{ project.question }}</HighlighterBrush>
            </h2>
            <p class="project-sheet__lead">{{ project.description }}</p>
            <p v-if="project.liveUrl" class="project-sheet__live">
              <a class="project-sheet__live-link" :href="project.liveUrl" target="_blank" rel="noopener noreferrer">
                前往作品網站 <span aria-hidden="true">↗</span>
              </a>
            </p>
            <dl class="project-sheet__info">
              <div class="project-sheet__info-row">
                <dt class="project-sheet__info-label">ROLE</dt>
                <dd class="project-sheet__info-value">{{ project.info.role }}</dd>
              </div>
              <div class="project-sheet__info-row">
                <dt class="project-sheet__info-label">TIME</dt>
                <dd class="project-sheet__info-value">{{ project.info.time }}</dd>
              </div>
              <div class="project-sheet__info-row">
                <dt class="project-sheet__info-label">STACK</dt>
                <dd class="project-sheet__info-value">{{ project.tags.join(' · ') }}</dd>
              </div>
            </dl>
            <figure v-if="project.cover" ref="coverEl" class="project-sheet__cover">
              <button
                class="project-sheet__image-button"
                type="button"
                :aria-label="`放大圖片：${project.cover.alt}`"
                @click="openLightbox(project.cover, $event)"
              >
                <img
                  class="project-sheet__image"
                  :src="projectImage(project.id, project.cover.file)"
                  :alt="project.cover.alt"
                  width="1600"
                  height="1000"
                  loading="lazy"
                />
              </button>
            </figure>
          </div>

          <div class="project-sheet__rule" aria-hidden="true"></div>

          <div class="project-sheet__chapters">
            <section
              v-for="(chapter, i) in chapters"
              :key="chapter.key"
              :ref="(el) => { chapterEls[i] = el }"
              class="project-sheet__chapter"
              :aria-labelledby="`project-sheet-chapter-${chapter.key}`"
            >
              <p class="project-sheet__chapter-label"><span aria-hidden="true">→</span><span>{{ chapter.label }}</span></p>
              <h3 :id="`project-sheet-chapter-${chapter.key}`" class="project-sheet__chapter-title">{{ chapter.title }}</h3>
              <div class="project-sheet__text">
                <p v-for="(paragraph, j) in chapter.text" :key="j" class="project-sheet__paragraph">{{ paragraph }}</p>
              </div>
              <ol v-if="chapter.flow?.length" class="project-sheet__flow">
                <li v-for="(step, j) in chapter.flow" :key="j" class="project-sheet__flow-item">
                  <span class="project-sheet__flow-box">{{ step }}</span>
                  <span v-if="j < chapter.flow.length - 1" class="project-sheet__flow-arrow" aria-hidden="true">→</span>
                </li>
              </ol>
              <ul v-if="chapter.images?.length" :class="['project-sheet__images', { 'has-two-columns': chapter.columns === 2 }]">
                <li v-for="image in chapter.images" :key="image.file" class="project-sheet__figure">
                  <button
                    class="project-sheet__image-button"
                    type="button"
                    :aria-label="`放大圖片：${image.alt}`"
                    @click="openLightbox(image, $event)"
                  >
                    <img
                      class="project-sheet__image"
                      :src="projectImage(project.id, image.file)"
                      :alt="image.alt"
                      width="1600"
                      height="1000"
                      loading="lazy"
                    />
                  </button>
                  <p v-if="image.caption" class="project-sheet__caption">{{ image.caption }}</p>
                </li>
              </ul>
            </section>
          </div>
        </div>
      </div>

      <!-- 1024 以上的章節圓點：直排、疊在右側；容器不擋內容的點擊 -->
      <nav v-if="dotsVisible" class="project-sheet__dots" aria-label="章節">
        <button
          v-for="(chapter, i) in chapters"
          :key="chapter.key"
          :class="['project-sheet__dot', { 'is-active': i === active }]"
          type="button"
          :aria-label="`跳到 ${chapter.label}`"
          :aria-current="i === active ? 'step' : undefined"
          @click="goChapter(i)"
        >
          <span class="project-sheet__dot-mark" aria-hidden="true"></span>
        </button>
      </nav>

      <ProjectLightbox
        :open="lightboxOpen"
        :image="lightboxImage"
        :lock-target="scrollerEl"
        :return-focus="lightboxReturn"
        :by-keyboard="lightboxByKeyboard"
        @done="lightboxOpen = false"
        @closed="lightboxOpen = false"
      />
    </template>
  </AppDialog>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { gsap } from 'gsap'
import AppDialog from '@/components/AppDialog.vue'
import HighlighterBrush from '@/components/HighlighterBrush.vue'
import ProjectLightbox from '@/components/ProjectLightbox.vue'
import { duration, ease, isMatched } from '@/composables/useMotion.js'
import { smoothScroll } from '@/composables/smoothScroll.js'
import { usePressHold } from '@/composables/usePressHold.js'
import { projectImage } from '@/utils/paths.js'
import {
  ACTIVE_LINE_RATIO,
  IMAGE_RATIO,
  activeChapter,
  chapterMeta,
  compactBarVisible,
  coverHeight,
  imageColumns,
  openingFrame,
  stickyTop,
} from '@/utils/projectSheet.js'

const props = defineProps({
  // 作品資料（src/data/projects.js 的一筆）；null 時只輸出空的對話框
  project: { type: Object, default: null },
  // 第幾張（0 起算），標頭顯示為「#1 — 作品名」
  index: { type: Number, default: 0 },
  // 是否打開（由 ProjectsSection 控制）
  open: { type: Boolean, required: true },
  // 關閉後的焦點：null＝打開者、Element＝該元素（那張卡片）、false＝不移（同 AppDialog）
  returnFocus: { type: [Object, Boolean], default: null },
})

const emit = defineEmits(['close-request', 'closed'])

const dialogRef = ref(null)
const scrollerEl = ref(null) // 捲動框
const innerEl = ref(null)
const asideEl = ref(null) // 左欄
const questionEl = ref(null)
const coverEl = ref(null)
const brushRef = ref(null)
const barEl = ref(null) // TOP＋圓點那一排（1024 以下）
const chapterEls = [] // 各章的 section（函式 ref 依索引收集）

const active = ref(0) // 目前章節（0 起算）
const canScroll = ref(false) // 內容是否需要捲動（不用捲動時不顯示圓點）
let pinned = null // 點圓點或 TOP 後固定標示的目標 { index, top }（index 為第幾章，-1＝TOP；top 為到達後的捲動位置，捲動途中為 null）；沒有時為 null
const onTop = ref(false) // 1024 以下還沒捲到第 1 章：標示 TOP（這時圓點都不標示）
const compactHead = ref(false) // 1024 以下問句已捲出：標頭換成章節名與問句
const backdrop = ref(false) // 遮罩淡入中／已淡入（class is-backdrop）
const direct = ref(false) // 直接打開網址：遮罩第一格就是完整深度，不淡入（class is-direct）
const leaving = ref(false) // 關閉中（遮罩用關閉的時間；class is-leaving）

const lightboxOpen = ref(false)
const lightboxImage = ref(null)
const lightboxReturn = ref(null)
const lightboxByKeyboard = ref(false)

// 標頭文字：「#3 — TickBrick」
const heading = computed(() => `#${props.index + 1} — ${props.project?.name ?? ''}`)

// 標頭在問句捲出後顯示的問句：去掉換行，一行顯示（過長由 CSS 截斷）
const oneLineQuestion = computed(() => (props.project?.question ?? '').replace(/\n/g, ''))

// 各章的顯示資料：英文標籤、標題（資料有寫就用，沒有用預設）、圖片欄數
const chapters = computed(() =>
  (props.project?.chapters ?? []).map((chapter) => ({
    ...chapter,
    ...chapterMeta(chapter),
    columns: imageColumns(chapter.key, chapter.images?.length ?? 0),
  })),
)

// 章節圓點：至少 2 章且內容需要捲動才顯示
const dotsVisible = computed(() => chapters.value.length > 1 && canScroll.value)

// ---- × 的按下回饋（usePressHold）：函式 ref 只在元素改變時才重新登記 ----
function createPress() {
  const { pressed, attach } = usePressHold()
  let element = null
  let detach = null
  return {
    state: reactive({ pressed }),
    ref(node) {
      if (node === element) return
      detach?.()
      detach = null
      element = node
      if (node) detach = attach(node)
    },
  }
}
const closePress = createPress()

// 是否為 1024 以下的排法（看圓點列外層的 display，不在 JS 重寫斷點）
function isCompact() {
  return Boolean(barEl.value) && getComputedStyle(barEl.value).display !== 'none'
}

// 取得對話框元素；還沒有時回傳 null
function dialogEl() {
  return dialogRef.value?.el ?? null
}

// ---- 版面量測（捲動、尺寸改變時；E2） ----
let frameId = 0
let observer = null

// 排程下一個畫面量一次；同一畫面內多次呼叫只量一次
function schedule() {
  if (frameId) return
  frameId = requestAnimationFrame(() => {
    frameId = 0
    measure()
  })
}

// 設定（或移除）元素上的 CSS 變數；值相同時不寫，避免觸發多餘的重新量測
function setVar(el, name, value) {
  if (value === null) {
    if (el.style.getPropertyValue(name)) el.style.removeProperty(name)
  } else if (el.style.getPropertyValue(name) !== value) {
    el.style.setProperty(name, value)
  }
}

// 左欄黏住與封面縮小（只在 1024 以上，左欄 position 為 sticky 時）：
// 先依剩餘空間算封面大小，再依左欄高度算黏住的 inset-block-start（stickyTop）。副作用：寫左欄的 CSS 變數
function layoutAside(scroller) {
  const aside = asideEl.value
  const inner = innerEl.value
  if (!aside || !inner) return
  if (getComputedStyle(aside).position !== 'sticky') {
    setVar(aside, '--sheet-sticky-top', null)
    setVar(aside, '--sheet-cover-height', null)
    return
  }
  const innerStyle = getComputedStyle(inner)
  const padTop = parseFloat(innerStyle.paddingBlockStart) || 0
  const bottomGap = parseFloat(innerStyle.paddingBlockEnd) || 0
  const cover = coverEl.value
  if (cover) {
    const natural = Math.round(aside.clientWidth / IMAGE_RATIO)
    const height = coverHeight({
      scrollerHeight: scroller.clientHeight,
      padTop,
      fixedHeight: aside.offsetHeight - cover.offsetHeight,
      bottomGap,
      naturalHeight: natural,
    })
    setVar(aside, '--sheet-cover-height', height >= natural ? null : `${height}px`)
  }
  const top = stickyTop({ padTop, scrollerHeight: scroller.clientHeight, asideHeight: aside.offsetHeight, bottomGap })
  setVar(aside, '--sheet-sticky-top', `${Math.round(top)}px`)
}

// 量一次：目前章節、是否需要捲動、標頭要不要換成章節名、左欄黏住與封面大小。對話框沒打開（沒有尺寸）時不做
function measure() {
  const scroller = scrollerEl.value
  if (!scroller || !scroller.clientHeight) return
  const rect = scroller.getBoundingClientRect()
  // 只取目前作品的章數：換成章數較少的作品時，陣列後面會留著上一個作品的元素
  const tops = chapterEls.slice(0, chapters.value.length).filter(Boolean).map((el) => el.getBoundingClientRect().top - rect.top)
  const atBottom = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 1
  // 到達後捲動位置又改變（容許 1px）＝訪客自己捲動，解除固定標示
  if (pinned && pinned.top !== null && Math.abs(scroller.scrollTop - pinned.top) > 1) pinned = null
  const line = scroller.clientHeight * ACTIVE_LINE_RATIO
  active.value = pinned
    ? Math.max(0, pinned.index)
    : activeChapter(tops, line, atBottom, scroller.scrollTop <= 1)
  onTop.value = isCompact() && (pinned ? pinned.index < 0 : !atBottom && (tops[0] ?? 0) > line)
  canScroll.value = scroller.scrollHeight > scroller.clientHeight + 1
  const compact = questionEl.value && canScroll.value && isCompact()
  compactHead.value = compact ? compactBarVisible(questionEl.value.getBoundingClientRect().bottom, rect.top) : false
  layoutAside(scroller)
}

// 觀察捲動框與內容的大小（圖片載入、字型、視窗改變都會改變）。內容換了（元素重建）時重新觀察
function observe() {
  observer?.disconnect()
  observer = null
  if (!scrollerEl.value) return
  observer = new ResizeObserver(schedule)
  for (const el of [scrollerEl.value, innerEl.value, asideEl.value]) if (el) observer.observe(el)
}

onMounted(() => {
  observe()
  schedule()
})

watch(
  () => props.project?.id,
  async () => {
    await nextTick()
    observe()
    schedule()
  },
  { flush: 'post' },
)

onBeforeUnmount(() => {
  observer?.disconnect()
  if (frameId) cancelAnimationFrame(frameId)
  killMotion()
})

// 捲回頂端並把焦點移到問句（TOP、標頭空白處）
function goTop() {
  seekTo(0, -1, { focusTo: questionEl.value ?? undefined })
}

// 平滑捲到 target，立刻標示第 index 個目標（-1＝TOP）並固定住；途中被訪客打斷時解除，
// 到達後記下位置，之後由 measure 判斷訪客有沒有再捲動
async function seekTo(target, index, options) {
  const scroller = scrollerEl.value
  if (!scroller) return
  const pin = { index, top: null }
  pinned = pin
  active.value = Math.max(0, index)
  onTop.value = index < 0 && isCompact()
  const result = await smoothScroll(target, { container: scroller, ...options })
  if (pinned !== pin) return
  if (result === 'arrived') pin.top = scroller.scrollTop
  else pinned = null
  schedule()
}

// 點標頭的空白處：只在標頭已換成章節名與問句時捲回頂端（× 自己的點擊不處理）
function onHeadClick(event) {
  if (!compactHead.value) return
  if (event.target instanceof Element && event.target.closest('button')) return
  goTop()
}

// 點章節圓點：平滑捲到該章，焦點移到該章。桌機讓出上內距，手機貼齊捲動框頂端
function goChapter(i) {
  const target = chapterEls[i]
  if (!target) return
  const padTop = parseFloat(getComputedStyle(innerEl.value).paddingBlockStart) || 0
  seekTo(target, i, { offset: isCompact() ? 0 : padTop, focusTo: target })
}

// ---- 大圖 ----
// 點封面或章節小圖：開大圖（開啟焦點在 ×，關閉後回到這張小圖）。event.detail 為 0 表示用鍵盤打開
function openLightbox(image, event) {
  lightboxImage.value = {
    src: projectImage(props.project.id, image.file),
    alt: image.alt,
    caption: image.caption,
  }
  lightboxReturn.value = event.currentTarget
  lightboxByKeyboard.value = event.detail === 0
  lightboxOpen.value = true
}

// 開始關閉浮層時，大圖開著就立刻一起關（不還焦點）
function closeLightboxNow() {
  if (!lightboxOpen.value) return
  lightboxReturn.value = false
  lightboxOpen.value = false
}

// ---- 打開與關閉動畫（E1） ----
// 關閉動畫到這個時間比例時露出底下的卡片，並在 REVEAL_SPAN 的時間比例內淡出浮層
// （--ease-standard 這時已移動九成以上；等全部縮完才換，卡片內容會像慢一拍）
const REVEAL_AT = 0.35
const REVEAL_SPAN = 0.3

let tween = null // 進行中的動畫
let pending = null // 進行中動畫的 resolve（被中斷時以 false 結束）

// 對話框未變形時的位置與尺寸（offset 系列不受 transform 影響）
function sheetRect(el) {
  return { left: el.offsetLeft, top: el.offsetTop, width: el.offsetWidth, height: el.offsetHeight }
}

// clip-path：只裁下方 n px（上、左、右不裁）
function clipInset(bottom) {
  return `inset(0px 0px ${bottom}px 0px)`
}

// 停掉進行中的動畫；等待中的 Promise 以 false 結束（不再往下執行）
function killMotion() {
  tween?.kill()
  tween = null
  if (pending) {
    const done = pending
    pending = null
    done(false)
  }
}

// 停掉動畫並清掉寫入的行內樣式與狀態（對話框關閉後呼叫）。副作用：改根元素的行內樣式
function resetMotion() {
  killMotion()
  const el = dialogEl()
  if (el) gsap.set(el, { clearProps: 'transform,transformOrigin,clipPath,opacity' })
  backdrop.value = false
  direct.value = false
  leaving.value = false
  pinned = null
  compactHead.value = false
}

// 打開動畫完成：清掉行內樣式、畫問句筆刷、重新量測
function finishOpen() {
  const el = dialogEl()
  if (el) gsap.set(el, { clearProps: 'transform,transformOrigin,clipPath,opacity' })
  direct.value = false
  brushRef.value?.draw()
  schedule()
}

/**
 * 打開動畫（對話框已打開之後呼叫）。card 為卡片的 { cx, cy, width, height, tilt }：有就從卡片放大並轉正；
 * 沒有（直接打開網址）只淡入。options.resume 為 true 時從目前位置接著打開（關閉途中又打開），不重設起點。
 * 回傳 Promise：播完為 true；被中斷（killMotion）為 false。減少動態時直接完成。
 * 副作用：寫根元素行內樣式、切換遮罩 class、筆刷 hide／draw。
 */
function playOpen(card, { resume = false } = {}) {
  killMotion()
  const el = dialogEl()
  if (!el) return Promise.resolve(false)
  if (!resume) brushRef.value?.hide()
  leaving.value = false
  direct.value = !card && !resume
  void el.offsetWidth // 先強制 reflow，遮罩的淡入才會被當成轉場
  backdrop.value = true
  if (isMatched('reducedMotion')) {
    finishOpen()
    return Promise.resolve(true)
  }
  return new Promise((resolve) => {
    pending = resolve
    const finish = () => {
      tween = null
      pending = null
      finishOpen()
      resolve(true)
    }
    const timing = { duration: duration('sheet-open'), ease: ease('standard'), onComplete: finish }
    if (resume) {
      tween = gsap.to(el, { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1, clipPath: clipInset(0), ...timing })
    } else if (!card) {
      gsap.set(el, { opacity: 0 }) // fromTo 的起點會延到下一個畫面才寫入，先寫好
      tween = gsap.to(el, { opacity: 1, ...timing })
    } else {
      const frame = openingFrame({ card, sheet: sheetRect(el) })
      gsap.set(el, {
        transformOrigin: `${frame.originX}px ${frame.originY}px`,
        x: frame.x,
        y: frame.y,
        scale: frame.scale,
        rotation: frame.rotation,
        clipPath: clipInset(frame.clipBottom),
      })
      tween = gsap.to(el, { x: 0, y: 0, scale: 1, rotation: 0, clipPath: clipInset(0), ...timing })
    }
  })
}

/**
 * 關閉動畫：從目前位置縮回卡片（card 在關閉當下重新量）。沒有卡片或減少動態時直接完成。
 * options.onReveal：後段開始淡出時呼叫一次，使用處在這時讓原卡片恢復顯示。
 * 回傳 Promise：播完為 true；被中斷（killMotion，例如又被打開）為 false。播完後由使用處關閉對話框再呼叫 resetMotion 清掉樣式。
 */
function playClose(card, { onReveal } = {}) {
  killMotion()
  const el = dialogEl()
  leaving.value = true
  direct.value = false
  backdrop.value = false
  if (!el || !card || isMatched('reducedMotion')) return Promise.resolve(true)
  const frame = openingFrame({ card, sheet: sheetRect(el) })
  const origin = `${frame.originX}px ${frame.originY}px`
  // 還沒有行內變形（完全打開的狀態）時先寫入起點；打開途中被中斷時從目前的樣子接著走
  if (!el.style.clipPath) gsap.set(el, { transformOrigin: origin, x: 0, y: 0, scale: 1, rotation: 0, clipPath: clipInset(0) })
  return new Promise((resolve) => {
    pending = resolve
    const total = duration('sheet-close')
    const timeline = gsap.timeline({
      onComplete: () => {
        tween = null
        pending = null
        resolve(true)
      },
    })
    timeline.to(el, {
      x: frame.x,
      y: frame.y,
      scale: frame.scale,
      rotation: frame.rotation,
      clipPath: clipInset(frame.clipBottom),
      duration: total,
      ease: ease('standard'),
    }, 0)
    timeline.call(() => onReveal?.(), null, total * REVEAL_AT)
    timeline.to(el, { opacity: 0, duration: total * REVEAL_SPAN, ease: 'none' }, total * REVEAL_AT)
    tween = timeline
  })
}

defineExpose({
  playOpen,
  playClose,
  killMotion,
  resetMotion,
  closeLightboxNow,
  el: computed(() => dialogRef.value?.el ?? null),
})
</script>

<style scoped lang="scss">
// 點擊範圍擴大到至少 44×44（工作單 15 E4、白名單「擴大點擊範圍」）：relative ＋ ::before 的 absolute，
// 以元素中心向外擴大（元素本身已超過 44 的方向不縮小），不改變版面與視覺大小
@mixin tap-area {
  position: relative;

  &::before {
    content: "";
    position: absolute;
    inset-block: min(0px, calc((100% - var(--tap-min)) / 2));
    inset-inline: min(0px, calc((100% - var(--tap-min)) / 2));
  }
}

// × 的紅橘狀態：框與字瞬間變 --color-signal，沒有過渡
@mixin signal-state {
  border-color: var(--color-signal);
  color: var(--color-signal);
}

// × 的焦點框：2px 實線、外距 2px，同時變紅橘
@mixin close-focus {
  @include signal-state;

  outline: 2px solid var(--color-ink-950);
  outline-offset: 2px;
}

// 浮層根（原生對話框）。預設為 1024 以下：蓋滿全螢幕、白底、沒有遮罩；[open] 時 display: grid，內容疊在同一格。
// 元件變數（不是 Token）寫在這裡，1024 以上隨畫面高 980 → 820 以 clamp 漸變（clamp(矮值, 矮值 ＋ (畫面高 − 820px) × 斜率, 高值)），
// 低於 820 維持矮值（範圍以「封面撐滿左欄、問句到封面一次看得到」決定，15 使用者實看後調整）：
//   --sheet-top 上方留白 56 → 24；--sheet-pad-top／--sheet-bottom-gap 捲動框內上、下內距（上 31 → 16、下 32 → 24）；
//   --sheet-tag-gap [ THE QUESTION ] 到問句 14 → 10；--sheet-question-size／-line 問句 40／56 → 32／44；--sheet-lead-gap 問句到導言 20 → 12；
//   --sheet-lead-line 導言行高 28 → 26；--sheet-link-gap 導言到網站連結 10 → 6；--sheet-info-gap 連結到資訊表 32 → 20；
//   --sheet-info-row 資訊列高 52 → 42；--sheet-cover-gap 資訊表到封面 25 → 14；--sheet-chapters-gap 手機左欄到章節 48。
// 1024 以下為 Figma 手機值（問句 24／32、問句到導言 28、連結到資訊表 28、資訊表到封面 9、封面到章節 48）。
.project-sheet {
  --sheet-top: 0px;
  --sheet-pad-top: 12px;
  --sheet-bottom-gap: 64px;
  --sheet-tag-gap: 14px;
  --sheet-question-size: 1.5rem;
  --sheet-question-line: 32px;
  --sheet-lead-gap: 28px;
  --sheet-lead-line: 28px;
  --sheet-link-gap: 10px;
  --sheet-info-gap: 28px;
  --sheet-info-row: 52px;
  --sheet-cover-gap: 9px;
  --sheet-chapters-gap: 48px;

  container-type: inline-size; // 內容寬度以浮層的寬度為準（100cqw），不受捲軸出現或消失影響
  inline-size: 100%;
  block-size: 100dvh;
  overflow: hidden;
  color: var(--color-purple-900);
  background-color: var(--color-white);

  &[open] {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto auto minmax(0, 1fr); // 標頭、TOP＋圓點（1024 以上不顯示，高 0）、捲動框
  }

  // 1024 以下沒有遮罩（全螢幕）
  &::backdrop {
    background-color: transparent;
  }

  @include mq(sheet) {
    --sheet-top: clamp(24px, calc(24px + (100dvh - 820px) * 0.2), 56px);
    --sheet-pad-top: clamp(16px, calc(16px + (100dvh - 820px) * 0.0938), 31px);
    --sheet-bottom-gap: clamp(24px, calc(24px + (100dvh - 820px) * 0.05), 32px);
    --sheet-tag-gap: clamp(10px, calc(10px + (100dvh - 820px) * 0.025), 14px);
    --sheet-question-size: clamp(2rem, calc(2rem + (100dvh - 820px) * 0.05), 2.5rem);
    --sheet-question-line: clamp(44px, calc(44px + (100dvh - 820px) * 0.075), 56px);
    --sheet-lead-gap: clamp(12px, calc(12px + (100dvh - 820px) * 0.05), 20px);
    --sheet-lead-line: clamp(26px, calc(26px + (100dvh - 820px) * 0.0125), 28px);
    --sheet-link-gap: clamp(6px, calc(6px + (100dvh - 820px) * 0.025), 10px);
    --sheet-info-gap: clamp(20px, calc(20px + (100dvh - 820px) * 0.075), 32px);
    --sheet-info-row: clamp(42px, calc(42px + (100dvh - 820px) * 0.0625), 52px);
    --sheet-cover-gap: clamp(14px, calc(14px + (100dvh - 820px) * 0.0688), 25px);
    --sheet-chapters-gap: 0px;

    inline-size: 90vw;
    block-size: calc(100dvh - var(--sheet-top));
    margin-block: var(--sheet-top) 0;
    margin-inline: auto;

    // 遮罩：墨紫 55%，以 opacity 0 → .55 淡入淡出（class 切換＋ transition，關閉時用關閉的時間）
    &::backdrop {
      background-color: var(--color-ink-950);
      opacity: 0;
      transition: opacity var(--duration-sheet-open) var(--ease-standard);
    }

    &.is-backdrop::backdrop {
      opacity: 0.55;
    }

    // 直接打開網址：背景一出現就是暗的，不會先亮再變暗
    &.is-direct::backdrop {
      transition: none;
    }

    &.is-leaving::backdrop {
      transition-duration: var(--duration-sheet-close);
    }
  }

  @include mq(wide) {
    inline-size: 75vw;
  }
}

// ---- 標頭 ----
// 編號「#3 — TickBrick」（Mono Bold 12、字距中、紫 800）
.project-sheet__number {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 16px;
  letter-spacing: var(--tracking-md);
  color: var(--color-purple-800);
}

// 標頭：固定在捲動框上方（grid 上一列）。1024 以下：上 24、內容高 41、下 14 → 分隔線在 y79；
// 1024 以上：上下 23 → 分隔線在 y84
.project-sheet__head {
  display: flex;
  grid-area: 1 / 1;
  gap: 16px;
  align-items: flex-start;
  justify-content: space-between;
  padding-block: 24px 14px;
  padding-inline: var(--gutter);
  border-block-end: 1px solid var(--color-ink-950);

  @include mq(sheet) {
    align-items: center;
    padding-block: 23px;
    padding-inline: 48px;
  }
}

// 編號與「章節名＋問句」疊在同一格（Grid 同格疊放），切換時標頭高度不變；以 opacity 淡換（--duration-fast）
.project-sheet__head-text {
  display: grid;
  flex: 1;
  grid-template-columns: minmax(0, 1fr);
  min-inline-size: 0;

  .project-sheet__number,
  .project-sheet__compact {
    grid-area: 1 / 1;
    transition: opacity var(--duration-fast) var(--ease-standard);
  }

  .project-sheet__number {
    padding-block-start: 11px; // 編號在 y35

    @include mq(sheet) {
      padding-block-start: 0;
    }
  }
}

.project-sheet__compact {
  opacity: 0;

  @include mq(sheet) {
    display: none;
  }
}

.project-sheet__head.is-compact {
  .project-sheet__number {
    opacity: 0;
  }

  .project-sheet__compact {
    opacity: 1;
  }
}

// → 章節名（Mono Medium 12、字距中）y24
.project-sheet__compact-label {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 16px;
  letter-spacing: var(--tracking-md);
  color: var(--color-purple-800);
}

// 問句一行截斷（TC Bold 16）y41
.project-sheet__compact-question {
  margin-block-start: 1px;
  overflow: hidden;
  font-size: 1rem;
  font-weight: 700;
  line-height: 24px;
  color: var(--color-ink-950);
  text-overflow: ellipsis;
  white-space: nowrap;
}

// ×：1024 以下為圖示版 39×39；以上為「× CLOSE」95×38（內距 10／18、Mono Bold 12、字距小；內距用 em 跟著文字）。框 1px
.project-sheet__close {
  @include tap-area;

  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: 0.6667em;
  inline-size: 39px;
  block-size: 39px;
  padding: 0;
  border: 1px solid var(--color-ink-950);
  background-color: transparent;
  color: var(--color-ink-950);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 16px;
  letter-spacing: var(--tracking-sm);
  cursor: pointer;

  @include mq(sheet) {
    inline-size: auto;
    block-size: auto;
    padding: 0.8333em 1.5em;
  }

  &:focus-visible {
    @include close-focus;
  }

  &.is-pressed {
    @include signal-state;
  }

  @include hover {
    &:hover {
      @include signal-state;
    }
  }
}

.project-sheet__close-text {
  display: none;

  @include mq(sheet) {
    display: inline;
  }
}

.project-sheet__close-icon {
  inline-size: 14px;
  block-size: 14px;
  overflow: visible;

  @include mq(sheet) {
    inline-size: 10px;
    block-size: 10px;
  }
}

// ---- 捲動框 ----
// 內部捲動；佔最後一列
.project-sheet__scroller {
  grid-area: 3 / 1;
  overflow: hidden auto;
  overscroll-behavior: contain;
}

// 內容：手機單欄（左右 --gutter）；1024 以上三欄 Grid：左欄 412fr、1px 直線、右欄 472fr（兩側間距各 54，合計 108），左右內距 48。
// 寬度固定為浮層的寬度（100cqw）：一直顯示捲軸時，捲軸疊在右邊的內距上，開關大圖（捲軸消失又出現）不會擠動內容
.project-sheet__inner {
  inline-size: 100cqw;
  padding-block: var(--sheet-pad-top) var(--sheet-bottom-gap);
  padding-inline: var(--gutter);

  @include mq(sheet) {
    display: grid;
    grid-template-columns: minmax(0, 412fr) 1px minmax(0, 472fr);
    column-gap: 54px;
    padding-inline: 48px;
  }
}

// 左欄：1024 以上黏住（白名單「黏住的區塊」，E2：inset-block-start 由 JS 寫入 --sheet-sticky-top，還沒量到時用上內距）
.project-sheet__aside {
  @include mq(sheet) {
    position: sticky;
    inset-block-start: var(--sheet-sticky-top, var(--sheet-pad-top));
    align-self: start;
  }
}

// 中間 1px 直線（purple-300）；手機不顯示
.project-sheet__rule {
  display: none;

  @include mq(sheet) {
    display: block;
    background-color: var(--color-purple-300);
  }
}

// ---- 左欄內容 ----
// [ THE QUESTION ]（Mono Bold 12、字距中）
.project-sheet__tag {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 16px;
  letter-spacing: var(--tracking-md);
  color: var(--color-ink-950);
}

// 問句（TC Bold，1024 以上 40／56、以下 24／32，矮螢幕收緊）＋筆刷（project 圖形，Figma 擺放：桌機 .548／.913／10.547em、手機 .594／.989／11.426em）。
// \n 換行用 pre-line；不顯示焦點框（_reset.scss 對 data-dialog-start 的例外）
.project-sheet__question {
  --brush-x: 0.594em;
  --brush-y: 0.989em;
  --brush-width: 11.426em;

  margin-block-start: var(--sheet-tag-gap);
  font-size: var(--sheet-question-size);
  font-weight: 700;
  line-height: var(--sheet-question-line);
  min-height: calc(var(--sheet-question-line) * 2); // 固定兩行高：只有一行時，筆刷不會蓋到下方導言（21，2026-12-21 批准）
  color: var(--color-ink-950);
  white-space: pre-line;

  @include mq(sheet) {
    --brush-x: 0.548em;
    --brush-y: 0.913em;
    --brush-width: 10.547em;
  }
}

// 導言（description：TC Regular 16／28，矮螢幕行高 26）
.project-sheet__lead {
  margin-block-start: var(--sheet-lead-gap);
  font-size: 1rem;
  font-weight: 400;
  line-height: var(--sheet-lead-line);
  color: var(--color-purple-900);
}

// 前往作品網站 ↗（TC Bold 14／20，靠右）；hover 與 :focus-visible 變紅橘
.project-sheet__live {
  display: flex;
  justify-content: flex-end;
  margin-block-start: var(--sheet-link-gap);
}

.project-sheet__live-link {
  color: var(--color-ink-950);
  font-size: 0.875rem;
  font-weight: 700;
  line-height: 20px;
  text-decoration: underline;
  text-underline-offset: 3px;

  &:focus-visible {
    outline: 2px solid var(--color-ink-950);
    outline-offset: 2px;
    color: var(--color-signal);
  }

  @include hover {
    &:hover {
      color: var(--color-signal);
    }
  }
}

// 資訊表：每列高 --sheet-info-row（含下框 1px purple-300）；標籤欄 112（Mono Bold 12、字距小）、內容 TC Medium 16
.project-sheet__info {
  margin: 0;
  margin-block-start: var(--sheet-info-gap);
}

.project-sheet__info-row {
  display: grid;
  grid-template-columns: 112px minmax(0, 1fr);
  align-items: center;
  padding-block: calc((var(--sheet-info-row) - 25px) / 2);
  border-block-end: 1px solid var(--color-purple-300);
}

.project-sheet__info-label {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 16px;
  letter-spacing: var(--tracking-sm);
  color: var(--color-purple-800);
}

.project-sheet__info-value {
  margin: 0;
  font-size: 1rem;
  font-weight: 500;
  line-height: 24px;
  color: var(--color-ink-950);
}

// 封面（框在按鈕上）：寬度撐滿左欄，平常 16:10；1024 以上畫面太矮時由 JS 降低高度（--sheet-cover-height，最小 160），
// 圖片上下裁切（object-fit: cover），點開大圖看完整
.project-sheet__cover {
  margin: 0;
  margin-block-start: var(--sheet-cover-gap);
}

// ---- 右欄：章節 ----
// 手機：左欄之後 48（沒有左欄內容的間距也由這裡給）；章與章間距 24
.project-sheet__chapters {
  display: grid;
  gap: 24px;
  align-content: start;
  margin-block-start: var(--sheet-chapters-gap);
}

// 每章：章底內距 20＋下框 1px purple-300
.project-sheet__chapter {
  padding-block-end: 20px;
  border-block-end: 1px solid var(--color-purple-300);
}

// →  THE QUESTION（Mono Bold 12、字距中、紫 800；箭頭與文字間隔兩個字）
.project-sheet__chapter-label {
  display: flex;
  gap: 2ch;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 16px;
  letter-spacing: var(--tracking-md);
  color: var(--color-purple-800);
}

// 章節標題（Heading：TC Bold 24／32）：標籤下 8
.project-sheet__chapter-title {
  margin-block-start: 8px;
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 32px;
  color: var(--color-ink-950);
}

// 文字（Body：16／28）：標題下 8，段落之間 16
.project-sheet__text {
  margin-block-start: 8px;
}

.project-sheet__paragraph {
  font-size: 1rem;
  font-weight: 400;
  line-height: 28px;
  color: var(--color-purple-900);
}

.project-sheet__paragraph + .project-sheet__paragraph {
  margin-block-start: 16px;
}

// 流程方塊（框 1px、內距 10／28、TC Bold 14，間隔 10 加 →）：上方 8
.project-sheet__flow {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-block-start: 8px;
}

.project-sheet__flow-item {
  display: flex;
  align-items: center;
  gap: 10px;
}

.project-sheet__flow-box {
  padding: 0.7143em 2em;
  border: 1px solid var(--color-ink-950);
  font-size: 0.875rem;
  font-weight: 700;
  line-height: 20px;
  color: var(--color-ink-950);
}

.project-sheet__flow-arrow {
  font-size: 0.875rem;
  font-weight: 700;
  line-height: 20px;
  color: var(--color-ink-950);
}

// 圖片：16:10、上方 8；成果章 2 張以上在 1024 以上排兩欄（間距 12），其他單欄全寬
.project-sheet__images {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 12px;
  margin-block-start: 8px;

  @include mq(sheet) {
    &.has-two-columns {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
}

.project-sheet__image-button {
  display: block;
  inline-size: 100%;
  padding: 0;
  border: 1px solid var(--color-ink-950);
  background-color: var(--color-purple-50);
  aspect-ratio: 16 / 10;
  overflow: hidden;
  cursor: zoom-in;

  .project-sheet__cover & {
    block-size: var(--sheet-cover-height, auto);
  }

  &:focus-visible {
    outline: 2px solid var(--color-ink-950);
    outline-offset: 2px;
  }
}

.project-sheet__image {
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
}

// 圖說（Caption：TC Medium 14／20）
.project-sheet__caption {
  margin-block-start: 6px;
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 20px;
  color: var(--color-purple-900);
}

// ---- 章節圓點 ----
// 1024 以上：直排、疊在同一格靠右（圓點右緣距浮層右緣 20：按鈕 24 寬、圓點 8，所以按鈕距右緣 12）、垂直置中；
// 容器不擋內容的點擊（pointer-events: none），按鈕自己接點擊
.project-sheet__dots {
  display: none;

  @include mq(sheet) {
    display: flex;
    flex-direction: column;
    grid-area: 1 / 1 / -1 / -1;
    gap: 4px;
    place-self: center end;
    margin-inline-end: 12px;
    z-index: var(--z-over-brush); // Safari 會把捲動框疊在一般元素之上，不指定的話圓點看得到但點不到（Grid 子元素，不需定位）
    pointer-events: none;
  }
}

// 圓點按鈕：點擊範圍 24×24（白名單，WCAG 2.2 最低標準）、視覺 8px（1024 以下 6px）；目前章節紅橘（＝目前位置），其他淡紫
.project-sheet__dot {
  display: grid;
  place-items: center;
  inline-size: 24px;
  block-size: 24px;
  padding: 0;
  border: 0;
  background-color: transparent;
  cursor: pointer;
  pointer-events: auto;

  &:focus-visible {
    outline: 2px solid var(--color-ink-950);
    outline-offset: 2px;
  }
}

.project-sheet__dot-mark {
  inline-size: var(--sheet-dot-size, 8px);
  block-size: var(--sheet-dot-size, 8px);
  border-radius: 50%;
  background-color: var(--color-purple-300);
}

.project-sheet__dot.is-active .project-sheet__dot-mark {
  background-color: var(--color-signal);
}

.project-sheet__dot:focus-visible .project-sheet__dot-mark {
  background-color: var(--color-signal);
}

@include hover {
  .project-sheet__dot:hover .project-sheet__dot-mark {
    background-color: var(--color-signal);
  }
}

// ---- TOP＋章節圓點（1024 以下，高 34） ----
// 標頭下方固定一排、靠右：TOP、圓點（6px、點擊 24×24、離分隔線 7）
.project-sheet__bar {
  --sheet-dot-size: 6px;

  display: flex;
  grid-area: 2 / 1;
  align-items: center;
  justify-content: flex-end;
  padding-block: 7px 3px;
  padding-inline: var(--gutter);

  @include mq(sheet) {
    display: none;
  }
}

// TOP（Mono Bold 12、字距小、紫 800）：點擊範圍寬至少 44、高 24（與圓點同一排）；在開頭（is-active）、hover、聚焦時為紅橘
.project-sheet__top {
  min-inline-size: var(--tap-min);
  min-block-size: 24px;
  padding: 0 8px;
  border: 0;
  background-color: transparent;
  color: var(--color-purple-800);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 16px;
  letter-spacing: var(--tracking-sm);
  cursor: pointer;

  &.is-active {
    color: var(--color-signal);
  }

  &:focus-visible {
    outline: 2px solid var(--color-ink-950);
    outline-offset: 2px;
    color: var(--color-signal);
  }

  @include hover {
    &:hover {
      color: var(--color-signal);
    }
  }
}
</style>
