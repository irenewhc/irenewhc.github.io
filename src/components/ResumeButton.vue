<!--
  ResumeButton：履歷下載大按鈕（Resume Button）。

  主要責任：
  1. 根元素為連結（a），href、download 都從 paths.js 的 resume 取得，不需要 JS 即可下載。
  2. 內容：標題「下載履歷」、小字「PDF · 年份」、DownloadIcon；標題與小字上下排列在左，圖示在右。
  3. 尺寸依畫面寬度（mobile-first）：900px 以上為大尺寸，剛好包住內容（fit-content，不論父層是什麼容器、含直向 flex 的 stretch，
     都不被拉寬）、最少 22.5rem（360px，Contact 右欄寬）、框 1.5px、標題 20px Regular、圖示 28px、上下內距 1.306em 讓高度維持 96px；
     以下為小尺寸，撐滿所在空間；不接受 props。配色依所在區塊的 data-theme（淺底深色框字、深底白框白字）。
     來源：11 使用者 2026-12-10 指定；追加 20 曾改為 800、追加 21 撤回。
     小尺寸標題 Regular（12 第 14 題，2026-12-14：由 Medium 改為 Regular，大小尺寸標題字重一致）。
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
    --download-icon-size: 28px; // 大尺寸圖示 28px（11 使用者指定，2026-12-10）

    display: inline-flex;
    inline-size: fit-content; // 剛好包住內容，不被父層（含直向 flex 的 stretch）拉寬
    min-inline-size: 22.5rem;

    // 大：高 96px、左右 40px。上下內距換算：96 − 框線 1.5×2 − 文字欄（標題 20px × 行高 1.46 ＝ 29.2、間距 6、小字 16 ＝ 51.2；
    // 圖示 28 比它矮，不影響）＝ 41.8，每邊 20.9px ÷ 16px ＝ 1.306em
    padding: 1.306em 2.5em;
    border-width: 1.5px; // 大尺寸框線 2px → 1.5px（11 使用者指定，2026-12-10）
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
  font-weight: 400; // 小尺寸標題 Regular（12 第 14 題，2026-12-14；原為 500）
  line-height: 1.45;

  @include mq(nav) {
    font-size: 1.25rem; // 大尺寸標題 20px Regular（11 使用者指定，2026-12-10）
    font-weight: 400;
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
