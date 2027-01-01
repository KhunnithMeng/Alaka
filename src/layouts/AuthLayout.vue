<script setup lang="ts">
import { RouterView } from 'vue-router'
import AuthHero from '@/components/auth/AuthHero.vue'
</script>

<template>
  <div
    class="grid min-h-dvh grid-rows-[auto_1fr] md:grid-cols-[1.1fr_minmax(0,1fr)] md:grid-rows-none"
  >
    <AuthHero />
    <main class="grid place-items-center bg-surface p-6">
      <RouterView />
    </main>
  </div>
</template>
