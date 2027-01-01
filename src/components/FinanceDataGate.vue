<script setup lang="ts">
import BaseButton from '@/components/ui/BaseButton.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import type { IconName } from '@/components/ui/icons'
import { useFinanceStore } from '@/stores/finance'

// Shows the page once the records are loaded, and handles loading and errors until then.
defineProps<{ icon: IconName }>()
defineSlots<{ default(): unknown; skeleton(): unknown }>()

const finance = useFinanceStore()
</script>

<template>
  <slot v-if="finance.status === 'ready'" />

  <EmptyState
    v-else-if="finance.status === 'error'"
    :icon="icon"
    title="Could not load your records"
    description="Check your connection and try again."
  >
    <BaseButton class="mt-2" @click="finance.load()">Try again</BaseButton>
  </EmptyState>

  <div v-else role="status" class="grid gap-6 motion-safe:animate-pulse">
    <span class="sr-only">Loading records</span>
    <slot name="skeleton" />
  </div>
</template>
