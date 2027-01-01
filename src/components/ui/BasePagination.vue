<script setup lang="ts">
import { computed } from 'vue'
import { pageItems } from '@/utils/pagination'

const { pageCount } = defineProps<{
  pageCount: number
  /** Show previous and next buttons */
  arrows?: boolean
}>()
const page = defineModel<number>('page', { required: true })

const buttonClass =
  'min-h-10 min-w-10 rounded-lg border border-line px-2.5 font-semibold enabled:hover:brightness-94 disabled:opacity-40'
const items = computed(() => pageItems(page.value, pageCount))
</script>

<template>
  <nav v-if="pageCount > 1" aria-label="Pages" class="flex flex-wrap items-center gap-1">
    <button
      v-if="arrows"
      type="button"
      :class="buttonClass"
      aria-label="Previous page"
      :disabled="page === 1"
      @click="page--"
    >
      ‹
    </button>
    <template v-for="(item, index) in items" :key="item ?? `gap-${index}`">
      <span v-if="item === null" class="px-1 text-muted" aria-hidden="true">…</span>
      <button
        v-else
        type="button"
        class="aria-[current=page]:border-transparent aria-[current=page]:bg-primary aria-[current=page]:text-white"
        :class="buttonClass"
        :aria-label="`Page ${item}`"
        :aria-current="item === page ? 'page' : undefined"
        @click="page = item"
      >
        {{ item }}
      </button>
    </template>
    <button
      v-if="arrows"
      type="button"
      :class="buttonClass"
      aria-label="Next page"
      :disabled="page === pageCount"
      @click="page++"
    >
      ›
    </button>
  </nav>
</template>
