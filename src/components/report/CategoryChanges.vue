<script setup lang="ts">
import CategoryBadge from '@/components/CategoryBadge.vue'
import PanelCard from '@/components/ui/PanelCard.vue'
import type { Category } from '@/types'
import { formatMoney } from '@/utils/money'
import type { CategoryChange } from '@/utils/transactions'

defineProps<{
  changes: readonly CategoryChange[]
  categoriesById: ReadonlyMap<string, Category>
}>()

function describeChange({ totalCents, previousCents }: CategoryChange) {
  const difference = totalCents - previousCents
  if (difference === 0) return { text: 'No change', color: '' }
  return difference > 0
    ? { text: `+${formatMoney(difference)}`, color: 'text-expense' }
    : { text: formatMoney(difference), color: 'text-income' }
}
</script>

<template>
  <PanelCard solid icon="tag" title="Spending by category">
    <p v-if="changes.length === 0" class="m-auto p-6 text-muted">No spending in this period.</p>
    <!-- In a narrow card the share moves under the amount and the record count is left out -->
    <table v-else class="w-full border-collapse" aria-label="Spending by category">
      <thead class="bg-surface-head text-xs text-muted">
        <tr class="border-b border-line text-right *:px-2 *:py-3 @max-[460px]:*:px-1 *:font-bold">
          <th scope="col" class="text-left">Category</th>
          <th scope="col">Amount</th>
          <th scope="col" class="@max-[460px]:hidden">Share</th>
          <th scope="col" class="@max-[460px]:hidden">Records</th>
          <th scope="col">Change</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="item in changes"
          :key="item.categoryId"
          class="border-b border-line text-right font-medium tabular-nums *:px-2 *:py-3 @max-[460px]:*:px-1"
        >
          <td class="text-left">
            <CategoryBadge
              v-if="categoriesById.has(item.categoryId)"
              class="max-w-full whitespace-normal!"
              :category="categoriesById.get(item.categoryId)!"
            />
          </td>
          <td>
            {{ formatMoney(item.totalCents) }}
            <small class="hidden text-xs text-muted @max-[460px]:block">
              {{ Math.round(item.share * 100) }}%
            </small>
          </td>
          <td class="@max-[460px]:hidden">{{ Math.round(item.share * 100) }}%</td>
          <td class="@max-[460px]:hidden">{{ item.count }}</td>
          <td :class="describeChange(item).color">{{ describeChange(item).text }}</td>
        </tr>
      </tbody>
    </table>
  </PanelCard>
</template>
