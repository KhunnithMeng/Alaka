<script setup lang="ts">
import { computed } from 'vue'
import { useProgress } from '@/composables/useProgress'
import AppIcon from './AppIcon.vue'
import BaseDialog from './BaseDialog.vue'

const { state } = useProgress()

// Only the running task can close this popup.
const isOpen = computed({ get: () => state.value !== null, set: () => {} })
</script>

<template>
  <BaseDialog v-model:open="isOpen" persistent aria-labelledby="progress-title">
    <div v-if="state" class="grid justify-items-center gap-1" role="status">
      <span
        v-if="state.phase === 'working'"
        class="relative mb-3 grid size-16 place-items-center text-link"
      >
        <span
          class="absolute inset-0 animate-spin rounded-full border-4 border-primary/20 border-t-primary motion-reduce:animate-[spin_2s_linear_infinite]"
        />
        <AppIcon name="wallet" class="size-6.5!" />
      </span>
      <span
        v-else
        class="mb-3 grid size-16 place-items-center rounded-full bg-primary text-white motion-safe:animate-rise"
      >
        <AppIcon name="check" class="size-8.5! stroke-3" />
      </span>
      <h2 id="progress-title" class="text-lg font-bold">{{ state.title }}</h2>
      <p v-if="state.phase === 'working'" class="text-muted">Just a moment…</p>
    </div>
  </BaseDialog>
</template>
