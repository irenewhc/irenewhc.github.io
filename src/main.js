// 程式進入點：以 vite-ssg 建立應用程式，掛上 Router（base 取自 BASE_URL）與 Pinia
import { ViteSSG } from 'vite-ssg'
import { createPinia } from 'pinia'
import App from './App.vue'
import { routes } from './router/routes.js'
import './styles/main.scss'

export const createApp = ViteSSG(
  App,
  { routes, base: import.meta.env.BASE_URL },
  ({ app }) => {
    app.use(createPinia())
  },
)
