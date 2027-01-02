<script setup lang="ts">
import { useSettings } from '@/composables/useSettings'
import { currencies } from '@/config/currencies'
import FormField from './FormField.vue'

defineOptions({ inheritAttrs: false })
defineProps<{ label: string; error?: string; required?: boolean; allowNegative?: boolean }>()

/** The text as typed. Convert it with parseMoney or parseSignedMoney. */
const model = defineModel<string>({ required: true })

// Number keyboards on phones can lack a minus sign, hence the text one for allowNegative
const settings = useSettings()
</script>

<template>
  <FormField v-slot="{ control }" :label="label" :error="error" :required="required">
    <div
      class="flex items-center gap-2 rounded-lg border px-3.5 py-1 text-[22px] text-muted focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/15"
      :class="error ? 'border-expense' : 'border-line'"
    >
      <span aria-hidden="true">{{ currencies[settings.currency].symbol }}</span>
      <input
        v-model="model"
        v-bind="{ ...$attrs, ...control }"
        :required="required"
        :inputmode="allowNegative ? 'text' : 'decimal'"
        autocomplete="off"
        :placeholder="currencies[settings.currency].placeholder"
        class="w-full min-w-0 py-1 text-[26px] font-semibold text-ink outline-none placeholder:text-muted"
      />
    </div>
  </FormField>
</template>
