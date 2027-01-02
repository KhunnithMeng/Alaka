import type { Page, Route } from '@playwright/test'
import { createMockFinanceService } from '../src/services/mock/financeService'
import { ServiceError } from '../src/services/types'

export const DEMO = { name: 'Sok Dara', email: 'dara@example.com', password: 'password' }

const TOKEN = 'token='
const PHOTO = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AVN//2Q=='

interface Account {
  name: string
  email: string
  password: string
  phone?: string | null
  avatarUrl?: string | null
  settings?: object
}

const DEFAULT_SETTINGS = {
  currency: 'USD',
  dateFormat: 'medium',
  weekStart: 'monday',
  theme: 'light',
  compactTables: false,
  dailyReminder: false,
  weeklySummary: true,
  securityAlerts: true,
  startingBalanceCents: 0,
}

/**
 * Answers the app's API requests, so these tests need no backend and never touch real data.
 * It follows docs/api/openapi.yaml. Signing in lasts across reloads, as the session cookie does.
 */
export async function fakeApi(page: Page) {
  let accounts: Account[] = [{ ...DEMO }]
  let current: Account | undefined
  const finance = createMockFinanceService()

  const answer = (route: Route, status: number, body?: object) =>
    route.fulfill(body ? { status, json: body } : { status })
  const toUser = ({ name, email, phone = null, avatarUrl = null }: Account) => ({
    data: { id: 'user-1', name, email, phone, avatarUrl },
  })
  const invalid = (route: Route, field: string, message: string) =>
    answer(route, 422, { message, errors: { [field]: [message] } })
  const EMAIL_TAKEN = 'An account with this email already exists.'
  const WRONG_PASSWORD = 'Your current password is incorrect.'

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
          if (!found) return invalid(route, 'email', 'Incorrect email or password.')
          current = found
          return answer(route, 200, toUser(found))
        }
        case 'POST /api/auth/register': {
          const created: Account = body()
          if (accounts.some((item) => item.email === created.email)) {
            return invalid(route, 'email', EMAIL_TAKEN)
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

      const account = current
      switch (`${request.method()} ${pathname}`) {
        case 'PATCH /api/settings':
          account.settings = { ...account.settings, ...body() }
        // falls through
        case 'GET /api/settings':
          return answer(route, 200, { data: { ...DEFAULT_SETTINGS, ...account.settings } })
        case 'PUT /api/user': {
          const { name, email, phone, currentPassword } = body()
          if (accounts.some((item) => item !== account && item.email === email)) {
            return invalid(route, 'email', EMAIL_TAKEN)
          }
          if (email !== account.email && currentPassword !== account.password) {
            return invalid(route, 'currentPassword', WRONG_PASSWORD)
          }
          Object.assign(account, { name, email, phone: phone || null })
          return answer(route, 200, toUser(account))
        }
        case 'POST /api/user/photo':
        case 'DELETE /api/user/photo':
          account.avatarUrl = request.method() === 'POST' ? PHOTO : null
          return answer(route, 200, toUser(account))
        case 'PUT /api/user/password':
          if (body().currentPassword !== account.password) {
            return invalid(route, 'currentPassword', WRONG_PASSWORD)
          }
          account.password = body().newPassword
          return answer(route, 204)
        case 'DELETE /api/user':
          if (body().currentPassword !== account.password) {
            return invalid(route, 'currentPassword', WRONG_PASSWORD)
          }
          accounts = accounts.filter((item) => item !== account)
          current = undefined
          return answer(route, 204)
      }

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
