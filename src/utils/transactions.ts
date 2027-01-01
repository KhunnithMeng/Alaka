import type { Transaction } from '@/types'
import { countCalendarUnits, type DateUnit } from './date'
import { centsToInput, formatMoney, parseMoney } from './money'

export type Period = 'all' | DateUnit

export interface TransactionFilters {
  from: string
  to: string
  categoryId: string
  remark: string
  /** As typed. Matches the exact amount. */
  amount: string
}

export interface TransactionSort {
  key: 'date' | 'amountCents'
  direction: 'asc' | 'desc'
}

export const emptyFilters = (): TransactionFilters => ({
  from: '',
  to: '',
  categoryId: '',
  remark: '',
  amount: '',
})

export const sumCents = (items: readonly Transaction[]) =>
  items.reduce((sum, item) => sum + item.amountCents, 0)

/** "+$80.00" for income, "-$4.50" for an expense */
export const formatSignedAmount = (item: Transaction) =>
  (item.kind === 'income' ? '+' : '-') + formatMoney(item.amountCents)

export function filterTransactions(items: readonly Transaction[], filters: TransactionFilters) {
  const remark = filters.remark.trim().toLowerCase()
  const hasAmount = filters.amount.trim() !== ''
  const amountCents = parseMoney(filters.amount)
  return items.filter(
    (item) =>
      (!filters.from || item.date >= filters.from) &&
      (!filters.to || item.date <= filters.to) &&
      (!filters.categoryId || item.categoryId === filters.categoryId) &&
      (!remark || item.remark.toLowerCase().includes(remark)) &&
      (!hasAmount ||
        // Compared as shown, since several amounts in cents can show as the same riel
        (amountCents !== null && centsToInput(item.amountCents) === centsToInput(amountCents))),
  )
}

export function sortTransactions(items: readonly Transaction[], sort: TransactionSort) {
  const order = sort.direction === 'asc' ? 1 : -1
  return [...items].sort((a, b) => {
    const [x, y] = [a[sort.key], b[sort.key]]
    return x === y ? 0 : x > y ? order : -order
  })
}

/** Records in a YYYY-MM month. */
export const inMonth = (items: readonly Transaction[], month: string) =>
  items.filter((item) => item.date.startsWith(month))

/** Records from one date through another, both included. */
export const inRange = (items: readonly Transaction[], from: string, to: string) =>
  items.filter((item) => item.date >= from && item.date <= to)

/** Records in the day, month or year that contains today. */
export function inCurrentPeriod(items: readonly Transaction[], period: Period, today: string) {
  if (period === 'all') return [...items]
  const prefix = today.slice(0, { day: 10, month: 7, year: 4 }[period])
  return items.filter((item) => item.date.startsWith(prefix))
}

/** Total divided by all calendar units from the first record through today. */
export function averageCents(items: readonly Transaction[], unit: DateUnit, today: string) {
  if (items.length === 0) return 0
  const first = items.reduce((min, item) => (item.date < min ? item.date : min), today)
  return Math.round(sumCents(items) / countCalendarUnits(first, today, unit))
}

/** Record count and total for every category that has records, keyed by category id. */
export function summarizeByCategory(items: readonly Transaction[]) {
  const summaries = new Map<string, { count: number; totalCents: number }>()
  for (const item of items) {
    const summary = summaries.get(item.categoryId) ?? { count: 0, totalCents: 0 }
    summary.count += 1
    summary.totalCents += item.amountCents
    summaries.set(item.categoryId, summary)
  }
  return summaries
}

/** The category with the highest total, or null without records. */
export function topCategory(items: readonly Transaction[]) {
  let top: { categoryId: string; totalCents: number } | null = null
  for (const [categoryId, { totalCents }] of summarizeByCategory(items)) {
    if (!top || totalCents > top.totalCents) top = { categoryId, totalCents }
  }
  return top
}

/** Every category that has records, highest total first, with its share of the total from 0 to 1. */
export function rankCategories(items: readonly Transaction[]) {
  const sum = sumCents(items)
  return [...summarizeByCategory(items)]
    .map(([categoryId, { totalCents }]) => ({
      categoryId,
      totalCents,
      share: sum === 0 ? 0 : totalCents / sum,
    }))
    .sort((a, b) => b.totalCents - a.totalCents)
}

export interface CategoryChange {
  categoryId: string
  totalCents: number
  previousCents: number
  /** Records in the current period */
  count: number
  /** Share of the current total, from 0 to 1 */
  share: number
}

/** Every category with records in either period, highest current total first. */
export function compareCategories(
  current: readonly Transaction[],
  previous: readonly Transaction[],
): CategoryChange[] {
  const now = summarizeByCategory(current)
  const before = summarizeByCategory(previous)
  const sum = sumCents(current)
  return [...new Set([...now.keys(), ...before.keys()])]
    .map((categoryId) => {
      const { totalCents, count } = now.get(categoryId) ?? { totalCents: 0, count: 0 }
      return {
        categoryId,
        totalCents,
        count,
        previousCents: before.get(categoryId)?.totalCents ?? 0,
        share: sum === 0 ? 0 : totalCents / sum,
      }
    })
    .sort((a, b) => b.totalCents - a.totalCents)
}
