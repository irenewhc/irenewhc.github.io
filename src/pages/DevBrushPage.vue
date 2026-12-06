<!--
  DevBrushPage：HighlighterBrush 的開發用測試頁（網址 /dev/brush/，只在 npm run dev 存在，build 不產生）。

  主要責任：
  1. 五種圖形各一段示意文字（樣式對齊 Figma），可按 draw／show／hide、拖 setProgress 滑桿、調整四個 CSS 變數（px／em／%），並可一鍵套用 Figma 擺放數值；slash-contact 為深色底。
  2. About 捲動模擬：三題依頁面捲動計算進度呼叫 setProgress；捲過閱讀區上緣後整題降到 30% 透明度。
  3. Career 節點模擬：點擊或 hover（含鍵盤聚焦）新節點時 draw()、舊節點 hide()。
  4. 01 共用動態（useMotion）的檢查區：外掛是否註冊、依條件建立與重建、Token 讀值、ease('pop') 曲線。
  只供使用者與驗收 Agent 手動確認，不屬於正式網站。
-->
<template>
  <main class="dev-brush">
    <h1 class="dev-brush__title">HighlighterBrush 測試頁</h1>

    <section class="dev-brush__section">
      <h2 class="dev-brush__heading">1. 五種圖形</h2>
      <article
        v-for="sample in samples"
        :key="sample.key"
        class="dev-brush__sample"
        :data-theme="sample.dark ? 'dark' : null"
      >
        <p :class="['dev-brush__text', `dev-brush__text--${sample.key}`]">
          <HighlighterBrush
            :ref="(el) => (brushRefs[sample.key] = el)"
            :shape="sample.shape"
            :style="brushStyle(sample.key)"
          >
            <template v-if="sample.key === 'slash'">QUESTION<br />FIRST.</template>
            <template v-else-if="sample.key === 'slash-contact'">ANY<br />QUESTION<span class="dev-brush__big">?</span></template>
            <template v-else-if="sample.key === 'project'">如何讓第一次來的人，<br />三秒內看懂品牌？</template>
            <template v-else>{{ sample.text }}</template>
          </HighlighterBrush>
        </p>
        <div class="dev-brush__controls">
          <button class="dev-brush__button" type="button" @click="brushRefs[sample.key]?.draw()">draw</button>
          <button class="dev-brush__button" type="button" @click="brushRefs[sample.key]?.show()">show</button>
          <button class="dev-brush__button" type="button" @click="brushRefs[sample.key]?.hide()">hide</button>
          <label class="dev-brush__field">
            setProgress {{ controls[sample.key].p }}
            <input
              v-model.number="controls[sample.key].p"
              type="range"
              min="0"
              max="1"
              step="0.01"
              @input="brushRefs[sample.key]?.setProgress(controls[sample.key].p)"
            />
          </label>
          <label v-for="field in fields" :key="field.name" class="dev-brush__field">
            {{ field.label }}
            <span class="dev-brush__pair">
              <input v-model.number="controls[sample.key][field.name]" type="number" step="0.001" />
              <select v-model="controls[sample.key][`${field.name}Unit`]">
                <option v-for="unit in units" :key="unit" :value="unit">{{ unit }}</option>
              </select>
            </span>
          </label>
        </div>
        <div class="dev-brush__controls">
          <button
            v-for="preset in sample.presets"
            :key="preset.label"
            class="dev-brush__button"
            type="button"
            @click="applyPreset(sample.key, preset.value)"
          >
            套用 Figma 數值{{ preset.label }}
          </button>
        </div>
      </article>
    </section>

    <section class="dev-brush__section">
      <h2 class="dev-brush__heading">2. About 捲動模擬（手機排法）</h2>
      <p class="dev-brush__note">
        往下捲動：每題進入閱讀區時筆刷依位置逐步畫出；捲過閱讀區上緣後整題（含筆刷）降到 30% 透明度。
      </p>
      <div class="dev-brush__about">
        <p
          v-for="(question, i) in aboutQuestions"
          :key="question"
          :class="['dev-brush__about-item', { 'is-faded': aboutFaded[i] }]"
        >
          <HighlighterBrush :ref="(el) => (aboutBrushes[i] = el)" shape="about">{{ question }}</HighlighterBrush>
        </p>
      </div>
    </section>

    <section class="dev-brush__section">
      <h2 class="dev-brush__heading">3. Career 節點模擬</h2>
      <p class="dev-brush__note">滑鼠移入、點擊或鍵盤聚焦新節點：新節點 draw()，舊節點 hide()。</p>
      <ul class="dev-brush__career">
        <li v-for="(title, i) in careerTitles" :key="title" class="dev-brush__career-item">
          <button
            class="dev-brush__button"
            type="button"
            @mouseenter="activateCareer(i)"
            @focus="activateCareer(i)"
            @click="activateCareer(i)"
          >
            <HighlighterBrush
              :ref="(el) => (careerBrushes[i] = el)"
              class="dev-brush__career-title"
              shape="career"
              :style="careerBrushStyle"
            >{{ title }}</HighlighterBrush>
          </button>
        </li>
      </ul>
    </section>

    <section class="dev-brush__section">
      <h2 class="dev-brush__heading">4. 共用動態檢查（useMotion）</h2>
      <div class="dev-brush__checks">
        <div class="dev-brush__check">
          <h3 class="dev-brush__subheading">外掛註冊</h3>
          <ul class="dev-brush__list">
            <li v-for="(ok, name) in plugins" :key="name">{{ name }}：{{ ok ? '已註冊' : '未註冊' }}</li>
          </ul>
        </div>
        <div class="dev-brush__check">
          <h3 class="dev-brush__subheading">只挑 ['hover']</h3>
          <p>setup 執行次數：{{ hoverRuns }}（hover 條件：{{ hoverFlag }}）</p>
          <p class="dev-brush__note">切換 reduced-motion 時此次數不應增加。</p>
        </div>
        <div class="dev-brush__check">
          <h3 class="dev-brush__subheading">只挑 ['reducedMotion']</h3>
          <p>setup 執行次數：{{ reducedRuns }}（reducedMotion 條件：{{ reducedFlag }}）</p>
          <p class="dev-brush__note">切換 reduced-motion 時此次數應加 1；hover 的不變。</p>
        </div>
        <div class="dev-brush__check">
          <h3 class="dev-brush__subheading">Token 讀值</h3>
          <p>duration('brush')：{{ tokens.brush }} 秒</p>
          <p>duration('brush-delay')：{{ tokens.delay }} 秒</p>
          <button class="dev-brush__button" type="button" @click="refreshTokens">重新讀取</button>
        </div>
        <div class="dev-brush__check">
          <h3 class="dev-brush__subheading">ease('pop') 曲線</h3>
          <div class="dev-brush__track" ref="trackEl">
            <span class="dev-brush__dot" ref="dotEl"></span>
          </div>
          <button class="dev-brush__button" type="button" @click="moveDot">移動</button>
        </div>
      </div>
    </section>
  </main>
</template>

<script setup>
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { gsap } from 'gsap'
import HighlighterBrush from '@/components/HighlighterBrush.vue'
import { useMotion, duration, ease } from '@/composables/useMotion.js'

// ---- 1. 五種圖形 ----
// 示意文字清單；presets 為工作單〈Figma 擺放對照〉的數值（單位 em），key 同時是文字樣式的 class 後綴；slash-contact 為深色底
const samples = [
  {
    key: 'slash',
    shape: 'slash',
    text: 'QUESTION FIRST.',
    dark: false,
    presets: [
      { label: '（桌機）', value: { x: -0.064, y: 0.53, width: 5.819 } },
      { label: '（手機）', value: { x: -0.064, y: 0.53, width: 5.569 } },
    ],
  },
  {
    key: 'slash-contact',
    shape: 'slash-contact',
    text: 'ANY QUESTION?',
    dark: true,
    presets: [
      { label: '（桌機）', value: { x: -0.248, y: 0.585, width: 7.423 } },
      { label: '（手機）', value: { x: -0.248, y: 0.585, width: 7.065 } },
    ],
  },
  {
    key: 'about',
    shape: 'about',
    text: '為什麼要為什麼？',
    dark: false,
    presets: [{ label: '', value: { x: 0.711, y: 0.394, width: 7.034 } }],
  },
  {
    key: 'career',
    shape: 'career',
    text: '前端工程師',
    dark: false,
    presets: [{ label: '（手機）', value: { x: -0.25, y: 0.95, width: 120, widthUnit: '%', height: 0.6 } }],
  },
  {
    key: 'project',
    shape: 'project',
    text: '如何讓第一次來的人，三秒內看懂品牌？',
    dark: false,
    presets: [{ label: '', value: { x: 0.548, y: 0.913, width: 10.547 } }],
  },
]
const units = ['px', 'em', '%']
const fields = [
  { name: 'x', label: '--brush-x' },
  { name: 'y', label: '--brush-y' },
  { name: 'width', label: '--brush-width' },
  { name: 'height', label: '--brush-height（留空＝不設定）' },
]
const brushRefs = {} // key → HighlighterBrush 實例
// 每個示意的調整值：三個 CSS 變數的數值與單位，以及 setProgress 滑桿值
const controls = reactive(
  Object.fromEntries(
    samples.map((s) => [
      s.key,
      { x: 0, xUnit: 'px', y: 0, yUnit: 'px', width: 100, widthUnit: '%', height: '', heightUnit: 'px', p: 0 },
    ]),
  ),
)

// 把調整欄位換成筆刷的三個 CSS 變數
function brushStyle(key) {
  const c = controls[key]
  const style = {
    '--brush-x': `${c.x}${c.xUnit}`,
    '--brush-y': `${c.y}${c.yUnit}`,
    '--brush-width': `${c.width}${c.widthUnit}`,
  }
  // 高度欄位留空（或非數字）＝不設定，筆刷依圖形比例算高度
  if (c.height !== '' && c.height !== null && Number.isFinite(Number(c.height))) {
    style['--brush-height'] = `${c.height}${c.heightUnit}`
  }
  return style
}

// 套用 Figma 擺放數值（單位預設 em；寬度可用 widthUnit 指定，例如 Career 為 %）
function applyPreset(key, value) {
  Object.assign(controls[key], {
    x: value.x,
    xUnit: 'em',
    y: value.y,
    yUnit: 'em',
    width: value.width,
    widthUnit: value.widthUnit ?? 'em',
    height: value.height ?? '',
    heightUnit: 'em',
  })
}

// ---- 2. About 捲動模擬 ----
const aboutQuestions = ['為什麼要為什麼？', '如何讓第一次來的人，三秒內看懂品牌？', '示意文字：第三題']
const aboutBrushes = [] // 每題的筆刷實例（根元素即文字方框）
const aboutFaded = reactive(aboutQuestions.map(() => false)) // 每題是否已捲過閱讀區

// 依頁面捲動位置計算每題進度並更新筆刷與淡出狀態；以文字本身（筆刷根元素）的方框計算，不含段落的 padding。
// 進度：文字上緣從視窗 75% 高度處走到 45% 高度處，由 0 到 1；文字下緣高於視窗 35% 高度時整題變淡
function updateAbout() {
  const vh = window.innerHeight
  aboutBrushes.forEach((brush, i) => {
    if (!brush) return
    const rect = brush.$el.getBoundingClientRect()
    const p = Math.min(1, Math.max(0, (vh * 0.75 - rect.top) / (vh * 0.3)))
    brush.setProgress(p)
    aboutFaded[i] = rect.bottom < vh * 0.35
  })
}

// ---- 3. Career 節點模擬 ----
const careerTitles = ['大型活動統籌', '跨部門協調', '品牌活動企劃', '前端開發', '設計系統']
const careerBrushes = []
// 職稱的筆刷擺放：x、y 為工作單〈Figma 擺放對照〉Career 手機值（em 以職稱 20px 字級為準）；寬度為職稱文字寬的 120%、高度固定 0.6em（長度隨文字、粗細固定）
const careerBrushStyle = { '--brush-x': '-0.25em', '--brush-y': '0.95em', '--brush-width': '120%', '--brush-height': '0.6em' }
let activeCareer = -1 // 目前有筆刷的節點

// 啟用某節點：舊節點 hide()、新節點 draw()；已是目前節點時不重複
function activateCareer(i) {
  if (i === activeCareer) return
  careerBrushes[activeCareer]?.hide()
  activeCareer = i
  careerBrushes[i]?.draw()
}

// ---- 4. 共用動態檢查 ----
const hoverRuns = ref(0)
const hoverFlag = ref('—')
const reducedRuns = ref(0)
const reducedFlag = ref('—')
const plugins = reactive({
  ScrollTrigger: false,
  Observer: false,
  SplitText: false,
  '自訂曲線（qf-standard）': false,
  '自訂曲線（qf-pop）': false,
})
const tokens = reactive({ brush: '—', delay: '—' })
const trackEl = ref(null)
const dotEl = ref(null)
let dotTween = null
let dotAtEnd = false

// 兩個區塊各自只挑一個條件；setup 只記錄次數與條件值，不建立動畫
useMotion(['hover'], ({ hover }) => {
  hoverRuns.value += 1
  hoverFlag.value = String(hover)
})
useMotion(['reducedMotion'], ({ reducedMotion }) => {
  reducedRuns.value += 1
  reducedFlag.value = String(reducedMotion)
  refreshTokens()
})

// 重新讀取外掛註冊狀態與時間 Token（減少動態時 duration 會是 0）。只能在 onMounted 之後呼叫
function refreshTokens() {
  const globals = gsap.core.globals()
  plugins.ScrollTrigger = 'ScrollTrigger' in globals
  plugins.Observer = 'Observer' in globals
  plugins.SplitText = 'SplitText' in globals
  // 自訂曲線是否已建立：與一個不存在的曲線名稱比較（不存在時 GSAP 會退回預設曲線）
  const fallback = gsap.parseEase('qf-not-exist')
  plugins['自訂曲線（qf-standard）'] = gsap.parseEase('qf-standard') !== fallback
  plugins['自訂曲線（qf-pop）'] = gsap.parseEase('qf-pop') !== fallback
  tokens.brush = String(duration('brush'))
  tokens.delay = String(duration('brush-delay'))
}

// 用 ease('pop') 把圓點在軌道上來回移動（GSAP 寫入 transform）
function moveDot() {
  if (!trackEl.value || !dotEl.value) return
  dotTween?.kill()
  const distance = trackEl.value.clientWidth - dotEl.value.offsetWidth
  dotAtEnd = !dotAtEnd
  dotTween = gsap.to(dotEl.value, {
    x: dotAtEnd ? distance : 0,
    duration: duration('brush'),
    ease: ease('pop'),
  })
}

onMounted(() => {
  refreshTokens()
  updateAbout()
  window.addEventListener('scroll', updateAbout, { passive: true })
  window.addEventListener('resize', updateAbout)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateAbout)
  window.removeEventListener('resize', updateAbout)
  dotTween?.kill()
})
</script>

<style scoped lang="scss">
.dev-brush {
  display: flex;
  flex-direction: column;
  gap: 3rem;
  padding-block: 2rem;
  background-color: var(--color-page-bg);
  color: var(--color-ink-950);
  font-family: var(--font-sans);
}

// 頁面不加左右內距，讓 Hero、Contact 示範的文字區塊能滿版（與正式段落一致，只留 var(--gutter) 內距）；
// 其他區塊各自加上左右內距
.dev-brush__title,
.dev-brush__heading,
.dev-brush__note,
.dev-brush__about,
.dev-brush__career,
.dev-brush__checks,
.dev-brush__controls {
  padding-inline: var(--gutter);
}

.dev-brush__title {
  font-size: 1.5rem;
}

.dev-brush__section {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.dev-brush__heading {
  font-size: 1.25rem;
}

.dev-brush__subheading {
  font-size: 1rem;
}

.dev-brush__note {
  color: var(--color-purple-800);
  font-size: 0.875rem;
}

.dev-brush__sample {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding-block: 1.5rem;

  &[data-theme="dark"] {
    background-color: var(--color-page-bg);
    color: var(--color-white);
  }
}

.dev-brush__text {
  padding: 1rem var(--gutter) 3rem;
  font-weight: 900;
  line-height: 1.2;
}

// 示意文字樣式對齊 Figma（em 擺放數值以此字級為準；測試頁專用，字級直接寫 px）
.dev-brush__text--slash {
  font-size: var(--display-hero);
  line-height: 1;
  letter-spacing: -0.03em;
  overflow-x: clip; // 只裁左右超出畫面的筆刷（出血），垂直方向保持可見
}

.dev-brush__text--slash-contact {
  font-size: var(--display-contact);
  line-height: 1.067;
  letter-spacing: -0.027em;
  white-space: nowrap;
  overflow-x: clip; // 只裁左右超出畫面的筆刷（出血），垂直方向保持可見
}

.dev-brush__text--about {
  font-size: 24px;
  line-height: 1.2;

  @include mq(nav) {
    font-size: 60px;
  }
}

.dev-brush__text--project {
  font-size: 24px;
  line-height: 1.4;

  @include mq(nav) {
    font-size: 40px;
  }
}

.dev-brush__text--career {
  font-size: 20px;
  font-weight: 700;
}

.dev-brush__big {
  font-size: 1.45em;
  line-height: 0; // 「?」放大但不撐高行距
}

.dev-brush__career-title {
  font-size: 20px;
  font-weight: 700;
}

.dev-brush__pair {
  display: flex;
  gap: 0.25rem;
}

.dev-brush__controls {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 0.75rem;
}

.dev-brush__field {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  font-family: var(--font-mono);
  font-size: 0.75rem;
}

.dev-brush__button {
  padding: 0.5em 1em;
  border: 1px solid currentcolor;
  background-color: var(--color-white);
  color: var(--color-ink-950);
  font-family: var(--font-mono);
  font-size: 0.875rem;
  cursor: pointer;

  // hover 的同一樣式同時套用到 :focus-visible（:focus-visible 不包在 hover mixin 內）
  &:focus-visible {
    background-color: var(--color-purple-50);
    outline: 2px solid var(--color-signal);
    outline-offset: 2px;
  }

  @include hover {
    &:hover {
      background-color: var(--color-purple-50);
    }
  }
}

.dev-brush__about {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.dev-brush__about-item {
  padding-block: 30dvh;
  font-size: 1.5rem;
  font-weight: 900;
  transition: opacity var(--duration-base);

  &.is-faded {
    opacity: 0.3;
  }
}

.dev-brush__career {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
  padding-block: 0;
  list-style: none;
}

.dev-brush__checks {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
}

.dev-brush__check {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1rem;
  border: 1px solid var(--color-grid);
  font-size: 0.875rem;
}

.dev-brush__list {
  padding: 0;
  list-style: none;
}

.dev-brush__track {
  display: flex;
  align-items: center;
  padding: 4px;
  border: 1px solid var(--color-grid);
}

.dev-brush__dot {
  inline-size: 24px;
  block-size: 24px;
  border-radius: 50%;
  background-color: var(--color-signal);
}
</style>
