// Contact 段落的聯絡資料（工作單 11）。
// 共用者：ContactSection（Email 複製與寄信連結、GitHub 連結）。
// 欄位：
//   email   聯絡信箱（寄信連結與複製的內容）
//   github  { label: 畫面顯示的文字, url: 連結網址 }；label 等於 url 去掉 'https://'
// 只放資料，不放函式。履歷不放這裡，一律從 src/utils/paths.js 的 resume 取得。

export const contact = {
  email: 'wh410601@gmail.com',
  github: { label: 'github.com/irenewhc', url: 'https://github.com/irenewhc' },
}
