<script setup lang="ts" generic="Value extends string">
/** A switch between a few views. `color` is the background of the selected option. */
defineProps<{
  label: string
  options: readonly { value: Value; label: string; color: string }[]
}>()

const model = defineModel<Value>({ required: true })
</script>

<template>
  <div role="group" :aria-label="label" class="flex rounded-full border border-line p-[3px]">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="rounded-full px-4 py-2 text-xs font-semibold text-muted aria-pressed:text-white dark:aria-pressed:text-canvas"
      :style="model === option.value && { backgroundColor: option.color }"
      :aria-pressed="model === option.value"
      @click="model = option.value"
    >
      {{ option.label }}
    </button>
  </div>
</template>
