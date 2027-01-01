<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import { RouterView } from 'vue-router'
import ExportDialog from '@/components/export/ExportDialog.vue'
import AppSidebar from '@/components/layout/AppSidebar.vue'
import TopBar from '@/components/layout/TopBar.vue'
import { useFinanceStore } from '@/stores/finance'

const isSidebarCollapsed = ref(false)
const main = useTemplateRef('main')

// The sidebar balance is on every page, so the layout loads the data.
useFinanceStore().load()
</script>

<template>
  <div
    class="min-h-dvh print:block! print:min-h-0 sm:grid sm:grid-cols-[84px_minmax(0,1fr)]"
    :class="!isSidebarCollapsed && 'lg:grid-cols-[240px_minmax(0,1fr)]'"
  >
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:fixed! focus:top-3 focus:left-3 focus:z-30 focus:rounded-lg focus:bg-surface focus:px-4! focus:py-2.5! focus:font-semibold focus:text-link focus:shadow-popover"
      @click.prevent="main?.focus()"
      >Skip to content</a
    >
    <AppSidebar class="print:hidden!" :collapsed="isSidebarCollapsed" />
    <div class="min-w-0">
      <TopBar class="print:hidden!" v-model:collapsed="isSidebarCollapsed" />
      <main
        id="main"
        ref="main"
        tabindex="-1"
        class="grid grid-cols-[minmax(0,1fr)] content-start gap-6 p-4 outline-none print:p-0! sm:p-6 lg:p-8"
      >
        <!-- Keyed by route, so Expenses and Income do not share filters or sorting -->
        <RouterView v-slot="{ Component, route }">
          <component :is="Component" :key="route.name" />
        </RouterView>
      </main>
    </div>
    <ExportDialog />
  </div>
</template>
