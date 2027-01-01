<script setup lang="ts">
import { computed } from 'vue'
import FormDrawer from '@/components/ui/FormDrawer.vue'
import { useProgress } from '@/composables/useProgress'
import { transactionKinds } from '@/config/transactionKinds'
import { useFinanceStore } from '@/stores/finance'
import type { Kind, Transaction, TransactionInput } from '@/types'
import TransactionForm from './TransactionForm.vue'

const props = defineProps<{ kind: Kind; transaction?: Transaction }>()
const open = defineModel<boolean>('open', { required: true })

const finance = useFinanceStore()
const { runWithProgress } = useProgress()

const config = computed(() => transactionKinds[props.kind])
const noun = computed(() => config.value.noun.toLowerCase())
const isEditing = computed(() => props.transaction !== undefined)

async function save(input: TransactionInput) {
  const id = props.transaction?.id
  if (id === undefined) {
    await runWithProgress(
      { working: `Adding ${noun.value}`, done: `${config.value.noun} added` },
      () => finance.addTransaction(input),
    )
  } else {
    await runWithProgress({ working: 'Saving changes', done: 'Changes saved' }, () =>
      finance.updateTransaction(id, input),
    )
  }
  open.value = false
}
</script>

<template>
  <FormDrawer
    v-model:open="open"
    :icon="config.icon"
    :title="`${isEditing ? 'Edit' : 'Add'} ${noun}`"
    :description="
      isEditing ? `Update the details of this ${noun} record.` : config.addDescription
    "
  >
    <TransactionForm
      :kind="kind"
      :categories="finance.categoriesByKind[kind]"
      :transaction="transaction"
      :submit-label="isEditing ? 'Save changes' : `Save ${noun}`"
      :save="save"
      @cancel="open = false"
    />
  </FormDrawer>
</template>
