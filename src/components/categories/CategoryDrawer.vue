<script setup lang="ts">
import FormDrawer from '@/components/ui/FormDrawer.vue'
import { useProgress } from '@/composables/useProgress'
import { transactionKinds } from '@/config/transactionKinds'
import { useFinanceStore } from '@/stores/finance'
import type { Category, CategoryInput, Kind } from '@/types'
import CategoryForm from './CategoryForm.vue'

const props = defineProps<{ kind: Kind; category?: Category }>()
const emit = defineEmits<{ added: [] }>()
const open = defineModel<boolean>('open', { required: true })

const finance = useFinanceStore()
const { runWithProgress } = useProgress()

async function save(input: CategoryInput) {
  const id = props.category?.id
  if (id === undefined) {
    await runWithProgress({ working: 'Adding category', done: 'Category added' }, () =>
      finance.addCategory(input),
    )
    emit('added')
  } else {
    await runWithProgress({ working: 'Saving changes', done: 'Changes saved' }, () =>
      finance.updateCategory(id, input),
    )
  }
  open.value = false
}
</script>

<template>
  <FormDrawer
    v-model:open="open"
    icon="tag"
    :title="category ? 'Edit category' : 'Add category'"
    :description="`Used for ${transactionKinds[kind].noun.toLowerCase()} records.`"
  >
    <CategoryForm
      :kind="kind"
      :categories="finance.categoriesByKind[kind]"
      :category="category"
      :save="save"
      @cancel="open = false"
    />
  </FormDrawer>
</template>
