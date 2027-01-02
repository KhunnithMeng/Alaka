<script setup lang="ts">
import PasswordField from '@/components/ui/PasswordField.vue'
import { useForm } from '@/composables/useForm'
import { useToast } from '@/composables/useToast'
import { useAuthStore } from '@/stores/auth'
import { maxBytes, minLength, required } from '@/utils/validators'
import ProfileFormCard from './ProfileFormCard.vue'

const auth = useAuthStore()
const { showToast } = useToast()

const { values, errors, submit, reset, isSubmitting, submitError } = useForm({
  initial: { currentPassword: '', newPassword: '', confirmPassword: '' },
  rules: {
    currentPassword: [required('Enter your current password.')],
    newPassword: [required('Choose a new password.'), minLength(8), maxBytes(72)],
    confirmPassword: [
      required('Repeat your new password.'),
      (value, form) => (value === form.newPassword ? undefined : 'Passwords do not match.'),
    ],
  },
  async onSubmit({ currentPassword, newPassword }) {
    await auth.changePassword({ currentPassword, newPassword })
    reset()
    showToast('Password updated. Other devices are signed out.', 4000)
  },
})
</script>

<template>
  <ProfileFormCard
    title="Password"
    submit-label="Update password"
    :loading="isSubmitting"
    :error="submitError"
    @submit="submit"
  >
    <PasswordField
      v-model="values.currentPassword"
      label="Current password"
      name="current-password"
      autocomplete="current-password"
      required
      :error="errors.currentPassword"
    />
    <PasswordField
      v-model="values.newPassword"
      label="New password"
      name="new-password"
      autocomplete="new-password"
      placeholder="At least 8 characters"
      required
      :error="errors.newPassword"
    />
    <PasswordField
      v-model="values.confirmPassword"
      label="Confirm new password"
      name="confirm-password"
      autocomplete="new-password"
      required
      :error="errors.confirmPassword"
    />
  </ProfileFormCard>
</template>
