<script setup lang="ts">
import { computed } from 'vue'
import { useConfirm } from '@/composables/useConfirm'
import AppIcon from './AppIcon.vue'
import BaseButton from './BaseButton.vue'
import BaseDialog from './BaseDialog.vue'

const { request, answer } = useConfirm()

const isOpen = computed({
  get: () => request.value !== null,
  set: (open) => {
    if (!open && request.value) answer(false)
  },
})
</script>

<template>
  <BaseDialog
    v-model:open="isOpen"
    role="alertdialog"
    aria-labelledby="confirm-title"
    aria-describedby="confirm-message"
  >
    <div v-if="request" class="grid justify-items-center gap-2.5">
      <span class="grid size-16 place-items-center rounded-full bg-expense/14 text-expense">
        <AppIcon name="trash" class="size-7!" />
      </span>
      <h2 id="confirm-title" class="text-lg font-bold">{{ request.title }}</h2>
      <p id="confirm-message" class="text-muted">{{ request.message }}</p>

      <div
        v-if="request.detail"
        class="flex w-full items-center justify-between gap-3 rounded-card bg-canvas px-3.5 py-3 text-left"
      >
        <span class="min-w-0 wrap-anywhere">
          <b class="line-clamp-3">{{ request.detail.title }}</b>
          <small class="block text-xs text-muted">{{ request.detail.description }}</small>
        </span>
        <strong :class="request.detail.tone === 'income' ? 'text-income' : 'text-expense'">
          {{ request.detail.value }}
        </strong>
      </div>

      <div class="mt-2 grid w-full grid-cols-2 gap-2">
        <BaseButton autofocus @click="answer(false)">Cancel</BaseButton>
        <BaseButton variant="danger" @click="answer(true)">
          {{ request.confirmLabel ?? 'Delete' }}
        </BaseButton>
      </div>
    </div>
  </BaseDialog>
</template>
