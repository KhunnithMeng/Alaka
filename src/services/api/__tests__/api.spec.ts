import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ServiceError } from '../../types'
import { apiAuthService as service } from '../authService'
import { onSessionEnded } from '../client'
import { apiFinanceService as finance } from '../financeService'
import { apiSettingsService } from '../settingsService'

const USER = { id: '1', name: 'Dara', email: 'dara@example.com', phone: null, avatarUrl: null }
const SIGN_IN = { email: 'dara@example.com', password: ' secret ', remember: true }

const fetchMock = vi.fn<typeof fetch>()

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
const noContent = () => new Response(null, { status: 204 })
const calls = () => fetchMock.mock.calls.map(([url, init]) => `${init?.method ?? 'GET'} ${url}`)
const sentToken = (call: number) =>
  new Headers(fetchMock.mock.calls[call]![1]?.headers).get('X-XSRF-TOKEN')

/** Answers the CSRF request with a new cookie, as the server does */
function setToken(value: string) {
  fetchMock.mockImplementationOnce(async () => {
    document.cookie = `XSRF-TOKEN=${encodeURIComponent(value)}`
    return noContent()
  })
}

beforeEach(() => {
  vi.stubGlobal('fetch', fetchMock.mockReset())
  document.cookie = 'XSRF-TOKEN=; max-age=0'
})
afterEach(() => vi.unstubAllGlobals())

describe('signing in', () => {
  it('gets a CSRF token first and sends it decoded', async () => {
    setToken('abc=')
    fetchMock.mockResolvedValueOnce(json(200, { data: USER }))

    const user = await service.signIn(SIGN_IN)

    expect(user).toEqual({ id: '1', name: 'Dara', email: 'dara@example.com' })
    expect(calls()).toEqual(['GET /sanctum/csrf-cookie', 'POST /api/auth/login'])
    expect(sentToken(1)).toBe('abc=')
    expect(JSON.parse(fetchMock.mock.calls[1]![1]!.body as string)).toEqual(SIGN_IN)
  })

  it('tries once more with a new token when the old one has expired', async () => {
    document.cookie = 'XSRF-TOKEN=old'
    fetchMock.mockResolvedValueOnce(json(419, { message: 'CSRF token mismatch.' }))
    setToken('new')
    fetchMock.mockResolvedValueOnce(json(200, { data: USER }))

    await service.signIn(SIGN_IN)

    expect([sentToken(0), sentToken(2)]).toEqual(['old', 'new'])
  })

  it('stops after the second expired token', async () => {
    document.cookie = 'XSRF-TOKEN=old'
    fetchMock.mockResolvedValueOnce(json(419, { message: 'CSRF token mismatch.' }))
    setToken('new')
    fetchMock.mockResolvedValueOnce(json(419, { message: 'CSRF token mismatch.' }))

    await expect(service.signIn(SIGN_IN)).rejects.not.toBeInstanceOf(ServiceError)
    expect(fetchMock).toHaveBeenCalledTimes(3)
  })

  it.each([
    [422, { message: 'A (and 1 more error)', errors: { email: ['A'], password: ['B'] } }, 'A'],
    [404, { message: 'This record no longer exists.' }, 'This record no longer exists.'],
    [429, { message: 'Too many attempts.' }, 'Too many attempts.'],
  ])('shows the message of a %i answer', async (status, body, message) => {
    document.cookie = 'XSRF-TOKEN=token'
    fetchMock.mockResolvedValueOnce(json(status, body))
    await expect(service.signIn(SIGN_IN)).rejects.toEqual(new ServiceError(message, status))
  })

  it('does not show technical errors', async () => {
    document.cookie = 'XSRF-TOKEN=token'
    fetchMock.mockResolvedValueOnce(json(500, { message: 'SQLSTATE[HY000]' }))
    await expect(service.signIn(SIGN_IN)).rejects.not.toBeInstanceOf(ServiceError)
  })

  it('says when the server cannot be reached', async () => {
    document.cookie = 'XSRF-TOKEN=token'
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))
    await expect(service.signIn(SIGN_IN)).rejects.toThrow('Could not reach the server')
    // What the development server answers when the API is not running
    fetchMock.mockResolvedValueOnce(new Response('', { status: 500 }))
    await expect(service.signIn(SIGN_IN)).rejects.toThrow('Could not reach the server')
  })
})

describe('the session', () => {
  it('returns the signed-in user with phone and photo', async () => {
    const filled = { ...USER, phone: '012345678', avatarUrl: 'http://localhost/a.jpg' }
    fetchMock.mockResolvedValueOnce(json(200, { data: filled }))
    expect(await service.getCurrentUser()).toEqual(filled)
    expect(calls()).toEqual(['GET /api/user'])
  })

  it('returns null when nobody is signed in', async () => {
    fetchMock.mockResolvedValueOnce(json(401, { message: 'Unauthenticated.' }))
    expect(await service.getCurrentUser()).toBeNull()
  })

  it('fails when the server cannot tell who is signed in', async () => {
    fetchMock.mockResolvedValueOnce(json(500, { message: 'Server Error' }))
    await expect(service.getCurrentUser()).rejects.toThrow()
  })

  it('signs out, also when the session had already ended', async () => {
    document.cookie = 'XSRF-TOKEN=token'
    fetchMock.mockResolvedValueOnce(noContent())
    await service.signOut()
    fetchMock.mockResolvedValueOnce(json(401, { message: 'Unauthenticated.' }))
    await service.signOut()
    expect(calls()).toEqual(['POST /api/auth/logout', 'POST /api/auth/logout'])
  })
})

describe('records', () => {
  it('uses the addresses of the contract', async () => {
    document.cookie = 'XSRF-TOKEN=token'
    fetchMock.mockImplementation(async () => noContent())
    await finance.listCategories()
    await finance.deleteCategory('a')
    await finance.deleteCategory('a', 'b')
    await finance.deleteTransaction('c')
    await apiSettingsService.updateSettings({ theme: 'dark' })
    expect(calls()).toEqual([
      'GET /api/categories',
      'DELETE /api/categories/a',
      'DELETE /api/categories/a?moveRecordsToId=b',
      'DELETE /api/transactions/c',
      'PATCH /api/settings',
    ])
  })

  it('tells the app when the session has ended', async () => {
    const handler = vi.fn()
    onSessionEnded(handler)
    fetchMock.mockImplementation(async () => json(401, { message: 'Unauthenticated.' }))
    await expect(finance.listTransactions()).rejects.toThrow('Your session has ended')
    expect(handler).toHaveBeenCalledTimes(1)
  })
})

describe('the profile', () => {
  it('sends a photo as a file, without setting the type itself', async () => {
    document.cookie = 'XSRF-TOKEN=token'
    fetchMock.mockImplementation(async () => json(200, { data: USER }))
    await service.updatePhoto(new Blob(['x'], { type: 'image/jpeg' }))
    await service.updatePhoto(null)
    expect(calls()).toEqual(['POST /api/user/photo', 'DELETE /api/user/photo'])
    const init = fetchMock.mock.calls[0]![1]!
    expect(new Headers(init.headers).has('Content-Type')).toBe(false)
    const photo = (init.body as FormData).get('photo') as File
    expect([photo.name, photo.type]).toEqual(['photo.jpg', 'image/jpeg'])
  })

  it('sends the password when deleting the account', async () => {
    document.cookie = 'XSRF-TOKEN=token'
    fetchMock.mockResolvedValueOnce(noContent())
    await service.deleteAccount(' secret ')
    expect(calls()).toEqual(['DELETE /api/user'])
    expect(fetchMock.mock.calls[0]![1]!.body).toBe('{"currentPassword":" secret "}')
  })
})
