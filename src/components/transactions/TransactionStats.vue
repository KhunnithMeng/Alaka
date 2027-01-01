<script setup lang="ts">
import { computed, ref } from 'vue'
import PillSelect from '@/components/ui/PillSelect.vue'
import StatCard from '@/components/ui/StatCard.vue'
import { categoryIcon } from '@/components/ui/icons'
import { useToday } from '@/composables/useToday'
import { transactionKinds } from '@/config/transactionKinds'
import type { Category, Kind, Transaction } from '@/types'
import { formatDate, formatMonth, type DateUnit } from '@/utils/date'
import { formatMoney } from '@/utils/money'
import {
  averageCents,
  inCurrentPeriod,
  sumCents,
  topCategory,
  type Period,
} from '@/utils/transactions'

const props = defineProps<{
  kind: Kind
  transactions: readonly Transaction[]
  categoriesById: ReadonlyMap<string, Category>
}>()

const periodOptions: { value: Period; label: string }[] = [
  { value: 'all', label: 'All time' },
  { value: 'day', label: 'Daily' },
  { value: 'month', label: 'Monthly' },
  { value: 'year', label: 'Yearly' },
]
const unitOptions: { value: DateUnit; label: string }[] = [
  { value: 'day', label: 'Per day' },
  { value: 'month', label: 'Per month' },
  { value: 'year', label: 'Per year' },
]

const today = useToday()
const period = ref<Period>('all')
const unit = ref<DateUnit>('month')

const config = computed(() => transactionKinds[props.kind])
const plural = computed(() => config.value.title.toLowerCase())

const total = computed(() =>
  formatMoney(sumCents(inCurrentPeriod(props.transactions, period.value, today.value))),
)
const periodNote = computed(
  () =>
    ({
      all: 'All records to date',
      day: formatDate(today.value),
      month: formatMonth(today.value),
      year: today.value.slice(0, 4),
    })[period.value],
)
const average = computed(() =>
  formatMoney(averageCents(props.transactions, unit.value, today.value)),
)
const top = computed(() => {
  const result = topCategory(props.transactions)
  const category = result && props.categoriesById.get(result.categoryId)
  if (!category) return { icon: 'tag' as const, name: 'None yet', note: 'No records yet', hue: 150 }
  const share = Math.round((result.totalCents / sumCents(props.transactions)) * 100)
  return {
    icon: categoryIcon(category.icon),
    name: category.name,
    note: `${formatMoney(result.totalCents)}, ${share}% of all ${plural.value}`,
    hue: category.hue,
  }
})
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr]">
    <StatCard
      featured
      class="sm:col-span-full xl:col-span-1"
      :icon="config.icon"
      :label="`Total ${plural}`"
      :value="total"
      :note="periodNote"
      :accent="config.color"
    >
      <template #action>
        <PillSelect v-model="period" label="Total period" :options="periodOptions" />
      </template>
    </StatCard>
    <StatCard
      :icon="top.icon"
      label="Top category"
      :value="top.name"
      :note="top.note"
      :accent="`hsl(${top.hue} 60% 30%)`"
    />
    <StatCard
      icon="average"
      label="Average"
      :value="average"
      note="Based on all records"
      :accent="config.color"
    >
      <template #action>
        <PillSelect v-model="unit" label="Average period" :options="unitOptions" />
      </template>
    </StatCard>
  </div>
</template>
