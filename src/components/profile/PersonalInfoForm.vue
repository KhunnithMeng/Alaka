<script setup lang="ts">
import TextField from '@/components/ui/TextField.vue'
import { useForm } from '@/composables/useForm'
import { useToast } from '@/composables/useToast'
import { useAuthStore } from '@/stores/auth'
import type { User } from '@/types'
import { email, phone, required } from '@/utils/validators'
import ProfileFormCard from './ProfileFormCard.vue'

const props = defineProps<{ user: User }>()

const auth = useAuthStore()
const { showToast } = useToast()

const { values, errors, submit, isSubmitting, submitError } = useForm({
  initial: {
    name: props.user.name,
    email: props.user.email,
    phone: props.user.phone ?? '',
  },
  rules: {
    name: [required('Enter your name.')],
    email: [required('Enter your email.'), email()],
    phone: [phone()],
  },
  async onSubmit(input) {
    await auth.updateProfile(input)
    // Saving tidies the values, for example by removing spaces
    if (auth.user) {
      values.name = auth.user.name
      values.email = auth.user.email
      values.phone = auth.user.phone ?? ''
    }
    showToast('Changes saved')
  },
})
</script>

<template>
  <ProfileFormCard
    title="Personal information"
    submit-label="Save changes"
    :loading="isSubmitting"
    :error="submitError"
    @submit="submit"
  >
    <TextField
      v-model="values.name"
      label="Full name"
      name="name"
      autocomplete="name"
      maxlength="80"
      required
      :error="errors.name"
    />
    <TextField
      v-model="values.email"
      label="Email"
      type="email"
      name="email"
      autocomplete="email"
      required
      :error="errors.email"
    />
    <TextField
      v-model="values.phone"
      label="Phone (optional)"
      type="tel"
      name="phone"
      autocomplete="tel"
      :error="errors.phone"
    />
  </ProfileFormCard>
</template>
