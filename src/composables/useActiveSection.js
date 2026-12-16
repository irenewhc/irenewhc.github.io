// useActiveSection：全站唯一的段落偵測（工作單 07）。
// 主要責任：
//   1. 在瀏覽器量各段頂端與 Hero 標記（data-nav-marker）的位置，交給純函式 resolveSectionState 判斷，
//      結果寫入 useActiveSectionStore（current、isDark、isScrolled）。
//   2. 首頁路由（name 為 home）時，current 改變就以 router.replace 把網址 hash 改成 #段落（hero 時為空）。
//   3. 觸發量測：視窗捲動（passive）、視窗大小改變、整頁大小改變（ResizeObserver 觀察 html 元素）；
//      全部以 requestAnimationFrame 合併，同一畫面只量一次；啟動時先量一次。
//      這裡有自己的 ResizeObserver，不與 SectionShell 共用。
//   4. 每次量測都依 id 重新找段落與標記，段落被整個替換也不受影響。
//   5. --nav-bottom、--active-section-line 兩個 Token 在啟動與視窗大小改變時重讀，捲動時不重讀。
//   6. 直接打開 /#段落（工作單 16）：首頁路由且 hash 是 sections.js 的段落（不含 hero）時進入「等待」，
//      原因：啟動時瀏覽器還沒跳到錨點，立刻量到 Hero 會把 hash 清掉（Chrome 會因此停在首頁開頭）。
//      等待期間照常量並寫 store、但不改網址；等 window load → 字型載入（About 切行、ScrollTrigger refresh 之後版面才穩）→ 兩個畫面
//      （讓瀏覽器先還原重新整理的位置）後校正並結束等待；定位到哪裡見第 7 點。
//      訪客先動手（滾輪、觸控、捲動按鍵、點捲軸、點連結或按鈕）就放棄、不再移動畫面。
//      跳完、不用跳、放棄三種結束都重新與網址同步。作品網址與開發測試頁不等待。
//   7. 定位時機與位置（工作單 16 追加 1）：等待開始時（onMounted）就先定位一次，字型到齊、版面排好後再校正一次。
//      位置依序為：離開前記下的捲動位置（重新整理、上一頁，且 hash 與視窗寬度相同）→ 記不到時沿用「目前段落已是網址那一段就不動」
//      → 其餘（新開、寬度或 hash 不同）對齊該段開頭。
//      首頁存在期間，離開頁面（pagehide）時把 { hash, y, width } 存進 sessionStorage（qf-home-scroll），不在首頁路由時移除；
//      啟動時讀出並移除。讀寫失敗（無痕、被封鎖）當作沒有記錄。
//   8. 啟動時移除 html 元素的 data-placing（index.html 在網址帶 # 時加上、HomePage.vue 以它隱藏整頁），不論有沒有要定位。
// 限制：
//   - 只在瀏覽器執行（onMounted 之後）；請在首頁的 setup 中呼叫一次，測試頁僅供手動確認。
//   - 捲動位置只在上述「直接打開 /#段落」時跳（instant，啟動與校正各最多一次）；不移焦點。
//   - 不直接使用 useMotion、GSAP（上述那一次跳轉經由 smoothScroll）；減少動態不影響偵測。
import { onBeforeUnmount, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { sections } from '@/data/sections.js'
import { resolveSectionState, resolveStartTarget, resolveSavedPosition } from '@/utils/activeSection.js'
import { smoothScroll, isScrollKey } from '@/composables/smoothScroll.js'
import { useActiveSectionStore } from '@/stores/activeSection.js'

// 離開首頁時記下捲動位置用的 sessionStorage 鍵
const SCROLL_KEY = 'qf-home-scroll'

// 模組層級旗標：找不到 Hero 標記的開發警告，同一次開頁只顯示一次
let warnedMissingMarker = false

// 開發時在主控台顯示一次中文警告；正式建置不顯示
function warnMissingMarkerOnce() {
  if (!import.meta.env.DEV || warnedMissingMarker) return
  warnedMissingMarker = true
  console.warn('找不到 Hero 標記（data-nav-marker），暫時改用捲動 > 0 判斷是否離開頁首')
}

// 在元件 setup 中呼叫，啟動段落偵測；元件卸載時自動停止並清理
export function useActiveSection() {
  const store = useActiveSectionStore()
  const route = useRoute()
  const router = useRouter()

  let navBottom = 0
  let lineRatio = 0.25
  let frameId = 0
  let observer = null
  // 上一次的 current；null 表示尚未量過（啟動時第一次量的結果與網址相同時不改網址）
  let lastCurrent = null
  // 直接打開 /#段落 時等待中要跳去的段落 id；空字串表示不在等待（工作單 16）
  let startTarget = ''
  // 等待用的 requestAnimationFrame id（0 表示沒有）
  let startFrame = 0
  // 啟動時讀到的離開前位置 { hash, y, width }；沒有記錄為 null
  let saved = null
  // 這次進入頁面的方式（'navigate'、'reload'、'back_forward' 等）；讀不到為空字串
  let navigationType = ''

  // 讀 --nav-bottom、--active-section-line 兩個 Token 並記住；只能在瀏覽器呼叫
  function readLines() {
    const style = getComputedStyle(document.documentElement)
    navBottom = parseFloat(style.getPropertyValue('--nav-bottom')) || 0
    lineRatio = parseFloat(style.getPropertyValue('--active-section-line')) || 0.25
  }

  // 啟動時讀出並移除離開前記下的位置，並記下進入頁面的方式。讀取失敗當作沒有記錄。副作用：移除 sessionStorage 的 qf-home-scroll
  function readSaved() {
    navigationType = performance.getEntriesByType('navigation')[0]?.type ?? ''
    try {
      saved = JSON.parse(sessionStorage.getItem(SCROLL_KEY))
      sessionStorage.removeItem(SCROLL_KEY)
    } catch {
      saved = null
    }
  }

  // 離開頁面（pagehide）：首頁路由記下 { hash, y, width }，其他路由移除記錄。寫入失敗略過。副作用：寫入或移除 sessionStorage
  function savePosition() {
    try {
      if (route.name === 'home') {
        sessionStorage.setItem(SCROLL_KEY, JSON.stringify({ hash: route.hash, y: window.scrollY, width: window.innerWidth }))
      } else {
        sessionStorage.removeItem(SCROLL_KEY)
      }
    } catch {
      // 儲存被封鎖時當作沒有記錄
    }
  }

  // 當前網址的段落 hash（不含 #）；hero 對應空字串
  function hashOf(id) {
    return id === 'hero' ? '' : id
  }

  // 量一次：重新找段落與標記、判斷、寫入 store，並在需要時改網址 hash。只能在瀏覽器呼叫
  function measure() {
    const found = []
    for (const item of sections) {
      const el = document.getElementById(item.id)
      if (!el) continue
      found.push({ id: item.id, top: el.getBoundingClientRect().top, theme: item.theme })
    }

    const marker = document.querySelector('[data-nav-marker]')
    if (!marker) warnMissingMarkerOnce()

    const state = resolveSectionState({
      sections: found,
      viewportHeight: window.innerHeight,
      lineRatio,
      navBottom,
      markerTop: marker ? marker.getBoundingClientRect().top : null,
      scrollY: window.scrollY,
    })
    store.setActiveSectionState(state)

    // 等待直接打開的段落期間：只更新 store，不改網址（也不記 lastCurrent，結束時會重設）
    if (startTarget) return

    // 網址：只在首頁路由、current 改變時以 router.replace 改 hash
    const changed = state.current !== lastCurrent
    const isFirst = lastCurrent === null
    lastCurrent = state.current
    if (!changed || route.name !== 'home') return
    const nextHash = hashOf(state.current)
    const currentHash = route.hash.replace(/^#/, '')
    if (isFirst && currentHash === nextHash) return
    router.replace({ hash: nextHash ? `#${nextHash}` : '' })
  }

  // 排程下一個畫面量一次；同一畫面內多次呼叫只量一次（rAF 合併）
  function schedule() {
    if (frameId) return
    frameId = requestAnimationFrame(() => {
      frameId = 0
      measure()
    })
  }

  // 視窗大小改變：重讀 Token 後排程量測
  function onResize() {
    readLines()
    schedule()
  }

  // 訪客先動手的偵測：任一發生就放棄等待。處理函式只呼叫 endStartWait
  function onVisitorKey(event) {
    if (isScrollKey(event.key)) endStartWait()
  }
  // 只算落在捲軸上的 pointerdown（點頁面內容不算）
  function onVisitorPointer(event) {
    const root = document.documentElement
    if (event.clientX >= root.clientWidth || event.clientY >= root.clientHeight) endStartWait()
  }
  // 點連結或按鈕（導覽列會開始平滑捲動，不可再被這裡的跳轉蓋掉）
  function onVisitorClick(event) {
    if (event.target.closest?.('a, button')) endStartWait()
  }

  // 登記或移除「訪客先動手」與 load 的監聽（add 為 false 時移除）。click、keydown 用 capture，確保在元件處理之前
  function toggleStartListeners(add) {
    const method = add ? 'addEventListener' : 'removeEventListener'
    window[method]('wheel', endStartWait, { passive: true })
    window[method]('touchstart', endStartWait, { passive: true })
    window[method]('pointerdown', onVisitorPointer)
    document[method]('keydown', onVisitorKey, true)
    document[method]('click', onVisitorClick, true)
    if (!add) window.removeEventListener('load', onStartLoaded)
  }

  // 清掉等待用的監聽與未執行的畫面排程；endStartWait、卸載共用。只清不量
  function clearStartWait() {
    startTarget = ''
    toggleStartListeners(false)
    if (startFrame) cancelAnimationFrame(startFrame)
    startFrame = 0
  }

  // 結束等待（跳完、不用跳、放棄共用的收尾）：清掉等待狀態與監聽，再量一次讓「第一次量、與網址相同就不改」恢復網址同步。
  // 副作用：可能呼叫 router.replace
  function endStartWait() {
    if (!startTarget) return
    clearStartWait()
    lastCurrent = null
    measure()
  }

  // 定位到網址指的段落（啟動與版面排好後各呼叫一次）。元素不存在就不跳。副作用：捲動頁面（instant）
  // 1. 有可用的記下位置：不在該位置（差超過 1px）才跳過去
  // 2. 重新整理或上一頁、但完全讀不到記錄（儲存被封鎖）：目前段落已是目標就不動
  // 3. 其餘（新開、寬度或 hash 不符）：對齊該段開頭，即使目前段落已是目標（字型或版面改變後可能偏很多）
  function placeStart() {
    const el = document.getElementById(startTarget)
    if (!el) return
    const y = resolveSavedPosition(saved, { hash: route.hash, width: window.innerWidth, navigationType })
    if (y !== null) {
      if (Math.abs(window.scrollY - y) > 1) smoothScroll(y, { instant: true })
      return
    }
    if (saved === null && (navigationType === 'reload' || navigationType === 'back_forward')) {
      measure()
      if (store.current === startTarget) return
    }
    smoothScroll(el, { instant: true })
  }

  // 版面排好後的校正：仍在首頁且網址仍指向該段時再定位一次，然後結束等待
  function finishStartWait() {
    startFrame = 0
    if (!startTarget) return
    if (route.name === 'home' && route.hash === `#${startTarget}`) placeStart()
    endStartWait()
  }

  // window load 之後：等字型（load 前讀 fonts.ready 可能太早 resolve），再等兩個畫面（讓瀏覽器先還原重新整理的位置）
  async function onStartLoaded() {
    window.removeEventListener('load', onStartLoaded)
    await document.fonts?.ready
    if (!startTarget) return
    startFrame = requestAnimationFrame(() => {
      if (!startTarget) return
      startFrame = requestAnimationFrame(finishStartWait)
    })
  }

  // 開始等待直接打開的段落：登記監聽，load 已完成就直接往下
  function beginStartWait(target) {
    startTarget = target
    toggleStartListeners(true)
    if (document.readyState === 'complete') onStartLoaded()
    else window.addEventListener('load', onStartLoaded)
  }

  onMounted(() => {
    readLines()
    readSaved()
    // 只有首頁路由才可能等待；作品網址與開發測試頁不進入
    const target = route.name === 'home' ? resolveStartTarget(route.hash, sections.map((item) => item.id)) : ''
    if (target) {
      beginStartWait(target)
      placeStart()
    }
    measure()
    // 顯示頁面（index.html 在網址帶 # 時隱藏）；不論有沒有要定位都移除
    document.documentElement.removeAttribute('data-placing')
    window.addEventListener('pagehide', savePosition)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', onResize)
    observer = new ResizeObserver(schedule)
    observer.observe(document.documentElement)
  })

  onBeforeUnmount(() => {
    clearStartWait()
    window.removeEventListener('pagehide', savePosition)
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', onResize)
    if (observer) {
      observer.disconnect()
      observer = null
    }
    if (frameId) cancelAnimationFrame(frameId)
    frameId = 0
  })
}
