<script setup lang="ts">
import { computed, ref } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import { categoryIcon } from '@/components/ui/icons'
import type { Category, Transaction } from '@/types'
import { formatMonth } from '@/utils/date'
import { formatMoney } from '@/utils/money'
import { inMonth, rankCategories, sumCents } from '@/utils/transactions'
import DashboardPanel from './DashboardPanel.vue'

const props = defineProps<{
  /** YYYY-MM */
  month: string
  expenses: readonly Transaction[]
  categoriesById: ReadonlyMap<string, Category>
}>()

/** Space between slices, as a percentage of the ring */
const GAP = 0.6

const records = computed(() => inMonth(props.expenses, props.month))

const slices = computed(() => {
  const ranked = rankCategories(records.value)
  let start = 0
  return ranked.map(({ categoryId, totalCents, share }) => {
    const category = props.categoriesById.get(categoryId)
    const percent = share * 100
    const slice = {
      id: categoryId,
      name: category?.name ?? 'Unknown',
      icon: categoryIcon(category?.icon ?? ''),
      color: `hsl(${category?.hue ?? 0} 70% 55%)`,
      totalCents,
      percent,
      // A full ring has no gap, and a tiny slice stays visible
      length: ranked.length === 1 ? 100 : Math.max(percent - GAP, 0.3),
      start,
    }
    start += percent
    return slice
  })
})

/** The category under the pointer. The other slices fade. */
const activeId = ref<string | null>(null)
</script>

<template>
  <DashboardPanel icon="tag" title="Spending by Category" :description="formatMonth(`${month}-01`)">
    <p v-if="slices.length === 0" class="m-auto p-6 text-muted">No spending in this month.</p>
    <div
      v-else
      class="flex flex-1 flex-wrap content-center items-center justify-center gap-x-8 gap-y-5"
    >
      <!-- The list has every figure, so the ring is hidden from screen readers -->
      <div class="relative size-48 shrink-0" aria-hidden="true">
        <svg viewBox="0 0 100 100" class="size-full -rotate-90">
          <circle
            v-for="slice in slices"
            :key="slice.id"
            cx="50"
            cy="50"
            r="43.5"
            fill="none"
            stroke-width="13"
            pathLength="100"
            :stroke="slice.color"
            :stroke-dasharray="`${slice.length} 100`"
            :stroke-dashoffset="-slice.start"
            class="transition-opacity"
            :class="activeId && activeId !== slice.id && 'opacity-30'"
            @pointerenter="activeId = slice.id"
            @pointerleave="activeId = null"
          />
        </svg>
        <div class="pointer-events-none absolute inset-[15%] grid place-content-center text-center">
          <b class="text-xl leading-snug wrap-anywhere">{{ formatMoney(sumCents(records)) }}</b>
          <span class="text-xs text-muted">Total Expenses</span>
        </div>
      </div>
      <ul class="max-w-85 min-w-0 flex-[1_1_240px]" aria-label="Spending by category">
        <li
          v-for="slice in slices"
          :key="slice.id"
          class="grid grid-cols-[20px_minmax(0,1fr)_48px_minmax(72px,auto)] items-center gap-2 border-b border-line py-2 last:border-0"
          :class="activeId === slice.id && 'bg-ink/5'"
          @pointerenter="activeId = slice.id"
          @pointerleave="activeId = null"
        >
          <AppIcon :name="slice.icon" :style="{ color: slice.color }" />
          <span class="wrap-anywhere">{{ slice.name }}</span>
          <span class="text-right text-xs text-muted">{{ slice.percent.toFixed(1) }}%</span>
          <b class="text-right text-xs tabular-nums">{{ formatMoney(slice.totalCents) }}</b>
        </li>
      </ul>
    </div>
  </DashboardPanel>
</template>
