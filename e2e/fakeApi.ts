import type { Page, Route } from '@playwright/test'

export const DEMO = { name: 'Sok Dara', email: 'dara@example.com', password: 'password' }

const TOKEN = 'token='

/**
 * Answers the app's API requests, so these tests need no backend and never touch real data.
 * It follows docs/api/openapi.yaml. Signing in lasts across reloads, as the session cookie does.
 */
export async function fakeApi(page: Page, { account = DEMO as typeof DEMO | null } = {}) {
  let isSignedIn = false

  const answer = (route: Route, status: number, body?: object) =>
    route.fulfill(body ? { status, json: body } : { status })
  const user = () => ({
    data: { id: 'user-1', name: account!.name, email: account!.email, phone: null, avatarUrl: null },
  })

  await page.route(
    (url) => /^\/(api|sanctum)\//.test(url.pathname),
    async (route) => {
      const request = route.request()
      const { origin, pathname } = new URL(request.url())
      const body = () => request.postDataJSON()

      if (pathname === '/sanctum/csrf-cookie') {
        await page
          .context()
          .addCookies([{ name: 'XSRF-TOKEN', value: encodeURIComponent(TOKEN), url: origin }])
        return answer(route, 204)
      }
      if (request.method() !== 'GET' && request.headers()['x-xsrf-token'] !== TOKEN) {
        return answer(route, 419, { message: 'CSRF token mismatch.' })
      }

      switch (`${request.method()} ${pathname}`) {
        case 'GET /api/user':
          return isSignedIn
            ? answer(route, 200, user())
            : answer(route, 401, { message: 'Unauthenticated.' })
        case 'POST /api/auth/login': {
          const { email, password } = body()
          if (!account || email !== account.email || password !== account.password) {
            const message = 'Incorrect email or password.'
            return answer(route, 422, { message, errors: { email: [message] } })
          }
          isSignedIn = true
          return answer(route, 200, user())
        }
        case 'POST /api/auth/register':
          if (account) return answer(route, 403, { message: 'Sign-up is closed.' })
          account = body()
          isSignedIn = true
          return answer(route, 201, user())
        case 'POST /api/auth/logout':
          isSignedIn = false
          return answer(route, 204)
        default:
          return answer(route, 404, { message: 'Not found.' })
      }
    },
  )
}
