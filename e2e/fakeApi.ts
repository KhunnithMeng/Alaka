import type { Page, Route } from '@playwright/test'
import { createMockFinanceService } from '../src/services/mock/financeService'
import { ServiceError } from '../src/services/types'

export const DEMO = { name: 'Sok Dara', email: 'dara@example.com', password: 'password' }

const TOKEN = 'token='

/**
 * Answers the app's API requests, so these tests need no backend and never touch real data.
 * It follows docs/api/openapi.yaml. Signing in lasts across reloads, as the session cookie does.
 */
export async function fakeApi(page: Page) {
  const accounts = [DEMO]
  let current: typeof DEMO | undefined
  const finance = createMockFinanceService()

  const answer = (route: Route, status: number, body?: object) =>
    route.fulfill(body ? { status, json: body } : { status })
  const toUser = ({ name, email }: typeof DEMO) => ({
    data: { id: email, name, email, phone: null, avatarUrl: null },
  })
  const invalidEmail = (route: Route, message: string) =>
    answer(route, 422, { message, errors: { email: [message] } })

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
          return current
            ? answer(route, 200, toUser(current))
            : answer(route, 401, { message: 'Unauthenticated.' })
        case 'POST /api/auth/login': {
          const { email, password } = body()
          const found = accounts.find((item) => item.email === email && item.password === password)
          if (!found) return invalidEmail(route, 'Incorrect email or password.')
          current = found
          return answer(route, 200, toUser(found))
        }
        case 'POST /api/auth/register': {
          const created: typeof DEMO = body()
          if (accounts.some((item) => item.email === created.email)) {
            return invalidEmail(route, 'An account with this email already exists.')
          }
          accounts.push(created)
          current = created
          return answer(route, 201, toUser(created))
        }
        case 'POST /api/auth/logout':
          current = undefined
          return answer(route, 204)
      }
      if (!current) return answer(route, 401, { message: 'Unauthenticated.' })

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
      current = undefined
    },
  }
}
