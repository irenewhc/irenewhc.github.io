// 路由表：首頁與作品網址（作品網址顯示首頁＋作品浮層，由 ProjectsSection 依網址開關）
import HomePage from '@/pages/HomePage.vue'

export const routes = [
  { path: '/', name: 'home', component: HomePage },
  { path: '/projects/:id/', name: 'project', component: HomePage, props: true },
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
]
