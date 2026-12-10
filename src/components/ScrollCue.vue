<!--
  ScrollCue：全站共用的捲動提示（Scroll Cue，工作單 06）。

  主要責任：
  1. 畫面上由上而下是文字（SCROLL／NEXT）、圓框、往下的箭頭；箭頭平常上下浮動，hover 與鍵盤聚焦時停在最低點。
  2. 兩種模式：
     - 按鈕模式（給 to）：點擊時呼叫 smoothScroll。to 為段落 id（字串）→ 捲到該段並把焦點移到該段；
       to 為數字（px）→ 捲到該位置、焦點不移。
     - 連結模式（給 href，例如 '#about'）：渲染成 a，不攔截點擊、不呼叫 JS，沒有 JS 時瀏覽器直接跳。
     to 與 href 必須剛好給一個，否則丟出錯誤。
  3. 螢幕閱讀器名稱＝畫面文字＋中文說明（段落用 sections.js 的 label）；箭頭 aria-hidden。
     名稱以 aria-labelledby 只取畫面文字與中文說明，通知區不算進名稱。
     kind 改變且焦點正停在本元件上時，以 aria-live="polite" 通知完整名稱。
  4. 強調狀態（hover、鍵盤聚焦、按下）：三個來源分開記，都解除才離開；離開時箭頭從最低點接著往上浮，位置不跳。
     按下與放開後的停留由 usePressHold 處理（pointerdown 加 class is-pressed，觸控沒有 hover，不使用 CSS :active，
     因為 iOS Safari 的 :active 不穩定；不依 hover 條件，一律登記）。放開（pointerup／pointercancel／pointerleave）後
     is-pressed 再維持 --duration-scroll-cue-press-hold（300ms）才移除，讓手指離開後仍看得到紅橘；停留期間再次按下則取消計時、維持按下。
     移除那一刻字、圓框、箭頭同一格一起變回：暫時加 is-press-releasing（transition: none），過兩個畫面後拿掉。
     停留期間箭頭維持最低點，移除後照原本邏輯接著浮動。
     減少動態時不浮動，但 hover／聚焦時箭頭仍瞬間下移。
  限制：
  - 擺放由使用處負責（固定在右下的外層是 ScrollCueDock）；本元件不使用 position。
  - 箭頭位置只由 GSAP 控制，CSS 不對箭頭寫 transform 或 transition（禁用 CSS 例外：GSAP 寫入 transform）。
  - GSAP、document 只在 onMounted 之後（useMotion 的 setup、事件處理）使用，vite-ssg 建置時不碰瀏覽器。
  - 聚焦時只變紅橘、外框保持透明，不顯示焦點框（禁用 CSS 例外；全站焦點框定案時回頭檢查）。
  - 移開時 color 與圓框 box-shadow 才有過渡（禁用 CSS 例外：移開時變回原色），移進瞬間；
    觸控放開後停留結束的那一次沒有過渡（is-press-releasing）。
  - 根元素 user-select: none 與 -webkit-touch-callout: none：長按時不選取文字、不跳出 iOS 的長按選單。
-->
<template>
  <component
    :is="href ? 'a' : 'button'"
    ref="rootEl"
    :class="['scroll-cue', { 'scroll-cue--next': kind === 'next', 'is-pressed': pressed, 'is-press-releasing': releasing }]"
    :href="href"
    :type="href ? undefined : 'button'"
    :aria-labelledby="nameId"
    @click="onClick"
  >
    <span class="scroll-cue__label">
      <span :id="nameId" class="scroll-cue__name">
        <span class="scroll-cue__text">{{ labelText }}</span>
        <span class="sr-only">{{ description }}</span>
      </span>
      <span class="sr-only" aria-live="polite">{{ liveText }}</span>
    </span>
    <span class="scroll-cue__ring">
      <svg
        ref="arrowEl"
        class="scroll-cue__arrow"
        viewBox="0 0 24 24"
        width="24"
        height="24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M12 4v15M12 19l-6-6M12 19l6-6" />
      </svg>
    </span>
  </component>
</template>

<script setup>
import { computed, nextTick, ref, useId, watch } from 'vue'
import { gsap } from 'gsap'
import { useMotion, duration, ease } from '@/composables/useMotion.js'
import { smoothScroll } from '@/composables/smoothScroll.js'
import { usePressHold } from '@/composables/usePressHold.js'
import { sections } from '@/data/sections.js'

const props = defineProps({
  // 種類：'scroll'（SCROLL）或 'next'（NEXT）；其他值丟出錯誤
  kind: { type: String, default: 'scroll' },
  // 按鈕模式的目的地：sections.js 內的段落 id（字串），或捲動位置（數字 px）
  to: { type: [String, Number], default: null },
  // 連結模式：例如 '#about'；與 to 擇一
  href: { type: String, default: null },
})

// 檢查參數；不合法時丟出錯誤，讓開發與建置都失敗
const KINDS = ['scroll', 'next']
if (!KINDS.includes(props.kind)) {
  throw new Error(`ScrollCue 的 kind 只能是：${KINDS.join('、')}（收到「${props.kind}」）`)
}
const hasTo = props.to !== null && props.to !== undefined
const hasHref = props.href !== null && props.href !== undefined
if (hasTo === hasHref) {
  throw new Error('ScrollCue 的 to 與 href 必須剛好給一個（收到：' + (hasTo ? '兩個都有' : '兩個都沒有') + '）')
}
if (typeof props.to === 'string' && !sections.some((item) => item.id === props.to)) {
  throw new Error(
    `ScrollCue：找不到 to「${props.to}」。可用的 id：${sections.map((item) => item.id).join('、')}`,
  )
}
if (typeof props.to === 'number' && !Number.isFinite(props.to)) {
  throw new Error(`ScrollCue 的 to 為數字時必須是有限數字（收到「${props.to}」）`)
}

const rootEl = ref(null) // 根元素（按鈕或連結）
const arrowEl = ref(null) // 箭頭 svg（位置只由 GSAP 控制）
const { pressed, releasing, attach: attachPressHold } = usePressHold() // 按下與放開後停留（綁 is-pressed、is-press-releasing）
const liveText = ref('') // aria-live 通知區的文字，平常為空
const nameId = `${useId()}-name` // 無障礙名稱（畫面文字＋中文說明）的 id，供 aria-labelledby 使用

// 目的地段落：to 為段落 id，或 href 為 '#段落 id'；數字目的地或其他 href 時為 undefined
const targetSection = computed(() => {
  if (typeof props.to === 'string') return sections.find((item) => item.id === props.to)
  if (props.href && props.href.startsWith('#')) return sections.find((item) => item.id === props.href.slice(1))
  return undefined
})

// 畫面上的文字
const labelText = computed(() => (props.kind === 'next' ? 'NEXT' : 'SCROLL'))

// 緊接在畫面文字之後的中文說明（螢幕閱讀器用）
const description = computed(() => {
  if (!targetSection.value) return '，捲到下一題'
  const verb = props.kind === 'next' ? '前往下一段' : '捲到下一段'
  return `，${verb}：${targetSection.value.label}`
})

// 完整名稱（畫面文字＋中文說明），通知區使用
const fullName = computed(() => labelText.value + description.value)

// kind 改變時：先清空通知區；只有焦點正停在本元件上才寫入完整名稱。副作用：改 liveText、讀 document.activeElement
watch(
  () => props.kind,
  async () => {
    liveText.value = ''
    await nextTick()
    if (document.activeElement === rootEl.value) liveText.value = fullName.value
  },
)

// 按鈕模式的點擊：段落 → 捲到該段並移焦點；數字 → 捲到該位置、不移焦點；連結模式不處理。
// 副作用：呼叫 smoothScroll（捲動、移焦點）；找不到段落元素時不動作
function onClick() {
  if (props.href) return
  if (typeof props.to === 'string') {
    const section = document.getElementById(props.to)
    if (!section) return
    smoothScroll(section, { focusTo: section })
    return
  }
  smoothScroll(props.to)
}

// 浮動與 hover／聚焦／按下下移：條件為 reducedMotion（不浮動）與 hover（是否登記滑鼠事件）。
// 強調狀態分三個來源（鍵盤聚焦、滑鼠、按下），都解除才離開。離開時一般從最低點接著往上浮，
// 減少動態時箭頭立刻回 0。按下事件由 usePressHold 登記（不依 hover 條件，一律登記）；class 以響應式 pressed 綁定，不直接操作 classList。
// 回傳清除函式：移除事件、拆除動畫、箭頭回到 0、pressed 還原。
useMotion(['reducedMotion', 'hover'], ({ reducedMotion, hover }) => {
  const root = rootEl.value
  const arrow = arrowEl.value
  if (!root || !arrow) return

  const shift = parseFloat(getComputedStyle(root).getPropertyValue('--scroll-cue-shift')) || 0

  // 一個循環＝往下＋往上＝--duration-scroll-cue-float，所以單程為一半
  const floating = reducedMotion
    ? null
    : gsap.to(arrow, {
        y: shift,
        duration: duration('scroll-cue-float') / 2,
        ease: ease('float'),
        yoyo: true,
        repeat: -1,
      })

  let focusActive = root.matches(':focus-visible')
  let hoverActive = hover && root.matches(':hover')
  let pressActive = false // 按下中（含放開後的停留），由 usePressHold 的 onChange 更新
  let emphasized = false

  // 依三個來源重新判斷強調狀態；狀態沒變就不動
  function update() {
    const next = focusActive || hoverActive || pressActive
    if (next === emphasized) return
    emphasized = next
    if (next) {
      floating?.pause()
      gsap.set(arrow, { y: shift })
    } else if (floating) {
      // 單程結束的位置就是最低點；從那裡接著播，yoyo 會往上走
      floating.totalTime(floating.duration())
      floating.play()
    } else {
      gsap.set(arrow, { y: 0 })
    }
  }

  function onFocus() {
    focusActive = root.matches(':focus-visible')
    update()
  }
  function onBlur() {
    focusActive = false
    update()
  }
  function onEnter() {
    hoverActive = true
    update()
  }
  function onLeave() {
    hoverActive = false
    update()
  }

  // 按下：進入與停留結束時更新 pressActive，再重新判斷強調狀態
  const detachPressHold = attachPressHold(root, {
    onChange: (active) => {
      pressActive = active
      update()
    },
  })
  root.addEventListener('focus', onFocus)
  root.addEventListener('blur', onBlur)
  if (hover) {
    root.addEventListener('mouseenter', onEnter)
    root.addEventListener('mouseleave', onLeave)
  }
  update()

  return () => {
    detachPressHold()
    root.removeEventListener('focus', onFocus)
    root.removeEventListener('blur', onBlur)
    root.removeEventListener('mouseenter', onEnter)
    root.removeEventListener('mouseleave', onLeave)
    floating?.kill()
    gsap.set(arrow, { y: 0 })
  }
})
</script>

<style scoped lang="scss">
// 元件變數：--scroll-cue-ring（圓框粗細，平常 1px，hover／聚焦／按下時換成 Token）。
// 按下用 is-pressed class（不寫 :active，iOS Safari 不穩），不包在 hover mixin 內，觸控也生效
.scroll-cue {
  --scroll-cue-ring: 1px;

  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  inline-size: 60px;
  padding: 0;
  border: 0;
  outline: 2px solid transparent; // 蓋掉預設藍框；透明而非 none，讓 Windows 高對比模式仍顯示外框
  background-color: transparent;
  color: var(--color-ink-950);
  font: inherit;
  text-decoration: none;
  cursor: pointer;
  user-select: none; // 長按時不選取文字
  -webkit-touch-callout: none; // iOS 長按不跳出選單
  transition: color var(--duration-fast) var(--ease-standard); // 只有移開時有過渡，移進去見下方 transition: none

  &:focus-visible,
  &.is-pressed {
    --scroll-cue-ring: var(--scroll-cue-ring-hover);

    color: var(--color-signal);
    transition: none;

    .scroll-cue__ring {
      transition: none;
    }
  }

  // 觸控放開、停留結束的那一刻：字、圓框一起瞬間變回，不要過渡
  &.is-press-releasing {
    transition: none;

    .scroll-cue__ring {
      transition: none;
    }
  }

  @include hover {
    &:hover {
      --scroll-cue-ring: var(--scroll-cue-ring-hover);

      color: var(--color-signal);
      transition: none;

      .scroll-cue__ring {
        transition: none;
      }
    }
  }
}

// 用 grid 讓隱藏文字（中文說明、通知區）與畫面文字疊在同一格（grid-area: 1 / 1），不用 position、不用負值 margin：
// 隱藏文字在 grid 中是區塊，sr-only 的 1px 寬高才會生效，不會在 60px 寬內換行而撐高文字區塊（維持 16px）
.scroll-cue__label,
.scroll-cue__name {
  display: grid;
}

.scroll-cue__name {
  grid-area: 1 / 1;
}

.scroll-cue__text {
  grid-area: 1 / 1;
}

.scroll-cue__label .sr-only {
  grid-area: 1 / 1;
}

.scroll-cue__label {
  // SCROLL／NEXT 是單字，不得斷行；全站 overflow-wrap: anywhere 會在 60px 內把它拆開
  white-space: nowrap;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: var(--tracking-lg);
  line-height: calc(16 / 12);
}

// 圓框畫在內側（box-shadow inset），變粗時大小不變；不設背景色，看得到格線
.scroll-cue__ring {
  display: grid;
  place-items: center;
  inline-size: 60px;
  block-size: 60px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 var(--scroll-cue-ring) currentcolor;
  transition: box-shadow var(--duration-fast) var(--ease-standard); // 只有移開時有過渡
}
</style>
