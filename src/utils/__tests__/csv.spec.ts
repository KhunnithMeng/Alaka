import { describe, expect, it } from 'vitest'
import type { Category, Kind, Transaction } from '@/types'
import { toCsv } from '../csv'
import { historyRows, recordRows } from '../exportRows'

describe('toCsv', () => {
  it('quotes commas, quotes and line breaks', () => {
    expect(
      toCsv([
        ['a', 'b'],
        ['x, y', 'say "hi"\nbye'],
      ]),
    ).toBe('a,b\r\n"x, y","say ""hi""\nbye"')
  })

  it('stops text from running as a formula, but keeps negative numbers', () => {
    expect(toCsv([['=1+1', '+855 12', '-x', '@cmd', '\t=1', '-250.00', '-23%']])).toBe(
      "'=1+1,'+855 12,'-x,'@cmd,'\t=1,-250.00,-23%",
    )
    expect(toCsv([['=HYPERLINK("a","b")']])).toBe(`"'=HYPERLINK(""a"",""b"")"`)
  })
})

describe('export rows', () => {
  const record = (kind: Kind, date: string, amountCents: number): Transaction => ({
    id: `${kind}-${date}`,
    kind,
    date,
    amountCents,
    categoryId: 'food',
    remark: 'Note',
  })
  const categoriesById = new Map([['food', { name: 'Food' } as Category]])
  const records = [
    record('expense', '2026-11-30', 100),
    record('expense', '2026-12-01', 1205),
    record('income', '2026-12-02', 50000),
  ]

  it('lists the chosen type and dates', () => {
    expect(
      recordRows(records, categoriesById, {
        kinds: ['income', 'expense'],
        range: { from: '2026-12-01', to: '2026-12-31' },
      }),
    ).toEqual([
      ['Type', 'Date', 'Amount (USD)', 'Category', 'Remark'],
      ['Income', '2026-12-02', '500.00', 'Food', 'Note'],
      ['Expense', '2026-12-01', '12.05', 'Food', 'Note'],
    ])
    expect(recordRows(records, categoriesById, { kinds: ['expense'] })).toHaveLength(3)
  })

  it('leaves the savings rate empty without income', () => {
    expect(
      historyRows([{ year: '2024', incomeCents: 0, expenseCents: 25000, months: [] }])[1],
    ).toEqual(['2024', '0.00', '250.00', '-250.00', ''])
  })
})
