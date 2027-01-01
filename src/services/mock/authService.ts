import type { User } from '@/types'
import { readJson, removeItem, writeJson } from '@/utils/storage'
import { ServiceError, type AuthService } from '../types'
import { delay } from './delay'

const USERS_KEY = 'alaka-mock-users'
const SESSION_KEY = 'alaka-mock-session'

const DEMO_USER: User = { id: 'user-demo', name: 'Sok Dara', email: 'dara@example.com' }

const normalizeEmail = (email: string) => email.trim().toLowerCase()
const listUsers = () => [DEMO_USER, ...(readJson<User[]>(localStorage, USERS_KEY) ?? [])]
const findUser = (email: string) =>
  listUsers().find((user) => user.email === normalizeEmail(email))

/**
 * Demo only, NOT secure: any password is accepted for a known email.
 * Passwords are deliberately never stored in the browser.
 */
export const mockAuthService: AuthService = {
  async getCurrentUser() {
    return (
      readJson<User>(sessionStorage, SESSION_KEY) ?? readJson<User>(localStorage, SESSION_KEY)
    )
  },

  async signIn({ email, remember }) {
    await delay()
    const user = findUser(email)
    if (!user) throw new ServiceError('Incorrect email or password.')
    writeJson(remember ? localStorage : sessionStorage, SESSION_KEY, user)
    return user
  },

  async signUp({ name, email }) {
    await delay()
    if (findUser(email)) throw new ServiceError('An account with this email already exists.')
    const user: User = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      email: normalizeEmail(email),
    }
    writeJson(localStorage, USERS_KEY, [...(readJson<User[]>(localStorage, USERS_KEY) ?? []), user])
    writeJson(sessionStorage, SESSION_KEY, user)
    return user
  },

  async signOut() {
    removeItem(sessionStorage, SESSION_KEY)
    removeItem(localStorage, SESSION_KEY)
  },
}
