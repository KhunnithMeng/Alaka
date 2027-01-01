<script setup lang="ts">
const model = defineModel<boolean>({ required: true })
</script>

<template>
  <input
    v-model="model"
    type="checkbox"
    role="switch"
    class="relative h-6.5 w-11 shrink-0 cursor-pointer appearance-none rounded-full bg-[#7f8a84] after:absolute after:top-[3px] after:left-[3px] after:size-5 after:rounded-full after:bg-white after:transition-[left] checked:bg-primary checked:after:left-[21px]"
  />
</template>
