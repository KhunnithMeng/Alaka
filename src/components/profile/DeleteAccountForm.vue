<script setup lang="ts">
import { useRouter } from 'vue-router'
import FormActions from '@/components/ui/FormActions.vue'
import FormAlert from '@/components/ui/FormAlert.vue'
import PasswordField from '@/components/ui/PasswordField.vue'
import { useForm } from '@/composables/useForm'
import { useToast } from '@/composables/useToast'
import { useAuthStore } from '@/stores/auth'
import { required } from '@/utils/validators'

defineEmits<{ cancel: [] }>()

const auth = useAuthStore()
const router = useRouter()
const { showToast } = useToast()

const { values, errors, submit, isSubmitting, submitError } = useForm({
  initial: { currentPassword: '' },
  rules: { currentPassword: [required('Enter your current password.')] },
  async onSubmit({ currentPassword }) {
    await auth.deleteAccount(currentPassword)
    await router.replace({ name: 'login' })
    showToast('Account deleted')
  },
})
</script>

<template>
  <form novalidate class="flex flex-1 flex-col gap-4" @submit.prevent="submit">
    <FormAlert :message="submitError" />
    <p>This removes your account and all records. It cannot be undone.</p>
    <PasswordField
      v-model="values.currentPassword"
      label="Current password"
      name="current-password"
      autocomplete="current-password"
      required
      autofocus
      :error="errors.currentPassword"
    />
    <FormActions
      danger
      submit-label="Delete account"
      :loading="isSubmitting"
      @cancel="$emit('cancel')"
    />
  </form>
</template>
