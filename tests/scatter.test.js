// createScatter（作品卡片散落）的測試：用多組固定亂數、張數 1～12，驗證專案規格書 §5.3 的全部規則。
// 純函式，不需要瀏覽器。
import { describe, it, expect } from 'vitest'
import { createScatter, TILT_RANGES } from '../src/utils/scatter.js'

// 可重現的亂數（mulberry32）：同一個 seed 得到同一串數字
function seeded(seed) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1)
const COUNTS = Array.from({ length: 12 }, (_, i) => i + 1)

// 對每一組（seed、count）執行檢查，錯誤訊息附上組合方便重現
function forEachCase(check) {
  for (const seed of SEEDS) {
    for (const count of COUNTS) {
      check(createScatter(count, seeded(seed)), `seed ${seed}、count ${count}`)
    }
  }
}

// 傾斜角度的級別：0 微、1 中、2 大
function tierOf(tilt) {
  const abs = Math.abs(tilt)
  return TILT_RANGES.findIndex(({ min, max }) => abs >= min && abs <= max)
}

describe('createScatter 基本', () => {
  it('張數與 count 相同，每筆有 level、jitter、tilt', () => {
    forEachCase((result, label) => {
      expect(Array.isArray(result), label).toBe(true)
      result.forEach((item) => {
        expect(Object.keys(item).sort(), label).toEqual(['jitter', 'level', 'tilt'])
      })
    })
    expect(createScatter(6)).toHaveLength(6)
  })

  it('count 為 0 回傳空陣列', () => {
    expect(createScatter(0)).toEqual([])
  })

  it('count 不是非負整數時丟出錯誤', () => {
    expect(() => createScatter(-1)).toThrow()
    expect(() => createScatter(2.5)).toThrow()
    expect(() => createScatter('3')).toThrow()
    expect(() => createScatter(NaN)).toThrow()
  })

  it('同一個亂數得到同一個結果', () => {
    expect(createScatter(8, seeded(7))).toEqual(createScatter(8, seeded(7)))
  })

  it('亂數極端值（0、接近 1）也符合規則', () => {
    for (const value of [0, 0.5, 0.999999]) {
      const result = createScatter(9, () => value)
      expect(result.every((item) => [-1, 0, 1].includes(item.level))).toBe(true)
      expect(result.every((item) => tierOf(item.tilt) !== -1)).toBe(true)
    }
  })
})

describe('level（高度）', () => {
  it('只有 -1、0、1', () => {
    forEachCase((result, label) => {
      result.forEach((item) => expect([-1, 0, 1], label).toContain(item.level))
    })
  })

  it('任何連續三張上／中／下各一', () => {
    forEachCase((result, label) => {
      for (let i = 2; i < result.length; i++) {
        const three = new Set([result[i - 2].level, result[i - 1].level, result[i].level])
        expect(three.size, `${label}，第 ${i - 2}～${i} 張`).toBe(3)
      }
    })
  })

  it('相鄰兩張高度不同', () => {
    forEachCase((result, label) => {
      for (let i = 1; i < result.length; i++) {
        expect(result[i].level, label).not.toBe(result[i - 1].level)
      }
    })
  })
})

describe('jitter（高度微調）', () => {
  it('在 -1 到 1 之間', () => {
    forEachCase((result, label) => {
      result.forEach((item) => {
        expect(item.jitter, label).toBeGreaterThanOrEqual(-1)
        expect(item.jitter, label).toBeLessThanOrEqual(1)
      })
    })
  })
})

describe('tilt（傾斜）', () => {
  it('絕對值落在微、中、大三級之一', () => {
    forEachCase((result, label) => {
      result.forEach((item) => expect(tierOf(item.tilt), `${label}，tilt ${item.tilt}`).not.toBe(-1))
    })
  })

  it('任何連續三張各一級', () => {
    forEachCase((result, label) => {
      for (let i = 2; i < result.length; i++) {
        const three = new Set([tierOf(result[i - 2].tilt), tierOf(result[i - 1].tilt), tierOf(result[i].tilt)])
        expect(three.size, `${label}，第 ${i - 2}～${i} 張`).toBe(3)
      }
    })
  })

  it('相鄰兩張同向時，只允許「微＋大」，其餘反向', () => {
    forEachCase((result, label) => {
      for (let i = 1; i < result.length; i++) {
        const a = result[i - 1].tilt
        const b = result[i].tilt
        if (Math.sign(a) !== Math.sign(b)) continue
        const pair = [tierOf(a), tierOf(b)].sort().join()
        expect(pair, `${label}，第 ${i - 1}、${i} 張同向`).toBe('0,2')
      }
    })
  })

  it('連續三張不可全部同向', () => {
    forEachCase((result, label) => {
      for (let i = 2; i < result.length; i++) {
        const signs = [result[i - 2].tilt, result[i - 1].tilt, result[i].tilt].map(Math.sign)
        expect(new Set(signs).size, `${label}，第 ${i - 2}～${i} 張`).toBeGreaterThan(1)
      }
    })
  })

  it('正負號兩種方向都會出現（不是永遠同一邊）', () => {
    const all = []
    for (const seed of SEEDS) all.push(...createScatter(6, seeded(seed)))
    expect(all.some((item) => item.tilt > 0)).toBe(true)
    expect(all.some((item) => item.tilt < 0)).toBe(true)
  })

  it('「微＋大」相鄰時，同向與反向兩種情況都會出現', () => {
    let same = 0
    let opposite = 0
    for (const seed of SEEDS) {
      const result = createScatter(12, seeded(seed))
      for (let i = 1; i < result.length; i++) {
        const pair = [tierOf(result[i - 1].tilt), tierOf(result[i].tilt)].sort().join()
        if (pair !== '0,2') continue
        if (Math.sign(result[i - 1].tilt) === Math.sign(result[i].tilt)) same++
        else opposite++
      }
    }
    expect(same).toBeGreaterThan(0)
    expect(opposite).toBeGreaterThan(0)
  })
})
