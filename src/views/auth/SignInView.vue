<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import AuthForm from '@/components/auth/AuthForm.vue'
import CheckboxField from '@/components/ui/CheckboxField.vue'
import PasswordField from '@/components/ui/PasswordField.vue'
import TextField from '@/components/ui/TextField.vue'
import { useForm } from '@/composables/useForm'
import { redirectTarget } from '@/router/redirect'
import { useAuthStore } from '@/stores/auth'
import { email, required } from '@/utils/validators'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const showResetHelp = ref(false)

const { values, errors, submit, isSubmitting, submitError } = useForm({
  initial: { email: '', password: '', remember: false },
  rules: {
    email: [required('Enter your email.'), email()],
    password: [required('Enter your password.')],
  },
  async onSubmit(payload) {
    await auth.signIn(payload)
    await router.replace(redirectTarget(route.query.redirect))
  },
})
</script>

<template>
  <AuthForm
    title="Welcome back"
    description="Sign in to continue to Alaka."
    submit-label="Sign in"
    submitting-label="Signing in…"
    :is-submitting="isSubmitting"
    :error="submitError"
    @submit="submit"
  >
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
    <PasswordField
      v-model="values.password"
      label="Password"
      name="password"
      autocomplete="current-password"
      placeholder="Enter your password"
      required
      :error="errors.password"
    />
    <div class="flex flex-wrap items-center justify-between gap-2">
      <CheckboxField v-model="values.remember" name="remember">Remember me</CheckboxField>
      <button
        type="button"
        class="min-h-6 font-semibold text-link underline"
        aria-controls="reset-help"
        :aria-expanded="showResetHelp"
        @click="showResetHelp = !showResetHelp"
      >
        Forgot password?
      </button>
    </div>
    <div v-show="showResetHelp" id="reset-help" class="rounded-lg bg-canvas px-3 py-2.5">
      <p>On the computer that runs Alaka, open the alaka-backend folder in Ubuntu and run:</p>
      <code class="mt-1 block text-sm wrap-anywhere select-all"
        >./vendor/bin/sail artisan alaka:reset-password</code
      >
    </div>

    <template #footer>
      New to Alaka?
      <RouterLink
        :to="{ name: 'signup', query: route.query }"
        class="font-semibold text-link underline"
        >Create an account</RouterLink
      >
    </template>
  </AuthForm>
</template>
