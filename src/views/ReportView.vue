<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import FinanceDataGate from '@/components/FinanceDataGate.vue'
import DayReport from '@/components/report/DayReport.vue'
import PeriodReport from '@/components/report/PeriodReport.vue'
import ReportPeriodPicker from '@/components/report/ReportPeriodPicker.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import { useToday } from '@/composables/useToday'
import { useFinanceStore } from '@/stores/finance'
import { formatDate } from '@/utils/date'
import { parseReportQuery, type ReportPeriod } from '@/utils/report'

const route = useRoute()
const router = useRouter()
const finance = useFinanceStore()
const today = useToday()

// The period lives in the URL, so it survives a reload and can be linked to.
const selection = computed(() => parseReportQuery(route.query, today.value))

function setPeriod(period: ReportPeriod, dates?: { from: string; to?: string }) {
  router.replace({
    query: { ...(period !== 'month' && { period }), ...dates },
  })
}

const description = computed(() => {
  const { period, range } = selection.value
  if (period === 'today') return `Daily summary for ${formatDate(range.from)}.`
  const describe = (from: string, to: string) => `${formatDate(from)} to ${formatDate(to)}`
  return `${describe(range.from, range.to)}, compared with ${describe(range.previousFrom, range.previousTo)}.`
})
</script>

<template>
  <PageHeader title="Report" :description="description" />

  <FinanceDataGate icon="trend">
    <div class="grid gap-6">
      <ReportPeriodPicker v-bind="selection" @change="setPeriod" />
      <DayReport
        v-if="selection.period === 'today'"
        :day="selection.range.from"
        :income="finance.transactionsByKind.income"
        :expenses="finance.transactionsByKind.expense"
        :categories-by-id="finance.categoriesById"
      />
      <PeriodReport
        v-else
        :selection="selection"
        :income="finance.transactionsByKind.income"
        :expenses="finance.transactionsByKind.expense"
        :categories-by-id="finance.categoriesById"
      />
    </div>

    <template #skeleton>
      <div class="h-9 w-80 max-w-full rounded-lg bg-surface" />
      <div class="h-32 rounded-card bg-surface" />
      <div class="h-80 rounded-card bg-surface" />
    </template>
  </FinanceDataGate>
</template>
