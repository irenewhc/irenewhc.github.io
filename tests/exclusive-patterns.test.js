// 專屬寫法檢查：某些寫法只能出現在指定的共用程式檔案，其他檔案出現即失敗。
// 預設為純文字比對，註解中出現也算；單列可加 wholeWord: true 改為完整單字比對
// （寫法後面緊接英文字母、數字或底線時不算，例如 scrollTo 不會誤擋 scrollTop），
// 或加 wordStart: true 要求單字開頭（寫法前面緊接英文字母、數字、底線或 - 時不算，
// 例如 scroll-behavior 不會誤擋 overscroll-behavior）；兩者可並存。掃描 src/ 下所有 .js、.vue、.scss（*.test.js 除外）。
// 之後的共用工作單，往下方 EXCLUSIVE_PATTERNS 清單新增列。
import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))

// 清單：寫法 → 允許出現的檔案 → 應改用什麼（wholeWord、wordStart 選填，預設純文字比對）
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
    pattern: 'strokeDashoffset:',
    allowed: [],
    useInstead: 'HighlighterBrush 的 apply()（GSAP 直接動畫會加 px 並四捨五入成整數，筆刷前半看不到、過半突然出現）',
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
  {
    pattern: 'ScrollToPlugin',
    allowed: ['src/composables/useMotion.js'],
    useInstead: '外掛已註冊，透過 smoothScroll 使用',
  },
  {
    pattern: 'scrollTo',
    wholeWord: true,
    allowed: ['src/composables/smoothScroll.js'],
    useInstead: 'smoothScroll（含 window.scrollTo、元素的 scrollTo、GSAP 的 scrollTo）',
  },
  {
    pattern: 'scrollIntoView',
    allowed: [],
    useInstead: 'smoothScroll',
  },
  {
    pattern: 'scroll-behavior',
    wordStart: true,
    allowed: [],
    useInstead: 'smoothScroll',
  },
  {
    pattern: '--color-page-grid',
    allowed: ['src/styles/_grid-paper.scss', 'src/styles/_tokens.scss'],
    useInstead: '.grid-paper',
  },
  {
    pattern: 'overflow-x: clip',
    allowed: ['src/components/SectionShell.vue', 'src/pages/DevBrushPage.vue'],
    useInstead: 'SectionShell（已裁切左右；DevBrushPage 為 02 的開發用測試頁，不屬於正式網站）',
  },
  {
    pattern: 'rotate:',
    allowed: ['src/components/SectionEyebrow.vue'],
    useInstead: '禁用 CSS；GSAP 程式一律用同義的 rotation:',
  },
  {
    pattern: 'translate:',
    allowed: ['src/components/SectionEyebrow.vue'],
    useInstead: '禁用 CSS',
  },
  {
    pattern: 'M12 4v15',
    allowed: ['src/components/ScrollCue.vue'],
    useInstead: 'ScrollCue（↓ 只代表往下捲）',
  },
  {
    pattern: '--scroll-cue-ring-hover',
    allowed: ['src/components/ScrollCue.vue', 'src/styles/_tokens.scss', 'src/pages/DevScrollCuePage.vue'],
    useInstead: 'ScrollCue（DevScrollCuePage 為測試頁的粗細切換）',
  },
  {
    pattern: '--scroll-cue-shift',
    allowed: ['src/components/ScrollCue.vue', 'src/styles/_tokens.scss'],
    useInstead: 'ScrollCue',
  },
  {
    pattern: 'replaceState',
    allowed: [],
    useInstead: 'router.replace（07 已處理首頁網址 #段落）',
  },
  {
    pattern: 'pushState',
    allowed: [],
    useInstead: 'router.push',
  },
  {
    pattern: '--active-section-line',
    allowed: ['src/composables/useActiveSection.js', 'src/styles/_tokens.scss', 'src/pages/DevActiveSectionPage.vue'],
    useInstead: '讀 store 的 current（useActiveSectionStore）',
  },
  {
    pattern: 'setActiveSectionState',
    allowed: ['src/composables/useActiveSection.js', 'src/stores/activeSection.js'],
    useInstead: '只讀 store（useActiveSectionStore）；寫入只由段落偵測負責',
  },
  {
    pattern: 'showModal',
    allowed: ['src/components/AppDialog.vue'],
    useInstead: 'AppDialog',
  },
  {
    pattern: '<dialog',
    allowed: ['src/components/AppDialog.vue'],
    useInstead: 'AppDialog',
  },
  {
    pattern: 'style.overflow',
    allowed: ['src/components/AppDialog.vue'],
    useInstead: 'AppDialog 的 lockTarget（鎖捲動）',
  },
  {
    pattern: 'scrollbar-gutter',
    allowed: ['src/styles/_reset.scss'],
    useInstead: '已在 html 設定',
  },
  {
    pattern: 'role="dialog"',
    allowed: [],
    useInstead: 'AppDialog（原生對話框）',
  },
  {
    pattern: 'aria-modal',
    allowed: [],
    useInstead: 'AppDialog（原生對話框）',
  },
]

// 建立單列的比對函式：wholeWord 時要求寫法後面不是英文字母、數字或底線；
// wordStart 時要求寫法前面不是英文字母、數字、底線或 -；兩者都沒有時純文字比對
function matcherOf({ pattern, wholeWord, wordStart }) {
  if (!wholeWord && !wordStart) return (line) => line.includes(pattern)
  const escaped = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const regex = new RegExp(`${wordStart ? '(?<![A-Za-z0-9_-])' : ''}${escaped}${wholeWord ? '(?![A-Za-z0-9_])' : ''}`)
  return (line) => regex.test(line)
}

// 遞迴列出資料夾內的 .js、.vue、.scss 檔（不含 *.test.js），回傳相對於專案根目錄的路徑（以 / 分隔）
function sourceFiles(dir) {
  const abs = join(root, dir)
  if (!existsSync(abs)) return []
  return readdirSync(abs, { withFileTypes: true }).flatMap((e) => {
    const p = `${dir}/${e.name}`
    if (e.isDirectory()) return sourceFiles(p)
    return /\.(vue|js|scss)$/.test(e.name) && !e.name.endsWith('.test.js') ? [p] : []
  })
}

describe('專屬寫法只能出現在指定的共用程式', () => {
  const files = sourceFiles('src')

  for (const entry of EXCLUSIVE_PATTERNS) {
    const { pattern, allowed, useInstead } = entry
    const matches = matcherOf(entry)
    it(`「${pattern}」只能出現在 ${allowed.join('、')}`, () => {
      const violations = []
      for (const file of files) {
        if (allowed.includes(file)) continue
        readFileSync(join(root, file), 'utf-8')
          .split('\n')
          .forEach((line, i) => {
            if (matches(line)) {
              violations.push(`寫法「${pattern}」出現在 ${file}:${i + 1}，應改用：${useInstead}`)
            }
          })
      }
      expect(violations, violations.join('\n')).toEqual([])
    })
  }
})
