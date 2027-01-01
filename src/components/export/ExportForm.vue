<script setup lang="ts">
import { computed, reactive } from 'vue'
import FormActions from '@/components/ui/FormActions.vue'
import SelectField from '@/components/ui/SelectField.vue'
import TextField from '@/components/ui/TextField.vue'
import type { ExportRequest } from '@/composables/useExport'
import { useToast } from '@/composables/useToast'
import { useToday } from '@/composables/useToday'
import { useFinanceStore } from '@/stores/finance'
import type { Kind } from '@/types'
import { downloadCsv, toCsv } from '@/utils/csv'
import { historyRows, recordRows } from '@/utils/exportRows'
import { yearlyHistory } from '@/utils/history'
import { parseReportQuery } from '@/utils/report'

const { request } = defineProps<{ request: ExportRequest }>()
const emit = defineEmits<{ close: [] }>()

const finance = useFinanceStore()
const today = useToday()
const { showToast } = useToast()

const shown = request.type === 'records' ? request.shown : undefined
const thisMonth = parseReportQuery({ period: 'month' }, today.value).range

const values = reactive({
  kind: 'both',
  period: shown ? 'shown' : 'all',
  from: thisMonth.from,
  to: thisMonth.to,
})

const kindOptions = [
  { value: 'both', label: 'Income and expenses' },
  { value: 'income', label: 'Income only' },
  { value: 'expense', label: 'Expenses only' },
]
const kindChoices: Record<string, { kinds: Kind[]; fileName: string }> = {
  both: { kinds: ['income', 'expense'], fileName: 'records' },
  income: { kinds: ['income'], fileName: 'income' },
  expense: { kinds: ['expense'], fileName: 'expenses' },
}
const periodOptions = [
  ...(shown ? [{ value: 'shown', label: 'Period shown on Report' }] : []),
  { value: 'all', label: 'All time' },
  { value: 'month', label: 'This month' },
  { value: 'year', label: 'This year' },
  { value: 'custom', label: 'Custom dates' },
]

/** Undefined means all time */
const range = computed(() => {
  if (values.period === 'shown') return shown
  if (values.period === 'all') return undefined
  if (values.period === 'custom') return { from: values.from, to: values.to }
  return parseReportQuery({ period: values.period }, today.value).range
})

const file = computed(() => {
  if (request.type === 'history') {
    const { years } = yearlyHistory(finance.transactions, today.value)
    return { name: 'alaka-yearly-history.csv', rows: historyRows(years) }
  }
  const { kinds, fileName } = kindChoices[values.kind]!
  const dates = range.value ? `${range.value.from}-to-${range.value.to}` : 'all-time'
  return {
    name: `alaka-${fileName}-${dates}.csv`,
    rows: recordRows(finance.transactions, finance.categoriesById, { kinds, range: range.value }),
  }
})

const count = computed(() => file.value.rows.length - 1)
const status = computed(() => {
  if (count.value === 0) return 'Nothing to export. Try another period.'
  const unit = request.type === 'history' ? 'year' : 'record'
  return `${count.value} ${unit}${count.value === 1 ? '' : 's'} will be exported.`
})

function download() {
  downloadCsv(file.value.name, toCsv(file.value.rows))
  showToast('Export started')
  emit('close')
}
</script>

<template>
  <form novalidate class="grid gap-4" @submit.prevent="count > 0 && download()">
    <template v-if="request.type === 'records'">
      <SelectField v-model="values.kind" label="What to export" :options="kindOptions" />
      <SelectField v-model="values.period" label="Period" :options="periodOptions" />
      <div v-if="values.period === 'custom'" class="grid gap-3 min-[400px]:grid-cols-2">
        <TextField v-model="values.from" label="From" type="date" :max="values.to || today" />
        <TextField v-model="values.to" label="To" type="date" :min="values.from" :max="today" />
      </div>
    </template>
    <p class="text-muted" role="status">{{ status }}</p>
    <FormActions submit-label="Download CSV" :disabled="count === 0" @cancel="$emit('close')" />
  </form>
</template>
