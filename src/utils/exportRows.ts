import { useSettings } from '@/composables/useSettings'
import type { Category, Kind, Transaction } from '@/types'
import { savingsRate } from './finance'
import type { YearHistory } from './history'
import { centsToInput } from './money'
import { inRange, sortTransactions } from './transactions'

export interface RecordExport {
  kinds: readonly Kind[]
  /** Leave out to export everything */
  range?: { from: string; to: string }
}

const typeNames: Record<Kind, string> = { income: 'Income', expense: 'Expense' }

/** Amounts are in the currency shown in the app, so the headers name it. */
const withCurrency = (label: string) => `${label} (${useSettings().currency})`

/** Income first, then expenses, newest first within each. */
export function recordRows(
  transactions: readonly Transaction[],
  categoriesById: ReadonlyMap<string, Category>,
  { kinds, range }: RecordExport,
) {
  const inPeriod = range ? inRange(transactions, range.from, range.to) : transactions
  const newestFirst = sortTransactions(inPeriod, { key: 'date', direction: 'desc' })
  const rows = kinds.flatMap((kind) =>
    newestFirst
      .filter((item) => item.kind === kind)
      .map((item) => [
        typeNames[item.kind],
        item.date,
        centsToInput(item.amountCents),
        categoriesById.get(item.categoryId)?.name ?? '',
        item.remark,
      ]),
  )
  return [['Type', 'Date', withCurrency('Amount'), 'Category', 'Remark'], ...rows]
}

export function historyRows(years: readonly YearHistory[]) {
  const rows = years.map(({ year, incomeCents, expenseCents }) => {
    const rate = savingsRate(incomeCents, expenseCents)
    return [
      year,
      centsToInput(incomeCents),
      centsToInput(expenseCents),
      centsToInput(incomeCents - expenseCents),
      rate === null ? '' : `${Math.round(rate * 100)}%`,
    ]
  })
  return [
    ['Year', ...['Income', 'Expenses', 'Saved or deficit'].map(withCurrency), 'Savings rate'],
    ...rows,
  ]
}
