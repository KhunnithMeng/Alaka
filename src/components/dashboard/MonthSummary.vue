<script setup lang="ts">
import { computed } from 'vue'
import ChangeNote from '@/components/ChangeNote.vue'
import { useToday } from '@/composables/useToday'
import type { Transaction } from '@/types'
import { formatMonth, monthOf, shiftMonth } from '@/utils/date'
import { percentChange, savingsRate } from '@/utils/finance'
import { formatMoney } from '@/utils/money'
import { inMonth, sumCents } from '@/utils/transactions'
import SummaryCard from './SummaryCard.vue'

const props = defineProps<{
  /** YYYY-MM */
  month: string
  income: readonly Transaction[]
  expenses: readonly Transaction[]
}>()

const today = useToday()

const totals = computed(() => {
  const previous = shiftMonth(props.month, -1)
  const total = (items: readonly Transaction[], month: string) => sumCents(inMonth(items, month))
  const incomeCents = total(props.income, props.month)
  const expenseCents = total(props.expenses, props.month)
  return {
    incomeCents,
    expenseCents,
    incomeChange: percentChange(incomeCents, total(props.income, previous)),
    expenseChange: percentChange(expenseCents, total(props.expenses, previous)),
  }
})

const left = computed(() => {
  const { incomeCents, expenseCents } = totals.value
  const isOver = expenseCents > incomeCents
  const when =
    props.month === monthOf(today.value) ? 'this month' : `in ${formatMonth(`${props.month}-01`)}`
  const rate = savingsRate(incomeCents, expenseCents)
  return {
    isOver,
    label: `${isOver ? 'Over' : 'Left'} ${when}`,
    value: formatMoney(Math.abs(incomeCents - expenseCents)),
    note:
      rate === null
        ? 'No income recorded yet'
        : isOver
          ? 'Spending is higher than income'
          : `${Math.round(rate * 100)}% of income saved`,
  }
})
</script>

<template>
  <div class="grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-4">
    <SummaryCard
      icon="arrowUp"
      label="Total Income"
      :value="formatMoney(totals.incomeCents)"
      accent="var(--income)"
      :to="{ name: 'income' }"
    >
      <ChangeNote since="previous month" :percent="totals.incomeChange" good-when="up" />
    </SummaryCard>
    <SummaryCard
      icon="arrowDown"
      label="Total Expenses"
      :value="formatMoney(totals.expenseCents)"
      accent="var(--expense)"
      :to="{ name: 'expenses' }"
    >
      <ChangeNote since="previous month" :percent="totals.expenseChange" good-when="down" />
    </SummaryCard>
    <SummaryCard
      icon="target"
      :label="left.label"
      :value="left.value"
      :negative="left.isOver"
      :accent="left.isOver ? 'var(--expense)' : 'var(--net)'"
    >
      {{ left.note }}
    </SummaryCard>
  </div>
</template>
