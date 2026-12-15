// 作品長卷的共用狀態（工作單 14，專案第二個 Pinia store；寫法比照 activeSection.js 的 Setup Store）。
//
// 狀態：
//   layout   卡片散落結果 [{ level, jitter, tilt }]；空陣列＝尚未計算（預先產生的 HTML 與第一次 client render 都是空的）
//   current  目前是第幾張（0 起算），由 ProjectsSection 在捲動、跳轉時寫入，計數列與進度線讀取
//   entered  進場動畫已播過，或不需要播（減少動態、從下方回來、開頁時已捲過）；之後不再播
// 方法：
//   ensureLayout(count, random)  只算一次散落；已經算過就直接回傳，不重新亂數（「重新整理才換」）
//   setCurrent(index)            寫入目前第幾張
//   markEntered()                標記進場已處理
//
// 限制：
// - store 內不碰 window、document、Router。
// - 亂數只能在 onMounted 之後呼叫 ensureLayout：vite-ssg 預先產生的 HTML 與第一次 client render 必須相同，
//   所以散落沒算出來前（layout 為空）模板不能輸出任何與亂數有關的值。
import { ref } from 'vue'
import { defineStore } from 'pinia'
import { createScatter } from '@/utils/scatter.js'

export const useProjectsStore = defineStore('projects', () => {
  const layout = ref([])
  const current = ref(0)
  const entered = ref(false)

  // 算出散落並存起來（只算一次）；count 為 0 時不算。回傳 layout 的目前值。
  // 副作用：第一次呼叫時呼叫 random（預設 Math.random），所以只能在 onMounted 之後呼叫
  function ensureLayout(count, random = Math.random) {
    if (layout.value.length === 0 && count > 0) layout.value = createScatter(count, random)
    return layout.value
  }

  // 寫入目前第幾張（只在有改變時更新，避免不必要的響應式觸發）
  function setCurrent(index) {
    if (current.value !== index) current.value = index
  }

  // 標記進場動畫已播過或不需要播
  function markEntered() {
    entered.value = true
  }

  return { layout, current, entered, ensureLayout, setCurrent, markEntered }
})
