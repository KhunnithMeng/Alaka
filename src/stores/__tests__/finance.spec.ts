import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { ServiceError } from '@/services'
import type { CategoryInput } from '@/types'
import { useFinanceStore } from '../finance'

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

  it('keeps names unique within a type only', async () => {
    const finance = useFinanceStore()
    await finance.load()
    await expect(finance.addCategory(input({ name: 'housing' }))).rejects.toThrow(ServiceError)
    await expect(
      finance.addCategory(input({ kind: 'income', name: 'Housing' })),
    ).resolves.toBeUndefined()
  })
})
