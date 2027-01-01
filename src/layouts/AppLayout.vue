<script setup lang="ts">
import { ref } from 'vue'
import { RouterView } from 'vue-router'
import AppSidebar from '@/components/layout/AppSidebar.vue'
import TopBar from '@/components/layout/TopBar.vue'
import { useFinanceStore } from '@/stores/finance'

const isSidebarCollapsed = ref(false)

// The sidebar balance is on every page, so the layout loads the data.
useFinanceStore().load()
</script>

<template>
  <div
    class="min-h-dvh sm:grid sm:grid-cols-[84px_minmax(0,1fr)]"
    :class="!isSidebarCollapsed && 'lg:grid-cols-[240px_minmax(0,1fr)]'"
  >
    <AppSidebar :collapsed="isSidebarCollapsed" />
    <div class="min-w-0">
      <TopBar v-model:collapsed="isSidebarCollapsed" />
      <main class="grid grid-cols-[minmax(0,1fr)] content-start gap-6 p-4 sm:p-6 lg:p-8">
        <!-- Keyed by route, so Expenses and Income do not share filters or sorting -->
        <RouterView v-slot="{ Component, route }">
          <component :is="Component" :key="route.name" />
        </RouterView>
      </main>
    </div>
  </div>
</template>
