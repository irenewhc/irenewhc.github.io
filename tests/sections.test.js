// 段落清單 sections.js 的測試：順序、id、深色段、label 與 navLabel。
import { describe, it, expect } from 'vitest'
import { sections } from '../src/data/sections.js'

describe('sections', () => {
  it('順序為 hero、about、projects、career、contact', () => {
    expect(sections.map((s) => s.id)).toEqual(['hero', 'about', 'projects', 'career', 'contact'])
  })

  it('id 不重複', () => {
    expect(new Set(sections.map((s) => s.id)).size).toBe(sections.length)
  })

  it('只有 contact 的 theme 為 dark', () => {
    for (const s of sections) {
      if (s.id === 'contact') expect(s.theme).toBe('dark')
      else expect(s.theme).toBeUndefined()
    }
  })

  it('每段 label 為非空字串', () => {
    for (const s of sections) {
      expect(typeof s.label).toBe('string')
      expect(s.label.length).toBeGreaterThan(0)
    }
  })

  it('hero 的 navLabel 為 null，其他為非空字串', () => {
    for (const s of sections) {
      if (s.id === 'hero') expect(s.navLabel).toBeNull()
      else {
        expect(typeof s.navLabel).toBe('string')
        expect(s.navLabel.length).toBeGreaterThan(0)
      }
    }
  })
})
