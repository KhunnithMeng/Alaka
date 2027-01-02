<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import AuthForm from '@/components/auth/AuthForm.vue'
import CheckboxField from '@/components/ui/CheckboxField.vue'
import TextField from '@/components/ui/TextField.vue'
import { useForm } from '@/composables/useForm'
import { useToast } from '@/composables/useToast'
import { redirectTarget } from '@/router/redirect'
import { useAuthStore } from '@/stores/auth'
import { email, maxBytes, minLength, required } from '@/utils/validators'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const { showToast } = useToast()

const showPasswords = ref(false)
const passwordType = computed(() => (showPasswords.value ? 'text' : 'password'))

const { values, errors, submit, isSubmitting, submitError } = useForm({
  initial: { name: '', email: '', password: '', confirmPassword: '', acceptTerms: false },
  rules: {
    name: [required('Enter your name.')],
    email: [required('Enter your email.'), email()],
    password: [required('Choose a password.'), minLength(8), maxBytes(72)],
    confirmPassword: [
      required('Repeat your password.'),
      (value, form) => (value === form.password ? undefined : 'Passwords do not match.'),
    ],
    acceptTerms: [required('Accept the Terms and Privacy Policy to continue.')],
  },
  async onSubmit({ name, email, password }) {
    await auth.signUp({ name, email, password })
    await router.replace(redirectTarget(route.query.redirect))
  },
})
</script>

<template>
  <AuthForm
    title="Create your account"
    description="Start tracking your money with Alaka."
    submit-label="Create account"
    submitting-label="Creating account…"
    :is-submitting="isSubmitting"
    :error="submitError"
    @submit="submit"
  >
    <TextField
      v-model="values.name"
      label="Full name"
      name="name"
      autocomplete="name"
      placeholder="Your name"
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
      placeholder="you@example.com"
      required
      :error="errors.email"
    />
    <TextField
      v-model="values.password"
      label="Password"
      :type="passwordType"
      name="password"
      autocomplete="new-password"
      placeholder="At least 8 characters"
      required
      :error="errors.password"
    />
    <TextField
      v-model="values.confirmPassword"
      label="Confirm password"
      :type="passwordType"
      name="confirm-password"
      autocomplete="new-password"
      placeholder="Repeat your password"
      required
      :error="errors.confirmPassword"
    />
    <CheckboxField v-model="showPasswords">Show passwords</CheckboxField>
    <CheckboxField v-model="values.acceptTerms" name="terms" required :error="errors.acceptTerms">
      I agree to the
      <button
        type="button"
        class="font-semibold text-link underline"
        @click="showToast('The Terms are coming soon')"
      >
        Terms
      </button>
      and
      <button
        type="button"
        class="font-semibold text-link underline"
        @click="showToast('The Privacy Policy is coming soon')"
      >
        Privacy Policy
      </button>
    </CheckboxField>

    <template #footer>
      Already have an account?
      <RouterLink
        :to="{ name: 'login', query: route.query }"
        class="font-semibold text-link underline"
        >Sign in</RouterLink
      >
    </template>
  </AuthForm>
</template>
