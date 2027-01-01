import type { IconName } from '@/components/ui/icons'

export type NavCount = 'expenses' | 'income' | 'categories'

export interface NavItem {
  /** Route name */
  to: string
  label: string
  icon: IconName
  count?: NavCount
}

export const primaryNav: NavItem[] = [
  { to: 'dashboard', label: 'Dashboard', icon: 'home' },
  { to: 'expenses', label: 'Expenses', icon: 'receipt', count: 'expenses' },
  { to: 'income', label: 'Income', icon: 'wallet', count: 'income' },
  { to: 'categories', label: 'Categories', icon: 'tag', count: 'categories' },
  { to: 'report', label: 'Report', icon: 'trend' },
]

export const accountNav: NavItem[] = [
  { to: 'profile', label: 'My Profile', icon: 'user' },
  { to: 'settings', label: 'Settings', icon: 'gear' },
]
