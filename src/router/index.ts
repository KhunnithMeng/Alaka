import { createRouter, createWebHistory, START_LOCATION, type RouterHistory } from 'vue-router'
import { useToast } from '@/composables/useToast'
import { onSessionEnded, SESSION_ENDED } from '@/services'
import { useAuthStore } from '@/stores/auth'
import { routes } from './routes'

/** The sign-in page, which returns to the given page afterwards. */
const signInRoute = (returnTo: string) => ({
  name: 'login',
  query: returnTo === '/' ? {} : { redirect: returnTo },
})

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
      return signInRoute(to.fullPath)
    }
    if (to.meta.access === 'guest' && auth.isAuthenticated) return { name: 'dashboard' }
  })

  router.afterEach((to) => {
    document.title = `${to.meta.title} | Alaka`
  })

  // The code of a page is loaded when it opens. After an update, a tab that was already open asks
  // for files that are gone, so the new version is loaded instead.
  router.onError(async (_error, to, from) => {
    // Loading again would not help the first page, and could go on forever
    if (from === START_LOCATION) return
    const isReachable = await fetch('/', { cache: 'no-store' }).then(
      (response) => response.ok,
      () => false,
    )
    if (isReachable) window.location.assign(router.resolve(to).href)
    else useToast().showToast('This page could not be opened. Please try again.', 4000)
  })

  // For example after a long break, or when the password was changed on another device
  onSessionEnded(async () => {
    const auth = useAuthStore()
    if (!auth.isAuthenticated) return
    auth.clear()
    await router.replace(signInRoute(router.currentRoute.value.fullPath))
    // Last, because the page that closes may show its own message
    useToast().showToast(SESSION_ENDED, 5000)
  })

  return router
}

export default createAppRouter(createWebHistory(import.meta.env.BASE_URL))
