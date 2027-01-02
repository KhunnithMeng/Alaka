<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute } from 'vue-router'
import BrandLogo from '@/components/ui/BrandLogo.vue'
import FormDrawer from '@/components/ui/FormDrawer.vue'
import IconButton from '@/components/ui/IconButton.vue'
import { useSettings } from '@/composables/useSettings'
import { accountNav, primaryNav, type NavCount } from '@/config/navigation'
import { useFinanceStore } from '@/stores/finance'
import BalanceForm from './BalanceForm.vue'
import BalancePanel from './BalancePanel.vue'
import SidebarLink from './SidebarLink.vue'

// Full above 1024px unless collapsed, compact down to 681px, and a top menu on phones.
defineProps<{ collapsed: boolean }>()

const route = useRoute()
const finance = useFinanceStore()
const { categories, transactionsByKind, status, incomeCents, expenseCents } = storeToRefs(finance)

const settings = useSettings()
const recordsCents = computed(() => incomeCents.value - expenseCents.value)
const totals = computed(() => ({
  balanceCents: settings.startingBalanceCents + recordsCents.value,
  incomeCents: incomeCents.value,
  expenseCents: expenseCents.value,
}))
const isBalanceOpen = ref(false)

const isMenuOpen = ref(false)
watch(
  () => route.fullPath,
  () => (isMenuOpen.value = false),
)

const counts = computed<Partial<Record<NavCount, number>>>(() =>
  status.value === 'ready'
    ? {
        expenses: transactionsByKind.value.expense.length,
        income: transactionsByKind.value.income.length,
        categories: categories.value.length,
      }
    : {},
)
</script>

<template>
  <aside
    class="z-20 flex flex-wrap items-center gap-2 bg-sidebar px-2 py-4 text-white max-sm:relative sm:sticky sm:top-0 sm:h-dvh sm:flex-col sm:flex-nowrap sm:items-stretch sm:overflow-y-auto lg:px-4 lg:py-6"
  >
    <BrandLogo
      class="sm:mb-6 sm:max-lg:justify-center"
      :class="collapsed && 'lg:justify-center'"
      :name-class="collapsed ? 'sm:sr-only' : 'sm:max-lg:sr-only'"
    />
    <IconButton
      class="ml-auto sm:hidden"
      icon="menu"
      label="Menu"
      aria-controls="sidebar-menu"
      :aria-expanded="isMenuOpen"
      @click="isMenuOpen = !isMenuOpen"
    />

    <div
      id="sidebar-menu"
      class="w-full flex-1 flex-col gap-4 sm:flex"
      :class="isMenuOpen ? 'flex' : 'max-sm:hidden'"
    >
      <nav aria-label="Main" class="grid grid-cols-2 gap-1.5 sm:grid-cols-1 sm:gap-1">
        <SidebarLink
          v-for="item in primaryNav"
          :key="item.to"
          :item="item"
          :collapsed="collapsed"
          :count="item.count && counts[item.count]"
        />
        <hr class="col-span-full mx-1 my-0.5 border-white/20 sm:my-2" />
        <SidebarLink v-for="item in accountNav" :key="item.to" :item="item" :collapsed="collapsed" />
      </nav>

      <div class="mt-auto max-sm:mx-auto max-sm:w-full max-sm:max-w-110" aria-live="polite">
        <template v-if="status === 'ready'">
          <BalancePanel
            v-bind="totals"
            :class="collapsed ? 'sm:hidden' : 'sm:max-lg:hidden'"
            @edit="isBalanceOpen = true"
          />
          <BalancePanel
            v-bind="totals"
            compact
            :class="collapsed ? 'max-sm:hidden' : 'max-sm:hidden lg:hidden'"
            @edit="isBalanceOpen = true"
          />
        </template>
        <div v-else-if="status === 'error'" class="text-center text-xs">
          <p>Balance unavailable</p>
          <button type="button" class="p-1 font-semibold underline" @click="finance.load()">
            Try again
          </button>
        </div>
        <div v-else class="h-16 animate-pulse rounded-card bg-white/7 motion-reduce:animate-none">
          <span class="sr-only">Loading balance</span>
        </div>
      </div>
    </div>

    <FormDrawer
      v-model:open="isBalanceOpen"
      centered
      icon="wallet"
      title="Total balance"
      description="New records change it from here."
    >
      <BalanceForm
        :records-cents="recordsCents"
        @cancel="isBalanceOpen = false"
        @saved="isBalanceOpen = false"
      />
    </FormDrawer>
  </aside>
</template>
