<!--
  ProjectCard：作品長卷上的一張作品卡（工作單 14；Figma Project Card 2:43）。

  主要責任：
  1. 整張卡是一個 RouterLink，連到 /projects/代號/（點了只改網址，作品浮層由 ProjectsSection 依路由打開（工作單 15））。
     內容依序為：編號「#1」與作品名、分隔線、[ THE QUESTION ] 標籤、問句、說明（最多 3 行）、技術標籤與 ↗（固定右下）。
     資料一律以文字插值顯示；問句可含一個換行，以 white-space: pre-line 顯示。
  2. 散落：由父層傳入 scatter（{ level, jitter, tilt }）；
     本元件只把三個數字寫成 CSS 變數（--scatter-level、--scatter-jitter、--scatter-tilt），
     實際位移與角度由 CSS 的 transform: translateY() rotate() 算（錯落高度與 jitter 的 px 由父層以 --projects-scatter-step、
     --projects-scatter-jitter 設定）。scatter 為 null（尚未算出、沒有 JS）時不寫任何樣式，所以預先產生的 HTML 與第一次 client render 相同。
  3. 膠帶：每張都有，100×28、螢光黃 90%、斜 -4°、左 34、上凸出（--project-tape-lift，預設 17.5px，矮螢幕由父層縮小）；裝飾，aria-hidden。
  4. hover（只在可 hover 的裝置）與 :focus-visible：底色淡紫、右上角出現紅點；瞬間變化，沒有過渡。
     紅點用 Grid 疊在同一格（不用定位）。聚焦時另有 2px 墨紫焦點框。
  5. lifted（工作單 15）：作品浮層從這張卡片打開期間為 true，加上 is-lifted（opacity: 0，保留版位與焦點；不用 visibility: hidden，
     它會讓卡片接不到焦點）；關閉動畫後段、浮層開始淡出時由父層改回 false。
  限制：
  - 禁用 CSS 例外 E2（工作單 14 批准）：膠帶 position: absolute＋transform: rotate(-4deg)。
    膠帶的定位容器是卡片本身，所以卡片根元素有 position: relative（屬同一個例外，沒有它膠帶沒有定位基準）。
  - 白名單「作品卡散落」：卡片根元素的 transform: translateY() rotate()。
  - 卡片寬由 --project-card-width（父層設定，不是 Token）決定；不設固定高度，同一列等高由父層（Grid／Flex stretch）決定。
  - 元件變數（不是 Token）：--project-card-width、--project-card-pad-top、--project-card-pad-bottom、--project-card-question-size、
    --project-card-question-line、--project-card-foot-gap、--project-tape-lift、--projects-scatter-step、--projects-scatter-jitter；沒有設定時用本檔的預設值（桌機完整尺寸）。
  - 不碰瀏覽器 API，vite-ssg 預先產生的 HTML 可直接輸出。
  - 螢幕閱讀器名稱：結構必要的草稿（整張卡的文字內容即連結名稱），正式念法延到網站完成後。
-->
<template>
  <RouterLink :class="['project-card', { 'is-lifted': lifted }]" :to="`/projects/${project.id}/`" :style="scatterStyle">
    <span class="project-card__tape" aria-hidden="true"></span>
    <span class="project-card__dot" aria-hidden="true"></span>
    <span class="project-card__body">
      <span class="project-card__head">
        <span class="project-card__number">#{{ index + 1 }}</span>
        <span class="project-card__name">{{ project.name }}</span>
      </span>
      <span class="project-card__label">[ THE QUESTION ]</span>
      <span class="project-card__question">{{ project.question }}</span>
      <span class="project-card__description">{{ project.description }}</span>
      <span class="project-card__foot">
        <span class="project-card__tags">{{ project.tags.join(' · ') }}</span>
        <span class="project-card__arrow" aria-hidden="true">↗</span>
      </span>
    </span>
  </RouterLink>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps({
  // 作品資料（src/data/projects.js 的一筆）
  project: { type: Object, required: true },
  // 第幾張（0 起算），顯示為「#1」
  index: { type: Number, required: true },
  // 散落結果 { level, jitter, tilt }；null 表示尚未算出，不寫樣式
  scatter: { type: Object, default: null },
  // 作品浮層從這張卡片打開期間為 true（卡片變透明、保留版位與焦點）
  lifted: { type: Boolean, default: false },
})

// 把散落三個數字寫成 CSS 變數；沒有散落時回傳 undefined（不輸出 style 屬性）
const scatterStyle = computed(() => {
  if (!props.scatter) return undefined
  return {
    '--scatter-level': String(props.scatter.level),
    '--scatter-jitter': props.scatter.jitter.toFixed(3),
    '--scatter-tilt': props.scatter.tilt.toFixed(2),
  }
})
</script>

<style scoped lang="scss">
// 卡片外觀在 hover 與 :focus-visible 共用（hover 只在可 hover 的裝置，聚焦不依賴 hover 條件）
@mixin project-card-active {
  background-color: var(--color-purple-50);

  .project-card__dot {
    visibility: visible;
  }
}

// 卡片根元素：一格 Grid，內容與紅點疊在同一格（grid-area: 1 / 1），不用定位疊放紅點。
// position: relative 是膠帶的定位容器（禁用 CSS 例外 E2）；
// transform 為散落（白名單「作品卡散落」）：位移＝級別 × 錯落 ＋ jitter × 微調，角度＝tilt 度
.project-card {
  --project-card-shift: calc(var(--scatter-level, 0) * var(--projects-scatter-step, 45px) + var(--scatter-jitter, 0) * var(--projects-scatter-jitter, 10px));

  position: relative; // 膠帶的定位容器（E2）
  display: grid;
  inline-size: var(--project-card-width);
  border: 1.4px solid var(--color-ink-950);
  background-color: var(--color-white);
  color: var(--color-ink-950);
  text-decoration: none;
  transform: translateY(var(--project-card-shift)) rotate(calc(var(--scatter-tilt, 0) * 1deg));

  &:focus-visible {
    outline: 2px solid var(--color-ink-950);
    outline-offset: 2px;

    @include project-card-active;
  }

  // 浮層從這張打開期間：透明（不用 visibility: hidden，卡片要接得到焦點，關閉後才能還焦點）
  &.is-lifted {
    opacity: 0;
  }

  @include hover {
    &:hover {
      @include project-card-active;
    }
  }
}

// 內容區：內距 上 48／左右 28／下 28（矮螢幕由父層縮小上下），欄向排列，最下方的技術標籤列用 auto 外距推到底（同列等高時貼底）
.project-card__body {
  grid-area: 1 / 1;
  display: flex;
  flex-direction: column;
  padding-block: var(--project-card-pad-top, 48px) var(--project-card-pad-bottom, 28px);
  padding-inline: 28px;
}

// 紅點：右上角，10px（Figma 約 17，使用者實看後縮小），距上、距右 20，用 Grid 對齊（justify-self／align-self＋正值外距），不用定位；平常 visibility: hidden
.project-card__dot {
  grid-area: 1 / 1;
  place-self: start end;
  inline-size: 10px;
  block-size: 10px;
  margin-block-start: 20px;
  margin-inline-end: 20px;
  border-radius: 50%;
  background-color: var(--color-signal);
  visibility: hidden;
}

// 膠帶（禁用 CSS 例外 E2）：100×28、螢光黃 90%、斜 -4°、左 34、上凸出
.project-card__tape {
  position: absolute;
  inset-block-start: calc(var(--project-tape-lift, 17.5px) * -1);
  inset-inline-start: 34px;
  inline-size: 100px;
  block-size: 28px;
  background-color: var(--color-highlight);
  opacity: 0.9;
  transform: rotate(-4deg);
}

// 編號與作品名（Mono Bold 18、字距小、紫 800）：編號與名稱間距 22；底下 19 → 分隔線 1px → 16
.project-card__head {
  display: flex;
  align-items: baseline;
  gap: 22px;
  padding-block-end: 19px;
  border-block-end: 1px solid var(--color-grid);
  font-family: var(--font-mono);
  font-size: 1.125rem;
  font-weight: 700;
  line-height: 24px;
  letter-spacing: var(--tracking-sm);
  color: var(--color-purple-800);
}

// 編號不換行、不壓縮（名稱長時只有名稱換行）
.project-card__number {
  flex: none;
  white-space: nowrap;
}

// [ THE QUESTION ]（Mono Regular 16／24、字距小）：分隔線下 16、問句上 8
.project-card__label {
  margin-block-start: 16px;
  font-family: var(--font-mono);
  font-size: 1rem;
  font-weight: 400;
  line-height: 24px;
  letter-spacing: var(--tracking-sm);
}

// 問句（TC Bold）：900 以下 20／28；900 以上 32／44（釘住模式矮螢幕由父層漸變）；\n 換行；不截斷
.project-card__question {
  margin-block-start: 8px;
  font-size: 1.25rem;
  font-weight: 700;
  line-height: 28px;
  white-space: pre-line;

  @include mq(nav) {
    font-size: var(--project-card-question-size, 2rem);
    line-height: var(--project-card-question-line, 44px);
  }
}

// 說明（TC Regular 16／24、墨紫）：最多 3 行
.project-card__description {
  display: -webkit-box;
  margin-block-start: 16px;
  overflow: hidden;
  font-size: 1rem;
  font-weight: 400;
  line-height: 24px;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
}

// 技術標籤與 ↗：標籤在左（過長換行），↗ 固定右下；auto 外距把這一列推到卡片底部。
// 與說明的距離由父層設定（桌機 47、矮螢幕收到 16）
.project-card__foot {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: end;
  gap: 12px;
  margin-block-start: auto;
  padding-block-start: var(--project-card-foot-gap, 16px);
}

// 技術標籤（Mono Medium 16、紫 800，以「 · 」連接）
.project-card__tags {
  font-family: var(--font-mono);
  font-size: 1rem;
  font-weight: 500;
  line-height: 24px;
  color: var(--color-purple-800);
  word-break: keep-all; // 只在標籤之間換行，不拆開中文標籤
}

// ↗（TC Bold 24）
.project-card__arrow {
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 24px;
}
</style>
