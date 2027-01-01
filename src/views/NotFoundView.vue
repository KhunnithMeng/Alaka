<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <main class="grid min-h-dvh place-content-center justify-items-center gap-2 p-6 text-center">
    <h1 class="text-[28px] font-bold">Page not found</h1>
    <p class="text-muted">This page does not exist or has moved.</p>
    <RouterLink :to="{ name: 'dashboard' }" class="mt-2 py-1 font-semibold text-link underline"
      >Go to Dashboard</RouterLink
    >
  </main>
</template>
