// usePressHold：「按下、放開後停留一會兒再變回」的共用邏輯（工作單 11 追加 22，由 ScrollCue 的寫法原樣搬出）。
//
// 主要責任：
// 1. usePressHold() 回傳 { pressed, releasing, attach }：
//    - pressed：按下中（pointerdown 到放開後再停留 duration('scroll-cue-press-hold') 為止）為 true，元件綁到 is-pressed class。
//    - releasing：停留結束的那一刻（約兩個畫面）為 true，元件綁到 is-press-releasing class，讓這一次變回沒有過渡。
//    - attach(el, { onChange })：在元素上登記 pointerdown、pointerup、pointercancel、pointerleave，回傳清除函式。
//      onChange(active) 在「進入按下」（true）與「停留結束」（false）時呼叫，讓元件更新自己的強調狀態（例如暫停動畫）。
// 2. 按下不依 hover 條件，一律登記（觸控沒有 hover）。放開（pointerup／pointercancel／pointerleave 都會進來，只處理第一次）後
//    不立刻解除，等 --duration-scroll-cue-press-hold 秒（觸控、滑鼠相同）才移除 pressed；停留期間再次按下則取消計時、維持按下。
// 3. 停留結束時 pressed 變 false 的同一刻 releasing 變 true，過兩個畫面（第一個畫面已用「沒有過渡」算過樣式）後才拿掉。
// 4. 清除函式：移除事件、取消計時與排程，pressed 還原為 false。
//
// 限制：
// - 不用 CSS 的 :active：iOS Safari 的 :active 不穩定，觸控也要看得到按下的樣子，所以以 class 表示（pressed）。
// - 需要 releasing 的原因：停留結束時元件的顏色等要「同一格一起瞬間變回」。元件平常在移開時有過渡（顏色慢慢變回），
//   若不暫時關掉過渡，iPhone 上不同部分會各自慢慢變回、分開變色；releasing 期間元件把過渡設為 none。
// - 時間只讀 Token（duration('scroll-cue-press-hold')），不寫死秒數；減少動態時它也不歸零（停留時間不是動畫）。
// - attach 與 duration() 只能在瀏覽器呼叫（例如 onMounted 或 useMotion 的 setup 內）；本檔模組頂層只有 import，
//   vite-ssg 建置與 Vitest（node）可安全載入。

import { ref } from 'vue'
import { duration } from '@/composables/useMotion.js'

/**
 * 在元件 setup 中呼叫，回傳 { pressed, releasing, attach }（說明見檔頭）。
 * 副作用：只建立兩個 ref；事件與計時器在 attach 之後才有。
 */
export function usePressHold() {
  const pressed = ref(false) // 按下中（含放開後的停留），綁到 is-pressed class
  const releasing = ref(false) // 停留結束的那一刻，綁到 is-press-releasing class

  /**
   * 在元素上登記按下相關事件。回傳清除函式（移除事件、取消計時與排程、pressed 還原為 false）。
   * options.onChange(active)：進入按下時 active 為 true；停留結束時為 false（此時 pressed、releasing 已更新）。
   * 副作用：加事件監聽、設定計時器與 requestAnimationFrame；只能在瀏覽器呼叫。
   */
  function attach(el, { onChange } = {}) {
    let pressActive = false // 按下中（含停留）
    let holding = false // 已放開、正在停留（pressed 還沒移除）
    let holdTimer = 0 // 停留計時器
    let rafId = 0 // 拿掉 releasing 的排程

    // 取消停留計時與 releasing 的排程，並拿掉 releasing
    function cancelHold() {
      window.clearTimeout(holdTimer)
      holdTimer = 0
      window.cancelAnimationFrame(rafId)
      rafId = 0
      holding = false
      releasing.value = false
    }

    // 按下：取消停留（若有），維持／進入按下狀態
    function onDown() {
      cancelHold()
      pressActive = true
      pressed.value = true
      onChange?.(true)
    }

    // 放開（pointerup／pointercancel／pointerleave 都會進來，只處理第一次）：
    // 不立刻解除，等 --duration-scroll-cue-press-hold 秒後才呼叫 release
    function onUp() {
      if (!pressActive || holding) return
      holding = true
      holdTimer = window.setTimeout(release, duration('scroll-cue-press-hold') * 1000)
    }

    // 停留結束：移除按下狀態，同一刻加上 releasing 讓元件這一次沒有過渡、一起瞬間變回，
    // 等兩個畫面（第一個畫面已用沒有過渡的樣式算過）後拿掉 releasing
    function release() {
      holdTimer = 0
      holding = false
      pressActive = false
      pressed.value = false
      releasing.value = true
      onChange?.(false)
      rafId = window.requestAnimationFrame(() => {
        rafId = window.requestAnimationFrame(() => {
          rafId = 0
          releasing.value = false
        })
      })
    }

    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)
    el.addEventListener('pointerleave', onUp)

    return () => {
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
      el.removeEventListener('pointerleave', onUp)
      cancelHold()
      pressed.value = false
    }
  }

  return { pressed, releasing, attach }
}
