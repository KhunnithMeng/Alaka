<script setup lang="ts">
import { computed } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import FormDrawer from '@/components/ui/FormDrawer.vue'
import { useProgress } from '@/composables/useProgress'
import { useFinanceStore } from '@/stores/finance'
import type { Category } from '@/types'
import CategoryDeleteForm from './CategoryDeleteForm.vue'

const props = defineProps<{ category?: Category }>()
const emit = defineEmits<{ deleted: [] }>()
const open = defineModel<boolean>('open', { required: true })

const finance = useFinanceStore()
const { runWithProgress } = useProgress()

const targets = computed(() => {
  const category = props.category
  if (!category) return []
  return finance.categoriesByKind[category.kind].filter((item) => item.id !== category.id)
})
const recordCount = computed(
  () => finance.transactions.filter((item) => item.categoryId === props.category?.id).length,
)
const canDelete = computed(() => targets.value.length > 0)

const title = computed(() => (canDelete.value ? `Delete ${props.category?.name}?` : 'Cannot delete'))
const description = computed(() => {
  if (!canDelete.value) return 'Keep at least one category.'
  if (recordCount.value === 0) return 'No records use this category.'
  return recordCount.value === 1
    ? '1 record uses this category.'
    : `${recordCount.value} records use this category.`
})

async function remove(moveRecordsToId?: string) {
  const id = props.category?.id
  if (id === undefined) return
  await runWithProgress({ working: 'Deleting', done: 'Category deleted' }, () =>
    finance.removeCategory(id, moveRecordsToId),
  )
  open.value = false
  emit('deleted')
}
</script>

<template>
  <FormDrawer v-model:open="open" icon="tag" :title="title" :description="description">
    <CategoryDeleteForm
      v-if="canDelete"
      :targets="targets"
      :has-records="recordCount > 0"
      :remove="remove"
      @cancel="open = false"
    />
    <div v-else class="mt-auto grid border-t border-line pt-4">
      <BaseButton variant="primary" @click="open = false">OK</BaseButton>
    </div>
  </FormDrawer>
</template>
