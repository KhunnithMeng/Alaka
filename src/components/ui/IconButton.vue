<script setup lang="ts">
import AppIcon from './AppIcon.vue'
import type { IconName } from './icons'

// The icon inherits its color from the parent. The label is its accessible name.
defineProps<{ icon: IconName; label: string }>()
</script>

<template>
  <button
    type="button"
    class="inline-flex size-10 shrink-0 items-center justify-center rounded-lg enabled:hover:bg-current/10 disabled:opacity-30"
    :aria-label="label"
  >
    <AppIcon :name="icon" />
  </button>
</template>
