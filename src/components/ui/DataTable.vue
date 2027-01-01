<script lang="ts">
export interface TableColumn {
  key: string
  label: string
  align?: 'left' | 'right'
  sortable?: boolean
}
</script>

<script setup lang="ts" generic="Row extends { id: string }, SortKey extends string">
// Each cell is a slot named after its column: #cell-date="{ row }"
defineProps<{
  columns: readonly TableColumn[]
  rows: readonly Row[]
  emptyText: string
  /** Covers the cells with placeholders of the same size, so the table does not jump */
  loading?: boolean
}>()
defineSlots<
  { [Name in `cell-${string}`]?: (props: { row: Row }) => unknown } & { footer?(): unknown }
>()

const sort = defineModel<{ key: SortKey; direction: 'asc' | 'desc' }>('sort')

function sortBy(key: string) {
  const isSame = sort.value?.key === key
  sort.value = {
    key: key as SortKey,
    direction: isSame && sort.value?.direction === 'desc' ? 'asc' : 'desc',
  }
}

function ariaSort(column: TableColumn) {
  if (!column.sortable) return undefined
  if (sort.value?.key !== column.key) return 'none'
  return sort.value.direction === 'asc' ? 'ascending' : 'descending'
}
</script>

<template>
  <div class="min-w-0 rounded-card bg-surface shadow-card">
    <div class="overflow-x-auto rounded-t-card">
      <table class="w-full min-w-160 border-collapse" :aria-busy="loading">
        <thead class="bg-surface-head text-xs text-muted">
          <tr>
            <th
              v-for="column in columns"
              :key="column.key"
              scope="col"
              class="border-b border-line px-4 py-3.5 font-bold whitespace-nowrap"
              :class="column.align === 'right' ? 'text-right' : 'text-left'"
              :aria-sort="ariaSort(column)"
            >
              <button
                v-if="column.sortable"
                type="button"
                class="-my-1 py-1"
                @click="sortBy(column.key)"
              >
                {{ column.label }}
                <span v-if="sort?.key === column.key" aria-hidden="true">{{
                  sort.direction === 'asc' ? '↑' : '↓'
                }}</span>
              </button>
              <template v-else>{{ column.label }}</template>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.id" class="hover:bg-canvas">
            <td
              v-for="column in columns"
              :key="column.key"
              class="border-b border-line px-4 py-3.5"
              :class="column.align === 'right' && 'text-right'"
            >
              <div :class="loading && 'skeleton'">
                <slot :name="`cell-${column.key}`" :row="row" />
              </div>
            </td>
          </tr>
          <tr v-if="rows.length === 0">
            <td :colspan="columns.length" class="border-b border-line p-8 text-center text-muted">
              <div :class="loading && 'skeleton'">{{ emptyText }}</div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <slot name="footer" />
  </div>
</template>
