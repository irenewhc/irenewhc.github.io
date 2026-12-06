// 網址工具與履歷設定：全站唯一組出 public/ 檔案網址、記錄履歷檔名與年份的地方。
// 不依賴 Vue 的純函式；與網址開頭相關的地方一律從這裡取得，不在別處寫死 / 或自行組網址開頭。
// 日後若改用 帳號.github.io/repo名稱/，只需改 vite.config.js 的 base 一行。
// 放置原則：要給網站以外的人或程式用的檔案（履歷 PDF、og:image、作品圖片）放 public/，網址由本檔組出；
// 只有網站自己的元件用的檔案放 src/assets/，以 import 取得。

// 組出 public/ 內檔案的網址：網址開頭（base）加檔名；檔名開頭的 / 會先去掉，避免出現雙斜線。
// 例：base 為 / 時 publicUrl('cv.pdf') 回傳 /cv.pdf；base 為 /portfolio/ 時回傳 /portfolio/cv.pdf。
export function publicUrl(file) {
  return import.meta.env.BASE_URL + String(file).replace(/^\/+/, '')
}

const resumeFile = 'cv.pdf'

// 履歷設定（全站唯一來源）：
// file 為 public/ 內的檔名；url 為網址；downloadName 為連結 download 屬性（訪客存檔的名稱）；
// year 為按鈕小字「PDF · 年份」，換新版履歷時一起改。
export const resume = {
  file: resumeFile,
  url: publicUrl(resumeFile),
  downloadName: 'IreneCheng_CV.pdf',
  year: 2026,
}

// 本檔寫到的 public/ 檔案清單，供存在檢查（tests/public-files.test.js）使用；之後有作品圖片時在這裡擴充。
export const publicFiles = [resume.file]
