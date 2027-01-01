import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import type { Category } from '@/types'
import type { CategoryChange } from '@/utils/transactions'
import ReportHighlights from '../ReportHighlights.vue'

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
const change = (categoryId: string, totalCents: number, previousCents: number): CategoryChange => ({
  categoryId,
  totalCents,
  previousCents,
  count: 1,
  share: 0.5,
})
const render = (incomeCents: number, changes: CategoryChange[]) =>
  mount(ReportHighlights, { props: { incomeCents, changes, categoriesById } }).text()

describe('ReportHighlights', () => {
  it('names the biggest rise, leaving out new categories', () => {
    const text = render(50000, [change('b', 20000, 0), change('a', 10000, 7500)])
    expect(text).toContain('Housing is your largest expense at $200.00')
    expect(text).toContain('Food spending rose $25.00')
    expect(text).toContain('You kept $200.00, 40% of your income.')
  })

  it('reports overspending, also without any income', () => {
    expect(render(0, [change('a', 1500, 1500)])).toContain('You spent $15.00 more than you earned.')
    expect(render(0, [])).toContain('No activity in this period.')
  })
})
