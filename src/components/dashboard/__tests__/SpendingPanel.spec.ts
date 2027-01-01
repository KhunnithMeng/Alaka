import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import type { Category, Transaction } from '@/types'
import SpendingPanel from '../SpendingPanel.vue'

const expense = (categoryId: string, amountCents: number, date = '2026-12-01'): Transaction => ({
  id: `${categoryId}-${amountCents}-${date}`,
  kind: 'expense',
  date,
  amountCents,
  categoryId,
  remark: '',
})
const category = (id: string, name: string): Category => ({
  id,
  kind: 'expense',
  name,
  description: '',
  icon: 'tag',
  hue: 30,
})
const categoriesById = new Map([
  ['a', category('a', 'Food')],
  ['b', category('b', 'Housing')],
])
const render = (expenses: Transaction[]) =>
  mount(SpendingPanel, { props: { month: '2026-12', expenses, categoriesById } })

describe('SpendingPanel', () => {
  it('ranks the categories of the month by total', () => {
    const rows = render([
      expense('a', 1000),
      expense('b', 7000),
      expense('a', 2000),
      expense('a', 99999, '2026-11-30'),
    ]).findAll('li')
    expect(rows.map((row) => row.text())).toEqual([
      expect.stringMatching(/Housing.*70\.0%.*\$70\.00/),
      expect.stringMatching(/Food.*30\.0%.*\$30\.00/),
    ])
  })

  it('closes the ring for one category and says when there is nothing', () => {
    expect(render([expense('a', 500)]).get('circle').attributes('stroke-dasharray')).toBe('100 100')
    expect(render([]).text()).toContain('No spending in this month.')
  })
})
