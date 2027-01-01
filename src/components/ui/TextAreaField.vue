<script setup lang="ts">
import FormField from './FormField.vue'

defineOptions({ inheritAttrs: false })
defineProps<{ label: string; error?: string }>()

const model = defineModel<string>({ required: true })
</script>

<template>
  <FormField v-slot="{ control }" :label="label" :error="error">
    <textarea
      v-model="model"
      v-bind="{ ...$attrs, ...control }"
      class="field-control placeholder:text-muted"
    />
  </FormField>
</template>
