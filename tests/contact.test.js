// 聯絡資料 contact.js 的測試：Email 與 GitHub 欄位的格式。
// 只做資料檢查（不載入 Vue 元件、不需要瀏覽器）；畫面行為由瀏覽器手動驗收。
import { describe, it, expect } from 'vitest'
import { contact } from '../src/data/contact.js'

describe('contact 資料', () => {
  it('email 為非空字串且剛好含一個「@」', () => {
    expect(typeof contact.email).toBe('string')
    expect(contact.email.length).toBeGreaterThan(0)
    expect(contact.email.split('@').length - 1).toBe(1)
  })

  it('github.url 以 https://github.com/ 開頭，label 等於網址去掉 https://', () => {
    expect(contact.github.url.startsWith('https://github.com/')).toBe(true)
    expect(contact.github.label).toBe(contact.github.url.replace('https://', ''))
  })
})
