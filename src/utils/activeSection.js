// 段落偵測的判斷規則（工作單 07）：純函式，不碰瀏覽器、不依賴 Vue，供 useActiveSection 與測試使用。
// 三條規則（頂端位置單位皆為畫面上的 px，即 getBoundingClientRect().top）：
//   1. 目前段落 current：頂端 ≤ 畫面高度 × 比例（目前段落線，Token 目前為 25%）的最後一段；沒有任何一段符合時為 'hero'。
//   2. 導覽列是否在深色段上 isDark：頂端 ≤ 導覽列下緣的最後一段，其 theme 是 'dark'；沒有任何一段符合時為 false。
//   3. 是否已離開頁首 isScrolled：有 Hero 標記時，標記頂端 ≤ 導覽列下緣；找不到標記時，改用捲動量 > 0。
// 「≤」含剛好壓線。
// 另有 resolveStartTarget：直接打開 /#段落 時，判斷要等待並跳去的段落（工作單 16）；
// resolveSavedPosition：重新整理或上一頁時，判斷能不能用離開前記下的捲動位置（工作單 16 追加 1）。

/**
 * 依各段與標記的位置算出段落偵測結果。
 * @param {object} params
 * @param {{ id: string, top: number, theme?: string }[]} params.sections 依頁面順序的段落（找不到的段落由呼叫端略過）
 * @param {number} params.viewportHeight 畫面高度（px）
 * @param {number} params.lineRatio 目前段落線的比例（Token 目前為 0.25）
 * @param {number} params.navBottom 導覽列下緣離畫面頂端的距離（px）
 * @param {number|null} params.markerTop Hero 標記頂端在畫面上的位置（px）；找不到標記時為 null
 * @param {number} params.scrollY 目前捲動量（px，可能為負數：iPhone 回彈）
 * @returns {{ current: string, isDark: boolean, isScrolled: boolean }}
 */
export function resolveSectionState({ sections, viewportHeight, lineRatio, navBottom, markerTop, scrollY }) {
  const line = viewportHeight * lineRatio

  // 頂端已到目前段落線（含壓線）的最後一段；都沒到算 hero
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

/**
 * 直接打開 /#段落 時，判斷要等待並跳去的段落（工作單 16）。純函式，不碰瀏覽器。
 * @param {string} hash 網址的 hash，可帶或不帶 #
 * @param {string[]} ids sections.js 的段落 id
 * @returns {string} 對應到 ids 中的段落、且不是 'hero' 時回傳該 id；否則（空、不存在、hero、不是段落 id）回傳空字串
 */
export function resolveStartTarget(hash, ids) {
  const id = String(hash).replace(/^#/, '')
  return id !== 'hero' && ids.includes(id) ? id : ''
}

/**
 * 判斷離開前記下的捲動位置能不能用（工作單 16 追加 1）。純函式，不碰瀏覽器。
 * 只有「重新整理或上一頁／下一頁」、hash 相同、視窗寬度相同、位置是有限數字時才能用。
 * @param {{ hash: string, y: number, width: number }|null} saved 離開前記下的資料；沒有記錄為 null
 * @param {{ hash: string, width: number, navigationType: string }} now 目前的網址 hash、視窗寬度、進入頁面的方式（'reload'、'back_forward'、'navigate' 等）
 * @returns {number|null} 可用時回傳記下的 y（含 0）；否則回傳 null
 */
export function resolveSavedPosition(saved, { hash, width, navigationType }) {
  if (!saved || (navigationType !== 'reload' && navigationType !== 'back_forward')) return null
  if (saved.hash !== hash || saved.width !== width) return null
  return Number.isFinite(saved.y) ? saved.y : null
}
