// projectSheet：作品浮層（工作單 15）用的純計算與章節資料，不依賴 Vue、不碰瀏覽器，可在 node 測試。
//
// 主要責任：
// 1. 章節 key 的順序與預設標題：CHAPTER_KEYS、CHAPTER_META、chapterMeta。
// 2. activeChapter：目前章節（標題頂端已到捲動框上方 30% 的最後一章；在最頂端時為第 1 章，捲到底時為最後一章）。
// 3. stickyTop、coverHeight：1024 以上左欄黏住的 inset-block-start（E2）與封面依剩餘空間縮小的高度。
// 4. compactBarVisible：手機標頭何時換成章節名（問句捲出捲動框）。
// 5. openingFrame：打開／關閉動畫的起訖畫格（由卡片的中心、寬高、角度與浮層的位置尺寸算出，E1）。
// 6. imageColumns：章節圖片排幾欄（成果章 2 張以上排兩欄）。
//
// 限制：所有量測值（px）由使用處從實際元素量得後傳入，本檔不寫死版面數字（只有圖片比例、30% 線等規格常數）。

// 章節 key（順序固定，資料裡的章節必須照此順序、不重複）
export const CHAPTER_KEYS = ['question', 'chaos', 'architecture', 'outcome']

// 各章的英文標籤與預設中文標題（資料裡的 title 可個別換掉預設標題）
export const CHAPTER_META = {
  question: { label: 'THE QUESTION', title: '核心提問' },
  chaos: { label: 'THE CHAOS', title: '混亂與現況' },
  architecture: { label: 'THE ARCHITECTURE', title: '系統化拆解' },
  outcome: { label: 'THE OUTCOME', title: '交付與成果' },
}

// 目前章節的判斷線：捲動框高度的 30%（由捲動框頂端往下）
export const ACTIVE_LINE_RATIO = 0.3

// 圖片比例（16:10，寬 ÷ 高）
export const IMAGE_RATIO = 16 / 10

/**
 * 章節的顯示資料：{ label（英文標籤）, title（資料有寫就用，沒有用預設） }。key 不在清單內時丟出錯誤。
 */
export function chapterMeta(chapter) {
  const meta = CHAPTER_META[chapter?.key]
  if (!meta) throw new Error(`未知的章節 key「${chapter?.key}」，只能是：${CHAPTER_KEYS.join('、')}`)
  return { label: meta.label, title: chapter.title || meta.title }
}

/**
 * 目前是第幾章（0 起算）。tops 為每章頂端離捲動框頂端的距離（px，依章節順序）；
 * line 為判斷線（捲動框高 × ACTIVE_LINE_RATIO）；atBottom 為已捲到底；atTop 為在最頂端。
 * 頂端 ≤ line 的最後一章；都還沒到時是第 1 章；在最頂端時固定第 1 章（章節短時，第 2 章一開始就已過線）；
 * 捲到底時是最後一章；沒有章節回傳 0。
 */
export function activeChapter(tops, line, atBottom, atTop = false) {
  if (!tops.length || atTop) return 0
  if (atBottom) return tops.length - 1
  let index = 0
  tops.forEach((top, i) => {
    if (top <= line) index = i
  })
  return index
}

/**
 * 左欄黏住的 inset-block-start（px，E2）：放得下時等於上內距 padTop；
 * 左欄比捲動框矮不下時變成負值，讓左欄先捲到底（底部留 bottomGap）再黏住。
 */
export function stickyTop({ padTop, scrollerHeight, asideHeight, bottomGap }) {
  return Math.min(padTop, scrollerHeight - asideHeight - bottomGap)
}

/**
 * 封面高度（px）：放得下自然高度 naturalHeight 就用自然高度，否則縮小到剩餘空間，但不低於 minHeight。
 * fixedHeight 為左欄除了封面以外的高度（含封面上方的間距）。
 */
export function coverHeight({ scrollerHeight, padTop, fixedHeight, bottomGap, naturalHeight, minHeight = 160 }) {
  const available = scrollerHeight - padTop - fixedHeight - bottomGap
  return Math.round(Math.min(naturalHeight, Math.max(minHeight, available)))
}

/**
 * 手機標頭要不要換成章節名：問句下緣已捲到捲動框頂端之上（問句完全捲出畫面）。
 */
export function compactBarVisible(questionBottom, scrollerTop) {
  return questionBottom <= scrollerTop
}

/**
 * 章節圖片排幾欄：成果章（outcome）2 張以上為 2，其他為 1。
 */
export function imageColumns(key, count) {
  return key === 'outcome' && count >= 2 ? 2 : 1
}

/**
 * 打開／關閉動畫的畫格：浮層等比例縮小到卡片寬度、用 clip-path 只露出與卡片同高的上段，
 * 以「可見區中心」為變形原點，位移到對齊卡片中心，並帶上卡片的傾斜角。
 * - card：{ cx, cy（卡片中心，視窗座標）, width, height（卡片自身尺寸，不含旋轉）, tilt（度）}
 * - sheet：{ left, top, width, height }（浮層未變形時的視窗位置與尺寸）
 * 回傳 { scale, rotation, x, y, originX, originY, clipBottom }：
 * originX、originY 為浮層自己座標系內的原點（px）；clipBottom 為 clip-path inset 的下方裁切量（px）。
 */
export function openingFrame({ card, sheet }) {
  const scale = card.width / sheet.width
  const visibleHeight = Math.min(sheet.height, card.height / scale)
  const originX = sheet.width / 2
  const originY = visibleHeight / 2
  return {
    scale,
    rotation: card.tilt,
    x: card.cx - (sheet.left + originX),
    y: card.cy - (sheet.top + originY),
    originX,
    originY,
    clipBottom: sheet.height - visibleHeight,
  }
}
