<script setup lang="ts">
import BaseButton from '@/components/ui/BaseButton.vue'
import FormAlert from '@/components/ui/FormAlert.vue'

// A card with one form. The fields go in the slot.
defineProps<{ title: string; submitLabel: string; loading: boolean; error: string }>()
defineEmits<{ submit: [event: Event] }>()
</script>

<template>
  <form
    novalidate
    class="grid content-start gap-4 rounded-card border border-line bg-surface p-6 shadow-card"
    :aria-label="title"
    @submit.prevent="$emit('submit', $event)"
  >
    <h2 class="text-lg font-bold">{{ title }}</h2>
    <FormAlert :message="error" />
    <slot />
    <BaseButton type="submit" variant="primary" :loading="loading">{{ submitLabel }}</BaseButton>
  </form>
</template>
