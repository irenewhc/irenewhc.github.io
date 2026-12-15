// 作品資料：卡片、作品浮層與 vite-ssg 產生作品網址共用。欄位說明見 專案規格書.md 第 3.1 節。
// 目前內容為示意（問句、說明、技術標籤皆待補正式內容，見 待辦清單.md）：
// 問句沿用原有的 formosoul、afterflow 與 event-ops（現為 events）；其餘（tickbrick、question-first、copywriting）為自擬的示意。
// 欄位：id、name、question、description、tags、liveUrl（info、chapters、cover 由工作單 15 加入）。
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
  },
  {
    id: 'afterflow',
    name: 'AfterFLOW',
    question: '下班後的時間，\n能不能更不費力？',
    description: '（示意）下班後的力氣只剩一點點，所以把每天要做的事收成一條順著走的流程，打開就知道下一步，不用再多想一次，也不必在一堆清單之間來回切換，也不會漏掉任何一件。',
    tags: ['Vue 3', 'GSAP'],
    liveUrl: 'https://irenewhc.github.io/AfterFLOW/Home/',
  },
  {
    id: 'tickbrick',
    name: 'TickBrick',
    question: '一趟行程，\n能不能像積木一樣拼？',
    description: '（示意）行程總是臨時改來改去，所以把景點、交通與餐廳做成可以拖來拖去的積木，排錯了就換一塊，時間與路線自動重算，不必整張重寫，旅伴之間也能一起調整。',
    tags: ['Vue 3', 'Pinia', 'SCSS'],
    liveUrl: 'https://irenewhc.github.io/TickBrick/',
  },
  {
    id: 'question-first',
    name: 'QUESTION FIRST',
    question: '一份作品集，\n能不能先問再答？',
    description: '（示意）作品集常常只丟出成果，所以這個網站每一段都先拋出問題，再帶出我怎麼拆解、怎麼取捨，最後才是做出來的東西，讓看的人跟著思考走一遍，也看見每個決定背後的原因。',
    tags: ['Vue 3', 'GSAP', 'SCSS'],
    liveUrl: null,
  },
  {
    id: 'events',
    name: 'EVENTS',
    question: '300 人的動線，\n怎麼 10 分鐘報到完？',
    description: '（示意）活動當天最怕大家同時卡在入口，所以先模擬人流，把報到、驗證與領取拆成不同站點，讓人邊走邊完成，現場人員也各自知道該站在哪裡、遇到狀況該找誰。',
    tags: ['跨部門統籌', '流程設計'],
    liveUrl: null,
  },
  {
    id: 'copywriting',
    name: '行銷文案',
    question: '一句文案，\n怎麼讓人願意停下來？',
    description: '（示意）人們滑過去只需要半秒，所以每一句文案都先找出讀的人真正在意的事，再用最短的字說清楚，讓人想多看一眼，也記得住品牌想說的那一句，並且自然地想再看一次。',
    tags: ['文案企劃', '品牌語氣'],
    liveUrl: null,
  },
]
