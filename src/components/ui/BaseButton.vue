<script setup lang="ts">
const {
  variant = 'secondary',
  type = 'button',
  loading = false,
  disabled = false,
  pill = false,
} = defineProps<{
  variant?: 'primary' | 'secondary' | 'danger'
  type?: 'button' | 'submit'
  loading?: boolean
  disabled?: boolean
  pill?: boolean
}>()

const variants = {
  primary: 'border-transparent bg-primary text-white',
  secondary: 'border-line bg-surface text-ink',
  danger: 'border-transparent bg-[#c53a3a] text-white',
}
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    :aria-busy="loading || undefined"
    class="inline-flex min-h-10 items-center justify-center gap-2 border px-4 font-semibold hover:brightness-94 disabled:cursor-default disabled:opacity-50"
    :class="[variants[variant], pill ? 'rounded-full' : 'rounded-lg']"
  >
    <slot />
  </button>
</template>
