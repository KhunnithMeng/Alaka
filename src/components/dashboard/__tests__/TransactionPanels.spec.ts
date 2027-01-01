import { mount, RouterLinkStub } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import type { Kind, Transaction } from '@/types'
import RecentPanel from '../RecentPanel.vue'
import TopTenPanel from '../TopTenPanel.vue'

const record = (kind: Kind, day: number, amountCents: number): Transaction => ({
  id: `${kind}-${day}`,
  kind,
  date: `2026-12-${String(day).padStart(2, '0')}`,
  amountCents,
  categoryId: 'any',
  remark: `${kind} ${day}`,
})
const expenses = Array.from({ length: 12 }, (_, index) => record('expense', index + 1, index * 100))
const income = [record('income', 20, 5000)]
const common = { month: '2026-12', categoriesById: new Map() }

describe('TopTenPanel', () => {
  it('shows the ten highest records and switches type', async () => {
    const panel = mount(TopTenPanel, {
      props: { ...common, transactionsByKind: { expense: expenses, income } },
    })
    const rows = () => panel.findAll('tbody tr').map((row) => row.text())
    expect(rows()).toHaveLength(10)
    expect(rows()[0]).toContain('-$11.00')
    expect(rows()[9]).toContain('-$2.00')

    await panel.findAll('button')[1]!.trigger('click')
    expect(rows()).toHaveLength(1)
    expect(rows()[0]).toContain('+$50.00')
  })
})

describe('RecentPanel', () => {
  const render = (month: string) =>
    mount(RecentPanel, {
      props: { ...common, month, transactions: [...expenses, ...income] },
      global: { stubs: { RouterLink: RouterLinkStub } },
    })

  it('mixes both types, newest first, up to eight', () => {
    const rows = render('2026-12').findAll('li')
    expect(rows).toHaveLength(8)
    expect(rows[0]!.text()).toContain('income 20')
    expect(rows[1]!.text()).toContain('expense 12')
  })

  it('says when the month is empty', () => {
    expect(render('2026-10').text()).toContain('No transactions in this month.')
  })
})
