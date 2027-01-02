import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { forgetBalance, loadSettings, resetSettings } from '@/composables/useSettings'
import { authService } from '@/services'
import type { PasswordChange, ProfileInput, SignInPayload, SignUpPayload, User } from '@/types'
import { useFinanceStore } from './finance'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const isAuthenticated = computed(() => user.value !== null)
  let restoring: Promise<void> | undefined

  /** Restores a saved session. Runs once, and again only after the server could not be reached. */
  function restore() {
    restoring ??= authService
      .getCurrentUser()
      .then((saved) => {
        user.value = saved
        // Not awaited, because this device has a copy. If this fails, that copy stays.
        if (saved) loadSettings().catch(() => undefined)
        else forgetBalance()
      })
      .catch(() => void (restoring = undefined)) // Treated as signed out for now
    return restoring
  }

  /** Waits for the settings, so amounts and dates are right from the start. */
  async function enter(signedIn: User) {
    await loadSettings().catch(resetSettings)
    user.value = signedIn
  }

  async function signIn(payload: SignInPayload) {
    await enter(await authService.signIn(payload))
  }

  async function signUp(payload: SignUpPayload) {
    await enter(await authService.signUp(payload))
  }

  /** Forgets the user and their records on this device. */
  function clear() {
    user.value = null
    useFinanceStore().clear()
    forgetBalance()
  }

  async function signOut() {
    await authService.signOut()
    clear()
  }

  async function updateProfile(input: ProfileInput) {
    user.value = await authService.updateProfile(input)
  }

  async function updatePhoto(photo: Blob | null) {
    user.value = await authService.updatePhoto(photo)
  }

  const changePassword = (change: PasswordChange) => authService.changePassword(change)

  async function deleteAccount(currentPassword: string) {
    await authService.deleteAccount(currentPassword)
    clear()
  }

  return {
    user,
    isAuthenticated,
    restore,
    signIn,
    signUp,
    signOut,
    clear,
    updateProfile,
    updatePhoto,
    changePassword,
    deleteAccount,
  }
})
