<script setup lang="ts">
import { computed, ref } from 'vue'
import PillSelect from '@/components/ui/PillSelect.vue'
import type { Transaction } from '@/types'
import { axisTicks, formatAxis } from '@/utils/chart'
import { formatMonth, formatShortMonth, shiftMonth } from '@/utils/date'
import { formatMoney } from '@/utils/money'
import { inMonth, sumCents } from '@/utils/transactions'
import DashboardPanel from './DashboardPanel.vue'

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
const highest = computed(() =>
  Math.max(...months.value.flatMap((item) => [item.incomeCents, item.expenseCents])),
)
const ticks = computed(() => axisTicks(highest.value).reverse())

const barHeight = (cents: number) => ({ height: `${(cents / ticks.value[0]!) * 100}%` })
</script>

<template>
  <DashboardPanel
    icon="trend"
    title="Cash Flow"
    :description="`Income vs. Expenses (Last ${range} Months)`"
  >
    <template #action>
      <PillSelect v-model="range" label="Chart range" :options="ranges" />
    </template>

    <p v-if="highest === 0" class="m-auto p-6 text-muted">No records in these months.</p>
    <div v-else class="relative flex flex-1 flex-col gap-4">
      <!-- Screen readers get this table instead of the chart -->
      <div class="sr-only">
        <table>
          <caption>
            Income and expenses by month
          </caption>
          <thead>
            <tr>
              <th scope="col">Month</th>
              <th scope="col">Income</th>
              <th scope="col">Expenses</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in months" :key="item.month">
              <th scope="row">{{ formatMonth(`${item.month}-01`) }}</th>
              <td>{{ formatMoney(item.incomeCents) }}</td>
              <td>{{ formatMoney(item.expenseCents) }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="flex min-h-58 flex-1 gap-2.5 pt-2 pb-6 text-xs text-muted" aria-hidden="true">
        <div class="flex flex-col justify-between text-right">
          <span v-for="tick in ticks" :key="tick" class="h-0 leading-0">
            {{ formatAxis(tick) }}
          </span>
        </div>
        <div class="relative flex flex-1">
          <div class="absolute inset-0 flex flex-col justify-between">
            <span v-for="tick in ticks" :key="tick" class="h-px bg-line" />
          </div>
          <div
            v-for="item in months"
            :key="item.month"
            data-month
            class="group relative flex flex-1 items-end justify-center gap-[3px] rounded-t-md hover:bg-ink/5"
          >
            <span
              class="w-[min(14px,38%)] rounded-t-[5px] bg-income"
              :class="item.incomeCents > 0 && 'min-h-0.5'"
              :style="barHeight(item.incomeCents)"
            />
            <span
              class="w-[min(14px,38%)] rounded-t-[5px] bg-chart-expense"
              :class="item.expenseCents > 0 && 'min-h-0.5'"
              :style="barHeight(item.expenseCents)"
            />
            <span class="absolute top-full mt-1.5">{{ formatShortMonth(item.month) }}</span>
            <div
              class="pointer-events-none absolute bottom-full left-1/2 z-5 mb-1 hidden -translate-x-1/2 rounded-lg border border-line bg-surface px-3 py-2 whitespace-nowrap text-ink shadow-popover group-last:right-0 group-last:left-auto group-last:translate-x-0 group-hover:block"
            >
              <b>{{ formatMonth(`${item.month}-01`) }}</b>
              <p class="mt-1 flex items-center gap-1.5">
                <span class="size-2 rounded-full bg-income" />
                Income
                <b class="ml-auto pl-3 tabular-nums">{{ formatMoney(item.incomeCents) }}</b>
              </p>
              <p class="mt-0.5 flex items-center gap-1.5">
                <span class="size-2 rounded-full bg-chart-expense" />
                Expenses
                <b class="ml-auto pl-3 tabular-nums">{{ formatMoney(item.expenseCents) }}</b>
              </p>
            </div>
          </div>
        </div>
      </div>
      <div class="flex gap-5 text-xs" aria-hidden="true">
        <span class="flex items-center gap-1.5">
          <span class="size-2.5 rounded-full bg-income" />
          Income
        </span>
        <span class="flex items-center gap-1.5">
          <span class="size-2.5 rounded-full bg-chart-expense" />
          Expenses
        </span>
      </div>
    </div>
  </DashboardPanel>
</template>
