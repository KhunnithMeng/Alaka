<script setup lang="ts">
import AppIcon from './AppIcon.vue'

defineProps<{ label: string; value: string }>()
defineEmits<{ remove: [] }>()
</script>

<template>
  <button
    type="button"
    class="inline-flex max-w-full items-center gap-1.5 rounded-full bg-primary/13 px-3 py-1.5 text-xs font-semibold text-link"
    :aria-label="`Remove ${label} filter`"
    @click="$emit('remove')"
  >
    <span class="truncate">{{ label }}: {{ value }}</span>
    <AppIcon name="close" class="size-3!" />
  </button>
</template>
