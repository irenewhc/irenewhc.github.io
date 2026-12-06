// public/ 檔案檢查：paths.js 寫到的檔案都要存在，以及 publicUrl 的組法。
import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { publicFiles, publicUrl } from '../src/utils/paths.js'

const root = fileURLToPath(new URL('..', import.meta.url))

describe('paths.js 寫到的 public/ 檔案都存在', () => {
  it('publicFiles 的每個檔案都在 public/', () => {
    const missing = publicFiles.filter((f) => !existsSync(join(root, 'public', f))).map((f) => `public/${f} 不存在`)
    expect(missing, missing.join('\n')).toEqual([])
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
