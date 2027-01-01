<script setup lang="ts">
import { computed } from 'vue'
import { savingsRate } from '@/utils/finance'
import type { Totals } from '@/utils/history'
import { formatMoney } from '@/utils/money'

// The figures of one table row, for a year or a month.
const { totals } = defineProps<{ totals: Totals }>()

const result = computed(() => {
  const { incomeCents, expenseCents } = totals
  const netCents = incomeCents - expenseCents
  const rate = savingsRate(incomeCents, expenseCents)
  const rateText = rate === null ? '–' : `${Math.round(rate * 100)}%`
  if (netCents === 0) return { amount: formatMoney(0), word: '', rateText, color: '' }
  return netCents > 0
    ? { amount: `+${formatMoney(netCents)}`, word: 'saved', rateText, color: 'text-income' }
    : { amount: formatMoney(netCents), word: 'deficit', rateText, color: 'text-expense' }
})
</script>

<template>
  <!-- In a narrow card, expenses move under income and the rate under the result -->
  <td class="text-income">
    {{ formatMoney(totals.incomeCents) }}
    <span class="hidden text-expense @max-[620px]:block">
      {{ formatMoney(totals.expenseCents) }}
    </span>
  </td>
  <td class="text-expense @max-[620px]:hidden">{{ formatMoney(totals.expenseCents) }}</td>
  <td :class="result.color">
    <span
      class="inline-block rounded-full py-1 whitespace-nowrap"
      :class="
        result.color &&
        'bg-[color-mix(in_srgb,currentColor_14%,var(--surface))] px-3 @max-[620px]:px-2'
      "
    >
      {{ result.amount }}
      <span class="@max-[620px]:hidden">{{ result.word }}</span>
    </span>
    <span class="hidden @max-[620px]:block">{{ result.rateText }} {{ result.word }}</span>
  </td>
  <td class="@max-[620px]:hidden" :class="result.color">{{ result.rateText }}</td>
</template>
