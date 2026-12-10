<!--
  首頁骨架：依 sections.js 的順序放置五個段落。
  Hero 為正式段落（HeroSection，自己用 SectionShell 當最外層，Hero 標記 data-nav-marker 在它的內容區塊上）；
  Career 為正式段落（CareerSection，同樣自己用 SectionShell 當最外層）；
  Contact 為正式段落（ContactSection，同樣自己用 SectionShell 當最外層，工作單 11）；
  其餘兩段（About、Projects）暫由首頁用 SectionShell 包住占位區塊，正式段落（src/sections/）做好後，
  改由各段自己用 SectionShell 當最外層，屆時此處的占位區塊與外框隨之替換。
  占位區塊保留 100dvh 高度給 04 的捲動測試，正式段落做好後隨占位拿掉；占位放眉標。
  固定的 Scroll Cue（ScrollCueDock）放在 Hero 之後，Tab 順序為 Hero → Scroll Cue → About；
  13 完成前在 About 也是 Hero 狀態（暫時）。
  首頁啟動段落偵測（07，useActiveSection）。
-->
<template>
  <main class="home-page">
    <template v-for="(section, index) in sections" :key="section.id">
      <HeroSection v-if="section.id === 'hero'" />
      <CareerSection v-else-if="section.id === 'career'" />
      <ContactSection v-else-if="section.id === 'contact'" />
      <SectionShell v-else :id="section.id">
        <div class="home-page__placeholder">
          <SectionEyebrow :number="pad(index)" :name="section.name.toUpperCase()" />
          <p class="home-page__label">{{ pad(index) }} — {{ section.name }}（占位）</p>
        </div>
      </SectionShell>
      <ScrollCueDock v-if="section.id === 'hero'" />
    </template>
  </main>
</template>

<script setup>
import SectionShell from '@/components/SectionShell.vue'
import HeroSection from '@/sections/HeroSection.vue'
import CareerSection from '@/sections/CareerSection.vue'
import ContactSection from '@/sections/ContactSection.vue'
import SectionEyebrow from '@/components/SectionEyebrow.vue'
import ScrollCueDock from '@/components/ScrollCueDock.vue'
import { sections } from '@/data/sections.js'
import { useActiveSection } from '@/composables/useActiveSection.js'

// 啟動段落偵測（全站只在首頁呼叫一次）
useActiveSection()

// 順序轉兩位數字串，例如 0 → '00'
function pad(index) {
  return String(index).padStart(2, '0')
}
</script>

<style scoped lang="scss">
.home-page__placeholder {
  display: grid;
  align-content: start;
  justify-items: start;
  gap: 2rem;
  min-block-size: 100dvh;
  padding-inline: var(--gutter);
  padding-block-start: var(--section-top);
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
