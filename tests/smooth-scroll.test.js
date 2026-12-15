// smoothScroll 的測試：只涵蓋不需要瀏覽器即可檢查的部分（秒數換算、捲動按鍵與訪客捲動判斷、錯誤參數，含 axis 的檢查，14）。
// 捲動、焦點、取代與停下等瀏覽器行為由 /dev/scroll/ 手動確認。
import { describe, it, expect } from 'vitest'
import { scrollDuration, smoothScroll, isScrollKey, isUserScroll, planSkip, skipToActual } from '../src/composables/smoothScroll.js'

const tokens = { base: 0.4, perScreen: 0.12, max: 1.8 }

describe('scrollDuration', () => {
  it('距離 0 等於基本時間', () => {
    expect(scrollDuration(0, 800, tokens)).toBeCloseTo(0.4)
  })

  it('1 個畫面等於基本時間加每畫面時間', () => {
    expect(scrollDuration(800, 800, tokens)).toBeCloseTo(0.52)
  })

  it('負距離與正距離相同', () => {
    expect(scrollDuration(-1600, 800, tokens)).toBeCloseTo(scrollDuration(1600, 800, tokens))
  })

  it('超過上限時等於上限', () => {
    expect(scrollDuration(800 * 100, 800, tokens)).toBe(1.8)
  })

  it('三個值皆為 0 時為 0', () => {
    expect(scrollDuration(5000, 800, { base: 0, perScreen: 0, max: 0 })).toBe(0)
  })

  it('viewport 為 0 時為 0', () => {
    expect(scrollDuration(500, 0, tokens)).toBe(0)
  })
})

describe('isScrollKey', () => {
  it('會捲動頁面的按鍵為 true', () => {
    for (const key of ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ', 'Tab']) {
      expect(isScrollKey(key)).toBe(true)
    }
  })

  it('其他按鍵為 false', () => {
    for (const key of ['a', 'Enter', 'Escape']) {
      expect(isScrollKey(key)).toBe(false)
    }
  })
})

describe('isUserScroll', () => {
  it('iPhone 晚報舊位置的差距（13.6px）不算訪客捲動', () => {
    expect(isUserScroll(577, 590.6)).toBe(false)
  })

  it('差超過 100px 算訪客捲動', () => {
    expect(isUserScroll(101, 0)).toBe(true)
  })

  it('負方向超過 100px 也算', () => {
    expect(isUserScroll(0, 150)).toBe(true)
  })

  it('iPhone 實測：一格 102px、晚報落後 102.5px，依最近移動量放寬後不算', () => {
    expect(isUserScroll(1412, 1514.5, 102)).toBe(false)
  })

  it('最近移動量小時，仍用 100px 的容許值', () => {
    expect(isUserScroll(0, 150, 10)).toBe(true)
  })

  it('差距超過最近移動量 × 3（306）仍算訪客捲動', () => {
    expect(isUserScroll(0, 400, 102)).toBe(true)
  })
})

describe('smoothScroll 參數檢查', () => {
  it('target 為字串時丟出錯誤', () => {
    expect(() => smoothScroll('#about')).toThrow()
  })

  it('target 為 null 時丟出錯誤', () => {
    expect(() => smoothScroll(null)).toThrow()
  })

  it('target 為 NaN 時丟出錯誤', () => {
    expect(() => smoothScroll(NaN)).toThrow()
  })

  it('offset 不是數字時丟出錯誤', () => {
    expect(() => smoothScroll(0, { offset: '56' })).toThrow()
  })

  it('instant 不是布林時丟出錯誤', () => {
    expect(() => smoothScroll(0, { instant: 'true' })).toThrow()
    expect(() => smoothScroll(0, { instant: 1 })).toThrow()
    expect(() => smoothScroll(0, { instant: null })).toThrow()
  })

  it('instant 為 true 時仍先檢查 target', () => {
    expect(() => smoothScroll('#about', { instant: true })).toThrow()
  })

  it('axis 不是 x 或 y 時丟出錯誤（14）', () => {
    expect(() => smoothScroll(0, { axis: 'z' })).toThrow()
    expect(() => smoothScroll(0, { axis: 'X' })).toThrow()
    expect(() => smoothScroll(0, { axis: null })).toThrow()
    expect(() => smoothScroll(0, { axis: 1 })).toThrow()
  })

  it("axis 為 'x' 但沒有傳元素 container 時丟出錯誤（14）", () => {
    expect(() => smoothScroll(0, { axis: 'x' })).toThrow()
    expect(() => smoothScroll(0, { axis: 'x', container: null })).toThrow()
    expect(() => smoothScroll(0, { axis: 'x', container: {} })).toThrow()
  })

  it("axis 為 'x' 時錯誤訊息指出 container（不是別的錯誤）（14）", () => {
    expect(() => smoothScroll(0, { axis: 'x' })).toThrow(/container/)
  })

  it('axis 檢查在碰到瀏覽器之前就丟出錯誤（node 環境沒有 window 也是參數錯誤，不是 ReferenceError）（14）', () => {
    expect(() => smoothScroll(0, { axis: 'z' })).toThrow(/axis/)
  })
})

describe('planSkip／skipToActual：點擊跳轉略過長卷（start 1000、end 3000、畫面高 800）', () => {
  const range = { start: 1000, end: 3000, clearAbove: 200, clearBelow: 3800 }

  it('從上方到下方：抽掉中間 2000', () => {
    expect(planSkip(0, 3800, range)).toEqual({ from: 0, to: 1800, direction: 'down' })
  })

  it('在長卷中間往下離開：從邊界開始算', () => {
    expect(planSkip(1500, 3800, range)).toEqual({ from: 1000, to: 1800, direction: 'down' })
  })

  it('從下方到上方、到長卷開頭', () => {
    expect(planSkip(3800, 200, range)).toEqual({ from: 1800, to: 200, direction: 'up' })
    expect(planSkip(3800, 1000, range)).toEqual({ from: 1800, to: 1000, direction: 'up' })
  })

  it('在長卷中間往上離開', () => {
    expect(planSkip(2000, 200, range)).toEqual({ from: 1000, to: 200, direction: 'up' })
  })

  it('換卡片、回到第 1 張、沒有穿過時不略過', () => {
    expect(planSkip(1000, 1400, range)).toBeNull()
    expect(planSkip(2000, 1000, range)).toBeNull()
    expect(planSkip(0, 1000, range)).toBeNull()
    expect(planSkip(3800, 3200, range)).toBeNull()
  })

  it('從最後一張（剛好是 end）回第 1 張：不略過，卡片照常捲回', () => {
    expect(planSkip(3000, 1000, range)).toBeNull()
  })

  it('還看得到長卷時回到長卷開頭：不略過', () => {
    expect(planSkip(3300, 1000, range)).toBeNull()
    // 矮螢幕：段落頂端在開始黏住的位置之前
    expect(planSkip(2000, 920, range)).toBeNull()
    expect(planSkip(3000, 920, range)).toBeNull()
  })

  it('從最後一張往上離開到看不到長卷的地方：略過', () => {
    expect(planSkip(3000, 0, range)).toEqual({ from: 1000, to: 0, direction: 'up' })
  })

  it('位置有小數：到頭尾兩張不略過；從下方到開頭照樣略過並停在 start', () => {
    const fractional = { start: 1000.6, end: 3000.4, clearAbove: 200.6, clearBelow: 3800.4 }
    expect(planSkip(1400, 3001, fractional)).toBeNull()
    expect(planSkip(3000, 1001, fractional)).toBeNull()
    expect(planSkip(3800, 1001, fractional)).toMatchObject({ to: 1000.6, direction: 'up' })
  })

  it('從長卷中間或上方跳到最後一張（剛好是 end）時不略過', () => {
    expect(planSkip(1400, 3000, range)).toBeNull()
  })

  it('換回實際位置：往下到 start 就到 end 之後，往上到 start 才回到之前', () => {
    expect(skipToActual(999, range, 'down')).toBe(999)
    expect(skipToActual(1000, range, 'down')).toBe(3000)
    expect(skipToActual(1800, range, 'down')).toBe(3800)
    expect(skipToActual(1001, range, 'up')).toBe(3001)
    expect(skipToActual(1000, range, 'up')).toBe(1000)
  })
})
