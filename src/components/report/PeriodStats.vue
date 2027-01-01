<script setup lang="ts">
import { computed } from 'vue'
import ChangeNote from '@/components/ChangeNote.vue'
import type { Transaction } from '@/types'
import { countCalendarUnits } from '@/utils/date'
import { percentChange } from '@/utils/finance'
import { formatMoney } from '@/utils/money'
import type { ReportRange } from '@/utils/report'
import { inRange, sumCents } from '@/utils/transactions'
import ReportStat from './ReportStat.vue'

const props = defineProps<{
  range: ReportRange
  income: readonly Transaction[]
  expenses: readonly Transaction[]
}>()

function totals(from: string, to: string) {
  const income = sumCents(inRange(props.income, from, to))
  const expenses = sumCents(inRange(props.expenses, from, to))
  return {
    income,
    expenses,
    net: income - expenses,
    daily: expenses / countCalendarUnits(from, to, 'day'),
  }
}

const stats = computed(() => {
  const { from, to, previousFrom, previousTo } = props.range
  const now = totals(from, to)
  const before = totals(previousFrom, previousTo)
  const stat = (key: keyof typeof now, label: string, goodWhen: 'up' | 'down') => ({
    label,
    goodWhen,
    value: formatMoney(Math.round(now[key])),
    percent: percentChange(now[key], before[key]),
  })
  const netTone = now.net > 0 ? 'good' : now.net < 0 ? 'bad' : undefined
  return [
    stat('income', 'Income', 'up'),
    stat('expenses', 'Expenses', 'down'),
    { ...stat('net', 'Net savings', 'up'), tone: netTone } as const,
    stat('daily', 'Average daily spending', 'down'),
  ]
})
</script>

<template>
  <div class="grid gap-4 min-[481px]:grid-cols-2 xl:grid-cols-4">
    <ReportStat
      v-for="stat in stats"
      :key="stat.label"
      :label="stat.label"
      :value="stat.value"
      :tone="'tone' in stat ? stat.tone : undefined"
    >
      <ChangeNote since="previous period" :percent="stat.percent" :good-when="stat.goodWhen" />
    </ReportStat>
  </div>
</template>
