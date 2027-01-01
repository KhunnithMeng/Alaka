import { describe, expect, it } from 'vitest'
import { seedTransactions } from '@/services/mock/seed'
import {
  averageCents,
  emptyFilters,
  filterTransactions,
  inCurrentPeriod,
  sortTransactions,
  summarizeByCategory,
  sumCents,
  topCategory,
} from '../transactions'

// The design fixes today at this date, so its figures can be checked exactly.
const TODAY = '2026-12-30'
const expenses = seedTransactions.filter((item) => item.kind === 'expense')
const filter = (change: object) => filterTransactions(expenses, { ...emptyFilters(), ...change })

describe('statistics', () => {
  it('matches the figures in the design', () => {
    expect(sumCents(expenses)).toBe(467835)
    expect(averageCents(expenses, 'month', TODAY)).toBe(17994)
    expect(topCategory(expenses)).toEqual({ categoryId: 'expense-housing', totalCents: 270000 })
    expect(sumCents(inCurrentPeriod(expenses, 'day', TODAY))).toBe(2050)
    expect(sumCents(inCurrentPeriod(expenses, 'month', TODAY))).toBe(85835)
  })

  it('counts and totals records by category', () => {
    const summaries = summarizeByCategory(expenses)
    expect(summaries.get('expense-housing')).toEqual({ count: 6, totalCents: 270000 })
    const total = [...summaries.values()].reduce((sum, item) => sum + item.totalCents, 0)
    expect(total).toBe(sumCents(expenses))
  })

  it('handles no records', () => {
    expect(averageCents([], 'day', TODAY)).toBe(0)
    expect(topCategory([])).toBeNull()
    expect(summarizeByCategory([]).size).toBe(0)
  })
})

describe('filterTransactions', () => {
  it('includes both ends of the date range', () => {
    expect(filter({ from: '2026-12-27', to: '2026-12-28' })).toHaveLength(2)
  })

  it('matches part of the remark and the exact amount', () => {
    expect(filter({ remark: ' RENT ' })).toHaveLength(6)
    expect(filter({ amount: '42.5' })).toHaveLength(1)
    expect(filter({ amount: '42' })).toHaveLength(0)
    expect(filter({ amount: 'abc' })).toHaveLength(0)
  })
})

describe('sortTransactions', () => {
  it('sorts without changing the original', () => {
    const before = [...expenses]
    const sorted = sortTransactions(expenses, { key: 'amountCents', direction: 'asc' })
    expect(sorted[0]?.amountCents).toBe(450)
    expect(sorted.at(-1)?.amountCents).toBe(90000)
    expect(expenses).toEqual(before)
  })
})
