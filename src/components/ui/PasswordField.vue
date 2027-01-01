<script setup lang="ts">
import { ref } from 'vue'
import TextField from './TextField.vue'

defineProps<{ label: string; error?: string }>()

const model = defineModel<string>({ required: true })
const isVisible = ref(false)
</script>

<template>
  <TextField v-model="model" :label="label" :error="error" :type="isVisible ? 'text' : 'password'">
    <template #suffix>
      <button
        type="button"
        class="min-h-8 text-[13px] font-semibold text-link"
        aria-label="Show password"
        :aria-pressed="isVisible"
        @click="isVisible = !isVisible"
      >
        {{ isVisible ? 'Hide' : 'Show' }}
      </button>
    </template>
  </TextField>
</template>
