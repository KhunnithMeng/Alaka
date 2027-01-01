<script setup lang="ts">
import { computed } from 'vue'
import FormActions from '@/components/ui/FormActions.vue'
import FormAlert from '@/components/ui/FormAlert.vue'
import SelectField from '@/components/ui/SelectField.vue'
import { useForm } from '@/composables/useForm'
import type { Category } from '@/types'

const props = defineProps<{
  /** Other categories of the same kind */
  targets: readonly Category[]
  hasRecords: boolean
  /** Rejects when deleting fails, which keeps the form on screen. */
  remove: (moveRecordsToId?: string) => Promise<void>
}>()
defineEmits<{ cancel: [] }>()

const options = computed(() => [
  { value: '', label: 'Select a category' },
  ...props.targets.map(({ id, name }) => ({ value: id, label: name })),
])

const { values, errors, submit, isSubmitting, submitError } = useForm({
  initial: { targetId: '' },
  rules: {
    targetId: [
      (value) => (props.hasRecords && !value ? 'Choose where to move the records.' : undefined),
    ],
  },
  onSubmit: ({ targetId }) => props.remove(targetId || undefined),
})
</script>

<template>
  <form novalidate class="flex flex-1 flex-col gap-4" @submit.prevent="submit">
    <FormAlert :message="submitError" />
    <SelectField
      v-if="hasRecords"
      v-model="values.targetId"
      label="Move records to"
      required
      :options="options"
      :error="errors.targetId"
    />
    <p class="text-muted">The category cannot be restored after it is deleted.</p>
    <FormActions
      danger
      submit-label="Delete category"
      :loading="isSubmitting"
      @cancel="$emit('cancel')"
    />
  </form>
</template>
