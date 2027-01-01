<script setup lang="ts" generic="Value extends string">
/** A switch between a few views. */
const { shape = 'pill' } = defineProps<{
  label: string
  /** `color` is the background of the option when selected. The default is the brand green. */
  options: readonly { value: Value; label: string; color?: string }[]
  shape?: 'pill' | 'box'
}>()

const model = defineModel<Value>({ required: true })

const shapes = {
  pill: {
    group: 'rounded-full border border-line p-[3px]',
    option: 'rounded-full px-4 text-xs',
  },
  box: {
    group: 'flex-wrap gap-0.5 rounded-lg bg-surface p-0.5',
    option: 'rounded-md px-3 sm:px-3.5 text-[13px]',
  },
}
</script>

<template>
  <div role="group" :aria-label="label" class="flex" :class="shapes[shape].group">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="py-2 font-semibold text-muted aria-pressed:bg-primary aria-pressed:text-white"
      :class="[shapes[shape].option, option.color && 'dark:aria-pressed:text-canvas']"
      :style="option.color && model === option.value && { backgroundColor: option.color }"
      :aria-pressed="model === option.value"
      @click="model = option.value"
    >
      {{ option.label }}
    </button>
  </div>
</template>
