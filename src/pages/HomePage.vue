<!--
  首頁骨架：導覽列（SiteNav，工作單 12）＋依 sections.js 的順序放置五個段落。
  根元素 .home-page 是 Grid：導覽列與 <main> 放在同一格（grid-area: 1 / 1），導覽列不佔版面高度，Hero 不被往下推；
  導覽列黏住頂端（白名單「黏住的區塊」：導覽列）、圖層 --z-nav。黏住與圖層由這裡負責，SiteNav 本身不寫定位。
  Hero 為正式段落（HeroSection，自己用 SectionShell 當最外層，Hero 標記 data-nav-marker 在它的內容區塊上）；
  Career 為正式段落（CareerSection，同樣自己用 SectionShell 當最外層）；
  Contact 為正式段落（ContactSection，同樣自己用 SectionShell 當最外層，工作單 11）；
  About 為正式段落（AboutSection，同樣自己用 SectionShell 當最外層，工作單 13）：它發出 cue-change（Scroll Cue 的種類與目的地），
  首頁存成 aboutCue；目前段落（useActiveSectionStore.current）是 about 時傳給 ScrollCueDock，其他時候是 Hero 狀態（SCROLL → About）。
  停在第三題時保留 NEXT（工作單 19 追加 1）：cue-change 多帶 holdUntil（第三題停點 px），首頁以 aboutCue.holdUntil 傳給
  ScrollCueDock 的 holdUntil（不受目前段落影響，開頁前為 null），Dock 據此決定何時在 Projects 前淡出。
  Projects 為正式段落（ProjectsSection，同樣自己用 SectionShell 當最外層，工作單 14）。
  固定的 Scroll Cue（ScrollCueDock）放在 Hero 之後，Tab 順序為 Hero → Scroll Cue → About。
  首頁啟動段落偵測（07，useActiveSection）。
  作品網址（/projects/:id/）也顯示本頁：路由的 id 以 prop 接收（不宣告的話會落到根元素變成 id 屬性），傳給 ProjectsSection 的 projectId，
  由它依網址開關作品浮層（工作單 15）；首頁網址沒有 id，為空字串。
  直接打開作品網址時，預先產生的 HTML 會先畫出首頁開頭、等 JS 接手才跳到該張卡片，看起來閃一下；
  所以有 id 時先加 is-placing 隱藏整頁（有 JS 時才隱藏），等 ProjectsSection 掛載、背景跳到定位後才顯示。
  直接打開帶 # 的首頁網址（工作單 16 追加 1）同理：index.html 在 html 元素加 data-placing 先隱藏整頁（3 秒後自動移除當保險），
  useActiveSection 定位好後移除，樣式在下方（不加底色）。
-->
<template>
  <div :class="['home-page', { 'is-placing': placing }]">
    <SiteNav class="home-page__nav" />
    <main class="home-page__main">
      <template v-for="section in sections" :key="section.id">
        <HeroSection v-if="section.id === 'hero'" />
        <AboutSection v-else-if="section.id === 'about'" @cue-change="onAboutCue" />
        <CareerSection v-else-if="section.id === 'career'" />
        <ContactSection v-else-if="section.id === 'contact'" />
        <ProjectsSection v-else-if="section.id === 'projects'" :project-id="id" />
        <ScrollCueDock v-if="section.id === 'hero'" :kind="dockCue.kind" :to="dockCue.to" :hold-until="aboutCue.holdUntil" />
      </template>
    </main>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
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

const props = defineProps({
  // 路由的作品代號（/projects/:id/）；首頁為空字串
  id: { type: String, default: '' },
})

// 直接打開作品網址：背景定位前先隱藏（SSR 與第一次 client render 相同）。
// 子元件的 onMounted 先執行，所以到這裡時 ProjectsSection 已經把頁面跳到該張卡片
const placing = ref(Boolean(props.id))
onMounted(() => {
  placing.value = false
})

// 啟動段落偵測（全站只在首頁呼叫一次）
useActiveSection()

const sectionStore = useActiveSectionStore()

// About 發出的 Scroll Cue 狀態（預設同 Hero 狀態）；目前段落是 about 時才傳 kind／to 給 Dock；
// holdUntil（第三題停點 px，工作單 19 追加 1）一律傳給 Dock，About 還沒發出前為 null
const aboutCue = ref({ kind: 'scroll', to: 'about', holdUntil: null })
const dockCue = computed(() => (sectionStore.current === 'about' ? aboutCue.value : { kind: 'scroll', to: 'about' }))

// 接收 About 的 cue-change：{ kind, to, holdUntil }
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

// 直接打開作品網址、背景還沒定位：隱藏但保留版位（量位置需要）。沒有 JS 時不隱藏
:global(.has-js .home-page.is-placing) {
  visibility: hidden;
}

// 直接打開帶 # 的網址、還沒定位好：同樣隱藏但保留版位。data-placing 由 index.html 加上、useActiveSection 移除（或 3 秒後自動移除）
:global([data-placing] .home-page) {
  visibility: hidden;
}

// 同一段時間，1024 以上的底色先用「作品區加上浮層遮罩（墨紫 55%）」的顏色，背景出現時不會從白變暗
@include mq(sheet) {
  :global(.has-js body:has(.home-page.is-placing)) {
    background-color: color-mix(in srgb, var(--color-ink-950) 55%, var(--color-white));
  }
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
