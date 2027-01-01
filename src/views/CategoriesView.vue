<script setup lang="ts">
import { computed, nextTick, useTemplateRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import FinanceDataGate from '@/components/FinanceDataGate.vue'
import CategoryCard from '@/components/categories/CategoryCard.vue'
import CategoryDeleteDrawer from '@/components/categories/CategoryDeleteDrawer.vue'
import CategoryDrawer from '@/components/categories/CategoryDrawer.vue'
import CategoryKindTabs from '@/components/categories/CategoryKindTabs.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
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

// The tab and the side panel live in the URL (?type=income, ?add, ?edit=<id>, ?delete=<id>),
// so they survive a reload and can be linked to.
const kind = computed<Kind>({
  get: () => (route.query.type === 'income' ? 'income' : 'expense'),
  set: (value) => {
    page.value = 1
    setQuery({}, value)
  },
})

function setQuery(panel: { add?: null; edit?: string; delete?: string }, type = kind.value) {
  router.replace({ query: { ...(type === 'income' && { type }), ...panel } })
}

const editing = computed(() => categories.value.find((item) => item.id === route.query.edit))
const isDrawerOpen = computed({
  get: () => finance.status === 'ready' && ('add' in route.query || editing.value !== undefined),
  set: (open) => {
    if (!open) setQuery({})
  },
})

const deleting = computed(() => categories.value.find((item) => item.id === route.query.delete))
const isDeleteOpen = computed({
  get: () => finance.status === 'ready' && deleting.value !== undefined,
  set: (open) => {
    if (!open) setQuery({})
  },
})

// The button that had focus is gone with its card.
const list = useTemplateRef('list')
async function focusList() {
  await nextTick()
  list.value?.focus()
}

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
  <PageHeader title="Categories" description="Organize how your money is grouped.">
    <template #actions>
      <BaseButton
        variant="primary"
        :disabled="finance.status !== 'ready'"
        @click="setQuery({ add: null })"
      >
        <AppIcon name="plus" />
        Add category
      </BaseButton>
    </template>
  </PageHeader>

  <FinanceDataGate icon="tag">
    <CategoryKindTabs v-model="kind" :counts="counts" />

    <ul
      ref="list"
      tabindex="-1"
      aria-label="Categories"
      class="outline-none grid grid-cols-[repeat(auto-fill,minmax(min(100%,240px),1fr))] gap-4"
    >
      <li v-for="card in cards" :key="card.category.id" class="grid">
        <CategoryCard
          :category="card.category"
          :record-count="card.count"
          :total-cents="card.totalCents"
          :share-text="card.shareText"
          @edit="setQuery({ edit: card.category.id })"
          @delete="setQuery({ delete: card.category.id })"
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

  <!-- New categories go last, so show the page they land on -->
  <CategoryDrawer
    v-model:open="isDrawerOpen"
    :kind="kind"
    :category="editing"
    @added="page = pageCount"
  />
  <CategoryDeleteDrawer v-model:open="isDeleteOpen" :category="deleting" @deleted="focusList" />
</template>
