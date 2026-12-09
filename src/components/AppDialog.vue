<!--
  AppDialog：全站共用的對話框（工作單 08）。手機選單（12）、作品浮層、大圖檢視（14+）都使用。

  主要責任：
  1. 包住原生對話框元素，用瀏覽器內建的「最上層」打開：背景不能點、不能 Tab、螢幕閱讀器不念，
     Esc 只關最上層，後打開的在上面（不用 z-index）。
  2. 鎖住背景捲動：在目標（預設整個網頁的 html，可用 lockTarget 指定捲動框）寫入行內 overflow: hidden；
     以「目標 → 層數、原本的行內值」計數，歸零才還原，所以兩層疊著打開也不會互相蓋掉。
  3. 打開時：記住打開者（焦點所在的元素；焦點不在任何元素上時，例如 Mac Safari 用滑鼠點按鈕，
     改用最後一次按下的按鈕或連結）；對話框內有 [data-dialog-start] 的元素就聚焦它，沒有就照瀏覽器預設（第一個可操作元素）。
  4. 關閉時依 returnFocus 還焦點：null＝回到打開者、元素＝回到該元素、false＝不移；一律不捲動頁面。
  5. 不自行決定關閉：Esc（cancel 事件）與點遮罩只發出 close-request，由使用處改 open；
     瀏覽器強制關閉時（cancel 不可取消、或沒有經過元件就關了）元件補做解鎖、還焦點並發出 closed('browser')。
  6. 上下層關係以 provide／inject 傳遞：上層關閉時（自己關或被瀏覽器關），開著的下層一起關
     （解鎖、不還焦點、發出 closed('parent')）。

  props：
  - open（必填）：true 打開、false 關閉，由使用處控制。
  - label（文字，輸出 aria-label）與 labelledby（id，輸出 aria-labelledby）：擇一必填，都沒給時 setup 丟出錯誤。
  - closeOnBackdrop：預設 false；true 時點對話框框外（按下與放開都在框外）發出 close-request('backdrop')。
  - lockTarget：要鎖捲動的元素，預設 null＝整個網頁；大圖傳浮層的對話框元素。
  - returnFocus：預設 null；Element 或 false；關閉當下才讀取。
  emits：close-request（參數 'cancel' 或 'backdrop'）、closed（參數 'browser' 或 'parent'）。
  slot：預設 slot 為內容。expose：el（對話框元素）。使用處的 class 等屬性落在對話框根元素上。

  限制：
  - 只在瀏覽器（onMounted 之後）碰 document 與對話框 API；vite-ssg 建置時沒有瀏覽器。
    不支援「建置時就打開」；沒有 JS 時對話框一律關閉。
  - 根元素不綁 open 屬性，一律由程式呼叫瀏覽器的打開與關閉方法。
  - 位置、z-index、transform 都不寫；顏色、尺寸、遮罩由使用處設定（本元件只歸零 padding、border、尺寸上限）。
  - 打開者在打開前會先失去焦點（blur），避免瀏覽器自己的「關閉時回到先前焦點」蓋掉 returnFocus 的設定。
-->
<template>
  <dialog
    ref="dialogEl"
    class="app-dialog"
    :aria-label="label || undefined"
    :aria-labelledby="labelledby || undefined"
    @cancel="onCancel"
    @close="onClose"
    @pointerdown="onPointerDown"
    @click="onClick"
  >
    <slot />
  </dialog>
</template>

<script>
// 模組層級：鎖捲動的計數（所有實例共用）與上下層溝通用的 key
const DIALOG_KEY = Symbol('app-dialog')

// 目標 → { count: 目前鎖了幾層, previous: 鎖之前的行內 overflow 值 }
const locks = new WeakMap()

// 最後一次按下的按鈕或連結（全頁共用）。Mac 的 Safari、Firefox 用滑鼠點按鈕時按鈕不會得到焦點，
// 打開時 document.activeElement 會是 body，這時改用它當打開者
let lastPressed = null
let pressListening = false // 全頁的 pointerdown 監聽是否已加上（全站只加一次）

// 記下按下位置往上最近的按鈕或連結；不是元素（例如文件本身）時清空
function onAnyPress(event) {
  lastPressed = event.target instanceof Element ? event.target.closest('button, a[href]') : null
}

// 加上全頁的 pointerdown 監聽（capture、passive）；第一次呼叫才加，之後不重複、也不移除。
// 副作用：改 document 的監聽；只能在瀏覽器呼叫
function listenPresses() {
  if (pressListening) return
  pressListening = true
  document.addEventListener('pointerdown', onAnyPress, { capture: true, passive: true })
}

// 鎖住目標的捲動。第一層時記下原本的行內值並設為 hidden；之後只加層數。副作用：改目標的行內樣式
function lockScroll(target) {
  const record = locks.get(target)
  if (record) {
    record.count += 1
    return
  }
  locks.set(target, { count: 1, previous: target.style.overflow })
  target.style.overflow = 'hidden'
}

// 解除一層鎖。層數歸零時還原原本的行內值。副作用：可能改目標的行內樣式
function unlockScroll(target) {
  const record = locks.get(target)
  if (!record) return
  record.count -= 1
  if (record.count > 0) return
  target.style.overflow = record.previous
  locks.delete(target)
}
</script>

<script setup>
import { inject, onBeforeUnmount, onMounted, provide, ref, watch } from 'vue'

const props = defineProps({
  // true 打開、false 關閉（由使用處控制）
  open: { type: Boolean, required: true },
  // 名稱（文字），輸出 aria-label；與 labelledby 擇一必填
  label: { type: String, default: '' },
  // 名稱（元素 id），輸出 aria-labelledby；與 label 擇一必填
  labelledby: { type: String, default: '' },
  // 點對話框框外是否發出 close-request('backdrop')
  closeOnBackdrop: { type: Boolean, default: false },
  // 要鎖捲動的元素；null＝整個網頁（html）
  lockTarget: { type: Object, default: null },
  // 關閉後的焦點：null＝打開者、Element＝該元素、false＝不移（關閉當下讀取）
  returnFocus: { type: [Object, Boolean], default: null },
})

const emit = defineEmits(['close-request', 'closed'])

// 沒有名稱時丟出錯誤，讓開發與建置都失敗
if (!props.label && !props.labelledby) {
  throw new Error('AppDialog：label（文字）與 labelledby（id）至少要給一個，對話框才有名稱給螢幕閱讀器')
}

const dialogEl = ref(null)

let active = false // 這個實例目前是否處於「已打開、尚未收尾」
let opener = null // 打開前的焦點元素（打開者）
let lockedTarget = null // 這個實例鎖住的目標；沒鎖時為 null（每個實例最多鎖一次）
let expectedClose = 0 // 元件自己呼叫關閉而還沒收到的 close 事件數，用來和瀏覽器強制關閉區分
let pointerDownOutside = false // 這次按下是否發生在對話框框外

// 下層登記表：關閉時一起關。子孫的 AppDialog 會登記到最近的上層
const children = new Set()
const parent = inject(DIALOG_KEY, null)
const self = { passiveClose }
provide(DIALOG_KEY, {
  register: (child) => children.add(child),
  unregister: (child) => children.delete(child),
})

// 鎖住背景捲動（每個實例最多一次）。副作用：改目標的行內 overflow
function acquireLock() {
  if (lockedTarget) return
  lockedTarget = props.lockTarget ?? document.documentElement
  lockScroll(lockedTarget)
}

// 解除這個實例的鎖（沒鎖時什麼都不做）
function releaseLock() {
  if (!lockedTarget) return
  unlockScroll(lockedTarget)
  lockedTarget = null
}

// 打開後聚焦對話框內第一個 [data-dialog-start]（跳過更下層對話框裡的）；沒有就維持瀏覽器預設。
// 副作用：沒有 tabindex 時補 tabindex="-1"；以 preventScroll 聚焦
function focusStart(el) {
  const start = [...el.querySelectorAll('[data-dialog-start]')].find((node) => node.closest('dialog') === el)
  if (!start) return
  if (!start.hasAttribute('tabindex')) start.setAttribute('tabindex', '-1')
  start.focus({ preventScroll: true })
}

// 依 returnFocus 還焦點：false 不移；Element 回到該元素；null 回到打開者。對象不在文件中就不移。一律不捲動頁面
function restoreFocus() {
  const target = props.returnFocus
  const to = target === false ? null : target instanceof Element ? target : opener
  opener = null
  if (to && to.isConnected && typeof to.focus === 'function') to.focus({ preventScroll: true })
}

// 請所有開著的下層「被動關閉」
function closeChildren() {
  ;[...children].forEach((child) => child.passiveClose())
}

// 取得打開者：焦點所在的元素（不是 body）；沒有時用最後一次按下的按鈕或連結（仍在文件中才用）；都沒有為 null
function findOpener() {
  const current = document.activeElement
  if (current instanceof HTMLElement && current !== document.body) return current
  return lastPressed?.isConnected ? lastPressed : null
}

// 打開：記住打開者 → 讓打開者失去焦點 → 以最上層打開 → 鎖捲動 → 聚焦開頭。副作用：改焦點、DOM、行內樣式
function openDialog() {
  const el = dialogEl.value
  if (!el || active || el.open) return
  opener = findOpener()
  // 先讓打開者失去焦點：否則瀏覽器關閉對話框時會自己把焦點還給它（含捲動），蓋掉 returnFocus 的設定
  opener?.blur()
  el.showModal()
  active = true
  acquireLock()
  focusStart(el)
}

// 由使用處關閉（open 變 false）：先關下層 → 關自己 → 解鎖 → 還焦點。不發出 closed（使用處已知道）
function closeDialog() {
  if (!active) return
  active = false
  closeChildren()
  const el = dialogEl.value
  if (el?.open) {
    expectedClose += 1
    el.close()
  }
  releaseLock()
  restoreFocus()
}

// 被動關閉（上層關閉時）：先關自己的下層，關自己、解鎖、不還焦點，發出 closed('parent')
function passiveClose() {
  if (!active) return
  active = false
  closeChildren()
  const el = dialogEl.value
  if (el?.open) {
    expectedClose += 1
    el.close()
  }
  releaseLock()
  opener = null
  emit('closed', 'parent')
}

// Esc、Android 返回等瀏覽器的關閉要求：可取消時攔下並請使用處決定；不可取消時不攔，由 close 事件處理
function onCancel(event) {
  if (!event.cancelable) return
  event.preventDefault()
  emit('close-request', 'cancel')
}

// close 事件：自己呼叫的關閉不處理；其餘視為瀏覽器強制關閉，補做收尾並發出 closed('browser')
function onClose() {
  if (expectedClose > 0) {
    expectedClose -= 1
    return
  }
  if (!active) return
  active = false
  closeChildren()
  releaseLock()
  restoreFocus()
  emit('closed', 'browser')
}

// 這個滑鼠／觸控事件是否落在遮罩上：事件目標是對話框本身，而且座標在對話框的方框之外
function isOnBackdrop(event) {
  const el = dialogEl.value
  if (!el || event.target !== el) return false
  const rect = el.getBoundingClientRect()
  return (
    event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom
  )
}

// 記下這次按下是否在框外（從框內拖到框外放開不算點遮罩）
function onPointerDown(event) {
  pointerDownOutside = props.closeOnBackdrop && isOnBackdrop(event)
}

// 按下與放開都在框外才發出 close-request('backdrop')
function onClick(event) {
  const wasOutside = pointerDownOutside
  pointerDownOutside = false
  if (props.closeOnBackdrop && wasOutside && isOnBackdrop(event)) emit('close-request', 'backdrop')
}

watch(
  () => props.open,
  (isOpen) => (isOpen ? openDialog() : closeDialog()),
)

onMounted(() => {
  listenPresses()
  parent?.register(self)
  if (props.open) openDialog()
})

// 卸載時仍開著：先讓下層被動關閉（它們不再還焦點），再關自己、解鎖、依 returnFocus 還焦點（未給時回到打開者）；不發出事件
onBeforeUnmount(() => {
  parent?.unregister(self)
  if (!active) return
  active = false
  closeChildren()
  const el = dialogEl.value
  if (el?.open) {
    expectedClose += 1
    el.close()
  }
  releaseLock()
  restoreFocus()
})

defineExpose({ el: dialogEl })
</script>

<style scoped lang="scss">
// 只歸零瀏覽器預設的內距、邊框與尺寸上限；顏色、尺寸、遮罩由使用處設定。
// 用 :where() 讓這裡的權重為 0，使用處的 class 不論載入順序都能蓋過
:where(.app-dialog) {
  max-inline-size: none;
  max-block-size: none;
  padding: 0;
  border: 0;
  overscroll-behavior: contain;
}
</style>
