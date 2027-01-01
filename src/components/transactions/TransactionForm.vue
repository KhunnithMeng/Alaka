<script setup lang="ts">
import { computed } from 'vue'
import DatePicker from '@/components/ui/DatePicker.vue'
import FormActions from '@/components/ui/FormActions.vue'
import FormAlert from '@/components/ui/FormAlert.vue'
import MoneyField from '@/components/ui/MoneyField.vue'
import SelectField from '@/components/ui/SelectField.vue'
import TextAreaField from '@/components/ui/TextAreaField.vue'
import { useForm } from '@/composables/useForm'
import { useSettings } from '@/composables/useSettings'
import { useToday } from '@/composables/useToday'
import { currencies } from '@/config/currencies'
import type { Category, Kind, Transaction, TransactionInput } from '@/types'
import { centsToInput, parseMoney } from '@/utils/money'
import { required } from '@/utils/validators'

const props = defineProps<{
  kind: Kind
  categories: readonly Category[]
  /** The record to edit. Leave out to add a new one. */
  transaction?: Transaction
  submitLabel: string
  /** Rejects when saving fails, which keeps the form and its values on screen. */
  save: (input: TransactionInput) => Promise<void>
}>()
defineEmits<{ cancel: [] }>()

const settings = useSettings()
const today = useToday()
const categoryOptions = computed(() => [
  { value: '', label: 'Select a category' },
  ...props.categories.map(({ id, name }) => ({ value: id, label: name })),
])

const savedAmount = props.transaction ? centsToInput(props.transaction.amountCents) : ''

/** An amount that was not edited stays exact, even when it is shown rounded to riel. */
const toCents = (amount: string) =>
  props.transaction && amount === savedAmount ? props.transaction.amountCents : parseMoney(amount)

const { values, errors, submit, isSubmitting, submitError } = useForm({
  initial: {
    amount: savedAmount,
    date: props.transaction?.date ?? today.value,
    categoryId: props.transaction?.categoryId ?? '',
    remark: props.transaction?.remark ?? '',
  },
  rules: {
    amount: [
      required('Enter an amount.'),
      (value) => (toCents(value) ? undefined : currencies[settings.currency].amountError),
    ],
    date: [required('Choose a date.')],
    categoryId: [required('Choose a category.')],
  },
  onSubmit: ({ amount, date, categoryId, remark }) =>
    props.save({
      kind: props.kind,
      amountCents: toCents(amount)!,
      date,
      categoryId,
      remark: remark.trim(),
    }),
})
</script>

<template>
  <form novalidate class="flex flex-1 flex-col gap-4" @submit.prevent="submit">
    <FormAlert :message="submitError" />
    <MoneyField
      v-model="values.amount"
      :label="`Amount (${settings.currency})`"
      name="amount"
      required
      autofocus
      :error="errors.amount"
    />
    <DatePicker v-model="values.date" label="Date" required :max="today" :error="errors.date" />
    <SelectField
      v-model="values.categoryId"
      label="Category"
      required
      :options="categoryOptions"
      :error="errors.categoryId"
    />
    <TextAreaField
      v-model="values.remark"
      label="Remark"
      name="remark"
      rows="3"
      maxlength="200"
      placeholder="Add a note (optional)"
    />
    <FormActions :submit-label="submitLabel" :loading="isSubmitting" @cancel="$emit('cancel')" />
  </form>
</template>
