<!--
  DownloadIcon：全站共用的下載圖示（履歷入口都用它）。

  主要責任：
  1. 輸出 Tabler download 圖示（Tabler Icons，MIT 授權，https://tabler.io/icons），viewBox 24，
     線寬 1.8（依 Figma：圖示線寬皆為尺寸 × 0.075，換算 24 單位為 1.8），顏色用 currentColor 跟著文字。
  2. 大小只由元件變數 --download-icon-size 設定（預設 16px，不是 Token），放的地方自行設定。
  3. 外層連結（a）hover 或 :focus-visible 時圖示往下 2px；移進去瞬間，移開時以 --duration-fast、--ease-standard 回到原位。
     規則寫在本元件內，任何連結裡的下載圖示都自動有此行為（禁用 CSS 例外：下載圖示 hover 下移 2px）。
  4. prop still（預設 false）：為 true 時根元素加 download-icon--still，不套用上述 hover／聚焦下移
     （Contact 手機第三列的圖示由外層做錯開推，自己不下移；工作單 11）。預設行為不變。
  裝飾性圖示，aria-hidden；連結的文字負責說明。
-->
<template>
  <svg
    :class="['download-icon', { 'download-icon--still': still }]"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" />
    <path d="M7 11l5 5l5 -5" />
    <path d="M12 4l0 12" />
  </svg>
</template>

<script setup>
defineProps({
  // 是否不下移：true 時 hover／聚焦也不位移（預設 false）
  still: { type: Boolean, default: false },
})
</script>

<style scoped lang="scss">
.download-icon {
  flex-shrink: 0;
  inline-size: var(--download-icon-size, 16px);
  block-size: var(--download-icon-size, 16px);
  transition: transform var(--duration-fast) var(--ease-standard); // 移開時回到原位
}

// 外層連結聚焦：往下 2px，瞬間（:focus-visible 不包在 hover mixin 內）；still 時不套用
a:focus-visible .download-icon:not(.download-icon--still) {
  transform: translateY(2px);
  transition: none;
}

// 外層連結 hover：同上
@include hover {
  a:hover .download-icon:not(.download-icon--still) {
    transform: translateY(2px);
    transition: none;
  }
}
</style>
