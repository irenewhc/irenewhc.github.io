// smoothScroll 的測試：只涵蓋不需要瀏覽器即可檢查的部分（秒數換算、錯誤參數）。
// 捲動、焦點、取代與停下等瀏覽器行為由 /dev/scroll/ 手動確認。
import { describe, it, expect } from 'vitest'
import { scrollDuration, smoothScroll } from '../src/composables/smoothScroll.js'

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
})
