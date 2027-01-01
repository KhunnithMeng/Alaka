import { describe, expect, it } from 'vitest'
import type { Kind, Transaction } from '@/types'
import { yearlyHistory } from '../history'

const record = (kind: Kind, date: string, amountCents: number): Transaction => ({
  id: `${kind}-${date}`,
  kind,
  date,
  amountCents,
  categoryId: 'any',
  remark: '',
})

describe('yearlyHistory', () => {
  it('adds up every year and month, newest first', () => {
    const { years, total } = yearlyHistory(
      [
        record('expense', '2024-11-02', 700),
        record('income', '2026-02-01', 1000),
        record('income', '2026-02-20', 500),
        record('expense', '2026-01-31', 300),
      ],
      '2026-03-15',
    )
    expect(years.map((item) => item.year)).toEqual(['2026', '2024'])
    expect(years[0]).toMatchObject({ incomeCents: 1500, expenseCents: 300 })
    expect(years[0]!.months).toEqual([
      { month: '2026-03', incomeCents: 0, expenseCents: 0 },
      { month: '2026-02', incomeCents: 1500, expenseCents: 0 },
      { month: '2026-01', incomeCents: 0, expenseCents: 300 },
    ])
    expect(years[1]!.months).toHaveLength(12)
    expect(total).toEqual({ incomeCents: 1500, expenseCents: 1000 })
  })

  it('shows this year before it has any records', () => {
    expect(yearlyHistory([], '2027-01-02').years).toEqual([
      {
        year: '2027',
        incomeCents: 0,
        expenseCents: 0,
        months: [{ month: '2027-01', incomeCents: 0, expenseCents: 0 }],
      },
    ])
  })
})
