<script setup lang="ts" generic="Value extends string">
defineProps<{ options: readonly { value: Value; label: string }[] }>()

const model = defineModel<Value>({ required: true })
</script>

<template>
  <select v-model="model" class="bg-surface">
    <option v-for="option in options" :key="option.value" :value="option.value">
      {{ option.label }}
    </option>
  </select>
</template>
