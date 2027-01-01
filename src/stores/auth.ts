import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { authService } from '@/services'
import type { SignInPayload, SignUpPayload, User } from '@/types'
import { useFinanceStore } from './finance'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const isAuthenticated = computed(() => user.value !== null)
  let restoring: Promise<void> | undefined

  /** Restores a saved session. Runs once, however many times it is called. */
  function restore() {
    restoring ??= authService
      .getCurrentUser()
      .then((saved) => void (user.value = saved))
      .catch(() => undefined) // Treated as signed out
    return restoring
  }

  async function signIn(payload: SignInPayload) {
    user.value = await authService.signIn(payload)
  }

  async function signUp(payload: SignUpPayload) {
    user.value = await authService.signUp(payload)
  }

  async function signOut() {
    await authService.signOut()
    user.value = null
    useFinanceStore().clear()
  }

  return { user, isAuthenticated, restore, signIn, signUp, signOut }
})
