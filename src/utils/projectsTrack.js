// projectsTrack：作品長卷「停靠位置」與「張數 ↔ 進度」的換算（工作單 14，專案規格書 §5.3）。
//
// 主要責任：
// 1. stopOffsets：算出每一張停靠時，卡片列要往左移多少 px。
//    設計：第 1 張停在左邊界（gutter），最後一張停在「畫面寬的 75% 減卡片寬」的位置（右邊留 25% 寬），中間平均分配。
//    公式：lastLeft = max(gutter, viewport × 0.75 − cardWidth)；shift = (lastLeft − gutter) ÷ (count − 1)；
//    offset[i] = max(0, i × (cardWidth + gap − shift))。手機（畫面窄）算出來 lastLeft 等於 gutter，shift 為 0，等於一張一張靠左停。
//    釘住模式與滑動模式共用這個公式（滑動模式的 scroll-margin 在 CSS 以同樣的算式表達，兩邊必須一致）。
// 2. nearestIndex：位置離哪一張的停靠位置最近。
// 3. clickToIndex：點進度線時要移到第幾張（點紅點旁邊也會換一張）。
// 4. progressToIndex、indexToProgress：進度（0～1）與第幾張（0 起算）互換。
//    進度 i ÷ (count − 1) 剛好對應 offsets[i]（offsets 對 i 是線性的），所以以進度線性換算卡片列位置不會偏。
//
// 5. canReleaseHold：點擊跳轉略過長卷後，卡片列可不可以換回捲動位置對應的樣子。
// 6. dragToProgress：拖曳進度線時，指標位置換算成進度（0～1；以紅點中心對準指標，工作單 17）。
//
// 限制：都是純函式，不碰瀏覽器、不依賴 Vue；寬度、間距一律由使用處從實際元素量得後傳入，本檔不寫死任何 px。

// 檢查數字是否為有限數；不是時丟出錯誤
function assertFinite(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`stopOffsets 的 ${name} 必須是有限的數字`)
  }
}

/**
 * 每一張停靠時，卡片列要往左移的 px（陣列長度＝count）。
 * - count：卡片張數（非負整數）；0 回傳空陣列，1 回傳 [0]。
 * - cardWidth、gap、gutter、viewport：px；viewport 為卡片列可見寬度（畫面寬）。
 * 副作用：無；參數不合法時丟出錯誤。
 */
export function stopOffsets({ count, cardWidth, gap, gutter, viewport }) {
  if (!Number.isInteger(count) || count < 0) {
    throw new Error('stopOffsets 的 count 必須是非負整數')
  }
  assertFinite(cardWidth, 'cardWidth')
  assertFinite(gap, 'gap')
  assertFinite(gutter, 'gutter')
  assertFinite(viewport, 'viewport')

  if (count === 0) return []
  if (count === 1) return [0]

  const lastLeft = Math.max(gutter, viewport * 0.75 - cardWidth)
  const shift = (lastLeft - gutter) / (count - 1)
  return Array.from({ length: count }, (_, i) => Math.max(0, i * (cardWidth + gap - shift)))
}

/**
 * 位置離哪一張的停靠位置最近（回傳 0 起算的索引）。距離相同時取前面那張；offsets 為空時回傳 0。
 * 副作用：無。
 */
export function nearestIndex(position, offsets) {
  let best = 0
  let bestDistance = Infinity
  offsets.forEach((offset, i) => {
    const distance = Math.abs(offset - position)
    if (distance < bestDistance) {
      best = i
      bestDistance = distance
    }
  })
  return best
}

/**
 * 進度（0～1，超出時夾住）換算成最近的第幾張（0 起算）。count 小於等於 1 時回傳 0。
 * 副作用：無。
 */
export function progressToIndex(progress, count) {
  if (count <= 1) return 0
  const clamped = Math.min(1, Math.max(0, progress))
  return Math.round(clamped * (count - 1))
}

/**
 * 點進度線時要移到第幾張（0 起算）。ratio 為點擊位置佔整條線的比例（0～1），current 為目前第幾張。
 * 取最接近的一張；最接近的就是目前這張時，點在紅點右邊前進一張、左邊後退一張，讓每次點擊都有反應（到頭尾時不變）。
 * 副作用：無。
 */
export function clickToIndex(ratio, current, count) {
  const nearest = progressToIndex(ratio, count)
  if (nearest !== current) return nearest
  const step = Math.sign(ratio - indexToProgress(current, count))
  return Math.min(count - 1, Math.max(0, current + step))
}

/**
 * 第幾張（0 起算，超出時夾住）換算成進度（0～1）。count 小於等於 1 時回傳 0。
 * 副作用：無。
 */
export function indexToProgress(index, count) {
  if (count <= 1) return 0
  const clamped = Math.min(count - 1, Math.max(0, index))
  return clamped / (count - 1)
}

/**
 * 卡片列「維持原樣」時，可不可以結束維持（換回捲動位置對應的樣子）。純函式。
 * y 為頁面捲動位置；range 為 { start, end, clearAbove, clearBelow }（長卷開始黏住、結束黏住、完全離開畫面的上方與下方位置）。
 * 長卷完全離開畫面（看不到卡片變動），或訪客自己捲回釘住範圍內時為 true；位置可能有小數，留 1px 容許值。
 */
export function canReleaseHold(y, { start, end, clearAbove, clearBelow }) {
  const offscreen = y <= clearAbove + 1 || y >= clearBelow - 1
  const inside = y > start + 1 && y < end - 1
  return offscreen || inside
}

/**
 * 拖曳進度線時，指標的水平位置換算成進度（0～1，超出兩端時夾住）。
 * x 為指標的 clientX；left、width 為進度線的左緣與寬（getBoundingClientRect）；dotWidth 為紅點寬（從元素量）。
 * 線的頭尾各讓出半個紅點，所以以紅點中心對準指標：(x − left − dotWidth ÷ 2) ÷ (width − dotWidth)。
 * 可用長度（width − dotWidth）小於等於 0 時回傳 0。副作用：無。
 */
export function dragToProgress(x, { left, width, dotWidth }) {
  const usable = width - dotWidth
  if (!(usable > 0)) return 0
  return Math.min(1, Math.max(0, (x - left - dotWidth / 2) / usable))
}
