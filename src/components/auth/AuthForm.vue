<script setup lang="ts">
import BaseButton from '@/components/ui/BaseButton.vue'
import FormAlert from '@/components/ui/FormAlert.vue'
import { useToast } from '@/composables/useToast'

// The frame shared by Sign in and Sign up: heading, error, submit, Google and footer link.
defineProps<{
  title: string
  description: string
  submitLabel: string
  submittingLabel: string
  isSubmitting: boolean
  error: string
}>()
defineEmits<{ submit: [event: Event] }>()
defineSlots<{ default(): unknown; footer(): unknown }>()

const { showToast } = useToast()
</script>

<template>
  <!-- novalidate: messages are shown in the page instead of browser bubbles -->
  <form novalidate class="grid w-full max-w-[360px] gap-4" @submit.prevent="$emit('submit', $event)">
    <header>
      <h1 class="text-[28px] font-bold">{{ title }}</h1>
      <p class="text-muted">{{ description }}</p>
    </header>

    <FormAlert :message="error" />
    <slot />

    <BaseButton type="submit" variant="primary" :loading="isSubmitting">
      {{ isSubmitting ? submittingLabel : submitLabel }}
    </BaseButton>

    <div
      class="flex items-center gap-3 text-muted before:flex-1 before:border-t before:border-line after:flex-1 after:border-t after:border-line"
    >
      or
    </div>
    <BaseButton @click="showToast('Google sign-in is coming soon')">Continue with Google</BaseButton>

    <p class="text-center text-muted"><slot name="footer" /></p>
  </form>
</template>
