<script setup lang="ts">
import BaseSelect from './BaseSelect.vue'
import FormField from './FormField.vue'

defineProps<{
  label: string
  options: readonly { value: string; label: string }[]
  error?: string
  required?: boolean
  pill?: boolean
}>()

const model = defineModel<string>({ required: true })
</script>

<template>
  <FormField v-slot="{ control }" :label="label" :error="error" :required="required">
    <BaseSelect
      v-model="model"
      v-bind="control"
      :options="options"
      :required="required"
      class="field-control"
      :class="pill && 'rounded-full px-4'"
    />
  </FormField>
</template>
