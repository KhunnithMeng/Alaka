<script setup lang="ts">
import PasswordField from '@/components/ui/PasswordField.vue'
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

/** The email is what someone signs in with, so a new one needs the password. */
const isNewEmail = (text: string) => text.trim().toLowerCase() !== props.user.email

const { values, errors, submit, isSubmitting, submitError } = useForm({
  initial: {
    name: props.user.name,
    email: props.user.email,
    phone: props.user.phone ?? '',
    currentPassword: '',
  },
  rules: {
    name: [required('Enter your name.')],
    email: [required('Enter your email.'), email()],
    phone: [phone()],
    currentPassword: [
      (value, form) => (isNewEmail(form.email) && !value ? 'Enter your current password.' : undefined),
    ],
  },
  async onSubmit({ currentPassword, ...input }) {
    await auth.updateProfile(isNewEmail(input.email) ? { ...input, currentPassword } : input)
    // Saving tidies the values, for example by removing spaces
    if (auth.user) {
      values.name = auth.user.name
      values.email = auth.user.email
      values.phone = auth.user.phone ?? ''
      values.currentPassword = ''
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
    <div v-if="isNewEmail(values.email)" class="grid gap-1">
      <PasswordField
        v-model="values.currentPassword"
        label="Current password"
        name="current-password"
        autocomplete="current-password"
        required
        :error="errors.currentPassword"
      />
      <p class="text-[13px] text-muted">Needed to change your email.</p>
    </div>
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
