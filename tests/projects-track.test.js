// projectsTrack（長卷停靠位置與進度換算）的測試：公式、手機靠左、邊界與錯誤參數。純函式，不需要瀏覽器。
import { describe, it, expect } from 'vitest'
import { stopOffsets, nearestIndex, progressToIndex, indexToProgress, clickToIndex, canReleaseHold, dragToProgress } from '../src/utils/projectsTrack.js'

// 桌機 1440：卡片 500、間距 56、左邊界 64
const desktop = { count: 6, cardWidth: 500, gap: 56, gutter: 64, viewport: 1440 }

describe('stopOffsets', () => {
  it('桌機 1440、6 張：第 1 張不移、最後一張停在畫面 75% 減卡片寬', () => {
    const offsets = stopOffsets(desktop)
    expect(offsets).toHaveLength(6)
    expect(offsets[0]).toBe(0)
    // 最後一張原本在 gutter + 5 × 556，移動後要停在 lastLeft = 1440 × 0.75 − 500 = 580
    expect(64 + 5 * (500 + 56) - offsets[5]).toBeCloseTo(580)
  })

  it('每一張停靠後的左緣平均分配（相鄰差固定為 shift）', () => {
    const offsets = stopOffsets(desktop)
    const lefts = offsets.map((offset, i) => 64 + i * (500 + 56) - offset)
    const shift = (580 - 64) / 5
    lefts.forEach((left, i) => expect(left).toBeCloseTo(64 + i * shift))
  })

  it('offsets 由小到大、逐張增加', () => {
    const offsets = stopOffsets(desktop)
    for (let i = 1; i < offsets.length; i++) expect(offsets[i]).toBeGreaterThan(offsets[i - 1])
  })

  it('手機：lastLeft 等於 gutter（shift 為 0），每張靠左停，位移為 i × (卡片寬 + 間距)', () => {
    const offsets = stopOffsets({ count: 6, cardWidth: 260, gap: 24, gutter: 24, viewport: 375 })
    offsets.forEach((offset, i) => expect(offset).toBeCloseTo(i * (260 + 24)))
  })

  it('count 為 1 回傳 [0]；count 為 0 回傳 []', () => {
    expect(stopOffsets({ ...desktop, count: 1 })).toEqual([0])
    expect(stopOffsets({ ...desktop, count: 0 })).toEqual([])
  })

  it('shift 大於卡片寬加間距時不出現負值', () => {
    const offsets = stopOffsets({ count: 2, cardWidth: 100, gap: 0, gutter: 0, viewport: 10000 })
    offsets.forEach((offset) => expect(offset).toBeGreaterThanOrEqual(0))
  })

  it('參數不合法時丟出錯誤', () => {
    expect(() => stopOffsets({ ...desktop, count: -1 })).toThrow()
    expect(() => stopOffsets({ ...desktop, count: 2.5 })).toThrow()
    expect(() => stopOffsets({ ...desktop, cardWidth: NaN })).toThrow()
    expect(() => stopOffsets({ ...desktop, viewport: undefined })).toThrow()
  })
})

describe('nearestIndex', () => {
  const offsets = [0, 100, 300]

  it('回傳最近的一張', () => {
    expect(nearestIndex(10, offsets)).toBe(0)
    expect(nearestIndex(90, offsets)).toBe(1)
    expect(nearestIndex(250, offsets)).toBe(2)
  })

  it('超出範圍時取頭或尾', () => {
    expect(nearestIndex(-500, offsets)).toBe(0)
    expect(nearestIndex(9999, offsets)).toBe(2)
  })

  it('剛好在中間時取前面那張', () => {
    expect(nearestIndex(50, offsets)).toBe(0)
  })

  it('空陣列回傳 0', () => {
    expect(nearestIndex(5, [])).toBe(0)
  })
})

describe('progressToIndex、indexToProgress', () => {
  it('兩端與中間', () => {
    expect(progressToIndex(0, 6)).toBe(0)
    expect(progressToIndex(1, 6)).toBe(5)
    expect(progressToIndex(0.5, 7)).toBe(3)
  })

  it('取最近的一張，超出範圍時夾住', () => {
    expect(progressToIndex(0.29, 6)).toBe(1) // 0.29 × 5 = 1.45
    expect(progressToIndex(0.31, 6)).toBe(2) // 0.31 × 5 = 1.55
    expect(progressToIndex(-1, 6)).toBe(0)
    expect(progressToIndex(2, 6)).toBe(5)
  })

  it('index → progress 為 i ÷ (count − 1)，超出範圍時夾住', () => {
    expect(indexToProgress(0, 6)).toBe(0)
    expect(indexToProgress(5, 6)).toBe(1)
    expect(indexToProgress(1, 6)).toBeCloseTo(0.2)
    expect(indexToProgress(-3, 6)).toBe(0)
    expect(indexToProgress(99, 6)).toBe(1)
  })

  it('兩者互為反函數', () => {
    for (let count = 2; count <= 12; count++) {
      for (let i = 0; i < count; i++) expect(progressToIndex(indexToProgress(i, count), count)).toBe(i)
    }
  })

  it('count 為 0 或 1 時一律 0', () => {
    expect(progressToIndex(0.7, 1)).toBe(0)
    expect(progressToIndex(0.7, 0)).toBe(0)
    expect(indexToProgress(3, 1)).toBe(0)
    expect(indexToProgress(3, 0)).toBe(0)
  })

  it('進度對應的線性位置剛好等於該張的 offset', () => {
    const offsets = stopOffsets(desktop)
    const last = offsets[offsets.length - 1]
    offsets.forEach((offset, i) => expect(indexToProgress(i, 6) * last).toBeCloseTo(offset))
  })
})

describe('clickToIndex：點進度線', () => {
  it('點到別張的位置：跳到最接近的一張', () => {
    expect(clickToIndex(0.98, 0, 6)).toBe(5)
    expect(clickToIndex(0.42, 5, 6)).toBe(2)
  })

  it('點在紅點旁邊：右邊前進一張、左邊後退一張', () => {
    expect(clickToIndex(0.45, 2, 6)).toBe(3)
    expect(clickToIndex(0.35, 2, 6)).toBe(1)
    expect(clickToIndex(0.03, 0, 6)).toBe(1)
    expect(clickToIndex(0.97, 5, 6)).toBe(4)
  })

  it('點在紅點正上方、頭尾之外不動；只有一張時為 0', () => {
    expect(clickToIndex(0.4, 2, 6)).toBe(2)
    expect(clickToIndex(0, 0, 6)).toBe(0)
    expect(clickToIndex(1, 5, 6)).toBe(5)
    expect(clickToIndex(0.5, 0, 1)).toBe(0)
  })
})

describe('canReleaseHold：略過長卷後能不能換回捲動位置的樣子（start 1000、end 3000、畫面高 800）', () => {
  const range = { start: 1000, end: 3000, clearAbove: 200, clearBelow: 3800 }

  it('長卷完全離開畫面：可以（含剛好在邊界與差 1px 內的小數）', () => {
    for (const y of [0, 200, 200.8, 3799.4, 3800, 5000]) expect(canReleaseHold(y, range)).toBe(true)
  })

  it('捲回釘住範圍內：可以', () => {
    expect(canReleaseHold(2000, range)).toBe(true)
  })

  it('停在開頭、結尾，或長卷只露出一部分：不可以', () => {
    for (const y of [600, 1000, 3000, 3400]) expect(canReleaseHold(y, range)).toBe(false)
  })
})

describe('dragToProgress：拖曳進度線（線左緣 100、寬 600、紅點寬 8，可用長度 592）', () => {
  const track = { left: 100, width: 600, dotWidth: 8 }

  it('頭、中、尾：以紅點中心對準指標', () => {
    expect(dragToProgress(104, track)).toBe(0)
    expect(dragToProgress(400, track)).toBeCloseTo(0.5)
    expect(dragToProgress(696, track)).toBe(1)
  })

  it('超出兩端：夾在 0 與 1', () => {
    expect(dragToProgress(0, track)).toBe(0)
    expect(dragToProgress(100, track)).toBe(0)
    expect(dragToProgress(900, track)).toBe(1)
  })

  it('寬度為 0 或不足一個紅點：回傳 0', () => {
    expect(dragToProgress(300, { left: 100, width: 0, dotWidth: 8 })).toBe(0)
    expect(dragToProgress(300, { left: 100, width: 8, dotWidth: 8 })).toBe(0)
    expect(dragToProgress(300, { left: 100, width: 5, dotWidth: 8 })).toBe(0)
  })
})
