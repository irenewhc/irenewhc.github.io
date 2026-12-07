// gridOffset 的測試：整頁格線連續所需的「第一條橫線離段落頂端幾 px」計算。
import { describe, it, expect } from 'vitest'
import { gridOffset } from '../src/utils/grid.js'

describe('gridOffset', () => {
  it('top 為 0 時等於 origin', () => {
    expect(gridOffset(0, 40, 0)).toBe(0)
    expect(gridOffset(0, 40, 7)).toBe(7)
  })

  it('桌機 40px：top 873 → 7', () => {
    expect(gridOffset(873, 40, 0)).toBe(7)
  })

  it('手機 24px：top 640 → 8', () => {
    expect(gridOffset(640, 24, 0)).toBe(8)
  })

  it('有 origin：top 873、origin 7 → 14', () => {
    expect(gridOffset(873, 40, 7)).toBe(14)
  })

  it('top 為格子整數倍 → 0', () => {
    expect(gridOffset(800, 40, 0)).toBe(0)
    expect(gridOffset(720, 24, 0)).toBe(0)
  })

  it('小數四捨五入為整數 px', () => {
    expect(gridOffset(10.4, 40)).toBe(30)
    expect(gridOffset(10.6, 40)).toBe(29)
  })

  it('四捨五入後等於 gridSize 時回傳 0', () => {
    expect(gridOffset(0.4, 40)).toBe(0)
  })

  it('gridSize 不大於 0 時回傳 0', () => {
    expect(gridOffset(873, 0)).toBe(0)
    expect(gridOffset(873, -40)).toBe(0)
  })
})
