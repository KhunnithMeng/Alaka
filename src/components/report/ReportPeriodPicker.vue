<script setup lang="ts">
import DatePicker from '@/components/ui/DatePicker.vue'
import SegmentedToggle from '@/components/ui/SegmentedToggle.vue'
import { useToday } from '@/composables/useToday'
import type { ReportPeriod, ReportRange } from '@/utils/report'

const { period, range } = defineProps<{
  period: ReportPeriod
  range: ReportRange
}>()
const emit = defineEmits<{
  /** Dates are only sent for a single day or a custom period */
  change: [period: ReportPeriod, dates?: { from: string; to?: string }]
}>()

const today = useToday()

const options: { value: ReportPeriod; label: string }[] = [
  { value: 'today', label: 'Today' },
  { value: 'month', label: 'This month' },
  { value: 'year', label: 'This year' },
  { value: 'custom', label: 'Custom' },
]
</script>

<template>
  <!-- The date fields are as wide as their calendar, so it never leaves the screen -->
  <div class="flex flex-wrap items-end gap-3">
    <SegmentedToggle
      shape="box"
      label="Period"
      :options="options"
      :model-value="period"
      @update:model-value="emit('change', $event)"
    />
    <DatePicker
      v-if="period === 'today'"
      pill
      required
      class="w-65"
      label="Day"
      :max="today"
      :model-value="range.from"
      @update:model-value="emit('change', 'today', { from: $event })"
    />
    <template v-else-if="period === 'custom'">
      <DatePicker
        pill
        required
        class="w-65"
        label="From date"
        :max="range.to"
        :model-value="range.from"
        @update:model-value="emit('change', 'custom', { from: $event, to: range.to })"
      />
      <DatePicker
        pill
        required
        class="w-65"
        label="To date"
        :min="range.from"
        :max="today"
        :model-value="range.to"
        @update:model-value="emit('change', 'custom', { from: range.from, to: $event })"
      />
    </template>
  </div>
</template>
