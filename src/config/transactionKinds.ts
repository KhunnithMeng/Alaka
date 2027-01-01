import type { IconName } from '@/components/ui/icons'
import type { Kind } from '@/types'

interface KindConfig {
  title: string
  noun: string
  description: string
  addDescription: string
  icon: IconName
  /** CSS color used for amounts and accents */
  color: string
}

/** Everything that differs between the Expenses and Income pages. */
export const transactionKinds: Record<Kind, KindConfig> = {
  expense: {
    title: 'Expenses',
    noun: 'Expense',
    description: 'Manage and track your spending.',
    addDescription: 'Record money you have spent.',
    icon: 'receipt',
    color: 'var(--expense)',
  },
  income: {
    title: 'Income',
    noun: 'Income',
    description: 'Manage and track your earnings.',
    addDescription: 'Record money you have received.',
    icon: 'wallet',
    color: 'var(--income)',
  },
}
