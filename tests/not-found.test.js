// 找不到頁面（工作單 23）：網址分流、作品代號不存在時顯示找不到頁面且保留網址、建置時產生 404.html。
// 頁面元件以替身取代（只測路由，不編譯 .vue）。
import { describe, it, expect, vi } from 'vitest'
import { createRouter, createMemoryHistory } from 'vue-router'
import viteConfig from '../vite.config.js'
import { projects } from '../src/data/projects.js'

vi.mock('@/pages/HomePage.vue', () => ({ default: { name: 'HomePage', render: () => null } }))
vi.mock('@/pages/NotFoundPage.vue', () => ({ default: { name: 'NotFoundPage', render: () => null } }))

const { routes } = await import('../src/router/routes.js')

// 以記憶體歷史紀錄建立 Router，前往 path 後回傳目前路由
async function visit(path) {
  const router = createRouter({ history: createMemoryHistory(), routes })
  await router.push(path)
  return router.currentRoute.value
}

describe('網址分流', () => {
  it('首頁與每個作品網址照常', async () => {
    expect((await visit('/')).name).toBe('home')
    for (const project of projects) {
      const route = await visit(`/projects/${project.id}/`)
      expect(route.name, project.id).toBe('project')
      expect(route.params.id).toBe(project.id)
    }
  })

  it('不存在的網址顯示找不到頁面，網址不變', async () => {
    for (const path of ['/contact', '/about/', '/projects/', '/a/b/c']) {
      const route = await visit(path)
      expect(route.name, path).toBe('not-found')
      expect(route.path, path).toBe(path)
    }
  })

  it('作品代號不存在（含舊代號 copywriting）顯示找不到頁面，保留結尾斜線、查詢與 #', async () => {
    const route = await visit('/projects/tickbrik/?from=cv#top')
    expect(route.name).toBe('not-found')
    expect(route.fullPath).toBe('/projects/tickbrik/?from=cv#top')
    expect((await visit('/projects/copywriting/')).fullPath).toBe('/projects/copywriting/')
  })

  it('找不到頁面的路由名稱為 not-found（SiteNav 依它切換連結）', () => {
    const notFound = routes.find((route) => route.name === 'not-found')
    expect(notFound?.path).toBe('/:pathMatch(.*)*')
  })
})

describe('建置產生 404.html', () => {
  const { includedRoutes, htmlFileName } = viteConfig.ssgOptions

  it('includedRoutes 加上 /404/，不含帶參數的路徑', () => {
    const paths = includedRoutes(['/', '/projects/:id/', '/:pathMatch(.*)*'])
    expect(paths).toContain('/404/')
    expect(paths.filter((path) => path.includes(':'))).toEqual([])
  })

  it('404.html 的分頁標題改為「404｜Irene Cheng」，其他頁面不變', () => {
    const { onPageRendered } = viteConfig.ssgOptions
    const html = '<head><title>Irene Cheng｜系統分析×使用者體驗設計</title></head>'
    expect(onPageRendered('/404/', html)).toBe('<head><title>404｜Irene Cheng</title></head>')
    expect(onPageRendered('/', html)).toBe(html)
    expect(onPageRendered('/projects/tickbrick/', html)).toBe(html)
  })

  it('404/index.html 改存成 404.html，其他檔名不變', () => {
    expect(htmlFileName('404/index.html')).toBe('404.html')
    expect(htmlFileName('index.html')).toBe('index.html')
    expect(htmlFileName('projects/tickbrick/index.html')).toBe('projects/tickbrick/index.html')
  })
})
