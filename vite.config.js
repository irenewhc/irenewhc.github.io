// Vite 設定：base、路徑別名、SCSS 自動注入斷點 mixin、vite-ssg 靜態產生
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import { projects } from './src/data/projects.js'

// 找不到頁面的分頁標題（工作單 23，2026-12-24 使用者批准）
const NOT_FOUND_TITLE = '404｜Irene Cheng'

export default defineConfig({
  // 部署在 帳號.github.io → '/'；若改用 帳號.github.io/repo名稱/，只改這一行為 '/repo名稱/'
  base: '/',
  plugins: [vue()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  css: {
    preprocessorOptions: {
      scss: {
        // 元件樣式自動取得斷點 mixin；src/styles 內的檔案自行 @use，不重複注入
        additionalData: (content, filename) =>
          filename.includes('/src/styles/')
            ? content
            : `@use "@/styles/breakpoints" as *;\n${content}`,
      },
    },
  },
  // Vitest：只測純邏輯與文件同步，不需要瀏覽器
  test: {
    environment: 'node',
    include: ['src/**/*.test.js', 'tests/**/*.test.js'],
  },
  ssgOptions: {
    // 產生 projects/代號/index.html，網址以斜線結尾
    dirStyle: 'nested',
    // 另外以 /404/ 產生找不到頁面（工作單 23；路由表裡沒有 /404/，落到 not-found）
    includedRoutes(paths) {
      const staticPaths = paths.filter((p) => !p.includes(':'))
      const projectPaths = projects.map((p) => `/projects/${p.id}/`)
      return [...staticPaths, ...projectPaths, '/404/']
    },
    // 找不到頁面改存成 dist/404.html：GitHub Pages 遇到不存在的網址會回傳這個檔案
    htmlFileName: (file) => (file === '404/index.html' ? '404.html' : file),
    // 找不到頁面的分頁標題直接寫進 404.html。不用 useHead：vite-ssg 內附的 @unhead/vue（2.x）與專案安裝的（3.x）不互通，建置時不會套用。
    // 這頁的連結都是整頁前往首頁，不需要在頁面內切換標題；開發版（npm run dev）沒有預先產生的 HTML，標題仍是首頁的
    onPageRendered: (route, html) =>
      route === '/404/' ? html.replace(/<title>[^<]*<\/title>/, `<title>${NOT_FOUND_TITLE}</title>`) : html,
  },
})
