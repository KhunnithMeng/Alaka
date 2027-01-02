import type { Page, Route } from '@playwright/test'
import { createMockFinanceService } from '../src/services/mock/financeService'
import { ServiceError } from '../src/services/types'

export const DEMO = { name: 'Sok Dara', email: 'dara@example.com', password: 'password' }

const TOKEN = 'token='

/**
 * Answers the app's API requests, so these tests need no backend and never touch real data.
 * It follows docs/api/openapi.yaml. Signing in lasts across reloads, as the session cookie does.
 */
export async function fakeApi(page: Page, { account = DEMO as typeof DEMO | null } = {}) {
  let isSignedIn = false
  const finance = createMockFinanceService()

  const answer = (route: Route, status: number, body?: object) =>
    route.fulfill(body ? { status, json: body } : { status })
  const user = () => ({
    data: { id: 'user-1', name: account!.name, email: account!.email, phone: null, avatarUrl: null },
  })

  await page.route(
    (url) => /^\/(api|sanctum)\//.test(url.pathname),
    async (route) => {
      const request = route.request()
      const { origin, pathname, searchParams } = new URL(request.url())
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
      }
      if (!isSignedIn) return answer(route, 401, { message: 'Unauthenticated.' })

      const [, , resource, id = ''] = pathname.split('/')
      try {
        switch (`${request.method()} ${resource}`) {
          case 'GET categories':
            return answer(route, 200, { data: await finance.listCategories() })
          case 'POST categories':
            return answer(route, 201, { data: await finance.createCategory(body()) })
          case 'PUT categories':
            return answer(route, 200, { data: await finance.updateCategory(id, body()) })
          case 'DELETE categories':
            await finance.deleteCategory(id, searchParams.get('moveRecordsToId') ?? undefined)
            return answer(route, 204)
          case 'GET transactions':
            return answer(route, 200, { data: await finance.listTransactions() })
          case 'POST transactions':
            return answer(route, 201, { data: await finance.createTransaction(body()) })
          case 'PUT transactions':
            return answer(route, 200, { data: await finance.updateTransaction(id, body()) })
          case 'DELETE transactions':
            await finance.deleteTransaction(id)
            return answer(route, 204)
        }
      } catch (error) {
        if (error instanceof ServiceError) return answer(route, 422, { message: error.message })
        throw error
      }
      return answer(route, 404, { message: 'Not found.' })
    },
  )

  return {
    /** As if the session had expired on the server */
    endSession: () => {
      isSignedIn = false
    },
  }
}
