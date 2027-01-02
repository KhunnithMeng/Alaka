import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory } from 'vue-router'
import { authService } from '@/services'
import { useAuthStore } from '@/stores/auth'
import { createAppRouter } from '..'
import { redirectTarget } from '../redirect'

const USER = { id: '1', name: 'Dara', email: 'dara@example.com' }

describe('route access', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.spyOn(authService, 'getCurrentUser').mockResolvedValue(null)
    setActivePinia(createPinia())
  })

  const signedIn = () => vi.mocked(authService.getCurrentUser).mockResolvedValue(USER)

  it('sends signed-out visitors to sign in and remembers the page', async () => {
    const router = createAppRouter(createMemoryHistory())
    await router.push('/expenses')
    expect(router.currentRoute.value.name).toBe('login')
    expect(router.currentRoute.value.query.redirect).toBe('/expenses')
  })

  it.each(['/', '/auth'])('shows the sign-in form when a signed-out visitor opens %s', async (path) => {
    const router = createAppRouter(createMemoryHistory())
    await router.push(path)
    expect(router.currentRoute.value.fullPath).toBe('/login')
    expect(router.currentRoute.value.name).toBe('login')
  })

  it('opens the dashboard at / for signed-in users', async () => {
    signedIn()
    const router = createAppRouter(createMemoryHistory())
    await router.push('/')
    expect(router.currentRoute.value.name).toBe('dashboard')
  })

  it('keeps signed-in users away from the sign-in page', async () => {
    signedIn()
    const router = createAppRouter(createMemoryHistory())
    await router.push('/login')
    expect(router.currentRoute.value.name).toBe('dashboard')
  })

  it('asks the server only once who is signed in', async () => {
    signedIn()
    const router = createAppRouter(createMemoryHistory())
    await router.push('/income')
    await router.push('/expenses')
    expect(router.currentRoute.value.name).toBe('expenses')
    expect(useAuthStore().user).toEqual(USER)
    expect(authService.getCurrentUser).toHaveBeenCalledTimes(1)
  })

  it('asks again after the server could not be reached', async () => {
    vi.mocked(authService.getCurrentUser).mockRejectedValue(new Error('offline'))
    const router = createAppRouter(createMemoryHistory())
    await router.push('/income')
    expect(router.currentRoute.value.name).toBe('login')
    signedIn()
    await router.push('/income')
    expect(router.currentRoute.value.name).toBe('income')
  })
})

describe('redirectTarget', () => {
  it.each(['//evil.example', '/\\evil.example', 'https://evil.example', undefined, ['/a']])(
    'rejects %s',
    (value) => expect(redirectTarget(value)).toBe('/'),
  )

  it('allows paths inside the app', () => {
    expect(redirectTarget('/expenses?page=2')).toBe('/expenses?page=2')
  })
})
