<script setup lang="ts">
import AppIcon from '@/components/ui/AppIcon.vue'
import { categoryIcon } from '@/components/ui/icons'
import type { Category } from '@/types'

defineProps<{ category: Category }>()
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 rounded-full bg-[hsl(var(--hue)_50%_85%)] py-1 pr-3 pl-2 text-xs font-semibold whitespace-nowrap text-[hsl(var(--hue)_65%_23%)] dark:bg-[hsl(var(--hue)_35%_22%)] dark:text-[hsl(var(--hue)_70%_80%)]"
    :style="{ '--hue': category.hue }"
  >
    <AppIcon :name="categoryIcon(category.icon)" class="size-3.5!" />
    {{ category.name }}
  </span>
</template>
