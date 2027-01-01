<script setup lang="ts">
import { computed } from 'vue'
import FormDrawer from '@/components/ui/FormDrawer.vue'
import { useToast } from '@/composables/useToast'
import { transactionKinds } from '@/config/transactionKinds'
import { useFinanceStore } from '@/stores/finance'
import type { Kind, Transaction, TransactionInput } from '@/types'
import TransactionForm from './TransactionForm.vue'

const props = defineProps<{ kind: Kind; transaction?: Transaction }>()
const open = defineModel<boolean>('open', { required: true })
/** True while a record is being saved */
const saving = defineModel<boolean>('saving', { required: true })

const finance = useFinanceStore()
const { showToast } = useToast()

const config = computed(() => transactionKinds[props.kind])
const noun = computed(() => config.value.noun.toLowerCase())
const isEditing = computed(() => props.transaction !== undefined)

/** The panel stays open, so several records can be entered in a row. */
async function save(input: TransactionInput) {
  const id = props.transaction?.id
  saving.value = true
  try {
    await (id === undefined ? finance.addTransaction(input) : finance.updateTransaction(id, input))
  } catch (error) {
    // The form shows the error, unless it was closed in the meantime
    if (!open.value) showToast(`Could not save the ${noun.value}. Please try again.`)
    throw error
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <FormDrawer
    v-model:open="open"
    :icon="config.icon"
    :title="`${isEditing ? 'Edit' : 'Add'} ${noun}`"
    :description="isEditing ? `Update the details of this ${noun} record.` : config.addDescription"
  >
    <TransactionForm
      :kind="kind"
      :categories="finance.categoriesByKind[kind]"
      :transaction="transaction"
      :noun="config.noun"
      :submit-label="isEditing ? 'Save changes' : `Save ${noun}`"
      :save="save"
      @close="open = false"
    />
  </FormDrawer>
</template>
