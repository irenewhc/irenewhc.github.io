// 職涯資料：桌機（hover 亮技能）與手機（展開在節點下）共用。欄位說明見 專案規格書.md 第 3.2 節。
// 目前內容為示意，正式內容待補（見 待辦清單.md）。最新的節點放在最前面。
//
// career：職涯節點。skills 寫技能名稱，以名稱對應 skillGroups 裡的技能。
// skillGroups：技能三欄（WHY、WHAT、HOW，順序固定），給桌機三欄技能區與手機技能總表。
//   欄位：key（欄標籤）、en（英文名）、title（標題）、description（一句說明）、skills（技能名稱，順序照 Figma）。
//   規則：每個技能只屬於一欄；節點的每個技能都必須剛好出現在一欄（tests/career.test.js 檢查）。
// 只放資料，不放函式。
export const career = [
  { period: '20XX — NOW', title: '前端工程師', note: 'Formosoul ・ AfterFLOW', skills: ['Vue 3', 'Pinia', 'SCSS', 'GSAP', '資訊架構', 'Design System'] },
  { period: '20XX — 20XX', title: '前端轉職', note: '課程 ・ 自學 ・ 實作', skills: ['JavaScript', 'Vue 3', 'Figma', 'Wireframe', 'Git'] },
  { period: '20XX — 20XX', title: '大型活動統籌', note: '跨部門 ・ 千人級活動', skills: ['跨部門統籌', '風險預判', '利害關係人溝通', '使用者流程'] },
  { period: '20XX — 20XX', title: '活動專案經理', note: '', skills: ['專案規劃', '風險預判', '利害關係人溝通'] },
  { period: '20XX — 20XX', title: '活動企劃', note: '', skills: ['需求訪談', '專案規劃'] },
]

export const skillGroups = [
  {
    key: 'WHY',
    en: 'DEFINE',
    title: '提問定錨',
    description: '在動手之前，先找到真正的問題。',
    skills: ['需求訪談', '利害關係人溝通', '專案規劃', '風險預判', '跨部門統籌'],
  },
  {
    key: 'WHAT',
    en: 'STRUCTURE',
    title: '系統拆解',
    description: '把模糊的需求，收斂成可執行的藍圖。',
    skills: ['資訊架構', '使用者流程', 'Wireframe', 'Figma', 'Design System'],
  },
  {
    key: 'HOW',
    en: 'BUILD',
    title: '實作秩序',
    description: '讓使用者不需說明書，就能順暢走完。',
    skills: ['Vue 3', 'Pinia', 'JavaScript', 'SCSS', 'GSAP', 'Git'],
  },
]
