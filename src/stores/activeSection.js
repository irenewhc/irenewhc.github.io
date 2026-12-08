// 段落偵測結果的唯一來源（工作單 07，專案第一個 Pinia store）。
// 導覽列（12）等其他地方只讀；只有 useActiveSection 會呼叫 setActiveSectionState 寫入。
// 採用 Setup Store（用 ref／computed 寫，與元件 <script setup> 寫法一致）。
// 狀態：
//   current     目前段落的 id（預設 'hero'）
//   isDark      導覽列是否在深色段上（預設 false）
//   isScrolled  是否已離開頁首（預設 false）
// 計算值：isHero、currentSection（sections.js 中 id 等於 current 的那一筆）。
// 限制：store 內不碰 window、document、Router。
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { sections } from '@/data/sections.js'

export const useActiveSectionStore = defineStore('activeSection', () => {
  const current = ref('hero')
  const isDark = ref(false)
  const isScrolled = ref(false)

  // 目前是否在 Hero
  const isHero = computed(() => current.value === 'hero')
  // 目前段落在 sections.js 的完整資料
  const currentSection = computed(() => sections.find((item) => item.id === current.value))

  // 寫入偵測結果；只更新有改變的值（避免不必要的響應式觸發）。只供 useActiveSection 呼叫
  function setActiveSectionState(state) {
    if (current.value !== state.current) current.value = state.current
    if (isDark.value !== state.isDark) isDark.value = state.isDark
    if (isScrolled.value !== state.isScrolled) isScrolled.value = state.isScrolled
  }

  return { current, isDark, isScrolled, isHero, currentSection, setActiveSectionState }
})
