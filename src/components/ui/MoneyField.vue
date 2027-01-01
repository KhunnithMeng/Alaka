<script setup lang="ts">
import FormField from './FormField.vue'

defineOptions({ inheritAttrs: false })
defineProps<{ label: string; error?: string; required?: boolean }>()

/** The text as typed. Convert it with parseMoney. */
const model = defineModel<string>({ required: true })
</script>

<template>
  <FormField v-slot="{ control }" :label="label" :error="error" :required="required">
    <div
      class="flex items-center gap-2 rounded-lg border px-3.5 py-1 text-[22px] text-muted focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/15"
      :class="error ? 'border-expense' : 'border-line'"
    >
      <span aria-hidden="true">$</span>
      <input
        v-model="model"
        v-bind="{ ...$attrs, ...control }"
        :required="required"
        inputmode="decimal"
        autocomplete="off"
        placeholder="0.00"
        class="w-full min-w-0 py-1 text-[26px] font-semibold text-ink outline-none placeholder:text-muted"
      />
    </div>
  </FormField>
</template>
