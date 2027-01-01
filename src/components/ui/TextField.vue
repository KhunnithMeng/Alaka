<script setup lang="ts">
import FormField from './FormField.vue'

// Attributes such as type, placeholder and autocomplete go to the input.
defineOptions({ inheritAttrs: false })
defineProps<{ label: string; error?: string }>()
defineSlots<{ suffix?(): unknown }>()

const model = defineModel<string>({ required: true })
</script>

<template>
  <FormField v-slot="{ control }" :label="label" :error="error">
    <div class="relative">
      <input
        v-model="model"
        v-bind="{ ...$attrs, ...control }"
        class="field-control placeholder:text-muted"
        :class="$slots.suffix && 'pr-16'"
      />
      <div v-if="$slots.suffix" class="absolute inset-y-0 right-2.5 flex items-center">
        <slot name="suffix" />
      </div>
    </div>
  </FormField>
</template>
