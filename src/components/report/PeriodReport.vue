<script setup lang="ts">
import { computed } from 'vue'
import MonthlyChart from '@/components/MonthlyChart.vue'
import PanelCard from '@/components/ui/PanelCard.vue'
import type { Category, Transaction } from '@/types'
import { countCalendarUnits } from '@/utils/date'
import { reportMonths, type ReportSelection } from '@/utils/report'
import { compareCategories, inRange, sumCents } from '@/utils/transactions'
import CategoryChanges from './CategoryChanges.vue'
import IncomeSources from './IncomeSources.vue'
import PeriodStats from './PeriodStats.vue'
import ReportHighlights from './ReportHighlights.vue'

const props = defineProps<{
  selection: ReportSelection
  income: readonly Transaction[]
  expenses: readonly Transaction[]
  categoriesById: ReadonlyMap<string, Category>
}>()

const range = computed(() => props.selection.range)
const periodIncome = computed(() => inRange(props.income, range.value.from, range.value.to))
const categoryChanges = computed(() =>
  compareCategories(
    inRange(props.expenses, range.value.from, range.value.to),
    inRange(props.expenses, range.value.previousFrom, range.value.previousTo),
  ),
)

const months = computed(() =>
  reportMonths(props.selection).map(({ month, from, to }) => ({
    month,
    incomeCents: sumCents(inRange(props.income, from, to)),
    expenseCents: sumCents(inRange(props.expenses, from, to)),
  })),
)

// Says so when the chart covers other months than the chosen period
const chartNote = computed(() => {
  const { period } = props.selection
  const isCut = countCalendarUnits(range.value.from, range.value.to, 'month') > months.value.length
  return period === 'month' || isCut ? `Last ${months.value.length} months` : undefined
})
</script>

<template>
  <div class="grid gap-6">
    <PeriodStats :range="range" :income="income" :expenses="expenses" />
    <div class="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <PanelCard solid icon="trend" title="Income vs. expenses" :description="chartNote">
        <MonthlyChart show-net :months="months" />
      </PanelCard>
      <ReportHighlights
        :income-cents="sumCents(periodIncome)"
        :changes="categoryChanges"
        :categories-by-id="categoriesById"
      />
    </div>
    <div class="grid items-start gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <CategoryChanges :changes="categoryChanges" :categories-by-id="categoriesById" />
      <IncomeSources :income="periodIncome" :categories-by-id="categoriesById" />
    </div>
  </div>
</template>
