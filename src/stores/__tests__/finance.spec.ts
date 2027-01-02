import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { ServiceError } from '@/services'
import type { CategoryInput } from '@/types'
import { useFinanceStore } from '../finance'

vi.mock('@/services/api/financeService', async () => {
  const { createMockFinanceService } = await import('@/services/mock/financeService')
  return { apiFinanceService: createMockFinanceService() }
})

const input = (change: Partial<CategoryInput> = {}): CategoryInput => ({
  kind: 'expense',
  name: 'Travel',
  description: '',
  icon: 'travel',
  hue: 195,
  ...change,
})

describe('categories in the finance store', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('adds and renames a category without touching its records', async () => {
    const finance = useFinanceStore()
    await finance.load()
    await finance.addCategory(input())
    expect(finance.categoriesByKind.expense.at(-1)?.name).toBe('Travel')

    const food = finance.categoriesById.get('expense-food')!
    await finance.updateCategory(food.id, { ...food, name: 'Groceries' })
    expect(finance.categoriesById.get('expense-food')?.name).toBe('Groceries')
    const records = finance.transactionsByKind.expense.filter((r) => r.categoryId === food.id)
    expect(records).toHaveLength(6)
  })

  it('moves records before deleting, so totals do not change', async () => {
    const finance = useFinanceStore()
    await finance.load()
    const before = finance.expenseCents
    await expect(finance.removeCategory('expense-health')).rejects.toThrow('Choose a category')
    await expect(finance.removeCategory('expense-health', 'income-gift')).rejects.toThrow(
      'Choose a category',
    )
    expect(finance.categoriesById.has('expense-health')).toBe(true)

    await finance.removeCategory('expense-health', 'expense-shopping')
    expect(finance.categoriesById.has('expense-health')).toBe(false)
    expect(finance.expenseCents).toBe(before)
    const shopping = finance.transactionsByKind.expense.filter(
      (item) => item.categoryId === 'expense-shopping',
    )
    expect(shopping).toHaveLength(6)

    // The service agrees after a fresh load
    finance.clear()
    await finance.load()
    expect(finance.expenseCents).toBe(before)
    expect(finance.transactions.some((item) => item.categoryId === 'expense-health')).toBe(false)
  })

  it('keeps at least one category per type', async () => {
    const finance = useFinanceStore()
    await finance.load()
    const [last, ...others] = finance.categoriesByKind.income
    for (const category of others) await finance.removeCategory(category.id, last!.id)
    await expect(finance.removeCategory(last!.id)).rejects.toThrow('Keep at least one category.')
    expect(finance.categoriesByKind.income).toHaveLength(1)
  })

  it('keeps names unique within a type only', async () => {
    const finance = useFinanceStore()
    await finance.load()
    await expect(finance.addCategory(input({ name: 'housing' }))).rejects.toThrow(ServiceError)
    await expect(
      finance.addCategory(input({ kind: 'income', name: 'Housing' })),
    ).resolves.toBeUndefined()
  })
})
