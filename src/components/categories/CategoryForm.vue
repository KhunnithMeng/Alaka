<script setup lang="ts">
import FormActions from '@/components/ui/FormActions.vue'
import FormAlert from '@/components/ui/FormAlert.vue'
import TextAreaField from '@/components/ui/TextAreaField.vue'
import TextField from '@/components/ui/TextField.vue'
import { useForm } from '@/composables/useForm'
import type { Category, CategoryInput, Kind } from '@/types'
import { required } from '@/utils/validators'
import CategoryPreview from './CategoryPreview.vue'
import HuePicker from './HuePicker.vue'
import IconPicker from './IconPicker.vue'

const props = defineProps<{
  kind: Kind
  /** Categories of the same kind, to keep names unique */
  categories: readonly Category[]
  /** The category to edit. Leave out to add a new one. */
  category?: Category
  /** Rejects when saving fails, which keeps the form and its values on screen. */
  save: (input: CategoryInput) => Promise<void>
}>()
defineEmits<{ cancel: [] }>()

function isNameTaken(name: string) {
  const key = name.trim().toLowerCase()
  return props.categories.some(
    (item) => item.id !== props.category?.id && item.name.toLowerCase() === key,
  )
}

const { values, errors, submit, isSubmitting, submitError } = useForm({
  initial: {
    name: props.category?.name ?? '',
    description: props.category?.description ?? '',
    icon: props.category?.icon ?? 'tag',
    hue: props.category?.hue ?? 150,
  },
  rules: {
    name: [
      required('Enter a name.'),
      (name) => (isNameTaken(name) ? 'A category with this name already exists.' : undefined),
    ],
  },
  onSubmit: ({ name, description, icon, hue }) =>
    props.save({
      kind: props.kind,
      name: name.trim(),
      description: description.trim(),
      icon,
      hue,
    }),
})
</script>

<template>
  <form novalidate class="flex flex-1 flex-col gap-4" @submit.prevent="submit">
    <FormAlert :message="submitError" />
    <CategoryPreview v-bind="values" />
    <TextField
      v-model="values.name"
      label="Name"
      name="name"
      marked
      required
      autofocus
      autocomplete="off"
      maxlength="24"
      placeholder="e.g. Shopping"
      :error="errors.name"
    />
    <TextAreaField
      v-model="values.description"
      label="Description"
      name="description"
      rows="2"
      maxlength="80"
      placeholder="What belongs in this category? (optional)"
    />
    <IconPicker v-model="values.icon" />
    <HuePicker v-model="values.hue" />
    <FormActions submit-label="Save category" :loading="isSubmitting" @cancel="$emit('cancel')" />
  </form>
</template>
