// smoothScroll：全站唯一的「平滑捲到某處」工具（網頁與浮層內部的捲動框都用它）。
//
// 主要責任：
// 1. smoothScroll(target, options)：以 GSAP 的捲動外掛把容器（預設整個網頁）捲到目的地，
//    時間依距離換算（基本時間＋每個畫面增加，有上限），曲線為 --ease-scroll；回傳 Promise。
// 2. 每個容器各自只允許一趟捲動：同一個目的地（1px 內）不重新開始；改去別處則舊的一趟回傳 'replaced'；
//    訪客自己捲動（滾輪、觸控、鍵盤）時立刻停下並回傳 'stopped'。
// 3. 到達後若有 focusTo，把焦點移到該元素（不再捲動頁面）。
// 4. 減少動態時直接跳到目的地（時間 Token 為 0，仍走同一套流程）。
// 5. scrollDuration：換算秒數的純函式，供測試使用。
//
// 限制：
// - 只能在瀏覽器的事件處理中呼叫；模組頂層只有 import，vite-ssg 建置與 Vitest（node）可安全載入。
// - 不碰網址（不呼叫 Router、history、location）；網址由 07 負責。
// - 一般函式，不綁元件生命週期，所以手機選單關閉（元件卸載）時捲動不會被停掉。
// - GSAP 外掛由 useMotion 註冊；條件、時間與曲線一律透過 useMotion 的 isMatched、duration、ease 取得，
//   本檔不讀 CSS 變數、不寫死秒數與曲線。

import { gsap } from 'gsap'
import { isMatched, duration, ease } from '@/composables/useMotion.js'

// 容器 → 進行中的那一趟。window 與元素都能當鍵，容器被移除時自動釋放
const runs = new WeakMap()

// 判斷兩個目的地是否算同一處（差距 1px 內）
const SAME_SPOT_PX = 1

/**
 * 供測試使用，各段不使用：依距離換算捲動秒數。
 * 秒數 = min(max, base + perScreen × 畫面數)，畫面數 = |distance| ÷ viewport；viewport 為 0 時回傳 0。
 * 純函式，不碰瀏覽器。smoothScroll 內部使用同一個函式。
 */
export function scrollDuration(distance, viewport, { base, perScreen, max }) {
  if (!viewport) return 0
  const screens = Math.abs(distance) / viewport
  return Math.min(max, base + perScreen * screens)
}

// 檢查參數；不合法時丟出錯誤。在碰到任何瀏覽器 API 之前執行，讓 node 環境也能驗證
function assertArguments(target, offset) {
  const isNumber = typeof target === 'number' && Number.isFinite(target)
  const isElement = typeof Element !== 'undefined' && target instanceof Element
  if (!isNumber && !isElement) {
    throw new Error('smoothScroll 的 target 必須是 Element 或數字（px）')
  }
  if (typeof offset !== 'number' || !Number.isFinite(offset)) {
    throw new Error('smoothScroll 的 offset 必須是數字（px）')
  }
}

// 容器目前的捲動位置、可見高度與最大可捲動量。副作用：只讀；只能在瀏覽器呼叫
function measure(container) {
  if (container === window) {
    const doc = document.documentElement
    const viewport = window.innerHeight
    return {
      current: window.scrollY,
      viewport,
      max: Math.max(0, Math.max(doc.scrollHeight, document.body.scrollHeight) - viewport),
    }
  }
  return {
    current: container.scrollTop,
    viewport: container.clientHeight,
    max: Math.max(0, container.scrollHeight - container.clientHeight),
  }
}

// 算出目的地的捲動位置（限制在 0 到最大可捲動量之間）。副作用：只讀
function resolveDestination(target, container, offset, { current, max }) {
  let position = target
  if (typeof target !== 'number') {
    const containerTop = container === window ? 0 : container.getBoundingClientRect().top
    position = target.getBoundingClientRect().top - containerTop + current - offset
  }
  return Math.min(max, Math.max(0, position))
}

// 把焦點移到目的地。副作用：沒有 tabindex 時加上 tabindex="-1"、加上 data-scroll-target 標記，
// 並以 preventScroll 聚焦（不讓瀏覽器再捲動）
function moveFocus(element) {
  if (!element.hasAttribute('tabindex')) element.setAttribute('tabindex', '-1')
  element.setAttribute('data-scroll-target', '')
  element.focus({ preventScroll: true })
}

// 結束某一趟：從容器的記錄移除（若仍是當前那一趟），讓所有等待者得到同一個結果。副作用：resolve Promise
function settle(container, run, result) {
  if (run.done) return
  run.done = true
  if (runs.get(container) === run) runs.delete(container)
  run.waiters.forEach((resolve) => resolve(result))
}

// 停掉容器進行中的那一趟（回傳 'replaced'、不移焦點），並中止其動畫。副作用：kill 動畫
function replaceRun(container) {
  const old = runs.get(container)
  if (!old) return
  settle(container, old, 'replaced')
  old.tween?.kill()
}

/**
 * 平滑捲到目的地。回傳 Promise：'arrived'（到達，含減少動態時直接跳）、
 * 'stopped'（訪客自己捲動而停下）、'replaced'（被同一容器的新呼叫取代）。
 * - target：Element，或數字（px，容器內的捲動位置，0＝頂端）；其他型別丟出錯誤。
 * - options.container：要捲的容器，預設 window；也可傳入可捲動的元素。
 * - options.offset：數字 px，預設 0；只在 target 是元素時使用（目的地頂端往下讓出的距離）。
 * - options.focusTo：Element；到達後把焦點移到它。不給就不移焦點。
 * 副作用：捲動容器、可能聚焦並在 focusTo 元素加上 tabindex 與 data-scroll-target；
 * 只能在瀏覽器的事件處理中呼叫。
 */
export function smoothScroll(target, { container = window, offset = 0, focusTo } = {}) {
  assertArguments(target, offset)

  // 先取得曲線：ease() 會確保外掛已註冊。減少動態分支用 gsap.set 跳轉，而 isMatched、duration 不會觸發註冊，
  // 若外掛尚未註冊，跳轉會無效，所以在量測與任何捲動之前先取得
  const scrollEase = ease('scroll')

  const position = measure(container)
  const destination = resolveDestination(target, container, offset, position)

  // 減少動態：停掉進行中的那一趟，直接跳過去
  if (isMatched('reducedMotion')) {
    replaceRun(container)
    gsap.set(container, { scrollTo: { y: destination, autoKill: false } })
    if (focusTo) moveFocus(focusTo)
    return Promise.resolve('arrived')
  }

  // 同一個目的地：不重新開始，焦點設定改用這一次的，兩個 Promise 得到同一個結果
  const existing = runs.get(container)
  if (existing && Math.abs(existing.destination - destination) <= SAME_SPOT_PX) {
    existing.focusTo = focusTo
    return new Promise((resolve) => existing.waiters.push(resolve))
  }

  // 不同目的地：舊的一趟 'replaced'，從目前位置出發
  replaceRun(container)

  return new Promise((resolve) => {
    const run = { destination, focusTo, waiters: [resolve], tween: null, done: false }
    runs.set(container, run)

    const seconds = scrollDuration(destination - position.current, position.viewport, {
      base: duration('scroll-base'),
      perScreen: duration('scroll-per-screen'),
      max: duration('scroll-max'),
    })

    run.tween = gsap.to(container, {
      scrollTo: {
        y: destination,
        autoKill: true,
        onAutoKill: () => settle(container, run, 'stopped'),
      },
      duration: seconds,
      ease: scrollEase,
      onComplete: () => {
        if (run.done) return
        if (run.focusTo) moveFocus(run.focusTo)
        settle(container, run, 'arrived')
      },
    })
  })
}
