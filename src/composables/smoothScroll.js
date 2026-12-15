// smoothScroll：全站唯一的「平滑捲到某處」工具（網頁與浮層內部的捲動框都用它）。
//
// 主要責任：
// 1. smoothScroll(target, options)：以 GSAP 的捲動外掛把容器（預設整個網頁）捲到目的地，
//    時間依距離換算（基本時間＋每個畫面增加，有上限），曲線為 --ease-scroll；回傳 Promise。
// 2. 每個容器各自只允許一趟捲動：同一個目的地（1px 內）不重新開始；改去別處則舊的一趟回傳 'replaced'；
//    訪客自己捲動時立刻停下並回傳 'stopped'：捲動那一趟開始後監聽 touchstart、wheel、捲動按鍵（keydown）與落在捲軸上的
//    pointerdown，任一發生即停；另外有滑鼠或觸控板（isMatched('finePointer')）時，在每一格（GSAP 寫入位置之前）比對實際位置與上一格寫入後讀回的位置，
//    差超過 max(USER_SCROLL_PX, 最近 LAG_STEPS 格的最大移動量 × LAG_STEPS) 也算（保險）；只有觸控時不做位置比對
//    （訪客自己捲動一定先碰螢幕，touchstart 會抓到；位置比對只會因 iPhone 晚報舊位置而誤判）。
//    不使用 GSAP 的 autoKill：iPhone 讀到的捲動位置會晚報舊值（實測設定 590.6 後讀到 577，差 13.6px），
//    autoKill（容許 7px）會誤判為訪客捲動而停下。
//    （因此 keydown 首次出現在 src/：GSAP 沒有鍵盤偵測，只能自己聽；它只在捲動期間掛在 document，結束即移除。）該趟結束（到達、停下、被取代）時一律移除所有監聽。
// 3. 到達後若有 focusTo，把焦點移到該元素（不再捲動頁面）。
// 4. 減少動態時直接跳到目的地（時間 Token 為 0，仍走同一套流程）。
//    options.instant 為 true 時走同一個「直接跳」的分支（停掉進行中的那一趟、直接跳、有 focusTo 時移焦點、回傳 'arrived'）；
//    只用在非點擊造成的捲動（例如 About 切換模式後回到同一題、直接打開網址），點擊一律平滑。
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

// 實際捲動位置與上一格設定的位置差超過這個值，才算訪客自己捲動（保險）。
// 取 100 的原因：iPhone 會晚報舊位置（實測差 13.6px，快速捲動時更多），太小會把正常捲動誤判為訪客捲動；
// 訪客真正拖動或甩動時差距遠大於此。
const USER_SCROLL_PX = 100

// 位置比對的容許值再依「最近 LAG_STEPS 格的最大移動量 × LAG_STEPS」放寬（與 USER_SCROLL_PX 取較大者）。
// iPad 接觸控板同為 WebKit，也可能晚報舊位置（iPhone 實測最長一趟中段一格移動 102px，晚報剛好落後一格 103px）；
// 以最近的移動量放寬，快速捲動時容許值隨之變大，訪客真正拖動的差距仍遠超過。
const LAG_STEPS = 3

// 會捲動頁面的按鍵（keydown 的 key 值）：方向上下、PageUp／PageDown、Home／End、空白鍵、Tab（Tab 會把焦點帶到畫面外而捲動）
const SCROLL_KEYS = ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Tab']

/**
 * 供測試使用，各段不使用：這個按鍵是否算訪客捲動（清單見 SCROLL_KEYS）。純函式，不碰瀏覽器。
 */
export function isScrollKey(key) {
  return SCROLL_KEYS.includes(key)
}

/**
 * 供測試使用，各段不使用：實際位置與上一格設定的位置，差的絕對值是否超過
 * max(USER_SCROLL_PX, recentStep × LAG_STEPS)（算訪客捲動）。recentStep 為最近 LAG_STEPS 格的最大移動量，預設 0。
 * 純函式，不碰瀏覽器。
 */
export function isUserScroll(actual, expected, recentStep = 0) {
  return Math.abs(actual - expected) > Math.max(USER_SCROLL_PX, recentStep * LAG_STEPS)
}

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
function assertArguments(target, offset, instant) {
  const isNumber = typeof target === 'number' && Number.isFinite(target)
  const isElement = typeof Element !== 'undefined' && target instanceof Element
  if (!isNumber && !isElement) {
    throw new Error('smoothScroll 的 target 必須是 Element 或數字（px）')
  }
  if (typeof offset !== 'number' || !Number.isFinite(offset)) {
    throw new Error('smoothScroll 的 offset 必須是數字（px）')
  }
  if (typeof instant !== 'boolean') {
    throw new Error('smoothScroll 的 instant 必須是布林值')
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

// 是否為落在捲軸上的 pointerdown。window：點擊位置在可視區（不含捲軸）之外；
// 元素：點擊位置在元素範圍內，但在元素的 clientWidth／clientHeight 之外。副作用：只讀；只能在瀏覽器呼叫
function isScrollbarPointer(event, container) {
  if (container === window) {
    const doc = document.documentElement
    return event.clientX >= doc.clientWidth || event.clientY >= doc.clientHeight
  }
  const rect = container.getBoundingClientRect()
  const x = event.clientX - rect.left
  const y = event.clientY - rect.top
  const inside = x >= 0 && y >= 0 && x <= rect.width && y <= rect.height
  return inside && (x >= container.clientWidth || y >= container.clientHeight)
}

// 容器目前的捲動位置。副作用：只讀；只能在瀏覽器呼叫
function currentPosition(container) {
  return container === window ? window.scrollY : container.scrollTop
}

// 開始監聽訪客捲動：touchstart、wheel（掛在容器，passive）、捲動按鍵 keydown（掛在 document）、
// 落在捲軸上的 pointerdown（掛在容器）；任一發生就呼叫 onUser。回傳移除所有監聽的函式。副作用：加事件監聽
function listenUserScroll(container, onUser) {
  const onKey = (event) => {
    if (isScrollKey(event.key)) onUser()
  }
  const onPointer = (event) => {
    if (isScrollbarPointer(event, container)) onUser()
  }
  const passive = { passive: true }
  container.addEventListener('touchstart', onUser, passive)
  container.addEventListener('wheel', onUser, passive)
  container.addEventListener('pointerdown', onPointer)
  document.addEventListener('keydown', onKey)
  return () => {
    container.removeEventListener('touchstart', onUser, passive)
    container.removeEventListener('wheel', onUser, passive)
    container.removeEventListener('pointerdown', onPointer)
    document.removeEventListener('keydown', onKey)
  }
}

// 結束某一趟：移除這一趟的訪客捲動監聽；從容器的記錄移除（若仍是當前那一趟），讓所有等待者得到同一個結果。
// 副作用：移除事件監聽、resolve Promise
function settle(container, run, result) {
  if (run.done) return
  run.done = true
  run.removeListeners?.()
  run.removeListeners = null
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
 * - options.instant：布林，預設 false；true 時不平滑、直接跳（行為同減少動態：停掉進行中的那一趟、有 focusTo 時移焦點、回傳 'arrived'）。
 *   只用在非點擊造成的捲動（模式切換、直接打開網址），點擊一律平滑；不是布林時丟出錯誤。
 * 副作用：捲動容器、可能聚焦並在 focusTo 元素加上 tabindex 與 data-scroll-target；
 * 只能在瀏覽器的事件處理中呼叫。
 */
export function smoothScroll(target, { container = window, offset = 0, focusTo, instant = false } = {}) {
  assertArguments(target, offset, instant)

  // 先取得曲線：ease() 會確保外掛已註冊。減少動態分支用 gsap.set 跳轉，而 isMatched、duration 不會觸發註冊，
  // 若外掛尚未註冊，跳轉會無效，所以在量測與任何捲動之前先取得
  const scrollEase = ease('scroll')

  const position = measure(container)
  const destination = resolveDestination(target, container, offset, position)

  // 減少動態或 instant：停掉進行中的那一趟，直接跳過去
  if (instant || isMatched('reducedMotion')) {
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
    const run = { destination, focusTo, waiters: [resolve], tween: null, done: false, removeListeners: null }
    runs.set(container, run)

    const seconds = scrollDuration(destination - position.current, position.viewport, {
      base: duration('scroll-base'),
      perScreen: duration('scroll-per-screen'),
      max: duration('scroll-max'),
    })

    // 訪客自己捲動：停下動畫、不移焦點
    const stop = () => {
      if (run.done) return
      run.tween?.kill()
      settle(container, run, 'stopped')
    }

    // 上一格寫入後讀回的位置（瀏覽器實際接受的值），初值為出發位置。
    // 比對必須在 GSAP 寫入這一格的位置「之前」：寫入後容器的位置已被這一格覆蓋，
    // 讀到的只是這一格的捲動量（長距離曲線中段可能超過 USER_SCROLL_PX，會把正常捲動誤判為訪客捲動），
    // 訪客真的拖動時也已被覆蓋而比對不到。所以用 ticker（prioritize）在 tween render 之前先比對，
    // 在 onUpdate（render 之後）才把 lastSet 更新為讀回的實際位置。
    // 只有有滑鼠或觸控板時才做位置比對（開始時問一次）；只有觸控時訪客一定先碰螢幕，touchstart 會抓到。
    // recentSteps 記最近 LAG_STEPS 格（相鄰兩次 onUpdate 讀回位置的差的絕對值），用來放寬容許值。
    let lastSet = position.current
    const watchPosition = isMatched('finePointer')
    const recentSteps = []
    const check = () => {
      if (run.done) return
      if (isUserScroll(currentPosition(container), lastSet, Math.max(0, ...recentSteps))) stop()
    }

    run.tween = gsap.to(container, {
      scrollTo: { y: destination, autoKill: false },
      duration: seconds,
      ease: scrollEase,
      onUpdate: () => {
        if (run.done || !watchPosition) return
        const actual = currentPosition(container)
        recentSteps.push(Math.abs(actual - lastSet))
        if (recentSteps.length > LAG_STEPS) recentSteps.shift()
        lastSet = actual
      },
      onComplete: () => {
        if (run.done) return
        if (run.focusTo) moveFocus(run.focusTo)
        settle(container, run, 'arrived')
      },
    })

    // 捲動開始後才監聽（有滑鼠或觸控板時含 ticker 比對，prioritize＝true 讓它在同一個 tick 中、tween render 之前執行）；
    // 若動畫已同步結束（run.done）就不需要監聽。移除（settle 時）時一併移除 ticker
    if (!run.done) {
      const removeEvents = listenUserScroll(container, stop)
      if (watchPosition) gsap.ticker.add(check, false, true)
      run.removeListeners = () => {
        removeEvents()
        if (watchPosition) gsap.ticker.remove(check)
      }
    }
  })
}
