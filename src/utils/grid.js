// 格線計算：不依賴 Vue 的純函式，供 SectionShell 等讓整頁方格紙連續使用。

/**
 * 計算某一段的第一條橫線離段落頂端幾 px，使整頁的線都落在「origin + k × gridSize」。
 * 純計算，無副作用。
 * @param {number} top 段落頂端在整頁的位置（px）
 * @param {number} gridSize 一格的大小（px）；不大於 0 時回傳 0
 * @param {number} [origin=0] 整頁格線起點（px）
 * @returns {number} 四捨五入的整數 px，範圍 0 到 gridSize - 1（四捨五入後等於 gridSize 時回傳 0）
 */
export function gridOffset(top, gridSize, origin = 0) {
  if (!(gridSize > 0)) return 0
  const raw = (((origin - top) % gridSize) + gridSize) % gridSize
  const rounded = Math.round(raw)
  return rounded >= gridSize ? 0 : rounded
}
