<script setup lang="ts">
import AppIcon from '@/components/ui/AppIcon.vue'
import { transactionKinds } from '@/config/transactionKinds'
import type { Kind } from '@/types'

defineProps<{ counts: Record<Kind, number> }>()
const model = defineModel<Kind>({ required: true })

const kinds: Kind[] = ['expense', 'income']
</script>

<template>
  <div
    role="group"
    aria-label="Category type"
    class="grid w-full max-w-115 grid-cols-2 gap-1.5 rounded-card border border-line bg-surface p-1.5"
  >
    <button
      v-for="kind in kinds"
      :key="kind"
      type="button"
      class="group flex min-w-0 items-center gap-3 rounded-[10px] px-3 py-2.5 text-left hover:bg-canvas aria-pressed:bg-[color-mix(in_srgb,var(--accent)_11%,var(--surface))] aria-pressed:inset-ring-2 aria-pressed:inset-ring-(--accent)"
      :style="{ '--accent': transactionKinds[kind].color }"
      :aria-pressed="kind === model"
      @click="model = kind"
    >
      <span
        class="grid size-9.5 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--accent)_14%,var(--surface))] text-(--accent) group-aria-pressed:bg-(--accent) group-aria-pressed:text-white"
      >
        <AppIcon :name="transactionKinds[kind].icon" />
      </span>
      <span class="min-w-0">
        <b class="block">{{ transactionKinds[kind].title }}</b>
        <span class="block text-xs text-muted">
          {{ counts[kind] }} {{ counts[kind] === 1 ? 'category' : 'categories' }}
        </span>
      </span>
    </button>
  </div>
</template>
