// 作品資料：卡片、作品浮層與 vite-ssg 產生作品網址共用。欄位說明見 專案規格書.md 第 3.1 節。
// 內容為使用者提供的正式版（工作單 21，2026-12-21）：說明（description）取自提供的「導言」，原文的換行接成一段。
// 欄位：
//   id、name、question、description、tags、liveUrl（工作單 14）
//   info      必填，{ role, time }；浮層資訊表的 ROLE、TIME（STACK 列直接用 tags）
//   chapters  必填，至少 1 章，[{ key, title?, text, images?, flow? }]：
//             key 為 question／chaos／architecture／outcome（不重複、照此順序）；title 不寫就用預設中文標題；
//             text 為段落陣列（至少一段）；images 為 [{ file, alt, caption? }]（file 為 .webp 檔名）；
//             flow 為流程小方塊文字（只有第 3 章 architecture 用）。寫幾章顯示幾章。
//   cover     選填，{ file, alt }；浮層左欄封面圖，不寫就不出現
// 圖片：只寫檔名，檔案放 public/projects/代號/，網址由 src/utils/paths.js 的 projectImage() 組出
// （本檔不可 import paths.js：vite.config.js 會直接載入本檔，那時還沒有網址開頭的設定）；寫了圖片但缺檔時，測試會指出檔名。
// 目前每個作品只有封面（cover.webp）；EVENTS、marketing-copy 還沒有封面，章節都沒有圖片。
// question 可含一個 \n，卡片顯示時換行（white-space: pre-line）。
// liveUrl：FORMOSOUL 為 https://tibamef2e.com/tjd103/home（使用者確認，2026-12-21；該站先前測試時連不上）；非網頁作品為 null。
// 陣列順序即長卷順序。只放資料，不放函式。
export const projects = [
  {
    id: 'formosoul',
    name: 'FORMOSOUL',
    question: '怎麼讓神秘感留下來？',
    description: '將台灣文化融入魔法世界觀與遊戲互動。主導 Sitemap、版型及設計系統，在探索體驗跟操作迷路之間取得平衡。',
    tags: ['Vue 3', 'Pinia', 'Design System', 'i18n'],
    liveUrl: 'https://tibamef2e.com/tjd103/home',
    info: { role: '架構 / UI・UX 設計 / 前端開發', time: '2026/01' },
    cover: { file: 'cover.webp', alt: 'Formosoul 魔法與巫術學院網站首頁：深色背景上有 Formosoul 標誌、臺灣輪廓與低多邊形的雲' },
    chapters: [
      {
        key: 'question',
        text: [
          '大家想介紹的台灣文化都不一樣，台灣文化到底要怎麼跟魔法世界觀連結？而且想留住神秘感不給提示，卻又怕小巧思跟遊戲入口根本沒人發現。',
        ],
      },
      {
        key: 'chaos',
        text: [
          '・每個人負責的內容是照想嘗試的方向分開的，遇到同一個功能前後端不同人、進度又不同時，很容易來不及協調做法。',
          '・一開始完全沒給使用者提示，結果很多互動跟入口都沒被實際點擊過。',
        ],
      },
      {
        key: 'architecture',
        text: [
          '・共同骨架：先把 Sitemap、版型跟設計系統定下來，讓分散的內容有地方放。',
          '・MVP 取捨：商業邏輯上先抓出能跑通的 MVP，再依照時程決定功能深化的程度。',
          '・前後端對齊：進度不同時，先釐清目前邏輯，試著在目前基礎上找到解法，而不是重來。',
          '・入口提示：會被忽略的入口先思考提示文字，再判斷 UI 情境補上適合的互動方式，避免像便利貼破壞體驗。',
        ],
      },
      {
        key: 'outcome',
        text: [
          '台灣文化與魔法世界觀有了能對上的架構，核心流程也能順利運作，互動入口也比較容易被發現。',
        ],
      },
    ],
  },
  {
    id: 'afterflow',
    name: 'AfterFLOW',
    question: '換了裝置，還能一樣好看嗎？',
    description: '以建築再生為主題的品牌網站。從 Figma 視覺稿到 5 個斷點 RWD 切版，讓不同裝置都能維持乾淨的空間感與設計一致性。',
    tags: ['Figma', 'HTML', 'CSS', 'JavaScript', 'jQuery', 'RWD'],
    liveUrl: 'https://irenewhc.github.io/AfterFLOW/Home/',
    info: { role: '品牌命名 / UI・UX 設計 / 前端切版', time: '2025/12' },
    cover: { file: 'cover.webp', alt: 'AfterFLOW 網站的桌機與手機版畫面並排，左側是藍色 AfterFLOW 字標與建築線稿標誌' },
    chapters: [
      {
        key: 'question',
        text: [
          '建築再生本身很吃空間感跟留白，換到不同尺寸的螢幕時，要怎麼維持一樣的呼吸感，不會變形或擠在一起？',
        ],
      },
      {
        key: 'chaos',
        text: [
          '・要顧到 5 個斷點的 RWD 切版，斷點一多版面就容易跑掉，每個尺寸都要重新對齊比例跟留白。',
        ],
      },
      {
        key: 'architecture',
        text: [
          '・在不同斷點時，特殊版面跳脫本來的排列方式，調整圖片裁切比例及重疊面積。',
        ],
      },
      {
        key: 'outcome',
        text: [
          '5 個斷點都能維持乾淨的空間感與設計一致性。',
        ],
      },
    ],
  },
  {
    id: 'tickbrick',
    name: 'TickBrick',
    question: '行程重排＝重來？',
    description: '自由組裝行程的工具。聚焦『時間安排』進行連動與鎖定，減少手動更新的繁瑣步驟，讓調整不再從頭來過。',
    tags: ['時間連動邏輯', 'Vibe Coding'],
    liveUrl: 'https://irenewhc.github.io/TickBrick/',
    info: { role: '企劃 / 邏輯梳理 / Vibe Coding 開發', time: '2026/10' },
    cover: { file: 'cover.webp', alt: 'TickBrick 行程樂高的行程編輯畫面，顯示 11/05 當天的行程卡片與時間欄位' },
    chapters: [
      {
        key: 'question',
        text: [
          '排行程只要改掉其中一個時間點，後面整串時間往往都要跟著手動重改。要怎麼讓行程調整起來不需要整段重來？',
        ],
      },
      {
        key: 'chaos',
        text: [
          '・時間連動跟鎖定邏輯很複雜，用 Vibe Coding 改功能時，AI 容易修壞原本對的判斷，甚至直接把正確的邏輯改掉。',
          '・固定時段不能亂動，每次改都會怕越改越歪。',
        ],
      },
      {
        key: 'architecture',
        text: [
          '・把「連動」、「鎖定」、「跨日」等情境拆成明確的判斷規則。',
          '・每次要更新邏輯前，先要求 agent 畫出整條判斷路徑，等我確認沒問題才執行，避免誤改既有邏輯。',
        ],
      },
      {
        key: 'outcome',
        text: [
          '行程重排不用再從頭算，改動時也比較能守住原本正確的時間規則，減少改 A 錯 B 的重工。',
        ],
      },
    ],
  },
  {
    id: 'question-first',
    name: 'QUESTION FIRST',
    question: '我是誰？',
    description: '個人網站。除了在現實層面用來應徵工作，更希望能透過網站雙方聚焦，看看我的特質能不能真正幫上忙。往回梳理每一段職涯後，發現一直沒變的是「問問題」——用提問減少模糊地帶、靠近核心，也更了解彼此在想什麼。',
    tags: ['UI UX', '架構梳理', '文案'],
    liveUrl: null,
    info: { role: '內容企劃 / 視覺規劃 / 前端開發', time: '2026/12' },
    cover: { file: 'cover.webp', alt: 'QUESTION FIRST 個人網站首頁：大標題 QUESTION FIRST. 與螢光黃筆刷' },
    chapters: [
      {
        key: 'question',
        text: [
          '做過這麼多不同領域的事，要怎麼在個人網站裡講清楚我到底是誰、能幫上什麼忙，而不是讓人看完卻找不到焦點？',
        ],
      },
      {
        key: 'chaos',
        text: [
          '・到底要為了找工作來包裝內容，還是乾脆讓大家看到真實的我，因為理念認同而找我當夥伴呢？',
        ],
      },
      {
        key: 'architecture',
        text: [
          '・不硬放職稱頭銜，而是運用我的特質「提問」當主線把各段經驗串起來；每個專案都只留真實的卡點與做法，讓應徵需要的資訊看得到，同時也把思考模式呈現出來。',
        ],
      },
      {
        key: 'outcome',
        text: [
          '網站不再只是履歷的複製貼上，能同時吸引對這份特質有感、也認同這套方法的團隊或夥伴。',
        ],
      },
    ],
  },
  {
    id: 'events',
    name: 'EVENTS',
    question: '沒有系統，怎麼靠流程讓現場順起來？',
    description: '頒獎典禮統籌。現場採用人工報到，報到狀態直接牽動上台領獎名單。透過姓氏分流與業務引導設計動線，順利完成 340 位貴賓的報到與即時更新。',
    tags: ['動線分流設計', '廠商協作', '現場即時控管'],
    liveUrl: null,
    info: { role: '專案副理 / 現場動線與流程統籌', time: '2022/07 - 2023/09' },
    chapters: [
      {
        key: 'question',
        text: [
          '現場有 340 位貴賓，而且報到狀態會直接影響後面的上台領獎名單。在沒有線上報到系統可以同步的情況下，要怎麼靠流程讓報到跟上台都能順利接上，又要避免貴賓未報到就直接入場，增加管理難度？',
        ],
      },
      {
        key: 'chaos',
        text: [
          '・只能靠人工報到，加上現場只有一個 4 米寬的入口，人流一集中就容易塞車。',
          '・報到狀態跟後台之間更新有時差，只要有人晚到或沒來沒即時對上，台上名單就可能出錯。',
        ],
      },
      {
        key: 'architecture',
        text: [
          '・櫃檯前置：將報到櫃檯與引導動線設在入口前，讓貴賓一定得先通過櫃檯才能入場。',
          '・姓氏分流：事先統計各姓氏人數，讓每個櫃檯人數平均，並由業務在旁引導快速找到對應櫃檯。',
          '・人工回報節點：設好回報節點，讓報到狀態能分批、即時同步到後台名單。',
        ],
      },
      {
        key: 'outcome',
        text: [
          '順利在單一入口的限制下消化完 340 位貴賓的報到，動線有守住、上台領獎名單也能即時對上，整場典禮沒有因為報到塞車而亂掉節奏。',
        ],
      },
    ],
  },
  {
    id: 'marketing-copy',
    name: '行銷文案',
    question: '同樣的作品，怎麼講才不會無聊？',
    description: '負責公司 FB 常態形象文案與 IG 主題系列。針對官網已公開的既有案例，重新拆解切角，搭配日常議題與知識內容，讓舊作品在社群上也能有新的讀法與觸及。',
    tags: ['內容切角拆解', '自然觸及策略'],
    liveUrl: null,
    info: { role: '內容企劃 / 社群文案撰寫', time: '2015/11 - 2022/05' },
    chapters: [
      {
        key: 'question',
        text: [
          '官網已經有公開的過去案例，如果社群只是在重發一樣的內容，很難引起注意。要怎麼從新角度切入，才不會讓大家覺得一直在看重複的東西，甚至取消關注。',
        ],
      },
      {
        key: 'chaos',
        text: [
          '・素材有限。',
          '・新案子還沒完成、不能公開。',
          '・沒有廣告預算，只能靠自然觸及。',
        ],
      },
      {
        key: 'architecture',
        text: [
          '・季節迭代：先挑出舊案子裡的共通點，例如品牌定位專案就從季節出發，提出「品牌也像四季一樣會輪轉跟成長」的觀點。',
          '・流行語與節奏：搭上流行語（如奧運羽球的 IN——『景觀 IN、光影 IN、空間感 GET』）並加上 tag 增加露出，用文字節奏把人留住。',
        ],
      },
      {
        key: 'outcome',
        text: [
          '舊作品在社群上有了新的視角，也讓 FB 四個月自然觸及成長了 3 倍。',
        ],
      },
    ],
  },
]
