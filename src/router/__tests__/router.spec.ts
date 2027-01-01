import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { createAppRouter } from '..'
import { redirectTarget } from '../redirect'

const credentials = { email: 'dara@example.com', password: 'any-password', remember: false }

describe('route access', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    setActivePinia(createPinia())
  })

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
    await useAuthStore().signIn(credentials)
    const router = createAppRouter(createMemoryHistory())
    await router.push('/')
    expect(router.currentRoute.value.name).toBe('dashboard')
  })

  it('keeps signed-in users away from the sign-in page', async () => {
    await useAuthStore().signIn(credentials)
    const router = createAppRouter(createMemoryHistory())
    await router.push('/login')
    expect(router.currentRoute.value.name).toBe('dashboard')
  })

  it('restores a saved session after a reload', async () => {
    await useAuthStore().signIn({ ...credentials, remember: true })
    sessionStorage.clear()
    setActivePinia(createPinia())
    const router = createAppRouter(createMemoryHistory())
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
