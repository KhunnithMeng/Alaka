<script setup lang="ts">
import { transactionKinds } from '@/config/transactionKinds'
import type { Kind } from '@/types'

defineProps<{ kind: Kind }>()
</script>

<template>
  <span
    class="inline-block rounded-full bg-[color-mix(in_srgb,currentColor_13%,var(--surface))] px-2.5 py-0.5 text-xs font-semibold"
    :style="{ color: transactionKinds[kind].color }"
  >
    {{ transactionKinds[kind].noun }}
  </span>
</template>
