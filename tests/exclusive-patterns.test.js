// 專屬寫法檢查：某些寫法只能出現在指定的共用程式檔案，其他檔案出現即失敗。
// 純文字比對，註解中出現也算；掃描 src/ 下所有 .js、.vue（*.test.js 除外）。
// 之後的共用工作單，往下方 EXCLUSIVE_PATTERNS 清單新增列。
import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))

// 清單：寫法 → 允許出現的檔案 → 應改用什麼
const EXCLUSIVE_PATTERNS = [
  {
    pattern: 'matchMedia',
    allowed: ['src/composables/useMotion.js'],
    useInstead: 'useMotion（持續監聽）或 isMatched（當下問一次）',
  },
  {
    pattern: 'registerPlugin',
    allowed: ['src/composables/useMotion.js'],
    useInstead: '透過 useMotion 使用，外掛已註冊',
  },
  {
    pattern: 'CustomEase',
    allowed: ['src/composables/useMotion.js'],
    useInstead: 'ease(name)',
  },
  {
    pattern: 'stroke-dashoffset',
    allowed: ['src/components/HighlighterBrush.vue'],
    useInstead: 'HighlighterBrush 的 draw／show／hide／setProgress',
  },
  {
    pattern: 'strokeDashoffset',
    allowed: ['src/components/HighlighterBrush.vue'],
    useInstead: 'HighlighterBrush 的 draw／show／hide／setProgress',
  },
  {
    pattern: 'BASE_URL',
    allowed: ['src/utils/paths.js', 'src/main.js'],
    useInstead: 'publicUrl()（src/main.js 的 Router base 為 Vite 標準寫法，例外）',
  },
  {
    pattern: 'cv.pdf',
    allowed: ['src/utils/paths.js'],
    useInstead: 'resume.url',
  },
  {
    pattern: 'IreneCheng_CV',
    allowed: ['src/utils/paths.js'],
    useInstead: 'resume.downloadName',
  },
  {
    pattern: 'documentElement.classList',
    allowed: [],
    useInstead: 'index.html 已加上 has-js，src/ 內不需要再寫',
  },
]

// 遞迴列出資料夾內的 .js、.vue 檔（不含 *.test.js），回傳相對於專案根目錄的路徑（以 / 分隔）
function sourceFiles(dir) {
  const abs = join(root, dir)
  if (!existsSync(abs)) return []
  return readdirSync(abs, { withFileTypes: true }).flatMap((e) => {
    const p = `${dir}/${e.name}`
    if (e.isDirectory()) return sourceFiles(p)
    return /\.(vue|js)$/.test(e.name) && !e.name.endsWith('.test.js') ? [p] : []
  })
}

describe('專屬寫法只能出現在指定的共用程式', () => {
  const files = sourceFiles('src')

  for (const { pattern, allowed, useInstead } of EXCLUSIVE_PATTERNS) {
    it(`「${pattern}」只能出現在 ${allowed.join('、')}`, () => {
      const violations = []
      for (const file of files) {
        if (allowed.includes(file)) continue
        readFileSync(join(root, file), 'utf-8')
          .split('\n')
          .forEach((line, i) => {
            if (line.includes(pattern)) {
              violations.push(`寫法「${pattern}」出現在 ${file}:${i + 1}，應改用：${useInstead}`)
            }
          })
      }
      expect(violations, violations.join('\n')).toEqual([])
    })
  }
})
