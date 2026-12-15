// useMotion 的測試：只涵蓋不需要瀏覽器即可檢查的部分（查詢字串一致、時間換算、錯誤名稱）。
// 瀏覽器行為（註冊外掛、依條件重建）不在此測，由後續工作單驗證。
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { MOTION_QUERIES, toSeconds, useMotion, isMatched } from '../src/composables/useMotion.js'

const root = fileURLToPath(new URL('..', import.meta.url))
const breakpoints = readFileSync(join(root, 'src/styles/_breakpoints.scss'), 'utf-8')

// 條件名稱 → _breakpoints.scss 的 mixin 名稱
const MIXIN_OF = {
  reducedMotion: 'reduced-motion',
  finePointer: 'fine-pointer',
  hover: 'hover',
  aboutColumns: 'about-columns',
}

// 取出某個 mixin 內 @media 後面的查詢字串；找不到回傳 null
function mediaOf(mixin) {
  const m = new RegExp(`@mixin ${mixin}\\s*\\{\\s*@media\\s+(.+?)\\s*\\{`).exec(breakpoints)
  return m ? m[1].trim() : null
}

describe('MOTION_QUERIES 與 _breakpoints.scss 一致', () => {
  it('四個條件都有對應 mixin', () => {
    expect(Object.keys(MOTION_QUERIES).sort()).toEqual(Object.keys(MIXIN_OF).sort())
  })
  for (const [name, mixin] of Object.entries(MIXIN_OF)) {
    it(`${name} ↔ @mixin ${mixin}`, () => {
      const scss = mediaOf(mixin)
      expect(MOTION_QUERIES[name], `條件 ${name}：JS 為「${MOTION_QUERIES[name]}」，SCSS 為「${scss}」`).toBe(scss)
    })
  }
})

describe('toSeconds', () => {
  it('換算毫秒為秒', () => {
    expect(toSeconds('600ms')).toBe(0.6)
    expect(toSeconds('250ms')).toBe(0.25)
    expect(toSeconds('0ms')).toBe(0)
  })
  it('正式建置的 CSS 壓縮會把 ms 改成 s，兩種寫法都要能換算', () => {
    expect(toSeconds('0.6s')).toBe(0.6)
    expect(toSeconds('.3s')).toBe(0.3)
    expect(toSeconds('2s')).toBe(2)
    expect(toSeconds('0s')).toBe(0)
    expect(toSeconds('.25s')).toBe(0.25)
    expect(toSeconds(' 600ms ')).toBe(0.6)
  })
  it('不是 ms 或 s 單位時丟出錯誤', () => {
    expect(() => toSeconds('')).toThrow()
    expect(() => toSeconds('600')).toThrow()
    expect(() => toSeconds('1min')).toThrow()
  })
})

describe('錯誤名稱', () => {
  it('useMotion 傳入未知條件時丟出錯誤', () => {
    expect(() => useMotion(['reducedMotion', 'nope'], () => {})).toThrow(/nope/)
  })
  it('isMatched 傳入未知條件時丟出錯誤', () => {
    expect(() => isMatched('nope')).toThrow(/nope/)
  })
})
