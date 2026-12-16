// 作品資料：卡片、作品浮層與 vite-ssg 產生作品網址共用。欄位說明見 專案規格書.md 第 3.1 節。
// 目前內容為示意（問句、說明、章節文字、技術標籤皆待補正式內容，見 待辦清單.md）：
// 問句沿用原有的 formosoul、afterflow 與 event-ops（現為 events）；其餘（tickbrick、question-first、copywriting）為自擬的示意。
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
// 目前只有 tickbrick 放示意圖 demo.webp（使用者 2026-12-16 決定保留到換成正式圖片）；其他作品沒有圖片。
// question 可含一個 \n，卡片顯示時換行（white-space: pre-line）。
// liveUrl：FORMOSOUL 網站目前連不上，先為 null（原網址 https://tibamef2e.com/tjd103/home）；非網頁作品為 null。
// 陣列順序即長卷順序。只放資料，不放函式。
export const projects = [
  {
    id: 'formosoul',
    name: 'FORMOSOUL',
    question: '如何讓第一次來的人，\n三秒內看懂品牌？',
    description: '（示意）第一次來訪的人沒有耐心，所以把品牌故事拆成三步：先給答案，再給理由，最後才給細節，從第一屏就讓人知道這是什麼、值得繼續往下看、願意多停留一會兒。',
    tags: ['Vue 3', 'Pinia', 'SCSS'],
    liveUrl: null,
    info: { role: '（示意）前端開發、介面設計', time: '（示意）2025 年' },
    chapters: [
      {
        key: 'question',
        text: [
          '（示意）品牌網站的第一屏只有幾秒鐘，訪客還沒讀完就可能離開。這個專案要回答的是：不靠長篇介紹，怎麼讓人一眼知道這個品牌在做什麼。',
          '先把「想讓人記住的一句話」找出來，其他內容都往後排。',
        ],
      },
      {
        key: 'chaos',
        text: [
          '（示意）原本的內容很多：品牌理念、產品線、活動消息、聯絡方式全部同時擠在首頁，每一塊都很重要，結果沒有一塊被看見。',
        ],
      },
      {
        key: 'architecture',
        title: '三步拆解品牌故事',
        text: [
          '（示意）把故事拆成「答案、理由、細節」三層，每一層只回答一個問題，訪客想知道更多時再往下展開。',
          '頁面的元件也照這三層切開，內容更新時只動對應的那一層。',
        ],
      },
      {
        key: 'outcome',
        text: [
          '（示意）交付一套可以持續擴充的頁面結構與元件，之後新增品牌內容只需要補資料，不必重新排版。',
        ],
      },
    ],
  },
  {
    id: 'afterflow',
    name: 'AfterFLOW',
    question: '下班後的時間，\n能不能更不費力？',
    description: '（示意）下班後的力氣只剩一點點，所以把每天要做的事收成一條順著走的流程，打開就知道下一步，不用再多想一次，也不必在一堆清單之間來回切換，也不會漏掉任何一件。',
    tags: ['Vue 3', 'GSAP'],
    liveUrl: 'https://irenewhc.github.io/AfterFLOW/Home/',
    info: { role: '（示意）產品設計、前端開發', time: '（示意）2025 年' },
    chapters: [
      {
        key: 'question',
        text: [
          '（示意）下班後想做的事不少，真正開始做的卻很少。這個專案想知道：能不能把「開始」這一步變得更輕。',
        ],
      },
      {
        key: 'chaos',
        title: '清單越多，越不想開始',
        text: [
          '（示意）一般的待辦工具把所有事項攤開，數量一多就讓人先累了。切換不同的清單、App 與提醒，也讓注意力不斷被打斷。',
          '訪談後發現，大家需要的不是更完整的清單，而是「現在做哪一件」的答案。',
        ],
      },
      {
        key: 'outcome',
        text: [
          '（示意）交付一條順著走的每日流程：打開就看到下一步，完成一件才出現下一件，動畫只用來提示進度，不搶注意力。',
        ],
      },
    ],
  },
  {
    id: 'tickbrick',
    name: 'TickBrick',
    question: '一趟行程，\n能不能像積木一樣拼？',
    description: '（示意）行程總是臨時改來改去，所以把景點、交通與餐廳做成可以拖來拖去的積木，排錯了就換一塊，時間與路線自動重算，不必整張重寫，旅伴之間也能一起調整。',
    tags: ['Vue 3', 'Pinia', 'SCSS'],
    liveUrl: 'https://irenewhc.github.io/TickBrick/',
    info: { role: '（示意）產品規劃、前端開發', time: '（示意）2026 年' },
    cover: { file: 'demo.webp', alt: '（示意）TickBrick 封面' }, // 示意圖，上線前換成正式圖片
    chapters: [
      {
        key: 'question',
        text: [
          '（示意）規劃旅行最麻煩的不是查資料，而是計畫一變就要全部重排。這個專案想回答：行程能不能像積木，換一塊不影響其他塊。',
        ],
      },
      {
        key: 'chaos',
        text: [
          '（示意）常見的做法是用表格或筆記記下行程，景點、交通、餐廳混在一起，改了一個時間，後面的安排都要手動對一次。',
          '旅伴之間各改各的，最後留下好幾個版本。',
        ],
        images: [{ file: 'demo.webp', alt: '（示意）行程積木畫面', caption: '（示意）圖說文字' }], // 示意圖，上線前換成正式圖片
      },
      {
        key: 'architecture',
        text: [
          '（示意）把行程拆成「積木」：每一塊有自己的類型、時間與地點，排列順序決定整體路線。流程依三個步驟設計。',
          '需求決定要放哪些積木，邊界決定每天能放多少，流程決定積木之間怎麼接。',
        ],
        flow: ['需求', '邊界', '流程'],
      },
      {
        key: 'outcome',
        text: [
          '（示意）交付一個可以拖曳排列、自動重算時間的行程工具，並整理出積木的資料結構，讓之後加入新的積木類型時不用改動既有流程。',
        ],
      },
    ],
  },
  {
    id: 'question-first',
    name: 'QUESTION FIRST',
    question: '一份作品集，\n能不能先問再答？',
    description: '（示意）作品集常常只丟出成果，所以這個網站每一段都先拋出問題，再帶出我怎麼拆解、怎麼取捨，最後才是做出來的東西，讓看的人跟著思考走一遍，也看見每個決定背後的原因。',
    tags: ['Vue 3', 'GSAP', 'SCSS'],
    liveUrl: null,
    info: { role: '（示意）設計、前端開發', time: '（示意）2026 年' },
    chapters: [
      {
        key: 'question',
        text: [
          '（示意）一般作品集先放成果，看的人卻不知道當時要解決什麼。這個網站反過來，每一段都先問一個問題。',
        ],
      },
      {
        key: 'chaos',
        text: [
          '（示意）過去的專案紀錄散在不同地方：設計稿、程式碼、筆記各自一份，要說清楚「為什麼這樣做」得重新整理一次。',
        ],
      },
      {
        key: 'architecture',
        text: [
          '（示意）把每個作品拆成四段：問題、現況、拆解、成果，網站的每一段也照同一個順序設計，看的人不論從哪裡進來都能跟上。',
        ],
      },
      {
        key: 'outcome',
        text: [
          '（示意）交付一個從提問開始的作品集網站，以及一套之後新增作品只需要補資料的內容結構。',
        ],
      },
    ],
  },
  {
    id: 'events',
    name: 'EVENTS',
    question: '300 人的動線，\n怎麼 10 分鐘報到完？',
    description: '（示意）活動當天最怕大家同時卡在入口，所以先模擬人流，把報到、驗證與領取拆成不同站點，讓人邊走邊完成，現場人員也各自知道該站在哪裡、遇到狀況該找誰。',
    tags: ['跨部門統籌', '流程設計'],
    liveUrl: null,
    info: { role: '（示意）活動統籌、流程設計', time: '（示意）多場次' },
    chapters: [
      {
        key: 'question',
        text: [
          '（示意）活動開場前的十分鐘最容易出問題：人一次湧入，入口塞住，後面的流程全部延後。',
        ],
      },
      {
        key: 'chaos',
        text: [
          '（示意）報到、確認身分、領取資料都擠在同一張桌子，每個人要排隊三次，現場人員也不確定誰該處理哪一種狀況。',
        ],
      },
      {
        key: 'outcome',
        text: [
          '（示意）把三個動作拆到不同站點、依動線串起來，並整理出現場分工表與狀況處理清單，讓不同部門的人都用同一份流程。',
        ],
      },
    ],
  },
  {
    id: 'copywriting',
    name: '行銷文案',
    question: '一句文案，\n怎麼讓人願意停下來？',
    description: '（示意）人們滑過去只需要半秒，所以每一句文案都先找出讀的人真正在意的事，再用最短的字說清楚，讓人想多看一眼，也記得住品牌想說的那一句，並且自然地想再看一次。',
    tags: ['文案企劃', '品牌語氣'],
    liveUrl: null,
    info: { role: '（示意）文案企劃', time: '（示意）長期合作' },
    chapters: [
      {
        key: 'question',
        text: [
          '（示意）讀的人只給文案半秒。這個專案想知道：一句話要有什麼，才能讓人願意停下來多看一眼。',
        ],
      },
      {
        key: 'outcome',
        text: [
          '（示意）整理出一套「先講對方在意的事、再講品牌能做什麼」的寫法，並歸納成可以重複使用的文案檢查清單。',
        ],
      },
    ],
  },
]
