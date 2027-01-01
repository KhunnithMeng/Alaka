import { createRouter, createWebHistory, type RouterHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { routes } from './routes'

export function createAppRouter(history: RouterHistory) {
  const router = createRouter({
    history,
    routes,
    scrollBehavior: (to, from, savedPosition) => {
      // Opening a side panel only changes the query, so the page stays where it is.
      if (to.path === from.path) return false
      return savedPosition ?? { top: 0 }
    },
  })

  router.beforeEach(async (to) => {
    const auth = useAuthStore()
    await auth.restore()

    if (to.meta.access === 'user' && !auth.isAuthenticated) {
      return { name: 'login', query: to.fullPath === '/' ? {} : { redirect: to.fullPath } }
    }
    if (to.meta.access === 'guest' && auth.isAuthenticated) return { name: 'dashboard' }
  })

  router.afterEach((to) => {
    document.title = `${to.meta.title} | Alaka`
  })

  return router
}

export default createAppRouter(createWebHistory(import.meta.env.BASE_URL))
