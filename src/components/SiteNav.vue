<!--
  SiteNav：全站導覽列（工作單 12）。桌機（900 以上）與手機（900 以下）兩種列放在同一個根元素裡，用 CSS 切換顯示。

  主要責任：
  1. 疊層：根元素 <header class="site-nav"> 是 Grid，淺色底、深色底、桌機列、手機列全放在同一格（grid-area: 1 / 1），
     以 DOM 順序疊；不使用定位。高度 --nav-bottom。黏住與圖層（--z-nav）由 HomePage 負責。
     深色時根元素加 is-dark（不標 data-theme：選單在它的 DOM 底下，標了會讓選單內的 ResumeButton 變白框）。
  2. 底色：離開頁首後淡入（淺色底＝離開頁首且不在深色段；深色底＝離開頁首且在深色段），回到頁首淡出；
     兩層底各自 opacity 過渡 --duration-base，桌機、手機都沒有下框線（12，2026-12-14 使用者決定）。
     透明度、模糊、Logo 圓圈線寬都讀 Token（--nav-bg-opacity-light／-dark、--nav-blur、--nav-logo-ring）。
     桌機列、手機列各自 isolation: isolate，依 DOM 順序疊在底色之上（否則非定位的文字會被有 backdrop-filter 的底色蓋住）。
     桌機列在 --nav-bottom（80px）裡垂直置中（12，2026-12-14 使用者決定，取代 Figma 的「放在下半部」）。
  3. 顯示段落 shown＝pending ?? 段落偵測的 current：點導覽列、Logo 後立刻標示目的地（pending），
     smoothScroll 回傳後清掉，改回實際段落；以編號 seq 避免舊的呼叫清掉新的目的地。
     桌機：目前段落的連結加粗、右側紅點彈出（Hero 不標示）；手機：Logo 在非 Hero 時縮短，並顯示「NN /」換行「NAME」。
  4. 回饋：Logo、連結、CV、漢堡 hover／聚焦／按下（usePressHold）瞬間紅橘，移開時以 --duration-fast 變回；
     Logo 的點同時變空心圈；聚焦外框透明，不顯示焦點框。
  5. 選單：點漢堡記下打開當下的狀態（深淺相反、Logo 長短、目前段落）後打開 SiteMenu；
     SiteMenu 發出 select（點項目或選單 Logo）時先標示目的地，done（關閉動畫播完）時先關閉選單、焦點回到漢堡，
     再平滑捲動並把焦點移到段落。選單只負責畫面，捲動與目的地都在這裡。
  6. 找不到頁面（工作單 23，路由名稱 not-found）：Logo、連結、選單項目改為回到首頁那一段的網址（homeHrefs，首頁網址取自
     router.resolve，含 base），點了由瀏覽器整頁前往首頁（頁面上找不到段落，goTo 不攔下；選單收到 hrefs 也不攔下）。
     其他頁面維持同一頁的 #段落。這頁段落偵測沒有啟動，store 為預設值，所以不標示目前段落。

  限制：
  - 只讀段落偵測的 store（current、isDark、isScrolled）；捲動邏輯只在這裡，不新增共用程式。
  - window、document 只在事件處理與 onMounted 之後使用（vite-ssg 建置時沒有瀏覽器）。
  - 螢幕閱讀器念法延到網站完成後，目前只有結構上必要的草稿（漢堡 aria-label）。
  - Logo 文字加 text-box: trim-both cap alphabetic（12，2026-12-14 使用者決定）：文字框剛好是大寫字母高度，點置中時對準字母中線；
    不支援的瀏覽器（Firefox 等）維持現狀。
  - 禁用 CSS 例外（工作單 12 E1～E5）：E1 移開時變回原色（含 Logo 點的 background-color 與 box-shadow）、E2 深色反轉過渡、
    E3 桌機紅點彈出（::after 的 transform: scale，只在變成目前段落時有過渡）、E5 擴大點擊範圍（relative ＋ ::before 的 absolute）。
-->
<template>
  <header :class="['site-nav', { 'is-dark': store.isDark }]">
    <span :class="['site-nav__bg', 'site-nav__bg--light', { 'is-visible': lightVisible }]" aria-hidden="true" />
    <span :class="['site-nav__bg', 'site-nav__bg--dark', { 'is-visible': darkVisible }]" aria-hidden="true" />

    <!-- 桌機列（900 以上） -->
    <div class="site-nav__desktop">
      <a
        ref="logoDesktopEl"
        :class="['site-nav__logo', pressClass(logoDesktopPress)]"
        :href="hrefOf('hero')"
        @click="onLinkClick($event, 'hero')"
      >
        <span class="site-nav__logo-text">{{ LOGO_FULL }}</span>
        <span class="site-nav__dot" aria-hidden="true" />
      </a>
      <div class="site-nav__right">
        <nav class="site-nav__links">
          <a
            v-for="(item, i) in navItems"
            :key="item.id"
            :ref="(el) => (linkEls[i] = el)"
            :class="['site-nav__link', { 'is-current': shown === item.id }, pressClass(linkPresses[i])]"
            :href="hrefOf(item.id)"
            @click="onLinkClick($event, item.id)"
          >
            {{ item.navLabel }}
          </a>
        </nav>
        <a
          ref="cvDesktopEl"
          :class="['site-nav__cv', pressClass(cvDesktopPress)]"
          :href="resume.url"
          :download="resume.downloadName"
        >
          CV
          <DownloadIcon />
        </a>
      </div>
    </div>

    <!-- 手機列（900 以下） -->
    <div class="site-nav__mobile">
      <a
        ref="logoMobileEl"
        :class="['site-nav__logo', 'site-nav__logo--mobile', pressClass(logoMobilePress)]"
        :href="hrefOf('hero')"
        @click="onLinkClick($event, 'hero')"
      >
        <span class="site-nav__logo-text">{{ mobileLogoText }}</span>
        <span class="site-nav__dot site-nav__dot--small" aria-hidden="true" />
      </a>
      <p v-if="status" class="site-nav__status">{{ status.number }} /<br />{{ status.name }}</p>
      <span class="site-nav__spacer" />
      <div class="site-nav__actions">
        <a
          ref="cvMobileEl"
          :class="['site-nav__cv', 'site-nav__cv--small', pressClass(cvMobilePress)]"
          :href="resume.url"
          :download="resume.downloadName"
        >
          CV
          <DownloadIcon />
        </a>
        <button
          ref="burgerEl"
          :class="['site-nav__burger', { 'is-quiet': quietBurger }, pressClass(burgerPress)]"
          type="button"
          aria-label="選單"
          @blur="quietBurger = false"
          @click="openMenu"
        >
          <svg
            class="site-nav__burger-icon"
            viewBox="3.1 7.1 17.8 9.8"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M4 8l16 0" />
            <path d="M4 16l16 0" />
          </svg>
        </button>
      </div>
    </div>

    <SiteMenu
      :open="menuOpen"
      :dark="menuDark"
      :short-logo="menuShortLogo"
      :active="menuActive"
      :by-keyboard="menuByKeyboard"
      :hrefs="homeHrefs"
      @select="onMenuSelect"
      @done="onMenuDone"
      @closed="onMenuClosed"
    />
  </header>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import DownloadIcon from '@/components/DownloadIcon.vue'
import SiteMenu from '@/components/SiteMenu.vue'
import { smoothScroll } from '@/composables/smoothScroll.js'
import { usePressHold } from '@/composables/usePressHold.js'
import { sections } from '@/data/sections.js'
import { useActiveSectionStore } from '@/stores/activeSection.js'
import { resume } from '@/utils/paths.js'

// 桌機 Logo 文字：中間兩個空格（Figma），以字串保留（模板會把連續空白合成一個）
const LOGO_FULL = 'IRENE  CHENG'

const store = useActiveSectionStore()

// 順序轉兩位數字串，例如 1 → '01'
function pad(index) {
  return String(index).padStart(2, '0')
}

// 導覽列的段落：sections.js 中 navLabel 不是 null 的段落；number 為在 sections.js 的順序（兩位數）
const navItems = sections
  .map((item, index) => ({ id: item.id, navLabel: item.navLabel, number: pad(index) }))
  .filter((item) => item.navLabel !== null)

// ---- 連結網址（工作單 23） ----
const route = useRoute()
const router = useRouter()

// 在找不到頁面時，各段落連結改為回到首頁那一段的網址（hero 為首頁網址）；其他頁面為 null（同一頁的 #段落）
const homeHrefs = computed(() => {
  if (route.name !== 'not-found') return null
  const home = router.resolve('/').href
  return Object.fromEntries(sections.map((item) => [item.id, item.id === 'hero' ? home : `${home}#${item.id}`]))
})

// 段落 id 的連結網址
function hrefOf(id) {
  return homeHrefs.value?.[id] ?? `#${id}`
}

// ---- 底色 ----
const lightVisible = computed(() => store.isScrolled && !store.isDark)
const darkVisible = computed(() => store.isScrolled && store.isDark)

// ---- 顯示段落（Y1＋①） ----
const pending = ref(null) // 點擊後立刻標示的目的地；smoothScroll 回傳後清掉
let seq = 0 // 捲動呼叫編號：只有最新的呼叫可以清掉 pending
const shown = computed(() => pending.value ?? store.current)

// 手機 Logo 文字：Hero 時完整，其他段落縮短
const mobileLogoText = computed(() => (shown.value === 'hero' ? 'IRENE CHENG' : 'IRENE C.'))

// 手機段落標示：非 Hero 時為 { number: 'NN', name: 'NAME' }；找不到對應的導覽項目時為 null
const status = computed(() => {
  if (shown.value === 'hero') return null
  const item = navItems.find((entry) => entry.id === shown.value)
  return item ? { number: item.number, name: item.navLabel.toUpperCase() } : null
})

// 平滑捲到目的地並移焦點，結果回來後依編號清掉 pending（replaced 時編號已變，不清新的目的地）。
// 回傳 smoothScroll 的結果（Promise）。副作用：捲動、移焦點
function runScroll(el, my) {
  return smoothScroll(el, { focusTo: el }).then((result) => {
    if (my === seq) pending.value = null
    return result
  })
}

// 前往段落：找不到元素回傳 false（讓瀏覽器自己跳轉）；找到時標示目的地並平滑捲動，回傳 true。
// 副作用：改 pending、seq，呼叫 smoothScroll
function goTo(id) {
  const el = document.getElementById(id)
  if (!el) return false
  pending.value = id
  runScroll(el, ++seq)
  return true
}

// Logo 與連結的點擊：有 JS 且找得到段落時攔下改用平滑捲動，否則不攔
function onLinkClick(event, id) {
  if (goTo(id)) event.preventDefault()
}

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

const logoDesktopPress = createPress()
const cvDesktopPress = createPress()
const logoMobilePress = createPress()
const cvMobilePress = createPress()
const burgerPress = createPress()
const linkPresses = navItems.map(createPress)

const logoDesktopEl = ref(null)
const cvDesktopEl = ref(null)
const logoMobileEl = ref(null)
const cvMobileEl = ref(null)
const burgerEl = ref(null)
const linkEls = [] // 桌機四個連結（依 navItems 順序）

let detachers = [] // 登記按下事件後回傳的清除函式

// 掛載後在每個可點元素登記按下事件（觸控也有，不依 hover 條件）。副作用：加事件監聽
onMounted(() => {
  const pairs = [
    [logoDesktopPress, logoDesktopEl.value],
    [cvDesktopPress, cvDesktopEl.value],
    [logoMobilePress, logoMobileEl.value],
    [cvMobilePress, cvMobileEl.value],
    [burgerPress, burgerEl.value],
    ...linkPresses.map((press, i) => [press, linkEls[i]]),
  ]
  detachers = pairs.filter(([, el]) => el).map(([press, el]) => press.attach(el))
})

onBeforeUnmount(() => {
  detachers.forEach((detach) => detach())
  detachers = []
})

// ---- 選單 ----
const menuOpen = ref(false)
const menuDark = ref(false) // 打開當下記下：與導覽列相反
const menuShortLogo = ref(false) // 打開當下記下：Logo 是否縮短
const menuActive = ref('hero') // 打開當下記下：目前段落（紅點位置）
const menuByKeyboard = ref(false) // 打開當下記下：是否用鍵盤打開（選單的 × 要不要以紅橘表示聚焦；14 M1）

// 漢堡是否不以紅橘表示聚焦：用手指或滑鼠打開選單時，關閉後焦點自動回到漢堡，iPhone 會當成鍵盤聚焦而變色，所以先壓住；
// 焦點離開漢堡之後恢復（14 M1）
const quietBurger = ref(false)

// 點漢堡：記下打開當下的狀態再打開選單。event.detail 為 0 表示由鍵盤（Enter、空白鍵）觸發。
// quietBurger 等對話框打開後才設：打開時 AppDialog 會先讓漢堡失去焦點，太早設會被 blur 清掉
async function openMenu(event) {
  menuByKeyboard.value = event.detail === 0
  menuDark.value = !store.isDark
  menuShortLogo.value = shown.value !== 'hero'
  menuActive.value = shown.value
  menuOpen.value = true
  await nextTick()
  quietBurger.value = !menuByKeyboard.value
}

// 選單點選後、關閉動畫播完前的暫存：{ el, my }；沒有點選（× 或 Esc）時為 null
let selection = null

// 選單發出 select（點項目或選單 Logo）：立刻標示目的地，等 done 再捲動。
// 找不到段落元素時不標示，只關閉選單。副作用：改 pending、seq
function onMenuSelect(id) {
  const el = document.getElementById(id)
  if (!el) {
    selection = null
    return
  }
  pending.value = id
  selection = { el, my: ++seq }
}

// 選單發出 done（關閉動畫播完）：先關閉選單（焦點由 AppDialog 回到漢堡），下一個畫面再平滑捲動並把焦點移到段落。
// 副作用：關閉選單、呼叫 smoothScroll
async function onMenuDone() {
  const picked = selection
  selection = null
  menuOpen.value = false
  if (!picked) return
  await nextTick()
  runScroll(picked.el, picked.my)
}

// 選單被瀏覽器強制關閉（沒有動畫）：同步狀態，點選作廢並清掉目的地，避免 pending 一直停留
function onMenuClosed() {
  if (selection) pending.value = null
  selection = null
  menuOpen.value = false
}
</script>

<style scoped lang="scss">
// 紅橘狀態（E1）：文字、框、圖示（跟著 color）瞬間變 --color-signal，沒有過渡
@mixin signal-state {
  color: var(--color-signal);
  border-color: var(--color-signal);
  transition: none;
}

// 導覽列可點元素的共通回饋（E1、E2）：平常的 color、border-color 過渡同時負責移開變回與深淺反轉；
// hover（只在 hover 裝置）、:focus-visible、按下（is-pressed，觸控也生效）瞬間紅橘；
// 放開停留結束的那一刻（is-press-releasing）沒有過渡。聚焦外框透明（不寫 outline: none），Windows 高對比模式仍顯示外框
@mixin feedback {
  outline: 2px solid transparent;
  color: var(--site-nav-ink);
  text-decoration: none;
  transition:
    color var(--duration-fast) var(--ease-standard),
    border-color var(--duration-fast) var(--ease-standard);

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

// 元件變數：--site-nav-ink（文字、CV 框、圖示）、--site-nav-sub（手機段落標示）；深色時反轉
.site-nav {
  --site-nav-ink: var(--color-ink-950);
  --site-nav-sub: var(--color-purple-800);

  display: grid;
  block-size: var(--nav-bottom);

  &.is-dark {
    --site-nav-ink: var(--color-white);
    --site-nav-sub: var(--color-purple-300);
  }

}

// ---- 底色 ----
// 兩層底各自淡入淡出。只寫不帶前綴的 backdrop-filter：建置時的 CSS 壓縮會把兩行合併成只剩 -webkit-，Chrome 就沒有模糊；
// Chrome 與 Safari 18 以上支援不帶前綴的寫法（12，2026-12-14 建置版發現）
.site-nav__bg {
  grid-area: 1 / 1;
  opacity: 0;
  backdrop-filter: blur(var(--nav-blur));
  transition: opacity var(--duration-base) var(--ease-standard);

  &.is-visible {
    opacity: 1;
  }
}

.site-nav__bg--light {
  background-color: color-mix(in srgb, var(--color-white) calc(var(--nav-bg-opacity-light) * 100%), transparent);
}

.site-nav__bg--dark {
  background-color: color-mix(in srgb, var(--color-ink-950) calc(var(--nav-bg-opacity-dark) * 100%), transparent);
}

// ---- 桌機列 ----
// 900 以上顯示；高 --nav-bottom（80px），內容在裡面垂直置中（12，2026-12-14 使用者決定）
.site-nav__desktop {
  display: none;
  grid-area: 1 / 1;
  align-items: center;
  justify-content: space-between;
  block-size: var(--nav-bottom);
  padding-inline: var(--gutter);

  // 讓整條列成為堆疊環境，依 DOM 順序疊在底色之上；否則非定位的文字會被有 backdrop-filter 的底色蓋住（12，2026-12-14）
  isolation: isolate;

  @include mq(nav) {
    display: flex;
  }
}

.site-nav__right {
  display: flex;
  align-items: center;
  gap: 28px;
}

.site-nav__links {
  display: flex;
  align-items: center;
  gap: 28px;
}

// 連結：文字後面用 ::after 預留紅點位置（6×6＋間距 6）；目前段落加粗、紅點彈出（E3：只在變成目前段落時有過渡）
.site-nav__link {
  @include feedback;
  @include tap-area;

  font-family: var(--font-mono);
  font-size: 0.875rem;
  font-weight: 500;
  line-height: 18px;

  &::after {
    content: "";
    display: inline-block;
    inline-size: 6px;
    block-size: 6px;
    margin-inline-start: 6px;
    border-radius: 50%;
    background-color: var(--color-signal);
    vertical-align: middle;
    transform: scale(0);
  }

  &.is-current {
    font-weight: 700;

    &::after {
      transform: scale(1);
      transition: transform var(--duration-fast) var(--ease-pop);
    }
  }
}

// ---- Logo（桌機、手機共用，手機用 --mobile 修飾） ----
.site-nav__logo {
  @include feedback;
  @include tap-area;

  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--font-sans);
  font-size: 1.125rem;
  font-weight: 900;
  letter-spacing: 2px;
  line-height: 24px;

  &:focus-visible .site-nav__dot,
  &.is-pressed .site-nav__dot {
    @include ring-state;
  }

  &.is-press-releasing .site-nav__dot {
    transition: none;
  }

  @include hover {
    &:hover .site-nav__dot {
      @include ring-state;
    }
  }
}

.site-nav__logo--mobile {
  gap: 4px;
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: var(--tracking-md);
  line-height: 16px;
}

// Logo 文字：white-space: pre 保留桌機的兩個空格；text-box 讓文字框剛好是大寫字母高度，旁邊的點置中時對準字母中線
// （12，2026-12-14 使用者決定；不支援的瀏覽器維持現狀）
.site-nav__logo-text {
  // stylelint-disable-next-line property-no-unknown -- text-box 為新屬性，Stylelint 尚未收錄（工作單 12）
  text-box: trim-both cap alphabetic;
  white-space: pre;
}

// Logo 的點：平常紅橘實心，對 background-color、box-shadow 加過渡（E1，移開時變回）
.site-nav__dot {
  flex-shrink: 0;
  inline-size: 8px;
  block-size: 8px;
  border-radius: 50%;
  background-color: var(--color-signal);
  box-shadow: inset 0 0 0 var(--nav-logo-ring) transparent;
  transition:
    background-color var(--duration-fast) var(--ease-standard),
    box-shadow var(--duration-fast) var(--ease-standard);
}

.site-nav__dot--small {
  inline-size: 6px;
  block-size: 6px;
}

// ---- CV 小按鈕（桌機、手機共用，手機用 --small 修飾） ----
// 內距用 em（字級 12px：8／16 ÷ 12），框線與文字、圖示同色
.site-nav__cv {
  --download-icon-size: 13px;

  @include feedback;
  @include tap-area;

  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0.6667em 1.3333em;
  border: 1px solid var(--site-nav-ink);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 16px;
}

.site-nav__cv--small {
  --download-icon-size: 10px;

  padding: 0.25em 0.6667em;
}

// ---- 手機列 ----
// 900 以下顯示；左右邊界跟著 --gutter（600–899 自動 48）
.site-nav__mobile {
  display: flex;
  grid-area: 1 / 1;
  align-items: center;
  block-size: var(--nav-bottom);
  padding-inline: var(--gutter);

  // 讓整條列成為堆疊環境，依 DOM 順序疊在底色之上；否則非定位的文字會被有 backdrop-filter 的底色蓋住（12，2026-12-14）
  isolation: isolate;

  @include mq(nav) {
    display: none;
  }
}

.site-nav__status {
  margin-inline-start: clamp(16px, 15vw, 56px);
  color: var(--site-nav-sub);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: var(--tracking-md);
  line-height: 16px;
  transition: color var(--duration-fast) var(--ease-standard); // 深淺反轉時跟其他文字一起變（E2；12，2026-12-14 使用者決定）
}

.site-nav__spacer {
  flex: 1;
}

.site-nav__actions {
  display: flex;
  align-items: center;
  gap: 16px; // CV 與漢堡的間距（12，2026-12-14 使用者決定，原 12）
}

// 漢堡：viewBox 已裁到線條外緣（含線寬與圓頭），所以看得到的線條右緣就是元素右緣，對齊 --gutter（X2）
.site-nav__burger {
  @include feedback;
  @include tap-area;

  display: block;
  padding: 0;
  border: 0;
  background-color: transparent;
  cursor: pointer;
}

// 圖示顯示比例 22／24：viewBox 17.8 × 9.8 單位
.site-nav__burger-icon {
  inline-size: calc(17.8px * 22 / 24);
  block-size: calc(9.8px * 22 / 24);
  overflow: visible; // viewBox 貼齊線條外緣，落在小數像素時最下面的線會被裁細（14 M3）
}
</style>
