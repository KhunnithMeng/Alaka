<script setup lang="ts">
import { RouterLink } from 'vue-router'
import AppIcon from '@/components/ui/AppIcon.vue'
import type { NavItem } from '@/config/navigation'

defineProps<{ item: NavItem; collapsed: boolean; count?: number }>()
</script>

<template>
  <!-- RouterLink sets aria-current="page" on the active link -->
  <RouterLink
    :to="{ name: item.to }"
    :title="collapsed ? item.label : undefined"
    class="flex items-center gap-3 rounded-lg px-3 py-[11px] font-medium text-sidebar-text hover:bg-white/8 aria-[current=page]:bg-focus/20 aria-[current=page]:text-white aria-[current=page]:shadow-[inset_3px_0_var(--color-sidebar-positive)] sm:max-lg:flex-col sm:max-lg:gap-1 sm:max-lg:px-1 sm:max-lg:text-center sm:max-lg:text-[11px]"
    :class="collapsed && 'lg:justify-center'"
  >
    <AppIcon :name="item.icon" />
    <span :class="collapsed && 'lg:sr-only'">{{ item.label }}</span>
    <span
      v-if="count !== undefined"
      class="ml-auto rounded-full bg-white/12 px-2 text-xs sm:max-lg:hidden"
      :class="collapsed && 'lg:hidden'"
      >{{ count }}</span
    >
  </RouterLink>
</template>
