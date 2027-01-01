<script setup lang="ts">
defineProps<{ title: string; description?: string }>()
defineSlots<{ actions?(): unknown }>()
</script>

<template>
  <header class="flex flex-wrap items-center justify-between gap-4">
    <div>
      <h1 class="text-[28px] font-bold tracking-tight">{{ title }}</h1>
      <p v-if="description" class="text-muted">{{ description }}</p>
    </div>
    <div v-if="$slots.actions" class="flex flex-wrap items-center gap-2 print:hidden">
      <slot name="actions" />
    </div>
  </header>
</template>
