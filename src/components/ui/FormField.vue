<script setup lang="ts">
import { computed, useId } from 'vue'

// Label, required mark and error for any control. Bind the slot's `control` to the control.
const props = defineProps<{ label: string; error?: string; required?: boolean }>()

const id = useId()
const control = computed(() => ({
  id,
  'aria-invalid': props.error ? (true as const) : undefined,
  'aria-describedby': props.error ? `${id}-error` : undefined,
}))
</script>

<template>
  <div class="grid min-w-0 content-start gap-1">
    <label :for="id" class="text-xs font-semibold">
      {{ label }} <span v-if="required" class="text-muted" aria-hidden="true">*</span>
    </label>
    <slot :control="control" />
    <p v-if="error" :id="`${id}-error`" class="text-xs text-expense">{{ error }}</p>
  </div>
</template>
