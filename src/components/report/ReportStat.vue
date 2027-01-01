<script setup lang="ts">
/** A key figure. The note under it goes in the slot. */
defineProps<{ label: string; value: string; tone?: 'good' | 'bad' }>()
</script>

<template>
  <section
    class="@container grid min-w-0 content-start gap-2 rounded-card border border-line bg-surface p-5 shadow-card"
  >
    <h2 class="text-[13px] font-semibold text-muted">{{ label }}</h2>
    <p
      class="text-[clamp(20px,13cqi,26px)] leading-tight font-bold wrap-anywhere"
      :class="{
        'text-income': tone === 'good',
        'text-expense': tone === 'bad',
      }"
    >
      {{ value }}
    </p>
    <p class="text-xs text-muted"><slot /></p>
  </section>
</template>
