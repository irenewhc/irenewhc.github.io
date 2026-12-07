<!--
  SectionEyebrow：段落眉標（例如「01 // ABOUT & THINKING」）。

  主要責任：
  1. 顯示「number // name」，「//」由本元件加入；Hero 不使用，其他段落由各段放在需要的位置。
  2. 樣式：等寬字、紫 800 字色（所在區塊為深色時白字）、頁面底色的框、右下紅橘 L 形線。
  3. 擺放（禁用 CSS 例外，工作單 05）：用獨立的 rotate 斜 -2deg（右端較高），
     用獨立的 translate 往左移「左內距」的距離，讓框往左凸出、框裡的文字對齊左邊界。
     只改畫面上的樣子、不影響版面；不使用 transform 屬性，避免之後 GSAP 寫入 transform 時被蓋掉。
  4. 不設外距，位置由各段決定。
-->
<template>
  <p class="section-eyebrow">{{ number }} // {{ name }}</p>
</template>

<script setup>
defineProps({
  // 段落序號，例如 '01'
  number: { type: String, required: true },
  // 段落名稱，例如 'ABOUT & THINKING'
  name: { type: String, required: true },
})
</script>

<style scoped lang="scss">
// 元件變數：--section-eyebrow-pad-x（框的左右內距，也是往左凸出的距離）、--section-eyebrow-ink（字色）
.section-eyebrow {
  --section-eyebrow-pad-x: 0.857em; // 14px 時約 12px
  --section-eyebrow-ink: var(--color-purple-800);

  inline-size: fit-content;
  padding: 0.286em var(--section-eyebrow-pad-x); // 上下約 4px
  background-color: var(--color-page-bg);
  box-shadow: 3px 3px 0 var(--color-signal); // L 形線
  color: var(--section-eyebrow-ink);
  font-family: var(--font-mono);
  font-weight: 500;
  font-size: 0.875rem;
  line-height: calc(20 / 14);
  letter-spacing: var(--tracking-md);

  // 禁用 CSS 例外（工作單 05）：眉標擺放，用獨立屬性而非 transform
  transform-origin: left top;
  translate: calc(-1 * var(--section-eyebrow-pad-x)) 0;
  rotate: -2deg;

  // 所在區塊為深底
  [data-theme="dark"] & {
    --section-eyebrow-ink: var(--color-white);
  }
}
</style>
