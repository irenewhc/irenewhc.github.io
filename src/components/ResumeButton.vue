<!--
  ResumeButton：履歷下載大按鈕（Resume Button）。

  主要責任：
  1. 根元素為連結（a），href、download 都從 paths.js 的 resume 取得，不需要 JS 即可下載。
  2. 內容：標題「下載履歷」、小字「PDF · 年份」、DownloadIcon；標題與小字上下排列在左，圖示在右。
  3. 不接受 props。尺寸依畫面寬度（mobile-first）：900px 以下撐滿所在空間，900px 以上剛好包住內容、最少 26rem
     （fit-content，不論父層是什麼容器、含直向 flex 的 stretch，都不被拉寬）；
     配色依所在區塊的 data-theme（淺底深色框字、深底白框白字）。
  4. hover 與 :focus-visible：框線、標題、圖示變 --color-signal，小字不變，圖示下移由 DownloadIcon 負責。
     移進去瞬間；移開時 color、border-color 以 --duration-fast、--ease-standard 變回（禁用 CSS 例外：履歷入口移開過渡）。
  聚焦改以紅橘表示，不顯示瀏覽器預設藍框；外框設為透明（不寫 outline: none），
  是為了 Windows 高對比模式仍會顯示外框。
-->
<template>
  <a class="resume-button" :href="resume.url" :download="resume.downloadName">
    <span class="resume-button__text">
      <span class="resume-button__title">下載履歷</span>
      <span class="resume-button__meta">PDF · {{ resume.year }}</span>
    </span>
    <DownloadIcon />
  </a>
</template>

<script setup>
import DownloadIcon from '@/components/DownloadIcon.vue'
import { resume } from '@/utils/paths.js'
</script>

<style scoped lang="scss">
// 元件變數：--resume-ink（框線、標題、圖示色）、--resume-sub（小字色）、--download-icon-size（圖示大小）
.resume-button {
  --resume-ink: var(--color-ink-950);
  --resume-sub: var(--color-purple-800);
  --download-icon-size: 35px;

  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.72em 1.125em; // 小：內距撐出 72px 高、18px 左右
  border: 1.5px solid var(--resume-ink);
  outline: 2px solid transparent; // 蓋掉預設藍框；透明而非 none，讓 Windows 高對比模式仍顯示外框
  background-color: transparent;
  color: var(--resume-ink);
  font-size: 1rem;
  text-decoration: none;
  transition:
    color var(--duration-fast) var(--ease-standard),
    border-color var(--duration-fast) var(--ease-standard); // 只有移開時有過渡，移進去見下方 transition: none

  // 所在區塊為深底
  [data-theme="dark"] & {
    --resume-ink: var(--color-white);
    --resume-sub: var(--color-purple-300);
  }

  &:focus-visible {
    --resume-ink: var(--color-signal);

    transition: none;
  }

  @include hover {
    &:hover {
      --resume-ink: var(--color-signal);

      transition: none;
    }
  }

  @include mq(nav) {
    --download-icon-size: 41px;

    display: inline-flex;
    inline-size: fit-content; // 剛好包住內容，不被父層（含直向 flex 的 stretch）拉寬
    min-inline-size: 26rem;
    padding: 1.094em 2.5em; // 大：內距撐出 96px 高、40px 左右
    border-width: 2px;
  }
}

.resume-button__text {
  display: flex;
  flex-direction: column;
  gap: 4px;

  @include mq(nav) {
    gap: 6px;
  }
}

.resume-button__title {
  font-size: 1.125rem;
  font-weight: 700;
  line-height: 1.45;

  @include mq(nav) {
    font-size: 1.5rem;
    font-weight: 900;
    line-height: 1.46;
  }
}

.resume-button__meta {
  color: var(--resume-sub);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: var(--tracking-sm);
  line-height: 16px;
}
</style>
