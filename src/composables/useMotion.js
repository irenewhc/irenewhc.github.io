// useMotion：全站唯一的動態基礎（GSAP 外掛註冊、條件監聽、Token 讀取都只在這裡）。
//
// 主要責任：
// 1. 第一次使用時（必定在 onMounted 之後）註冊 ScrollTrigger、Observer、SplitText、CustomEase、ScrollToPlugin 五個外掛，
//    並依 CSS 變數 --ease-standard、--ease-pop、--ease-scroll、--ease-float、--ease-brush 的 cubic-bezier() 建立 CustomEase 曲線。只做一次。
// 2. useMotion(條件名稱, setup)：只把「傳入的條件」登記給 gsap.matchMedia，條件改變時拆除並重跑 setup；
//    元件卸載時 revert，拆除該段所有動畫。
// 3. isMatched(名稱)：當下問一次條件是否成立（不監聽）。
// 4. duration(名稱)：讀 --duration-* Token（秒）；ease(名稱)：取得對應的 CustomEase 曲線。
//
// 減少動態原則（各段自己的 setup 依 reducedMotion 分支處理，本檔不實作各段行為）：
// 減少動態只關掉「時間型動畫」（自動播放、循環、轉場），直接套用最終狀態；
// 版型結構（釘住、模式切換）照其他條件決定，不因減少動態而改變。
//
// 限制：模組頂層只有 import，不呼叫任何 GSAP 或瀏覽器 API，因此 vite-ssg 建置與 Vitest（node）可安全載入。
// 所有會碰 window／document／GSAP 的函式只能在 onMounted 之後（瀏覽器）呼叫。
// 寬度條件（900／1024／1200／1440）與 forced-colors 由 CSS mixin 處理，不在這裡。

import { onMounted, onUnmounted } from 'vue'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Observer } from 'gsap/Observer'
import { SplitText } from 'gsap/SplitText'
import { CustomEase } from 'gsap/CustomEase'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'

// 供測試使用，各段不使用：四個條件的名稱與查詢字串，必須與 src/styles/_breakpoints.scss 的 mixin 一致
export const MOTION_QUERIES = {
  reducedMotion: '(prefers-reduced-motion: reduce)', // mixin reduced-motion
  finePointer: '(any-pointer: fine)', // mixin fine-pointer
  hover: '(hover: hover)', // mixin hover
  aboutColumns: '(min-width: 900px)', // mixin about-columns（About 兩欄：左欄黏住、右欄捲動；13 追加 13）
}

// 供測試使用，各段不使用：把 CSS 時間字串換算成秒，例如 '600ms' → 0.6、'0ms' → 0、'.3s' → 0.3、'2s' → 2；
// 同時接受 ms 與 s：正式建置的 CSS 壓縮會把 Token 的時間改寫成秒（2000ms → 2s、300ms → .3s），
// 只接受 ms 的話建置後 duration() 全部會丟錯誤。不是 ms 或 s 單位時丟出錯誤
export function toSeconds(value) {
  const match = /^\s*(-?\d*\.?\d+)(ms|s)\s*$/.exec(String(value))
  if (!match) throw new Error(`無法換算時間（需為 ms 或 s 單位）：「${value}」`)
  const number = Number(match[1])
  return match[2] === 'ms' ? number / 1000 : number
}

// 需要建立 CustomEase 的曲線名稱（對應 --ease-standard、--ease-pop、--ease-scroll、--ease-float、--ease-brush）
const EASE_NAMES = ['standard', 'pop', 'scroll', 'float', 'brush']

let initialized = false // 外掛與曲線只初始化一次
const eases = {} // 名稱 → CustomEase 曲線

// 檢查條件名稱是否在四個之內；不在時丟出錯誤。不碰瀏覽器，可在任何環境呼叫
function assertConditionName(name) {
  if (!Object.prototype.hasOwnProperty.call(MOTION_QUERIES, name)) {
    throw new Error(
      `未知的動態條件「${name}」，只能是：${Object.keys(MOTION_QUERIES).join('、')}`,
    )
  }
}

// 讀取 :root 上的 CSS 變數（去頭尾空白）。副作用：只讀；只能在瀏覽器呼叫
function readCssVar(variable) {
  return getComputedStyle(document.documentElement).getPropertyValue(variable).trim()
}

// 初始化（只做一次）：註冊五個外掛，並依 Token 的 cubic-bezier() 建立曲線。
// 副作用：註冊 GSAP 外掛、讀 CSS 變數；只能在瀏覽器 onMounted 之後呼叫。找不到曲線 Token 時丟出錯誤
function init() {
  if (initialized) return
  gsap.registerPlugin(ScrollTrigger, Observer, SplitText, CustomEase, ScrollToPlugin)
  for (const name of EASE_NAMES) {
    const raw = readCssVar(`--ease-${name}`)
    const match = /cubic-bezier\(([^)]+)\)/.exec(raw)
    if (!match) throw new Error(`--ease-${name} 不是 cubic-bezier() 值：「${raw}」`)
    // CustomEase 不吃 cubic-bezier() 字串，只取四個數字，以「x1,y1,x2,y2」建立
    const points = match[1].split(',').map((n) => n.trim()).join(',')
    eases[name] = CustomEase.create(`qf-${name}`, points)
  }
  initialized = true
}

/**
 * 在元件 setup 中呼叫：onMounted 初始化後，以 gsap.matchMedia 只登記傳入的條件並執行 setup。
 * - conditionNames：四個條件名稱中的若干個（陣列）；名稱不在其中時丟出錯誤。
 * - setup：收到 { 名稱: 是否成立 }，可回傳清除函式；傳入的條件改變時，由 gsap.matchMedia
 *   拆除並還原後重新執行；未傳入的條件改變不會重跑。
 * - onUnmounted 時 revert，拆除該段所有動畫。
 * 副作用：登記 onMounted／onUnmounted；setup 只會在瀏覽器執行。
 */
export function useMotion(conditionNames, setup) {
  conditionNames.forEach(assertConditionName)

  let mm = null
  onMounted(() => {
    init()
    // 只登記傳入的條件。額外放一個永遠成立的 'all' 查詢（鍵名 _base，不用 gsap 保留的 'all'），
    // 讓傳入的條件全都不成立時 setup 仍會執行；它不會改變，所以不會造成多餘的重跑
    const queries = { _base: 'all' }
    conditionNames.forEach((name) => {
      queries[name] = MOTION_QUERIES[name]
    })
    mm = gsap.matchMedia()
    mm.add(queries, (context) => {
      const flags = {}
      conditionNames.forEach((name) => {
        flags[name] = Boolean(context.conditions[name])
      })
      return setup(flags)
    })
  })
  onUnmounted(() => {
    mm?.revert()
    mm = null
  })
}

/**
 * 當下問一次條件是否成立（true／false），不監聽；名稱錯誤時丟出錯誤。
 * 只能在瀏覽器呼叫（事件處理或 onMounted 之後）。需要持續監聽時改用 useMotion。
 */
export function isMatched(name) {
  assertConditionName(name)
  return window.matchMedia(MOTION_QUERIES[name]).matches
}

/**
 * 讀取 CSS 變數 --duration-${name}（例如 duration('brush')），回傳秒數。
 * 每次呼叫時才讀，所以減少動態時會得到 0。變數不存在或不是 ms 單位時丟出錯誤。
 * 只能在瀏覽器呼叫。
 */
export function duration(name) {
  const raw = readCssVar(`--duration-${name}`)
  if (!raw) throw new Error(`找不到 CSS 變數 --duration-${name}`)
  return toSeconds(raw)
}

/**
 * 回傳對應 --ease-${name} 的 CustomEase 曲線，供 GSAP 的 ease 使用（目前有 standard、pop、scroll、float、brush）。
 * 名稱不存在時丟出錯誤。只能在瀏覽器 onMounted 之後呼叫；若尚未初始化會先初始化。
 */
export function ease(name) {
  init()
  if (!Object.prototype.hasOwnProperty.call(eases, name)) {
    throw new Error(`未知的曲線「${name}」，只能是：${EASE_NAMES.join('、')}`)
  }
  return eases[name]
}
