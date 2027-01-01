<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import CategoryBadge from '@/components/CategoryBadge.vue'
import BasePagination from '@/components/ui/BasePagination.vue'
import DataTable, { type TableColumn } from '@/components/ui/DataTable.vue'
import IconButton from '@/components/ui/IconButton.vue'
import { usePagination } from '@/composables/usePagination'
import { transactionKinds } from '@/config/transactionKinds'
import type { Category, Kind, Transaction } from '@/types'
import { formatDate, formatWeekday } from '@/utils/date'
import { formatMoney } from '@/utils/money'
import {
  filterTransactions,
  formatSignedAmount,
  sortTransactions,
  sumCents,
  type TransactionFilters,
  type TransactionSort,
} from '@/utils/transactions'

const props = defineProps<{
  kind: Kind
  transactions: readonly Transaction[]
  categoriesById: ReadonlyMap<string, Category>
  filters: TransactionFilters
  /** A record is being saved */
  loading?: boolean
}>()
defineEmits<{ edit: [transaction: Transaction]; delete: [transaction: Transaction] }>()

const columns: TableColumn[] = [
  { key: 'date', label: 'Date', sortable: true },
  { key: 'remark', label: 'Remark' },
  { key: 'category', label: 'Category' },
  { key: 'amountCents', label: 'Amount', align: 'right', sortable: true },
  { key: 'actions', label: 'Actions', align: 'right' },
]

const sort = ref<TransactionSort>({ key: 'date', direction: 'desc' })
const filtered = computed(() => filterTransactions(props.transactions, props.filters))
const sorted = computed(() => sortTransactions(filtered.value, sort.value))
const { page, pageCount, pageRows, range } = usePagination(sorted, 5)
watch([sort, () => props.filters], () => (page.value = 1))

const emptyText = computed(() =>
  props.transactions.length === 0 ? 'No records yet.' : 'No records match these filters.',
)

const color = computed(() => transactionKinds[props.kind].color)
const categoryOf = (row: Transaction) => props.categoriesById.get(row.categoryId)
const describe = (row: Transaction) =>
  `${row.remark || categoryOf(row)?.name || 'record'}, ${formatDate(row.date)}`
</script>

<template>
  <DataTable
    v-model:sort="sort"
    :columns="columns"
    :rows="pageRows"
    :empty-text="emptyText"
    :loading="loading"
  >
    <template #cell-date="{ row }">
      <span class="whitespace-nowrap">{{ formatDate(row.date) }}</span>
      <small class="block text-xs text-muted in-data-compact:hidden">{{
        formatWeekday(row.date)
      }}</small>
    </template>
    <template #cell-remark="{ row }">
      <strong class="line-clamp-2 max-w-80 min-w-32 wrap-anywhere" :title="row.remark">{{
        row.remark
      }}</strong>
    </template>
    <template #cell-category="{ row }">
      <CategoryBadge v-if="categoryOf(row)" :category="categoryOf(row)!" />
    </template>
    <template #cell-amountCents="{ row }">
      <span class="font-semibold whitespace-nowrap" :style="{ color }">{{
        formatSignedAmount(row)
      }}</span>
    </template>
    <template #cell-actions="{ row }">
      <span class="whitespace-nowrap text-muted">
        <IconButton icon="edit" :label="`Edit ${describe(row)}`" @click="$emit('edit', row)" />
        <IconButton icon="trash" :label="`Delete ${describe(row)}`" @click="$emit('delete', row)" />
      </span>
    </template>

    <template #footer>
      <div class="flex flex-wrap items-center justify-between gap-4 px-4 py-3">
        <p class="text-muted" role="status">
          Showing {{ range.from }} to {{ range.to }} of {{ filtered.length }} records, total
          <strong :style="{ color }">{{ formatMoney(sumCents(filtered)) }}</strong>
        </p>
        <BasePagination v-model:page="page" :page-count="pageCount" />
      </div>
    </template>
  </DataTable>
</template>
