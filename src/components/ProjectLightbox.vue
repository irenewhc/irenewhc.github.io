<!--
  ProjectLightbox：作品浮層裡的大圖檢視（工作單 15；焦點與關閉規則見 DESIGN〈無障礙〉）。

  主要責任：
  1. 根為 AppDialog（原生對話框，名稱「作品大圖」），放在 ProjectSheet 的 slot 裡（元件樹的下層）：
     墨紫底、蓋滿全螢幕、圖片完整顯示不裁切（object-fit: contain）、右上 ×、caption 有寫才顯示。
  2. 開關：由 ProjectSheet 以 open 控制。× 、Esc、點圖片以外的地方都只發出關閉流程：先淡出（GSAP 只動 opacity，
     --duration-base、--ease-brush（開頭慢，看得到 × 變紅橘）；打開時以 --ease-standard 淡入），播完才發出 done，由 ProjectSheet 把 open 改 false。
     Esc 只關大圖（AppDialog 只關最上層）；瀏覽器強制關閉或上層（浮層）關閉時發出 closed（沒有動畫）。
  3. 點圖片以外關閉：自己判斷 click 的目標，不是 img、按鈕、說明文字才關（不用 AppDialog 的 closeOnBackdrop，
     因為對話框蓋滿全螢幕，沒有框外）。
  4. 焦點：打開時落在 ×（它是第一個可聚焦元素，不寫 data-dialog-start）；關閉後回到點開的小圖（returnFocus，由 ProjectSheet 傳入）。
     用手指或滑鼠打開時，自動聚焦的 × 維持原色（byKeyboard 為 false 時加 is-quiet，焦點離開後恢復；同 SiteMenu 的做法）。
  5. 不禁用瀏覽器縮放：手機用瀏覽器內建的兩指放大。不做上下張。

  props：open（必填）、image（{ src, alt, caption? }；關閉淡出時仍要顯示，所以關閉後也不清掉）、lockTarget（要鎖捲動的元素，傳浮層的捲動框）、
  returnFocus（關閉後的焦點，同 AppDialog）、byKeyboard（是否用鍵盤打開）。
  emits：done（淡出播完，請把 open 改 false）、closed（瀏覽器強制關閉或上層關閉）。

  限制：
  - 沒有使用禁用 CSS（× 本身 44×44，不需要擴大點擊範圍）；GSAP 只寫 opacity。
  - × 回饋：hover／:focus-visible／按下（usePressHold）時框與字瞬間變 --color-signal，不加過渡；另保留 2px 焦點框。
  - window、document 不直接使用；GSAP 只在動畫函式內（使用者操作之後）呼叫。
-->
<template>
  <AppDialog
    ref="dialogRef"
    class="project-lightbox"
    label="作品大圖"
    :open="open"
    :lock-target="lockTarget"
    :return-focus="returnFocus"
    @close-request="finish"
    @closed="onClosed"
  >
    <div class="project-lightbox__stage" @click="onStageClick">
      <button
        :ref="press.ref"
        :class="['project-lightbox__close', { 'is-quiet': quiet, 'is-pressed': press.state.pressed }]"
        type="button"
        aria-label="關閉大圖"
        @blur="quiet = false"
        @click="finish"
      >
        <svg
          class="project-lightbox__close-icon"
          viewBox="5.1 5.1 13.8 13.8"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M18 6l-12 12" />
          <path d="M6 6l12 12" />
        </svg>
      </button>
      <figure v-if="image" class="project-lightbox__figure">
        <img class="project-lightbox__image" :src="image.src" :alt="image.alt" width="1600" height="1000" />
        <figcaption v-if="image.caption" class="project-lightbox__caption">{{ image.caption }}</figcaption>
      </figure>
    </div>
  </AppDialog>
</template>

<script setup>
import { reactive, ref, watch } from 'vue'
import { gsap } from 'gsap'
import AppDialog from '@/components/AppDialog.vue'
import { useMotion, duration, ease } from '@/composables/useMotion.js'
import { usePressHold } from '@/composables/usePressHold.js'

const props = defineProps({
  // 是否打開（由 ProjectSheet 控制）
  open: { type: Boolean, required: true },
  // 要顯示的圖片 { src, alt, caption? }
  image: { type: Object, default: null },
  // 要鎖捲動的元素（浮層的捲動框）
  lockTarget: { type: Object, default: null },
  // 關閉後的焦點：null＝打開者、Element＝該元素（點開的小圖）、false＝不移
  returnFocus: { type: [Object, Boolean], default: null },
  // 是否用鍵盤打開：不是時，自動聚焦的 × 維持原色
  byKeyboard: { type: Boolean, default: false },
})

const emit = defineEmits(['done', 'closed'])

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
const press = createPress()

// 自動聚焦的 × 是否維持原色（用手指或滑鼠打開時）；焦點離開 × 後恢復
const quiet = ref(false)

// ---- 開關動畫 ----
const dialogRef = ref(null)
let reduced = false // 減少動態：沒有動畫、瞬間（由 useMotion 更新）
let tween = null // 進行中的動畫
let outPromise = null // 進行中的關閉動畫（已在播時不重播）
let finishing = false // 已經在關閉流程中（避免連按發出多次 done）

// 取得對話框元素；還沒有時回傳 null
function dialogEl() {
  return dialogRef.value?.el ?? null
}

// 停掉動畫並清掉寫入的 opacity。副作用：改對話框元素的行內樣式
function resetMotion() {
  tween?.kill()
  tween = null
  outPromise = null
  const el = dialogEl()
  if (el) gsap.set(el, { clearProps: 'opacity' })
}

// 打開動畫：從透明淡入，結束後清掉樣式；減少動態時不播
function playIn() {
  const el = dialogEl()
  if (!el || reduced) return
  tween?.kill()
  tween = gsap.fromTo(el, { opacity: 0 }, {
    opacity: 1,
    duration: duration('base'),
    ease: ease('standard'),
    clearProps: 'opacity',
    onComplete: () => {
      tween = null
    },
  })
}

// 關閉動畫：淡出播完後 resolve；已在播時回傳同一個 Promise；減少動態時立刻 resolve
function playOut() {
  if (outPromise) return outPromise
  const el = dialogEl()
  if (!el || reduced) return Promise.resolve()
  tween?.kill()
  outPromise = new Promise((resolve) => {
    tween = gsap.to(el, {
      opacity: 0,
      duration: duration('base'),
      ease: ease('brush'), // 先慢後快：點 × 時看得到它變紅橘，再淡出
      onComplete: () => {
        tween = null
        resolve()
      },
    })
  })
  return outPromise
}

// 關閉流程（×、Esc、點圖片以外都走這裡）：淡出後發出 done。已在關閉流程中不重複
async function finish() {
  if (finishing) return
  finishing = true
  await playOut()
  emit('done')
}

// 點圖片以外：目標不是圖片、按鈕、說明文字才關閉
function onStageClick(event) {
  if (event.target instanceof Element && event.target.closest('img, button, figcaption')) return
  finish()
}

// 瀏覽器強制關閉或上層關閉（沒有動畫）：轉發給 ProjectSheet
function onClosed(reason) {
  emit('closed', reason)
}

// open 改變後（等 AppDialog 打開或關閉完）：打開時重設流程並淡入；關閉時停掉動畫、清掉樣式
watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      finishing = false
      quiet.value = !props.byKeyboard
      playIn()
    } else {
      resetMotion()
    }
  },
  { flush: 'post' },
)

// 減少動態：沒有動畫；卸載或條件改變時停掉動畫
useMotion(['reducedMotion'], ({ reducedMotion }) => {
  reduced = reducedMotion
  return () => {
    tween?.kill()
    tween = null
  }
})
</script>

<style scoped lang="scss">
// × 的紅橘狀態：框與字瞬間變 --color-signal，沒有過渡
@mixin signal-state {
  border-color: var(--color-signal);
  color: var(--color-signal);
}

// 蓋滿全螢幕、墨紫底；遮罩透明（背後的浮層被蓋住）
.project-lightbox {
  inline-size: 100%;
  block-size: 100dvh;
  color: var(--color-white);
  background-color: var(--color-ink-950);

  &::backdrop {
    background-color: transparent;
  }

  &[open] {
    display: grid;
  }
}

// 單一格：× 與圖片疊在同一格（Grid 同格疊放，不用定位）
.project-lightbox__stage {
  display: grid;
  grid-template: minmax(0, 1fr) / minmax(0, 1fr);
  block-size: 100dvh;
}

// ×：右上；框 1px、方形 44（本身就達到點擊範圍，不需要擴大）
.project-lightbox__close {
  z-index: var(--z-over-brush); // 壓在圖片外框之上（Grid 子元素，不需定位），外框的留白才不會蓋住 ×
  grid-area: 1 / 1;
  place-self: start end;
  display: grid;
  place-items: center;
  inline-size: 2.75rem;
  block-size: 2.75rem;
  margin: 16px;
  padding: 0;
  border: 1px solid var(--color-white);
  background-color: transparent;
  color: var(--color-white);
  cursor: pointer;

  &:focus-visible:not(.is-quiet) {
    @include signal-state;

    outline: 2px solid var(--color-white);
    outline-offset: 2px;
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

.project-lightbox__close-icon {
  inline-size: 14px;
  block-size: 14px;
  overflow: visible;
}

// 圖片與說明：置中，上下左右留白讓 × 不蓋到圖；圖片依畫面縮放、不裁切（max 尺寸＋object-fit: contain）
.project-lightbox__figure {
  grid-area: 1 / 1;
  display: grid;
  gap: 12px;
  place-items: center;
  place-self: center;
  max-inline-size: 100%;
  padding: 72px 24px;
}

.project-lightbox__image {
  inline-size: auto;
  block-size: auto;
  max-inline-size: 100%;
  max-block-size: calc(100dvh - 144px - 56px);
  object-fit: contain;
}

// 說明（Caption：TC Medium 14／20）
.project-lightbox__caption {
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 20px;
  color: var(--color-purple-300);
  text-align: center;
}
</style>
