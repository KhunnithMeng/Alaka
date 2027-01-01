import type { Transaction } from '@/types'
import { monthOf } from './date'

export interface Totals {
  incomeCents: number
  expenseCents: number
}

export interface YearHistory extends Totals {
  /** YYYY */
  year: string
  /** Newest first, and only up to this month in the current year. `month` is YYYY-MM. */
  months: (Totals & { month: string })[]
}

function addUp(items: readonly Totals[]): Totals {
  return {
    incomeCents: items.reduce((sum, item) => sum + item.incomeCents, 0),
    expenseCents: items.reduce((sum, item) => sum + item.expenseCents, 0),
  }
}

/** Totals for this year and every other year with records, newest first. */
export function yearlyHistory(transactions: readonly Transaction[], today: string) {
  const byMonth = new Map<string, Totals>()
  for (const { kind, date, amountCents } of transactions) {
    const totals = byMonth.get(monthOf(date)) ?? { incomeCents: 0, expenseCents: 0 }
    totals[kind === 'income' ? 'incomeCents' : 'expenseCents'] += amountCents
    byMonth.set(monthOf(date), totals)
  }

  const thisYear = today.slice(0, 4)
  const years = new Set([thisYear, ...[...byMonth.keys()].map((month) => month.slice(0, 4))])
  const history = [...years]
    .sort()
    .reverse()
    .map((year): YearHistory => {
      const count = year === thisYear ? Number(today.slice(5, 7)) : 12
      const months = Array.from({ length: count }, (_, index) => {
        const month = `${year}-${String(count - index).padStart(2, '0')}`
        return { month, ...(byMonth.get(month) ?? { incomeCents: 0, expenseCents: 0 }) }
      })
      return { year, months, ...addUp(months) }
    })
  return { years: history, total: addUp(history) }
}
