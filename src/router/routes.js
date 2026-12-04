// 路由表：首頁與作品網址（作品網址顯示首頁＋作品浮層，浮層尚未實作）
import HomePage from '@/pages/HomePage.vue'

export const routes = [
  { path: '/', name: 'home', component: HomePage },
  { path: '/projects/:id/', name: 'project', component: HomePage, props: true },
]
