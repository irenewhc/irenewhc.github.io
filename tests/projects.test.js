// 作品資料 projects.js 與作品長卷 store（useProjectsStore）的測試（工作單 14；浮層欄位 15）。
// 只做資料與 store 檢查（不載入 Vue 元件、不需要瀏覽器）；釘住、對齊、跳轉由瀏覽器手動驗收。
import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { projects } from '../src/data/projects.js'
import { useProjectsStore } from '../src/stores/projects.js'
import { CHAPTER_KEYS } from '../src/utils/projectSheet.js'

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

  it('每筆欄位為 id、name、question、description、tags、liveUrl、info、chapters，cover 選填', () => {
    for (const p of projects) {
      const keys = Object.keys(p).filter((key) => key !== 'cover')
      expect(keys.sort(), p.id).toEqual(['chapters', 'description', 'id', 'info', 'liveUrl', 'name', 'question', 'tags'])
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

describe('projects 資料：作品浮層欄位（工作單 15）', () => {
  it('info 為 { role, time }，兩個都是非空字串（STACK 列直接用 tags）', () => {
    for (const p of projects) {
      expect(Object.keys(p.info).sort(), `${p.id} 的 info`).toEqual(['role', 'time'])
      expect(isFilled(p.info.role), `${p.id} 的 info.role`).toBe(true)
      expect(isFilled(p.info.time), `${p.id} 的 info.time`).toBe(true)
    }
  })

  it('chapters 至少 1 章；key 合法、不重複、照 question／chaos／architecture／outcome 的順序', () => {
    for (const p of projects) {
      expect(Array.isArray(p.chapters) && p.chapters.length >= 1, `${p.id} 的 chapters`).toBe(true)
      const keys = p.chapters.map((c) => c.key)
      expect(new Set(keys).size, `${p.id} 的 key 不重複`).toBe(keys.length)
      for (const key of keys) expect(CHAPTER_KEYS, `${p.id} 的 key「${key}」`).toContain(key)
      const order = keys.map((key) => CHAPTER_KEYS.indexOf(key))
      expect(order, `${p.id} 的 key 順序`).toEqual([...order].sort((a, b) => a - b))
    }
  })

  it('每章欄位只有 key、title、text、images、flow；title 選填（有寫為非空字串）；text 至少一段、每段非空字串', () => {
    for (const p of projects) {
      for (const c of p.chapters) {
        const where = `${p.id} 的 ${c.key}`
        for (const key of Object.keys(c)) expect(['key', 'title', 'text', 'images', 'flow'], `${where} 的欄位 ${key}`).toContain(key)
        if ('title' in c) expect(isFilled(c.title), `${where} 的 title`).toBe(true)
        expect(Array.isArray(c.text) && c.text.length >= 1, `${where} 的 text`).toBe(true)
        for (const paragraph of c.text) expect(isFilled(paragraph), `${where} 的段落`).toBe(true)
      }
    }
  })

  it('images（選填）每張有 file（.webp 檔名，不含路徑）與 alt，caption 選填', () => {
    for (const p of projects) {
      const lists = [...p.chapters.flatMap((c) => c.images ?? []), ...(p.cover ? [p.cover] : [])]
      for (const image of lists) {
        const where = `${p.id} 的圖片 ${image.file}`
        expect(isFilled(image.file) && /^[^/\\]+\.webp$/.test(image.file), `${where} 的 file`).toBe(true)
        expect(isFilled(image.alt), `${where} 的 alt`).toBe(true)
        if ('caption' in image) expect(isFilled(image.caption), `${where} 的 caption`).toBe(true)
      }
    }
  })

  it('cover（選填）為 { file, alt }', () => {
    for (const p of projects) {
      if (!('cover' in p)) continue
      expect(Object.keys(p.cover).sort(), `${p.id} 的 cover`).toEqual(['alt', 'file'])
    }
  })

  it('flow（選填）只在第 3 章 architecture，為非空字串陣列', () => {
    for (const p of projects) {
      for (const c of p.chapters) {
        if (!('flow' in c)) continue
        expect(c.key, `${p.id} 的 flow 所在章`).toBe('architecture')
        expect(Array.isArray(c.flow) && c.flow.length > 0, `${p.id} 的 flow`).toBe(true)
        for (const step of c.flow) expect(isFilled(step), `${p.id} 的 flow 項目`).toBe(true)
      }
    }
  })

  it('涵蓋各種情況：tickbrick 四章且第 3 章有 flow、copywriting 只有 2 章、至少一個作品沒有任何圖片', () => {
    const byId = Object.fromEntries(projects.map((p) => [p.id, p]))
    expect(byId.tickbrick.chapters.map((c) => c.key)).toEqual(CHAPTER_KEYS)
    expect(byId.tickbrick.chapters[2].flow).toEqual(['需求', '邊界', '流程'])
    expect(byId.copywriting.chapters).toHaveLength(2)
    const hasNoImage = (p) => !p.cover && p.chapters.every((c) => !c.images?.length)
    expect(projects.some(hasNoImage)).toBe(true)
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
