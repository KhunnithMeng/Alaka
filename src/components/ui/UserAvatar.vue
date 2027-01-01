<script setup lang="ts">
import { initials } from '@/utils/text'

defineProps<{ name: string; src?: string }>()
</script>

<template>
  <img v-if="src" :src="src" alt="" class="size-10 shrink-0 rounded-full object-cover" />
  <span
    v-else
    class="grid size-10 shrink-0 place-items-center rounded-full bg-primary font-semibold text-white"
    aria-hidden="true"
    >{{ initials(name) }}</span
  >
</template>
