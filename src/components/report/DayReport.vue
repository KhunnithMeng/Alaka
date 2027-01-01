<script setup lang="ts">
import { computed } from 'vue'
import CategoryBadge from '@/components/CategoryBadge.vue'
import KindBadge from '@/components/KindBadge.vue'
import DataTable, { type TableColumn } from '@/components/ui/DataTable.vue'
import { useToday } from '@/composables/useToday'
import { transactionKinds } from '@/config/transactionKinds'
import type { Category, Transaction } from '@/types'
import { formatDate, formatWeekday } from '@/utils/date'
import { formatMoney } from '@/utils/money'
import { formatSignedAmount, inRange, sumCents } from '@/utils/transactions'
import ReportStat from './ReportStat.vue'

const props = defineProps<{
  /** YYYY-MM-DD */
  day: string
  income: readonly Transaction[]
  expenses: readonly Transaction[]
  categoriesById: ReadonlyMap<string, Category>
}>()

const columns: TableColumn[] = [
  { key: 'type', label: 'Type' },
  { key: 'date', label: 'Date' },
  { key: 'category', label: 'Category' },
  { key: 'remark', label: 'Remark' },
  { key: 'amount', label: 'Amount', align: 'right' },
]

const today = useToday()
const when = computed(() => (props.day === today.value ? 'today' : 'this day'))

const dayIncome = computed(() => inRange(props.income, props.day, props.day))
const dayExpenses = computed(() => inRange(props.expenses, props.day, props.day))
const rows = computed(() => [...dayIncome.value, ...dayExpenses.value])
const netCents = computed(() => sumCents(dayIncome.value) - sumCents(dayExpenses.value))

const countText = (count: number) => (count === 1 ? '1 record' : `${count} records`)
const categoryOf = (row: Transaction) => props.categoriesById.get(row.categoryId)
</script>

<template>
  <div class="grid gap-6">
    <div class="grid gap-4 sm:grid-cols-3">
      <ReportStat :label="`Income ${when}`" :value="formatMoney(sumCents(dayIncome))" tone="good">
        {{ countText(dayIncome.length) }}
      </ReportStat>
      <ReportStat
        :label="`Expenses ${when}`"
        :value="formatMoney(sumCents(dayExpenses))"
        tone="bad"
      >
        {{ countText(dayExpenses.length) }}
      </ReportStat>
      <ReportStat
        :label="`${netCents < 0 ? 'Overspent' : 'Saved'} ${when}`"
        :value="formatMoney(Math.abs(netCents))"
        :tone="netCents < 0 ? 'bad' : netCents > 0 ? 'good' : undefined"
      >
        Income minus expenses
      </ReportStat>
    </div>

    <DataTable :columns="columns" :rows="rows" empty-text="No transactions on this day.">
      <template #cell-type="{ row }"><KindBadge :kind="row.kind" /></template>
      <template #cell-date="{ row }">
        <span class="whitespace-nowrap">{{ formatDate(row.date) }}</span>
        <small class="block text-xs text-muted">{{ formatWeekday(row.date) }}</small>
      </template>
      <template #cell-category="{ row }">
        <CategoryBadge v-if="categoryOf(row)" :category="categoryOf(row)!" />
      </template>
      <template #cell-remark="{ row }">
        <span class="line-clamp-2 max-w-80 min-w-32 wrap-anywhere" :title="row.remark">{{
          row.remark
        }}</span>
      </template>
      <template #cell-amount="{ row }">
        <span
          class="font-semibold whitespace-nowrap"
          :style="{ color: transactionKinds[row.kind].color }"
          >{{ formatSignedAmount(row) }}</span
        >
      </template>
    </DataTable>
  </div>
</template>
