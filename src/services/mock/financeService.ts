import type { Category, CategoryInput, Transaction } from '../../types'
import { ServiceError, type FinanceService } from '../types'
import { seedCategories, seedTransactions } from './seed'

/** Follows the same rules as the API, in memory and with sample data. Only for tests. */
export function createMockFinanceService(): FinanceService {
  let transactions: Transaction[] = structuredClone(seedTransactions)
  let nextId = transactions.length + 1
  let categories: Category[] = structuredClone(seedCategories)
  let nextCategoryId = 1

  function assertExists(id: string) {
    if (!transactions.some((item) => item.id === id)) {
      throw new ServiceError('This record no longer exists.')
    }
  }

  function assertUniqueName(input: CategoryInput, ownId?: string) {
    const name = input.name.toLowerCase()
    const isTaken = categories.some(
      (item) => item.id !== ownId && item.kind === input.kind && item.name.toLowerCase() === name,
    )
    if (isTaken) throw new ServiceError('A category with this name already exists.')
  }

  return {
    async listCategories() {
      return structuredClone(categories)
    },

    async createCategory(input) {
      assertUniqueName(input)
      const created = { ...input, id: `category-${nextCategoryId++}` }
      categories = [...categories, created]
      return { ...created }
    },

    async updateCategory(id, input) {
      if (!categories.some((item) => item.id === id)) {
        throw new ServiceError('This category no longer exists.')
      }
      assertUniqueName(input, id)
      const updated = { ...input, id }
      categories = categories.map((item) => (item.id === id ? updated : item))
      return { ...updated }
    },

    async deleteCategory(id, moveRecordsToId) {
      const category = categories.find((item) => item.id === id)
      if (!category) throw new ServiceError('This category no longer exists.')

      const others = categories.filter((item) => item.kind === category.kind && item.id !== id)
      if (others.length === 0) throw new ServiceError('Keep at least one category.')

      if (transactions.some((item) => item.categoryId === id)) {
        const target = others.find((item) => item.id === moveRecordsToId)
        if (!target) throw new ServiceError('Choose a category to move the records to.')
        transactions = transactions.map((item) =>
          item.categoryId === id ? { ...item, categoryId: target.id } : item,
        )
      }
      categories = categories.filter((item) => item.id !== id)
    },

    async listTransactions() {
      return structuredClone(transactions)
    },

    async createTransaction(input) {
      const created = { ...input, id: `transaction-${nextId++}` }
      transactions = [created, ...transactions]
      return { ...created }
    },

    async updateTransaction(id, input) {
      assertExists(id)
      const updated = { ...input, id }
      transactions = transactions.map((item) => (item.id === id ? updated : item))
      return { ...updated }
    },

    async deleteTransaction(id) {
      assertExists(id)
      transactions = transactions.filter((item) => item.id !== id)
    },
  }
}
