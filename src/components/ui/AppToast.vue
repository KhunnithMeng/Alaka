<script setup lang="ts">
import { useToast } from '@/composables/useToast'

const { message } = useToast()
</script>

<template>
  <div role="status" class="pointer-events-none fixed inset-x-4 bottom-6 z-50 flex justify-center">
    <Transition
      enter-active-class="transition-opacity duration-200"
      leave-active-class="transition-opacity duration-200"
      enter-from-class="opacity-0"
      leave-to-class="opacity-0"
    >
      <p v-if="message" class="rounded-full bg-sidebar px-4.5 py-2.5 font-semibold text-white">
        {{ message }}
      </p>
    </Transition>
  </div>
</template>
