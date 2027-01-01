<script setup lang="ts">
defineProps<{ title: string }>()
</script>

<template>
  <section class="rounded-card border border-line bg-surface px-6 py-4 shadow-card">
    <h2 class="pt-1 pb-2 text-lg font-bold">{{ title }}</h2>
    <slot />
  </section>
</template>
