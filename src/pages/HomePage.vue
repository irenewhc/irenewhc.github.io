<!--
  首頁骨架：導覽列（SiteNav，工作單 12）＋依 sections.js 的順序放置五個段落。
  根元素 .home-page 是 Grid：導覽列與 <main> 放在同一格（grid-area: 1 / 1），導覽列不佔版面高度，Hero 不被往下推；
  導覽列黏住頂端（白名單「黏住的區塊」：導覽列）、圖層 --z-nav。黏住與圖層由這裡負責，SiteNav 本身不寫定位。
  Hero 為正式段落（HeroSection，自己用 SectionShell 當最外層，Hero 標記 data-nav-marker 在它的內容區塊上）；
  Career 為正式段落（CareerSection，同樣自己用 SectionShell 當最外層）；
  Contact 為正式段落（ContactSection，同樣自己用 SectionShell 當最外層，工作單 11）；
  About 為正式段落（AboutSection，同樣自己用 SectionShell 當最外層，工作單 13）：它發出 cue-change（Scroll Cue 的種類與目的地），
  首頁存成 aboutCue；目前段落（useActiveSectionStore.current）是 about 時傳給 ScrollCueDock，其他時候是 Hero 狀態（SCROLL → About）。
  Projects 為正式段落（ProjectsSection，同樣自己用 SectionShell 當最外層，工作單 14）。
  固定的 Scroll Cue（ScrollCueDock）放在 Hero 之後，Tab 順序為 Hero → Scroll Cue → About。
  首頁啟動段落偵測（07，useActiveSection）。
-->
<template>
  <div class="home-page">
    <SiteNav class="home-page__nav" />
    <main class="home-page__main">
      <template v-for="section in sections" :key="section.id">
        <HeroSection v-if="section.id === 'hero'" />
        <AboutSection v-else-if="section.id === 'about'" @cue-change="onAboutCue" />
        <CareerSection v-else-if="section.id === 'career'" />
        <ContactSection v-else-if="section.id === 'contact'" />
        <ProjectsSection v-else-if="section.id === 'projects'" />
        <ScrollCueDock v-if="section.id === 'hero'" :kind="dockCue.kind" :to="dockCue.to" />
      </template>
    </main>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import SiteNav from '@/components/SiteNav.vue'
import HeroSection from '@/sections/HeroSection.vue'
import AboutSection from '@/sections/AboutSection.vue'
import ProjectsSection from '@/sections/ProjectsSection.vue'
import CareerSection from '@/sections/CareerSection.vue'
import ContactSection from '@/sections/ContactSection.vue'
import ScrollCueDock from '@/components/ScrollCueDock.vue'
import { sections } from '@/data/sections.js'
import { useActiveSection } from '@/composables/useActiveSection.js'
import { useActiveSectionStore } from '@/stores/activeSection.js'

// 啟動段落偵測（全站只在首頁呼叫一次）
useActiveSection()

const sectionStore = useActiveSectionStore()

// About 發出的 Scroll Cue 狀態（預設同 Hero 狀態）；目前段落是 about 時才傳給 Dock
const aboutCue = ref({ kind: 'scroll', to: 'about' })
const dockCue = computed(() => (sectionStore.current === 'about' ? aboutCue.value : { kind: 'scroll', to: 'about' }))

// 接收 About 的 cue-change：{ kind, to }
function onAboutCue(cue) {
  aboutCue.value = cue
}
</script>

<style scoped lang="scss">
// 導覽列與 <main> 放在同一格；欄寬用 minmax(0, 1fr)，避免內容的最小寬度把整頁撐寬
.home-page {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
}

// 導覽列黏住頂端（白名單「黏住的區塊」：導覽列）；align-self: start 讓它只佔自己的高度（--nav-bottom）
.home-page__nav {
  position: sticky;
  inset-block-start: 0;
  z-index: var(--z-nav);
  grid-area: 1 / 1;
  align-self: start;
}

.home-page__main {
  grid-area: 1 / 1;
}
</style>
