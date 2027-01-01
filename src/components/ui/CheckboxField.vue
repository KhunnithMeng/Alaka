<script setup lang="ts">
import { useId } from 'vue'

defineOptions({ inheritAttrs: false })
defineProps<{ error?: string }>()

const model = defineModel<boolean>({ required: true })
const id = useId()
</script>

<template>
  <div class="grid gap-1">
    <label class="flex items-center gap-2 text-xs font-semibold">
      <input
        v-model="model"
        v-bind="$attrs"
        type="checkbox"
        class="size-4 shrink-0 accent-primary"
        :aria-invalid="error ? true : undefined"
        :aria-describedby="error ? `${id}-error` : undefined"
      />
      <span><slot /></span>
    </label>
    <p v-if="error" :id="`${id}-error`" class="text-xs text-expense">{{ error }}</p>
  </div>
</template>
