<script setup lang="ts">
import FormActions from '@/components/ui/FormActions.vue'
import FormAlert from '@/components/ui/FormAlert.vue'
import MoneyField from '@/components/ui/MoneyField.vue'
import { useForm } from '@/composables/useForm'
import { saveStartingBalance, useSettings } from '@/composables/useSettings'
import { useToast } from '@/composables/useToast'
import { currencies } from '@/config/currencies'
import { centsToInput, parseSignedMoney } from '@/utils/money'
import { required } from '@/utils/validators'

const props = defineProps<{
  /** Income minus expenses of all records */
  recordsCents: number
}>()
const emit = defineEmits<{ cancel: []; saved: [] }>()

const settings = useSettings()
const { showToast } = useToast()

const savedTotal = centsToInput(settings.startingBalanceCents + props.recordsCents)

/**
 * People type the money they have now. What the records do not explain is saved as the starting
 * balance, so the total still follows every later change to a record. A total that was not edited
 * stays exact, also in riel.
 */
function toStartingCents(total: string) {
  if (total === savedTotal) return settings.startingBalanceCents
  const cents = parseSignedMoney(total)
  return cents === null ? null : cents - props.recordsCents
}

const { values, errors, submit, isSubmitting, submitError } = useForm({
  initial: { total: savedTotal },
  rules: {
    total: [
      required('Enter an amount.'),
      (value) =>
        toStartingCents(value) === null ? currencies[settings.currency].balanceError : undefined,
    ],
  },
  async onSubmit({ total }) {
    await saveStartingBalance(toStartingCents(total)!)
    emit('saved')
    showToast('Total balance updated')
  },
})
</script>

<template>
  <form novalidate class="flex flex-1 flex-col gap-4" @submit.prevent="submit">
    <FormAlert :message="submitError" />
    <MoneyField
      v-model="values.total"
      label="Money you have now"
      name="total"
      required
      autofocus
      allow-negative
      :error="errors.total"
    />
    <FormActions submit-label="Save balance" :loading="isSubmitting" @cancel="$emit('cancel')" />
  </form>
</template>
