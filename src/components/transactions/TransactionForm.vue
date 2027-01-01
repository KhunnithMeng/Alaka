<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import DatePicker from '@/components/ui/DatePicker.vue'
import FormAlert from '@/components/ui/FormAlert.vue'
import MoneyField from '@/components/ui/MoneyField.vue'
import SelectField from '@/components/ui/SelectField.vue'
import TextAreaField from '@/components/ui/TextAreaField.vue'
import { useForm } from '@/composables/useForm'
import { useToday } from '@/composables/useToday'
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

const today = useToday()
const categoryOptions = computed(() => [
  { value: '', label: 'Select a category' },
  ...props.categories.map(({ id, name }) => ({ value: id, label: name })),
])

const { values, errors, submit, isSubmitting, submitError } = useForm({
  initial: {
    amount: props.transaction ? centsToInput(props.transaction.amountCents) : '',
    date: props.transaction?.date ?? today.value,
    categoryId: props.transaction?.categoryId ?? '',
    remark: props.transaction?.remark ?? '',
  },
  rules: {
    amount: [
      required('Enter an amount.'),
      (value) => (parseMoney(value) ? undefined : 'Enter an amount above zero, such as 12.50.'),
    ],
    date: [required('Choose a date.')],
    categoryId: [required('Choose a category.')],
  },
  onSubmit: ({ amount, date, categoryId, remark }) =>
    props.save({
      kind: props.kind,
      amountCents: parseMoney(amount)!,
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
      label="Amount (USD)"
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
    <div class="mt-auto grid grid-cols-2 gap-2 border-t border-line pt-4">
      <BaseButton :disabled="isSubmitting" @click="$emit('cancel')">Cancel</BaseButton>
      <BaseButton type="submit" variant="primary" :loading="isSubmitting">
        {{ submitLabel }}
      </BaseButton>
    </div>
  </form>
</template>
