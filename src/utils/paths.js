// 網址工具與履歷設定：全站唯一組出 public/ 檔案網址、記錄履歷檔名與年份的地方。
// 不依賴 Vue 的純函式；與網址開頭相關的地方一律從這裡取得，不在別處寫死 / 或自行組網址開頭。
// 日後若改用 帳號.github.io/repo名稱/，只需改 vite.config.js 的 base 一行。
// 放置原則：要給網站以外的人或程式用的檔案（履歷 PDF、og:image、作品圖片）放 public/，網址由本檔組出；
// 只有網站自己的元件用的檔案放 src/assets/，以 import 取得。
// 作品圖片（工作單 15）：資料（src/data/projects.js）只寫檔名，放在 public/projects/代號/；
// 網址由 projectImage() 組出，存在檢查用的清單由 collectProjectFiles() 從資料收集（projects.js 不可 import 本檔，
// 因為 vite.config.js 會直接載入它，那時沒有 BASE_URL）。

import { projects } from '../data/projects.js'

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

// 作品圖片的網址：publicUrl('projects/代號/檔名')。例：projectImage('tickbrick', 'cover.webp') → /projects/tickbrick/cover.webp
export function projectImage(id, file) {
  return publicUrl(`projects/${id}/${file}`)
}

// 從作品資料收集所有圖片（封面 cover、各章 images）在 public/ 內的檔案路徑（例如 projects/tickbrick/cover.webp），
// 依資料順序、不重複。list 預設為全站的 projects，測試時可傳入假資料。
export function collectProjectFiles(list = projects) {
  const files = []
  for (const project of list) {
    const names = [project.cover?.file, ...(project.chapters ?? []).flatMap((c) => (c.images ?? []).map((image) => image.file))]
    for (const name of names) {
      if (name && !files.includes(`projects/${project.id}/${name}`)) files.push(`projects/${project.id}/${name}`)
    }
  }
  return files
}

// 本檔寫到的 public/ 檔案清單，供存在檢查（tests/public-files.test.js）使用：履歷與作品資料裡寫到的所有圖片。
export const publicFiles = [resume.file, ...collectProjectFiles()]
