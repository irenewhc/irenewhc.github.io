// 段落清單：專案規格書 §2.1 的正本資料。
// 共用者：外框 SectionShell（依 id 取得 label、theme）、段落偵測（07）、導覽列（12）、首頁骨架。
// 欄位：
//   id       段落的 id，也是導覽列錨點（#id）
//   name     段落名稱
//   navLabel 導覽列顯示的文字；Hero 不在導覽列，為 null
//   label    給螢幕閱讀器的段落名稱（aria-label）
//   theme    只有深色段寫 'dark'，其他段不寫此欄位
// 陣列順序即頁面順序。只放資料，不放函式。

export const sections = [
  { id: 'hero', name: 'Hero', navLabel: null, label: '首頁開頭' },
  { id: 'about', name: 'About', navLabel: 'About', label: '關於我的思考方式' },
  { id: 'projects', name: 'Projects', navLabel: 'Projects', label: '作品' },
  { id: 'career', name: 'Career & Skills', navLabel: 'Skills', label: '職涯經歷與技能' },
  { id: 'contact', name: 'Contact', navLabel: 'Contact', label: '聯絡方式與履歷', theme: 'dark' },
]
