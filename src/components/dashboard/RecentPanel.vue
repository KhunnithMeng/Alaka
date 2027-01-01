<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import CategoryTile from '@/components/categories/CategoryTile.vue'
import { transactionKinds } from '@/config/transactionKinds'
import type { Category, Transaction } from '@/types'
import { formatDate, formatMonth } from '@/utils/date'
import { formatSignedAmount, inMonth, sortTransactions } from '@/utils/transactions'
import DashboardPanel from './DashboardPanel.vue'

const props = defineProps<{
  /** YYYY-MM */
  month: string
  transactions: readonly Transaction[]
  categoriesById: ReadonlyMap<string, Category>
}>()

const rows = computed(() =>
  sortTransactions(inMonth(props.transactions, props.month), { key: 'date', direction: 'desc' })
    .slice(0, 8)
    .map((item) => {
      const category = props.categoriesById.get(item.categoryId)
      const { noun, color } = transactionKinds[item.kind]
      return { ...item, category, noun, color, title: item.remark || category?.name || noun }
    }),
)
</script>

<template>
  <DashboardPanel
    icon="clock"
    title="Recent Transactions"
    :description="`Latest in ${formatMonth(`${month}-01`)}`"
  >
    <template #action>
      <RouterLink :to="{ name: 'expenses' }" class="font-semibold text-link underline">
        View all
      </RouterLink>
    </template>

    <p v-if="rows.length === 0" class="m-auto p-6 text-muted">No transactions in this month.</p>
    <ul v-else aria-label="Recent transactions">
      <li
        v-for="row in rows"
        :key="row.id"
        class="grid grid-cols-[36px_minmax(0,1.4fr)_76px_minmax(0,1fr)_auto] items-center gap-2.5 border-t border-line py-2.5 @max-[420px]:grid-cols-[36px_minmax(0,1fr)_auto]"
      >
        <CategoryTile
          class="size-9! rounded-full!"
          :icon="row.category?.icon ?? ''"
          :hue="row.category?.hue ?? 0"
        />
        <div>
          <small class="block text-xs text-muted">{{ formatDate(row.date) }}</small>
          <b class="block truncate" :title="row.title">{{ row.title }}</b>
        </div>
        <span
          class="justify-self-start rounded-full bg-[color-mix(in_srgb,currentColor_13%,var(--surface))] px-2.5 py-0.5 text-xs font-semibold @max-[420px]:hidden"
          :style="{ color: row.color }"
        >
          {{ row.noun }}
        </span>
        <span class="truncate text-[13px] text-muted @max-[420px]:hidden">
          {{ row.category?.name }}
        </span>
        <b class="text-right whitespace-nowrap tabular-nums" :style="{ color: row.color }">
          {{ formatSignedAmount(row) }}
        </b>
      </li>
    </ul>
  </DashboardPanel>
</template>
