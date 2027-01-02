<script setup lang="ts">
import { ref } from 'vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import FormDrawer from '@/components/ui/FormDrawer.vue'
import DeleteAccountForm from './DeleteAccountForm.vue'

const isOpen = ref(false)
</script>

<template>
  <section
    class="flex flex-wrap items-center justify-between gap-4 rounded-card border border-expense/35 bg-surface p-6 shadow-card"
  >
    <div>
      <h2 class="text-lg font-bold">Delete account</h2>
      <p class="text-muted">Permanently removes your account and all records.</p>
    </div>
    <BaseButton variant="danger-outline" @click="isOpen = true">Delete account</BaseButton>
    <FormDrawer
      v-model:open="isOpen"
      centered
      icon="trash"
      title="Delete your account?"
      description="Your password is needed for this."
    >
      <DeleteAccountForm @cancel="isOpen = false" />
    </FormDrawer>
  </section>
</template>
