<script setup lang="ts">
import IconButton from '@/components/ui/IconButton.vue'
import type { Category } from '@/types'
import { formatMoney } from '@/utils/money'
import CategoryTile from './CategoryTile.vue'

defineProps<{
  category: Category
  recordCount: number
  totalCents: number
  /** For example "58% of all expenses" */
  shareText: string
}>()
defineEmits<{ edit: [] }>()
</script>

<template>
  <article
    class="grid content-start gap-4 rounded-card border-t-4 border-[hsl(var(--hue)_50%_45%)] bg-surface p-4 shadow-card"
    :style="{ '--hue': category.hue }"
  >
    <div class="flex items-center gap-2.5">
      <CategoryTile :icon="category.icon" :hue="category.hue" />
      <div class="mr-auto min-w-0">
        <h2 class="text-base font-bold wrap-anywhere">{{ category.name }}</h2>
        <p class="text-xs text-muted">
          {{ recordCount }} {{ recordCount === 1 ? 'record' : 'records' }}
        </p>
      </div>
      <IconButton
        class="text-muted"
        icon="edit"
        :label="`Edit ${category.name}`"
        @click="$emit('edit')"
      />
    </div>
    <div>
      <p class="text-2xl font-bold wrap-anywhere">{{ formatMoney(totalCents) }}</p>
      <p class="text-xs text-muted">{{ shareText }}</p>
    </div>
  </article>
</template>
