// 路由表：首頁、作品網址（作品網址顯示首頁＋作品浮層，由 ProjectsSection 依網址開關）與找不到頁面
import HomePage from '@/pages/HomePage.vue'
import NotFoundPage from '@/pages/NotFoundPage.vue'
import { projects } from '@/data/projects.js'

// 作品代號不存在時改顯示找不到頁面（工作單 23，R1）：保留訪客輸入的網址（路徑、查詢與 #），
// 最後一段留空字串，讓網址結尾的斜線不被拿掉
function rejectUnknownProject(to) {
  if (projects.some((project) => project.id === to.params.id)) return true
  return {
    name: 'not-found',
    params: { pathMatch: to.path.slice(1).split('/') },
    query: to.query,
    hash: to.hash,
  }
}

export const routes = [
  { path: '/', name: 'home', component: HomePage },
  { path: '/projects/:id/', name: 'project', component: HomePage, props: true, beforeEnter: rejectUnknownProject },
  // 開發用測試頁：只在 npm run dev 加入（動態 import），build 不會產生此路由與頁面
  ...(import.meta.env.DEV
    ? [
        { path: '/dev/brush/', name: 'dev-brush', component: () => import('@/pages/DevBrushPage.vue') },
        { path: '/dev/resume/', name: 'dev-resume', component: () => import('@/pages/DevResumePage.vue') },
        { path: '/dev/scroll/', name: 'dev-scroll', component: () => import('@/pages/DevScrollPage.vue') },
        { path: '/dev/section/', name: 'dev-section', component: () => import('@/pages/DevSectionPage.vue') },
        { path: '/dev/scroll-cue/', name: 'dev-scroll-cue', component: () => import('@/pages/DevScrollCuePage.vue') },
        { path: '/dev/active-section/', name: 'dev-active-section', component: () => import('@/pages/DevActiveSectionPage.vue') },
        { path: '/dev/dialog/', name: 'dev-dialog', component: () => import('@/pages/DevDialogPage.vue') },
      ]
    : []),
  // 其他所有網址：找不到頁面（工作單 23）。建置時以 /404/ 產生，vite.config.js 改存成 404.html
  { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundPage },
]
