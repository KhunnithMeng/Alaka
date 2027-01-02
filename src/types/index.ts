export type Kind = 'income' | 'expense'

export interface Category {
  id: string
  kind: Kind
  name: string
  description: string
  icon: string
  hue: number
}

/** What the user enters; the service assigns the id. */
export type CategoryInput = Omit<Category, 'id'>

export interface Transaction {
  id: string
  kind: Kind
  /** Local calendar date, YYYY-MM-DD */
  date: string
  amountCents: number
  categoryId: string
  remark: string
}

/** What the user enters; the service assigns the id. */
export type TransactionInput = Omit<Transaction, 'id'>

export type Currency = 'USD' | 'KHR'

export interface Settings {
  currency: Currency
  /** 31 Dec 2026, 31/12/2026 or 2026-12-31 */
  dateFormat: 'medium' | 'slash' | 'iso'
  weekStart: 'monday' | 'sunday'
  theme: 'light' | 'dark' | 'system'
  compactTables: boolean
  dailyReminder: boolean
  weeklySummary: boolean
  securityAlerts: boolean
  /** Money from before the first record. Negative for a debt. */
  startingBalanceCents: number
}

export interface User {
  id: string
  name: string
  email: string
  phone?: string
  avatarUrl?: string
}

/** What the user can edit. The photo is saved on its own. */
export interface ProfileInput {
  name: string
  email: string
  phone: string
  /** Only needed when the email changes */
  currentPassword?: string
}

export interface PasswordChange {
  currentPassword: string
  newPassword: string
}

export interface SignInPayload {
  email: string
  password: string
  remember: boolean
}

export interface SignUpPayload {
  name: string
  email: string
  password: string
}
