import { ServiceError } from '../types'

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

const UNREACHABLE = 'Could not reach the server. Check that it is running, then try again.'
export const SESSION_ENDED = 'Your session has ended. Please sign in again.'

/** These answers explain in plain words what the user can do. */
const EXPLAINED_STATUSES = [404, 422, 429]

let sessionEnded = () => {}

/** Called when the API answers that nobody is signed in. */
export function onSessionEnded(handler: () => void) {
  sessionEnded = handler
}

async function send(url: string, init: RequestInit) {
  let response: Response
  try {
    response = await fetch(url, init)
  } catch {
    throw new ServiceError(UNREACHABLE)
  }
  // The API always answers with JSON. Anything else comes from the proxy in front of it.
  const isJson = response.headers.get('Content-Type')?.includes('application/json')
  if (response.status >= 500 && !isJson) throw new ServiceError(UNREACHABLE)
  return response
}

function csrfToken() {
  const value = /(?:^|; )XSRF-TOKEN=([^;]*)/.exec(document.cookie)?.[1]
  return value === undefined ? null : decodeURIComponent(value)
}

async function refreshCsrfToken() {
  await send('/sanctum/csrf-cookie', {})
  return csrfToken() ?? ''
}

async function toError(response: Response) {
  if (response.status === 401) {
    sessionEnded()
    return new ServiceError(SESSION_ENDED, 401)
  }
  if (!EXPLAINED_STATUSES.includes(response.status)) {
    return new Error(`The API answered ${response.status}`)
  }
  const { message, errors } = (await response.json()) as {
    message: string
    errors?: Record<string, string[]>
  }
  // With several errors, the message ends in "(and 2 more errors)", so show the first one
  const first = Object.values(errors ?? {})[0]?.[0]
  return new ServiceError(first ?? message, response.status)
}

/**
 * Sends a request to the API and returns its `data`. The session is a cookie, which the browser
 * sends by itself. Changes also need the CSRF token, which is fetched again when it has expired.
 */
export async function request<T = void>(method: Method, path: string, body?: object): Promise<T> {
  async function attempt() {
    const headers: Record<string, string> = { Accept: 'application/json' }
    if (method !== 'GET') headers['X-XSRF-TOKEN'] = csrfToken() ?? (await refreshCsrfToken())
    // The browser sets the type of a form itself, because it includes a separator
    if (body instanceof FormData) return send(`/api${path}`, { method, headers, body })
    if (body) headers['Content-Type'] = 'application/json'
    return send(`/api${path}`, { method, headers, body: body && JSON.stringify(body) })
  }

  let response = await attempt()
  if (response.status === 419) {
    await refreshCsrfToken()
    response = await attempt()
  }
  if (!response.ok) throw await toError(response)
  if (response.status === 204) return undefined as T
  return ((await response.json()) as { data: T }).data
}
