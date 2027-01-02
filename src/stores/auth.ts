import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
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
      .then((saved) => void (user.value = saved))
      .catch(() => void (restoring = undefined)) // Treated as signed out for now
    return restoring
  }

  async function signIn(payload: SignInPayload) {
    user.value = await authService.signIn(payload)
  }

  async function signUp(payload: SignUpPayload) {
    user.value = await authService.signUp(payload)
  }

  /** Forgets the user and their records on this device. */
  function clear() {
    user.value = null
    useFinanceStore().clear()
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
