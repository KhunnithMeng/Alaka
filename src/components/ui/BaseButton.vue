<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from 'vue-router'

const {
  variant = 'secondary',
  type = 'button',
  loading = false,
  disabled = false,
  pill = false,
  to,
} = defineProps<{
  variant?: 'primary' | 'secondary' | 'danger' | 'danger-outline'
  type?: 'button' | 'submit'
  loading?: boolean
  disabled?: boolean
  pill?: boolean
  /** Renders a link that looks like a button */
  to?: RouteLocationRaw
}>()

const variants = {
  primary: 'border-transparent bg-primary text-white',
  secondary: 'border-line bg-surface text-ink',
  danger: 'border-transparent bg-[#c53a3a] text-white',
  'danger-outline': 'border-expense bg-surface text-expense',
}
</script>

<template>
  <component
    :is="to ? RouterLink : 'button'"
    v-bind="
      to ? { to } : { type, disabled: disabled || loading, 'aria-busy': loading || undefined }
    "
    class="inline-flex min-h-10 items-center justify-center gap-2 border px-4 font-semibold hover:brightness-94 disabled:cursor-default disabled:opacity-50"
    :class="[variants[variant], pill ? 'rounded-full' : 'rounded-lg']"
  >
    <span
      v-if="loading"
      class="size-4 shrink-0 animate-spin rounded-full border-2 border-current/30 border-t-current motion-reduce:animate-[spin_2s_linear_infinite]"
      aria-hidden="true"
    />
    <slot />
  </component>
</template>
