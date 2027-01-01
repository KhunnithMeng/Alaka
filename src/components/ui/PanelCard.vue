<script setup lang="ts">
import AppIcon from '@/components/ui/AppIcon.vue'
import type { IconName } from '@/components/ui/icons'

/** A card with a heading. Controls for its content go in the `action` slot. */
defineProps<{
  icon: IconName
  title: string
  description?: string
  /** Any CSS color for the icon. The default is the brand green. */
  accent?: string
  /** A filled square icon instead of a tinted circle */
  solid?: boolean
}>()
</script>

<template>
  <section
    class="@container flex min-w-0 flex-col gap-4 rounded-card border border-line bg-surface p-5 shadow-card"
  >
    <header class="flex flex-wrap items-center gap-3">
      <span
        class="grid size-9 shrink-0 place-items-center"
        :class="
          solid ? 'rounded-[10px] bg-primary text-white' : 'rounded-full bg-primary/15 text-link'
        "
        :style="
          accent && {
            color: accent,
            backgroundColor: `color-mix(in srgb, ${accent} 15%, var(--surface))`,
          }
        "
      >
        <AppIcon :name="icon" />
      </span>
      <div class="mr-auto min-w-0">
        <h2 class="text-base font-bold">{{ title }}</h2>
        <p v-if="description" class="text-xs text-muted">{{ description }}</p>
      </div>
      <slot name="action" />
    </header>
    <slot />
  </section>
</template>
