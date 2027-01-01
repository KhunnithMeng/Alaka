<script setup lang="ts">
import { computed, ref } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { useToday } from '@/composables/useToday'
import type { Transaction } from '@/types'
import { formatMonthName } from '@/utils/date'
import { savingsRate } from '@/utils/finance'
import { yearlyHistory } from '@/utils/history'
import { formatMoney } from '@/utils/money'
import HistoryCells from './HistoryCells.vue'
import ReportStat from './ReportStat.vue'

const props = defineProps<{ transactions: readonly Transaction[] }>()

const today = useToday()
const history = computed(() => yearlyHistory(props.transactions, today.value))

const overall = computed(() => {
  const { incomeCents, expenseCents } = history.value.total
  const netCents = incomeCents - expenseCents
  const rate = savingsRate(incomeCents, expenseCents)
  return {
    netCents,
    rate: rate === null ? '–' : `${Math.round(rate * 100)}%`,
    tone: netCents > 0 ? ('good' as const) : netCents < 0 ? ('bad' as const) : undefined,
  }
})

const openYears = ref(new Set<string>())

function toggle(year: string) {
  if (!openYears.value.delete(year)) openYears.value.add(year)
}
</script>

<template>
  <div class="grid gap-6">
    <div class="grid gap-4 min-[481px]:grid-cols-2 xl:grid-cols-4">
      <ReportStat
        label="All-time income"
        :value="formatMoney(history.total.incomeCents)"
        tone="good"
      >
        All years
      </ReportStat>
      <ReportStat
        label="All-time expenses"
        :value="formatMoney(history.total.expenseCents)"
        tone="bad"
      >
        All years
      </ReportStat>
      <ReportStat
        :label="overall.netCents < 0 ? 'Total deficit' : 'Total saved'"
        :value="formatMoney(Math.abs(overall.netCents))"
        :tone="overall.tone"
      >
        Income minus expenses
      </ReportStat>
      <ReportStat label="Overall savings rate" :value="overall.rate" :tone="overall.tone">
        Share of income kept
      </ReportStat>
    </div>

    <div class="@container overflow-hidden rounded-card bg-surface shadow-card">
      <table class="w-full border-collapse" aria-label="Yearly history">
        <thead class="bg-surface-head text-xs text-muted">
          <tr
            class="border-b border-line text-right *:px-4 *:py-3.5 *:font-bold @max-[620px]:*:px-2"
          >
            <th scope="col" class="text-left">Year</th>
            <th scope="col">Income<span class="hidden @max-[620px]:inline"> / Expenses</span></th>
            <th scope="col" class="@max-[620px]:hidden">Expenses</th>
            <th scope="col">Saved / Deficit</th>
            <th scope="col" class="@max-[620px]:hidden">Savings rate</th>
          </tr>
        </thead>
        <tbody
          v-for="item in history.years"
          :key="item.year"
          class="text-right tabular-nums *:border-b *:border-line *:*:px-4 *:*:py-3.5 @max-[620px]:*:*:px-2 @max-[620px]:*:*:text-[13px]"
        >
          <tr class="font-semibold">
            <th scope="row" class="text-left">
              <button
                type="button"
                class="inline-flex min-h-6 items-center gap-2 text-[15px] font-bold"
                :aria-expanded="openYears.has(item.year)"
                @click="toggle(item.year)"
              >
                <AppIcon
                  name="chevronRight"
                  class="transition-transform"
                  :class="openYears.has(item.year) && 'rotate-90'"
                />
                <span>
                  {{ item.year }}
                  <small
                    v-if="item.year === today.slice(0, 4)"
                    class="text-xs font-normal whitespace-nowrap text-muted @max-[620px]:block"
                  >
                    to date
                  </small>
                </span>
              </button>
            </th>
            <HistoryCells :totals="item" />
          </tr>
          <template v-if="openYears.has(item.year)">
            <tr v-for="month in item.months" :key="month.month" class="bg-canvas font-medium">
              <th scope="row" class="pl-12! text-left font-normal @max-[620px]:pl-3!">
                {{ formatMonthName(month.month) }}
              </th>
              <HistoryCells :totals="month" />
            </tr>
          </template>
        </tbody>
      </table>
    </div>
  </div>
</template>
