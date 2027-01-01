import type { User } from '@/types'
import { readJson, removeItem, writeJson } from '@/utils/storage'
import { ServiceError, type AuthService } from '../types'
import { delay } from './delay'

const USERS_KEY = 'alaka-mock-users'
const SESSION_KEY = 'alaka-mock-session'

const DEMO_USER: User = { id: 'user-demo', name: 'Sok Dara', email: 'dara@example.com' }

const normalizeEmail = (email: string) => email.trim().toLowerCase()
const storedUsers = () => readJson<User[]>(localStorage, USERS_KEY) ?? []

/** The demo user is only stored after an edit, and comes back unchanged when deleted. */
function listUsers() {
  const users = storedUsers()
  return users.some((user) => user.id === DEMO_USER.id) ? users : [DEMO_USER, ...users]
}

const findUser = (email: string) => listUsers().find((user) => user.email === normalizeEmail(email))

/** The signed-in user, and where the session is kept. */
function findSession() {
  for (const storage of [sessionStorage, localStorage]) {
    const user = readJson<User>(storage, SESSION_KEY)
    if (user) return { user, storage }
  }
  return null
}

function requireSession() {
  const session = findSession()
  if (!session) throw new ServiceError('Your session has ended. Please sign in again.')
  return session
}

function updateUser(changes: Partial<User>) {
  const { user, storage } = requireSession()
  const updated: User = { ...user, ...changes }
  writeJson(localStorage, USERS_KEY, [
    ...storedUsers().filter((item) => item.id !== user.id),
    updated,
  ])
  writeJson(storage, SESSION_KEY, updated)
  return updated
}

function endSession() {
  removeItem(sessionStorage, SESSION_KEY)
  removeItem(localStorage, SESSION_KEY)
}

/**
 * Demo only, NOT secure: any password is accepted for a known email.
 * Passwords are deliberately never stored in the browser.
 */
export const mockAuthService: AuthService = {
  async getCurrentUser() {
    return findSession()?.user ?? null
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
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: name.trim(),
      email: normalizeEmail(email),
    }
    writeJson(localStorage, USERS_KEY, [...storedUsers(), user])
    writeJson(sessionStorage, SESSION_KEY, user)
    return user
  },

  async signOut() {
    endSession()
  },

  async updateProfile({ name, email, phone }) {
    await delay()
    const owner = findUser(email)
    if (owner && owner.id !== requireSession().user.id) {
      throw new ServiceError('An account with this email already exists.')
    }
    return updateUser({
      name: name.trim(),
      email: normalizeEmail(email),
      phone: phone.trim() || undefined,
    })
  },

  async updatePhoto(imageUrl) {
    await delay()
    return updateUser({ avatarUrl: imageUrl ?? undefined })
  },

  async changePassword() {
    await delay()
    requireSession()
  },

  async deleteAccount() {
    await delay()
    const { user } = requireSession()
    writeJson(
      localStorage,
      USERS_KEY,
      storedUsers().filter((item) => item.id !== user.id),
    )
    endSession()
  },
}
