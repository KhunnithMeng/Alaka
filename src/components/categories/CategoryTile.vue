<script setup lang="ts">
import AppIcon from '@/components/ui/AppIcon.vue'
import { categoryIcon } from '@/components/ui/icons'

defineProps<{ icon: string; hue: number }>()
</script>

<template>
  <span
    class="grid size-[42px] shrink-0 place-items-center rounded-xl bg-[hsl(var(--hue)_50%_84%)] text-[hsl(var(--hue)_60%_25%)] dark:bg-[hsl(var(--hue)_35%_22%)] dark:text-[hsl(var(--hue)_70%_80%)]"
    :style="{ '--hue': hue }"
  >
    <AppIcon :name="categoryIcon(icon)" />
  </span>
</template>
