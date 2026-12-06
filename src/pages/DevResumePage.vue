<!--
  DevResumePage：ResumeButton 與 DownloadIcon 的開發用測試頁（網址 /dev/resume/，只在 npm run dev 存在，build 不產生）。

  主要責任：
  1. 以 CSS 斷點顯示目前尺寸（大／小），不用 JS。
  2. 深色與淺色區塊各放一顆 ResumeButton；淺色區塊用 327px 的示意容器模擬手機選單寬度，看出「撐滿」。
  3. 一排下載圖示（10、13、16、35、41px），各放在示意用的連結裡，深淺兩種底各一排，確認 hover 與聚焦時下移。
  4. 顯示履歷網址與下載檔名的實際值（從 paths.js 讀取）。
  只供使用者與驗收 Agent 手動確認，不屬於正式網站。
-->
<template>
  <main class="dev-resume">
    <h1 class="dev-resume__title">ResumeButton 測試頁</h1>

    <p class="dev-resume__size">
      <span class="dev-resume__size-small">目前：小（900px 以下）</span>
      <span class="dev-resume__size-large">目前：大（900px 以上）</span>
    </p>

    <section class="dev-resume__section">
      <h2 class="dev-resume__heading">1. 履歷按鈕</h2>
      <div class="dev-resume__block" data-theme="dark">
        <p class="dev-resume__label">深色區塊</p>
        <ResumeButton />
      </div>
      <div class="dev-resume__block dev-resume__block--light">
        <p class="dev-resume__label">淺色區塊（容器寬 327px，模擬手機選單）</p>
        <div class="dev-resume__frame">
          <ResumeButton />
        </div>
      </div>
    </section>

    <section class="dev-resume__section">
      <h2 class="dev-resume__heading">2. 下載圖示尺寸</h2>
      <div v-for="theme in themes" :key="theme.name" :class="['dev-resume__block', theme.class]" :data-theme="theme.dark ? 'dark' : null">
        <p class="dev-resume__label">{{ theme.name }}</p>
        <ul class="dev-resume__icons">
          <li v-for="size in iconSizes" :key="size">
            <a class="dev-resume__link" href="#" @click.prevent>
              <DownloadIcon :style="{ '--download-icon-size': `${size}px` }" />
              {{ size }}px
            </a>
          </li>
        </ul>
      </div>
    </section>

    <section class="dev-resume__section">
      <h2 class="dev-resume__heading">3. 履歷設定值</h2>
      <ul class="dev-resume__list">
        <li>resume.url：{{ resume.url }}</li>
        <li>resume.downloadName：{{ resume.downloadName }}</li>
      </ul>
    </section>

    <section class="dev-resume__section">
      <h2 class="dev-resume__heading">4. 操作說明</h2>
      <ul class="dev-resume__list">
        <li>拉寬拉窄視窗：900px 前後按鈕尺寸與上方文字同步切換。</li>
        <li>hover：框、標題、圖示瞬間變紅橘，圖示下移 2px；移開時顏色與圖示同步變回。</li>
        <li>按 Tab 聚焦：效果同 hover，且瀏覽器預設聚焦外框仍在。</li>
        <li>點擊按鈕：下載的檔名應為上方的下載檔名，內容為占位 PDF。</li>
        <li>開啟系統「減少動態」：hover 效果照樣出現，移開時瞬間恢復。</li>
      </ul>
    </section>
  </main>
</template>

<script setup>
import DownloadIcon from '@/components/DownloadIcon.vue'
import ResumeButton from '@/components/ResumeButton.vue'
import { resume } from '@/utils/paths.js'

// 對應手機 CV、桌機 CV、Contact 第三列、選單按鈕、大按鈕
const iconSizes = [10, 13, 16, 35, 41]
const themes = [
  { name: '淺色底', class: 'dev-resume__block--light', dark: false },
  { name: '深色底', class: '', dark: true },
]
</script>

<style scoped lang="scss">
.dev-resume {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  padding: 2rem var(--gutter);
  background-color: var(--color-white);
  color: var(--color-ink-950);
  font-family: var(--font-sans);
}

.dev-resume__title {
  font-size: 1.5rem;
}

.dev-resume__heading {
  font-size: 1.25rem;
}

.dev-resume__size {
  font-family: var(--font-mono);
}

// 以斷點切換顯示，不用 JS：預設顯示小，900px 以上顯示大
.dev-resume__size-large {
  display: none;
}

@include mq(nav) {
  .dev-resume__size-small {
    display: none;
  }

  .dev-resume__size-large {
    display: inline;
  }
}

.dev-resume__section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.dev-resume__block {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: var(--gutter);
  background-color: var(--color-page-bg);
  color: var(--color-white);
}

.dev-resume__block--light {
  background-color: var(--color-white);
  color: var(--color-ink-950);
  border: 1px solid var(--color-grid);
}

.dev-resume__label {
  font-family: var(--font-mono);
  font-size: 0.75rem;
}

.dev-resume__frame {
  max-inline-size: 327px;
}

.dev-resume__icons {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1.5rem;
}

.dev-resume__link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: inherit;
  font-family: var(--font-mono);
  font-size: 0.875rem;
}

.dev-resume__list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  font-size: 0.875rem;
}
</style>
