// 作品資料 projects.js 與作品長卷 store（useProjectsStore）的測試（工作單 14）。
// 只做資料與 store 檢查（不載入 Vue 元件、不需要瀏覽器）；釘住、對齊、跳轉由瀏覽器手動驗收。
import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { projects } from '../src/data/projects.js'
import { useProjectsStore } from '../src/stores/projects.js'

// 是否為非空字串
const isFilled = (value) => typeof value === 'string' && value.length > 0

describe('projects 資料', () => {
  it('6 筆，順序為 formosoul、afterflow、tickbrick、question-first、events、copywriting', () => {
    expect(projects.map((p) => p.id)).toEqual(['formosoul', 'afterflow', 'tickbrick', 'question-first', 'events', 'copywriting'])
  })

  it('id 不重複，且只含小寫英文、數字與連字號（用在網址 /projects/:id/）', () => {
    expect(new Set(projects.map((p) => p.id)).size).toBe(projects.length)
    for (const p of projects) expect(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id), `id「${p.id}」`).toBe(true)
  })

  it('每筆欄位為 id、name、question、description、tags、liveUrl（info、chapters、cover 由 15 加入）', () => {
    for (const p of projects) {
      expect(Object.keys(p).sort(), p.id).toEqual(['description', 'id', 'liveUrl', 'name', 'question', 'tags'])
    }
  })

  it('name、question、description 為非空字串；description 開頭是「（示意）」', () => {
    for (const p of projects) {
      expect(isFilled(p.name), `${p.id} 的 name`).toBe(true)
      expect(isFilled(p.question), `${p.id} 的 question`).toBe(true)
      expect(isFilled(p.description), `${p.id} 的 description`).toBe(true)
      expect(p.description.startsWith('（示意）'), `${p.id} 的 description 開頭`).toBe(true)
    }
  })

  it('question 最多含一個換行（\\n）', () => {
    for (const p of projects) {
      expect(p.question.split('\n').length, `${p.id} 的 question`).toBeLessThanOrEqual(2)
    }
  })

  it('description 長度足夠佔滿桌機 3 行（至少 70 字）', () => {
    for (const p of projects) expect(p.description.length, p.id).toBeGreaterThanOrEqual(70)
  })

  it('tags 為非空陣列，每個為非空字串', () => {
    for (const p of projects) {
      expect(Array.isArray(p.tags) && p.tags.length > 0, `${p.id} 的 tags`).toBe(true)
      for (const tag of p.tags) expect(isFilled(tag), `${p.id} 的 tag`).toBe(true)
    }
  })

  it('liveUrl：afterflow、tickbrick 為指定網址，其餘為 null', () => {
    const urls = Object.fromEntries(projects.map((p) => [p.id, p.liveUrl]))
    expect(urls).toEqual({
      formosoul: null,
      afterflow: 'https://irenewhc.github.io/AfterFLOW/Home/',
      tickbrick: 'https://irenewhc.github.io/TickBrick/',
      'question-first': null,
      events: null,
      copywriting: null,
    })
  })
})

describe('useProjectsStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('初始狀態：layout 空陣列、current 0、entered false', () => {
    const store = useProjectsStore()
    expect(store.layout).toEqual([])
    expect(store.current).toBe(0)
    expect(store.entered).toBe(false)
  })

  it('ensureLayout 算出 count 筆，每筆有 level、jitter、tilt', () => {
    const store = useProjectsStore()
    const layout = store.ensureLayout(6)
    expect(layout).toHaveLength(6)
    expect(store.layout).toHaveLength(6)
    for (const item of store.layout) expect(Object.keys(item).sort()).toEqual(['jitter', 'level', 'tilt'])
  })

  it('ensureLayout 只算一次：再次呼叫（即使亂數不同）回傳同樣的結果', () => {
    const store = useProjectsStore()
    store.ensureLayout(6, () => 0.1)
    const first = JSON.stringify(store.layout)
    store.ensureLayout(6, () => 0.9)
    expect(JSON.stringify(store.layout)).toBe(first)
  })

  it('count 為 0 時不算，layout 維持空陣列', () => {
    const store = useProjectsStore()
    store.ensureLayout(0)
    expect(store.layout).toEqual([])
  })

  it('setCurrent、markEntered 寫入狀態', () => {
    const store = useProjectsStore()
    store.setCurrent(3)
    store.markEntered()
    expect(store.current).toBe(3)
    expect(store.entered).toBe(true)
  })
})
