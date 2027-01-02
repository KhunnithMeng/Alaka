<script setup lang="ts" generic="Value extends string">
import BaseSelect from './BaseSelect.vue'

/** A small select without a visible label, for card headers. */
defineProps<{ label: string; options: readonly { value: Value; label: string }[] }>()

const model = defineModel<Value>({ required: true })
</script>

<template>
  <BaseSelect
    v-model="model"
    :options="options"
    :aria-label="label"
    class="min-h-8.5 shrink-0 cursor-pointer rounded-full border border-line px-2 text-xs font-semibold @max-[280px]:text-[11px] pointer-coarse:text-base!"
  />
</template>
