// 文件同步檢查（程式檢查部分）：確認文件與程式的結構性對應沒有漏寫。
// 檢查項目與分工見 CLAUDE.md〈驗證〉；需要讀懂內容才能判斷的項目由驗收 Agent 以 AI 判讀，不在本檔。
import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const read = (p) => readFileSync(join(root, p), 'utf-8')

// 取出 Markdown 中以「## 標題開頭」的整個章節（到下一個 ## 為止）
function section(md, heading) {
  const start = md.indexOf(heading)
  if (start === -1) throw new Error(`找不到章節：${heading}`)
  const next = md.indexOf('\n## ', start + heading.length)
  return md.slice(start, next === -1 ? undefined : next)
}

// 取出 Markdown 表格的資料列（跳過表頭與分隔列），每列回傳去頭尾空白的儲存格陣列
function tableRows(text) {
  const lines = text.split('\n').filter((l) => l.trim().startsWith('|'))
  return lines.slice(2).map((l) => l.trim().slice(1, -1).split('|').map((c) => c.trim()))
}

// 遞迴列出資料夾內的 .vue 與 .js 檔（不含測試檔），回傳相對於專案根目錄的路徑
function sourceFiles(dir) {
  const abs = join(root, dir)
  if (!existsSync(abs)) return []
  return readdirSync(abs, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name)
    if (e.isDirectory()) return sourceFiles(p)
    return /\.(vue|js)$/.test(e.name) && !e.name.endsWith('.test.js') ? [p] : []
  })
}

describe('① 盤點表與實際檔案一致', () => {
  const rows = tableRows(section(read('專案規格書.md'), '## 7.'))
  const listed = rows.map((r) => (r[3] ?? '').replace(/`/g, ''))
  const actual = [
    'src/App.vue',
    ...['pages', 'sections', 'components', 'composables', 'stores', 'utils'].flatMap((d) => sourceFiles(`src/${d}`)),
  ].map((p) => relative('.', p).split('\\').join('/'))

  it('每個元件、composable、store 都列在盤點表', () => {
    expect(actual.filter((f) => !listed.includes(f))).toEqual([])
  })
  it('盤點表列出的檔案都存在', () => {
    expect(listed.filter((f) => !existsSync(join(root, f)))).toEqual([])
  })
})

describe('② Token 與 DESIGN.md 一致', () => {
  const tokens = new Set([...read('src/styles/_tokens.scss').matchAll(/^\s*(--[a-z0-9-]+)\s*:/gm)].map((m) => m[1]))
  const documented = new Set([...read('DESIGN.md').matchAll(/`(--[a-z0-9-]+)`/g)].map((m) => m[1]))

  it('_tokens.scss 的每個變數都寫在 DESIGN.md', () => {
    expect([...tokens].filter((t) => !documented.has(t))).toEqual([])
  })
  it('DESIGN.md 寫的變數都存在於 _tokens.scss', () => {
    expect([...documented].filter((t) => !tokens.has(t))).toEqual([])
  })
})

describe('③ 版本紀錄格式', () => {
  const rows = tableRows(section(read('專案規格書.md'), '## 9.'))
  const sheets = existsSync(join(root, '工作單')) ? readdirSync(join(root, '工作單')) : []

  it('至少有一筆紀錄', () => {
    expect(rows.length).toBeGreaterThan(0)
  })
  it.each(rows)('%s：變更欄以類別開頭', (version, _date, change) => {
    expect(change).toMatch(/^【(功能|修正|規範|內容)】\S/)
  })
  it.each(rows)('%s：工作單欄為「—」或存在的工作單編號', (version, _date, _change, sheet) => {
    if (sheet === '—') return
    expect(sheet).toMatch(/^\d{2}$/)
    expect(sheets.some((f) => f.startsWith(`${sheet}-`) && f.endsWith('.md'))).toBe(true)
  })
})

describe('④ 已完成的工作單都有實作回報', () => {
  const dir = join(root, '工作單')
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.md') && !f.startsWith('_')) : []
  const done = files.filter((f) => /^狀態：.*☑️ 已完成/m.test(read(`工作單/${f}`)))

  it.each(done.length ? done : [null])('%s：實作回報三欄都已填寫', (file) => {
    if (file === null) return // 目前沒有已完成的工作單
    const report = section(read(`工作單/${file}`), '## 實作回報')
    for (const label of ['修改了什麼', '驗證結果', '未解決／需主 Agent 確認']) {
      const line = report.split('\n').find((l) => l.includes(`${label}：`)) ?? ''
      expect(line.split(`${label}：`)[1]?.trim(), `${file} 的「${label}」未填寫`).toBeTruthy()
    }
  })
})
