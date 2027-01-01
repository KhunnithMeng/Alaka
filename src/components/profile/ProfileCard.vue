<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import UserAvatar from '@/components/ui/UserAvatar.vue'
import { useToast } from '@/composables/useToast'
import { ServiceError } from '@/services'
import { useAuthStore } from '@/stores/auth'
import type { User } from '@/types'
import { toSquareImage } from '@/utils/image'

// Who is signed in, with their photo.
defineProps<{ user: User }>()

const auth = useAuthStore()
const { showToast } = useToast()
const fileInput = useTemplateRef('fileInput')
const isSaving = ref(false)

async function save(imageUrl: string | null, message: string) {
  try {
    await auth.updatePhoto(imageUrl)
    showToast(message)
  } catch (error) {
    showToast(
      error instanceof ServiceError ? error.message : 'Could not save the photo. Please try again.',
    )
  }
}

async function changePhoto(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  // So choosing the same file again still counts as a change
  input.value = ''
  if (!file) return

  isSaving.value = true
  const imageUrl = await toSquareImage(file).catch(() => null)
  if (imageUrl) await save(imageUrl, 'Photo updated')
  else showToast('Could not open this image. Try a JPG or PNG file.')
  isSaving.value = false
}

async function removePhoto() {
  isSaving.value = true
  await save(null, 'Photo removed')
  isSaving.value = false
}
</script>

<template>
  <section
    class="flex flex-wrap items-center gap-4 rounded-card border border-t-4 border-line border-t-primary bg-surface p-6 shadow-card"
  >
    <UserAvatar :name="user.name" :src="user.avatarUrl" size="lg" />
    <div class="mr-auto min-w-0 wrap-anywhere">
      <h2 class="text-lg font-bold">{{ user.name }}</h2>
      <p class="text-muted">{{ user.email }}</p>
    </div>
    <div class="flex flex-wrap gap-2">
      <BaseButton v-if="user.avatarUrl" :disabled="isSaving" @click="removePhoto">
        Remove photo
      </BaseButton>
      <BaseButton :loading="isSaving" @click="fileInput?.click()">Change photo</BaseButton>
    </div>
    <input
      ref="fileInput"
      type="file"
      accept="image/*"
      class="hidden"
      aria-label="Photo"
      @change="changePhoto"
    />
  </section>
</template>
