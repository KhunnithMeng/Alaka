<script setup lang="ts">
import { computed, ref } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import DatePicker from '@/components/ui/DatePicker.vue'
import FilterChip from '@/components/ui/FilterChip.vue'
import SelectField from '@/components/ui/SelectField.vue'
import TextField from '@/components/ui/TextField.vue'
import { useSettings } from '@/composables/useSettings'
import { useToday } from '@/composables/useToday'
import { currencies } from '@/config/currencies'
import type { Category } from '@/types'
import { emptyFilters, type TransactionFilters } from '@/utils/transactions'

const { categories } = defineProps<{ categories: readonly Category[] }>()
const filters = defineModel<TransactionFilters>({ required: true })

const settings = useSettings()
const today = useToday()
const showMore = ref(false)

const categoryOptions = computed(() => [
  { value: '', label: 'All categories' },
  ...categories.map(({ id, name }) => ({ value: id, label: name })),
])
const hasFilters = computed(() => Object.values(filters.value).some((value) => value !== ''))

// Dates and category already show in their fields, so only these two need chips.
const chips = computed(() =>
  (
    [
      { key: 'remark', label: 'Remark' },
      { key: 'amount', label: 'Amount' },
    ] as const
  ).filter(({ key }) => filters.value[key] !== ''),
)

function update(change: Partial<TransactionFilters>) {
  filters.value = { ...filters.value, ...change }
}
</script>

<template>
  <section aria-label="Filters" class="grid gap-3 rounded-card bg-surface p-4 shadow-card">
    <div
      class="grid items-end gap-3 sm:grid-cols-3 lg:grid-cols-[repeat(3,minmax(0,1fr))_auto_auto]"
    >
      <DatePicker
        pill
        label="From date"
        :max="filters.to || today"
        :model-value="filters.from"
        @update:model-value="update({ from: $event })"
      />
      <DatePicker
        pill
        label="To date"
        :min="filters.from || undefined"
        :max="today"
        :model-value="filters.to"
        @update:model-value="update({ to: $event })"
      />
      <SelectField
        pill
        label="Category"
        :options="categoryOptions"
        :model-value="filters.categoryId"
        @update:model-value="update({ categoryId: $event })"
      />
      <BaseButton
        pill
        aria-controls="more-filters"
        :aria-expanded="showMore"
        @click="showMore = !showMore"
      >
        <AppIcon name="sliders" />
        More filters
      </BaseButton>
      <BaseButton pill :disabled="!hasFilters" @click="filters = emptyFilters()">
        <AppIcon name="close" />
        Clear
      </BaseButton>
    </div>

    <div
      v-show="showMore"
      id="more-filters"
      class="grid gap-3 border-t border-line pt-3 sm:grid-cols-[2fr_1fr]"
    >
      <TextField
        label="Remark"
        type="search"
        placeholder="Search remarks"
        :model-value="filters.remark"
        @update:model-value="update({ remark: $event })"
      />
      <TextField
        label="Amount (exact)"
        inputmode="decimal"
        :placeholder="currencies[settings.currency].placeholder"
        :model-value="filters.amount"
        @update:model-value="update({ amount: $event })"
      />
    </div>

    <div v-if="chips.length" class="flex flex-wrap gap-2">
      <FilterChip
        v-for="{ key, label } in chips"
        :key="key"
        :label="label"
        :value="filters[key]"
        @remove="update({ [key]: '' })"
      />
    </div>
  </section>
</template>
