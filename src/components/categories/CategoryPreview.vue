<script setup lang="ts">
import AppIcon from '@/components/ui/AppIcon.vue'
import { categoryIcon } from '@/components/ui/icons'

defineProps<{ name: string; description: string; icon: string; hue: number }>()
</script>

<template>
  <div
    class="flex min-h-20 items-center gap-3 rounded-card bg-[hsl(var(--hue)_45%_88%)] p-4 text-[hsl(var(--hue)_60%_20%)] dark:bg-[hsl(var(--hue)_35%_22%)] dark:text-[hsl(var(--hue)_70%_80%)]"
    :style="{ '--hue': hue }"
  >
    <span
      class="grid size-12 shrink-0 place-items-center rounded-xl bg-[hsl(var(--hue)_55%_38%)] text-white"
    >
      <AppIcon :name="categoryIcon(icon)" />
    </span>
    <div class="min-w-0 wrap-anywhere">
      <p class="text-lg leading-snug font-bold">{{ name || 'Category name' }}</p>
      <p class="text-xs">{{ description || 'Preview' }}</p>
    </div>
  </div>
</template>
