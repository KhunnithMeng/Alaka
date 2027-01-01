<script setup lang="ts">
import { computed } from 'vue'
import FormDrawer from '@/components/ui/FormDrawer.vue'
import { useExport } from '@/composables/useExport'
import ExportForm from './ExportForm.vue'

const { request, closeExport } = useExport()

const isOpen = computed({
  get: () => request.value !== null,
  set: (open) => {
    if (!open) closeExport()
  },
})
</script>

<template>
  <FormDrawer
    v-model:open="isOpen"
    centered
    icon="arrowDown"
    title="Export data"
    :description="
      request?.type === 'history'
        ? 'Yearly history as a CSV file.'
        : 'Download your records as a CSV file.'
    "
  >
    <ExportForm v-if="request" :request="request" @close="closeExport" />
  </FormDrawer>
</template>
