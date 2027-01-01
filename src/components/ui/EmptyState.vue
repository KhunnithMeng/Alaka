<script setup lang="ts">
import AppIcon from './AppIcon.vue'
import type { IconName } from './icons'

defineProps<{ icon: IconName; title: string; description?: string }>()
</script>

<template>
  <section
    class="grid justify-items-center gap-2 rounded-card bg-surface px-6 py-16 text-center shadow-card"
  >
    <span class="mb-2 grid size-12 place-items-center rounded-full bg-primary/15 text-link">
      <AppIcon :name="icon" />
    </span>
    <h2 class="text-lg font-bold">{{ title }}</h2>
    <p v-if="description" class="text-muted">{{ description }}</p>
    <slot />
  </section>
</template>
