<script setup lang="ts">
import { computed, ref } from 'vue'
import CategoryBadge from '@/components/CategoryBadge.vue'
import PanelCard from '@/components/ui/PanelCard.vue'
import SegmentedToggle from '@/components/ui/SegmentedToggle.vue'
import { transactionKinds } from '@/config/transactionKinds'
import type { Category, Kind, Transaction } from '@/types'
import { formatDate, formatMonth, formatWeekday } from '@/utils/date'
import { formatSignedAmount, inMonth, sortTransactions } from '@/utils/transactions'

const props = defineProps<{
  /** YYYY-MM */
  month: string
  transactionsByKind: Record<Kind, readonly Transaction[]>
  categoriesById: ReadonlyMap<string, Category>
}>()

const options = (['expense', 'income'] as const).map((value) => ({
  value,
  label: transactionKinds[value].title,
  color: transactionKinds[value].color,
}))

const kind = ref<Kind>('expense')
const config = computed(() => transactionKinds[kind.value])
const title = computed(() => `Top 10 ${config.value.title}`)

const rows = computed(() =>
  sortTransactions(inMonth(props.transactionsByKind[kind.value], props.month), {
    key: 'amountCents',
    direction: 'desc',
  })
    .slice(0, 10)
    .map((item) => ({ ...item, category: props.categoriesById.get(item.categoryId) })),
)
</script>

<template>
  <PanelCard
    :icon="config.icon"
    :title="title"
    :description="`Highest to lowest, ${formatMonth(`${month}-01`)}`"
    :accent="config.color"
  >
    <template #action>
      <SegmentedToggle v-model="kind" label="Type" :options="options" />
    </template>

    <p v-if="rows.length === 0" class="m-auto p-6 text-muted">No records for this month.</p>
    <!-- In a narrow card the category moves under the description, so amounts always fit -->
    <table v-else class="w-full border-collapse text-[13px]" :aria-label="title">
      <thead class="bg-surface-head text-left text-muted">
        <tr class="border-b border-line *:px-2 *:py-2.5 *:font-bold">
          <th scope="col" class="@max-[420px]:hidden">#</th>
          <th scope="col">Date</th>
          <th scope="col" class="@max-[420px]:hidden">Category</th>
          <th scope="col">Description</th>
          <th scope="col" class="text-right">Amount</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="(row, index) in rows"
          :key="row.id"
          class="border-b border-line *:px-2 *:py-2.5"
        >
          <td class="@max-[420px]:hidden">{{ index + 1 }}</td>
          <td class="whitespace-nowrap">
            {{ formatDate(row.date) }}
            <small class="in-data-compact:hidden block text-xs text-muted">{{ formatWeekday(row.date) }}</small>
          </td>
          <td class="@max-[420px]:hidden">
            <CategoryBadge v-if="row.category" :category="row.category" />
          </td>
          <td class="w-full">
            <span class="line-clamp-2 wrap-anywhere" :title="row.remark">{{ row.remark }}</span>
            <small class="hidden text-xs text-muted @max-[420px]:block">
              {{ row.category?.name }}
            </small>
          </td>
          <td
            class="text-right font-semibold whitespace-nowrap tabular-nums"
            :style="{ color: config.color }"
          >
            {{ formatSignedAmount(row) }}
          </td>
        </tr>
      </tbody>
    </table>
  </PanelCard>
</template>
