<script setup lang="ts">
import { useRouter } from 'vue-router'
import BaseButton from '@/components/ui/BaseButton.vue'
import { useConfirm } from '@/composables/useConfirm'
import { useProgress } from '@/composables/useProgress'
import { useToast } from '@/composables/useToast'
import { ServiceError } from '@/services'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const { confirm } = useConfirm()
const { runWithProgress } = useProgress()
const { showToast } = useToast()

async function deleteAccount() {
  const confirmed = await confirm({
    title: 'Delete your account?',
    message: 'This removes your account and all records. It cannot be undone.',
    confirmLabel: 'Delete account',
  })
  if (!confirmed) return

  try {
    await runWithProgress({ working: 'Deleting account', done: 'Account deleted' }, async () => {
      await auth.deleteAccount()
      await router.replace({ name: 'login' })
    })
  } catch (error) {
    showToast(
      error instanceof ServiceError
        ? error.message
        : 'Could not delete your account. Please try again.',
    )
  }
}
</script>

<template>
  <section
    class="flex flex-wrap items-center justify-between gap-4 rounded-card border border-expense/35 bg-surface p-6 shadow-card"
  >
    <div>
      <h2 class="text-lg font-bold">Delete account</h2>
      <p class="text-muted">Permanently removes your account and all records.</p>
    </div>
    <BaseButton variant="danger-outline" @click="deleteAccount">Delete account</BaseButton>
  </section>
</template>
