<script setup lang="ts">
import { RouterView } from 'vue-router'
import AppToast from '@/components/ui/AppToast.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import ProgressPopup from '@/components/ui/ProgressPopup.vue'
</script>

<template>
  <RouterView />
  <ConfirmDialog />
  <ProgressPopup />
  <AppToast />
</template>
