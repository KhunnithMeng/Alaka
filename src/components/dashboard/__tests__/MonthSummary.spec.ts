import { mount, RouterLinkStub } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import type { Kind, Transaction } from '@/types'
import MonthSummary from '../MonthSummary.vue'

const record = (kind: Kind, date: string, amountCents: number): Transaction => ({
  id: `${kind}-${date}`,
  kind,
  date,
  amountCents,
  categoryId: 'any',
  remark: '',
})

const render = (income: Transaction[], expenses: Transaction[]) =>
  mount(MonthSummary, {
    props: { month: '2025-03', income, expenses },
    global: { stubs: { RouterLink: RouterLinkStub } },
  }).text()

describe('MonthSummary', () => {
  it('compares with the previous month and shows what is left', () => {
    const text = render(
      [record('income', '2025-03-01', 20000), record('income', '2025-02-01', 10000)],
      [record('expense', '2025-03-02', 5000), record('expense', '2025-02-02', 10000)],
    )
    expect(text).toContain('+100.0%')
    expect(text).toContain('-50.0%')
    expect(text).toContain('Left in March 2025')
    expect(text).toContain('75% of income saved')
  })

  it('names overspending in words and handles a month with nothing before it', () => {
    const text = render(
      [record('income', '2025-03-01', 1000)],
      [record('expense', '2025-03-02', 2500)],
    )
    expect(text).toContain('Over in March 2025')
    expect(text).toContain('$15.00')
    expect(text).toContain('Spending is higher than income')
    expect(text).toContain('No data for previous month')
    expect(text).not.toMatch(/NaN|Infinity/)
  })
})
