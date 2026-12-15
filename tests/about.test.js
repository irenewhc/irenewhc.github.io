// About 資料 about.js 的測試：三筆、欄位不為空、answer 為非空字串陣列、id 不重複且為 about-q1～about-q3。
// 只做資料檢查（不載入 Vue 元件、不需要瀏覽器）。
import { describe, it, expect } from 'vitest'
import { aboutIntro, aboutQuestions } from '../src/data/about.js'

// 是否為非空字串
const isFilled = (value) => typeof value === 'string' && value.length > 0

describe('aboutIntro', () => {
  it('兩行、皆為非空字串', () => {
    expect(aboutIntro).toHaveLength(2)
    aboutIntro.forEach((line) => expect(isFilled(line)).toBe(true))
  })
})

describe('aboutQuestions', () => {
  it('剛好三筆', () => {
    expect(aboutQuestions).toHaveLength(3)
  })

  it('id 依序為 about-q1～about-q3，且不重複', () => {
    expect(aboutQuestions.map((q) => q.id)).toEqual(['about-q1', 'about-q2', 'about-q3'])
  })

  it('id、label、question、lead、tag 皆為非空字串', () => {
    for (const q of aboutQuestions) {
      for (const key of ['id', 'label', 'question', 'lead', 'tag']) {
        expect(isFilled(q[key]), `${q.id} 的 ${key} 必須是非空字串`).toBe(true)
      }
    }
  })

  it('answer 為非空字串陣列（每個元素是一段）', () => {
    for (const q of aboutQuestions) {
      expect(Array.isArray(q.answer) && q.answer.length > 0, `${q.id} 的 answer 必須是非空陣列`).toBe(true)
      q.answer.forEach((paragraph) => expect(isFilled(paragraph), `${q.id} 的 answer 每段必須是非空字串`).toBe(true))
    }
  })
})
