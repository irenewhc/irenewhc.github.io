// About 進度計算 aboutProgress.js 的測試：閱讀區透明度邊界、焦點題、筆刷、Scroll Cue 目標。
// 純函式，不需要瀏覽器。
import { describe, it, expect } from 'vitest'
import { readingOpacity, readingFocus, brushReading, readingTarget, STOP_TOLERANCE } from '../src/utils/aboutProgress.js'

describe('readingOpacity', () => {
  it('0.35～0.60 為 1（含邊界）', () => {
    for (const r of [0.35, 0.4, 0.5, 0.6]) expect(readingOpacity(r)).toBe(1)
  })

  it('0.15～0.35 與 0.60～0.80 線性漸變到 0.3', () => {
    expect(readingOpacity(0.25)).toBeCloseTo(0.65)
    expect(readingOpacity(0.7)).toBeCloseTo(0.65)
  })

  it('0.15 以上漸變的端點與漸變外為 0.3', () => {
    expect(readingOpacity(0.15)).toBeCloseTo(0.3)
    expect(readingOpacity(0.8)).toBeCloseTo(0.3)
    expect(readingOpacity(0.9)).toBeCloseTo(0.3)
    expect(readingOpacity(-1)).toBeCloseTo(0.3)
    expect(readingOpacity(2)).toBeCloseTo(0.3)
  })
})

describe('readingFocus', () => {
  it('中心已高於 60% 線（≤ 0.60）的最後一題', () => {
    expect(readingFocus([0.3, 0.8, 1.2])).toBe(0)
    expect(readingFocus([-0.4, 0.6, 1.1])).toBe(1)
    expect(readingFocus([-1.5, -0.5, 0.2])).toBe(2)
  })

  it('邊界：0.60 算已高於、0.61 不算', () => {
    expect(readingFocus([0.2, 0.6, 1])).toBe(1)
    expect(readingFocus([0.2, 0.61, 1])).toBe(0)
  })

  it('都沒有時為第一題', () => {
    expect(readingFocus([0.9, 1.4, 1.9])).toBe(0)
    expect(readingFocus([])).toBe(0)
  })
})

// 兩欄矮畫面（追加 19）：實測畫面高 700、停點 196、article 高 462／462／430、題間距 160
describe('readingFocus：兩欄「已到停點」', () => {
  const H = 700
  const STOP = 196
  const heights = [462, 462, 430]
  // 捲到第 n 題停點時各題的 [中心比例, 是否已到停點]；tops 為各題頂端在畫面的位置
  function at(tops) {
    const centers = tops.map((t, i) => (t + heights[i] / 2) / H)
    const atStops = tops.map((t) => t <= STOP + STOP_TOLERANCE)
    return { centers, atStops }
  }

  it('第二題停在停點：中心 61.1% 仍在 60% 線下，原規則停在第一題，加上停點規則為第二題', () => {
    const { centers, atStops } = at([196 - 622, 196, 196 + 622])
    expect(centers[1]).toBeGreaterThan(0.6)
    expect(readingFocus(centers)).toBe(0)
    expect(readingFocus(centers, atStops)).toBe(1)
  })

  it('第三題停在停點：焦點為第三題', () => {
    const { centers, atStops } = at([196 - 1244, 196 - 622, 196])
    expect(readingFocus(centers, atStops)).toBe(2)
  })

  it('第二題頂端離開停點超過 24px：回到第一題；剛好 24px 仍算第二題', () => {
    const over = at([196 + 25 - 622, 196 + 25, 196 + 25 + 622])
    expect(readingFocus(over.centers, over.atStops)).toBe(0)
    const edge = at([196 + 24 - 622, 196 + 24, 196 + 24 + 622])
    expect(readingFocus(edge.centers, edge.atStops)).toBe(1)
  })

  it('不傳第二個參數時行為不變（含 atStops 全 false）', () => {
    expect(readingFocus([0.3, 0.61, 1.2])).toBe(0)
    expect(readingFocus([0.3, 0.61, 1.2], [false, false, false])).toBe(0)
    expect(readingFocus([0.3, 0.5, 1.2], undefined)).toBe(1)
  })

  it('畫面高 900：兩種規則結果一致', () => {
    const h = 900
    for (const scrolled of [0, 200, 400, 622, 800, 1000, 1244]) {
      const tops = [196 - scrolled, 196 + 622 - scrolled, 196 + 1244 - scrolled]
      const centers = tops.map((t, i) => (t + heights[i] / 2) / h)
      const atStops = tops.map((t) => t <= STOP + STOP_TOLERANCE)
      expect(readingFocus(centers, atStops)).toBe(readingFocus(centers))
    }
  })
})

describe('brushReading', () => {
  it('0.60 → 0.35 之間由 0 到 1', () => {
    expect(brushReading(0.7)).toBe(0)
    expect(brushReading(0.6)).toBeCloseTo(0)
    expect(brushReading(0.475)).toBeCloseTo(0.5)
    expect(brushReading(0.35)).toBeCloseTo(1)
    expect(brushReading(0.1)).toBe(1)
  })
})

describe('readingTarget', () => {
  it('題目頂端在 0.60 線以上（含 0.60）→ 下一題', () => {
    expect(readingTarget(0, 0.59, 3)).toBe(1)
    expect(readingTarget(0, 0.6, 3)).toBe(1)
    expect(readingTarget(1, 0.2, 3)).toBe(2)
  })

  it('題目頂端還沒到 0.60 線（0.61 以下方）→ 焦點題自己', () => {
    expect(readingTarget(0, 0.61, 3)).toBe(0)
    expect(readingTarget(1, 0.9, 3)).toBe(1)
  })

  it('焦點是最後一題 → next', () => {
    expect(readingTarget(2, 0.3, 3)).toBe('next')
    expect(readingTarget(2, 0.9, 3)).toBe('next')
  })
})
