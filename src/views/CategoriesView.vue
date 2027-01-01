<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import FinanceDataGate from '@/components/FinanceDataGate.vue'
import CategoryCard from '@/components/categories/CategoryCard.vue'
import CategoryKindTabs from '@/components/categories/CategoryKindTabs.vue'
import BasePagination from '@/components/ui/BasePagination.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import { usePagination } from '@/composables/usePagination'
import { transactionKinds } from '@/config/transactionKinds'
import { useFinanceStore } from '@/stores/finance'
import type { Kind } from '@/types'
import { summarizeByCategory, sumCents } from '@/utils/transactions'

const route = useRoute()
const router = useRouter()
const finance = useFinanceStore()

// The tab lives in the URL (?type=income), so it survives a reload and can be linked to.
const kind = computed<Kind>({
  get: () => (route.query.type === 'income' ? 'income' : 'expense'),
  set: (value) => {
    page.value = 1
    router.replace({ query: value === 'income' ? { type: 'income' } : {} })
  },
})

const categories = computed(() => finance.categoriesByKind[kind.value])
const { page, pageCount, pageRows, range } = usePagination(categories, 8)

const counts = computed(() => ({
  expense: finance.categoriesByKind.expense.length,
  income: finance.categoriesByKind.income.length,
}))

const cards = computed(() => {
  const transactions = finance.transactionsByKind[kind.value]
  const summaries = summarizeByCategory(transactions)
  const allCents = sumCents(transactions)
  const plural = transactionKinds[kind.value].title.toLowerCase()
  return pageRows.value.map((category) => {
    const { count, totalCents } = summaries.get(category.id) ?? { count: 0, totalCents: 0 }
    const share = allCents === 0 ? 0 : Math.round((totalCents / allCents) * 100)
    return { category, count, totalCents, shareText: `${share}% of all ${plural}` }
  })
})
</script>

<template>
  <PageHeader title="Categories" description="Organize how your money is grouped." />

  <FinanceDataGate icon="tag">
    <CategoryKindTabs v-model="kind" :counts="counts" />

    <ul class="grid grid-cols-[repeat(auto-fill,minmax(min(100%,240px),1fr))] gap-4">
      <li v-for="card in cards" :key="card.category.id" class="grid">
        <CategoryCard
          :category="card.category"
          :record-count="card.count"
          :total-cents="card.totalCents"
          :share-text="card.shareText"
        />
      </li>
    </ul>

    <div
      class="flex flex-wrap items-center justify-between gap-4 rounded-card bg-surface px-4 py-3 shadow-card"
    >
      <p class="text-muted" role="status">
        Showing {{ range.from }} to {{ range.to }} of {{ categories.length }} categories
      </p>
      <BasePagination v-model:page="page" arrows :page-count="pageCount" />
    </div>

    <template #skeleton>
      <div class="h-18 max-w-115 rounded-card bg-surface" />
      <div class="h-80 rounded-card bg-surface" />
    </template>
  </FinanceDataGate>
</template>
