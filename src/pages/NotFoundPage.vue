<!--
  NotFoundPage：找不到頁面（404，工作單 23）。網址不在路由表、或作品代號不存在時顯示，網址維持訪客輸入的樣子。
  建置時另外產生 dist/404.html（vite.config.js），GitHub Pages 遇到不存在的網址會回傳它。

  主要責任：
  1. 版面比照 Hero：根元素是 Grid，導覽列（SiteNav）與 <main> 疊在同一格，導覽列不佔高度（不黏住，這頁通常不用捲動）；
     <main> 帶方格紙（.grid-paper）、至少一屏高（min-block-size: 100svh，例外 E3），內容區塊放在三列 Grid 的中間列，
     上下空白比例與 Hero 相同。
  2. 內容（文案為使用者 2026-12-24 定稿）：
     - h1「404」：字級、字重、行高、字距與 Hero 大標相同（--display-hero），螢光筆刷 slash 包住，onMounted 後直接顯示（show()，
       使用者選「直接就在」，不畫、不重播）；沒有 JS 時筆刷元件本來就完整顯示。
     - 內文兩句：手機 18／28、900 以上 24／36，Medium，--color-purple-900；以 <br> 分成兩行。
     - 「回到首頁 →」：一般連結（不是 RouterLink），點了整頁重新載入首頁；樣式比照 Contact 的 GitHub 列：
       hover／聚焦時文字與箭頭變 --color-signal 並右移 6px，箭頭晚 --duration-contact-stagger 開始，移進移開都有過渡（例外 E1）；
       聚焦時顯示這個樣子、外框透明（例外 E2）。箭頭一直顯示，平常與文字同色。點擊範圍高至少 44（見樣式註解）。
       文字加 text-box: trim-both cap alphabetic，讓箭頭對準中文字的中心（不加時箭頭約高 1px，使用者 2026-12-26 實測發現）；
       不支援的瀏覽器（Firefox、Chrome 133／Safari 18.2 以前）維持原樣，箭頭略高。
  3. 分頁標題「404｜Irene Cheng」由 vite.config.js 在建置時寫進 404.html（不用 useHead，原因見該檔）；開發版標題仍是首頁的。
  限制：
  - 導覽列與手機選單在這頁時，連結改為回到首頁的那一段（SiteNav 依路由名稱 not-found 判斷）；不標示目前段落（段落偵測沒有啟動，store 為預設值）。
  - 首頁網址從 router.resolve 取得（含 Router 的網址開頭，見 src/main.js），不寫死 /。
  - 不用定位、負 margin、:nth-child()、!important；window、document 只在 onMounted 之後使用。
  - 螢幕閱讀器念法延到網站完成後（待辦）。
  - 圖示 arrow-right 取自 Tabler Icons（MIT 授權），線寬 1.8（24 單位）。
-->
<template>
  <div class="not-found-page">
    <SiteNav class="not-found-page__nav" />
    <main class="not-found-page__main grid-paper">
      <div class="not-found-page__content">
        <h1 class="not-found-page__title">
          <HighlighterBrush ref="brush" shape="slash" class="not-found-page__brush">404</HighlighterBrush>
        </h1>
        <p class="not-found-page__text">這條路線目前尚未規劃目的地。<br>我們先從別的問題開始吧！</p>
        <a class="not-found-page__home" :href="homeHref">
          <span class="not-found-page__home-text">回到首頁</span>
          <span class="not-found-page__home-icon">
            <!-- Tabler arrow-right -->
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
              <path d="M5 12l14 0" />
              <path d="M13 18l6 -6" />
              <path d="M13 6l6 6" />
            </svg>
          </span>
        </a>
      </div>
    </main>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import SiteNav from '@/components/SiteNav.vue'
import HighlighterBrush from '@/components/HighlighterBrush.vue'

// 首頁網址（含 Router 的 base）
const homeHref = useRouter().resolve('/').href

const brush = ref(null) // 筆刷元件

// 筆刷直接顯示（有 JS 時元件開頁一律先是未畫）
onMounted(() => {
  brush.value?.show()
})
</script>

<style scoped lang="scss">
// 導覽列與 <main> 放在同一格；欄寬用 minmax(0, 1fr)，避免內容的最小寬度把整頁撐寬
.not-found-page {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
}

.not-found-page__nav {
  grid-area: 1 / 1;
  align-self: start;
}

// 版面：三列 Grid，內容在第 2 列，上下空白比例同 Hero（手機 263：281、桌機 200：152），上方至少 --section-top。
// 至少一屏高（例外 E3，2026-12-24 批准）：內容少，不設時方格紙只鋪到內容為止
.not-found-page__main {
  display: grid;
  grid-area: 1 / 1;
  grid-template-rows: minmax(var(--section-top), 263fr) auto 281fr;
  min-block-size: 100svh;
  padding-inline: var(--gutter);

  @include mq(nav) {
    grid-template-rows: minmax(var(--section-top), 200fr) auto 152fr;
  }
}

.not-found-page__content {
  display: grid; // 內文的 z-index 依賴這行：Grid 子元素不需定位就能用 z-index
  grid-row: 2;
  justify-items: start;
}

// 404：同 Hero 大標（DESIGN 字級表 Display）
.not-found-page__title {
  color: var(--color-ink-950);
  font-size: var(--display-hero);
  font-weight: 900;
  line-height: 1;
  letter-spacing: -0.03em;
}

// 筆刷位置（使用者 2026-12-24 在示意頁看過的位置）
.not-found-page__brush {
  --brush-x: -0.064em;
  --brush-y: 0.42em;
  --brush-width: 2.05em;
}

// 內文：手機 18／28、900 以上 24／36，Medium（使用者 2026-12-24 選定）
.not-found-page__text {
  z-index: var(--z-over-brush); // 筆刷元件有定位，會畫在一般元素之上
  margin-block-start: 28px;
  color: var(--color-purple-900);
  font-size: 1.125rem;
  font-weight: 500;
  line-height: 28px;

  @include mq(nav) {
    margin-block-start: 30px;
    font-size: 1.5rem;
    line-height: 36px;
  }
}

// 回到首頁：比照 Contact 的 GitHub 列。文字裁成字高後，這一列的高度由箭頭（16px）決定：
// 點擊範圍高 手機 14＋16＋14＝44、900 以上 17＋16＋17＝50（不支援 text-box 的瀏覽器由行高決定，更高）。
// 聚焦外框透明（例外 E2；不寫 outline: none，讓 Windows 高對比模式仍顯示外框）
.not-found-page__home {
  display: flex;
  align-items: center;
  margin-block-start: 24px;
  padding-block: 14px;
  outline: 2px solid transparent;
  color: var(--color-ink-950);
  font-size: 1rem;
  font-weight: 400;
  line-height: 24px;
  text-decoration: none;

  @include mq(nav) {
    margin-block-start: 32px;
    padding-block: 17px;
    font-size: 1.125rem;
    line-height: 26px;
  }
}

// 文字框只包住大寫字母高度到基線，置中時箭頭對準中文字的中心（2026-12-26 使用者實測箭頭偏上）
.not-found-page__home-text {
  // stylelint-disable-next-line property-no-unknown -- text-box 為新屬性，Stylelint 尚未收錄（同 SiteNav 的 Logo）
  text-box: trim-both cap alphabetic;
}

// 錯開推（例外 E1，2026-12-24 批准）：文字與箭頭各自過渡 transform 與 color，移進、移開都有
.not-found-page__home-text,
.not-found-page__home-icon {
  transition:
    transform var(--duration-base) var(--ease-standard),
    color var(--duration-base) var(--ease-standard);
}

// 箭頭 16px，與文字間距 8px，平常與文字同色
.not-found-page__home-icon {
  display: flex;
  flex-shrink: 0;
  margin-inline-start: 8px;

  svg {
    inline-size: 16px;
    block-size: 16px;
  }
}

// 推開後的樣子：hover 與 :focus-visible 共用；箭頭晚 --duration-contact-stagger 開始
@mixin home-pushed {
  .not-found-page__home-text,
  .not-found-page__home-icon {
    color: var(--color-signal);
    transform: translateX(6px);
  }

  .not-found-page__home-icon {
    transition-delay: var(--duration-contact-stagger);
  }
}

.not-found-page__home {
  &:focus-visible {
    @include home-pushed;
  }

  @include hover {
    &:hover {
      @include home-pushed;
    }
  }
}
</style>
