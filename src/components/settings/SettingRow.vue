<script setup lang="ts">
import { useId } from 'vue'

// One setting. Bind `control` to an input in the default slot. Other controls go in `action`.
defineProps<{ title: string; description: string }>()
defineSlots<{
  default?(props: { control: { id: string; 'aria-describedby': string } }): unknown
  /** Buttons and groups that have their own name */
  action?(): unknown
}>()

const id = useId()
</script>

<template>
  <div
    class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-line py-3.5"
  >
    <div class="min-w-0 flex-1 basis-36">
      <component
        :is="$slots.default ? 'label' : 'b'"
        :for="$slots.default && id"
        class="block font-bold"
      >
        {{ title }}
      </component>
      <small :id="`${id}-description`" class="text-xs text-muted">{{ description }}</small>
    </div>
    <slot :control="{ id, 'aria-describedby': `${id}-description` }" />
    <slot name="action" />
  </div>
</template>
