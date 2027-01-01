<script setup lang="ts">
import { useId } from 'vue'
import AppIcon from './AppIcon.vue'
import BaseDialog from './BaseDialog.vue'
import IconButton from './IconButton.vue'
import type { IconName } from './icons'

// A side panel, or a centered window, with a heading. The form goes in the slot and is recreated each time it opens.
defineProps<{ icon: IconName; title: string; description: string; centered?: boolean }>()
const open = defineModel<boolean>('open', { required: true })

const titleId = useId()
</script>

<template>
  <BaseDialog
    v-model:open="open"
    :variant="centered ? 'modal' : 'drawer'"
    :aria-labelledby="titleId"
  >
    <div class="flex min-h-full flex-col gap-4 p-6 sm:p-9">
      <header class="flex items-center gap-3">
        <span class="grid size-11 shrink-0 place-items-center rounded-full bg-primary/14 text-link">
          <AppIcon :name="icon" />
        </span>
        <div class="mr-auto">
          <h2 :id="titleId" class="text-lg font-bold">{{ title }}</h2>
          <p class="text-[13px] text-muted">{{ description }}</p>
        </div>
        <IconButton
          class="self-start text-muted"
          icon="close"
          label="Close"
          @click="open = false"
        />
      </header>
      <slot />
    </div>
  </BaseDialog>
</template>
