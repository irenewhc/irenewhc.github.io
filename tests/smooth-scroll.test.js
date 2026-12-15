// smoothScroll 的測試：只涵蓋不需要瀏覽器即可檢查的部分（秒數換算、捲動按鍵與訪客捲動判斷、錯誤參數）。
// 捲動、焦點、取代與停下等瀏覽器行為由 /dev/scroll/ 手動確認。
import { describe, it, expect } from 'vitest'
import { scrollDuration, smoothScroll, isScrollKey, isUserScroll } from '../src/composables/smoothScroll.js'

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
})
