<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import FinanceDataGate from '@/components/FinanceDataGate.vue'
import CashFlowPanel from '@/components/dashboard/CashFlowPanel.vue'
import MonthSummary from '@/components/dashboard/MonthSummary.vue'
import RecentPanel from '@/components/dashboard/RecentPanel.vue'
import SpendingPanel from '@/components/dashboard/SpendingPanel.vue'
import TopTenPanel from '@/components/dashboard/TopTenPanel.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import MonthPicker from '@/components/ui/MonthPicker.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import { useToday } from '@/composables/useToday'
import { useFinanceStore } from '@/stores/finance'
import { formatMonth, monthOf } from '@/utils/date'

const route = useRoute()
const router = useRouter()
const finance = useFinanceStore()
const today = useToday()

const currentMonth = computed(() => monthOf(today.value))
const firstMonth = computed(() => {
  const first = finance.transactions.reduce(
    (min, item) => (item.date < min ? item.date : min),
    today.value,
  )
  return `${first.slice(0, 4)}-01`
})

// The month lives in the URL (?month=2026-12). Anything invalid or in the future means this month.
const month = computed({
  get: () => {
    const value = route.query.month
    const isValid = typeof value === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(value)
    return isValid && value < currentMonth.value ? value : currentMonth.value
  },
  set: (value) => {
    router.replace({ query: value === currentMonth.value ? {} : { month: value } })
  },
})
</script>

<template>
  <PageHeader
    title="Dashboard"
    :description="`Here’s your financial overview for ${formatMonth(`${month}-01`)}.`"
  >
    <template #actions>
      <MonthPicker v-model="month" label="Month" :min="firstMonth" :max="currentMonth" />
      <BaseButton :to="{ name: 'income', query: { add: null } }" aria-label="Add income">
        <AppIcon name="plus" />
        Income
      </BaseButton>
      <BaseButton
        variant="primary"
        :to="{ name: 'expenses', query: { add: null } }"
        aria-label="Add expense"
      >
        <AppIcon name="plus" />
        Expense
      </BaseButton>
    </template>
  </PageHeader>

  <FinanceDataGate icon="home">
    <div class="grid gap-6">
      <MonthSummary
        :month="month"
        :income="finance.transactionsByKind.income"
        :expenses="finance.transactionsByKind.expense"
      />
      <div class="grid gap-4 xl:grid-cols-2">
        <CashFlowPanel
          :month="month"
          :income="finance.transactionsByKind.income"
          :expenses="finance.transactionsByKind.expense"
        />
        <SpendingPanel
          :month="month"
          :expenses="finance.transactionsByKind.expense"
          :categories-by-id="finance.categoriesById"
        />
      </div>
      <div class="grid gap-4 xl:grid-cols-2">
        <TopTenPanel
          :month="month"
          :transactions-by-kind="finance.transactionsByKind"
          :categories-by-id="finance.categoriesById"
        />
        <RecentPanel
          :month="month"
          :transactions="finance.transactions"
          :categories-by-id="finance.categoriesById"
        />
      </div>
    </div>

    <template #skeleton>
      <div class="h-30 rounded-card bg-surface" />
    </template>
  </FinanceDataGate>
</template>
