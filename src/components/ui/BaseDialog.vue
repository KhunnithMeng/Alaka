<script setup lang="ts">
import { onBeforeUnmount, useTemplateRef, watchEffect } from 'vue'

// Uses the native modal dialog, which traps focus, blocks the page and restores focus on close.
const { variant = 'popup', persistent = false } = defineProps<{
  /** 'drawer' slides in from the right, 'popup' is centered */
  variant?: 'drawer' | 'popup'
  /** Ignore Escape */
  persistent?: boolean
}>()

const open = defineModel<boolean>('open', { required: true })
const dialog = useTemplateRef('dialog')

const variants = {
  drawer: 'ml-auto h-dvh max-h-none w-full max-w-105 motion-safe:animate-slide-in',
  popup:
    'm-auto w-[calc(100%-2rem)] max-w-90 rounded-[20px] border border-line px-6 pt-8 pb-6 text-center motion-safe:animate-rise',
}

watchEffect(
  () => {
    if (!dialog.value || dialog.value.open === open.value) return
    if (open.value) dialog.value.showModal()
    else dialog.value.close()
  },
  { flush: 'post' },
)
onBeforeUnmount(() => dialog.value?.close())

function preventEscape(event: Event) {
  if (persistent) event.preventDefault()
}
</script>

<template>
  <dialog
    ref="dialog"
    class="bg-surface text-ink shadow-popover backdrop:bg-[#10251f]/50"
    :class="variants[variant]"
    @keydown.esc="preventEscape"
    @cancel="preventEscape"
    @close="open = false"
  >
    <slot v-if="open" />
  </dialog>
</template>
