<script setup lang="ts">
import BaseButton from './BaseButton.vue'

// Cancel and save buttons, kept at the bottom of a side panel form.
defineProps<{
  submitLabel: string
  cancelLabel?: string
  loading?: boolean
  /** Turns off only the submit button */
  disabled?: boolean
  danger?: boolean
}>()
defineEmits<{ cancel: [] }>()
</script>

<template>
  <div class="mt-auto grid grid-cols-2 gap-2 border-t border-line pt-4 *:px-2!">
    <BaseButton :disabled="loading" @click="$emit('cancel')">{{
      cancelLabel ?? 'Cancel'
    }}</BaseButton>
    <BaseButton
      type="submit"
      :variant="danger ? 'danger' : 'primary'"
      :loading="loading"
      :disabled="disabled"
    >
      {{ submitLabel }}
    </BaseButton>
  </div>
</template>
