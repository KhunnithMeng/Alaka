<script setup lang="ts">
defineProps<{ message: string }>()
</script>

<template>
  <!-- Always rendered, so screen readers announce the message when it appears -->
  <div role="alert" class="empty:hidden">
    <p v-if="message" class="rounded-lg bg-expense/10 px-3 py-2.5 font-medium text-expense">
      {{ message }}
    </p>
  </div>
</template>
