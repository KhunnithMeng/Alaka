<script setup lang="ts">
import { computed } from 'vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import BaseDialog from '@/components/ui/BaseDialog.vue'
import IconButton from '@/components/ui/IconButton.vue'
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
  <BaseDialog v-model:open="open" variant="drawer" aria-labelledby="transaction-title">
    <div class="flex min-h-full flex-col gap-4 p-6 sm:p-9">
      <header class="flex items-center gap-3">
        <span
          class="grid size-11 shrink-0 place-items-center rounded-full bg-primary/14 text-link"
        >
          <AppIcon :name="config.icon" />
        </span>
        <div class="mr-auto">
          <h2 id="transaction-title" class="text-lg font-bold">
            {{ isEditing ? 'Edit' : 'Add' }} {{ noun }}
          </h2>
          <p class="text-[13px] text-muted">
            {{ isEditing ? `Update the details of this ${noun} record.` : config.addDescription }}
          </p>
        </div>
        <IconButton class="self-start text-muted" icon="close" label="Close" @click="open = false" />
      </header>

      <TransactionForm
        :kind="kind"
        :categories="finance.categoriesByKind[kind]"
        :transaction="transaction"
        :submit-label="isEditing ? 'Save changes' : `Save ${noun}`"
        :save="save"
        @cancel="open = false"
      />
    </div>
  </BaseDialog>
</template>
