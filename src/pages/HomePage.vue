<!--
  首頁骨架：依序放置五個段落的占位區塊。
  目前尚未實作任何段落內容；各段將在 src/sections/ 建立元件後替換。
-->
<template>
  <main class="home-page">
    <section
      v-for="section in sections"
      :id="section.id"
      :key="section.id"
      class="home-page__section"
      :data-theme="section.theme"
    >
      <p class="home-page__label">{{ section.label }}</p>
    </section>
  </main>
</template>

<script setup>
// 段落清單：id 對應導覽列錨點；theme 為 dark 時導覽列反轉
const sections = [
  { id: 'hero', label: '00 — Hero（占位）' },
  { id: 'about', label: '01 — About（占位）' },
  { id: 'projects', label: '02 — Projects（占位）' },
  { id: 'career', label: '03 — Career & Skills（占位）' },
  { id: 'contact', label: '04 — Contact（占位）', theme: 'dark' },
]
</script>

<style scoped lang="scss">
.home-page__section {
  display: grid;
  place-items: center;
  min-block-size: 100dvh;
  padding-inline: var(--gutter);
  background-color: var(--color-page-bg);
}

.home-page__label {
  font-family: var(--font-mono);
  font-size: 0.875rem;
  letter-spacing: var(--tracking-md);
  color: var(--color-purple-800);
}

[data-theme="dark"] .home-page__label {
  color: var(--color-purple-300);
}
</style>
