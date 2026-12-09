<!--
  HighlighterBrush：共用螢光筆刷元件。

  主要責任：
  1. 以預設 slot 包住文字，在文字後面疊一張筆刷圖形（span，display: inline-block，整段文字成為一個方框，
     折行時位置與寬度仍以此方框為準；可放在 h1、h2、p 內）。
     shape 有五種：slash（Hero 大斜刷）、slash-contact（Contact，同筆觸、29.9°）、about、career、project。
  2. 圖形放在元件自己的 SVG 內（<image> 引用 src/assets/brush/ 的圖形檔），
     用 <mask> 裡一條沿筆觸方向的粗線（pathLength="1"）以 stroke-dashoffset 從 1（未畫）到 0（畫滿）露出圖形。
  3. 以 defineExpose 公開四個動作：draw、show、hide、setProgress，各段用 ref 呼叫（觸發時機由各段決定）。
  4. 筆刷位置與大小只能透過四個 CSS 變數設定（各段在自己的 CSS 設定，元件內以預設值接底）：
     --brush-x、--brush-y（相對文字方框左上角的位移，預設 0）、--brush-width（寬度，預設 100%，高度依圖形比例；
     可以比文字寬，不受全站 svg 的 max-inline-size 限制）、
     --brush-height（預設不設定：高度依圖形比例；設定後高度等於該值，圖形拉伸、不鎖比例）。
     --brush-height 只在需要「長度隨文字、粗細固定」時使用（例如 Career 職稱）；有紋理的筆刷不建議設定（會被拉伸）。

  開頁狀態：index.html 在 <head> 加上 has-js；有 has-js 時開頁一律未畫（不分減少動態），等各段呼叫動作；沒有 has-js 時完整顯示。
  限制：GSAP 與 DOM 操作只在 onMounted 之後執行（vite-ssg 建置時沒有瀏覽器）。
-->
<template>
  <span class="highlighter-brush">
    <svg
      class="highlighter-brush__svg"
      :viewBox="`0 0 ${config.width} ${config.height}`"
      :style="{ aspectRatio: `${config.width} / ${config.height}` }"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <mask
          :id="maskId"
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          :width="config.width"
          :height="config.height"
        >
          <path
            ref="strokeEl"
            class="highlighter-brush__stroke"
            :d="config.path"
            :stroke-width="config.strokeWidth"
            pathLength="1"
          />
        </mask>
      </defs>
      <image
        :href="config.url"
        preserveAspectRatio="none"
        x="0"
        y="0"
        :width="config.width"
        :height="config.height"
        :mask="`url(#${maskId})`"
      />
    </svg>
    <slot />
  </span>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, useId } from 'vue'
import { gsap } from 'gsap'
import { useMotion, duration, ease } from '@/composables/useMotion.js'
import slashUrl from '@/assets/brush/brush-slash.svg'
import slashContactUrl from '@/assets/brush/brush-slash-contact.svg'
import aboutUrl from '@/assets/brush/brush-about.svg'
import careerUrl from '@/assets/brush/brush-career.svg'
import projectUrl from '@/assets/brush/brush-project.svg'

const props = defineProps({
  // 圖形種類（必填）：slash（Hero）、slash-contact（Contact）、about、career、project
  shape: { type: String, required: true },
})

// 圖形清單（與 src/assets/brush/brush-名稱.svg 一一對應）
const SHAPE_NAMES = ['slash', 'slash-contact', 'about', 'career', 'project']

// 各圖形設定：寬高與 viewBox 取自圖形檔；path 為遮罩粗線（沿筆觸方向，由左往右／左下往右上），
// strokeWidth 取足以完整蓋住圖形的粗細。
// slash 與 slash-contact 的粗線算法：取圖形路徑所有點（含曲線控制點）做主軸分析得到筆觸方向，
// 再以該方向求出外接矩形：粗線沿矩形中線、兩端各多 8、粗細 = 矩形短邊 + 16（平頭粗線即為完整矩形，
// 四個角落都被蓋住，超出 viewBox 的部分由 SVG 裁掉）。
const SHAPES = {
  slash: {
    url: slashUrl,
    width: 1222,
    height: 392,
    // 方向約 -19.1°（左下往右上）
    path: 'M20.5 358.4L1200.9 -50.7',
    strokeWidth: 393,
  },
  'slash-contact': {
    url: slashContactUrl,
    width: 1114,
    height: 328,
    // 方向約 -15.0°（左下往右上）
    path: 'M14.4 245.9L1093.8 -42.5',
    strokeWidth: 457,
  },
  about: { url: aboutUrl, width: 423, height: 63, path: 'M0 31.5H423', strokeWidth: 70 },
  career: { url: careerUrl, width: 120, height: 12, path: 'M0 6H120', strokeWidth: 14 },
  project: { url: projectUrl, width: 422, height: 53, path: 'M0 26.5H422', strokeWidth: 60 },
}

// 目前圖形的設定；shape 不在清單內時丟出錯誤
const config = computed(() => {
  if (!SHAPE_NAMES.includes(props.shape)) {
    throw new Error(
      `HighlighterBrush 的 shape 只能是：${SHAPE_NAMES.join('、')}（收到「${props.shape}」）`,
    )
  }
  return SHAPES[props.shape]
})

// 每個元件實例各自唯一的 mask id（SSR 與 hydration 一致）
const maskId = `brush-mask-${useId()}`

const strokeEl = ref(null) // 遮罩裡的粗線
let tween = null // 目前的 draw 動畫（沒有時為 null）
let reduced = false // 是否減少動態（由 useMotion 更新）
let started = false // useMotion 的 setup 是否已跑過第一次

// 立刻把筆刷畫到 p（0～1）。直接寫入 stroke-dashoffset，不經過動畫。只能在 onMounted 之後呼叫
function apply(p) {
  if (strokeEl.value) strokeEl.value.style.strokeDashoffset = String(1 - p)
}

// 中止正在畫的 draw 動畫
function stopTween() {
  if (tween) {
    tween.kill()
    tween = null
  }
}

// 取得減少動態狀態。tween 都在事件中建立（不在 setup 內），所以條件重建時不會被 revert，
// 這裡只更新旗標；第一次執行時開頁一律未畫（不分減少動態），等各段呼叫動作；
// 之後條件改變時，若正在畫且切到減少動態就直接完整。
useMotion(['reducedMotion'], ({ reducedMotion }) => {
  reduced = reducedMotion
  if (!started) {
    started = true
    apply(0)
  } else if (reduced && tween?.isActive()) {
    stopTween()
    apply(1)
  }
})

// 從頭畫到尾（duration('brush')、ease('brush')）。正在畫時忽略；減少動態時直接完整。
// 不讓 GSAP 直接動畫元素的 dashoffset：GSAP 的 CSSPlugin 會替數值加上 px 並四捨五入成整數，
// 而這裡的值只在 0～1 之間，結果前半段看不到、過半突然出現。
// 改為動畫一個普通物件的進度（0→1），每一格由 onUpdate 呼叫 apply 直接寫入（不帶單位、不四捨五入）。
function draw() {
  if (!strokeEl.value || tween?.isActive()) return
  stopTween()
  if (reduced) {
    apply(1)
    return
  }
  const progress = { value: 0 }
  tween = gsap.fromTo(
    progress,
    { value: 0 },
    {
      value: 1,
      duration: duration('brush'),
      ease: ease('brush'),
      onUpdate: () => apply(progress.value),
      onComplete: () => {
        tween = null
      },
    },
  )
}

// 立刻完整顯示（中止正在畫的動畫）
function show() {
  stopTween()
  apply(1)
}

// 立刻消失（中止正在畫的動畫）
function hide() {
  stopTween()
  apply(0)
}

// 立刻畫到 p（超出 0～1 時夾住），以最新值為準並中止正在畫的動畫；減少動態時也照比例畫
function setProgress(p) {
  const value = Number.isFinite(p) ? Math.min(1, Math.max(0, p)) : 0
  stopTween()
  apply(value)
}

onBeforeUnmount(stopTween)

defineExpose({ draw, show, hide, setProgress })
</script>

<style scoped lang="scss">
// 筆刷疊層（DESIGN.md 白名單「筆刷疊層」）：容器 relative＋isolate，筆刷 SVG absolute＋z-index -1，
// 只在元件自己的圖層範圍內畫在文字後面。位置與大小只能由四個變數設定（--brush-x、--brush-y、--brush-width、--brush-height，含預設值）。
.highlighter-brush {
  position: relative;
  display: inline-block;
  isolation: isolate;
}

.highlighter-brush__svg {
  position: absolute;
  z-index: -1;
  inset-block-start: var(--brush-y, 0);
  inset-inline-start: var(--brush-x, 0);
  inline-size: var(--brush-width, 100%);
  max-inline-size: none; // 覆蓋全站 svg 的 max-inline-size: 100%，讓筆刷可以比文字寬（出血）
  block-size: var(--brush-height, auto); // 未設定時依 aspect-ratio（inline style）算高度；設定後高度與寬度都明確，aspect-ratio 不生效，圖形拉伸
  pointer-events: none;
}

// 遮罩粗線：stroke-dasharray 1 搭配 pathLength 1；沒有 has-js 時完整顯示
.highlighter-brush__stroke {
  fill: none;
  stroke: var(--color-white);
  stroke-dasharray: 1;
  stroke-dashoffset: 0;
}

// 有 has-js 時開頁一律未畫（不分減少動態），等各段呼叫動作；沒有 has-js 時維持上面的完整顯示
// 整個選擇器包在 :global() 內，否則 Vue 會丟掉後半段（:global(.has-js) .x 只會剩 .has-js）
:global(.has-js .highlighter-brush__stroke) {
  stroke-dashoffset: 1;
}
</style>
