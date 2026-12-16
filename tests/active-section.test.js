// resolveSectionState、resolveStartTarget、resolveSavedPosition 的測試：段落偵測的三條規則（目前段落、導覽列是否在深色段上、是否已離開頁首）。
// 基準：桌機畫面高 900、各段 900px（頂端 0／900／1800／2700／3600 減捲動量）、navBottom 80、lineRatio 0.35（315）。
// 0.35 只是測試用的值（純函式不讀 Token）；實際比例由 Token --active-section-line 決定，目前為 0.25。
import { describe, it, expect } from 'vitest'
import { resolveSectionState, resolveStartTarget, resolveSavedPosition } from '../src/utils/activeSection.js'

const IDS = ['hero', 'about', 'projects', 'career', 'contact']

// 依各段頂端組出段落陣列；contact 為深色段
function build(tops) {
  return IDS.map((id, i) => ({ id, top: tops[i], theme: id === 'contact' ? 'dark' : undefined }))
}

// 各段 900px、捲動 scrollY 時的各段頂端
function evenTops(scrollY) {
  return [0, 900, 1800, 2700, 3600].map((t) => t - scrollY)
}

// 以桌機基準值呼叫，可覆寫任一參數
function resolve(overrides = {}) {
  return resolveSectionState({
    sections: build(evenTops(0)),
    viewportHeight: 900,
    lineRatio: 0.35,
    navBottom: 80,
    markerTop: 112,
    scrollY: 0,
    ...overrides,
  })
}

describe('resolveSectionState', () => {
  it('頁首（捲動 0、標記 112）：hero、不深色、未離開頁首', () => {
    expect(resolve()).toEqual({ current: 'hero', isDark: false, isScrolled: false })
  })

  it('捲動 40、標記 72：已離開頁首', () => {
    expect(resolve({ sections: build(evenTops(40)), markerTop: 72, scrollY: 40 }).isScrolled).toBe(true)
  })

  it('標記剛好壓線（80）算已離開頁首；81 還沒', () => {
    expect(resolve({ markerTop: 80 }).isScrolled).toBe(true)
    expect(resolve({ markerTop: 81 }).isScrolled).toBe(false)
  })

  it('About 頂端 316 仍是 hero；頂端 315（壓線）是 about', () => {
    expect(resolve({ sections: build([-584, 316, 1216, 2116, 3016]) }).current).toBe('hero')
    expect(resolve({ sections: build([-585, 315, 1215, 2115, 3015]) }).current).toBe('about')
  })

  it('矮段落：Career 200px 高時，Career、Contact 依序切換，不被跳過', () => {
    // 各段頂端：hero 0、about 900、projects 1800、career 2700、contact 2900（Career 只有 200px）
    const at = (scrollY) => build([0, 900, 1800, 2700, 2900].map((t) => t - scrollY))
    expect(resolve({ sections: at(2300) }).current).toBe('projects') // career 頂端 400（線下方）
    expect(resolve({ sections: at(2385) }).current).toBe('career') // career 頂端 315，contact 515
    expect(resolve({ sections: at(2585) }).current).toBe('contact') // contact 頂端 315
  })

  it('捲到底（Contact 頂端 0）：contact', () => {
    expect(resolve({ sections: build([-3600, -2700, -1800, -900, 0]), scrollY: 3600 }).current).toBe('contact')
  })

  it('Contact 頂端 300：current 是 contact、導覽列還不是深色；頂端 80（壓線）變深色', () => {
    const a = resolve({ sections: build([-3300, -2400, -1500, -600, 300]) })
    expect(a.current).toBe('contact')
    expect(a.isDark).toBe(false)
    const b = resolve({ sections: build([-3520, -2620, -1720, -820, 80]) })
    expect(b.isDark).toBe(true)
    const c = resolve({ sections: build([-3519, -2619, -1719, -819, 81]) })
    expect(c.isDark).toBe(false)
  })

  it('回彈（捲動 −20，Hero 頂端 20）：hero、不深色、未離開頁首', () => {
    expect(resolve({ sections: build(evenTops(-20)), markerTop: 132, scrollY: -20 })).toEqual({
      current: 'hero',
      isDark: false,
      isScrolled: false,
    })
  })

  it('找不到標記（markerTop 為 null）：改用捲動量 > 0', () => {
    expect(resolve({ markerTop: null, scrollY: 0 }).isScrolled).toBe(false)
    expect(resolve({ markerTop: null, scrollY: 1 }).isScrolled).toBe(true)
    expect(resolve({ markerTop: null, scrollY: -5 }).isScrolled).toBe(false)
  })

  it('手機（高 812、navBottom 56）：線約 284.2，前後各一點', () => {
    const base = { viewportHeight: 812, navBottom: 56 }
    expect(resolve({ ...base, sections: build([-516, 284.3, 1184.3, 2084.3, 2984.3]) }).current).toBe('hero')
    expect(resolve({ ...base, sections: build([-516, 284, 1184, 2084, 2984]) }).current).toBe('about')
  })

  it('缺段落（陣列少 Projects）時仍依其他段判斷', () => {
    const sections = build(evenTops(2400)).filter((s) => s.id !== 'projects') // career 300、contact 1200
    expect(resolve({ sections }).current).toBe('career')
  })

  it('空陣列：hero、不深色', () => {
    const r = resolve({ sections: [] })
    expect(r.current).toBe('hero')
    expect(r.isDark).toBe(false)
  })
})

describe('resolveStartTarget', () => {
  it('帶或不帶 # 都回傳段落 id', () => {
    expect(resolveStartTarget('#career', IDS)).toBe('career')
    expect(resolveStartTarget('career', IDS)).toBe('career')
  })

  it('hero、空字串、不存在的段落、不是段落的 hash 回傳空字串', () => {
    expect(resolveStartTarget('#hero', IDS)).toBe('')
    expect(resolveStartTarget('', IDS)).toBe('')
    expect(resolveStartTarget('#nope', IDS)).toBe('')
    expect(resolveStartTarget('#about-q2', IDS)).toBe('')
  })
})

describe('resolveSavedPosition', () => {
  const saved = { hash: '#career', y: 3200, width: 1440 }
  const now = { hash: '#career', width: 1440, navigationType: 'reload' }

  it('重新整理、上一頁且 hash、寬度相同：回傳記下的 y', () => {
    expect(resolveSavedPosition(saved, now)).toBe(3200)
    expect(resolveSavedPosition(saved, { ...now, navigationType: 'back_forward' })).toBe(3200)
  })

  it('y 為 0 要回傳 0', () => {
    expect(resolveSavedPosition({ ...saved, y: 0 }, now)).toBe(0)
  })

  it('新開（navigate）、沒有記錄、hash 不同、寬度不同、y 不是有限數字：回傳 null', () => {
    expect(resolveSavedPosition(saved, { ...now, navigationType: 'navigate' })).toBeNull()
    expect(resolveSavedPosition(null, now)).toBeNull()
    expect(resolveSavedPosition(saved, { ...now, hash: '#about' })).toBeNull()
    expect(resolveSavedPosition(saved, { ...now, width: 375 })).toBeNull()
    expect(resolveSavedPosition({ ...saved, y: NaN }, now)).toBeNull()
    expect(resolveSavedPosition({ ...saved, y: '3200' }, now)).toBeNull()
  })
})
