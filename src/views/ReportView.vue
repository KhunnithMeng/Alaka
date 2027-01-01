<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import FinanceDataGate from '@/components/FinanceDataGate.vue'
import DayReport from '@/components/report/DayReport.vue'
import PeriodReport from '@/components/report/PeriodReport.vue'
import ReportPeriodPicker from '@/components/report/ReportPeriodPicker.vue'
import YearlyHistory from '@/components/report/YearlyHistory.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import SegmentedToggle from '@/components/ui/SegmentedToggle.vue'
import { useExport } from '@/composables/useExport'
import { useToday } from '@/composables/useToday'
import { useFinanceStore } from '@/stores/finance'
import { formatDate } from '@/utils/date'
import { parseReportQuery, type ReportPeriod } from '@/utils/report'

const route = useRoute()
const router = useRouter()
const finance = useFinanceStore()
const today = useToday()
const { openExport } = useExport()

// The view and the period live in the URL, so they survive a reload and can be linked to.
const views = [
  { value: 'overview', label: 'Overview' },
  { value: 'history', label: 'Yearly history' },
] as const
const view = computed<(typeof views)[number]['value']>({
  get: () => (route.query.view === 'history' ? 'history' : 'overview'),
  // Keeps the period for when the user comes back to the overview
  set: (value) => {
    router.replace({
      query: { ...route.query, view: value === 'history' ? value : undefined },
    })
  },
})

const selection = computed(() => parseReportQuery(route.query, today.value))

function setPeriod(period: ReportPeriod, dates?: { from: string; to?: string }) {
  router.replace({
    query: { ...(period !== 'month' && { period }), ...dates },
  })
}

const description = computed(() => {
  if (view.value === 'history') return 'Income, expenses and savings for every year.'
  const { period, range } = selection.value
  if (period === 'today') return `Daily summary for ${formatDate(range.from)}.`
  const describe = (from: string, to: string) => `${formatDate(from)} to ${formatDate(to)}`
  return `${describe(range.from, range.to)}, compared with ${describe(range.previousFrom, range.previousTo)}.`
})

function exportCsv() {
  if (view.value === 'history') {
    openExport({ type: 'history' })
  } else {
    const { from, to } = selection.value.range
    openExport({ type: 'records', shown: { from, to } })
  }
}

// The browser's print window can save as PDF. Print styles are in main.css.
const exportPdf = () => window.print()
</script>

<template>
  <PageHeader title="Report" :description="description">
    <template #actions>
      <BaseButton :disabled="finance.status !== 'ready'" @click="exportCsv">Export CSV</BaseButton>
      <BaseButton variant="primary" :disabled="finance.status !== 'ready'" @click="exportPdf">
        Export PDF
      </BaseButton>
    </template>
  </PageHeader>

  <FinanceDataGate icon="trend">
    <SegmentedToggle
      v-model="view"
      class="print:hidden"
      shape="underline"
      label="Report view"
      :options="views"
    />
    <YearlyHistory v-if="view === 'history'" :transactions="finance.transactions" />
    <div v-else class="grid gap-6">
      <ReportPeriodPicker class="print:hidden" v-bind="selection" @change="setPeriod" />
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
