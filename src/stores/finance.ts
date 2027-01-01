import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { financeService } from '@/services'
import type { Category, CategoryInput, Kind, Transaction, TransactionInput } from '@/types'
import { sumCents } from '@/utils/transactions'

export const useFinanceStore = defineStore('finance', () => {
  const categories = ref<Category[]>([])
  const transactions = ref<Transaction[]>([])
  const status = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
  // Identifies the latest load, so a response that arrives after clear() is ignored.
  let loadId = 0

  const transactionsByKind = computed<Record<Kind, Transaction[]>>(() => ({
    income: transactions.value.filter((item) => item.kind === 'income'),
    expense: transactions.value.filter((item) => item.kind === 'expense'),
  }))
  const categoriesByKind = computed<Record<Kind, Category[]>>(() => ({
    income: categories.value.filter((item) => item.kind === 'income'),
    expense: categories.value.filter((item) => item.kind === 'expense'),
  }))
  const categoriesById = computed(() => new Map(categories.value.map((item) => [item.id, item])))

  const incomeCents = computed(() => sumCents(transactionsByKind.value.income))
  const expenseCents = computed(() => sumCents(transactionsByKind.value.expense))

  async function load() {
    if (status.value === 'loading' || status.value === 'ready') return
    const id = ++loadId
    status.value = 'loading'
    try {
      const [categoryList, transactionList] = await Promise.all([
        financeService.listCategories(),
        financeService.listTransactions(),
      ])
      if (id !== loadId) return
      categories.value = categoryList
      transactions.value = transactionList
      status.value = 'ready'
    } catch {
      if (id === loadId) status.value = 'error'
    }
  }

  async function addCategory(input: CategoryInput) {
    const created = await financeService.createCategory(input)
    categories.value = [...categories.value, created]
  }

  async function updateCategory(id: string, input: CategoryInput) {
    const updated = await financeService.updateCategory(id, input)
    categories.value = categories.value.map((item) => (item.id === id ? updated : item))
  }

  async function removeCategory(id: string, moveRecordsToId?: string) {
    await financeService.deleteCategory(id, moveRecordsToId)
    if (moveRecordsToId !== undefined) {
      transactions.value = transactions.value.map((item) =>
        item.categoryId === id ? { ...item, categoryId: moveRecordsToId } : item,
      )
    }
    categories.value = categories.value.filter((item) => item.id !== id)
  }

  async function addTransaction(input: TransactionInput) {
    const created = await financeService.createTransaction(input)
    transactions.value = [created, ...transactions.value]
  }

  async function updateTransaction(id: string, input: TransactionInput) {
    const updated = await financeService.updateTransaction(id, input)
    transactions.value = transactions.value.map((item) => (item.id === id ? updated : item))
  }

  async function removeTransaction(id: string) {
    await financeService.deleteTransaction(id)
    transactions.value = transactions.value.filter((item) => item.id !== id)
  }

  function clear() {
    loadId++
    categories.value = []
    transactions.value = []
    status.value = 'idle'
  }

  return {
    categories,
    transactions,
    status,
    transactionsByKind,
    categoriesByKind,
    categoriesById,
    incomeCents,
    expenseCents,
    load,
    addCategory,
    updateCategory,
    removeCategory,
    addTransaction,
    updateTransaction,
    removeTransaction,
    clear,
  }
})
