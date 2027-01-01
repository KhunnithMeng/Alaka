<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import TransactionDrawer from '@/components/transactions/TransactionDrawer.vue'
import TransactionFilterBar from '@/components/transactions/TransactionFilterBar.vue'
import TransactionStats from '@/components/transactions/TransactionStats.vue'
import TransactionTable from '@/components/transactions/TransactionTable.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import { useConfirm } from '@/composables/useConfirm'
import { useProgress } from '@/composables/useProgress'
import { useToast } from '@/composables/useToast'
import { transactionKinds } from '@/config/transactionKinds'
import { ServiceError } from '@/services'
import { useFinanceStore } from '@/stores/finance'
import type { Kind, Transaction } from '@/types'
import { formatDate } from '@/utils/date'
import { formatMoney } from '@/utils/money'
import { emptyFilters } from '@/utils/transactions'

// One page for both Expenses and Income. Differences live in config/transactionKinds.
const { kind } = defineProps<{ kind: Kind }>()

const route = useRoute()
const router = useRouter()
const finance = useFinanceStore()
const { confirm } = useConfirm()
const { runWithProgress } = useProgress()
const { showToast } = useToast()

const config = computed(() => transactionKinds[kind])
const transactions = computed(() => finance.transactionsByKind[kind])
const filters = ref(emptyFilters())
const records = useTemplateRef('records')

// The side panel lives in the URL (?add or ?edit=<id>), so other pages can link to it.
const editing = computed(() => transactions.value.find((item) => item.id === route.query.edit))
const isDrawerOpen = computed({
  get: () => finance.status === 'ready' && ('add' in route.query || editing.value !== undefined),
  set: (open) => {
    if (!open) router.replace({ query: {} })
  },
})

async function remove(transaction: Transaction) {
  const noun = config.value.noun
  const categoryName = finance.categoriesById.get(transaction.categoryId)?.name ?? ''
  const confirmed = await confirm({
    title: `Delete this ${noun.toLowerCase()}?`,
    message: 'This cannot be undone.',
    detail: {
      title: transaction.remark || categoryName,
      description: `${categoryName}, ${formatDate(transaction.date)}`,
      value: formatMoney(transaction.amountCents),
      tone: kind,
    },
  })
  if (!confirmed) return

  try {
    await runWithProgress({ working: 'Deleting', done: `${noun} deleted` }, () =>
      finance.removeTransaction(transaction.id),
    )
    // The button that had focus is gone with its row.
    await nextTick()
    records.value?.focus()
  } catch (error) {
    showToast(error instanceof ServiceError ? error.message : 'Could not delete. Please try again.')
  }
}
</script>

<template>
  <PageHeader :title="config.title" :description="config.description">
    <template #actions>
      <BaseButton
        variant="primary"
        :disabled="finance.status !== 'ready'"
        @click="router.replace({ query: { add: null } })"
      >
        <AppIcon name="plus" />
        Add {{ config.noun }}
      </BaseButton>
    </template>
  </PageHeader>

  <template v-if="finance.status === 'ready'">
    <TransactionStats
      :kind="kind"
      :transactions="transactions"
      :categories-by-id="finance.categoriesById"
    />
    <TransactionFilterBar v-model="filters" :categories="finance.categoriesByKind[kind]" />
    <div ref="records" tabindex="-1" class="outline-none">
      <TransactionTable
        :kind="kind"
        :transactions="transactions"
        :filters="filters"
        :categories-by-id="finance.categoriesById"
        @edit="router.replace({ query: { edit: $event.id } })"
        @delete="remove"
      />
    </div>
  </template>

  <EmptyState
    v-else-if="finance.status === 'error'"
    :icon="config.icon"
    title="Could not load your records"
    description="Check your connection and try again."
  >
    <BaseButton class="mt-2" @click="finance.load()">Try again</BaseButton>
  </EmptyState>

  <div v-else role="status" class="grid gap-6 motion-safe:animate-pulse">
    <span class="sr-only">Loading records</span>
    <div class="h-46 rounded-card bg-surface" />
    <div class="h-24 rounded-card bg-surface" />
    <div class="h-96 rounded-card bg-surface" />
  </div>

  <TransactionDrawer v-model:open="isDrawerOpen" :kind="kind" :transaction="editing" />
</template>
