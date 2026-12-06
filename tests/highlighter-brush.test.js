// HighlighterBrush 的測試：只做純讀檔比對（不載入 Vue 元件、不需要瀏覽器）。
// 涵蓋：圖形檔齊全、元件的 shape 清單與圖形檔一一對應、index.html 的 has-js、開發用路由包在 DEV 判斷內。
// 筆刷動作與畫面行為由瀏覽器手動驗收（/dev/brush/）。
import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const read = (file) => readFileSync(join(root, file), 'utf-8')

const SHAPES = ['slash', 'slash-contact', 'about', 'career', 'project']
const component = read('src/components/HighlighterBrush.vue')

describe('筆刷圖形檔', () => {
  it('src/assets/brush/ 有五個圖形檔', () => {
    const files = readdirSync(join(root, 'src/assets/brush')).filter((f) => f.endsWith('.svg'))
    expect(files.sort()).toEqual(SHAPES.map((s) => `brush-${s}.svg`).sort())
  })

  it('元件的 shape 清單與五個檔名一一對應', () => {
    const list = /const SHAPE_NAMES = \[([^\]]*)\]/.exec(component)
    expect(list, '找不到 SHAPE_NAMES').not.toBeNull()
    const names = [...list[1].matchAll(/'([^']+)'/g)].map((m) => m[1])
    expect(names.sort()).toEqual([...SHAPES].sort())

    const imported = [...component.matchAll(/@\/assets\/brush\/brush-([a-z-]+)\.svg/g)].map((m) => m[1])
    expect(imported.sort()).toEqual([...SHAPES].sort())
  })
})

describe('index.html 的 has-js', () => {
  const html = read('index.html')
  const line = "<script>document.documentElement.classList.add('has-js')</script>"

  it('含 has-js 那一行', () => {
    expect(html).toContain(line)
  })

  it('位於第一個 stylesheet 之前', () => {
    const stylesheet = html.search(/<link[^>]*rel="stylesheet"/)
    expect(stylesheet).toBeGreaterThan(-1)
    expect(html.indexOf(line)).toBeLessThan(stylesheet)
  })
})

describe('開發用路由', () => {
  const routes = read('src/router/routes.js')

  it('/dev/brush/ 路由包在 import.meta.env.DEV 判斷內', () => {
    const dev = routes.indexOf('import.meta.env.DEV')
    const route = routes.indexOf("'/dev/brush/'")
    expect(dev).toBeGreaterThan(-1)
    expect(route).toBeGreaterThan(dev)
    // 判斷與開發路由之間不可有其他路由物件結束（即開發路由在判斷的陣列內）
    expect(routes.slice(dev, route)).not.toContain('},')
  })

  it('開發頁以動態 import 載入', () => {
    expect(routes).toContain("() => import('@/pages/DevBrushPage.vue')")
  })
})
