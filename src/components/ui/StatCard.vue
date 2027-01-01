<script setup lang="ts">
import AppIcon from './AppIcon.vue'
import type { IconName } from './icons'

defineProps<{
  icon: IconName
  label: string
  value: string
  note: string
  /** Any CSS color, used for the icon and the featured background */
  accent: string
  featured?: boolean
}>()
defineSlots<{ action?(): unknown }>()
</script>

<template>
  <!-- Text and icon sizes follow the card's own width, so long figures never spill out -->
  <section
    class="@container relative flex min-w-0 flex-col gap-4 overflow-hidden rounded-card p-5 shadow-[0_4px_14px_rgb(23_61_53/0.08)]"
    :class="
      featured
        ? 'border border-[color-mix(in_srgb,var(--accent)_30%,var(--surface))] bg-[color-mix(in_srgb,var(--accent)_11%,var(--surface))]'
        : 'bg-surface'
    "
    :style="{ '--accent': accent }"
  >
    <span
      v-if="featured"
      class="pointer-events-none absolute -right-10 -bottom-15 size-53 rounded-full border-26 border-(--accent) opacity-8"
      aria-hidden="true"
    />
    <div class="relative flex items-center gap-2.5">
      <span
        class="grid size-[42px] shrink-0 place-items-center rounded-full @max-[280px]:size-8"
        :class="
          featured
            ? 'bg-(--accent) text-white'
            : 'bg-[color-mix(in_srgb,var(--accent)_14%,var(--surface))] text-(--accent) dark:brightness-135'
        "
      >
        <AppIcon :name="icon" />
      </span>
      <h2 class="mr-auto min-w-0 leading-tight font-semibold text-muted">{{ label }}</h2>
      <slot name="action" />
    </div>
    <p
      class="text-[clamp(22px,11cqi,34px)] leading-tight font-bold tracking-tight wrap-anywhere"
      :class="featured && 'text-(--accent)'"
    >
      {{ value }}
    </p>
    <p class="relative mt-auto flex min-h-7 items-center text-[13px] text-muted">{{ note }}</p>
  </section>
</template>
