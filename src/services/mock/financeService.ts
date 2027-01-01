import type { Transaction } from '@/types'
import { ServiceError, type FinanceService } from '../types'
import { delay } from './delay'
import { seedCategories, seedTransactions } from './seed'

// Kept in memory only: changes last until the page is reloaded.
let transactions: Transaction[] = structuredClone(seedTransactions)
let nextId = transactions.length + 1

function assertExists(id: string) {
  if (!transactions.some((item) => item.id === id)) {
    throw new ServiceError('This record no longer exists.')
  }
}

export const mockFinanceService: FinanceService = {
  async listCategories() {
    await delay()
    return structuredClone(seedCategories)
  },

  async listTransactions() {
    await delay()
    return structuredClone(transactions)
  },

  async createTransaction(input) {
    await delay()
    const created = { ...input, id: `transaction-${nextId++}` }
    transactions = [created, ...transactions]
    return { ...created }
  },

  async updateTransaction(id, input) {
    await delay()
    assertExists(id)
    const updated = { ...input, id }
    transactions = transactions.map((item) => (item.id === id ? updated : item))
    return { ...updated }
  },

  async deleteTransaction(id) {
    await delay()
    assertExists(id)
    transactions = transactions.filter((item) => item.id !== id)
  },
}
