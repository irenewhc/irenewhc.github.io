<!--
  SiteMenu：手機全螢幕選單（工作單 12）。只負責顯示與開關動畫；捲動與目的地由 SiteNav 處理。

  主要責任：
  1. 根為 AppDialog（原生對話框，名稱「網站選單」）＋ .grid-paper：蓋滿全螢幕（寬 100%、高 100dvh），內容放不下時在選單內捲動。
     深淺由 dark 決定（與導覽列相反，打開當下由 SiteNav 傳入），以 data-theme 標在根元素上，
     所以裡面的 ResumeButton 在深色時自動變白框。
  2. 內容四列：上方列（Logo 左、× 右，高 --nav-bottom）、四個項目（編號、名稱、目前段落的紅點，靜態不彈出）、
     伸縮空白（最少 24px）、ResumeButton（貼底）。
  3. 事件：select(id)（點項目或 Logo，id 為段落或 hero；先 select 再播關閉動畫）、
     done（關閉動畫播完；× 或 Esc 也會發出）、closed（對話框被瀏覽器強制關閉，沒有動畫）。
  4. 開關動畫（GSAP，只動 opacity；E4）：打開時淡入、關閉時淡出，時間 duration('base')、曲線 ease('standard')，
     結束後清掉寫入的樣式；關閉（playOut）播完後才發出 done，已在播時不重播。減少動態時沒有動畫、瞬間。
     ::backdrop 設為透明：瀏覽器預設的 10% 黑會在淡入時讓背後頁面暗一下（12，2026-12-14 使用者決定）。
  5. 回饋：Logo、×、項目套用與 SiteNav 相同的 hover／聚焦／按下規則（usePressHold）；項目只有名稱變色（編號與紅點不變）；
     Logo 的點同樣變空心圈。聚焦外框透明，不顯示焦點框。

  限制：
  - × 必須寫 data-dialog-start 與 tabindex="0"：前者讓打開時焦點先到 ×，後者避免 AppDialog 補 -1 而 Tab 選不到。
  - window、document 不直接使用；GSAP 只在動畫函式內（使用者操作之後）呼叫，條件與時間、曲線一律透過 useMotion。
  - 項目名稱加 text-box: trim-both ex alphabetic（12，2026-12-14 使用者決定），目前段落的紅點置中後對準小寫字母中線；不支援的瀏覽器維持原樣。
  - Logo 文字加 text-box: trim-both cap alphabetic（12，2026-12-14 使用者決定），讓點對準字母中線；不支援的瀏覽器維持現狀。
  - 選單開著時視窗寬度變成 900 以上不處理（新提議 2，記待辦）。
  - 連結網址由 SiteNav 傳入 hrefs（工作單 23，找不到頁面時為回到首頁那一段的網址）：有 hrefs 時點項目或 Logo 不攔下、不發出 select，
    由瀏覽器照連結整頁前往；沒有時為同一頁的 #段落。
  - 螢幕閱讀器念法延到網站完成後，目前只有草稿：選單 label、× 的 aria-label。
  - 禁用 CSS 例外：E1（移開時變回原色，含 Logo 的點）、E4（GSAP 寫入 opacity）、E5（擴大點擊範圍）。
-->
<template>
  <AppDialog
    ref="dialogRef"
    class="site-menu grid-paper"
    label="網站選單"
    :open="open"
    :data-theme="dark ? 'dark' : undefined"
    @close-request="finish"
    @closed="onClosed"
  >
    <div class="site-menu__inner">
      <div class="site-menu__bar">
        <a
          ref="logoEl"
          :class="['site-menu__logo', pressClass(logoPress)]"
          :href="hrefs?.hero ?? '#hero'"
          @click="onSelect($event, 'hero')"
        >
          <span class="site-menu__logo-text">{{ shortLogo ? 'IRENE C.' : 'IRENE CHENG' }}</span>
          <span class="site-menu__logo-dot" aria-hidden="true" />
        </a>
        <button
          ref="closeEl"
          :class="['site-menu__close', { 'is-quiet': quietClose }, pressClass(closePress)]"
          type="button"
          aria-label="關閉選單"
          data-dialog-start
          tabindex="0"
          @blur="quietClose = false"
          @click="finish"
        >
          <svg
            class="site-menu__close-icon"
            viewBox="5.1 5.1 13.8 13.8"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M18 6l-12 12" />
            <path d="M6 6l12 12" />
          </svg>
        </button>
      </div>

      <ul class="site-menu__list">
        <li v-for="(item, i) in menuItems" :key="item.id">
          <a
            :ref="(el) => (itemEls[i] = el)"
            :class="['site-menu__link', pressClass(itemPresses[i])]"
            :href="hrefs?.[item.id] ?? `#${item.id}`"
            @click="onSelect($event, item.id)"
          >
            <span class="site-menu__number">{{ item.number }}</span>
            <span class="site-menu__name">{{ item.navLabel }}</span>
            <span v-if="active === item.id" class="site-menu__current" aria-hidden="true" />
          </a>
        </li>
      </ul>

      <ResumeButton class="site-menu__resume" />
    </div>
  </AppDialog>
</template>

<script setup>
import { onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { gsap } from 'gsap'
import AppDialog from '@/components/AppDialog.vue'
import ResumeButton from '@/components/ResumeButton.vue'
import { useMotion, duration, ease } from '@/composables/useMotion.js'
import { usePressHold } from '@/composables/usePressHold.js'
import { sections } from '@/data/sections.js'

const props = defineProps({
  // 是否打開（由 SiteNav 控制）
  open: { type: Boolean, required: true },
  // 是否深色底（打開當下與導覽列相反）
  dark: { type: Boolean, default: false },
  // 選單 Logo 是否縮短為 IRENE C.（打開當下導覽列的樣子）
  shortLogo: { type: Boolean, default: false },
  // 目前段落 id 或 hero（紅點位置，打開當下記下）
  active: { type: String, default: 'hero' },
  // 是否用鍵盤打開：不是時，打開後自動聚焦的 × 維持原色（14 M1）
  byKeyboard: { type: Boolean, default: false },
  // 各段落的連結網址 { 段落 id: 網址 }（工作單 23，找不到頁面時由 SiteNav 傳入）；null 時為同一頁的 #段落
  hrefs: { type: Object, default: null },
})

const emit = defineEmits(['select', 'done', 'closed'])

// 選單項目：sections.js 中 navLabel 不是 null 的段落；number 為在 sections.js 的順序（兩位數）
const menuItems = sections
  .map((item, index) => ({ id: item.id, navLabel: item.navLabel, number: String(index).padStart(2, '0') }))
  .filter((item) => item.navLabel !== null)

// ---- 按下回饋（usePressHold） ----
// 每個可點元素各自一份：state 把 pressed、releasing 兩個 ref 包成 reactive，模板直接讀布林
function createPress() {
  const { pressed, releasing, attach } = usePressHold()
  return { state: reactive({ pressed, releasing }), attach }
}

// 對應 is-pressed、is-press-releasing 的 class 物件
function pressClass(press) {
  return { 'is-pressed': press.state.pressed, 'is-press-releasing': press.state.releasing }
}

const logoPress = createPress()
const closePress = createPress()
const itemPresses = menuItems.map(createPress)

// × 是否不以紅橘表示聚焦：用手指或滑鼠打開時，自動聚焦的 × 會被瀏覽器當成鍵盤聚焦而變色，所以先壓住；
// 焦點離開 × 之後恢復，之後用 Tab 選回來照樣變色（14 M1）
const quietClose = ref(false)

const logoEl = ref(null)
const closeEl = ref(null)
const itemEls = [] // 四個項目連結（依 menuItems 順序）

let detachers = [] // 登記按下事件後回傳的清除函式

// 掛載後登記按下事件（觸控也有）。副作用：加事件監聽
onMounted(() => {
  const pairs = [
    [logoPress, logoEl.value],
    [closePress, closeEl.value],
    ...itemPresses.map((press, i) => [press, itemEls[i]]),
  ]
  detachers = pairs.filter(([, el]) => el).map(([press, el]) => press.attach(el))
})

// ---- 開關動畫 ----
const dialogRef = ref(null) // AppDialog（exposed.el 是對話框元素）
let reduced = false // 減少動態：沒有動畫、瞬間（由 useMotion 更新）
let tween = null // 進行中的動畫
let outPromise = null // 進行中的關閉動畫（已在播時不重播）
let finishing = false // 已經在關閉流程中（避免 × 連按發出多次 done）

// 取得對話框元素；還沒有時回傳 null
function dialogEl() {
  return dialogRef.value?.el ?? null
}

// 停掉進行中的動畫，並清掉動畫寫入的行內樣式。副作用：改對話框元素的行內樣式
function resetMotion() {
  tween?.kill()
  tween = null
  outPromise = null
  const el = dialogEl()
  if (el) gsap.set(el, { clearProps: 'opacity' })
}

// 打開動畫：對話框已打開後，從透明淡入，結束後清掉樣式。減少動態時不播。副作用：GSAP 動畫
function playIn() {
  const el = dialogEl()
  if (!el || reduced) return
  tween?.kill()
  tween = gsap.fromTo(el, { opacity: 0 }, {
    opacity: 1,
    duration: duration('base'),
    ease: ease('standard'),
    clearProps: 'opacity',
    onComplete: () => {
      tween = null
    },
  })
}

// 關閉動畫：反向播完後 resolve；已在播時回傳同一個 Promise（不重播）；減少動態時立刻 resolve。
// 副作用：GSAP 動畫（播完後樣式保持隱藏狀態，直到對話框關閉時由 resetMotion 清掉）
function playOut() {
  if (outPromise) return outPromise
  const el = dialogEl()
  if (!el || reduced) return Promise.resolve()
  tween?.kill()
  outPromise = new Promise((resolve) => {
    tween = gsap.to(el, {
      opacity: 0,
      duration: duration('base'),
      ease: ease('standard'),
      onComplete: () => {
        tween = null
        resolve()
      },
    })
  })
  return outPromise
}

// 關閉流程：播完關閉動畫後發出 done（× 與 Esc 都走這裡；點項目時已先發出 select）。已在關閉流程中不重複
async function finish() {
  if (finishing) return
  finishing = true
  await playOut()
  emit('done')
}

// 點項目或 Logo：攔下連結，先發出 select，再走關閉流程
function onSelect(event, id) {
  if (props.hrefs) return // 找不到頁面：由瀏覽器照連結前往首頁（工作單 23）
  event.preventDefault()
  if (finishing) return
  emit('select', id)
  finish()
}

// 對話框被瀏覽器強制關閉（沒有動畫）：轉發給 SiteNav
function onClosed() {
  emit('closed')
}

// open 改變後（等 AppDialog 打開或關閉完）：打開時播進場動畫並重設關閉流程；關閉時停掉動畫、清掉樣式
watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      finishing = false
      quietClose.value = !props.byKeyboard
      playIn()
    } else {
      resetMotion()
    }
  },
  { flush: 'post' },
)

// 減少動態：沒有動畫（條件改變時重新判斷）；卸載或條件改變時停掉動畫
useMotion(['reducedMotion'], ({ reducedMotion }) => {
  reduced = reducedMotion
  return () => {
    tween?.kill()
    tween = null
  }
})

onBeforeUnmount(() => {
  detachers.forEach((detach) => detach())
  detachers = []
  tween?.kill()
})
</script>

<style scoped lang="scss">
// 紅橘狀態（E1）：文字（跟著 color）瞬間變 --color-signal，沒有過渡
@mixin signal-state {
  color: var(--color-signal);
  transition: none;
}

// Logo 的點變空心圈（E1）：底色透明、以內側 box-shadow 畫圈
@mixin ring-state {
  background-color: transparent;
  box-shadow: inset 0 0 0 var(--nav-logo-ring) var(--color-signal);
  transition: none;
}

// 點擊範圍擴大到至少 44×44（E5、白名單「擴大點擊範圍」）：relative ＋ ::before 的 absolute，
// 以元素中心向外擴大（元素本身已超過 44 的方向不縮小），不改變版面與視覺大小
@mixin tap-area {
  position: relative;

  &::before {
    content: "";
    position: absolute;
    inset-block: min(0px, calc((100% - var(--tap-min)) / 2));
    inset-inline: min(0px, calc((100% - var(--tap-min)) / 2));
  }
}

// 元件變數：--site-menu-ink（文字）、--site-menu-sub（編號）；深色（data-theme="dark"）時反轉。
// 格線透明度：深 0.6、淺 0.5（手機自動 × 0.6，由 .grid-paper 處理）
.site-menu {
  --site-menu-ink: var(--color-ink-950);
  --site-menu-sub: var(--color-purple-800);
  --grid-paper-opacity: 0.5;

  inline-size: 100%;
  block-size: 100dvh;
  overflow-y: auto;
  color: var(--site-menu-ink);

  // 遮罩透明：選單不透明、蓋滿畫面，不要瀏覽器預設的 10% 黑（12，2026-12-14 使用者決定）
  &::backdrop {
    background-color: transparent;
  }

  &[data-theme="dark"] {
    --site-menu-ink: var(--color-white);
    --site-menu-sub: var(--color-purple-300);
    --grid-paper-opacity: 0.6;
  }
}

// 四列：上方列、項目、伸縮空白（最少 24px，放不下時整個選單捲動）、履歷按鈕
.site-menu__inner {
  display: grid;
  grid-template-rows: auto auto minmax(24px, 1fr) auto;
  min-block-size: 100%;
  padding-inline: var(--gutter);
  padding-block-end: 32px;
}

.site-menu__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  block-size: var(--nav-bottom);
}

// ---- Logo（同 SiteNav 手機 Logo） ----
// 文字加 text-box（12，2026-12-14 使用者決定）：文字框剛好是大寫字母高度，點置中時對準字母中線
.site-menu__logo {
  @include tap-area;

  display: inline-flex;
  align-items: center;
  gap: 4px;
  outline: 2px solid transparent; // 聚焦外框透明（不寫 outline: none），Windows 高對比模式仍顯示外框
  color: var(--site-menu-ink);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: var(--tracking-md);
  line-height: 16px;
  text-decoration: none;
  transition: color var(--duration-fast) var(--ease-standard);

  &:focus-visible,
  &.is-pressed {
    @include signal-state;
  }

  &.is-press-releasing {
    transition: none;
  }

  &:focus-visible .site-menu__logo-dot,
  &.is-pressed .site-menu__logo-dot {
    @include ring-state;
  }

  &.is-press-releasing .site-menu__logo-dot {
    transition: none;
  }

  @include hover {
    &:hover {
      @include signal-state;
    }

    &:hover .site-menu__logo-dot {
      @include ring-state;
    }
  }
}

.site-menu__logo-text {
  // stylelint-disable-next-line property-no-unknown -- text-box 為新屬性，Stylelint 尚未收錄（工作單 12）
  text-box: trim-both cap alphabetic;
}

// Logo 的點：平常紅橘實心，對 background-color、box-shadow 加過渡（E1，移開時變回）
.site-menu__logo-dot {
  flex-shrink: 0;
  inline-size: 6px;
  block-size: 6px;
  border-radius: 50%;
  background-color: var(--color-signal);
  box-shadow: inset 0 0 0 var(--nav-logo-ring) transparent;
  transition:
    background-color var(--duration-fast) var(--ease-standard),
    box-shadow var(--duration-fast) var(--ease-standard);
}

// ---- × ----
// viewBox 已裁到線條外緣（含線寬與圓頭），所以看得到的線條右緣就是元素右緣，對齊 --gutter（X2）
.site-menu__close {
  @include tap-area;

  display: block;
  padding: 0;
  border: 0;
  outline: 2px solid transparent;
  background-color: transparent;
  color: var(--site-menu-ink);
  cursor: pointer;
  transition: color var(--duration-fast) var(--ease-standard);

  // is-quiet：用手指或滑鼠打開時，自動聚焦不變色（14 M1）；按下與 hover 照常
  &:focus-visible:not(.is-quiet),
  &.is-pressed {
    @include signal-state;
  }

  &.is-press-releasing {
    transition: none;
  }

  @include hover {
    &:hover {
      @include signal-state;
    }
  }
}

// 圖示顯示比例 22／24：viewBox 13.8 × 13.8 單位
.site-menu__close-icon {
  inline-size: calc(13.8px * 22 / 24);
  block-size: calc(13.8px * 22 / 24);
  overflow: visible; // viewBox 貼齊線條外緣，落在小數像素時邊緣會被裁平（14 M3）
}

// ---- 項目 ----
// 項目從 96px 開始（Figma），上方列 56px，所以上方留 40px
.site-menu__list {
  display: grid;
  gap: 6px;
  margin-block-start: 40px;
}

.site-menu__link {
  display: flex;
  align-items: center;
  gap: 12px;
  min-block-size: 68px; // Figma 每項高 68（12，2026-12-14 使用者決定；取代 padding-block）
  outline: 2px solid transparent;
  text-decoration: none;

  // 只有名稱變色（編號與紅點不變）
  &:focus-visible .site-menu__name,
  &.is-pressed .site-menu__name {
    @include signal-state;
  }

  &.is-press-releasing .site-menu__name {
    transition: none;
  }

  @include hover {
    &:hover .site-menu__name {
      @include signal-state;
    }
  }
}

.site-menu__number {
  flex-shrink: 0;
  inline-size: 26px; // 編號固定寬，名稱從 62px 開始（Figma；12，2026-12-14 使用者決定）
  color: var(--site-menu-sub);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 500;
  line-height: 16px;
}

.site-menu__name {
  color: var(--site-menu-ink);
  font-family: var(--font-sans);
  font-size: 2.25rem;
  font-weight: 700;
  line-height: 52px; // Figma（12，2026-12-14 使用者決定；每項高 68）
  // 文字框裁成小寫字母高度，置中後紅點對準小寫中線；Firefox 等不支援時維持原樣（12，2026-12-14 使用者決定）
  // stylelint-disable-next-line property-no-unknown -- text-box 為新屬性，Stylelint 尚未收錄（工作單 12）
  text-box: trim-both ex alphabetic;
  transition: color var(--duration-fast) var(--ease-standard);
}

// 目前段落的紅點：靜態、不彈出
.site-menu__current {
  flex-shrink: 0;
  inline-size: 10px;
  block-size: 10px;
  border-radius: 50%;
  background-color: var(--color-signal);
}

// 履歷按鈕放在第四列（貼底）；第三列是伸縮空白
.site-menu__resume {
  grid-row: 4;
}
</style>
