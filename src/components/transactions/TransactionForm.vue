<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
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
import { centsToInput, formatMoney, parseMoney } from '@/utils/money'
import { required } from '@/utils/validators'

const props = defineProps<{
  kind: Kind
  categories: readonly Category[]
  /** The record to edit. Leave out to add a new one. */
  transaction?: Transaction
  /** "Expense" or "Income" */
  noun: string
  submitLabel: string
  /** Rejects when saving fails, which keeps the form and its values on screen. */
  save: (input: TransactionInput) => Promise<void>
}>()
defineEmits<{ close: [] }>()

const settings = useSettings()
const today = useToday()
const categoryOptions = computed(() => [
  { value: '', label: 'Select a category' },
  ...props.categories.map(({ id, name }) => ({ value: id, label: name })),
])

const form = useTemplateRef('form')
const savedMessage = ref('')
const hasSaved = ref(false)

const savedAmount = computed(() =>
  props.transaction ? centsToInput(props.transaction.amountCents) : '',
)

/** An amount that was not edited stays exact, even when it is shown rounded to riel. */
const toCents = (amount: string) =>
  props.transaction && amount === savedAmount.value
    ? props.transaction.amountCents
    : parseMoney(amount)

const { values, errors, submit, reset, isSubmitting, submitError } = useForm({
  initial: {
    amount: savedAmount.value,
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
  async onSubmit({ amount, date, categoryId, remark }) {
    const isNew = !props.transaction
    const amountCents = toCents(amount)!
    await props.save({ kind: props.kind, amountCents, date, categoryId, remark: remark.trim() })
    hasSaved.value = true
    if (isNew) {
      savedMessage.value = `${props.noun} added: ${formatMoney(amountCents)}`
      reset()
      // The next record is often from the same day
      values.date = date
    } else {
      savedMessage.value = 'Changes saved'
    }
  },
})

async function handleSubmit(event: Event) {
  savedMessage.value = ''
  await submit(event)
  if (Object.keys(errors.value).length > 0) return
  // Fields and buttons are turned off while saving, which drops the focus
  await nextTick()
  const next = savedMessage.value && !props.transaction ? '[name="amount"]' : '[type="submit"]'
  form.value?.querySelector<HTMLElement>(next)?.focus()
}
</script>

<template>
  <form ref="form" novalidate class="flex flex-1 flex-col gap-4" @submit.prevent="handleSubmit">
    <FormAlert :message="submitError" />
    <fieldset class="grid min-w-0 gap-4" :disabled="isSubmitting">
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
    </fieldset>
    <p role="status" class="mt-auto flex items-center gap-2 font-semibold text-income empty:hidden">
      <template v-if="savedMessage"><AppIcon name="check" />{{ savedMessage }}</template>
    </p>
    <FormActions
      :class="savedMessage && 'mt-0!'"
      :submit-label="submitLabel"
      :cancel-label="hasSaved ? 'Close' : 'Cancel'"
      :loading="isSubmitting"
      @cancel="$emit('close')"
    />
  </form>
</template>
