// 標題檢查：全站只有一個 <h1>，且在 Hero 段（src/sections/HeroSection.vue）。
// 掃描 src/sections/ 所有 .vue 與 src/pages/HomePage.vue（開發用測試頁不計）。
import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))

// 列出 src/sections/ 內的 .vue 檔，加上首頁，回傳相對於專案根目錄的路徑
function targetFiles() {
  const dir = join(root, 'src/sections')
  const sections = existsSync(dir)
    ? readdirSync(dir).filter((name) => name.endsWith('.vue')).map((name) => `src/sections/${name}`)
    : []
  return [...sections, 'src/pages/HomePage.vue']
}

// 計算檔案內 <h1 開頭標籤的數量
function countH1(file) {
  return (readFileSync(join(root, file), 'utf-8').match(/<h1[\s>]/g) || []).length
}

describe('首頁只有一個 h1', () => {
  const files = targetFiles()

  it('合計剛好一個 <h1', () => {
    const total = files.reduce((sum, file) => sum + countH1(file), 0)
    expect(total).toBe(1)
  })

  it('這個 <h1 在 src/sections/HeroSection.vue', () => {
    const owners = files.filter((file) => countH1(file) > 0)
    expect(owners).toEqual(['src/sections/HeroSection.vue'])
  })
})
