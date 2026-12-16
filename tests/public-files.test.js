// public/ 檔案檢查：paths.js 寫到的檔案（履歷、作品資料裡的圖片）都要存在，以及 publicUrl、projectImage 的組法。
import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { collectProjectFiles, projectImage, publicFiles, publicUrl } from '../src/utils/paths.js'

const root = fileURLToPath(new URL('..', import.meta.url))

describe('paths.js 寫到的 public/ 檔案都存在', () => {
  it('publicFiles 的每個檔案都在 public/', () => {
    const missing = publicFiles.filter((f) => !existsSync(join(root, 'public', f))).map((f) => `public/${f} 不存在`)
    expect(missing, missing.join('\n')).toEqual([])
  })
})

describe('作品圖片（工作單 15）', () => {
  // 假資料：一個有封面與章節圖（含重複檔名）、一個沒有圖片、一個沒有 chapters 欄位
  const fake = [
    {
      id: 'demo',
      cover: { file: 'cover.webp', alt: '封面' },
      chapters: [
        { key: 'question', text: ['a'], images: [{ file: 'q1.webp', alt: '圖一' }] },
        { key: 'outcome', text: ['b'], images: [{ file: 'o1.webp', alt: '圖二' }, { file: 'q1.webp', alt: '重複' }] },
      ],
    },
    { id: 'plain', chapters: [{ key: 'question', text: ['c'] }] },
    { id: 'bare' },
  ]

  it('projectImage 組出 /projects/代號/檔名', () => {
    expect(projectImage('tickbrick', 'cover.webp')).toBe('/projects/tickbrick/cover.webp')
  })

  it('collectProjectFiles 收集封面與各章圖片，依資料順序、不重複，沒有圖片的作品不貢獻', () => {
    expect(collectProjectFiles(fake)).toEqual([
      'projects/demo/cover.webp',
      'projects/demo/q1.webp',
      'projects/demo/o1.webp',
    ])
  })

  it('缺檔時能指出檔名：以收集結果檢查存在，列出缺少的 public/ 路徑', () => {
    const exists = (file) => file === 'projects/demo/cover.webp'
    const missing = collectProjectFiles(fake).filter((f) => !exists(f)).map((f) => `public/${f} 不存在`)
    expect(missing).toEqual(['public/projects/demo/q1.webp 不存在', 'public/projects/demo/o1.webp 不存在'])
  })

  it('publicFiles 包含履歷與作品資料裡寫到的所有圖片', () => {
    expect(publicFiles[0]).toBe('cv.pdf')
    expect(publicFiles).toEqual(['cv.pdf', ...collectProjectFiles()])
  })
})

describe('publicUrl', () => {
  it('base 為 / 時 publicUrl(\'cv.pdf\') 回傳 /cv.pdf', () => {
    expect(publicUrl('cv.pdf')).toBe('/cv.pdf')
  })
  it('檔名開頭有 / 時不會出現雙斜線', () => {
    expect(publicUrl('/cv.pdf')).toBe('/cv.pdf')
  })
})
