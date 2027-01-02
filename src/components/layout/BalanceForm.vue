<script setup lang="ts">
import { computed } from 'vue'
import FormActions from '@/components/ui/FormActions.vue'
import FormAlert from '@/components/ui/FormAlert.vue'
import MoneyField from '@/components/ui/MoneyField.vue'
import { useForm } from '@/composables/useForm'
import { saveStartingBalance, useSettings } from '@/composables/useSettings'
import { useToast } from '@/composables/useToast'
import { currencies } from '@/config/currencies'
import { centsToInput, formatMoney, parseSignedMoney } from '@/utils/money'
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
 * People know what they have now, not what they had before their first record. So they type the
 * total, and this finds the rest. A total that was not edited stays exact, also in riel.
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

const startingCents = computed(() => toStartingCents(values.total))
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
    <dl class="grid gap-1 rounded-lg bg-canvas px-3.5 py-3 text-[13px]">
      <div class="flex flex-wrap justify-between gap-x-2">
        <dt class="text-muted">Income minus expenses</dt>
        <dd>{{ formatMoney(recordsCents) }}</dd>
      </div>
      <div class="flex flex-wrap justify-between gap-x-2">
        <dt class="text-muted">Starting balance</dt>
        <dd class="font-semibold">
          {{ startingCents === null ? '–' : formatMoney(startingCents) }}
        </dd>
      </div>
    </dl>
    <p class="text-[13px] text-muted">
      The starting balance is the money from before your first record. It does not count as income.
    </p>
    <FormActions submit-label="Save balance" :loading="isSubmitting" @cancel="$emit('cancel')" />
  </form>
</template>
