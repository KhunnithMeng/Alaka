<script setup lang="ts">
import { computed } from 'vue'

const { percent, goodWhen, since } = defineProps<{
  /** What the change is measured from, such as "previous month" */
  since: string
  /** Percentage change, or null when there is nothing to compare with */
  percent: number | null
  /** Rising income is good, rising expenses are not */
  goodWhen: 'up' | 'down'
}>()

const format = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: 'exceptZero',
})

const change = computed(() => {
  if (percent === null) return null
  const text = `${format.format(percent)}%`
  const rounded = Math.round(percent * 10)
  if (rounded === 0) return { text, arrow: '', color: '' }
  const isUp = rounded > 0
  return {
    text,
    arrow: isUp ? '↑' : '↓',
    color: isUp === (goodWhen === 'up') ? 'text-income' : 'text-expense',
  }
})
</script>

<template>
  <template v-if="change">
    <b class="mr-2 whitespace-nowrap" :class="change.color">
      <span aria-hidden="true">{{ change.arrow }}</span> {{ change.text }}
    </b>
    vs. {{ since }}
  </template>
  <template v-else>No data for {{ since }}</template>
</template>
