<script setup lang="ts">
import { ref, useTemplateRef, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import AppIcon from '@/components/ui/AppIcon.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import { useDismissable } from '@/composables/useDismissable'
import { useExport } from '@/composables/useExport'
import { useToast } from '@/composables/useToast'
import { ServiceError } from '@/services'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const { showToast } = useToast()
const { openExport } = useExport()

const root = useTemplateRef('root')
const trigger = useTemplateRef('trigger')
const isOpen = ref(false)

useDismissable(root, isOpen, () => trigger.value?.focus())
watch(
  () => route.fullPath,
  () => (isOpen.value = false),
)

const itemClass = 'rounded-lg px-2.5 py-2 text-left font-medium hover:bg-canvas'

function exportRecords() {
  isOpen.value = false
  // The menu item is hidden now, so focus returns to this button when the window closes
  trigger.value?.focus()
  openExport()
}

// Placeholder until support is built.
function openHelp() {
  isOpen.value = false
  showToast('Help and support is coming soon')
}

async function signOut() {
  try {
    await auth.signOut()
    await router.push({ name: 'login' })
  } catch (error) {
    showToast(
      error instanceof ServiceError ? error.message : 'Could not sign out. Please try again.',
    )
  }
}
</script>

<template>
  <div v-if="auth.user" ref="root" class="relative">
    <button
      ref="trigger"
      type="button"
      class="flex items-center gap-2.5 rounded-lg"
      aria-controls="profile-menu"
      :aria-expanded="isOpen"
      @click="isOpen = !isOpen"
    >
      <span class="text-right leading-tight">
        <b class="block max-w-48 truncate">{{ auth.user.name }}</b>
        <small class="block text-xs text-muted">Personal account</small>
      </span>
      <UserAvatar :name="auth.user.name" :src="auth.user.avatarUrl" />
      <AppIcon name="chevronDown" class="size-3.5!" />
    </button>

    <div
      v-show="isOpen"
      id="profile-menu"
      class="absolute top-full right-0 mt-2 grid w-60 rounded-card border border-line bg-surface p-2 shadow-popover"
    >
      <div class="mb-1 border-b border-line px-2.5 pt-2 pb-3 wrap-anywhere">
        <b>{{ auth.user.name }}</b>
        <small class="block text-xs text-muted">{{ auth.user.email }}</small>
      </div>
      <RouterLink :to="{ name: 'profile' }" :class="itemClass">My profile</RouterLink>
      <RouterLink :to="{ name: 'settings' }" :class="itemClass">Settings</RouterLink>
      <button type="button" :class="itemClass" @click="exportRecords">Export data (CSV)</button>
      <button type="button" :class="itemClass" @click="openHelp">Help and support</button>
      <div class="mt-1 grid border-t border-line pt-1">
        <button type="button" :class="itemClass" class="text-expense" @click="signOut">
          Sign out
        </button>
      </div>
    </div>
  </div>
</template>
