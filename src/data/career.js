// 職涯資料：桌機（hover 亮技能）與手機（展開在節點下）共用。欄位說明見 專案規格書.md 第 3.2 節。
// 內容為使用者提供的正式版（工作單 21，2026-12-21）。最新的節點放在最前面（提供的檔案是由舊到新，已反過來）。
//
// career：職涯節點。skills 寫技能名稱，以名稱對應 skillGroups 裡的技能。
// skillGroups：技能三欄（WHY、WHAT、HOW，順序固定），給桌機三欄技能區與手機技能總表。
//   欄位：key（欄標籤）、en（英文名）、title（標題）、description（一句說明）、skills（技能名稱，順序照 Figma）。
//   規則：每個技能只屬於一欄；節點的每個技能都必須剛好出現在一欄（tests/career.test.js 檢查）。
// 只放資料，不放函式。
export const career = [
  { period: '2026/03–NOW', title: 'QA 工程師', note: '', skills: ['釐清邏輯盲點', '系統測試與驗證'] },
  { period: '2025/09–2026/01', title: '前端培訓', note: '', skills: ['需求訪談與收斂', '流程梳理與優化', '多方對齊', 'MVP 定義', 'Sitemap / Flow Chart', 'Use Case / 規格制定', 'Wireframe / Mockup', 'Design System', '前端實作', 'RWD / 互動與體驗實作', '系統測試與驗證'] },
  { period: '2023/11–2025/08', title: '專案管理', note: '電商與 ESG', skills: ['需求轉譯', '流程梳理與優化', '多方對齊', 'SOP 建置', '資訊視覺化', '電商營運實務', '後台與系統操作'] },
  { period: '2022/07–2023/09', title: '專案副理', note: '活動', skills: ['需求訪談與收斂', '流程梳理與優化', '多方對齊', 'SOP 建置'] },
  { period: '2015/11–2022/05', title: '專案副理', note: '設計與品牌', skills: ['需求訪談與收斂', '釐清邏輯盲點', '需求轉譯', '流程梳理與優化', '多方對齊', 'SOP 建置', '後台與系統操作', '內容企劃與文案撰寫'] },
]

export const skillGroups = [
  {
    key: 'WHY',
    en: 'DEFINE',
    title: '提問定錨',
    description: '執行之前，先找到真正的問題',
    skills: [
      '需求訪談與收斂',
      '釐清邏輯盲點',
      '需求轉譯',
      '流程梳理與優化',
      '多方對齊',
      'MVP 定義',
    ],
  },
  {
    key: 'WHAT',
    en: 'STRUCTURE',
    title: '系統拆解',
    description: '將需求轉化為可執行的藍圖',
    skills: [
      'Sitemap / Flow Chart',
      'Use Case / 規格制定',
      'SOP 建置',
      '資訊視覺化',
      'Wireframe / Mockup',
      'Design System',
    ],
  },
  {
    key: 'HOW',
    en: 'BUILD',
    title: '實作秩序',
    description: '結合營運實務與前端實作，落地順暢的使用者體驗',
    skills: [
      '電商營運實務',
      '後台與系統操作',
      '內容企劃與文案撰寫',
      '前端實作',
      'RWD / 互動與體驗實作',
      '系統測試與驗證',
    ],
  },
]
