<script setup lang="ts">
import { initials } from '@/utils/text'

const { size = 'md' } = defineProps<{ name: string; src?: string; size?: 'md' | 'lg' }>()

const sizes = { md: 'size-10', lg: 'size-20 text-[26px]' }
</script>

<template>
  <img
    v-if="src"
    :src="src"
    alt=""
    class="shrink-0 rounded-full object-cover"
    :class="sizes[size]"
  />
  <span
    v-else
    class="grid shrink-0 place-items-center rounded-full bg-primary font-semibold text-white"
    :class="sizes[size]"
    aria-hidden="true"
    >{{ initials(name) }}</span
  >
</template>
