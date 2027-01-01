<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import PanelCard from '@/components/ui/PanelCard.vue'
import { categoryIcon, type IconName } from '@/components/ui/icons'
import type { Category } from '@/types'
import { formatMoney } from '@/utils/money'
import type { CategoryChange } from '@/utils/transactions'

const props = defineProps<{
  incomeCents: number
  /** Expense categories, highest first */
  changes: readonly CategoryChange[]
  categoriesById: ReadonlyMap<string, Category>
}>()

interface Highlight {
  title: string
  text: string
  icon: IconName
  color: string
}

const riseOf = (item: CategoryChange) => item.totalCents - item.previousCents

const highlights = computed(() => {
  const result: Highlight[] = []
  const expenseCents = props.changes.reduce((sum, item) => sum + item.totalCents, 0)

  const largest = props.changes[0]
  const category = largest && props.categoriesById.get(largest.categoryId)
  if (category && largest.totalCents > 0) {
    result.push({
      title: 'Largest expense',
      text: `${category.name} is your largest expense at ${formatMoney(largest.totalCents)}, ${Math.round(largest.share * 100)}% of spending.`,
      icon: categoryIcon(category.icon),
      color: `hsl(${category.hue} 55% 48%)`,
    })
  }

  // A category without spending before is new, not a rise
  const rising = props.changes
    .filter((item) => item.previousCents > 0 && riseOf(item) > 0)
    .sort((a, b) => riseOf(b) - riseOf(a))[0]
  const risingCategory = rising && props.categoriesById.get(rising.categoryId)
  if (risingCategory) {
    result.push({
      title: 'Spending up',
      text: `${risingCategory.name} spending rose ${formatMoney(riseOf(rising))} from the previous period.`,
      icon: 'arrowUp',
      color: 'var(--expense)',
    })
  }

  const netCents = props.incomeCents - expenseCents
  if (netCents < 0) {
    result.push({
      title: 'Overspending',
      text: `You spent ${formatMoney(-netCents)} more than you earned.`,
      icon: 'arrowDown',
      color: 'var(--expense)',
    })
  } else if (props.incomeCents > 0) {
    result.push({
      title: 'Savings',
      text: `You kept ${formatMoney(netCents)}, ${Math.round((netCents / props.incomeCents) * 100)}% of your income.`,
      icon: 'savings',
      color: 'var(--income)',
    })
  }
  return result
})
</script>

<template>
  <PanelCard solid icon="target" title="Highlights">
    <p v-if="highlights.length === 0" class="m-auto p-6 text-muted">No activity in this period.</p>
    <ul v-else class="grid gap-2.5" aria-label="Highlights">
      <li
        v-for="item in highlights"
        :key="item.title"
        class="flex items-start gap-3 rounded-card bg-[color-mix(in_srgb,var(--accent)_10%,var(--surface))] p-3.5 text-[13px]"
        :style="{ '--accent': item.color }"
      >
        <span
          class="grid size-8.5 shrink-0 place-items-center rounded-full bg-surface text-(--accent)"
        >
          <AppIcon :name="item.icon" />
        </span>
        <div class="min-w-0">
          <h3 class="font-bold">{{ item.title }}</h3>
          <p class="wrap-anywhere text-muted">{{ item.text }}</p>
        </div>
      </li>
    </ul>
  </PanelCard>
</template>
