<script setup lang="ts">
import { computed, ref } from 'vue'
import MonthlyChart from '@/components/MonthlyChart.vue'
import PanelCard from '@/components/ui/PanelCard.vue'
import PillSelect from '@/components/ui/PillSelect.vue'
import type { Transaction } from '@/types'
import { shiftMonth } from '@/utils/date'
import { inMonth, sumCents } from '@/utils/transactions'

const props = defineProps<{
  /** The last month shown, YYYY-MM */
  month: string
  income: readonly Transaction[]
  expenses: readonly Transaction[]
}>()

const ranges = [
  { value: '6', label: '6 months' },
  { value: '3', label: '3 months' },
] as const
const range = ref<(typeof ranges)[number]['value']>('6')

const months = computed(() => {
  const count = Number(range.value)
  return Array.from({ length: count }, (_, index) => {
    const month = shiftMonth(props.month, index - count + 1)
    return {
      month,
      incomeCents: sumCents(inMonth(props.income, month)),
      expenseCents: sumCents(inMonth(props.expenses, month)),
    }
  })
})
</script>

<template>
  <PanelCard
    icon="trend"
    title="Cash Flow"
    :description="`Income vs. Expenses (Last ${range} Months)`"
  >
    <template #action>
      <PillSelect v-model="range" label="Chart range" :options="ranges" />
    </template>

    <MonthlyChart :months="months" />
  </PanelCard>
</template>
