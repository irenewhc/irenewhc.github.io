// 段落偵測的判斷規則（工作單 07）：純函式，不碰瀏覽器、不依賴 Vue，供 useActiveSection 與測試使用。
// 三條規則（頂端位置單位皆為畫面上的 px，即 getBoundingClientRect().top）：
//   1. 目前段落 current：頂端 ≤ 畫面高度 × 比例（35% 線）的最後一段；沒有任何一段符合時為 'hero'。
//   2. 導覽列是否在深色段上 isDark：頂端 ≤ 導覽列下緣的最後一段，其 theme 是 'dark'；沒有任何一段符合時為 false。
//   3. 是否已離開頁首 isScrolled：有 Hero 標記時，標記頂端 ≤ 導覽列下緣；找不到標記時，改用捲動量 > 0。
// 「≤」含剛好壓線。

/**
 * 依各段與標記的位置算出段落偵測結果。
 * @param {object} params
 * @param {{ id: string, top: number, theme?: string }[]} params.sections 依頁面順序的段落（找不到的段落由呼叫端略過）
 * @param {number} params.viewportHeight 畫面高度（px）
 * @param {number} params.lineRatio 35% 線的比例（例如 0.35）
 * @param {number} params.navBottom 導覽列下緣離畫面頂端的距離（px）
 * @param {number|null} params.markerTop Hero 標記頂端在畫面上的位置（px）；找不到標記時為 null
 * @param {number} params.scrollY 目前捲動量（px，可能為負數：iPhone 回彈）
 * @returns {{ current: string, isDark: boolean, isScrolled: boolean }}
 */
export function resolveSectionState({ sections, viewportHeight, lineRatio, navBottom, markerTop, scrollY }) {
  const line = viewportHeight * lineRatio

  // 頂端已到 35% 線（含壓線）的最後一段；都沒到算 hero
  let current = 'hero'
  for (const section of sections) {
    if (section.top <= line) current = section.id
  }

  // 頂端已到導覽列下緣（含壓線）的最後一段是否為深色段
  let underNav = null
  for (const section of sections) {
    if (section.top <= navBottom) underNav = section
  }
  const isDark = underNav !== null && underNav.theme === 'dark'

  // 有標記用標記；找不到標記時改用捲動量
  const isScrolled = markerTop === null ? scrollY > 0 : markerTop <= navBottom

  return { current, isDark, isScrolled }
}
