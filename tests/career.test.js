// 職涯資料 career.js 的測試：節點欄位、技能三欄的結構，以及節點技能與三欄的對應規則。
// 只做資料檢查（不載入 Vue 元件、不需要瀏覽器）；畫面行為由瀏覽器手動驗收。
import { describe, it, expect } from 'vitest'
import { career, skillGroups } from '../src/data/career.js'

// 是否為非空字串
const isFilled = (value) => typeof value === 'string' && value.length > 0

// 技能名稱 → 它出現在哪幾欄（欄的 key 清單）
function groupsOf(skill) {
  return skillGroups.filter((group) => group.skills.includes(skill)).map((group) => group.key)
}

describe('career 節點欄位', () => {
  it('每個節點：period、title 為非空字串，note 為字串（可空），skills 為非空陣列', () => {
    for (const job of career) {
      expect(isFilled(job.period), `節點「${job.title}」的 period 必須是非空字串`).toBe(true)
      expect(isFilled(job.title), `節點（period：${job.period}）的 title 必須是非空字串`).toBe(true)
      expect(typeof job.note, `節點「${job.title}」的 note 必須是字串（可空）`).toBe('string')
      expect(Array.isArray(job.skills) && job.skills.length > 0, `節點「${job.title}」的 skills 必須是非空陣列`).toBe(true)
    }
  })
})

describe('skillGroups 結構', () => {
  it('剛好三筆，key 依序為 WHY、WHAT、HOW', () => {
    expect(skillGroups.map((group) => group.key)).toEqual(['WHY', 'WHAT', 'HOW'])
  })

  it('每筆 en、title、description 為非空字串，skills 為非空陣列', () => {
    for (const group of skillGroups) {
      expect(isFilled(group.en), `${group.key} 的 en 必須是非空字串`).toBe(true)
      expect(isFilled(group.title), `${group.key} 的 title 必須是非空字串`).toBe(true)
      expect(isFilled(group.description), `${group.key} 的 description 必須是非空字串`).toBe(true)
      expect(Array.isArray(group.skills) && group.skills.length > 0, `${group.key} 的 skills 必須是非空陣列`).toBe(true)
    }
  })
})

describe('節點技能與三欄的對應', () => {
  it('節點裡的每個技能，剛好出現在一欄', () => {
    const problems = []
    for (const job of career) {
      for (const skill of job.skills) {
        const found = groupsOf(skill)
        if (found.length !== 1) {
          problems.push(`節點「${job.title}」的技能「${skill}」出現在 ${found.length} 欄（${found.join('、') || '沒有'}），應該剛好一欄`)
        }
      }
    }
    expect(problems, problems.join('\n')).toEqual([])
  })

  it('同一個技能不能出現在兩欄', () => {
    const problems = []
    const seen = new Map() // 技能名稱 → 第一次出現的欄
    for (const group of skillGroups) {
      for (const skill of group.skills) {
        if (seen.has(skill)) problems.push(`技能「${skill}」同時出現在 ${seen.get(skill)} 與 ${group.key}`)
        else seen.set(skill, group.key)
      }
    }
    expect(problems, problems.join('\n')).toEqual([])
  })

  it('同一個節點裡，同一個技能不能寫兩次', () => {
    const problems = []
    for (const job of career) {
      const seen = new Set()
      for (const skill of job.skills) {
        if (seen.has(skill)) problems.push(`節點「${job.title}」的技能「${skill}」寫了兩次`)
        seen.add(skill)
      }
    }
    expect(problems, problems.join('\n')).toEqual([])
  })
})
