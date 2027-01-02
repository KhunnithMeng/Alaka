<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import IconButton from '@/components/ui/IconButton.vue'
import { savingsRate } from '@/utils/finance'
import { formatMoney, formatMoneyCompact } from '@/utils/money'

const {
  startingCents,
  incomeCents,
  expenseCents,
  compact = false,
} = defineProps<{
  /** Money from before the first record */
  startingCents: number
  incomeCents: number
  expenseCents: number
  compact?: boolean
}>()
defineEmits<{ edit: [] }>()

const balanceCents = computed(() => startingCents + incomeCents - expenseCents)
const balanceColor = computed(() =>
  balanceCents.value < 0 ? 'text-sidebar-negative' : 'text-sidebar-positive',
)
const note = computed(() => {
  const rate = savingsRate(incomeCents, expenseCents)
  if (expenseCents > incomeCents) return 'Spending is higher than income'
  return rate === null ? 'No income yet' : `${Math.round(rate * 100)}% of income left`
})
</script>

<template>
  <button
    v-if="compact"
    type="button"
    class="grid w-full justify-items-center gap-1 rounded-card border border-white/13 bg-white/7 px-0.5 py-2.5 hover:bg-white/13"
    aria-label="Edit total balance"
    :title="`Total balance ${formatMoney(balanceCents)}`"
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
    <p class="text-[28px] leading-snug font-bold sm:text-2xl sm:leading-normal" :class="balanceColor">
      {{ formatMoney(balanceCents) }}
    </p>
    <dl class="my-2.5 grid grid-cols-2 gap-x-4 gap-y-1 border-y border-white/13 py-2.5 sm:grid-cols-1">
      <div class="max-sm:col-span-full sm:flex sm:flex-wrap sm:justify-between sm:gap-x-2">
        <dt class="max-sm:text-[13px] max-sm:text-sidebar-text">Starting balance</dt>
        <dd class="font-semibold max-sm:text-[17px]">{{ formatMoney(startingCents) }}</dd>
      </div>
      <div class="sm:flex sm:flex-wrap sm:justify-between sm:gap-x-2">
        <dt class="max-sm:text-[13px] max-sm:text-sidebar-text">Income</dt>
        <dd class="font-semibold text-sidebar-positive max-sm:text-[17px]">
          {{ formatMoney(incomeCents) }}
        </dd>
      </div>
      <div class="sm:flex sm:flex-wrap sm:justify-between sm:gap-x-2">
        <dt class="max-sm:text-[13px] max-sm:text-sidebar-text">Expenses</dt>
        <dd class="font-semibold text-sidebar-negative max-sm:text-[17px]">
          {{ formatMoney(expenseCents) }}
        </dd>
      </div>
    </dl>
    <p class="text-xs">{{ note }}</p>
  </section>
</template>
