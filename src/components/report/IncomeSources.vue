<script setup lang="ts">
import { computed } from 'vue'
import CategoryTile from '@/components/categories/CategoryTile.vue'
import PanelCard from '@/components/ui/PanelCard.vue'
import type { Category, Transaction } from '@/types'
import { formatMoney } from '@/utils/money'
import { rankCategories } from '@/utils/transactions'

const props = defineProps<{
  /** Income in the period */
  income: readonly Transaction[]
  categoriesById: ReadonlyMap<string, Category>
}>()

const sources = computed(() =>
  rankCategories(props.income).map((item) => {
    const category = props.categoriesById.get(item.categoryId)
    return {
      ...item,
      name: category?.name ?? 'Unknown',
      icon: category?.icon ?? '',
      hue: category?.hue ?? 0,
    }
  }),
)
</script>

<template>
  <PanelCard solid icon="wallet" title="Income sources">
    <p v-if="sources.length === 0" class="m-auto p-6 text-muted">No income in this period.</p>
    <template v-else>
      <div class="flex h-3 gap-[3px] overflow-hidden rounded-full" aria-hidden="true">
        <span
          v-for="item in sources"
          :key="item.categoryId"
          class="min-w-0.5"
          :style="{ flex: item.totalCents, backgroundColor: `hsl(${item.hue} 55% 48%)` }"
        />
      </div>
      <ul aria-label="Income sources">
        <li
          v-for="item in sources"
          :key="item.categoryId"
          class="flex items-center gap-3 border-b border-line py-2.5 last:border-0"
        >
          <CategoryTile :icon="item.icon" :hue="item.hue" />
          <div class="mr-auto min-w-0">
            <b class="block wrap-anywhere">{{ item.name }}</b>
            <small class="text-xs text-muted">{{ Math.round(item.share * 100) }}%</small>
          </div>
          <b class="text-base tabular-nums">{{ formatMoney(item.totalCents) }}</b>
        </li>
      </ul>
    </template>
  </PanelCard>
</template>
