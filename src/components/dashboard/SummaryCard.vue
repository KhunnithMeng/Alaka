<script setup lang="ts">
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import AppIcon from '@/components/ui/AppIcon.vue'
import type { IconName } from '@/components/ui/icons'

defineProps<{
  icon: IconName
  label: string
  value: string
  /** Any CSS color, used for the icon */
  accent: string
  /** Show the value in the expense color */
  negative?: boolean
  /** Page with the details */
  to?: RouteLocationRaw
}>()
</script>

<template>
  <!-- Sizes follow the card's own width, so long figures never spill out -->
  <section
    class="@container relative min-w-0 rounded-card border border-line bg-surface p-5 shadow-card"
    :style="{ '--accent': accent }"
  >
    <div class="flex items-center gap-3.5">
      <span
        class="grid size-12 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--accent)_15%,var(--surface))] text-(--accent) @max-[340px]:size-10"
      >
        <AppIcon :name="icon" class="size-5!" />
      </span>
      <div class="grid min-w-0 flex-1 gap-1">
        <h2 class="pr-7 text-[13px] font-semibold text-muted">{{ label }}</h2>
        <p
          class="text-[clamp(20px,8.5cqi,32px)] leading-tight font-bold tracking-tight wrap-anywhere"
          :class="negative && 'text-expense'"
        >
          {{ value }}
        </p>
        <p class="text-[13px] text-muted"><slot /></p>
      </div>
    </div>
    <RouterLink
      v-if="to"
      :to="to"
      class="absolute top-1.5 right-1.5 grid size-10 place-items-center rounded-lg text-muted hover:bg-canvas"
      :aria-label="`View ${label.toLowerCase()}`"
    >
      <AppIcon name="chevronRight" />
    </RouterLink>
  </section>
</template>
