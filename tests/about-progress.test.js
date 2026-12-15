// About 進度計算 aboutProgress.js 的測試：閱讀區透明度邊界、焦點題、筆刷、Scroll Cue 目標。
// 純函式，不需要瀏覽器。
import { describe, it, expect } from 'vitest'
import { readingOpacity, readingFocus, brushReading, readingTarget } from '../src/utils/aboutProgress.js'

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
