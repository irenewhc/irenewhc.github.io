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
// 限制：
//   - 只在瀏覽器執行（onMounted 之後）；請在首頁的 setup 中呼叫一次，測試頁僅供手動確認。
//   - 不碰捲動位置、不移焦點；直接打開帶 # 的網址由瀏覽器自己跳（正式處理在 14 之後）。
//   - 不使用 useMotion、GSAP；減少動態不影響偵測。
import { onBeforeUnmount, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { sections } from '@/data/sections.js'
import { resolveSectionState } from '@/utils/activeSection.js'
import { useActiveSectionStore } from '@/stores/activeSection.js'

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
  let lineRatio = 0.35
  let frameId = 0
  let observer = null
  // 上一次的 current；null 表示尚未量過（啟動時第一次量的結果與網址相同時不改網址）
  let lastCurrent = null

  // 讀 --nav-bottom、--active-section-line 兩個 Token 並記住；只能在瀏覽器呼叫
  function readLines() {
    const style = getComputedStyle(document.documentElement)
    navBottom = parseFloat(style.getPropertyValue('--nav-bottom')) || 0
    lineRatio = parseFloat(style.getPropertyValue('--active-section-line')) || 0.35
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

  onMounted(() => {
    readLines()
    measure()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', onResize)
    observer = new ResizeObserver(schedule)
    observer.observe(document.documentElement)
  })

  onBeforeUnmount(() => {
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
