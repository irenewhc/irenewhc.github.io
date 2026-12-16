// About 進度計算：只給 About（工作單 13）用的純函式，不依賴 Vue、不碰瀏覽器，可在 node 直接測試。
//
// 主要責任（兩欄與一欄共用同一套「閱讀區」規則，依元素在畫面高度的比例計算）：
// 1. readingOpacity：行（或標籤、題目）的中心在畫面的位置 → 透明度（閱讀區全黑、上下漸變到 30%）。
// 2. readingFocus：各題中心在畫面的位置 → 焦點題（中心已高於 60% 線的最後一題，都沒有時為第一題）。
//    兩欄矮畫面時，停好的題目中心可能還在 60% 線下方，所以呼叫端可再傳「各題是否已到停點」，到停點的題也算（工作單 19）。
// 3. brushReading：題目頂端在畫面的位置 → 筆刷進度（0～1）。
// 4. readingTarget：焦點題與題目頂端的位置 → Scroll Cue 的目標（下一題、焦點題自己，或 NEXT）。
//
// 限制：比例都是「元素位置 ÷ 畫面高度」，由呼叫端在瀏覽器量測後傳入。

// ---- 常數（集中在這裡，改數值只改這一處） ----

const LINE_DIM = 0.3 // 行的最低透明度（閱讀區外）
const READ_FULL_START = 0.35 // 閱讀區上緣（中心在畫面高度的比例），往下到 READ_FULL_END 全黑
const READ_FULL_END = 0.6 // 閱讀區下緣；同時是焦點題的切換線與 Scroll Cue 目標的切換線
const READ_FADE_TOP = 0.15 // 往上漸變到 LINE_DIM 的位置
const READ_FADE_BOTTOM = 0.8 // 往下漸變到 LINE_DIM 的位置
const BRUSH_FROM = 0.6 // 筆刷：題目頂端在 60% 時開始畫
const BRUSH_TO = 0.35 // 筆刷：題目頂端到 35%（進閱讀區）時畫完
export const STOP_TOLERANCE = 24 // 兩欄：題目 article 頂端在停點位置之下這麼多 px 以內，仍算「已到停點」（呼叫端用來算 atStops）

// 把數字夾在 min 到 max 之間（預設 0～1）；不是有限數字時回傳 min
function clamp(value, min = 0, max = 1) {
  if (!Number.isFinite(value)) return min
  return Math.min(max, Math.max(min, value))
}

/**
 * 行的中心在畫面高度的比例 → 透明度。
 * 0.35～0.60 為 1；0.15～0.35 與 0.60～0.80 線性漸變到 0.3；其他為 0.3。
 */
export function readingOpacity(ratio) {
  if (!Number.isFinite(ratio)) return LINE_DIM
  if (ratio >= READ_FULL_START && ratio <= READ_FULL_END) return 1
  const range = 1 - LINE_DIM
  if (ratio > READ_FADE_TOP && ratio < READ_FULL_START) {
    return LINE_DIM + (range * (ratio - READ_FADE_TOP)) / (READ_FULL_START - READ_FADE_TOP)
  }
  if (ratio > READ_FULL_END && ratio < READ_FADE_BOTTOM) {
    return LINE_DIM + (range * (READ_FADE_BOTTOM - ratio)) / (READ_FADE_BOTTOM - READ_FULL_END)
  }
  return LINE_DIM
}

/**
 * 焦點題：centerRatios 是各題（整題）中心在畫面高度的比例（依題目順序），
 * 回傳中心已高於 60% 線（比例 ≤ 0.60）的最後一題的索引；都沒有時為 0。
 * atStops 選填（只有兩欄傳）：各題是否已到停點（article 頂端 ≤ 停點位置 + STOP_TOLERANCE）的布林陣列；
 * 傳入時，已到停點的題也算符合，同樣取符合的最後一題。不傳時行為與只看中心完全相同。
 */
export function readingFocus(centerRatios, atStops) {
  let focus = 0
  centerRatios.forEach((ratio, i) => {
    if (ratio <= READ_FULL_END || atStops?.[i] === true) focus = i
  })
  return focus
}

/**
 * 題目頂端在畫面高度的比例 → 筆刷進度（0～1）：0.60 → 0.35 之間由 0 到 1。
 */
export function brushReading(titleTopRatio) {
  return clamp((BRUSH_FROM - titleTopRatio) / (BRUSH_FROM - BRUSH_TO))
}

/**
 * Scroll Cue 的目標（S3）。
 * focus 是焦點題索引、titleTopRatio 是焦點題的題目文字頂端在畫面高度的比例、count 是題數。
 * 焦點題是最後一題 → 'next'（NEXT → Projects）；否則題目頂端已在閱讀區下緣（0.60）以上
 * （已進入或越過閱讀區）→ 下一題的索引 focus + 1；還沒到 → 焦點題自己的索引 focus。
 */
export function readingTarget(focus, titleTopRatio, count) {
  if (focus >= count - 1) return 'next'
  return titleTopRatio <= READ_FULL_END ? focus + 1 : focus
}
