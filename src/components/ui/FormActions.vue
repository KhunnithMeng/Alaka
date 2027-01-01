<script setup lang="ts">
import BaseButton from './BaseButton.vue'

// Cancel and save buttons, kept at the bottom of a side panel form.
defineProps<{ submitLabel: string; loading: boolean; danger?: boolean }>()
defineEmits<{ cancel: [] }>()
</script>

<template>
  <div class="mt-auto grid grid-cols-2 gap-2 border-t border-line pt-4">
    <BaseButton :disabled="loading" @click="$emit('cancel')">Cancel</BaseButton>
    <BaseButton type="submit" :variant="danger ? 'danger' : 'primary'" :loading="loading">
      {{ submitLabel }}
    </BaseButton>
  </div>
</template>
