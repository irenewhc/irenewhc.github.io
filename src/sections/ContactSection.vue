<!--
  ContactSection：首頁第五段「聯絡方式與履歷」（工作單 11）。

  主要責任：
  1. 以 SectionShell（id="contact"，full-screen 至少一屏）為外框，放眉標「04 // CONTACT」、h2 大標「ANY QUESTION?」
     （包在 slash-contact 筆刷內）、邀請句、聯絡清單（Email、GitHub，手機多一列 RESUME）、桌機的 Resume Button、
     BACK TO TOP、短記號與版權。全站唯一的 h1 在 Hero。
  2. 版面依寬度分四種（工作單 11 追加 21，2026-12-10）：
     599 以下：單欄，聯絡資訊靠左；600–699：單欄，聯絡清單整塊靠右（文字仍靠左）；
     700–899（mq(split)）：雙欄，右欄寬度依內容，由上而下是聯絡清單（三列含 RESUME，手機尺寸）、BACK TO TOP，沒有大按鈕；
     900 以上（mq(nav)）：雙欄，右欄 360px（＝大按鈕寬），聯絡資訊為桌機尺寸（兩列）加大按鈕，第三列隱藏。
     上組（眉標、大標、邀請句）靠上、下組靠下，中間的空白隨視窗高度伸縮、最少單欄 24px／雙欄 48px。
     雙欄時大標→邀請句的距離＝大標字級 × 0.847，跟著字級縮小。履歷入口兩種都寫進 HTML，CSS 依寬度只顯示一種（display: none，螢幕閱讀器不念）。
     邀請句兩個分句各自不折行，只在逗號後換行（使用者要求）。
  3. 聯絡清單每列（標籤＋數值＋圖示）是同一個連結。hover／聚焦時「錯開推」：標籤右移 2px 變白，數值與圖示右移 6px、
     晚 --duration-contact-stagger 開始，數值變紅橘，圖示滑入（900px 以上且可 hover 的裝置平常透明）。移進、移開都有過渡。
  4. Email 連結：瀏覽器能複製就攔下並複製，成功後圖示位置換成 COPIED，停 --duration-copied（減少動態也不歸零）；
     再點一次重新計時；螢幕閱讀器念「已複製 Email」。不能複製、複製被拒或沒有 JS 時，打開郵件程式。
  5. 標題筆刷：onMounted 後直接顯示（show()，使用者比較後決定，不畫出來也不等段落偵測）；hover 不重播。
  6. BACK TO TOP：有 JS 時平滑捲回 Hero 並把焦點移過去，沒有 JS 時瀏覽器跳到 #hero。
     按下回饋（追加 22，2026-12-11 使用者要求）：以 usePressHold 登記在連結上（觸控也有），按下時字與箭頭瞬間紅橘（is-pressed，
     不用 :active），放開後再停 --duration-scroll-cue-press-hold，結束那一刻 is-press-releasing 讓顏色同一格瞬間變回。
  限制：
  - 禁用 CSS 例外（工作單批准）：P2 聯絡清單三列的錯開推（translateX 與 transform、color、opacity 的雙向過渡）；
    P3 大標的負 em margin（左緣對齊）；P4「?」靜態 rotate（順時針 6.6 度）；P5 BACK TO TOP 移開時 color 過渡；
    P6 Email、GitHub、BACK TO TOP 聚焦不顯示焦點框（外框透明）；
    其他一律不用定位、負 margin、:nth-child()、!important。
  - 外框的 background 不能寫簡寫（會蓋掉格線）；版面樣式寫在 .contact-section。
  - 不使用 v-html；window、document 只在 onMounted 之後或事件處理中使用（vite-ssg 建置時沒有瀏覽器）。
  - 圖示（copy、arrow-up-right、arrow-up）取自 Tabler Icons（MIT 授權，https://tabler.io/icons），線寬依 尺寸 × 0.075（24 單位時 1.8）。
-->
<template>
  <SectionShell id="contact" full-screen class="contact-section">
    <SectionEyebrow class="contact-section__eyebrow" number="04" name="CONTACT" />

    <h2 class="contact-section__title">
      <HighlighterBrush ref="brush" shape="slash-contact" class="contact-section__brush">
        <span class="contact-section__any">ANY</span><br>
        <span class="contact-section__question">QUESTION</span><span class="contact-section__mark">?</span>
      </HighlighterBrush>
    </h2>

    <p class="contact-section__invite"><span class="contact-section__clause">如果有一個還沒被定義的問題，</span><span class="contact-section__clause">我們就從那裡開始！</span></p>

    <ul class="contact-section__list">
      <li>
        <a
          :class="['contact-section__row', { 'is-copied': copied }]"
          :href="`mailto:${contact.email}`"
          @click="onEmailClick"
        >
          <span class="contact-section__label">EMAIL</span>
          <span class="contact-section__value">{{ contact.email }}</span>
          <span class="contact-section__icon">
            <span v-if="copied" class="contact-section__copied">COPIED</span>
            <!-- Tabler copy -->
            <svg
              v-else
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M7 7m0 2.667a2.667 2.667 0 0 1 2.667 -2.667h8.666a2.667 2.667 0 0 1 2.667 2.667v8.666a2.667 2.667 0 0 1 -2.667 2.667h-8.666a2.667 2.667 0 0 1 -2.667 -2.667z" />
              <path d="M4.012 16.737a2.005 2.005 0 0 1 -1.012 -1.737v-10c0 -1.1 .9 -2 2 -2h10c.75 0 1.158 .385 1.5 1" />
            </svg>
          </span>
        </a>
      </li>
      <li>
        <a class="contact-section__row" :href="contact.github.url" target="_blank" rel="noopener noreferrer">
          <span class="contact-section__label">GITHUB</span>
          <span class="contact-section__value">{{ contact.github.label }}</span>
          <span class="contact-section__icon">
            <!-- Tabler arrow-up-right -->
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M17 7l-10 10" />
              <path d="M8 7l9 0l0 9" />
            </svg>
          </span>
        </a>
      </li>
      <li class="contact-section__resume-row">
        <a class="contact-section__row" :href="resume.url" :download="resume.downloadName">
          <span class="contact-section__label">RESUME</span>
          <span class="contact-section__value">下載履歷 PDF</span>
          <span class="contact-section__icon"><DownloadIcon still /></span>
        </a>
      </li>
    </ul>

    <div class="contact-section__resume">
      <ResumeButton />
    </div>

    <a
      ref="topEl"
      :class="['contact-section__top', { 'is-pressed': pressed, 'is-press-releasing': releasing }]"
      href="#hero"
      @click="onTopClick"
    >
      <span>BACK TO TOP</span>
      <!-- Tabler arrow-up -->
      <svg
        class="contact-section__top-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M12 5l0 14" />
        <path d="M18 11l-6 -6" />
        <path d="M6 11l6 -6" />
      </svg>
    </a>

    <span class="contact-section__end-mark" aria-hidden="true"></span>
    <p class="contact-section__copyright">© 2026 IRENE CHENG — QUESTION FIRST.</p>
    <span class="contact-section__live sr-only" aria-live="polite">{{ liveText }}</span>
  </SectionShell>
</template>

<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import SectionShell from '@/components/SectionShell.vue'
import SectionEyebrow from '@/components/SectionEyebrow.vue'
import HighlighterBrush from '@/components/HighlighterBrush.vue'
import ResumeButton from '@/components/ResumeButton.vue'
import DownloadIcon from '@/components/DownloadIcon.vue'
import { contact } from '@/data/contact.js'
import { resume } from '@/utils/paths.js'
import { duration } from '@/composables/useMotion.js'
import { smoothScroll } from '@/composables/smoothScroll.js'
import { usePressHold } from '@/composables/usePressHold.js'

const topEl = ref(null) // BACK TO TOP 連結（登記按下回饋）
const { pressed, releasing, attach: attachPressHold } = usePressHold() // BACK TO TOP 按下與放開後停留（綁 is-pressed、is-press-releasing）
let detachPressHold = null // 按下回饋的清除函式

const brush = ref(null) // 標題筆刷元件（呼叫 show）
const copied = ref(false) // 是否正在顯示 COPIED（綁到 is-copied class）
const liveText = ref('') // aria-live 通知區的文字，平常為空
let copiedTimer = 0 // COPIED 計時器（卸載時清掉）

// 標題筆刷：掛載後直接完整顯示（不畫出來）。只在瀏覽器（onMounted 之後）呼叫
onMounted(() => {
  brush.value?.show()
  if (topEl.value) detachPressHold = attachPressHold(topEl.value)
})

onBeforeUnmount(() => {
  detachPressHold?.()
  detachPressHold = null
  window.clearTimeout(copiedTimer)
  copiedTimer = 0
})

// 顯示 COPIED 並（重新）計時，同時通知螢幕閱讀器。再次呼叫時先清掉舊計時再重算。
// 副作用：改 copied、liveText，設定計時器（時間取自 --duration-copied，減少動態也不歸零）
async function showCopied() {
  window.clearTimeout(copiedTimer)
  copied.value = true
  liveText.value = '' // 先清空再寫入，同樣的文字才會再念一次
  copiedTimer = window.setTimeout(() => {
    copiedTimer = 0
    copied.value = false
    liveText.value = ''
  }, duration('copied') * 1000)
  await nextTick()
  if (copied.value) liveText.value = '已複製 Email'
}

// Email 連結點擊：瀏覽器沒有 clipboard 時不攔（打開郵件程式）；有的話攔下並複製，
// 成功顯示 COPIED，失敗（例如被拒）改為打開郵件程式。副作用：寫入剪貼簿、可能改 location
async function onEmailClick(event) {
  if (!navigator.clipboard?.writeText) return
  event.preventDefault()
  try {
    await navigator.clipboard.writeText(contact.email)
    showCopied()
  } catch {
    window.location.href = `mailto:${contact.email}`
  }
}

// BACK TO TOP 點擊：有 JS 時攔下，平滑捲回 Hero 並把焦點移過去；找不到段落元素時不攔，讓瀏覽器跳轉。
// 副作用：呼叫 smoothScroll（捲動、移焦點）
function onTopClick(event) {
  const hero = document.getElementById('hero')
  if (!hero) return
  event.preventDefault()
  smoothScroll(hero, { focusTo: hero })
}
</script>

<style scoped lang="scss">
// 外框內距：左右 --gutter、上方 --section-top、下方單欄 24px／700 以上 32px。不寫 background 簡寫。
// 單欄（700 以下）列由上而下：眉標、大標、邀請句、伸縮空白（最少 24px）、聯絡清單、BACK TO TOP、短記號、版權。
// 700 以上（split）為兩欄：第 3 列是伸縮空白（最少 48px，也就是標題下緣到右欄頂端最少 48px），
// 邀請句跨第 3～5 列、只在左欄；右欄由上而下是聯絡清單、（900 以上才有）大按鈕、BACK TO TOP；左欄靠底是短記號、版權。
// 右欄寬度：700–899 依內容（auto）；900 以上固定 360px（＝大按鈕寬）。
// 元件變數：--contact-foot-mix（版權列、BACK TO TOP 的半透明底色濃度 70%，比較後定案；不是 Token）、
// --contact-foot-bg（由它算出的底色）
.contact-section {
  --contact-foot-mix: 70%;
  --contact-foot-bg: color-mix(in srgb, var(--color-page-bg) var(--contact-foot-mix), transparent);

  display: grid;
  grid-template-columns: minmax(0, 1fr);
  grid-template-rows: auto auto auto minmax(24px, 1fr) auto auto auto auto; // 單欄：中間伸縮留白最少 24px
  padding-inline: var(--gutter);
  padding-block: var(--section-top) 24px;

  @include mq(split) {
    grid-template-columns: minmax(0, 1fr) auto; // 右欄依內容
    grid-template-rows: auto auto minmax(48px, 1fr) auto auto auto;
    column-gap: 40px;
    padding-block-end: 32px;
  }

  @include mq(nav) {
    grid-template-columns: minmax(0, 1fr) 360px; // 右欄＝大按鈕寬
  }
}

// ---- 各元素的格子（單欄） ----

.contact-section__eyebrow {
  grid-row: 1;
  grid-column: 1;
  justify-self: start;
}

.contact-section__title {
  grid-row: 2;
  grid-column: 1;
}

.contact-section__invite {
  grid-row: 3;
  grid-column: 1;
}

.contact-section__list {
  grid-row: 5;
  grid-column: 1;

  @include mq(tablet) {
    justify-self: end; // 600–699：整塊靠右（寬度包住內容，文字仍靠左）；700 起由下方雙欄規則覆蓋
  }
}

.contact-section__resume {
  display: none; // 900 以下用清單第三列
  grid-row: 5;
  grid-column: 1;
}

.contact-section__top {
  grid-row: 6;
  grid-column: 1;
  justify-self: end;
}

.contact-section__end-mark {
  grid-row: 7;
  grid-column: 1;
}

.contact-section__copyright {
  grid-row: 8;
  grid-column: 1;
}

.contact-section__live {
  grid-row: 1;
  grid-column: 1;
}

// 700 以上（雙欄）的格子
@include mq(split) {
  .contact-section__title {
    grid-column: 1 / -1;
  }

  .contact-section__invite {
    grid-row: 3 / 6; // 跨伸縮列、清單列、大按鈕列：高度由右欄決定，不撐高上面的列
    align-self: start;
  }

  .contact-section__list {
    grid-row: 4;
    grid-column: 2;
    justify-self: stretch; // 蓋掉 600–699 的靠右
  }

  .contact-section__resume {
    grid-row: 5;
    grid-column: 2;
  }

  .contact-section__top {
    grid-row: 6;
    grid-column: 2;
  }

  .contact-section__end-mark {
    grid-row: 5;
    grid-column: 1;
    align-self: end;
    margin-block-end: 4px; // 短記號 → 版權 31px（版權列自己上方有 27px，所以這裡補 4px）
  }

  .contact-section__copyright {
    grid-row: 6;
    grid-column: 1;
    align-self: start; // 與 BACK TO TOP 同一列、上緣對齊
  }
}

// 900 以上：大按鈕顯示（清單 → 大按鈕 17px）
@include mq(nav) {
  .contact-section__resume {
    display: block;
    margin-block-start: 17px;
  }
}

// ---- 上組：標題、邀請句 ----

// 大標：ANY 白、QUESTION 與「?」墨紫；眉標下緣 → 第一行行框上緣 手機 44px／桌機 24px
// 禁用 CSS 例外 P3：負 em margin，以 Q 對齊左邊界（Q 左側留白 0.052em，Hero 與 Contact 同值）
.contact-section__title {
  margin-block-start: 44px;
  margin-inline-start: -0.052em;
  color: var(--color-white);
  font-size: var(--display-contact);
  font-weight: 900;
  line-height: 1.067;
  letter-spacing: -0.027em;
  white-space: nowrap;

  @include mq(split) {
    margin-block-start: 24px;
  }
}

// 筆刷位置（02 對照值）
.contact-section__brush {
  --brush-x: -0.248em;
  --brush-y: 0.585em;
  --brush-width: 7.065em;

  @include mq(display) {
    --brush-width: 7.423em;
  }
}

.contact-section__question {
  color: var(--color-ink-950);
}

// 「?」放大並傾斜（禁用 CSS 例外 P4：靜態 transform）
.contact-section__mark {
  display: inline-block;
  margin-inline-start: 0.12em; // 與 QUESTION 的間距，以「?」自己的字級計。Figma 為 0.23em（5:411 文字框右緣 827 → 17:1250「?」未旋轉的文字框左緣約 877，50 ÷ 217）；使用者實看後縮小（2026-12-10）
  vertical-align: 0.05em; // 比 QUESTION 偏上。Figma 換算「?」基線比 QUESTION 高約 17px（1440，150px 大標：QUESTION 文字框 y330、行高 100% → 基線約 470；「?」17:1250 旋轉框中心 y358.9、未旋轉框頂約 250 → 基線約 453），17 ÷ 217 ≈ 0.08em，以「?」自己的字級計；使用者實看後縮小到 0.05em（2026-12-10 使用者要求）
  color: var(--color-ink-950);
  font-size: 1.6em; // Figma 為 1.45 倍，使用者實看後放大到 1.6 倍（2026-12-10）
  line-height: 0;
  transform: rotate(6.6deg);
}

// 邀請句：大標第二行行框下緣 → 邀請句 單欄 70px／雙欄 大標字級 × 0.847；字級 18px，900 以上 24px
.contact-section__invite {
  margin-block-start: 70px;
  color: var(--color-purple-300);
  font-size: 1.125rem;
  font-weight: 500;
  line-height: 28px;
  text-wrap: pretty;

  @include mq(split) {
    margin-block-start: calc(var(--display-contact) * 0.847); // 大標字級 × 0.847（＝127 ÷ 150），跟著字級縮
  }

  @include mq(nav) {
    font-size: 1.5rem;
    line-height: 36px;
  }
}

// 兩個分句各自不折行，只在逗號後換行（使用者要求）；逗號留在第一個分句結尾
.contact-section__clause {
  white-space: nowrap;
}

// ---- 聯絡清單 ----

// 整列（標籤＋數值＋圖示）是同一個連結，寬度只包住內容。焦點不顯示焦點框（禁用 CSS 例外 P6）
.contact-section__row {
  display: flex;
  align-items: baseline; // 標籤與數值的文字基線對齊（2026-12-10 使用者要求）；圖示外層另設 align-self: center
  inline-size: fit-content;
  padding-block: 8px; // 手機每列高 40（Figma；取代追加 1 的 44，列高小於 44 是使用者批准的例外，追加 15）
  outline: 2px solid transparent; // 透明而非 none，讓 Windows 高對比模式仍顯示外框
  color: inherit;
  text-decoration: none;

  @include mq(nav) {
    padding-block: 12px; // 900 以上每列高 50
  }
}

// 標籤欄：900 以下 72px、900 以上 136px
.contact-section__label {
  flex-shrink: 0;
  inline-size: 72px;
  color: var(--color-purple-300);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 16px;
  letter-spacing: var(--tracking-md);

  @include mq(nav) {
    inline-size: 136px;
  }
}

.contact-section__value {
  color: var(--color-white);
  font-size: 1rem;
  font-weight: 400; // 500 → 400，手機、桌機相同（2026-12-10 使用者要求）
  line-height: 24px;

  @include mq(nav) {
    font-size: 1.125rem;
    line-height: 1.45;
  }
}

// 圖示外層：16px 位置一直保留，與數值間距 8px，紅橘。900 以上且可 hover 的裝置平常透明
// （只有觸控的裝置沒有 hover，圖示一直顯示）
.contact-section__icon {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  align-self: center; // 列改為基線對齊後，圖示（COPIED）仍垂直置中（2026-12-10 使用者要求）
  inline-size: 16px; // 固定 16px：COPIED 比它寬，會往右超出，不撐寬這一列（右欄依內容時才不會跳動）
  margin-inline-start: 8px;
  color: var(--color-signal);

  svg {
    inline-size: 16px;
    block-size: 16px;
  }

  @include mq(nav) {
    @include hover {
      opacity: 0;
    }
  }
}

// COPIED：取代圖示位置，瞬間出現、消失
.contact-section__copied {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 16px;
  letter-spacing: var(--tracking-sm);
  white-space: nowrap;
}

// 錯開推（禁用 CSS 例外 P2）：三個部分各自過渡 transform 與 color（圖示是 transform 與 opacity），
// 移進、移開都有；數值與圖示在 hover／聚焦時比標籤晚 --duration-contact-stagger 開始。
// 圖示的 transform 寫在外層 span，不寫在 DownloadIcon 本身
.contact-section__label {
  transition:
    transform var(--duration-base) var(--ease-standard),
    color var(--duration-base) var(--ease-standard);
}

.contact-section__value {
  transition:
    transform var(--duration-base) var(--ease-standard),
    color var(--duration-base) var(--ease-standard);
}

.contact-section__icon {
  transition:
    transform var(--duration-base) var(--ease-standard),
    opacity var(--duration-base) var(--ease-standard);
}

// 推開後的樣子：hover 與 :focus-visible 共用
@mixin contact-pushed {
  .contact-section__label {
    color: var(--color-white);
    transform: translateX(2px);
  }

  .contact-section__value {
    color: var(--color-signal);
    transform: translateX(6px);
    transition-delay: var(--duration-contact-stagger);
  }

  .contact-section__icon {
    opacity: 1;
    transform: translateX(6px);
    transition-delay: var(--duration-contact-stagger);
  }
}

.contact-section__row {
  &:focus-visible {
    @include contact-pushed;
  }

  @include hover {
    &:hover {
      @include contact-pushed;
    }
  }
}

// COPIED 期間，900 以上的圖示外層一直顯示（滑鼠移開也停滿 --duration-copied）
.contact-section__row.is-copied .contact-section__icon {
  opacity: 1;
}

// 第三列 RESUME 只在 900 以下（900 以上改用大按鈕）；display: none 讓螢幕閱讀器不念
.contact-section__resume-row {
  @include mq(nav) {
    display: none;
  }
}

// ---- 下組：BACK TO TOP、短記號、版權 ----

// 版權與 BACK TO TOP 的半透明底：文字底下墊段落底色的半透明，並以同色 box-shadow 往外延伸（不改版面、文字仍對齊邊界）
.contact-section__top,
.contact-section__copyright {
  background-color: var(--contact-foot-bg);
  box-shadow: 0 0 0 0.333em var(--contact-foot-bg);
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 700;
  line-height: 16px;
  letter-spacing: var(--tracking-sm);
}

// BACK TO TOP：箭頭 12px、與文字間距 0.6em；hover／聚焦／按下（is-pressed，不包在 hover 內，觸控也生效）瞬間紅橘，
// 移開時 color 以 --duration-fast 變回（例外 P5），放開後停留結束那一刻（is-press-releasing）沒有過渡、同一格變回；
// 焦點不顯示焦點框（例外 P6）；::before 把點擊範圍擴大到高 44（白名單；上下各往外 14px，即 inset-block: -14px，左右不變；高 16＋28＝44）
.contact-section__top {
  position: relative; // 擴大點擊範圍的定位容器（白名單）
  display: flex;
  align-items: center;
  gap: 0.6em;
  margin-block-start: 24px; // 清單 → BACK TO TOP（手機）
  outline: 2px solid transparent; // 透明而非 none，讓 Windows 高對比模式仍顯示外框
  color: var(--color-white);
  text-decoration: none;
  user-select: none; // 長按時不選取文字
  -webkit-touch-callout: none; // iOS 長按不跳出選單
  transition: color var(--duration-fast) var(--ease-standard); // 只有移開時有過渡，移進去見下方 transition: none

  @include mq(split) {
    margin-block-start: 27px; // 大按鈕 → BACK TO TOP
  }

  &::before {
    content: "";
    position: absolute;
    inset-block: -14px;
    inset-inline: 0;
  }

  &:focus-visible,
  &.is-pressed {
    color: var(--color-signal);
    transition: none;
  }

  // 放開、停留結束的那一刻：顏色同一格瞬間變回，不要過渡
  &.is-press-releasing {
    transition: none;
  }

  @include hover {
    &:hover {
      color: var(--color-signal);
      transition: none;
    }
  }
}

.contact-section__top-icon {
  flex-shrink: 0;
  inline-size: 12px;
  block-size: 12px;
}

// 短記號：2px 高的紅橘線，單欄 48px／700 以上 80px；BACK TO TOP → 短記號 26px（手機，39 的三分之二，追加 16）
.contact-section__end-mark {
  justify-self: start;
  inline-size: 48px;
  block-size: 2px;
  margin-block-start: 26px;
  background-color: var(--color-signal);

  @include mq(split) {
    inline-size: 80px;
    margin-block-start: 0;
  }
}

.contact-section__copyright {
  justify-self: start;
  margin-block-start: 15px; // 短記號 → 版權（手機）
  color: var(--color-purple-300);

  @include mq(split) {
    margin-block-start: 27px;
  }
}
</style>
