import type { Category, Transaction } from '@/types'
import type { FinanceService } from '../types'
import { request } from './client'

export const apiFinanceService: FinanceService = {
  listCategories: () => request<Category[]>('GET', '/categories'),
  createCategory: (input) => request<Category>('POST', '/categories', input),
  updateCategory: (id, input) => request<Category>('PUT', `/categories/${id}`, input),
  deleteCategory: (id, moveRecordsToId) => {
    const query = moveRecordsToId ? `?${new URLSearchParams({ moveRecordsToId })}` : ''
    return request('DELETE', `/categories/${id}${query}`)
  },
  listTransactions: () => request<Transaction[]>('GET', '/transactions'),
  createTransaction: (input) => request<Transaction>('POST', '/transactions', input),
  updateTransaction: (id, input) => request<Transaction>('PUT', `/transactions/${id}`, input),
  deleteTransaction: (id) => request('DELETE', `/transactions/${id}`),
}
