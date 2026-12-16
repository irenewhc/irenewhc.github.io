// 作品浮層純計算 src/utils/projectSheet.js 的測試（工作單 15）。
// 只測純函式與資料；開關動畫、焦點、捲動由瀏覽器手動驗收。
import { describe, it, expect } from 'vitest'
import {
  CHAPTER_KEYS,
  CHAPTER_META,
  activeChapter,
  chapterMeta,
  compactBarVisible,
  coverHeight,
  imageColumns,
  openingFrame,
  stickyTop,
} from '../src/utils/projectSheet.js'

describe('章節資料', () => {
  it('四個 key 的順序固定，且各有英文標籤與預設中文標題', () => {
    expect(CHAPTER_KEYS).toEqual(['question', 'chaos', 'architecture', 'outcome'])
    expect(CHAPTER_META.question).toEqual({ label: 'THE QUESTION', title: '核心提問' })
    expect(CHAPTER_META.chaos).toEqual({ label: 'THE CHAOS', title: '混亂與現況' })
    expect(CHAPTER_META.architecture).toEqual({ label: 'THE ARCHITECTURE', title: '系統化拆解' })
    expect(CHAPTER_META.outcome).toEqual({ label: 'THE OUTCOME', title: '交付與成果' })
  })

  it('chapterMeta：沒寫 title 用預設，有寫用資料的', () => {
    expect(chapterMeta({ key: 'chaos' })).toEqual({ label: 'THE CHAOS', title: '混亂與現況' })
    expect(chapterMeta({ key: 'chaos', title: '清單越多，越不想開始' })).toEqual({
      label: 'THE CHAOS',
      title: '清單越多，越不想開始',
    })
  })

  it('chapterMeta：未知的 key 丟出錯誤', () => {
    expect(() => chapterMeta({ key: 'nope' })).toThrow()
  })
})

describe('activeChapter（目前章節）', () => {
  it('頂端 ≤ 判斷線的最後一章', () => {
    expect(activeChapter([40, 600, 1200, 1800], 240, false)).toBe(0)
    expect(activeChapter([-300, 100, 900, 1500], 240, false)).toBe(1)
    expect(activeChapter([-900, -300, 200, 1000], 240, false)).toBe(2)
  })

  it('剛好在判斷線上算到達', () => {
    expect(activeChapter([-100, 240, 900], 240, false)).toBe(1)
  })

  it('都還沒到判斷線時是第 1 章（手機精簡頂列顯示第 1 章名稱）', () => {
    expect(activeChapter([500, 900, 1300], 240, false)).toBe(0)
  })

  it('捲到底時是最後一章（即使最後一章的頂端還沒到判斷線）', () => {
    expect(activeChapter([-900, -400, 600], 240, true)).toBe(2)
  })

  it('在最頂端時固定是第 1 章（即使第 2 章的頂端已過判斷線）', () => {
    expect(activeChapter([31, 200, 500], 240, false, true)).toBe(0)
    expect(activeChapter([31, 200, 500], 240, false, false)).toBe(1)
  })

  it('只有 1 章或沒有章節', () => {
    expect(activeChapter([300], 240, false)).toBe(0)
    expect(activeChapter([300], 240, true)).toBe(0)
    expect(activeChapter([], 240, false)).toBe(0)
  })
})

describe('stickyTop（左欄黏住的 inset-block-start）', () => {
  it('放得下時等於上內距', () => {
    expect(stickyTop({ padTop: 31, scrollerHeight: 760, asideHeight: 600, bottomGap: 32 })).toBe(31)
  })

  it('剛好放得下的邊界', () => {
    expect(stickyTop({ padTop: 31, scrollerHeight: 700, asideHeight: 637, bottomGap: 32 })).toBe(31)
  })

  it('放不下時為負值，讓左欄先捲到底（底部留 bottomGap）再黏住', () => {
    expect(stickyTop({ padTop: 31, scrollerHeight: 600, asideHeight: 700, bottomGap: 32 })).toBe(-132)
  })
})

describe('coverHeight（封面依剩餘空間縮小）', () => {
  const base = { scrollerHeight: 760, padTop: 31, bottomGap: 32, naturalHeight: 258 }

  it('空間夠時用自然高度', () => {
    expect(coverHeight({ ...base, fixedHeight: 300 })).toBe(258)
  })

  it('空間不夠時縮小到剩餘空間', () => {
    expect(coverHeight({ ...base, fixedHeight: 500 })).toBe(197)
  })

  it('不低於最小高度 160（仍放不下時由左欄先捲再黏住）', () => {
    expect(coverHeight({ ...base, fixedHeight: 700 })).toBe(160)
    expect(coverHeight({ ...base, fixedHeight: 700, minHeight: 120 })).toBe(120)
  })
})

describe('compactBarVisible（手機精簡頂列）', () => {
  it('問句下緣還在捲動框內時不顯示，捲出捲動框頂端之上才顯示', () => {
    expect(compactBarVisible(180, 0)).toBe(false)
    expect(compactBarVisible(1, 0)).toBe(false)
    expect(compactBarVisible(0, 0)).toBe(true)
    expect(compactBarVisible(-40, 0)).toBe(true)
  })
})

describe('imageColumns（章節圖片欄數）', () => {
  it('成果章 2 張以上兩欄，1 張與其他章單欄', () => {
    expect(imageColumns('outcome', 1)).toBe(1)
    expect(imageColumns('outcome', 2)).toBe(2)
    expect(imageColumns('outcome', 4)).toBe(2)
    expect(imageColumns('chaos', 3)).toBe(1)
    expect(imageColumns('outcome', 0)).toBe(1)
  })
})

describe('openingFrame（打開、關閉動畫的畫格）', () => {
  // 浮層 1080×844、左上 (180, 56)；卡片 500×433、中心 (400, 450)、傾斜 -2.5°
  const sheet = { left: 180, top: 56, width: 1080, height: 844 }
  const card = { cx: 400, cy: 450, width: 500, height: 433, tilt: -2.5 }

  it('縮放＝卡片寬 ÷ 浮層寬，旋轉＝卡片傾斜角', () => {
    const frame = openingFrame({ card, sheet })
    expect(frame.scale).toBeCloseTo(500 / 1080, 10)
    expect(frame.rotation).toBe(-2.5)
  })

  it('可見高＝卡片高 ÷ 縮放；clip 裁掉下方其餘的部分；原點在可見區中心', () => {
    const frame = openingFrame({ card, sheet })
    const visible = 433 / (500 / 1080) // 935.28，超過浮層高 → 取浮層高 844
    expect(visible).toBeGreaterThan(844)
    expect(frame.clipBottom).toBe(0)
    expect(frame.originX).toBe(540)
    expect(frame.originY).toBe(422)
  })

  it('位移讓可見區中心對齊卡片中心', () => {
    const frame = openingFrame({ card, sheet })
    // 原點在視窗的位置 ＝ (180 + 540, 56 + 422)；位移後要落在卡片中心 (400, 450)
    expect(180 + frame.originX + frame.x).toBeCloseTo(400, 10)
    expect(56 + frame.originY + frame.y).toBeCloseTo(450, 10)
  })

  it('卡片比浮層（縮放後）矮時，只露出上段：clip 下方裁掉其餘', () => {
    const wide = { left: 0, top: 0, width: 1000, height: 800 }
    const flat = { cx: 300, cy: 300, width: 500, height: 200, tilt: 1 }
    const frame = openingFrame({ card: flat, sheet: wide })
    expect(frame.scale).toBe(0.5)
    expect(frame.clipBottom).toBe(400) // 可見高 200 ÷ 0.5 ＝ 400，裁掉 800 − 400
    expect(frame.originY).toBe(200)
    expect(frame.y).toBe(300 - (0 + 200))
  })
})
