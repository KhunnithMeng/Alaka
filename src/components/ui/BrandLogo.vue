<script setup lang="ts">
import logoUrl from '@/assets/logo.png'

/** Classes for the name, so a compact sidebar can hide it visually. */
defineProps<{ nameClass?: string }>()
</script>

<template>
  <div class="flex items-center gap-2.5 text-white">
    <img :src="logoUrl" alt="" width="42" height="42" class="size-[42px] shrink-0 rounded-[11px]" />
    <p class="text-xl leading-tight font-bold whitespace-nowrap" :class="nameClass">
      Alaka
      <span class="block text-[9.8px] font-medium text-sidebar-caption"
        >Personal Finance Management</span
      >
    </p>
  </div>
</template>
