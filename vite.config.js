// Vite 設定：base、路徑別名、SCSS 自動注入斷點 mixin、vite-ssg 靜態產生
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import { projects } from './src/data/projects.js'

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
    includedRoutes(paths) {
      const staticPaths = paths.filter((p) => !p.includes(':'))
      const projectPaths = projects.map((p) => `/projects/${p.id}/`)
      return [...staticPaths, ...projectPaths]
    },
  },
})
