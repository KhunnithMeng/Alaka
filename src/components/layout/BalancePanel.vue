<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import IconButton from '@/components/ui/IconButton.vue'
import { savingsRate } from '@/utils/finance'
import { formatMoney, formatMoneyCompact } from '@/utils/money'

const {
  balanceCents,
  incomeCents,
  expenseCents,
  compact = false,
} = defineProps<{
  balanceCents: number
  incomeCents: number
  expenseCents: number
  compact?: boolean
}>()
defineEmits<{ edit: [] }>()

const balanceColor = computed(() =>
  balanceCents < 0 ? 'text-sidebar-negative' : 'text-sidebar-positive',
)
const balance = computed(() => formatMoney(balanceCents))
/** Riel can be in the billions, which only fit the narrow sidebar when smaller */
const balanceSize = computed(() => (balance.value.length > 13 ? 'sm:text-lg' : 'sm:text-2xl'))
const note = computed(() => {
  const rate = savingsRate(incomeCents, expenseCents)
  if (expenseCents > incomeCents) return 'Spending is higher than income'
  return rate === null ? '' : `${Math.round(rate * 100)}% of income left`
})
</script>

<template>
  <button
    v-if="compact"
    type="button"
    class="grid w-full justify-items-center gap-1 rounded-card border border-white/13 bg-white/7 px-0.5 py-2.5 hover:bg-white/13"
    aria-label="Edit total balance"
    :title="`Total balance ${balance}`"
    @click="$emit('edit')"
  >
    <AppIcon name="wallet" />
    <b class="text-[13px]" :class="balanceColor">{{ formatMoneyCompact(balanceCents) }}</b>
  </button>

  <section
    v-else
    class="rounded-card border border-white/13 bg-white/7 p-4 sm:p-3.5"
    aria-label="Total balance"
  >
    <div class="flex items-center justify-between">
      <p class="max-sm:text-[13px]">Total balance</p>
      <IconButton
        class="-my-2 -mr-2 text-sidebar-text"
        icon="edit"
        label="Edit total balance"
        @click="$emit('edit')"
      />
    </div>
    <p
      class="text-[28px] leading-snug font-bold sm:leading-normal"
      :class="[balanceColor, balanceSize]"
    >
      {{ balance }}
    </p>
    <dl
      class="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-1 border-t border-white/13 pt-2.5 sm:grid-cols-1"
    >
      <div class="sm:flex sm:flex-wrap sm:justify-between sm:gap-x-2">
        <dt class="text-sidebar-text max-sm:text-[13px]">Income</dt>
        <dd class="font-semibold text-sidebar-positive max-sm:text-[17px]">
          {{ formatMoney(incomeCents) }}
        </dd>
      </div>
      <div class="sm:flex sm:flex-wrap sm:justify-between sm:gap-x-2">
        <dt class="text-sidebar-text max-sm:text-[13px]">Expenses</dt>
        <dd class="font-semibold text-sidebar-negative max-sm:text-[17px]">
          {{ formatMoney(expenseCents) }}
        </dd>
      </div>
    </dl>
    <p v-if="note" class="mt-2.5 border-t border-white/13 pt-2.5 text-xs">{{ note }}</p>
  </section>
</template>
